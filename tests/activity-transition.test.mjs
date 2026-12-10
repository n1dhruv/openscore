import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

const source = readFileSync(
  new URL("../src/app/(workspace)/profile/activity-transition.ts", import.meta.url),
  "utf8",
);
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext },
});
const {
  computeWeeklyBarDelayMs,
  isWeeklyMode,
  resolveHeightTransitionSpec,
  resolveSkylineTargetView,
  shouldLockViewportHeight,
} = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`);

test("shouldLockViewportHeight defers steady daily<->3d morphs to ContributionSkyline", () => {
  assert.equal(shouldLockViewportHeight("daily", "3d", false), false);
  assert.equal(shouldLockViewportHeight("3d", "daily", false), false);
  assert.equal(shouldLockViewportHeight("daily", "weekly", false), true);
  assert.equal(shouldLockViewportHeight("3d", "weekly", false), true);
  assert.equal(shouldLockViewportHeight("weekly", "daily", false), true);
  assert.equal(shouldLockViewportHeight("weekly", "3d", false), true);
  assert.equal(shouldLockViewportHeight("3d", "daily", true), true);
});

test("resolveSkylineTargetView preserves active skyline pose while exiting to weekly", () => {
  assert.equal(resolveSkylineTargetView("weekly", "3d"), "3d");
  assert.equal(resolveSkylineTargetView("weekly", "2d"), "2d");
  assert.equal(resolveSkylineTargetView("3d", "2d"), "3d");
  assert.equal(resolveSkylineTargetView("daily", "3d"), "2d");
});

test("resolveHeightTransitionSpec aligns 3D growth with skyline morph and uses crisp panel timing otherwise", () => {
  const to3d = resolveHeightTransitionSpec(190, 420, "3d");
  assert.equal(to3d.durationMs, 1300);
  assert.equal(to3d.easing, "cubic-bezier(0.65, 0, 0.35, 1)");

  const from3dToWeekly = resolveHeightTransitionSpec(420, 190, "weekly");
  assert.equal(from3dToWeekly.durationMs, 460);

  const dailyToWeekly = resolveHeightTransitionSpec(142, 190, "weekly");
  assert.equal(dailyToWeekly.durationMs, 400);

  const weeklyToDaily = resolveHeightTransitionSpec(190, 142, "daily");
  assert.equal(weeklyToDaily.durationMs, 400);
});

test("computeWeeklyBarDelayMs creates a bounded left-to-right wave across weeks", () => {
  assert.equal(computeWeeklyBarDelayMs(0, 53), 0);
  assert.equal(computeWeeklyBarDelayMs(26, 53), 75);
  assert.equal(computeWeeklyBarDelayMs(52, 53), 150);
  assert.equal(computeWeeklyBarDelayMs(100, 53), 150);
  assert.equal(computeWeeklyBarDelayMs(0, 1), 0);
  assert.equal(isWeeklyMode("weekly"), true);
  assert.equal(isWeeklyMode("daily"), false);
});
