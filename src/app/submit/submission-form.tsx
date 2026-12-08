"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { CreditedPullRequest } from "@/components/credited-pr";
import {
  CheckShieldIcon,
  IneligibleSlashIcon,
  PendingClockIcon,
  PullRequestIcon,
  RetryIcon,
} from "@/components/icons";
import {
  demoPrUrls,
  evaluateDemoSubmission,
  formatPoints,
  parsePullRequestUrl,
  prPoints,
  prReference,
  type DemoSubmission,
} from "@/lib/demo-data";
import { getDemoSession, retryDemoSubmission, saveDemoSession, useDemoSessionStatus } from "@/lib/demo-session";

const samples = [
  { label: "Scored PR", url: demoPrUrls.scored },
  { label: "Pending PR", url: demoPrUrls.pending },
  { label: "Ineligible PR", url: demoPrUrls.ineligible },
];

type TraceState = "idle" | "pass" | "warn" | "fail";

function getTraceSteps(input: string, result: DemoSubmission | null): readonly { label: string; status: string; state: TraceState }[] {
  const parsed = parsePullRequestUrl(input);
  if (!result) {
    return [
      {
        label: "1. Parse & canonicalize GitHub URL",
        status: parsed ? "Valid github.com PR URL" : "Waiting for URL",
        state: parsed ? "pass" : "idle",
      },
      {
        label: "2. Verify author and independent merger",
        status: "Pending submission",
        state: "idle",
      },
      {
        label: "3. Extract 6-component evidence",
        status: "Pending verification",
        state: "idle",
      },
      {
        label: "4. Credit points to global rank",
        status: "Up to 10.0 pts",
        state: "idle",
      },
    ];
  }

  if (result.status === "scored") {
    return [
      { label: "1. Parse & canonicalize GitHub URL", status: prReference(result.url), state: "pass" },
      { label: "2. Verify author and independent merger", status: "Eligible public PR", state: "pass" },
      { label: "3. Extract 6-component evidence", status: `${formatPoints(prPoints(result.pr))} / 10.0 pts`, state: "pass" },
      { label: "4. Credit points to global rank", status: "Credited to profile", state: "pass" },
    ];
  }

  if (result.status === "pending") {
    return [
      { label: "1. Parse & canonicalize GitHub URL", status: prReference(result.url), state: "pass" },
      { label: "2. Verify author and independent merger", status: "Awaiting GitHub data", state: "warn" },
      { label: "3. Extract 6-component evidence", status: "Queued for retry", state: "warn" },
      { label: "4. Credit points to global rank", status: "0.0 pts while pending", state: "idle" },
    ];
  }

  return [
    { label: "1. Parse & canonicalize GitHub URL", status: prReference(result.url), state: "pass" },
    { label: "2. Verify author and independent merger", status: "Eligibility check failed", state: "fail" },
    { label: "3. Extract 6-component evidence", status: "Stopped", state: "fail" },
    { label: "4. Credit points to global rank", status: "0.0 pts (private)", state: "fail" },
  ];
}

