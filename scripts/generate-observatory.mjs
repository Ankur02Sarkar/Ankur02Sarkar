#!/usr/bin/env node
import path from "node:path";
import { fileURLToPath } from "node:url";
import { fetchObservatoryData } from "./lib/github-data.mjs";
import {
  renderActivity,
  renderActivityMobile,
  renderLanguages,
  renderLanguagesMobile,
} from "./lib/observatory.mjs";
import { assertSelfContainedSvg, writeAssetsAtomically } from "./lib/assets.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const assetsDir = path.join(root, "assets");

export function buildObservatoryAssets(data) {
  return {
    "observatory-activity-light.svg": renderActivity(data, "light"),
    "observatory-activity-dark.svg": renderActivity(data, "dark"),
    "observatory-languages-light.svg": renderLanguages(data, "light"),
    "observatory-languages-dark.svg": renderLanguages(data, "dark"),
    "observatory-activity-mobile-light.svg": renderActivityMobile(data, "light"),
    "observatory-activity-mobile-dark.svg": renderActivityMobile(data, "dark"),
    "observatory-languages-mobile-light.svg": renderLanguagesMobile(data, "light"),
    "observatory-languages-mobile-dark.svg": renderLanguagesMobile(data, "dark"),
  };
}

export function assertGeneratedSvg(name, content) {
  assertSelfContainedSvg(name, content);
  if (!/viewBox="0 0 (1120|720) /.test(content)) throw new Error(`${name}: unexpected viewBox`);
  for (const token of ["<image", "NaN", "undefined"]) {
    if (content.includes(token)) throw new Error(`${name}: contains forbidden token ${token}`);
  }
}

async function main() {
  const login = process.env.PROFILE_LOGIN || "Ankur02Sarkar";
  const data = await fetchObservatoryData({ login });
  const files = buildObservatoryAssets(data);

  for (const [name, content] of Object.entries(files)) {
    assertGeneratedSvg(name, content);
  }

  writeAssetsAtomically(assetsDir, files);

  console.log(
    [
      `Generated ${Object.keys(files).length} Observatory assets for @${data.login}`,
      `Period: ${data.period.from} → ${data.period.to} (${data.period.total} contributions)`,
      `All time: ${data.allTime.total} contributions · current streak ${data.allTime.currentStreak}d · longest ${data.allTime.longestStreak}d`,
      `Codebase: ${data.codebase.repoCount} original public repos · top language ${data.codebase.languages[0]?.name ?? "n/a"}`,
    ].join("\n"),
  );
}

const invokedDirectly = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (invokedDirectly) {
  main().catch((error) => {
    console.error(`Observatory generation failed: ${error.message}`);
    console.error("Existing assets were left untouched.");
    process.exit(1);
  });
}
