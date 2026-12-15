import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

function load(path, requireModule, fetchFixture) {
  const source = readFileSync(new URL(path, import.meta.url), "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const exports = {};
  Function("require", "exports", "fetch", outputText)(requireModule, exports, fetchFixture);
  return exports;
}

function loadInspector(fetchFixture) {
  const references = load("../src/lib/pr-references.ts");
  const engine = load("../src/lib/scoring-engine.ts");
  const preview = load("../src/lib/github-pr-score.ts", (name) => {
    if (name === "server-only") return {};
    if (name === "./scoring-engine") return engine;
    assert.equal(name, "./osi-licenses.json");
    return { default: JSON.parse(readFileSync(new URL("../src/lib/osi-licenses.json", import.meta.url), "utf8")) };
  });
  return load("../src/lib/github-pr.ts", (name) => {
    if (name === "./pr-references") return references;
    if (name === "./github-pr-score") return preview;
    assert.equal(name, "server-only");
    return {};
  }, fetchFixture);
}

test("fetches another page of discussion and a cross-repository issue with the same number as the PR", async () => {
  const repoPath = "/repos/acme/widget";
  const prPath = `${repoPath}/pulls/7`;
  const commentsPath = `${repoPath}/issues/7/comments`;
  const issuePath = "/repos/acme/docs/issues/7";
  const date = "2026-12-01T10:00:00Z";
  const prUrl = "https://github.com/acme/widget/pull/7";
  const issueUrl = "https://github.com/acme/docs/issues/7";
  const calls = [];
  const fetchFixture = async (url) => {
    const target = new URL(url);
    assert.equal(target.origin, "https://api.github.com");
    calls.push(target.pathname);
    if (target.pathname === prPath) {
      return Response.json({
        id: 100,
        number: 7,
        title: "Update the documentation",
        body: "Fixes acme/docs#7",
        html_url: prUrl,
        state: "open",
        base: { ref: "main" },
        head: { ref: "docs" },
        created_at: date,
        changed_files: 1,
      });
    }
    if (target.pathname === repoPath) {
      return Response.json({ name: "widget", full_name: "acme/widget", owner: { login: "acme" } });
    }
    if (target.pathname === issuePath) {
      return Response.json({ number: 7, title: "Clarify examples", html_url: issueUrl, state: "open", created_at: date });
    }
    if (target.pathname === `${prPath}/files`) return new Response(null, { status: 503 });
    if (target.pathname === `${repoPath}/languages`) return Response.json({});
    if (target.pathname === commentsPath) {
      const page = target.searchParams.get("page") === "2" ? 2 : 1;
      const headers = page === 1
        ? { Link: `<https://api.github.com${commentsPath}?page=2>; rel="next"` }
        : undefined;
      return Response.json([{ id: page, body: `Page ${page}`, created_at: date }], { headers });
    }
    return Response.json([]);
  };
  const { inspectGitHubPr } = loadInspector(fetchFixture);

  const { payload, evidence } = await inspectGitHubPr({ owner: "acme", repo: "widget", number: 7, canonicalUrl: prUrl }, null);
  assert.equal(evidence, null);
  assert.deepEqual(payload.comments.map((comment) => comment.body), ["Page 1", "Page 2"]);
  assert.equal(payload.linkedIssues[0].url, issueUrl);
  assert.ok(calls.includes(`${issuePath}/comments`));
  assert.equal(payload.filesTruncated, true);
  assert.match(payload.warnings.join(" "), /Changed files could not be fully loaded/);
  assert.equal(payload.scorePreview.score.reason, "not_merged");
});

test("the inspector scores an independently merged PR, withholds unverified bonuses and explains partial evidence", async () => {
  const repoPath = "/repos/acme/widget";
  const prPath = `${repoPath}/pulls/7`;
  const prUrl = "https://github.com/acme/widget/pull/7";
  const mergedAt = "2020-12-01T10:00:00Z";
  const headSha = "b".repeat(40);
  const prId = 3_456_789_123;
  let license = "MIT";
  let hasAdmin = false;
  let closingPrId = prId;
  let truncateFiles = false;
  let activityPageCount = 1;
  let failedActivityPage = 0;
  const fetchFixture = async (url, init) => {
    const { pathname } = new URL(url);
    if (pathname === prPath) {
      return Response.json({
        id: prId, number: 7, title: "Update widget",
        body: "Closes #42", html_url: prUrl,
        state: "closed", merged: true, merged_at: mergedAt,
        merged_by: { id: 22, type: "User", login: "maintainer" },
        user: { id: 11, type: "User", login: "dev" },
        base: { ref: "main" }, head: { ref: "fix", sha: headSha },
        created_at: "2020-11-25T10:00:00Z", changed_files: 4,
      });
    }
    if (pathname === repoPath) {
      return Response.json({
        name: "widget", full_name: "acme/widget", owner: { id: 99, login: "acme" },
        private: false, visibility: "public", license: { spdx_id: license },
        stargazers_count: 100, default_branch: "main", permissions: { admin: hasAdmin },
      });
    }
    if (pathname === `${repoPath}/contributors`) {
      assert.equal(new URL(url).searchParams.has("anon"), false);
      return Response.json([{ id: 11 }], { headers: { Link: `<https://api.github.com${repoPath}/contributors?per_page=1&page=5>; rel="last"` } });
    }
    if (pathname === `${repoPath}/commits`) {
      const next = new URL(url);
      assert.equal(next.searchParams.get("sha"), "main");
      assert.equal(next.searchParams.get("until"), "2020-12-01T10:00:00.000Z");
      const page = Number(next.searchParams.get("page") ?? "1");
      if (page === failedActivityPage) return new Response(null, { status: 503 });
      next.searchParams.set("page", String(page + 1));
      const headers = page < activityPageCount ? { Link: `<${next}>; rel="next"` } : undefined;
      const dates = page > 3 ? ["2020-11-12T10:00:00Z", "2020-11-06T10:00:00Z"]
        : ["2020-11-22T10:00:00Z", "2020-11-28T10:00:00Z"];
      return Response.json(dates.map((date) => ({ commit: { committer: { date } } })), { headers });
    }
    if (pathname === `${prPath}/files`) {
      const files = [
        { filename: "src/widget.ts", additions: 25, deletions: 5, patch: "@@\n+export const widget = 1;" },
        { filename: "package-lock.json", additions: 500, deletions: 5, patch: "@@\n+{}" },
        { filename: "src/generated/catalog.ts", additions: 500, deletions: 5, patch: "@@\n+[]" },
        { filename: "vendor/lib.ts", additions: 500, deletions: 5, patch: "@@\n+[]" },
      ];
      return Response.json(truncateFiles ? files.slice(0, 1) : files);
    }
    if (pathname === "/graphql") {
      assert.equal(init.headers.Authorization, "Bearer session-fixture");
      return Response.json({ data: { repository: { pullRequest: { closingIssuesReferences: { nodes: [{
        number: 42,
        fullDatabaseId: "5678901234",
        repository: { name: "widget", owner: { login: "acme" } },
        closed: true,
        stateReason: "COMPLETED",
        timelineItems: { nodes: [{ createdAt: mergedAt, closer: { fullDatabaseId: String(closingPrId) } }] },
      }] } } } } });
    }
    if (pathname === `${repoPath}/issues/42`) {
      return Response.json({ number: 42, title: "Fix widget", state: "closed", created_at: mergedAt });
    }
    if (pathname.endsWith("/check-runs")) {
      return Response.json({ total_count: 1, check_runs: [{ id: 1, name: "tests", status: "completed", conclusion: "success" }] });
    }
    return Response.json([]);
  };
  const { inspectGitHubPr } = loadInspector(fetchFixture);
  const { scorePullRequest } = load("../src/lib/scoring-engine.ts");
  const { recordLeagueSubmission } = load("../src/lib/league.ts", (name) => {
    if (name === "server-only") return {};
    if (name === "./scoring-engine") return { scorePullRequest };
    if (name === "./pr-url") return load("../src/lib/pr-url.ts");
    assert.equal(name, "./database");
    return { database: () => assert.fail("A different author must not reach the database") };
  });
  const parsed = { owner: "acme", repo: "widget", number: 7, canonicalUrl: prUrl };
  const read = async (token = "session-fixture", viewerId) => (await inspectGitHubPr(parsed, token, viewerId)).payload.scorePreview;

  const authenticated = await read();
  assert.equal(authenticated.score.status, "scored");
  assert.equal(authenticated.score.totalTenths, 66);
  assert.deepEqual(authenticated.score.breakdown.scope, { tenths: 4, effectiveLines: 25 });
  assert.deepEqual(authenticated.score.breakdown.issue, { tenths: 15, issueId: 5678901234 });
  assert.equal(authenticated.score.breakdown.tests.tenths, 0);
  assert.equal(authenticated.score.breakdown.approval.tenths, 0);

  const authored = await inspectGitHubPr(parsed, "session-fixture", 11);
  assert.deepEqual(scorePullRequest(authored.evidence), authenticated.score);

  activityPageCount = 5;
  assert.equal((await read()).repositoryIncomplete, true);
  const busyRepository = await inspectGitHubPr(parsed, "session-fixture", 11);
  assert.equal(busyRepository.payload.scorePreview.repositoryIncomplete, false);
  const busyRepositoryScore = scorePullRequest(busyRepository.evidence);
  assert.equal(busyRepositoryScore.status, "scored");
  assert.equal(busyRepositoryScore.breakdown.repository.activeWeeks, 4);

  failedActivityPage = 4;
  const interrupted = await inspectGitHubPr(parsed, "session-fixture", 11);
  assert.equal(scorePullRequest(interrupted.evidence).reason, "incomplete_repository_metrics");
  failedActivityPage = 0;
  activityPageCount = 1;

  const otherAccount = await inspectGitHubPr(parsed, "session-fixture", 22);
  assert.equal(otherAccount.evidence, null);
  assert.deepEqual(
    await recordLeagueSubmission({ github_user_id: "22", token_hash: "fixture" }, otherAccount.payload, otherAccount.evidence),
    { status: "not_author" },
  );

  const guest = await read(null);
  assert.equal(guest.issueEvidenceUnavailable, true);
  assert.equal(guest.score.totalTenths, 51);

  closingPrId++;
  assert.equal((await read()).score.breakdown.issue.tenths, 0);

  truncateFiles = true;
  assert.equal((await read()).scopeIncomplete, true);
  const incomplete = await inspectGitHubPr(parsed, "session-fixture", 11);
  assert.equal(incomplete.payload.scorePreview.score.status, "scored");
  assert.equal(scorePullRequest(incomplete.evidence).reason, "incomplete_diff");

  hasAdmin = true;
  assert.equal((await read("session-fixture", 99)).score.status, "scored");
  assert.equal((await read("session-fixture", 11)).score.reason, "contributor_controls_repository");

  license = "NOASSERTION";
  const mixedLicense = await read(null);
  assert.equal(mixedLicense.score.status, "rejected");
  assert.equal(mixedLicense.score.totalTenths, 0);
  assert.equal(mixedLicense.score.reason, "open_source_license_not_verified");
  assert.equal(mixedLicense.licenseEstimate.totalTenths, guest.score.totalTenths);
  assert.deepEqual(mixedLicense.licenseEstimate.breakdown, guest.score.breakdown);
  assert.equal((await read("session-fixture", 11)).licenseEstimate, undefined);
});
