import assert from "node:assert/strict";
import test from "node:test";
import { buildArtworkAssets } from "../scripts/generate-artwork.mjs";
import { assertSelfContainedSvg } from "../scripts/lib/assets.mjs";

test("hero artwork ships as self-contained light and dark SVGs", () => {
  const files = buildArtworkAssets();
  assert.deepEqual(Object.keys(files).sort(), ["hero-dark.svg", "hero-light.svg"]);

  for (const [name, content] of Object.entries(files)) {
    assertSelfContainedSvg(name, content);
    assert.match(content, /viewBox="0 0 1120 700"/);
    assert.match(content, /@media \(prefers-reduced-motion: reduce\)/);
    assert.match(content, /<title id="title">Ankur Sarkar/);
    assert.doesNotMatch(content, /opacity:\s*0[;}\s]/, "content must never depend on animation to become visible");
    assert.ok(content.length < 350_000, `${name} should stay lightweight`);
  }

  assert.notEqual(files["hero-light.svg"], files["hero-dark.svg"]);
  assert.match(files["hero-light.svg"], /#F3EEE4/);
  assert.match(files["hero-light.svg"], /#2547FF/);
  assert.match(files["hero-dark.svg"], /#0D0F13/);
  assert.match(files["hero-dark.svg"], /#7E9BFF/);
  assert.match(files["hero-light.svg"], /hero-spin/);
});
