"use client";

import { useRouter } from "next/navigation";
import { useId, useRef, useState, type FormEvent } from "react";
import { PullRequestIcon } from "@/components/icons";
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
  const inputId = useId();
  const helpId = useId();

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
        setError("This browser could not save the inspection. Remove an older record and try again.");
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

  return (
    <div className={styles.composerShell}>
      <div className={styles.composerTopRow}>
        <div className={styles.composerTriggerSlot}>
          <WorkspaceSidebarTrigger showMobileBrand />
        </div>
      </div>

      <main className={styles.composerMain} id="workspace-content" tabIndex={-1}>
        <div className={styles.composerConsole}>
          <header className={styles.composerHeader}>
            <h1 className={styles.composerTitle}>Inspect a pull request</h1>
            <p className={styles.composerSub}>
              Verify eligibility and calculate a reproducible 10.0-point breakdown from GitHub evidence.
            </p>
          </header>

          <form className={styles.composerForm} onSubmit={handleSubmit} noValidate>
            <label htmlFor={inputId} className={styles.composerLabel}>
              GitHub pull request URL
            </label>
            <div className={styles.composerRow}>
              <input
                id={inputId}
                ref={inputRef}
                type="url"
                inputMode="url"
                className={styles.composerInput}
                placeholder="https://github.com/owner/repo/pull/123"
                aria-invalid={error ? "true" : undefined}
                aria-describedby={helpId}
                value={url}
                disabled={loading}
                onChange={(event) => {
                  setUrl(event.target.value);
                  if (error) setError(null);
                }}
              />

              <button
                type="submit"
                className={`btn btn-primary ${styles.composerSubmit}`}
                disabled={loading}
              >
                {loading ? "Inspecting…" : "Inspect PR"}
              </button>
            </div>

            <p
              id={helpId}
              className={styles.composerHelpSlot}
              data-state={error ? "error" : loading ? "loading" : "idle"}
              role={error ? "alert" : loading ? "status" : undefined}
              aria-live="polite"
            >
              {error
                ? error
                : loading
                  ? "Fetching pull request metadata, diff scope, and review evidence from GitHub…"
                  : "Public GitHub pull requests only. Must be merged by someone other than the author to earn league credit."}
            </p>
          </form>

          <div className={styles.composerMetaBar}>
            <button
              type="button"
              className={`${styles.composerExampleBtn} whitespace-nowrap`}
              disabled={loading}
              onClick={() => {
                setUrl(EXAMPLE_PR_URL);
                void submitPrUrl(EXAMPLE_PR_URL);
              }}
            >
              <PullRequestIcon />
              <span>Try prettier #20716</span>
            </button>
            <p className={styles.composerNote}>
              Saved locally in this browser. Sign in with GitHub to credit your own PRs.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
