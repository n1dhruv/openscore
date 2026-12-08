"use client";

import Link from "next/link";
import { GitHubIcon } from "@/components/icons";
import { formatPoints, totalPoints } from "@/lib/demo-data";
import { demoContributor, useDemoSessionStatus } from "@/lib/demo-session";

export function AccountLink({ onNavigate }: { onNavigate?: () => void }) {
  const { hydrated, session } = useDemoSessionStatus();

  if (!hydrated) {
    return <span className="account-skeleton" aria-hidden="true" />;
  }

  if (session?.signedIn) {
    const contributor = demoContributor(session);
    const points = formatPoints(totalPoints(contributor.pullRequests));
    return (
      <Link className="btn btn-secondary" href="/dashboard" onClick={onNavigate}>
        <span>My workspace</span>
        <span className="status-chip status-chip-scored tabular-nums">{points} PTS</span>
      </Link>
    );
  }

  return (
    <Link className="btn btn-secondary" href="/sign-in" onClick={onNavigate}>
      <GitHubIcon />
      <span>Sign in with GitHub</span>
    </Link>
  );
}
