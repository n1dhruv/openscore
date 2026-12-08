"use client";

import { useState } from "react";
import { FactorMeter } from "@/components/factor-meter";
import { CheckShieldIcon } from "@/components/icons";
import { PixelMatrix } from "@/components/pixel-matrix";
import {
  demoContributors,
  formatPoints,
  prPoints,
  prReference,
  scoreFactors,
  type CreditedPR,
} from "@/lib/demo-data";

const showcasePrs: readonly { pr: CreditedPR; contributor: string }[] = [
  { pr: demoContributors[1].pullRequests[0], contributor: demoContributors[1].handle },
  { pr: demoContributors[0].pullRequests[0], contributor: demoContributors[0].handle },
  { pr: demoContributors[0].pullRequests[2], contributor: demoContributors[0].handle },
];

export function HeroConsole() {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const current = showcasePrs[selectedIndex];
  const score = formatPoints(prPoints(current.pr));

  return (
    <div className="bezel-frame">
      <div className="bezel-frame-inner console-shell">
        <div className="console-switcher" role="group" aria-label="Sample verified pull requests">
          {showcasePrs.map(({ pr }, index) => (
            <button
              key={pr.url}
              type="button"
              className="console-tab"
              aria-pressed={selectedIndex === index}
              onClick={() => setSelectedIndex(index)}
            >
              {prReference(pr.url)}
            </button>
          ))}
        </div>

        <div className="console-header">
          <div style={{ minWidth: 0 }}>
            <div className="console-pr-ref">{prReference(current.pr.url)}</div>
            <p className="console-pr-title">{current.pr.title}</p>
          </div>
          <span className="status-chip status-chip-scored">
            <CheckShieldIcon />
            <span>Verified merge</span>
          </span>
        </div>

        <div className="console-score-row">
          <div>
            <span className="console-score-big tabular-nums">{score}</span>
            <span className="console-score-cap tabular-nums">/ 10.0 PTS</span>
          </div>
          <span className="demo-note">@{current.contributor}</span>
        </div>

        <div className="console-factors" aria-label="Score component breakdown">
          {scoreFactors.map(({ key, label, maximum }) => {
            const value = current.pr.evidence[key];
            return (
              <div key={key} className="console-factor-row">
                <span className="console-factor-label">{label}</span>
                <FactorMeter value={value} maximum={maximum} />
                <span className="console-factor-value tabular-nums" data-zero={value === 0}>
                  {formatPoints(value)} / {formatPoints(maximum)}
                </span>
              </div>
            );
          })}
        </div>

        <div className="console-footer">
          <PixelMatrix seed={current.pr.url} pullRequests={[current.pr]} cols={24} rows={3} />
          <div className="console-footer-meta">
            <span>Evidence lattice</span>
            <span>Reproducible 10.0-point formula</span>
          </div>
        </div>
      </div>
    </div>
  );
}
