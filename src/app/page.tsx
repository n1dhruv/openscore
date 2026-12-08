import { HeroConsole } from "@/components/hero-console";
import { PullRequestIcon } from "@/components/icons";
import { LeaderboardPreview } from "@/components/leaderboard-preview";
import { PrEvaluator } from "@/components/pr-evaluator";
import { ScoringExplorer } from "@/components/scoring-explorer";

export default function Home() {
  return (
    <>
      <section id="top" className="hero-section" aria-labelledby="landing-title">
        <div className="wrap hero-grid">
          <div className="hero-copy-col">
            <h1 id="landing-title" className="hero-wordmark">
              <span className="text-white">Merge</span>
              <span className="text-green">League</span>
            </h1>

            <p className="hero-headline">
              Global rankings for <span className="text-green no-break">open-source</span> contributors.
            </p>

            <p className="hero-lead">
              Paste any merged GitHub pull request URL. Earn up to{" "}
              <strong className="text-green tabular-nums">10.0 verified points</strong>{" "}
              from real merge, repository, issue, test, and review evidence.
            </p>

            <div className="hero-actions">
              <a className="btn btn-primary btn-lg" href="#verify">
                <PullRequestIcon />
                <span>Verify a PR</span>
              </a>
              <a className="btn btn-secondary btn-lg" href="#scoring">
                Inspect scoring
              </a>
            </div>

            <dl className="hero-specs">
              <div className="hero-spec-cell">
                <dt>Max per PR</dt>
                <dd className="tabular-nums text-green">10.0 PTS</dd>
              </div>
              <div className="hero-spec-cell">
                <dt>Evidence signals</dt>
                <dd className="tabular-nums">6 factors</dd>
              </div>
              <div className="hero-spec-cell">
                <dt>Ranking scope</dt>
                <dd className="text-green">All-time</dd>
              </div>
            </dl>
          </div>

          <HeroConsole />
        </div>
      </section>

      <ScoringExplorer />

      <PrEvaluator />

      <LeaderboardPreview />

      <section className="closing-band" aria-labelledby="closing-heading">
        <div className="wrap closing-inner">
          <h2 id="closing-heading" className="closing-display">
            <span className="text-white">Ship code. </span>
            <span className="text-green">Prove it.</span>
          </h2>
          <p className="section-sub" style={{ marginTop: 0 }}>
            Every credited point traces back to an independently merged open-source pull request.
          </p>
          <div className="hero-actions">
            <a className="btn btn-primary btn-lg" href="#verify">Test a PR URL</a>
            <a className="btn btn-secondary btn-lg" href="#top">Back to top</a>
          </div>
        </div>
      </section>
    </>
  );
}
