import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

const source = readFileSync(new URL("../src/lib/pr-url.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext },
});
const { parseGitHubPrUrl } = await import(
  `data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`
);

test("parseGitHubPrUrl accepts canonical github.com pull request URLs", () => {
  assert.deepEqual(parseGitHubPrUrl("  https://github.com/sample-org/streamline/pull/482/ "), {
    owner: "sample-org",
    repo: "streamline",
    number: 482,
    canonicalUrl: "https://github.com/sample-org/streamline/pull/482",
  });
});

test("parseGitHubPrUrl rejects non-HTTPS, non-GitHub hosts, and invalid PR paths", () => {
  assert.equal(parseGitHubPrUrl(""), null);
  assert.equal(parseGitHubPrUrl("http://github.com/org/repo/pull/1"), null);
  assert.equal(parseGitHubPrUrl("https://github.com.evil.com/org/repo/pull/1"), null);
  assert.equal(parseGitHubPrUrl("https://github.com/org/repo/issues/1"), null);
  assert.equal(parseGitHubPrUrl("https://github.com/org/repo/pull/0"), null);
  assert.equal(parseGitHubPrUrl("https://github.com/org/../pull/12"), null);
});
