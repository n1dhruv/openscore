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
  const references = load("../src/lib/pr-references.ts");
  const { fetchFullGitHubPr } = load("../src/lib/github-pr.ts", (name) => {
    assert.ok(name === "server-only" || name === "./pr-references");
    return name === "./pr-references" ? references : {};
  }, fetchFixture);

  const payload = await fetchFullGitHubPr({ owner: "acme", repo: "widget", number: 7, canonicalUrl: prUrl }, null);
  assert.deepEqual(payload.comments.map((comment) => comment.body), ["Page 1", "Page 2"]);
  assert.equal(payload.linkedIssues[0].url, issueUrl);
  assert.ok(calls.includes(`${issuePath}/comments`));
  assert.equal(payload.filesTruncated, true);
  assert.match(payload.warnings.join(" "), /Changed files could not be fully loaded/);
});
