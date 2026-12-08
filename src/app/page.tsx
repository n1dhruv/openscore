import { HeroSimulator } from "@/components/hero-simulator";
import { CheckShieldIcon, PullRequestIcon } from "@/components/icons";
import { ScoringExplorer } from "@/components/scoring-explorer";
import { integrityRules, workflowSteps } from "@/lib/scoring-spec";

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
              Submit any merged GitHub pull request URL. Earn up to{" "}
              <strong className="text-green tabular-nums">10.0 verified points</strong>{" "}
              from real merge, repository, issue, test, and review evidence.
            </p>

            <div className="hero-actions">
              <a className="btn btn-primary btn-lg" href="#scoring">
                <PullRequestIcon />
                <span>Explore scoring</span>
              </a>
              <a className="btn btn-secondary btn-lg" href="#integrity">
                Eligibility rules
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

          <HeroSimulator />
        </div>
      </section>

      <section id="how-it-works" className="band-section" aria-labelledby="workflow-heading">
        <div className="wrap">
          <div className="section-header">
            <div>
              <h2 id="workflow-heading" className="section-title">
                From merged PR to <span className="text-green">verified rank</span>
              </h2>
              <p className="section-sub">
                Every evaluation starts with a single GitHub pull request submission and finishes with a transparent, reproducible breakdown.
              </p>
            </div>
            <span className="demo-note">Three-stage contributor flow</span>
          </div>

          <div className="flow-grid">
            {workflowSteps.map(({ step, title, description }) => (
              <article key={step} className="flow-card">
                <div className="flow-step-row">
                  <span className="rank-badge" data-leader={step === "01"}>{step}</span>
                  <span className="demo-note">Stage {step}</span>
                </div>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <ScoringExplorer />

      <section id="integrity" className="band-section" aria-labelledby="integrity-heading">
        <div className="wrap">
          <div className="section-header">
            <div>
              <h2 id="integrity-heading" className="section-title">
                Built for <span className="text-green">verifiable</span> fairness
              </h2>
              <p className="section-sub">
                No self-merges, no duplicate credits, and no black-box numbers. Every rule is enforced deterministically on the server.
              </p>
            </div>
            <span className="demo-note">MVP verification contract</span>
          </div>

          <div className="integrity-grid">
            {integrityRules.map(({ id, title, detail }) => (
              <article key={id} className="integrity-card">
                <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
                  <CheckShieldIcon style={{ color: "var(--green)", flexShrink: 0 }} />
                  <h3>{title}</h3>
                </div>
                <p>{detail}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="closing-band" aria-labelledby="closing-heading">
        <div className="wrap closing-inner">
          <h2 id="closing-heading" className="closing-display">
            <span className="text-white">Ship code. </span>
            <span className="text-green">Prove it.</span>
          </h2>
          <p className="section-sub" style={{ marginTop: 0 }}>
            One global all-time scoreboard grounded in independent, reproducible open-source pull request evidence.
          </p>
          <div className="hero-actions">
            <a className="btn btn-primary btn-lg" href="#simulator">Open score simulator</a>
            <a className="btn btn-secondary btn-lg" href="#top">Back to top</a>
          </div>
        </div>
      </section>
    </>
  );
}
