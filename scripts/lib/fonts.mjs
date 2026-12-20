import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import opentype from "opentype.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const fontDir = path.resolve(here, "../fonts");

function load(relativePath) {
  const buffer = fs.readFileSync(path.join(fontDir, relativePath));
  return opentype.parse(
    buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength),
  );
}

let cached;

export function getFonts() {
  if (!cached) {
    cached = {
      display: load("anton/Anton-Regular.ttf"),
      serif: load("instrumentserif/InstrumentSerif-Regular.ttf"),
      serifItalic: load("instrumentserif/InstrumentSerif-Italic.ttf"),
      mono: load("spacemono/SpaceMono-Regular.ttf"),
      monoBold: load("spacemono/SpaceMono-Bold.ttf"),
    };
  }
  return cached;
}
