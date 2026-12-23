import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import ts from "typescript";

const source = readFileSync(
  new URL("../src/components/scroll-film/film-math.ts", import.meta.url),
  "utf8"
);
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext },
});
const {
  FILM_CHAPTERS,
  FILM_NODES,
  FILM_SEALS,
  computeFilmState,
  halftoneDotRadius,
  mulberry32,
} = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`);

test("clamps out-of-range scroll progress and starts with full-contrast Frame 0", () => {
  const neg = computeFilmState(-0.4);
  const zero = computeFilmState(0);
  const one = computeFilmState(1);
  const over = computeFilmState(1.8);

  assert.deepEqual(neg, zero);
  assert.deepEqual(over, one);
  assert.equal(zero.heroOpacity, 1);
  assert.equal(zero.activeChapterIndex, 0);
  assert.equal(zero.headerPolarity, "dark");
  assert.equal(zero.phosphorAperture, 0);
  assert.equal(zero.obsidianAperture, 0);
  assert.equal(one.activeChapterIndex, FILM_CHAPTERS.length - 1);
  assert.equal(one.obsidianAperture, 1);
  assert.equal(one.halftoneAssemble, 1);
  assert.equal(one.halftoneInteractive, true);
  assert.equal(one.headerPolarity, "dark");
});

test("film state is purely deterministic and exactly reversible", () => {
  const samplePoints = [0, 0.09, 0.25, 0.37, 0.54, 0.69, 0.78, 0.85, 0.96, 1];
  const forward = samplePoints.map((p) => computeFilmState(p));
  const backward = [...samplePoints].reverse().map((p) => computeFilmState(p)).reverse();
  assert.deepEqual(forward, backward);
});

test("beam travels monotonically across all four nodes and seals draw in sequence", () => {
  assert.equal(FILM_NODES.length, 4);
  assert.equal(FILM_SEALS.length, 3);

  const b0 = computeFilmState(0.15).beamProgress;
  const b1 = computeFilmState(0.26).beamProgress;
  const b2 = computeFilmState(0.38).beamProgress;
  const b3 = computeFilmState(0.495).beamProgress;
  assert.ok(b0 < b1 && b1 < b2 && b2 < b3, "beam progress should strictly increase");
  assert.equal(b3, 1);

  // Roadmap path & step reveals locked to exact SVG arc-length fractions (0.2365, 0.5155, 0.7015, 0.8842)
  const ft0 = computeFilmState(0.145 + 0.345 * 0.24).flowTheater;
  const ft1 = computeFilmState(0.145 + 0.345 * 0.53).flowTheater;
  const ft2 = computeFilmState(0.145 + 0.345 * 0.73).flowTheater;
  const ft3 = computeFilmState(0.145 + 0.345 * 0.94).flowTheater;
  assert.equal(ft0.activeStep, 0);
  assert.equal(ft0.nodeReveals[0], 1);
  assert.equal(ft1.activeStep, 1);
  assert.equal(ft1.nodeReveals[1], 1);
  assert.ok(ft1.urlType > 0.5, "PR URL should type while step 02 is focused");
  assert.equal(ft2.activeStep, 2);
  assert.equal(ft2.nodeReveals[2], 1);
  assert.ok(ft2.passedCount >= 2, "scanline should pass verification gates while step 03 is focused");
  assert.equal(ft3.activeStep, 3);
  assert.equal(ft3.nodeReveals[3], 1);
  assert.ok(ft3.leagueBars > 0.8 && ft3.tieLock > 0.8, "league bars and #1 tie bracket lock at step 04");

  const midSeal = computeFilmState(0.585);
  assert.ok(midSeal.sealDraws[0] > midSeal.sealDraws[1], "first seal leads second");
  assert.ok(midSeal.sealDraws[1] > midSeal.sealDraws[2], "second seal leads third");

  const settledFair = computeFilmState(0.65);
  assert.deepEqual(settledFair.sealDraws, [1, 1, 1]);
});

test("header polarity inverts strictly during the full-bleed phosphor chapter", () => {
  assert.equal(computeFilmState(0.60).headerPolarity, "dark");
  assert.equal(computeFilmState(0.60).headerTransition, false);
  assert.equal(computeFilmState(0.71).headerTransition, true);
  assert.equal(computeFilmState(0.76).headerPolarity, "accent");
  assert.equal(computeFilmState(0.79).headerPolarity, "accent");
  assert.equal(computeFilmState(0.79).headerTransition, false);
  assert.equal(computeFilmState(0.855).headerTransition, true);
  assert.equal(computeFilmState(0.92).headerPolarity, "dark");
  assert.equal(computeFilmState(0.92).headerTransition, false);
});

test("halftoneDotRadius clamps coverage and mulberry32 is deterministic", () => {
  assert.equal(halftoneDotRadius(-1, 8), 0);
  assert.equal(halftoneDotRadius(1, 10, 0.5), 5);
  const a = mulberry32(88421);
  const b = mulberry32(88421);
  assert.deepEqual([a(), a(), a()], [b(), b(), b()]);
});
