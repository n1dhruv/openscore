import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import ts from "typescript";

const source = readFileSync(new URL("../src/lib/demo-data.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext } });
const {
  demoContributors,
  demoPrUrls,
  evaluateDemoSubmission,
  formatPoints,
  parsePullRequestUrl,
  rankContributors,
  scoreFactors,
  totalPoints,
} = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`);

test("canonicalizes PR URLs and rejects other hosts, schemes, and paths", () => {
  assert.equal(parsePullRequestUrl(" https://GitHub.com/Sindresorhus/Ky/pull/877/?tab=files#diff "), demoPrUrls.scored);
  for (const input of [
    "https://github.com.example/owner/repo/pull/123",
    "https://github.com:444/owner/repo/pull/123",
    "https://name:secret@github.com/owner/repo/pull/123",
    "http://github.com/owner/repo/pull/123",
    "https://github.com/owner/repo/issues/123",
    "https://github.com/owner/repo/pull/123/files",
    "garbage",
  ]) {
    assert.equal(parsePullRequestUrl(input), null, input);
  }
});

test("shares ranks on a tie and omits uncredited contributors", () => {
  const ranked = rankContributors([...demoContributors, { handle: "new", name: "New", bio: "", pullRequests: [] }]);
  assert.deepEqual(ranked.map(({ rank, points }) => [rank, points]), [[1, 258], [2, 178], [2, 178], [4, 71]]);
});

test("models success, duplicate, ineligible and retryable verification", () => {
  const scored = evaluateDemoSubmission(demoPrUrls.scored);
  assert.equal(scored.status, "scored");
  assert.equal(formatPoints(totalPoints([scored.pr])), "8.4");
  assert.equal(evaluateDemoSubmission(demoPrUrls.pending).status, "pending");
  assert.equal(evaluateDemoSubmission(demoPrUrls.pending, true).status, "scored");
  assert.equal(evaluateDemoSubmission(demoPrUrls.ineligible).status, "ineligible");
  assert.match(evaluateDemoSubmission(demoContributors[0].pullRequests[0].url).reason, /already appears/);
  assert.equal(evaluateDemoSubmission("https://github.com/owner/repo/pull/123", true).status, "pending");
});

test("each fixture stays within the proposed component maxima", () => {
  assert.equal(scoreFactors.reduce((total, factor) => total + factor.maximum, 0), 100);
  for (const contributor of demoContributors) {
    for (const pr of contributor.pullRequests) {
      for (const { key, maximum } of scoreFactors) {
        assert.ok(pr.evidence[key] >= 0 && pr.evidence[key] <= maximum, `${pr.url}: ${key}`);
      }
    }
  }
});
