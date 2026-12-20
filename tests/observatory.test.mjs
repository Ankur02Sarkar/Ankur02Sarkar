import assert from "node:assert/strict";
import test from "node:test";
import { aggregateObservatory, buildWeekWindow, toIsoDate } from "../scripts/lib/github-data.mjs";
import { renderActivity, renderLanguages } from "../scripts/lib/observatory.mjs";
import { assertGeneratedSvg, buildObservatoryAssets } from "../scripts/generate-observatory.mjs";

const NOW = new Date("2026-12-20T12:00:00Z");

function addDaysIso(iso, amount) {
  const date = new Date(`${iso}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
}

function fixtureRaw() {
  const allTimeDays = new Map();
  // A 12-day current streak ending yesterday (today is intentionally empty).
  for (let i = 0; i < 12; i += 1) {
    allTimeDays.set(addDaysIso("2026-12-19", -i), 2);
  }
  // A 41-day longest streak in July–August.
  for (let i = 0; i < 41; i += 1) {
    allTimeDays.set(addDaysIso("2026-07-01", i), 3);
  }
  // Isolated contribution in 2024 and a gap day.
  allTimeDays.set("2024-03-11", 5);
  // A future day in the raw calendar must be ignored by aggregation.
  allTimeDays.set("2026-12-28", 100);

  return {
    login: "Ankur02Sarkar",
    allTimeDays,
    lastYear: { commits: 295, pullRequests: 30, issues: 0, reposCreated: 46 },
    repoCount: 156,
    stars: 7,
    languages: [
      { name: "TypeScript", bytes: 600 },
      { name: "Python", bytes: 300 },
      { name: "JavaScript", bytes: 100 },
      { name: "HTML", bytes: 50 },
      { name: "CSS", bytes: 30 },
      { name: "Rust", bytes: 20 },
    ],
  };
}

test("week window is 53 Sunday-first weeks", () => {
  const { today, weekStart, weekEnd } = buildWeekWindow(NOW);
  assert.equal(toIsoDate(today), "2026-12-20");
  assert.equal(weekStart.getUTCDay(), 0);
  assert.equal(toIsoDate(weekStart), "2025-12-21");
  assert.equal(toIsoDate(weekEnd), "2026-12-26");
});

test("aggregation computes totals, streaks, future-safe timeline and language shares", () => {
  const data = aggregateObservatory(fixtureRaw(), NOW);

  assert.equal(data.period.total, 12 * 2 + 41 * 3);
  assert.equal(data.period.activeDays, 53);
  assert.equal(data.period.elapsedDays, 365);
  assert.equal(data.period.maxDay.date, "2026-07-01");
  assert.equal(data.period.maxCount, 3);
  assert.equal(data.period.rollingAverage.length, 53 * 7);
  assert.equal(data.period.rollingAverage.at(-1).count, null);
  assert.equal(data.period.rollingAverage.at(-1).average, null);
  assert.equal(data.allTime.total, 12 * 2 + 41 * 3 + 5);
  assert.equal(data.allTime.currentStreak, 12);
  assert.equal(data.allTime.longestStreak, 41);
  assert.equal(data.allTime.activeYears, 2);
  assert.equal(data.period.monthMarkers.length, 13);

  assert.equal(data.codebase.languages.length, 6);
  assert.equal(data.codebase.languages[0].name, "TypeScript");
  assert.ok(Math.abs(data.codebase.languages[0].share - 600 / 1100) < 1e-9);
  assert.equal(data.codebase.languages[5].name, "Other");
  assert.equal(data.codebase.languages[5].bytes, 20);
});

test("current streak counts zero when both today and yesterday are empty", () => {
  const raw = fixtureRaw();
  raw.allTimeDays.delete("2026-12-19");
  const data = aggregateObservatory(raw, NOW);
  assert.equal(data.allTime.currentStreak, 0);
});

test("both plates render desktop and mobile self-contained SVGs in two themes", () => {
  const data = aggregateObservatory(fixtureRaw(), NOW);
  const files = buildObservatoryAssets(data);
  assert.deepEqual(Object.keys(files).sort(), [
    "observatory-activity-dark.svg",
    "observatory-activity-light.svg",
    "observatory-activity-mobile-dark.svg",
    "observatory-activity-mobile-light.svg",
    "observatory-languages-dark.svg",
    "observatory-languages-light.svg",
    "observatory-languages-mobile-dark.svg",
    "observatory-languages-mobile-light.svg",
  ]);

  for (const [name, content] of Object.entries(files)) {
    assertGeneratedSvg(name, content);
    assert.match(content, /^<svg /);
    assert.match(content, /<title id="title">/);
    assert.match(content, /<desc id="desc">/);
    assert.doesNotMatch(content, /<script|javascript:|https?:\/\/(?!www\.w3\.org\/2000\/svg)/i);
    assert.ok(content.length < 450_000, `${name} should stay lightweight`);
    if (name.includes("-mobile-")) {
      assert.match(content, /viewBox="0 0 720 /);
    } else {
      assert.match(content, /viewBox="0 0 1120 /);
    }
  }

  const light = files["observatory-activity-light.svg"];
  const dark = files["observatory-activity-dark.svg"];
  assert.notEqual(light, dark);
  assert.match(light, /#F3EEE4/);
  assert.match(dark, /#0D0F13/);
  assert.match(light, /53 active days, a current streak of 12 days and a longest streak of 41 days/);
  assert.match(light, /Updated DEC 20, 2026/);
});

test("renderers reject invalid data instead of emitting NaN or undefined", () => {
  const data = aggregateObservatory(fixtureRaw(), NOW);
  assert.match(renderActivity(data, "light"), /147 contributions across 53 active days/);
  assert.match(renderLanguages(data, "dark"), /TypeScript 54\.5%, Python 27\.3%/);

  const broken = structuredClone(data);
  broken.period.total = Number.NaN;
  assert.throws(
    () => assertGeneratedSvg("broken.svg", renderActivity(broken, "light")),
    /forbidden token NaN/,
  );
});
