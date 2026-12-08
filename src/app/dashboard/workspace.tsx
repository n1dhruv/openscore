"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { CreditedPullRequest } from "@/components/credited-pr";
import {
  CheckShieldIcon,
  IneligibleSlashIcon,
  PendingClockIcon,
  RetryIcon,
} from "@/components/icons";
import { formatPoints, formatRankLabel, prReference, rankContributors, demoContributors, totalPoints } from "@/lib/demo-data";
import {
  demoContributor,
  demoHandle,
  getDemoSession,
  retryDemoSubmission,
  saveDemoSession,
  useDemoSessionStatus,
  type DemoSession,
} from "@/lib/demo-session";

function ProfileForm({ session }: { session: DemoSession }) {
  const [saved, setSaved] = useState(false);
  const [nameError, setNameError] = useState("");

  function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const latest = getDemoSession();
    if (!latest?.signedIn) return;

    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    if (!name) {
      setNameError("Enter a display name to show on the public scoreboard.");
      const field = event.currentTarget.elements.namedItem("name");
      if (field instanceof HTMLInputElement) field.focus();
      return;
    }

    setNameError("");
    saveDemoSession({ ...latest, name, bio: String(data.get("bio") ?? "").trim() });
    setSaved(true);
  }

  return (
    <form
      className="form-surface"
      onSubmit={saveProfile}
      onChange={() => {
        setSaved(false);
        if (nameError) setNameError("");
      }}
      noValidate
    >
      <h2>Public profile</h2>
      <div className="field">
        <label htmlFor="profile-name">Display name</label>
        <input
          id="profile-name"
          name="name"
          autoComplete="nickname"
          required
          maxLength={48}
          defaultValue={session.name}
          aria-invalid={Boolean(nameError)}
          aria-describedby={nameError ? "profile-name-error" : undefined}
        />
        {nameError && (
          <p id="profile-name-error" className="field-error" role="alert">
            <IneligibleSlashIcon style={{ flexShrink: 0 }} />
            <span>{nameError}</span>
          </p>
        )}
      </div>

      <div className="field">
        <label htmlFor="profile-bio">Bio</label>
        <textarea
          id="profile-bio"
          name="bio"
          rows={3}
          maxLength={180}
          placeholder="Open-source areas you focus on…"
          defaultValue={session.bio}
        />
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "1rem" }}>
        <button type="submit" className="btn btn-secondary">Save profile</button>
        <p role="status" className="demo-note" style={{ margin: 0, color: saved ? "var(--green)" : "var(--muted)" }}>
          {saved ? "Profile saved in this browser." : ""}
        </p>
      </div>
    </form>
  );
}

export function DemoWorkspace() {
  const { hydrated, session } = useDemoSessionStatus();
  const router = useRouter();

  const contributor = session?.signedIn ? demoContributor(session) : null;
  const rankedDemo = contributor
    ? rankContributors([...demoContributors, contributor]).find((item) => item.handle === demoHandle)
    : undefined;

  return (
    <div className="page wrap">
      <header className="page-heading heading-with-action">
        <div>
          <h1>My workspace</h1>
          <p>Manage your public contributor profile and track verified, pending, and ineligible submissions.</p>
        </div>
        {hydrated && session?.signedIn && <Link className="btn btn-primary" href="/submit">Submit a PR</Link>}
      </header>

      {!hydrated ? (
        <div className="onyx-panel" style={{ padding: "2rem" }}>
          <p role="status" className="demo-note" style={{ margin: 0 }}>Loading demo workspace…</p>
        </div>
      ) : session?.signedIn && contributor ? (
        <>
          <dl className="stat-strip">
            <div>
              <dt>Global rank</dt>
              <dd className="tabular-nums">
                {rankedDemo ? formatRankLabel(rankedDemo.rank, rankedDemo.isTie) : "Unranked"}
              </dd>
            </div>
            <div>
              <dt>Total points</dt>
              <dd className="tabular-nums">{formatPoints(totalPoints(contributor.pullRequests))}</dd>
            </div>
            <div>
              <dt>Submissions</dt>
              <dd className="tabular-nums">{session.submissions.length}</dd>
            </div>
          </dl>

          <div className="split-grid">
            <ProfileForm session={session} />

            <section aria-labelledby="workspace-submissions" style={{ display: "grid", gap: "1rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "0.75rem" }}>
                <h2 id="workspace-submissions" style={{ margin: 0, fontSize: "1.45rem", fontWeight: 640 }}>
                  Submission history
                </h2>
                <span className="demo-note">Pending &amp; ineligible stay private</span>
              </div>

              {session.submissions.length === 0 ? (
                <div className="onyx-panel" style={{ padding: "1.5rem", display: "grid", gap: "1rem", justifyItems: "start" }}>
                  <p style={{ margin: 0, color: "var(--ink-soft)" }}>
                    No submissions yet. Pending and ineligible entries remain private to this workspace, while scored PRs update your public rank.
                  </p>
                  <Link className="btn btn-primary" href="/submit">Submit your first PR</Link>
                </div>
              ) : (
                <div className="pr-list">
                  {session.submissions.map((submission) => {
                    if (submission.status === "scored") {
                      return <CreditedPullRequest key={submission.url} pr={submission.pr} />;
                    }

                    const isPending = submission.status === "pending";
                    return (
                      <div className="submission-entry" key={submission.url}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
                          <strong style={{ fontFamily: "var(--mono)", fontSize: "0.92rem" }}>
                            {prReference(submission.url)}
                          </strong>
                          <span className={`status-chip ${isPending ? "status-chip-pending" : "status-chip-ineligible"}`}>
                            {isPending ? <PendingClockIcon /> : <IneligibleSlashIcon />}
                            <span>{isPending ? "Pending" : "Ineligible"}</span>
                          </span>
                        </div>
                        <p style={{ margin: 0, color: "var(--ink-soft)", fontSize: "0.92rem" }}>
                          {submission.reason}
                        </p>
                        {isPending && (
                          <div>
                            <button
                              type="button"
                              className="btn btn-secondary"
                              onClick={() => retryDemoSubmission(submission.url)}
                            >
                              <RetryIcon />
                              <span>Retry verification</span>
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>

          <div className="workspace-actions">
            <Link className="btn btn-secondary" href={`/contributors/${demoHandle}`}>
              <CheckShieldIcon />
              <span>View public profile</span>
            </Link>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                const latest = getDemoSession();
                if (latest) saveDemoSession({ ...latest, signedIn: false });
                router.push("/");
              }}
            >
              Sign out
            </button>
          </div>
        </>
      ) : (
        <div className="form-surface" style={{ maxWidth: "38rem" }}>
          <h2>No active demo session</h2>
          <p style={{ margin: 0, color: "var(--ink-soft)" }}>
            Continue as the demo contributor to edit a public profile and evaluate pull requests in this browser.
          </p>
          <div>
            <Link className="btn btn-primary" href="/sign-in">Sign in to the demo</Link>
          </div>
        </div>
      )}
    </div>
  );
}
