import Link from "next/link";
import { HeroConsole } from "@/components/hero-console";
import { PixelMatrix } from "@/components/pixel-matrix";
import { ScoringExplorer } from "@/components/scoring-explorer";
import { demoContributors, formatPoints, formatRankLabel, rankContributors } from "@/lib/demo-data";

export default function Home() {
  const topThree = rankContributors(demoContributors).slice(0, 3);

  return (
    <>
      <section className="hero-section" aria-labelledby="landing-title">
        <div className="wrap hero-grid">
          <div className="hero-copy-col">
            <h1 id="landing-title" className="hero-wordmark">MergeLeague</h1>
            <p className="hero-headline">
              Global rankings for <span className="no-break">open-source</span> contributors.
            </p>
            <p className="hero-lead">
              Submit any merged GitHub pull request URL. Earn up to 10.0 verified points per contribution and climb the all-time scoreboard.
            </p>
            <div className="hero-actions">
              <Link className="btn btn-primary btn-lg" href="/submit">Submit a PR</Link>
              <Link className="btn btn-secondary btn-lg" href="/scoreboard">View scoreboard</Link>
            </div>
            <dl className="hero-specs">
              <div className="hero-spec-cell">
                <dt>Max per PR</dt>
                <dd className="tabular-nums">10.0 PTS</dd>
              </div>
              <div className="hero-spec-cell">
                <dt>Evidence signals</dt>
                <dd className="tabular-nums">6 factors</dd>
              </div>
              <div className="hero-spec-cell">
                <dt>Ranking scope</dt>
                <dd>All-time</dd>
              </div>
            </dl>
          </div>

          <HeroConsole />
        </div>
      </section>

      <ScoringExplorer />

      <section className="band-section" aria-labelledby="leaders-heading">
        <div className="wrap">
          <div className="section-header">
            <div>
              <h2 id="leaders-heading" className="section-title">All-time scoreboard leaders</h2>
              <p className="section-sub">
                Contributors with equal totals share a rank. Every total links directly to its verified PR evidence.
              </p>
            </div>
            <Link className="btn btn-secondary" href="/scoreboard">Open full scoreboard</Link>
          </div>

          <div className="podium-grid">
            {topThree.map(({ handle, name, points, rank, isTie, pullRequests }) => (
              <Link
                key={handle}
                href={`/contributors/${handle}`}
                className="podium-card"
                data-leader={rank === 1}
              >
                <div className="podium-top">
                  <span className="rank-badge" data-leader={rank === 1}>
                    {formatRankLabel(rank, isTie)}
                  </span>
                  <span className="podium-prs tabular-nums">{pullRequests.length} credited PRs</span>
                </div>

                <div className="podium-identity">
                  <span className="avatar" aria-hidden="true">{name.slice(0, 2).toUpperCase()}</span>
                  <div style={{ minWidth: 0 }}>
                    <strong style={{ display: "block", fontSize: "1.05rem", color: "var(--ink)" }}>{name}</strong>
                    <span className="handle">@{handle}</span>
                  </div>
                </div>

                <div className="podium-score-row">
                  <span className="podium-points tabular-nums">{formatPoints(points)} PTS</span>
                  <span className="demo-note">View profile</span>
                </div>

                <PixelMatrix seed={handle} pullRequests={pullRequests} cols={20} rows={2} />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
