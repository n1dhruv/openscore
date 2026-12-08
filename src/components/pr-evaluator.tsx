"use client";

import { useState, type FormEvent } from "react";
import { FactorMeter } from "@/components/factor-meter";
import {
  CheckShieldIcon,
  ExternalArrowIcon,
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
  scoreFactors,
  type DemoSubmission,
} from "@/lib/demo-data";

const samples = [
  { label: "Scored PR", url: demoPrUrls.scored },
  { label: "Pending PR", url: demoPrUrls.pending },
  { label: "Ineligible PR", url: demoPrUrls.ineligible },
];

type TraceState = "idle" | "pass" | "warn" | "fail";

function buildTraceSteps(
  input: string,
  result: DemoSubmission | null,
): readonly { label: string; status: string; state: TraceState }[] {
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
      { label: "4. Credit points to global rank", status: "Credited to total", state: "pass" },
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
    { label: "4. Credit points to global rank", status: "0.0 pts (not credited)", state: "fail" },
  ];
}

export function PrEvaluator() {
  const [input, setInput] = useState<string>(demoPrUrls.scored);
  const [error, setError] = useState("");
  const [result, setResult] = useState<DemoSubmission | null>(() =>
    evaluateDemoSubmission(demoPrUrls.scored),
  );

  function changeInput(value: string) {
    setInput(value);
    setError("");
    setResult(null);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const canonical = parsePullRequestUrl(input);
    if (!canonical) {
      setError("Enter a GitHub PR URL such as https://github.com/owner/repo/pull/123.");
      event.currentTarget.querySelector("input")?.focus();
      return;
    }

    setError("");
    setResult(evaluateDemoSubmission(canonical));
  }

  function handleRetry() {
    if (!result || result.status !== "pending") return;
    setError("");
    setResult(evaluateDemoSubmission(result.url, true));
  }

  const traceSteps = buildTraceSteps(input, result);

  return (
    <section id="verify" className="band-section" aria-labelledby="verify-heading">
      <div className="wrap">
        <div className="section-header">
          <div>
            <h2 id="verify-heading" className="section-title">
              Test the <span className="text-green">verification engine</span>
            </h2>
            <p className="section-sub">
              Every evaluation starts with a single GitHub pull request URL. Try scored, pending retry, and ineligible self-merge scenarios below.
            </p>
          </div>
          <span className="demo-note">Deterministic preview simulation</span>
        </div>

        <div className="split-grid">
          <div className="form-surface">
            <h3>Submit pull request URL</h3>
            <form style={{ display: "grid", gap: "1.1rem" }} onSubmit={handleSubmit} noValidate>
              <div className="field">
                <label htmlFor="landing-pr-url">GitHub pull request URL</label>
                <input
                  id="landing-pr-url"
                  name="url"
                  type="url"
                  value={input}
                  required
                  autoComplete="off"
                  spellCheck={false}
                  placeholder="https://github.com/owner/repo/pull/123…"
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? "landing-submit-error landing-submit-help" : "landing-submit-help"}
                  onChange={(event) => changeInput(event.currentTarget.value)}
                />
                {error && (
                  <p id="landing-submit-error" className="field-error" role="alert">
                    <IneligibleSlashIcon style={{ flexShrink: 0 }} />
                    <span>{error}</span>
                  </p>
                )}
              </div>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
                <button type="submit" className="btn btn-primary">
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
              <p id="landing-submit-help" className="demo-note" style={{ margin: 0 }}>
                Load a preset URL, then run the evaluator:
              </p>
              <div className="demo-sample-row">
                {samples.map(({ label, url }) => (
                  <button
                    key={url}
                    type="button"
                    className="console-tab"
                    aria-pressed={input.trim() === url}
                    onClick={() => {
                      setInput(url);
                      setError("");
                      setResult(evaluateDemoSubmission(url));
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="bezel-frame" aria-live="polite">
            <div className="bezel-frame-inner trace-panel">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.75rem" }}>
                <h3 style={{ margin: 0, fontSize: "1.3rem", fontWeight: 640 }}>
                  {result
                    ? result.status === "scored"
                      ? "PR verified & scored"
                      : result.status === "pending"
                        ? "Verification pending"
                        : "PR ineligible"
                    : "Verification trace"}
                </h3>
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
                    {result.status === "scored" ? (
                      <CheckShieldIcon />
                    ) : result.status === "pending" ? (
                      <PendingClockIcon />
                    ) : (
                      <IneligibleSlashIcon />
                    )}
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

              {result && result.status === "scored" && (
                <div style={{ display: "grid", gap: "0.9rem" }}>
                  <div className="jet-panel" style={{ padding: "1rem", background: "var(--bg-void)", display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "baseline", gap: "0.75rem" }}>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 620, color: "var(--ink)" }}>{result.pr.title}</div>
                      <span className="demo-note">{prReference(result.pr.url)}</span>
                    </div>
                    <span className="console-score-big tabular-nums" style={{ fontSize: "2rem" }}>
                      {formatPoints(prPoints(result.pr))}
                      <span className="console-score-cap" style={{ fontSize: "0.9rem" }}>/ 10.0</span>
                    </span>
                  </div>

                  <dl className="score-factors">
                    {scoreFactors.map(({ key, label, maximum }) => {
                      const value = result.pr.evidence[key];
                      return (
                        <div key={key} className="score-factor-item">
                          <div className="score-factor-head">
                            <dt>{label}</dt>
                            <dd className="tabular-nums" data-zero={value === 0}>
                              {formatPoints(value)} / {formatPoints(maximum)}
                            </dd>
                          </div>
                          <FactorMeter value={value} maximum={maximum} />
                        </div>
                      );
                    })}
                  </dl>

                  <div>
                    <a
                      className="text-link"
                      href={result.pr.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span>Open PR on GitHub</span>
                      <ExternalArrowIcon />
                    </a>
                  </div>
                </div>
              )}

              {result && result.status !== "scored" && (
                <div style={{ display: "grid", gap: "0.9rem" }}>
                  <div className="jet-panel" style={{ padding: "1rem", background: "var(--bg-void)" }}>
                    <p style={{ margin: 0, color: "var(--ink-soft)" }}>{result.reason}</p>
                  </div>
                  {result.status === "pending" && (
                    <div>
                      <button type="button" className="btn btn-secondary" onClick={handleRetry}>
                        <RetryIcon />
                        <span>Retry verification</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
