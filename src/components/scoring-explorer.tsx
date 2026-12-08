"use client";

import Link from "next/link";
import { useState } from "react";
import { FactorMeter } from "@/components/factor-meter";
import { CheckShieldIcon, IneligibleSlashIcon, PendingClockIcon } from "@/components/icons";
import { formatPoints, scoreFactors } from "@/lib/demo-data";

export function ScoringExplorer() {
  const [activeKey, setActiveKey] = useState<(typeof scoreFactors)[number]["key"]>("merge");
  const activeFactor = scoreFactors.find((factor) => factor.key === activeKey) ?? scoreFactors[0];
  const sharePercent = Math.round((activeFactor.maximum / 100) * 100);

  return (
    <section className="band-section" aria-labelledby="scoring-matrix-heading">
      <div className="wrap">
        <div className="section-header">
          <div>
            <h2 id="scoring-matrix-heading" className="section-title">How every point is earned</h2>
            <p className="section-sub">
              Each eligible pull request is evaluated deterministically up to 10.0 points across six verifiable GitHub signals.
            </p>
          </div>
          <Link className="btn btn-secondary" href="/scoring">
            Explore full rules
          </Link>
        </div>

        <div className="scoring-bento">
          <div style={{ display: "grid", gap: "1rem" }}>
            <div className="factor-cards-grid" role="group" aria-label="Scoring components">
              {scoreFactors.map((factor) => {
                const isSelected = factor.key === activeFactor.key;
                return (
                  <button
                    key={factor.key}
                    type="button"
                    className="factor-card"
                    aria-pressed={isSelected}
                    onClick={() => setActiveKey(factor.key)}
                  >
                    <div className="factor-card-top">
                      <span className="factor-card-title">{factor.label}</span>
                      <span className="factor-card-max tabular-nums">Up to {formatPoints(factor.maximum)}</span>
                    </div>
                    <FactorMeter value={factor.maximum} maximum={40} />
                    <p className="factor-card-desc">{factor.description}</p>
                  </button>
                );
              })}
            </div>

            <div className="onyx-panel" style={{ padding: "1.1rem 1.25rem", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "0.75rem" }}>
              <div>
                <div style={{ fontWeight: 620, color: "var(--ink)" }}>{activeFactor.label}</div>
                <p className="demo-note" style={{ margin: "0.2rem 0 0" }}>{activeFactor.description}</p>
              </div>
              <span className="status-chip status-chip-scored tabular-nums">
                {formatPoints(activeFactor.maximum)} / 10.0 PTS ({sharePercent}% weight)
              </span>
            </div>
          </div>

          <aside className="bezel-frame guardrail-panel" aria-labelledby="guardrails-heading">
            <div style={{ display: "grid", gap: "1rem" }}>
              <div>
                <h3 id="guardrails-heading" style={{ margin: 0, fontSize: "1.35rem", fontWeight: 640, letterSpacing: "-0.025em" }}>
                  Eligibility guardrails
                </h3>
                <p className="demo-note" style={{ margin: "0.35rem 0 0" }}>
                  Every submission passes server verification before points count.
                </p>
              </div>

              <div className="guardrail-stack">
                <div className="guardrail-item">
                  <h3>
                    <CheckShieldIcon style={{ color: "var(--green)" }} />
                    <span>Independent merger required</span>
                  </h3>
                  <p>
                    You must author the PR, and a different person must merge it. Independent review never rescues a self-merge.
                  </p>
                </div>

                <div className="guardrail-item">
                  <h3>
                    <IneligibleSlashIcon style={{ color: "var(--ink-soft)" }} />
                    <span>Public repo outside your control</span>
                  </h3>
                  <p>
                    Repositories you control do not qualify. Each merged GitHub PR can be credited once globally.
                  </p>
                </div>

                <div className="guardrail-item">
                  <h3>
                    <PendingClockIcon style={{ color: "var(--green)" }} />
                    <span>Transparent pending retries</span>
                  </h3>
                  <p>
                    If GitHub temporarily omits required data, the submission stays pending in your private workspace for retry.
                  </p>
                </div>
              </div>
            </div>

            <Link className="btn btn-primary" href="/submit" style={{ justifySelf: "start" }}>
              Test a PR submission
            </Link>
          </aside>
        </div>
      </div>
    </section>
  );
}
