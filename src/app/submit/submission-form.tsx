"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { CreditedPullRequest } from "@/components/credited-pr";
import { demoPrUrls, evaluateDemoSubmission, parsePullRequestUrl, type DemoSubmission } from "@/lib/demo-data";
import { getDemoSession, retryDemoSubmission, saveDemoSession, useDemoSession } from "@/lib/demo-session";

const samples = [
  { label: "Scored PR", url: demoPrUrls.scored },
  { label: "Pending PR", url: demoPrUrls.pending },
  { label: "Ineligible PR", url: demoPrUrls.ineligible },
];

export function SubmissionForm() {
  const session = useDemoSession();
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
      setError("You’ve already submitted this PR. Its current status is shown below.");
      return;
    }

    const submission = evaluateDemoSubmission(url);
    saveDemoSession({ ...latest, submissions: [submission, ...latest.submissions] });
    setResult(submission);
    setError("");
  }

  if (!session?.signedIn) {
    return (
      <div className="form-surface">
        <p>Sign in to the demo to submit a PR and preview how its score affects your rank.</p>
        <Link className="button button-primary" href="/sign-in">Sign in to the demo</Link>
        <Link className="text-link" href="/scoring">See which PRs qualify</Link>
      </div>
    );
  }

  return (
    <>
      <div className="form-surface">
        <form className="submit-form" onSubmit={submit} noValidate>
          <div className="field">
            <label htmlFor="pr-url">GitHub pull request URL</label>
            <input id="pr-url" name="url" type="url" value={input} required autoComplete="off" spellCheck={false}
              placeholder="https://github.com/owner/repo/pull/123"
              aria-invalid={Boolean(error && !result)}
              aria-describedby={error ? "submit-error submit-help" : "submit-help"}
              onChange={(event) => changeInput(event.currentTarget.value)} />
            {error && <p id="submit-error" role="alert">{error}</p>}
          </div>
          <button className="button button-primary" type="submit">Evaluate PR</button>
        </form>
        <div className="demo-samples">
          <p id="submit-help" className="demo-note">Preview mode. Pick a sample to fill the URL, then evaluate it.</p>
          <div>
            {samples.map(({ label, url }) => (
              <button key={url} className="button button-outline" type="button" onClick={() => changeInput(url)}>{label}</button>
            ))}
          </div>
        </div>
      </div>
      <div className="evaluation" aria-live="polite">
        {result && (
          <section aria-labelledby="evaluation-status">
            <h2 id="evaluation-status">
              {result.status === "scored" ? "PR scored" : result.status === "pending" ? "Verification pending" : "PR ineligible"}
            </h2>
            {result.status === "scored" ? <CreditedPullRequest pr={result.pr} /> : <p>{result.reason}</p>}
            <div className="workspace-actions">
              {result.status === "pending" && (
                <button type="button" className="button button-outline" onClick={() => {
                  setError("");
                  setResult(retryDemoSubmission(result.url));
                }}>Retry verification</button>
              )}
              <Link className="text-link" href="/dashboard">View submission history</Link>
            </div>
          </section>
        )}
      </div>
    </>
  );
}
