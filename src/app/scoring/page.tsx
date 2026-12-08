import type { Metadata } from "next";
import Link from "next/link";
import { FactorMeter } from "@/components/factor-meter";
import { CheckShieldIcon, IneligibleSlashIcon, PendingClockIcon } from "@/components/icons";
import { formatPoints, scoreFactors } from "@/lib/demo-data";

export const metadata: Metadata = { title: "How scoring works" };

export default function ScoringPage() {
  return (
    <div className="page wrap">
      <header className="page-heading heading-with-action">
        <div>
          <h1>How scoring works</h1>
          <p>
            Each eligible pull request earns up to 10.0 points across six reproducible signals. Credited PR scores sum on the all-time global scoreboard.
          </p>
        </div>
        <Link className="btn btn-primary" href="/submit">Submit a PR</Link>
      </header>

      <section aria-labelledby="allocation-heading" className="onyx-panel" style={{ padding: "1.25rem", marginBottom: "2rem" }}>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "baseline", gap: "0.75rem", marginBottom: "0.9rem" }}>
          <h2 id="allocation-heading" style={{ margin: 0, fontSize: "1.15rem", fontWeight: 640 }}>
            10.0-point formula allocation
          </h2>
          <span className="demo-note tabular-nums">Proposed MVP weights</span>
        </div>

        <div style={{ display: "flex", gap: "4px", height: "1rem", width: "100%" }} aria-hidden="true">
          {scoreFactors.map(({ key, maximum }, index) => (
            <div
              key={key}
              style={{
                flex: maximum,
                background: index === 0 ? "var(--green)" : index % 2 === 0 ? "var(--green-mid)" : "var(--green-deep)",
                border: "1px solid var(--line-strong)",
              }}
            />
          ))}
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem 1.5rem", marginTop: "0.9rem" }}>
          {scoreFactors.map(({ key, label, maximum }) => (
            <span key={key} className="demo-note tabular-nums">
              <strong style={{ color: "var(--ink)" }}>{label}</strong> {formatPoints(maximum)}
            </span>
          ))}
        </div>
      </section>

      <div className="split-grid">
        <section aria-labelledby="factors-heading" style={{ display: "grid", gap: "0.85rem" }}>
          <h2 id="factors-heading" style={{ margin: 0, fontSize: "1.45rem", fontWeight: 640 }}>
            Points per pull request
          </h2>

          <dl className="score-factors">
            {scoreFactors.map(({ key, label, maximum, description }) => (
              <div key={key} className="score-factor-item">
                <div className="score-factor-head">
                  <dt>{label}</dt>
                  <dd className="tabular-nums">Up to {formatPoints(maximum)}</dd>
                </div>
                <FactorMeter value={maximum} maximum={40} />
                <p className="score-factor-desc">{description}</p>
              </div>
            ))}
          </dl>
        </section>

        <aside className="bezel-frame guardrail-panel" aria-labelledby="eligibility-heading">
          <div style={{ display: "grid", gap: "1rem" }}>
            <h2 id="eligibility-heading" style={{ margin: 0, fontSize: "1.45rem", fontWeight: 640 }}>
              Which PRs qualify?
            </h2>

            <div className="guardrail-stack">
              <div className="guardrail-item">
                <h3>
                  <CheckShieldIcon style={{ color: "var(--green)" }} />
                  <span>Authored by you, merged by someone else</span>
                </h3>
                <p>
                  The signed-in contributor must be the PR author, and a different person must have merged it. Independent approval does not make a self-merge eligible.
                </p>
              </div>

              <div className="guardrail-item">
                <h3>
                  <IneligibleSlashIcon style={{ color: "var(--ink-soft)" }} />
                  <span>Public repo outside your control</span>
                </h3>
                <p>
                  Any past merge date qualifies, and each GitHub PR counts once globally across duplicate submissions or repository renames.
                </p>
              </div>

              <div className="guardrail-item">
                <h3>
                  <PendingClockIcon style={{ color: "var(--green)" }} />
                  <span>Partial evidence and pending retries</span>
                </h3>
                <p>
                  Temporary GitHub data gaps keep submissions pending for retry. When a PR verifies but lacks evidence for a bonus, verified base points finalize and the omitted bonus is explained.
                </p>
              </div>
            </div>
          </div>

          <Link className="btn btn-primary" href="/submit" style={{ justifySelf: "start" }}>
            Evaluate a PR
          </Link>
        </aside>
      </div>
    </div>
  );
}
