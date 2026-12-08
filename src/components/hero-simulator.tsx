"use client";

import { useState } from "react";
import { FactorMeter } from "@/components/factor-meter";
import { CheckShieldIcon, IneligibleSlashIcon } from "@/components/icons";
import {
  calculateSimulatedScore,
  formatPoints,
  scoreFactors,
  type EvidenceSelection,
} from "@/lib/scoring-spec";

const defaultEvidence: EvidenceSelection = {
  repository: 15,
  scope: 10,
  issue: 15,
  tests: 10,
  approval: 10,
};

export function HeroSimulator() {
  const [independentMerger, setIndependentMerger] = useState(true);
  const [publicExternalRepo, setPublicExternalRepo] = useState(true);
  const [evidence, setEvidence] = useState<EvidenceSelection>(defaultEvidence);

  const result = calculateSimulatedScore({
    independentMerger,
    publicExternalRepo,
    evidence,
  });

  const evidencePoints = result.eligible ? result.totalTenths - 40 : 0;

  function applyPreset(preset: "max" | "base-review" | "self-merge") {
    if (preset === "max") {
      setIndependentMerger(true);
      setPublicExternalRepo(true);
      setEvidence({ repository: 15, scope: 10, issue: 15, tests: 10, approval: 10 });
      return;
    }

    if (preset === "base-review") {
      setIndependentMerger(true);
      setPublicExternalRepo(true);
      setEvidence({ repository: 5, scope: 0, issue: 0, tests: 0, approval: 10 });
      return;
    }

    setIndependentMerger(false);
    setPublicExternalRepo(true);
    setEvidence({ repository: 15, scope: 10, issue: 15, tests: 10, approval: 10 });
  }

  return (
    <div id="simulator" className="bezel-frame">
      <div className="bezel-frame-inner console-shell">
        <div className="console-header">
          <div>
            <div className="console-pr-ref">PR Scoring Engine</div>
            <p className="console-pr-title">Toggle eligibility gates &amp; evidence weights</p>
          </div>
          <span className={`status-chip ${result.eligible ? "status-chip-scored" : "status-chip-pending"}`}>
            {result.eligible ? <CheckShieldIcon /> : <IneligibleSlashIcon />}
            <span>{result.eligible ? "Eligible" : "Ineligible"}</span>
          </span>
        </div>

        <div className="console-score-row">
          <div>
            <span
              className="console-score-big tabular-nums"
              style={{ color: result.eligible ? "var(--green)" : "var(--muted)" }}
            >
              {formatPoints(result.totalTenths)}
            </span>
            <span className="console-score-cap tabular-nums">/ 10.0 PTS</span>
          </div>
          <span className="demo-note tabular-nums">
            {result.eligible
              ? `4.0 base + ${formatPoints(evidencePoints)} bonus`
              : "0.0 credited"}
          </span>
        </div>

        <div className="sim-gates" role="group" aria-label="Eligibility gates">
          <button
            type="button"
            className="sim-gate-btn"
            aria-pressed={independentMerger}
            onClick={() => setIndependentMerger((prev) => !prev)}
          >
            <span className="sim-gate-dot" data-on={independentMerger} aria-hidden="true" />
            <span>Merger &ne; Author</span>
          </button>

          <button
            type="button"
            className="sim-gate-btn"
            aria-pressed={publicExternalRepo}
            onClick={() => setPublicExternalRepo((prev) => !prev)}
          >
            <span className="sim-gate-dot" data-on={publicExternalRepo} aria-hidden="true" />
            <span>External public repo</span>
          </button>
        </div>

        {!result.eligible && (
          <p className="demo-note" style={{ margin: 0, color: "var(--ink-soft)" }}>
            {!independentMerger
              ? "Self-merged PRs score 0.0 points — even when maintainer approval is present."
              : "Contributions to repositories inside your control score 0.0 points."}
          </p>
        )}

        <div className="console-factors" aria-label="Interactive evidence controls">
          {scoreFactors.map((factor) => {
            const earned = result.breakdown[factor.key];
            const isBase = factor.key === "merge";

            return (
              <div key={factor.key} className="sim-factor-block">
                <div className="console-factor-row">
                  <span className="console-factor-label">{factor.label}</span>
                  <FactorMeter value={earned} maximum={factor.maximum} />
                  <span className="console-factor-value tabular-nums" data-zero={earned === 0}>
                    {formatPoints(earned)} / {formatPoints(factor.maximum)}
                  </span>
                </div>

                {!isBase && (
                  <div className="sim-step-group" role="group" aria-label={`${factor.label} weight`}>
                    {factor.steps.map((stepValue) => {
                      const active = evidence[factor.key] === stepValue;
                      return (
                        <button
                          key={stepValue}
                          type="button"
                          className="sim-step-btn tabular-nums"
                          aria-pressed={active}
                          disabled={!result.eligible}
                          onClick={() =>
                            setEvidence((prev) => ({
                              ...prev,
                              [factor.key]: stepValue,
                            }))
                          }
                        >
                          {formatPoints(stepValue)}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="console-footer">
          <div className="console-switcher" style={{ paddingBottom: 0, borderBottom: 0 }}>
            <button type="button" className="console-tab" onClick={() => applyPreset("max")}>
              Max 10.0
            </button>
            <button type="button" className="console-tab" onClick={() => applyPreset("base-review")}>
              Base + review
            </button>
            <button type="button" className="console-tab" onClick={() => applyPreset("self-merge")}>
              Self-merge gate
            </button>
          </div>
          <div className="console-footer-meta">
            <span>Proposed MVP weights</span>
            <span>Deterministic calculator</span>
          </div>
        </div>
      </div>
    </div>
  );
}
