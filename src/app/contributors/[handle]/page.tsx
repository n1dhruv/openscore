import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ContributorProfile } from "@/components/contributor-profile";
import { demoContributors, rankContributors } from "@/lib/demo-data";

export function generateStaticParams() {
  return demoContributors.map(({ handle }) => ({ handle }));
}

export async function generateMetadata({ params }: PageProps<"/contributors/[handle]">): Promise<Metadata> {
  const { handle } = await params;
  const contributor = demoContributors.find((person) => person.handle === handle);
  return { title: contributor?.name ?? "Contributor" };
}

export default function ContributorPage({ params }: PageProps<"/contributors/[handle]">) {
  return (
    <Suspense fallback={<div className="page wrap"><p role="status" className="demo-note">Loading contributor…</p></div>}>
      <ContributorDetails params={params} />
    </Suspense>
  );
}

async function ContributorDetails({ params }: Pick<PageProps<"/contributors/[handle]">, "params">) {
  const { handle } = await params;
  const contributor = rankContributors(demoContributors).find((person) => person.handle === handle);
  if (!contributor) notFound();

  return <ContributorProfile contributor={contributor} rank={contributor.rank} isTie={contributor.isTie} />;
}
