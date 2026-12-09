"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { FactorMeter } from "@/components/factor-meter";
import { ArrowUpIcon, CheckShieldIcon, PlusIcon, PullRequestIcon } from "@/components/icons";
import { parseGitHubPrUrl, type ParsedGitHubPr } from "@/lib/pr-url";
import { calculateSimulatedScore, formatPoints, scoreFactors } from "@/lib/scoring-spec";
import { WorkspaceSidebarTrigger } from "../workspace-shell";
import styles from "../workspace.module.css";

const SAMPLE_PR_URL = "https://github.com/sample-org/streamline/pull/482";

const exampleScore = calculateSimulatedScore({
  independentMerger: true,
  publicExternalRepo: true,
  evidence: { repository: 10, scope: 10, issue: 15, tests: 0, approval: 10 },
});

type WorkspaceMode = "new" | "sample";

export function WorkspaceComposer() {
  const [mode, setMode] = useState<WorkspaceMode>("new");
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [parsedPr, setParsedPr] = useState<ParsedGitHubPr | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  function openSample(prefill = true) {
    if (prefill) setUrl(SAMPLE_PR_URL);
    setError(null);
    setParsedPr(null);
    setMode("sample");
  }

  function handleFillSample() {
    setUrl(SAMPLE_PR_URL);
    setError(null);
    setParsedPr(null);
    inputRef.current?.focus();
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const parsed = parseGitHubPrUrl(url);
    if (!parsed) {
      setParsedPr(null);
      setError("Enter a valid GitHub PR URL like https://github.com/owner/repo/pull/482.");
      inputRef.current?.focus();
      return;
    }

    setError(null);
    if (parsed.canonicalUrl === SAMPLE_PR_URL) {
      setParsedPr(null);
      setMode("sample");
      return;
    }

    setParsedPr(parsed);
  }

  return (
    <div className={styles.composerShell}>
      <div className={styles.composerTopRow}>
        <div className={styles.composerTriggerSlot}>
          <WorkspaceSidebarTrigger />
        </div>

        <div className={styles.modeSwitch} role="group" aria-label="Workspace mode">
          <button
            type="button"
            className={styles.modeSwitchBtn}
            aria-pressed={mode === "new"}
            onClick={() => setMode("new")}
          >
            Score PR
          </button>
          <button
            type="button"
            className={styles.modeSwitchBtn}
            aria-pressed={mode === "sample"}
            onClick={() => openSample(false)}
          >
            Sample
          </button>
        </div>

        <div className={styles.composerTopSpacer} aria-hidden="true" />
      </div>

      <main className={styles.composerMain} id="workspace-content" tabIndex={-1}>
        {mode === "new" ? (
          <div className={styles.composerCenter}>
            <h1 className={styles.composerTitle}>Ready when you are.</h1>

            <form className={styles.promptPill} onSubmit={handleSubmit} noValidate>
              <button
                type="button"
                className={styles.promptIconBtn}
                onClick={handleFillSample}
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
                onChange={(event) => {
                  setUrl(event.target.value);
                  if (error) setError(null);
                  if (parsedPr) setParsedPr(null);
                }}
              />

              <button
                type="button"
                className={styles.promptModeChip}
                onClick={() => openSample(true)}
              >
                Sample
              </button>

              <button
                type="submit"
                className={styles.promptSubmitBtn}
                aria-label="Score pull request"
                title="Score pull request"
              >
                <ArrowUpIcon />
              </button>
            </form>

            {error && (
              <p className={styles.promptFeedbackError} role="alert">
                {error}
              </p>
            )}

            {parsedPr && (
              <div className={styles.promptPreviewNotice} role="status">
                <span>
                  Verified URL format for{" "}
                  <strong>
                    {parsedPr.owner}/{parsedPr.repo} #{parsedPr.number}
                  </strong>
                  . Live server scoring will evaluate merged PRs here when verification launches.
                </span>
                <button
                  type="button"
                  className={styles.promptPreviewLink}
                  onClick={() => openSample(false)}
                >
                  Inspect sample 8.5 / 10 report
                </button>
              </div>
            )}

            <div className={styles.starterList}>
              <button
                type="button"
                className={styles.starterRow}
                onClick={() => openSample(true)}
              >
                <PullRequestIcon className={styles.starterIconPrimary} />
                <span>Try sample PR: sample-org/streamline #482 (8.5 / 10 points)</span>
              </button>

              <Link href="/how-it-works#scoring" className={styles.starterRow}>
                <CheckShieldIcon className={styles.starterIconSecondary} />
                <span>Inspect the 6 deterministic scoring factors and PR eligibility rules</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className={styles.sampleWrap}>
            <div className={styles.sampleIntro}>
              <div>
                <h1>Sample score breakdown</h1>
                <p>See how a merged GitHub pull request earns up to 10 verified points.</p>
              </div>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setMode("new")}
              >
                <PlusIcon />
                <span>New submission</span>
              </button>
            </div>

            <div className={styles.columns}>
              <section
                id="example-score"
                className={`${styles.panel} ${styles.report}`}
                aria-labelledby="example-heading"
                tabIndex={-1}
              >
                <div className={styles.reportSummary}>
                  <h2 id="example-heading">Sample score</h2>
                  <p className={styles.score}>
                    <strong>{formatPoints(exampleScore.totalTenths)}</strong>
                    <span> / 10 points</span>
                  </p>
                  <p className={styles.prTitle}>Handle empty responses in the parser</p>
                  <p className={styles.prRef}>sample-org/streamline #482</p>
                </div>

                <dl className={styles.factors} aria-label="Score breakdown">
                  {scoreFactors.map(({ key, label, maximum }) => {
                    const earned = exampleScore.breakdown[key];

                    return (
                      <div className={styles.factor} key={key}>
                        <dt>{label}</dt>
                        <dd>
                          <span>
                            {formatPoints(earned)} / {formatPoints(maximum)}
                          </span>
                          <FactorMeter value={earned} maximum={maximum} />
                        </dd>
                      </div>
                    );
                  })}
                </dl>
              </section>

              <section className={styles.panel} aria-labelledby="eligibility-heading">
                <h2 id="eligibility-heading">What qualifies?</h2>
                <div className={styles.eligibility}>
                  <ul>
                    <li>You authored the pull request.</li>
                    <li>Someone else merged it.</li>
                    <li>It belongs to a public open-source repo you don’t control.</li>
                  </ul>
                </div>
              </section>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
