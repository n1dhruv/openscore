import Link from "next/link";
import { BrandWordmark } from "@/components/brand-wordmark";
import { Hero3DLazy } from "@/components/hero-3d-lazy";
import { CheckShieldIcon, PullRequestIcon } from "@/components/icons";
import { Integrity3DLazy } from "@/components/integrity-3d-lazy";
import { Lazy3DReveal } from "@/components/lazy-3d-reveal";
import { TiltCard3D } from "@/components/tilt-card-3d";
import { integrityRules, workflowSteps } from "@/lib/scoring-spec";

export default function Home() {
  return (
    <>
      <section id="top" className="hero-section" aria-labelledby="landing-title">
        <div className="wrap hero-grid">
          <div className="hero-copy-col">
            <h1 id="landing-title" className="hero-wordmark">
              <BrandWordmark />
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
              <Link className="btn btn-primary btn-lg" href="/how-it-works">
                <PullRequestIcon />
                <span>How it works</span>
              </Link>
              <a className="btn btn-secondary btn-lg" href="#integrity">
                Eligibility rules
              </a>
            </div>
          </div>

          <Hero3DLazy />
        </div>
      </section>

      <section id="workflow" className="band-section" aria-labelledby="workflow-heading">
        <div className="wrap">
          <Lazy3DReveal className="section-header">
            <div>
              <h2 id="workflow-heading" className="section-title">
                From merged PR to <span className="text-green">verified rank</span>
              </h2>
              <p className="section-sub">
                Every evaluation starts with a single GitHub pull request submission and finishes with a transparent, reproducible breakdown.
              </p>
            </div>
          </Lazy3DReveal>

          <div className="flow-grid">
            {workflowSteps.map(({ step, title, description }, index) => (
              <Lazy3DReveal key={step} delayMs={index * 70}>
                <TiltCard3D className="flow-card-3d">
                  <article className="flow-card-inner">
                    <div className="flow-step-row tilt-z-badge">
                      <span className="rank-badge" data-leader={step === "01"}>{step}</span>
                    </div>
                    <h3 className="tilt-z-title">{title}</h3>
                    <p className="tilt-z-copy">{description}</p>
                  </article>
                </TiltCard3D>
              </Lazy3DReveal>
            ))}
          </div>
        </div>
      </section>

      <section id="integrity" className="band-section" aria-labelledby="integrity-heading">
        <div className="wrap">
          <Lazy3DReveal className="section-header">
            <div>
              <h2 id="integrity-heading" className="section-title">
                Built for <span className="text-green">verifiable</span> fairness
              </h2>
              <p className="section-sub">
                No self-merges, no duplicate credits, and no black-box numbers. Every rule is enforced deterministically on the server.
              </p>
            </div>
          </Lazy3DReveal>

          <div className="integrity-showcase">
            <Lazy3DReveal>
              <Integrity3DLazy />
            </Lazy3DReveal>

            <div className="integrity-grid">
              {integrityRules.map(({ id, title, detail }, index) => (
                <Lazy3DReveal key={id} delayMs={index * 60}>
                  <TiltCard3D className="integrity-card-3d" intensity={7}>
                    <article className="integrity-card-inner">
                      <div className="tilt-z-badge" style={{ display: "flex", alignItems: "flex-start", gap: "0.65rem" }}>
                        <CheckShieldIcon style={{ color: "var(--green)", flexShrink: 0, marginTop: "0.2rem" }} />
                        <h3 className="tilt-z-title">{title}</h3>
                      </div>
                      <p className="tilt-z-copy">{detail}</p>
                    </article>
                  </TiltCard3D>
                </Lazy3DReveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="closing-band" aria-labelledby="closing-heading">
        <div className="wrap closing-inner">
          <Lazy3DReveal>
            <h2 id="closing-heading" className="closing-display">
              <span className="text-white">Ship code. </span>
              <span className="text-green">Prove it.</span>
            </h2>
          </Lazy3DReveal>
          <p className="section-sub" style={{ marginTop: 0 }}>
            One global all-time scoreboard grounded in independent, reproducible open-source pull request evidence.
          </p>
          <div className="hero-actions">
            <Link className="btn btn-primary btn-lg" href="/how-it-works#simulator">Open score simulator</Link>
            <a className="btn btn-secondary btn-lg" href="#top">Back to top</a>
          </div>
        </div>
      </section>
    </>
  );
}
