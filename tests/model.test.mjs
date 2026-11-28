import test from "node:test";
import assert from "node:assert/strict";

import { compileFeelFile, findVibes, normalizeBlend, parseState, serializeState, setBlendWeight } from "../src/model.js";
import { families } from "../src/data.js";

test("the original taxonomy has breadth and unique slugs", () => {
  const vibes = families.flatMap((family) => family.groups.flatMap((group) => group.vibes));
  assert.ok(families.length >= 8);
  assert.ok(vibes.length >= 48);
  assert.equal(new Set(vibes.map((vibe) => vibe.slug)).size, vibes.length);
  assert.equal(new Set(vibes.map((vibe) => vibe.label)).size, vibes.length);
  for (const vibe of vibes) {
    assert.deepEqual(Object.keys(vibe.signatures).sort(), ["code", "image", "interface", "writing"]);
    assert.deepEqual(Object.keys(vibe.dials).sort(), ["density", "energy", "formality", "novelty", "warmth"]);
    assert.ok(vibe.overshoot && vibe.undershoot && vibe.meaning);
  }
});

test("search finds labels, meanings, and failure modes", () => {
  assert.equal(findVibes("smug", families)[0].label, "Assured");
  assert.equal(findVibes("human", families)[0].family.label, "Warm");
});

test("blend weights are normalized without losing order", () => {
  assert.deepEqual(normalizeBlend([
    { slug: "assured", weight: 70 },
    { slug: "refined", weight: 30 },
  ]), [
    { slug: "assured", weight: 70 },
    { slug: "refined", weight: 30 },
  ]);
  assert.deepEqual(normalizeBlend([
    { slug: "assured", weight: 40 },
    { slug: "assured", weight: 30 },
    { slug: "refined", weight: 30 },
  ]), [
    { slug: "assured", weight: 70 },
    { slug: "refined", weight: 30 },
  ]);
  assert.doesNotThrow(() => normalizeBlend([{ slug: "assured", weight: "1e308" }]));
  assert.deepEqual(normalizeBlend([{ slug: "assured", weight: "1e308" }]), []);
});

test("URL state round-trips", () => {
  const state = { domain: "writing", blend: [{ slug: "assured", weight: 70 }, { slug: "refined", weight: 30 }], avoid: ["salesy", "cluttered, loud"] };
  assert.deepEqual(parseState(serializeState(state)), state);
  assert.equal(parseState("d=toString&v=assured%3A100").domain, "writing");
  assert.deepEqual(parseState(serializeState({ domain: "code", blend: [], avoid: [] })).blend, []);
  assert.doesNotThrow(() => parseState("d=code&v=assured%3A1e308%2Cassured%3A20"));
});

test("setting a blend weight preserves the requested displayed share", () => {
  assert.deepEqual(setBlendWeight([
    { slug: "assured", weight: 60 },
    { slug: "refined", weight: 40 },
  ], "assured", 75), [
    { slug: "assured", weight: 75 },
    { slug: "refined", weight: 25 },
  ]);
  assert.deepEqual(setBlendWeight([
    { slug: "assured", weight: 44 },
    { slug: "refined", weight: 30 },
    { slug: "precise", weight: 26 },
  ], "assured", 95), [
    { slug: "assured", weight: 90 },
    { slug: "refined", weight: 5 },
    { slug: "precise", weight: 5 },
  ]);
});

test("FEEL.md export contains targets, constraints, and attribution", () => {
  const markdown = compileFeelFile({
    domain: "writing",
    blend: [{ slug: "assured", weight: 100 }],
    avoid: ["smug", "salesy"],
  }, families);
  assert.match(markdown, /# FEEL\.md/);
  assert.match(markdown, /Assured/);
  assert.match(markdown, /Avoid/);
  assert.match(markdown, /Feel Wheel/);
});

