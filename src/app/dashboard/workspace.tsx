"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { CreditedPullRequest } from "@/components/credited-pr";
import { prReference } from "@/lib/demo-data";
import { demoHandle, getDemoSession, retryDemoSubmission, saveDemoSession, useDemoSession, type DemoSession } from "@/lib/demo-session";

function ProfileForm({ session }: { session: DemoSession }) {
  const [saved, setSaved] = useState(false);

  function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const latest = getDemoSession();
    if (!latest?.signedIn) return;

    const data = new FormData(event.currentTarget);
    const name = String(data.get("name")).trim();
    if (!name) {
      const field = event.currentTarget.elements.namedItem("name") as HTMLInputElement;
      field.setCustomValidity("Enter a display name.");
      field.reportValidity();
      return;
    }
    saveDemoSession({ ...latest, name, bio: String(data.get("bio")).trim() });
    setSaved(true);
  }

  return (
    <form className="form-surface" onSubmit={saveProfile} onChange={() => setSaved(false)}>
      <h2>Public profile</h2>
      <div className="field">
        <label htmlFor="profile-name">Display name</label>
        <input id="profile-name" name="name" autoComplete="nickname" required maxLength={48} defaultValue={session.name}
          onInput={(event) => event.currentTarget.setCustomValidity("")} />
      </div>
      <div className="field">
        <label htmlFor="profile-bio">Bio</label>
        <textarea id="profile-bio" name="bio" rows={3} maxLength={180} defaultValue={session.bio} />
      </div>
      <button type="submit" className="button button-outline">Save profile</button>
      <p role="status">{saved ? "Profile saved in this browser." : ""}</p>
    </form>
  );
}

export function DemoWorkspace() {
  const session = useDemoSession();
  const router = useRouter();

  return (
    <div className="page wrap">
      <header className="page-heading heading-with-action">
        <div>
          <h1>My workspace</h1>
          <p>Manage your profile and track the PRs you’ve submitted.</p>
        </div>
        {session?.signedIn && <Link className="button button-primary" href="/submit">Submit a PR</Link>}
      </header>
      {session?.signedIn ? (
        <>
          <div className="workspace-grid">
            <ProfileForm session={session} />
            <section className="workspace-submissions" aria-labelledby="workspace-submissions">
              <h2 id="workspace-submissions">Submission history</h2>
              {!session.submissions.length && <p>Your submitted PRs will appear here. Pending and ineligible entries are visible only in this workspace.</p>}
              {session.submissions.map((submission) => submission.status === "scored"
                ? <CreditedPullRequest key={submission.url} pr={submission.pr} />
                : <div className="submission-entry" key={submission.url}>
                    <strong>{prReference(submission.url)}</strong>
                    <p>{submission.status === "pending" ? "Pending" : "Ineligible"} · {submission.reason}</p>
                    {submission.status === "pending" && <button type="button" className="text-link" onClick={() => retryDemoSubmission(submission.url)}>Retry verification</button>}
                  </div>
              )}
            </section>
          </div>
          <div className="workspace-actions">
            <Link className="text-link" href={`/contributors/${demoHandle}`}>View public profile</Link>
            <button type="button" className="button button-outline" onClick={() => {
              const latest = getDemoSession();
              if (latest) saveDemoSession({ ...latest, signedIn: false });
              router.push("/");
            }}>Sign out</button>
          </div>
        </>
      ) : <Link className="button button-primary" href="/sign-in">Sign in to the demo</Link>}
    </div>
  );
}
