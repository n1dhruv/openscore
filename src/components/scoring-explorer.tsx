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
              How every <span className="text-green">point</span> is earned
            </h2>
            <p className="section-sub">
              Each eligible pull request is scored deterministically up to 10.0 points across six verifiable GitHub signals.
            </p>
          </div>
          <span className="demo-note tabular-nums">Proposed MVP weights · Max 10.0 PTS</span>
        </div>

        <div className="jet-panel" style={{ padding: "1.15rem 1.25rem", marginBottom: "1.5rem" }}>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "baseline", gap: "0.75rem", marginBottom: "0.85rem" }}>
            <span style={{ fontWeight: 620, color: "var(--ink)" }}>10.0-point formula allocation</span>
            <span className="demo-note tabular-nums">4.0 + 1.5 + 1.0 + 1.5 + 1.0 + 1.0 = 10.0</span>
          </div>
          <div style={{ display: "flex", gap: "4px", height: "0.85rem", width: "100%" }} aria-hidden="true">
            {scoreFactors.map(({ key, maximum }, index) => (
              <div
                key={key}
                style={{
                  flex: maximum,
                  background: key === activeFactor.key
                    ? "var(--green-bright)"
                    : index === 0
                      ? "var(--green)"
                      : index % 2 === 0
                        ? "var(--green-mid)"
                        : "#124220",
                  border: "1px solid var(--line-strong)",
                  transition: "background-color 150ms var(--ease-out)",
                }}
              />
            ))}
          </div>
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

            <div className="jet-panel" style={{ padding: "1.1rem 1.25rem", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "0.75rem" }}>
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
                <h3 id="guardrails-heading" style={{ margin: 0, fontSize: "1.35rem", fontWeight: 640, letterSpacing: "-0.025em", color: "var(--ink)" }}>
                  Verification boundaries
                </h3>
                <p className="demo-note" style={{ margin: "0.35rem 0 0" }}>
                  Server checks run against GitHub before any score counts.
                </p>
              </div>

              <div className="guardrail-stack">
                <div className="guardrail-item">
                  <h3>
                    <CheckShieldIcon style={{ color: "var(--green)" }} />
                    <span>Independent merger required</span>
                  </h3>
                  <p>
                    You must author the PR, and a different person must merge it. Independent review never makes a self-merge eligible.
                  </p>
                </div>

                <div className="guardrail-item">
                  <h3>
                    <IneligibleSlashIcon style={{ color: "var(--ink)" }} />
                    <span>Public repo outside your control</span>
                  </h3>
                  <p>
                    Repositories you control are excluded. Each merged PR counts once worldwide, regardless of merge date.
                  </p>
                </div>

                <div className="guardrail-item">
                  <h3>
                    <PendingClockIcon style={{ color: "var(--green)" }} />
                    <span>Partial evidence without penalty</span>
                  </h3>
                  <p>
                    When a PR verifies cleanly but lacks evidence for an optional bonus, verified base points finalize and omitted bonuses are explained.
                  </p>
                </div>
              </div>
            </div>

            <a className="btn btn-primary" href="#simulator" style={{ justifySelf: "start" }}>
              Simulate in console
            </a>
          </aside>
        </div>
      </div>
    </section>
  );
}
