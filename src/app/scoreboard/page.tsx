import type { Metadata } from "next";
import Link from "next/link";
import { DemoScoreboard } from "@/components/demo-scoreboard";

export const metadata: Metadata = { title: "Scoreboard" };

export default function ScoreboardPage() {
  return (
    <div className="page wrap">
      <header className="page-heading heading-with-action">
        <div>
          <h1>Global scoreboard</h1>
          <p>All-time rankings ordered by total points from verified, credited pull requests.</p>
        </div>
        <Link className="btn btn-primary" href="/submit">Submit a PR</Link>
      </header>
      <p className="demo-note" style={{ marginBottom: "1.5rem" }}>
        All-time global scoreboard · Demo contributor names and fixture scores are illustrative.
      </p>
      <DemoScoreboard />
    </div>
  );
}
