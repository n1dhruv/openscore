import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

const source = readFileSync(new URL("../src/lib/pr-threads.ts", import.meta.url), "utf8");
const cleaned = source
  .replace('"use client";', "")
  .replace('import { useSyncExternalStore } from "react";', "const useSyncExternalStore = () => [];");

const { outputText } = ts.transpileModule(cleaned, {
  compilerOptions: { module: ts.ModuleKind.ESNext },
});
const { createPrChatThread, applyPrReevaluation, saveNewPrThread, updatePrThreadEvaluation, readPrThreadsSnapshot } = await import(
  `data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`
);

function samplePayload(fetchedAt, state, commitsCount) {
  return {
    fetchedAt,
    authenticatedFetch: false,
    canonicalUrl: "https://github.com/sample-org/streamline/pull/482",
    pr: {
      id: 1,
      number: 482,
      title: "Fix parser",
      body: "Closes #12",
      url: "https://github.com/sample-org/streamline/pull/482",
      state,
      isDraft: false,
      merged: state === "MERGED",
      createdAt: "2026-12-01T10:00:00Z",
      updatedAt: fetchedAt,
      closedAt: null,
      mergedAt: null,
      mergeCommitSha: null,
      headSha: null,
      baseRef: "main",
      headRef: "fix",
      headRepoFullName: "dev/streamline",
      author: { id: 1, login: "dev", avatarUrl: null, url: "https://github.com/dev", association: "NONE" },
      mergedBy: null,
      labels: [],
      assignees: [],
      requestedReviewers: [],
      milestone: null,
      commitsCount,
      changedFilesCount: 2,
      additions: 10,
      deletions: 4,
      mergeableState: null,
      reactions: null,
    },
    repository: {
      owner: "sample-org",
      repo: "streamline",
      nameWithOwner: "sample-org/streamline",
      description: null,
      url: "https://github.com/sample-org/streamline",
      isPrivate: false,
      isFork: false,
      isArchived: false,
      defaultBranch: "main",
      stargazersCount: 10,
      forksCount: 2,
      subscribersCount: 1,
      openIssuesCount: 1,
      contributorsCount: 3,
      primaryLanguage: "TypeScript",
      languages: [],
      topics: [],
      licenseName: "MIT",
      ownerId: 99,
      createdAt: "2024-01-01T00:00:00Z",
      updatedAt: fetchedAt,
      pushedAt: fetchedAt,
    },
    linkedIssues: [],
    commits: [],
    files: [],
    filesTruncated: false,
    comments: [],
    reviews: [],
    checkRuns: [],
    timeline: [],
  };
}

test("createPrChatThread and applyPrReevaluation preserve thread identity and prepend history", () => {
  const created = createPrChatThread(samplePayload("2026-12-09T10:00:00Z", "OPEN", 2), "thread-1");
  assert.equal(created.id, "thread-1");
  assert.equal(created.history.length, 1);
  assert.equal(created.history[0].state, "OPEN");

  const reevaluated = applyPrReevaluation(created, samplePayload("2026-12-09T11:00:00Z", "MERGED", 3));
  assert.equal(reevaluated.id, "thread-1");
  assert.equal(reevaluated.history.length, 2);
  assert.equal(reevaluated.history[0].state, "MERGED");
  assert.equal(reevaluated.history[0].commitsCount, 3);
  assert.equal(reevaluated.history[1].state, "OPEN");
  assert.equal(reevaluated.history[1].payload, created.payload);
});

test("a failed local write keeps the saved chat and makes the failure visible to the caller", () => {
  let stored = null;
  let atCapacity = false;
  globalThis.window = {
    localStorage: {
      getItem: () => stored,
      setItem: (_, value) => {
        if (atCapacity) throw new DOMException("Storage full", "QuotaExceededError");
        stored = value;
      },
    },
    dispatchEvent() {},
  };
  try {
    const thread = saveNewPrThread(samplePayload("2026-12-09T10:00:00Z", "OPEN", 2));
    assert.ok(thread);
    atCapacity = true;
    const refreshed = samplePayload("2026-12-09T11:00:00Z", "MERGED", 3);
    assert.equal(updatePrThreadEvaluation(thread.id, refreshed), null);
    assert.equal(saveNewPrThread(refreshed), null);
    assert.deepEqual(readPrThreadsSnapshot(), [thread]);
  } finally {
    delete globalThis.window;
  }
});
