#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { fetchObservatoryData } from "./lib/github-data.mjs";
import { renderActivity, renderLanguages } from "./lib/observatory.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const assetsDir = path.join(root, "assets");

export function buildObservatoryAssets(data) {
  return {
    "observatory-activity-light.svg": renderActivity(data, "light"),
    "observatory-activity-dark.svg": renderActivity(data, "dark"),
    "observatory-languages-light.svg": renderLanguages(data, "light"),
    "observatory-languages-dark.svg": renderLanguages(data, "dark"),
  };
}

export function assertGeneratedSvg(name, content) {
  if (!content.startsWith("<svg ")) throw new Error(`${name}: missing SVG root`);
  if (!content.includes("</svg>")) throw new Error(`${name}: truncated SVG`);
  if (!content.includes('viewBox="0 0 1120 ')) throw new Error(`${name}: unexpected viewBox`);
  const withoutXmlns = content.replace('xmlns="http://www.w3.org/2000/svg"', "");
  for (const forbidden of ["<script", "javascript:", "https://", "http://", "NaN", "undefined", "<foreignObject"]) {
    if (withoutXmlns.includes(forbidden)) throw new Error(`${name}: contains forbidden token ${forbidden}`);
  }
  if (/<image\b/i.test(content)) throw new Error(`${name}: raster or external image found`);
}

function writeAtomically(files) {
  fs.mkdirSync(assetsDir, { recursive: true });
  const staged = [];
  try {
    for (const [name, content] of Object.entries(files)) {
      const finalPath = path.join(assetsDir, name);
      const tmpPath = path.join(assetsDir, `.${name}.${process.pid}.tmp`);
      fs.writeFileSync(tmpPath, content, "utf8");
      staged.push({ tmpPath, finalPath });
    }
    for (const { tmpPath, finalPath } of staged) {
      fs.renameSync(tmpPath, finalPath);
    }
  } finally {
    for (const { tmpPath } of staged) {
      if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
    }
  }
}

async function main() {
  const login = process.env.PROFILE_LOGIN || "Ankur02Sarkar";
  const data = await fetchObservatoryData({ login });
  const files = buildObservatoryAssets(data);

  for (const [name, content] of Object.entries(files)) {
    assertGeneratedSvg(name, content);
  }

  writeAtomically(files);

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