export function SubmissionForm() {
  const { hydrated, session } = useDemoSessionStatus();
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState<DemoSubmission | null>(null);

  function changeInput(value: string) {
    setInput(value);
    setError("");
    setResult(null);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const latest = getDemoSession();
    if (!latest?.signedIn) return;

    const url = parsePullRequestUrl(input);
    if (!url) {
      setError("Enter a GitHub PR URL such as https://github.com/owner/repo/pull/123.");
      event.currentTarget.querySelector("input")?.focus();
      return;
    }

    const existing = latest.submissions.find((submission) => submission.url === url);
    if (existing) {
      setResult(existing);
      setError("You’ve already submitted this PR. Its current status is shown in the verification trace.");
      return;
    }

    const submission = evaluateDemoSubmission(url);
    saveDemoSession({ ...latest, submissions: [submission, ...latest.submissions] });
    setResult(submission);
    setError("");
  }

  if (!hydrated) {
    return (
      <div className="onyx-panel" style={{ padding: "2rem" }}>
        <p role="status" className="demo-note" style={{ margin: 0 }}>Checking demo contributor session…</p>
      </div>
    );
  }

  if (!session?.signedIn) {
    return (
      <div className="form-surface" style={{ maxWidth: "40rem" }}>
        <h2>Sign in to submit pull requests</h2>
        <p style={{ margin: 0, color: "var(--ink-soft)" }}>
          Sign in to the local demo account to evaluate a pull request and preview how its verified score affects your global rank.
        </p>
        <div className="workspace-actions" style={{ marginTop: "0.5rem" }}>
          <Link className="btn btn-primary" href="/sign-in">Sign in to the demo</Link>
          <Link className="btn btn-secondary" href="/scoring">See which PRs qualify</Link>
        </div>
      </div>
    );
  }

  const traceSteps = getTraceSteps(input, result);

  return (
    <div className="split-grid">
      <div className="form-surface">
        <h2>Evaluation terminal</h2>
        <form style={{ display: "grid", gap: "1.1rem" }} onSubmit={submit} noValidate>
          <div className="field">
            <label htmlFor="pr-url">GitHub pull request URL</label>
            <input
              id="pr-url"
              name="url"
              type="url"
              value={input}
              required
              autoComplete="off"
              spellCheck={false}
              placeholder="https://github.com/owner/repo/pull/123…"
              aria-invalid={Boolean(error && !result)}
              aria-describedby={error ? "submit-error submit-help" : "submit-help"}
              onChange={(event) => changeInput(event.currentTarget.value)}
            />
            {error && (
              <p id="submit-error" className="field-error" role="alert">
                <IneligibleSlashIcon style={{ flexShrink: 0 }} />
                <span>{error}</span>
              </p>
            )}
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
            <button className="btn btn-primary" type="submit">
              <PullRequestIcon />
              <span>Evaluate PR</span>
            </button>
            {input && (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => changeInput("")}
              >
                Clear
              </button>
            )}
          </div>
        </form>

        <div className="demo-samples">
          <p id="submit-help" className="demo-note" style={{ margin: 0 }}>
            Preview mode · Select a sample PR URL below to fill the input, then evaluate it.
          </p>
          <div className="demo-sample-row">
            {samples.map(({ label, url }) => (
              <button
                key={url}
                className="console-tab"
                type="button"
                aria-pressed={input.trim() === url}
                onClick={() => changeInput(url)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <section className="bezel-frame" aria-live="polite" aria-labelledby="evaluation-status">
        <div className="bezel-frame-inner trace-panel">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.75rem" }}>
            <h2 id="evaluation-status" style={{ margin: 0, fontSize: "1.3rem", fontWeight: 640 }}>
              {result
                ? result.status === "scored"
                  ? "PR scored"
                  : result.status === "pending"
                    ? "Verification pending"
                    : "PR ineligible"
                : "Verification trace"}
            </h2>
            {result ? (
              <span
                className={`status-chip ${
                  result.status === "scored"
                    ? "status-chip-scored"
                    : result.status === "pending"
                      ? "status-chip-pending"
                      : "status-chip-ineligible"
                }`}
              >
                {result.status === "scored" ? <CheckShieldIcon /> : result.status === "pending" ? <PendingClockIcon /> : <IneligibleSlashIcon />}
                <span>{result.status}</span>
              </span>
            ) : (
              <span className="status-chip">Ready</span>
            )}
          </div>

          <div className="trace-steps">
            {traceSteps.map((step) => (
              <div key={step.label} className="trace-step" data-state={step.state}>
                <span>{step.label}</span>
                <span className="demo-note">{step.status}</span>
              </div>
            ))}
          </div>

          {result && (
            <div style={{ display: "grid", gap: "1rem", paddingTop: "0.4rem" }}>
              {result.status === "scored" ? (
                <CreditedPullRequest pr={result.pr} />
              ) : (
                <div className="onyx-panel" style={{ padding: "1rem", background: "var(--onyx-void)" }}>
                  <p style={{ margin: 0, color: "var(--ink-soft)" }}>{result.reason}</p>
                </div>
              )}

              <div className="workspace-actions" style={{ marginTop: 0 }}>
                {result.status === "pending" && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                      setError("");
                      setResult(retryDemoSubmission(result.url));
                    }}
                  >
                    <RetryIcon />
                    <span>Retry verification</span>
                  </button>
                )}
                {result.status === "scored" && (
                  <Link className="btn btn-primary" href="/scoreboard">
                    View updated scoreboard
                  </Link>
                )}
                <Link className="text-link" href="/dashboard">View submission history</Link>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
