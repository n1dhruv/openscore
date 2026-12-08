import type { Metadata } from "next";
import Link from "next/link";
import { ScoreTable } from "@/components/score-table";
import { demoContributors } from "@/lib/demo-data";

export const metadata: Metadata = { title: "Scoreboard" };

export default function ScoreboardPage() {
  return (
    <div className="page wrap">
      <header className="page-heading heading-with-action">
        <div>
          <h1>Scoreboard</h1>
          <p>All-time rankings by total points from credited pull requests.</p>
        </div>
        <Link className="button button-primary" href="/submit">Submit a PR</Link>
      </header>
      <p className="demo-note table-note">Demo scoreboard. Contributor names and scores are fictional.</p>
      <ScoreTable contributors={demoContributors} />
    </div>
  );
}
