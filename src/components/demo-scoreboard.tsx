"use client";

import Link from "next/link";
import { ScoreTable } from "@/components/score-table";
import { demoContributors, formatPoints, formatRankLabel, rankContributors } from "@/lib/demo-data";
import { demoContributor, demoHandle, useDemoSessionStatus } from "@/lib/demo-session";

export function DemoScoreboard() {
  const { hydrated, session } = useDemoSessionStatus();
  const contributors = hydrated && session ? [...demoContributors, demoContributor(session)] : demoContributors;
  const rankedDemo = hydrated && session
    ? rankContributors(contributors).find((item) => item.handle === demoHandle)
    : undefined;

  return (
    <>
      {rankedDemo && (
        <div
          className="onyx-panel"
          style={{
            padding: "0.9rem 1.15rem",
            marginBottom: "1.5rem",
            borderColor: "var(--green)",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "0.75rem",
          }}
        >
          <span style={{ color: "var(--ink)", fontSize: "0.95rem" }}>
            Your demo profile is currently ranked{" "}
            <strong className="tabular-nums" style={{ color: "var(--green-bright)" }}>
              {formatRankLabel(rankedDemo.rank, rankedDemo.isTie)}
            </strong>{" "}
            with{" "}
            <strong className="tabular-nums" style={{ color: "var(--green-bright)" }}>
              {formatPoints(rankedDemo.points)} PTS
            </strong>.
          </span>
          <Link className="text-link" href="/dashboard">Manage in workspace</Link>
        </div>
      )}
      <ScoreTable contributors={contributors} />
    </>
  );
}
