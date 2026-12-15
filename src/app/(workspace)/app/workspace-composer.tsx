"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { ArrowUpIcon, MessageSquareIcon, PlusIcon, PullRequestIcon } from "@/components/icons";
import { saveNewPrThread } from "@/lib/pr-threads";
import type { FetchedPrPayload } from "@/lib/pr-types";
import { parseGitHubPrUrl } from "@/lib/pr-url";
import { WorkspaceSidebarTrigger } from "../workspace-shell";
import styles from "../workspace.module.css";

const EXAMPLE_PR_URL = "https://github.com/prettier/prettier/pull/20716";

export function WorkspaceComposer({ initialUrl = "" }: { initialUrl?: string }) {
  const router = useRouter();
  const [url, setUrl] = useState(initialUrl);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function submitPrUrl(rawUrl: string) {
    const parsed = parseGitHubPrUrl(rawUrl);
    if (!parsed) {
      setError("Enter a valid GitHub PR URL like https://github.com/owner/repo/pull/123.");
      inputRef.current?.focus();
      return;
    }

    setError(null);
    setLoading(true);
    try {
      const response = await fetch("/api/pr/inspect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: parsed.canonicalUrl }),
      });

      const data = (await response.json().catch(() => null)) as
        | (FetchedPrPayload & { error?: never })
        | { error?: string }
        | null;

      if (!response.ok || !data || "error" in data || !("pr" in data)) {
        const message =
          (data && "error" in data && typeof data.error === "string" && data.error) ||
          "Could not fetch that pull request from GitHub.";
        setError(message);
        return;
      }

      const thread = saveNewPrThread(data);
      if (!thread) {
        setError("This browser could not save the PR chat. Check your storage settings or remove an old PR chat and try again.");
        return;
      }
      router.push(`/app/c/${thread.id}`);
    } catch {
      setError("Network error while contacting GitHub. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (loading) return;
    void submitPrUrl(url);
  }

  function handleFillExample() {
    setUrl(EXAMPLE_PR_URL);
    setError(null);
    inputRef.current?.focus();
  }

  return (
    <div className={styles.composerShell}>
      <div className={styles.composerTopRow}>
        <div className={styles.composerTriggerSlot}>
          <WorkspaceSidebarTrigger />
        </div>
        <div className={styles.composerTopSpacer} aria-hidden="true" />
      </div>

      <main className={styles.composerMain} id="workspace-content" tabIndex={-1}>
        <div className={styles.composerCenter}>
          <h1 className={styles.composerTitle}>Score a pull request</h1>

          <form className={styles.promptPill} onSubmit={handleSubmit} noValidate>
            <button
              type="button"
              className={styles.promptIconBtn}
              onClick={handleFillExample}
              disabled={loading}
              aria-label="Fill sample pull request URL"
              title="Fill sample PR URL"
            >
              <PlusIcon />
            </button>

            <input
              ref={inputRef}
              type="url"
              className={styles.promptInput}
              placeholder="Paste a GitHub pull request URL"
              aria-label="GitHub pull request URL"
              value={url}
              disabled={loading}
              onChange={(event) => {
                setUrl(event.target.value);
                if (error) setError(null);
              }}
            />

            <button
              type="button"
              className={styles.promptModeChip}
              onClick={handleFillExample}
              disabled={loading}
            >
              Example PR
            </button>

            <button
              type="submit"
              className={styles.promptSubmitBtn}
              disabled={loading}
              aria-label={loading ? "Checking pull request score" : "Check pull request score"}
              title={loading ? "Checking pull request score…" : "Check pull request score"}
            >
              <ArrowUpIcon />
            </button>
          </form>

          {loading && (
            <p className={styles.promptLoadingStatus} role="status" aria-live="polite">
              Checking the pull request and its scoring evidence on GitHub…
            </p>
          )}

          {error && (
            <p className={styles.promptFeedbackError} role="alert">
              {error}
            </p>
          )}

          <div className={styles.starterList}>
            <button
              type="button"
              className={styles.starterRow}
              disabled={loading}
              onClick={() => {
                setUrl(EXAMPLE_PR_URL);
                void submitPrUrl(EXAMPLE_PR_URL);
              }}
            >
              <PullRequestIcon className={styles.starterIconPrimary} />
              <span>Score an example PR from Prettier</span>
            </button>

            <div className={styles.starterNoteRow}>
              <MessageSquareIcon className={styles.starterIconSecondary} />
              <span>Save the PR conversation, linked issues, and files in this browser. Refresh the chat to keep a new snapshot.</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
