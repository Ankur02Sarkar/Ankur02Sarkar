#!/usr/bin/env node
import path from "node:path";
import { fileURLToPath } from "node:url";
import { assertSelfContainedSvg, writeAssetsAtomically } from "./lib/assets.mjs";
import { renderHero, renderHeroMobile } from "./lib/hero.mjs";
import { FLAGSHIP_PROJECTS, renderProjectPlate, renderProjectPlateMobile } from "./lib/projects.mjs";
import { renderStack, renderStackMobile } from "./lib/stack.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const assetsDir = path.join(root, "assets");

export function buildArtworkAssets() {
  const files = {
    "hero-light.svg": renderHero("light"),
    "hero-dark.svg": renderHero("dark"),
    "hero-mobile-light.svg": renderHeroMobile("light"),
    "hero-mobile-dark.svg": renderHeroMobile("dark"),
  };
  for (const project of FLAGSHIP_PROJECTS) {
    files[`project-${project.slug}-light.svg`] = renderProjectPlate(project, "light");
    files[`project-${project.slug}-dark.svg`] = renderProjectPlate(project, "dark");
    files[`project-${project.slug}-mobile-light.svg`] = renderProjectPlateMobile(project, "light");
    files[`project-${project.slug}-mobile-dark.svg`] = renderProjectPlateMobile(project, "dark");
  }
  files["stack-light.svg"] = renderStack("light");
  files["stack-dark.svg"] = renderStack("dark");
  files["stack-mobile-light.svg"] = renderStackMobile("light");
  files["stack-mobile-dark.svg"] = renderStackMobile("dark");
  return files;
}

function main() {
  const files = buildArtworkAssets();
  for (const [name, content] of Object.entries(files)) {
    assertSelfContainedSvg(name, content);
  }
  writeAssetsAtomically(assetsDir, files);
  console.log(`Generated ${Object.keys(files).length} static artwork assets.`);
}

const invokedDirectly = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (invokedDirectly) {
  try {
    main();
  } catch (error) {
    console.error(`Artwork generation failed: ${error.message}`);
    console.error("Existing artwork assets were left untouched.");
    process.exit(1);
  }
}
