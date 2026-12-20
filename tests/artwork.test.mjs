import assert from "node:assert/strict";
import test from "node:test";
import { buildArtworkAssets } from "../scripts/generate-artwork.mjs";
import { assertSelfContainedSvg } from "../scripts/lib/assets.mjs";

test("hero and project artwork ship as self-contained desktop and mobile SVGs", () => {
  const files = buildArtworkAssets();
  assert.deepEqual(Object.keys(files).sort(), [
    "contact-dark.svg",
    "contact-light.svg",
    "contact-mobile-dark.svg",
    "contact-mobile-light.svg",
    "hero-dark.svg",
    "hero-light.svg",
    "hero-mobile-dark.svg",
    "hero-mobile-light.svg",
    "project-code-craft-dark.svg",
    "project-code-craft-light.svg",
    "project-code-craft-mobile-dark.svg",
    "project-code-craft-mobile-light.svg",
    "project-mindmyjob-dark.svg",
    "project-mindmyjob-light.svg",
    "project-mindmyjob-mobile-dark.svg",
    "project-mindmyjob-mobile-light.svg",
    "project-ranklens-dark.svg",
    "project-ranklens-light.svg",
    "project-ranklens-mobile-dark.svg",
    "project-ranklens-mobile-light.svg",
    "record-experience-dark.svg",
    "record-experience-light.svg",
    "record-experience-mobile-dark.svg",
    "record-experience-mobile-light.svg",
    "record-foundation-dark.svg",
    "record-foundation-light.svg",
    "record-foundation-mobile-dark.svg",
    "record-foundation-mobile-light.svg",
    "stack-dark.svg",
    "stack-light.svg",
    "stack-mobile-dark.svg",
    "stack-mobile-light.svg",
  ]);

  for (const [name, content] of Object.entries(files)) {
    assertSelfContainedSvg(name, content);
    assert.match(
      content,
      /@media \(prefers-reduced-motion: reduce\)|viewBox="0 0 720 (632|662|860|1240|1400)"|viewBox="0 0 1120 (318|496|556|748|1030)"/,
    );
    assert.doesNotMatch(content, /opacity:\s*0[;}\s]/, "content must never depend on animation to become visible");
    assert.ok(content.length < 500_000, `${name} should stay lightweight`);
  }

  const heroLight = files["hero-light.svg"];
  const heroDark = files["hero-dark.svg"];
  const heroMobileLight = files["hero-mobile-light.svg"];
  const heroMobileDark = files["hero-mobile-dark.svg"];
  assert.match(heroLight, /viewBox="0 0 1120 700"/);
  assert.match(heroLight, /@media \(prefers-reduced-motion: reduce\)/);
  assert.match(heroLight, /<title id="title">Ankur Sarkar/);
  assert.notEqual(heroLight, heroDark);
  assert.match(heroLight, /#F3EEE4/);
  assert.match(heroLight, /#2547FF/);
  assert.match(heroDark, /#0D0F13/);
  assert.match(heroDark, /#7E9BFF/);
  assert.match(heroLight, /hero-spin/);
  assert.match(heroMobileLight, /viewBox="0 0 720 748"/);
  assert.match(heroMobileLight, /@media \(prefers-reduced-motion: reduce\)/);
  assert.notEqual(heroMobileLight, heroMobileDark);
  assert.match(heroMobileDark, /#0D0F13/);
  assert.match(heroMobileLight, /#2547FF/);

  for (const slug of ["mindmyjob", "ranklens", "code-craft"]) {
    for (const variant of ["", "-mobile"]) {
      const light = files[`project-${slug}${variant}-light.svg`];
      const dark = files[`project-${slug}${variant}-dark.svg`];
      assert.match(light, new RegExp(`viewBox="0 0 ${variant ? 720 : 1120} ${variant ? 662 : 318}"`));
      assert.match(light, /<title id="title">.*by Ankur Sarkar<\/title>/);
      assert.match(light, /<desc id="desc">/);
      assert.notEqual(light, dark);
      assert.match(dark, /#0D0F13/);
    }
  }

  assert.match(files["project-code-craft-light.svg"], /Code Craft — text-to-website builder/);
  assert.match(files["project-code-craft-light.svg"], /turns a plain prompt into a working interface/);
  assert.match(files["project-mindmyjob-light.svg"], /MindMyJob — AI job search platform by Ankur Sarkar/);
  assert.match(files["project-mindmyjob-light.svg"], /An AI job-hunting platform that turns an exhausting search into a focused pipeline/);
});
