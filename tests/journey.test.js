import assert from "node:assert/strict";
import test from "node:test";
import { chapters } from "../src/resume/chapters.js";
import { model } from "../src/resume/scenes.js";

test("every milestone has a distinct illustration and a unique link", () => {
  const seen = new Map();
  const slugs = new Set();
  for (const { scene, slug, title } of chapters) {
    assert.ok(!slugs.has(slug), "Repeated journey link: " + slug);
    slugs.add(slug);
    const points = model(scene);
    assert.ok(points.length && points.every(Number.isFinite), scene);
    // Compare geometry without ink, so recoloring a scene still counts as reuse.
    const geometry = points.filter((_, i) => i % 4 !== 3);
    const key = Buffer.from(geometry.buffer).toString("base64");
    assert.ok(!seen.has(key), title + " reuses " + seen.get(key));
    seen.set(key, title);
  }
});

import { scaleStory } from "../src/resume/scale.js";

test("scale sequences reach and hold their final values", () => {
  for (const [scene, first, last] of [
    ["schools", "1 site", "300+ sites"],
    ["district", "1,800 devices", "30,000+ devices"],
    ["nudge", "40+ macOS versions", "macOS 10.14.1"],
    ["aisle", "1 aisle", "210,000+ servers"],
  ]) {
    const story = scaleStory(scene, model(scene));
    assert.equal(story.update(0, false).label, first);
    const midway = story.update(3.7, false);
    assert.ok(midway.points.every(Number.isFinite));
    assert.ok(![first, last].includes(midway.label));
    assert.equal(story.update(6.5, false).label, last);
    for (const seconds of [10, 12, 13, 24, 120])
      assert.equal(story.update(seconds, false).label, last);
    if (scene === "aisle") assert.equal(story.globe, 1);
    assert.equal(story.update(0, true).label, last);
  }
});
