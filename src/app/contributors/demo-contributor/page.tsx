"use client";

import Link from "next/link";
import { ContributorProfile } from "@/components/contributor-profile";
import { demoContributors, rankContributors } from "@/lib/demo-data";
import { demoContributor, demoHandle, useDemoSession } from "@/lib/demo-session";

export default function DemoContributorPage() {
  const session = useDemoSession();
  if (!session) {
    return (
      <div className="page wrap">
        <header className="page-heading"><h1>Demo contributor</h1><p>Create a demo profile in this browser to preview its public view.</p></header>
        <Link href="/sign-in" className="button button-primary">Sign in to the demo</Link>
      </div>
    );
  }

  const contributor = demoContributor(session);
  const rank = rankContributors([...demoContributors, contributor]).find(({ handle }) => handle === demoHandle)?.rank;
  return <ContributorProfile contributor={contributor} rank={rank} />;
}
