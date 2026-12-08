"use client";

import Link from "next/link";
import { ContributorProfile } from "@/components/contributor-profile";
import { demoContributors, rankContributors } from "@/lib/demo-data";
import { demoContributor, demoHandle, useDemoSessionStatus } from "@/lib/demo-session";

export default function DemoContributorPage() {
  const { hydrated, session } = useDemoSessionStatus();

  if (!hydrated) {
    return (
      <div className="page wrap">
        <p role="status" className="demo-note">Loading demo contributor profile…</p>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="page wrap">
        <header className="page-heading">
          <h1>Demo contributor</h1>
          <p>Create a demo profile in this browser to preview its public contributor view.</p>
        </header>
        <Link href="/sign-in" className="btn btn-primary">Sign in to the demo</Link>
      </div>
    );
  }

  const contributor = demoContributor(session);
  const ranked = rankContributors([...demoContributors, contributor]).find(({ handle }) => handle === demoHandle);
  return <ContributorProfile contributor={contributor} rank={ranked?.rank} isTie={ranked?.isTie} />;
}
