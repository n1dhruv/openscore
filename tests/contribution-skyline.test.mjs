import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

const fullSource = readFileSync(
  new URL("../src/components/ui/contribution-skyline.tsx", import.meta.url),
  "utf8",
);
const start = fullSource.indexOf("// #region contributions");
const end = fullSource.indexOf("// #endregion");
assert.ok(start !== -1 && end !== -1 && end > start, "Expected contributions helper region markers");

const regionSource = fullSource.slice(start, end);
const { outputText } = ts.transpileModule(regionSource, {
  compilerOptions: { module: ts.ModuleKind.ESNext },
});
const {
  DAY_MS,
  dayMs,
  toKey,
  buildGrid,
  computeStats,
  levelOf,
  monthLabels,
  camera,
  project,
  resolvePalette,
} = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`);

test("dayMs parses YYYY-MM-DD in UTC without timezone drift", () => {
  const ms = dayMs("2026-12-09");
  assert.equal(ms, Date.UTC(2026, 11, 9));
  assert.equal(toKey(ms), "2026-12-09");
});

test("buildGrid keeps empty data at zero and preserves 95th percentile levels", () => {
  const endMs = dayMs("2026-12-09");
  const empty = buildGrid([], endMs, 0);
  assert.equal(empty.max, 0);
  assert.ok(empty.weeks >= 52);
  assert.ok(empty.cells.every((c) => c.count === 0 && c.level === 0));

  const entries = [
    { date: "2026-12-01", count: 2 },
    { date: "2026-12-01", count: 3 },
    { date: "2026-12-02", count: 10 },
    { date: "2026-12-03", count: -5 },
    ...Array.from({ length: 20 }, (_, i) => ({
      date: toKey(endMs - (i + 10) * DAY_MS),
      count: 4,
    })),
    { date: "2026-12-08", count: 120 },
  ];
  const grid = buildGrid(entries, endMs, 0);
  const dec1 = grid.cells.find((c) => c.date === "2026-12-01");
  const dec2 = grid.cells.find((c) => c.date === "2026-12-02");
  const dec3 = grid.cells.find((c) => c.date === "2026-12-03");
  assert.equal(dec1?.count, 5);
  assert.equal(dec2?.count, 10);
  assert.equal(dec3?.count, 0);
  assert.equal(grid.max, 120);
  assert.equal(levelOf(0, 10), 0);
  assert.ok((dec2?.level ?? 0) === 4, "95th percentile prevents outlier from flattening active days");
});

test("computeStats reports total, busiest day, longest streak, and active streak through yesterday", () => {
  const endMs = dayMs("2026-12-09");
  const data = [
    { date: "2026-11-10", count: 2 },
    { date: "2026-11-11", count: 4 },
    { date: "2026-11-12", count: 9 },
    { date: "2026-11-13", count: 1 },
    { date: "2026-12-07", count: 3 },
    { date: "2026-12-08", count: 5 },
  ];
  const { cells } = buildGrid(data, endMs, 0);
  const stats = computeStats(cells);
  assert.equal(stats.total, 24);
  assert.deepEqual(stats.busiest, { count: 9, date: "2026-11-12" });
  assert.deepEqual(stats.longest, { days: 4, start: "2026-11-10", end: "2026-11-13" });
  assert.deepEqual(stats.current, { days: 2, start: "2026-12-07", end: "2026-12-08" });
});

test("monthLabels drops cramped leading month and camera transitions 2D to 3D", () => {
  const endMs = dayMs("2026-12-09");
  const { cells, weeks } = buildGrid([], endMs, 0);
  const labels = monthLabels(cells, weeks, "en-US");
  assert.ok(labels.length >= 11);
  if (labels.length >= 2) {
    assert.ok(labels[1].week - labels[0].week >= 3);
  }

  const flat = camera(0);
  const iso = camera(1);
  const [, yFlatLow] = project(flat, 10, 3, 0);
  const [, yFlatHigh] = project(flat, 10, 3, 5);
  const [, yIsoLow] = project(iso, 10, 3, 0);
  const [, yIsoHigh] = project(iso, 10, 3, 5);
  assert.ok(Math.abs(yFlatLow - yFlatHigh) < 1e-9, "2D camera hides bar height");
  assert.ok(yIsoHigh < yIsoLow, "3D camera extrudes taller bars upward");

  const darkPalette = resolvePalette("github", true);
  assert.equal(darkPalette[3], "#39d353");
});
