import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { assertSelfContainedSvg } from "../scripts/lib/assets.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const readme = fs.readFileSync(path.join(root, "README.md"), "utf8");
const assetsDir = path.join(root, "assets");

function attrs(tag) {
  const result = {};
  for (const match of tag.matchAll(/([a-zA-Z-]+)="([^"]*)"/g)) {
    result[match[1]] = match[2];
  }
  return result;
}

test("every README image is local, themed and backed by a validated SVG", () => {
  const pictures = [...readme.matchAll(/<picture>([\s\S]*?)<\/picture>/g)].map((match) => match[1]);
  assert.equal(pictures.length, 10, "hero, work, Observatory, Stack, Track Record and Contact plates");

  const referenced = new Set();
  for (const [index, picture] of pictures.entries()) {
    const sources = [...picture.matchAll(/<source\b[^>]*>/g)].map((match) => attrs(match[0]));
    const images = [...picture.matchAll(/<img\b[^>]*>/g)].map((match) => attrs(match[0]));
    assert.equal(sources.length, 4, `picture ${index + 1} needs mobile and desktop sources in both themes`);
    assert.equal(images.length, 1, `picture ${index + 1} needs one fallback image`);
    assert.deepEqual(
      sources.map((source) => source.media),
      [
        "(max-width: 900px) and (prefers-color-scheme: dark)",
        "(max-width: 900px) and (prefers-color-scheme: light)",
        "(min-width: 901px) and (prefers-color-scheme: dark)",
        "(min-width: 901px) and (prefers-color-scheme: light)",
      ],
    );
    assert.match(images[0].alt, /[A-Za-z]{4}/, "image needs meaningful alt text");
    assert.match(sources[0].srcset, /-mobile-dark\.svg$/);
    assert.match(sources[3].srcset, /(?<!-mobile)-light\.svg$/);

    for (const file of [...sources.map((source) => source.srcset), images[0].src]) {
      assert.match(file, /^assets\/[a-z0-9-]+\.svg$/);
      assert.ok(fs.existsSync(path.join(root, file)), `${file} is missing`);
      referenced.add(file);
    }
  }

  const filesOnDisk = fs
    .readdirSync(assetsDir)
    .filter((name) => name.endsWith(".svg"))
    .map((name) => `assets/${name}`)
    .sort();
  assert.deepEqual([...referenced].sort(), filesOnDisk, "no orphaned or missing assets");

  let totalBytes = 0;
  for (const file of filesOnDisk) {
    const content = fs.readFileSync(path.join(root, file), "utf8");
    const bytes = Buffer.byteLength(content);
    totalBytes += bytes;
    assertSelfContainedSvg(file, content);
    assert.ok(bytes < 600_000, `${file} exceeds the 600 KB budget (${bytes})`);
  }
  assert.ok(totalBytes < 9 * 1024 * 1024, `total SVG payload is ${totalBytes} bytes`);
});

test("README uses no third-party image cards", () => {
  const imageTags = [...readme.matchAll(/<(?:img|source)\b[^>]*>/g)].map((match) => match[0]);
  for (const tag of imageTags) {
    assert.doesNotMatch(tag, /(?:src|srcset)="https?:\/\//, `remote image found: ${tag}`);
  }
  for (const legacyHost of [
    "shields.io",
    "komarev.com",
    "gitstats.ankur.codes",
    "streak-stats.demolab.com",
    "github-readme-activity-graph",
    "github-readme-stats",
    "github-profile-trophy",
  ]) {
    assert.ok(!readme.includes(legacyHost), `README still references ${legacyHost}`);
  }
});

test("README stays free of meta commentary and filler", () => {
  const slop = [
    "Self-hosted data artwork",
    "View the pipeline",
    "How I work",
    "Intelligence that earns its place",
    "Three products in production",
    "A working stack for taking AI products",
    "Have an ambitious idea",
    "| --- | --- |",
  ];
  for (const phrase of slop) {
    assert.ok(!readme.includes(phrase), `README still contains filler: ${phrase}`);
  }
  assert.match(readme, /<a href="mailto:ankur02sarkar@gmail\.com"><picture>/);
});

test("README features the flagship projects in order", () => {
  const flagship = [
    ['href="https://framekit.ankur.codes/"', "assets/project-framekit-light.svg"],
    ['href="https://github.com/Ankur02Sarkar/Commit-Sniffer"', "assets/project-commit-sniffer-light.svg"],
    ['href="https://www.mindmyjob.com/"', "assets/project-mindmyjob-light.svg"],
  ];
  let previous = -1;
  for (const [href, asset] of flagship) {
    const assetIndex = readme.indexOf(asset);
    const hrefIndex = readme.indexOf(href);
    assert.ok(hrefIndex > previous, `${href} missing or out of order`);
    assert.ok(assetIndex > previous, `${asset} missing or out of order`);
    previous = assetIndex;
  }
  assert.doesNotMatch(readme, /project-ranklens|project-code-craft/);
});

test("README local links resolve inside the repository", () => {
  const localLinks = [...readme.matchAll(/(?:href="|src="|srcset="|\]\()(?!https?:|mailto:|#)([^")\s]+)/g)].map(
    (match) => match[1],
  );
  assert.ok(localLinks.length >= 18);
  for (const link of localLinks) {
    if (/^<|^\{/.test(link)) continue;
    const target = path.join(root, decodeURIComponent(link));
    assert.ok(fs.existsSync(target), `README local link target is missing: ${link}`);
  }
});
