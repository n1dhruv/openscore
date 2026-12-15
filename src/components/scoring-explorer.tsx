"use client";

import { useState } from "react";
import { FactorMeter } from "@/components/factor-meter";
import { CheckShieldIcon, IneligibleSlashIcon, PendingClockIcon } from "@/components/icons";
import { formatPoints, scoreFactors } from "@/lib/scoring-spec";

export function ScoringExplorer() {
  const [activeKey, setActiveKey] = useState<(typeof scoreFactors)[number]["key"]>("merge");
  const activeFactor = scoreFactors.find((factor) => factor.key === activeKey) ?? scoreFactors[0];
  const sharePercent = Math.round((activeFactor.maximum / 100) * 100);

  return (
    <section id="scoring" className="band-section" aria-labelledby="scoring-matrix-heading">
      <div className="wrap">
        <div className="section-header">
          <div>
            <h2 id="scoring-matrix-heading" className="section-title">
              How every point is earned
            </h2>
            <p className="section-sub">
              Each eligible pull request is scored deterministically up to 10.0 points across six verifiable GitHub signals.
            </p>
          </div>
          <span className="demo-note tabular-nums">Scoring v1 cap: 10.0 points</span>
        </div>

        <div className="ledger-panel formula-strip">
          <div className="formula-strip-top">
            <span className="formula-strip-title">10.0-point formula allocation</span>
            <span className="demo-note tabular-nums">4.0 + 1.5 + 1.0 + 1.5 + 1.0 + 1.0 = 10.0</span>
          </div>
          <div className="formula-bar" aria-hidden="true">
            {scoreFactors.map(({ key, maximum }, index) => (
              <div
                key={key}
                className="formula-bar-seg"
                data-tier={index === 0 ? "base" : "bonus"}
                data-active={key === activeFactor.key}
                style={{ flex: maximum }}
              />
            ))}
          </div>
        </div>

        <div className="scoring-bento">
          <div className="scoring-left">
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

            <div className="ledger-panel factor-detail-bar">
              <div>
                <div className="formula-strip-title">{activeFactor.label}</div>
                <p className="demo-note" style={{ margin: "var(--space-2xs) 0 0" }}>{activeFactor.description}</p>
              </div>
              <span className="status-chip status-chip-scored tabular-nums">
                {formatPoints(activeFactor.maximum)} / 10.0 pts ({sharePercent}% weight)
              </span>
            </div>
          </div>

          <aside className="ledger-panel-strong guardrail-panel" aria-labelledby="guardrails-heading">
            <div className="scoring-left">
              <div>
                <h3 id="guardrails-heading" className="guardrail-head">
                  Verification boundaries
                </h3>
                <p className="demo-note" style={{ margin: "var(--space-2xs) 0 0" }}>
                  Server checks run against GitHub before any score counts.
                </p>
              </div>

              <div className="guardrail-stack">
                <div className="guardrail-item">
                  <h3>
                    <CheckShieldIcon style={{ color: "var(--color-accent)" }} />
                    <span>Independent merger required</span>
                  </h3>
                  <p>
                    You must author the PR, and a different person must merge it. Independent review never makes a self-merge eligible.
                  </p>
                </div>

                <div className="guardrail-item">
                  <h3>
                    <IneligibleSlashIcon style={{ color: "var(--color-ink)" }} />
                    <span>Public repo outside your control</span>
                  </h3>
                  <p>
                    Repositories you control are excluded. Each merged PR counts once worldwide, regardless of merge date.
                  </p>
                </div>

                <div className="guardrail-item">
                  <h3>
                    <PendingClockIcon style={{ color: "var(--color-accent)" }} />
                    <span>Partial evidence without penalty</span>
                  </h3>
                  <p>
                    When a PR verifies cleanly but lacks evidence for an optional bonus, verified base points finalize and omitted bonuses are explained.
                  </p>
                </div>
              </div>
            </div>

            <a className="btn btn-secondary" href="#simulator" style={{ justifySelf: "start" }}>
              Simulate in console
            </a>
          </aside>
        </div>
      </div>
    </section>
  );
}
