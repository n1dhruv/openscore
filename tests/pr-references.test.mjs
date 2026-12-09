import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

const source = readFileSync(new URL("../src/lib/pr-references.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const { extractReferencedIssues } = await import(
  `data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`
);

test("extractReferencedIssues detects closing keywords, issue URLs, and cross-repo refs", () => {
  const refs = extractReferencedIssues(
    [
      "Fix parser edge case (Closes #42)",
      "Also related to https://github.com/other-org/core/issues/108 and fixes org/other#19.",
      "Duplicate Fixes #42 should deduplicate.",
      "See org/docs#20 for related work.",
    ],
    "sample-org",
    "streamline",
  );

  assert.deepEqual(refs, [
    { owner: "sample-org", repo: "streamline", number: 42, isClosing: true },
    { owner: "org", repo: "other", number: 19, isClosing: true },
    { owner: "other-org", repo: "core", number: 108, isClosing: false },
    { owner: "org", repo: "docs", number: 20, isClosing: false },
  ]);
});
