import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

const source = readFileSync(new URL("../src/lib/auth/profile-stats.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext },
});
const { summarizeContributionActivity } = await import(
  `data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`
);

test("summarizeContributionActivity calculates totals, streaks, busiest day, and weekly buckets", () => {
  const contributions = {
    totalCommitContributions: 42,
    totalIssueContributions: 3,
    totalPullRequestContributions: 7,
    totalPullRequestReviewContributions: 5,
    contributionCalendar: {
      totalContributions: 18,
      weeks: [
        {
          firstDay: "2026-11-29",
          contributionDays: [
            { date: "2026-11-29", weekday: 0, contributionCount: 0, contributionLevel: "NONE" },
            { date: "2026-11-30", weekday: 1, contributionCount: 2, contributionLevel: "FIRST_QUARTILE" },
            { date: "2026-12-01", weekday: 2, contributionCount: 6, contributionLevel: "FOURTH_QUARTILE" },
            { date: "2026-12-02", weekday: 3, contributionCount: 1, contributionLevel: "FIRST_QUARTILE" },
            { date: "2026-12-03", weekday: 4, contributionCount: 0, contributionLevel: "NONE" },
          ],
        },
        {
          firstDay: "2026-12-06",
          contributionDays: [
            { date: "2026-12-06", weekday: 0, contributionCount: 0, contributionLevel: "NONE" },
            { date: "2026-12-07", weekday: 1, contributionCount: 4, contributionLevel: "SECOND_QUARTILE" },
            { date: "2026-12-08", weekday: 2, contributionCount: 5, contributionLevel: "THIRD_QUARTILE" },
            { date: "2026-12-09", weekday: 3, contributionCount: 0, contributionLevel: "NONE" },
          ],
        },
      ],
    },
  };

  const summary = summarizeContributionActivity(contributions);
  assert.equal(summary.total, 18);
  assert.equal(summary.busiestCount, 6);
  assert.equal(summary.busiestDate, "2026-12-01");
  assert.equal(summary.longestStreakDays, 3);
  assert.equal(summary.currentStreakDays, 2);
  assert.deepEqual(summary.weekly, [
    { firstDay: "2026-11-29", lastDay: "2026-12-03", count: 9 },
    { firstDay: "2026-12-06", lastDay: "2026-12-09", count: 9 },
  ]);
});

test("summarizeContributionActivity handles an empty calendar safely", () => {
  const summary = summarizeContributionActivity({
    totalCommitContributions: 0,
    totalIssueContributions: 0,
    totalPullRequestContributions: 0,
    totalPullRequestReviewContributions: 0,
    contributionCalendar: {
      totalContributions: 0,
      weeks: [],
    },
  });

  assert.equal(summary.total, 0);
  assert.equal(summary.busiestCount, 0);
  assert.equal(summary.busiestDate, null);
  assert.equal(summary.longestStreakDays, 0);
  assert.equal(summary.currentStreakDays, 0);
  assert.deepEqual(summary.weekly, []);
});
