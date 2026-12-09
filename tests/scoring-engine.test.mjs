import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

const source = readFileSync(new URL("../src/lib/scoring-engine.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2017 },
});
const { scorePullRequest } = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`);

const day = 86_400_000;
const merge = Date.parse("2020-02-01T12:00:00Z");
const baseSha = "a".repeat(40);
const headSha = "b".repeat(40);
const prId = 3_456_789_012;
const reviewer = { id: 22, kind: "user" };

function snapshot() {
  return {
    contributorId: 11,
    observedAt: Date.parse("2026-12-10T00:00:00Z"),
    pr: {
      id: prId,
      state: "merged",
      authorId: 11,
      merger: { id: 22, kind: "user" },
      mergedAt: merge,
      baseSha,
      headSha,
      changedFiles: 0,
    },
    repository: {
      ownerId: 99,
      visibility: "public",
      controlledByContributor: false,
      license: { spdxId: "MIT", osiApproved: true },
      stars: 0,
      contributors: 1,
      defaultBranchCommitTimes: [],
    },
    files: [],
    issues: [],
    regressionTests: [],
    reviews: [],
  };
}

function file(path, additions, deletions = 0, kind = "text") {
  return { path, kind, additions, deletions };
}

function issue(overrides = {}) {
  return { id: 43, stateReason: "completed", closedAt: merge, closedByPrId: prId, ...overrides };
}

function proof(overrides = {}) {
  return {
    reportId: "regression-run-01",
    testPath: "tests/parser.spec.ts",
    assertion: "parses a trailing separator",
    baseSha,
    headSha,
    baseOutcome: "assertion_failed",
    headOutcome: "passed",
    ...overrides,
  };
}

function review(overrides = {}) {
  return {
    id: 71,
    reviewer,
    stateAtMerge: "approved",
    submittedAt: merge - 2000,
    commitSha: headSha,
    maintainerAtReview: true,
    ...overrides,
  };
}

function withFiles(input, files) {
  return { ...input, pr: { ...input.pr, changedFiles: files.length }, files };
}

function scored(input) {
  const result = scorePullRequest(input);
  assert.equal(result.status, "scored");
  return result;
}

test("a verified historical PR can score only the 4.0 base with completed lookups", () => {
  assert.deepEqual(scorePullRequest(snapshot()), {
    version: "1",
    prId,
    status: "scored",
    totalTenths: 40,
    breakdown: {
      merge: { tenths: 40 },
      repository: { tenths: 0, starsTenths: 0, contributorsTenths: 0, activityTenths: 0, activeWeeks: 0 },
      scope: { tenths: 0, effectiveLines: 0 },
      issue: { tenths: 0, reason: "no_attributed_issue_closure" },
      tests: { tenths: 0, reason: "no_verified_regression_test" },
      approval: { tenths: 0, reason: "no_eligible_approval" },
    },
  });
});

test("caps the sum at 10.0 despite oversized metrics and multiple qualifying bonuses", () => {
  const input = withFiles(snapshot(), [
    file("src/parser.ts", Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER),
    file("tests/parser.spec.ts", 12),
  ]);
  input.repository.stars = 100_000;
  input.repository.contributors = 2_000;
  input.repository.defaultBranchCommitTimes = Array.from({ length: 13 }, (_, i) => merge - (i * 7 + 1) * day);
  input.issues = [issue(), issue({ id: 41 }), issue()];
  input.regressionTests = [proof({ reportId: "regression-run-90" }), proof()];
  input.reviews = [review(), review({ id: 69, reviewer: { id: 44, kind: "user" } })];
  assert.deepEqual(scored(input).breakdown, {
    merge: { tenths: 40 },
    repository: { tenths: 15, starsTenths: 5, contributorsTenths: 5, activityTenths: 5, activeWeeks: 13 },
    scope: { tenths: 10, effectiveLines: 300 },
    issue: { tenths: 15, issueId: 41 },
    tests: { tenths: 10, reportId: "regression-run-01" },
    approval: { tenths: 10, reviewId: 69 },
  });
  assert.equal(scored(input).totalTenths, 100);

  const reversed = JSON.parse(JSON.stringify(input));
  for (const key of ["files", "issues", "regressionTests", "reviews"]) reversed[key].reverse();
  reversed.repository.defaultBranchCommitTimes.reverse();
  assert.deepEqual(scorePullRequest(reversed), scorePullRequest(input));
});

test("eligibility gates reject known violations even with favorable bonus evidence", () => {
  const cases = [
    ["contributor_is_not_author", (input) => { input.contributorId = 12; }],
    ["not_merged", (input) => { input.pr.state = "open"; }],
    ["not_merged", (input) => { input.pr.state = "closed"; }],
    ["self_merge", (input) => { input.pr.merger.id = input.pr.authorId; }],
    ["non_human_merger", (input) => { input.pr.merger.kind = "bot"; }],
    ["non_public_repository", (input) => { input.repository.visibility = "private"; }],
    ["non_public_repository", (input) => { input.repository.visibility = "internal"; }],
    ["contributor_controls_repository", (input) => { input.repository.ownerId = input.contributorId; }],
    ["contributor_controls_repository", (input) => { input.repository.controlledByContributor = true; }],
    ["open_source_license_not_verified", (input) => { input.repository.license = { spdxId: "NOASSERTION", osiApproved: false }; }],
  ];
  for (const [reason, apply] of cases) {
    const input = withFiles(snapshot(), [file("tests/parser.spec.ts", 15)]);
    input.issues = [issue()];
    input.regressionTests = [proof()];
    input.reviews = [review()];
    apply(input);
    assert.deepEqual(scorePullRequest(input), { version: "1", prId, status: "rejected", totalTenths: 0, reason });
  }
});

test("missing or malformed required evidence returns a retryable zero-point outcome", () => {
  const cases = [
    ["incomplete_pr", (input) => { input.pr.id = null; }],
    ["incomplete_pr", (input) => { input.pr.authorId = null; }],
    ["incomplete_pr", (input) => { input.pr.merger = null; }],
    ["incomplete_pr", (input) => { input.pr.merger.kind = null; }],
    ["incomplete_pr", (input) => { input.pr.headSha = "b"; }],
    ["incomplete_pr", (input) => { input.pr.mergedAt = input.observedAt + 1; }],
    ["incomplete_repository_eligibility", (input) => { input.repository.ownerId = null; }],
    ["incomplete_repository_eligibility", (input) => { input.repository.controlledByContributor = null; }],
    ["incomplete_repository_eligibility", (input) => { input.repository.license = null; }],
    ["incomplete_repository_eligibility", (input) => { input.repository.license.spdxId = null; }],
    ["incomplete_repository_metrics", (input) => { input.repository.stars = -1; }],
    ["incomplete_repository_metrics", (input) => { input.repository.contributors = null; }],
    ["incomplete_repository_metrics", (input) => { input.repository.contributors = 1.5; }],
    ["incomplete_repository_metrics", (input) => { input.repository.defaultBranchCommitTimes = [NaN]; }],
    ["incomplete_diff", (input) => { input.files = null; }],
    ["incomplete_diff", (input) => { input.pr.changedFiles = 10; }],
    ["incomplete_issue_evidence", (input) => { input.issues = null; }],
    ["incomplete_test_evidence", (input) => { input.regressionTests = null; }],
    ["incomplete_review_evidence", (input) => { input.reviews = null; }],
    ["incomplete_review_evidence", (input) => { input.reviews = [review({ submittedAt: null })]; }],
    ["incomplete_review_evidence", (input) => { input.reviews = [review(), review()]; }],
  ];
  for (const [reason, apply] of cases) {
    const input = snapshot();
    apply(input);
    assert.deepEqual(scorePullRequest(input), {
      version: "1", prId: input.pr.id, status: "pending", totalTenths: 0, reason,
    });
  }
});

test("star and contributor tiers are inclusive with diminishing returns", () => {
  for (const [metric, earned, thresholds] of [
    ["stars", "starsTenths", [5, 25, 100, 500, 2500]],
    ["contributors", "contributorsTenths", [2, 5, 15, 50, 150]],
  ]) {
    const input = snapshot();
    for (const [index, threshold] of thresholds.entries()) {
      input.repository[metric] = threshold - 1;
      assert.equal(scored(input).breakdown.repository[earned], index);
      input.repository[metric] = threshold;
      assert.equal(scored(input).breakdown.repository[earned], index + 1);
    }
  }
});

test("activity uses distinct weeks before merge, including the final partial week at day 90", () => {
  const input = snapshot();
  input.repository.defaultBranchCommitTimes = [
    merge + 1, merge, merge - 1, merge - 1, merge - 7 * day, merge - 7 * day - 1,
    merge - 90 * day, merge - 90 * day - 1,
  ];
  const activity = scored(input).breakdown.repository;
  assert.equal(activity.activeWeeks, 3);
  assert.equal(activity.activityTenths, 2);

  for (const [index, threshold] of [1, 2, 4, 8, 12].entries()) {
    const timestamps = Array.from({ length: threshold }, (_, i) => merge - (i * 7 + 1) * day);
    input.repository.defaultBranchCommitTimes = timestamps.slice(1);
    assert.equal(scored(input).breakdown.repository.activityTenths, index);
    input.repository.defaultBranchCommitTimes = timestamps;
    assert.equal(scored(input).breakdown.repository.activityTenths, index + 1);
  }
});

test("scope counts replacements once and excludes generated, vendored, lock, binary, and submodule files", () => {
  const input = withFiles(snapshot(), [
    file("src/modify.ts", 5, 7), file("src/add.ts", 2), file("src/remove.ts", 0, 1),
    file("gen.ts", 500, 500, "generated"), file("vendor/lib.js", 500, 500, "vendored"),
    file("package-lock.json", 500, 500, "lockfile"), file("hero.png", 500, 500, "binary"),
    file("lib", 500, 500, "submodule"), file("src/rename.ts", 0, 0),
  ]);
  assert.deepEqual(scored(input).breakdown.scope, { tenths: 3, effectiveLines: 10 });

  for (const [index, threshold] of [1, 5, 10, 20, 35, 55, 80, 120, 180, 300].entries()) {
    const below = scored(withFiles(snapshot(), [file("file.ts", threshold - 1)]));
    assert.equal(below.breakdown.scope.tenths, index);
    const at = scored(withFiles(snapshot(), [file("file.ts", threshold)]));
    assert.equal(at.breakdown.scope.tenths, index + 1);
  }
});

test("duplicate paths, unclassified files, and invalid line counts do not finalize a score", () => {
  for (const files of [
    [file("src/dup.ts", 22), file("src/dup.ts", 22)],
    [file("unknown", 300, 0, null)],
    [file("src/file.ts", -1)],
    [file("src/file.ts", 1, Number.POSITIVE_INFINITY)],
  ]) {
    const result = scorePullRequest(withFiles(snapshot(), files));
    assert.equal(result.status, "pending");
    assert.equal(result.reason, "incomplete_diff");
    assert.equal(result.totalTenths, 0);
  }
});

test("issue credit requires a completed issue and closure attributed to this PR", () => {
  const input = snapshot();
  input.issues = [
    issue({ closedAt: null }), issue({ closedAt: merge - 1 }), issue({ closedAt: input.observedAt + 1 }),
    issue({ closedByPrId: null }), issue({ closedByPrId: prId + 1 }),
    issue({ stateReason: "not_planned" }), issue({ stateReason: "duplicate" }),
  ];
  assert.equal(scored(input).breakdown.issue.tenths, 0);
  input.issues.push(issue({ closedAt: input.observedAt }));
  assert.deepEqual(scored(input).breakdown.issue, { tenths: 15, issueId: 43 });
});

test("regression credit needs an added test assertion that fails on the pinned base and passes on the pinned head", () => {
  const input = withFiles(snapshot(), [file("tests/parser.spec.ts", 12), file("generated.test.ts", 5, 0, "generated")]);
  input.regressionTests = [
    proof({ baseOutcome: "passed" }), proof({ baseOutcome: "error" }), proof({ headOutcome: "error" }),
    proof({ headOutcome: "assertion_failed" }), proof({ baseSha: "c".repeat(40) }), proof({ headSha: "c".repeat(40) }),
    proof({ testPath: "tests/other.spec.ts" }), proof({ testPath: "generated.test.ts" }), proof({ assertion: "  " }),
    proof({ reportId: "" }),
  ];
  assert.equal(scored(input).breakdown.tests.tenths, 0);
  input.regressionTests.push(proof());
  assert.deepEqual(scored(input).breakdown.tests, { tenths: 10, reportId: "regression-run-01" });
  assert.equal(scored(withFiles(input, [file("tests/parser.spec.ts", 0, 12)])).breakdown.tests.tenths, 0);
  input.pr.baseSha = null;
  assert.equal(scored(input).breakdown.tests.tenths, 0);
});

test("approvals must be from an independent human maintainer before merge on the final head", () => {
  const cases = [
    { reviewer: { id: 11, kind: "user" } },
    { reviewer: { id: 44, kind: "bot" } },
    { maintainerAtReview: false },
    { maintainerAtReview: null },
    { submittedAt: merge },
    { submittedAt: merge + 1 },
    { commitSha: "c".repeat(40) },
    { stateAtMerge: "dismissed" },
  ];
  const input = snapshot();
  for (const overrides of cases) {
    input.reviews = [review(overrides)];
    assert.equal(scored(input).breakdown.approval.tenths, 0, JSON.stringify(overrides));
  }
  input.reviews = [review({ submittedAt: merge - 1 })];
  assert.deepEqual(scored(input).breakdown.approval, { tenths: 10, reviewId: 71 });
});

test("the latest substantive decision wins per reviewer and ignores comments and post-merge decisions", () => {
  const input = snapshot();
  const negative = review({ id: 72, submittedAt: merge - 1000, stateAtMerge: "changes_requested" });
  input.reviews = [
    negative,
    review(),
    review({ id: 73, submittedAt: merge - 500, stateAtMerge: "commented" }),
    review({ id: 74, submittedAt: merge + 500 }),
  ];
  assert.equal(scored(input).breakdown.approval.tenths, 0);
  input.reviews.push(review({ id: 75, submittedAt: negative.submittedAt }));
  assert.deepEqual(scored(input).breakdown.approval, { tenths: 10, reviewId: 75 });
  input.reviews.push(review({ id: 76, submittedAt: merge - 500, stateAtMerge: "dismissed" }));
  assert.equal(scored(input).breakdown.approval.tenths, 0);
});

test("a saved snapshot replays without mutation and URL aliases yield one stable credit key", () => {
  const input = withFiles(snapshot(), [file("tests/parser.spec.ts", 8)]);
  input.pr.url = "https://github.com/before/widget/pull/2";
  input.issues = [issue()];
  const saved = JSON.stringify(input);
  const first = scored(input);
  assert.equal(JSON.stringify(input), saved);
  assert.deepEqual(scorePullRequest(JSON.parse(saved)), first);
  assert.deepEqual(scorePullRequest({
    ...input,
    pr: { ...input.pr, url: "https://github.com/after/renamed/pull/2" },
  }), first);
  assert.equal(new Set([first.prId, scored(input).prId]).size, 1);
});
