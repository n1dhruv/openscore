import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import ts from "typescript";

const fullSource = readFileSync(
  new URL("../src/components/ui/halftone-wordmark-footer.tsx", import.meta.url),
  "utf8"
);
const start = fullSource.indexOf("// #region halftone");
const end = fullSource.indexOf("// #endregion");
assert.ok(start !== -1 && end !== -1 && end > start, "Expected halftone helper region markers");

const regionSource = fullSource.slice(start, end);
const { outputText } = ts.transpileModule(regionSource, {
  compilerOptions: { module: ts.ModuleKind.ESNext },
});
const {
  hwfHex,
  hwfRadius,
  hwfStep,
  hwfWarmth,
  hwfFitSize,
} = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`);

test("hwfHex parses 3-digit and 6-digit hex strings and rejects invalid input", () => {
  assert.deepEqual(hwfHex("#39d353"), [57, 211, 83]);
  assert.deepEqual(hwfHex("0f8"), [0, 255, 136]);
  assert.equal(hwfHex("not-a-color"), null);
});

test("hwfRadius clamps coverage to [0, 1] and scales area-proportionally", () => {
  assert.equal(hwfRadius(-0.5, 6), 0);
  assert.equal(hwfRadius(1.5, 6), 6 * 0.56);
  assert.equal(hwfRadius(0.25, 10), 0.5 * 10 * 0.56);
});

test("hwfStep pushes dots away from pointer within radius and relaxes back home", () => {
  const pushed = hwfStep(100, 100, 0, 0, 100, 100, 110, 100, 80);
  assert.ok(pushed[0] < 100, "dot should move left away from pointer to its right");

  const settled = hwfStep(120, 100, 0, 0, 100, 100, -500, -500, 80);
  assert.ok(settled[0] < 120 && settled[0] > 100, "dot outside pointer radius should spring toward home");
});

test("hwfWarmth and hwfFitSize compute normalized displacement and fit scale", () => {
  assert.equal(hwfWarmth(10, 10, 10, 10, 28), 0);
  assert.equal(hwfWarmth(38, 10, 10, 10, 28), 1);
  assert.equal(hwfFitSize(200, 1000), 500);
  assert.equal(hwfFitSize(0, 1000), 0);
});
