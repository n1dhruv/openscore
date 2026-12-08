"use client";

import { ScoreTable } from "@/components/score-table";
import { demoContributors } from "@/lib/demo-data";
import { demoContributor, useDemoSession } from "@/lib/demo-session";

export function DemoScoreboard() {
  const session = useDemoSession();
  return <ScoreTable contributors={session ? [...demoContributors, demoContributor(session)] : demoContributors} />;
}
