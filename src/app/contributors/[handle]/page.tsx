import type { Metadata } from "next";
import { notFound } from "next/navigation";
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

export default async function ContributorPage({ params }: PageProps<"/contributors/[handle]">) {
  const { handle } = await params;
  const contributor = rankContributors(demoContributors).find((person) => person.handle === handle);
  if (!contributor) notFound();

  return <ContributorProfile contributor={contributor} rank={contributor.rank} />;
}
