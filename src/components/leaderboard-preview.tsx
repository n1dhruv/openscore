"use client";

import { useState } from "react";
import { FactorMeter } from "@/components/factor-meter";
import { CheckShieldIcon, ExternalArrowIcon } from "@/components/icons";
import { PixelMatrix } from "@/components/pixel-matrix";
import {
  demoContributors,
  formatPoints,
  formatRankLabel,
  prPoints,
  prReference,
  rankContributors,
  scoreFactors,
} from "@/lib/demo-data";

const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" });

export function LeaderboardPreview() {
  const ranked = rankContributors(demoContributors);
  const podium = ranked.slice(0, 3);
  const topScore = ranked[0]?.points ?? 1;

  const [selectedHandle, setSelectedHandle] = useState(ranked[0]?.handle ?? "");
  const [selectedPrIndex, setSelectedPrIndex] = useState(0);

  const activeContributor =
    ranked.find((item) => item.handle === selectedHandle) ?? ranked[0];
  const activePr =
    activeContributor?.pullRequests[selectedPrIndex] ?? activeContributor?.pullRequests[0];

  function selectContributor(handle: string) {
    setSelectedHandle(handle);
    setSelectedPrIndex(0);
  }

  return (
    <section id="leaders" className="band-section" aria-labelledby="leaders-heading">
      <div className="wrap">
        <div className="section-header">
          <div>
            <h2 id="leaders-heading" className="section-title">
              All-time <span className="text-green">scoreboard</span> preview
            </h2>
            <p className="section-sub">
              Contributors with equal totals share a rank. Select any contributor below to inspect the credited PR evidence behind their score.
            </p>
          </div>
          <span className="demo-note">Illustrative preview fixtures</span>
        </div>

        <div className="podium-grid">
          {podium.map(({ handle, name, points, rank, isTie, pullRequests }) => {
            const isSelected = activeContributor?.handle === handle;
            return (
              <button
                key={handle}
                type="button"
                className="podium-card"
                data-leader={rank === 1}
                aria-pressed={isSelected}
                onClick={() => selectContributor(handle)}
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
                  <span className="demo-note">{isSelected ? "Inspecting" : "Inspect PRs"}</span>
                </div>

                <PixelMatrix seed={handle} pullRequests={pullRequests} cols={20} rows={2} />
              </button>
            );
          })}
        </div>

        <div className="arena-split">
          <div className="jet-panel" role="region" aria-label="All-time ranked contributors">
            <div className="leaderboard-header" aria-hidden="true">
              <span>Rank</span>
              <span>Contributor</span>
              <span style={{ textAlign: "right" }}>PRs</span>
              <span>Share</span>
              <span style={{ textAlign: "right" }}>Score</span>
            </div>

            {ranked.map(({ handle, name, points, rank, isTie, pullRequests }) => {
              const isSelected = activeContributor?.handle === handle;
              const widthPercent = Math.max(10, Math.round((points / topScore) * 100));

              return (
                <button
                  key={handle}
                  type="button"
                  className="leaderboard-row"
                  data-selected={isSelected}
                  aria-pressed={isSelected}
                  onClick={() => selectContributor(handle)}
                >
                  <div>
                    <span className="rank-badge" data-leader={rank === 1} style={{ minWidth: "2.7rem", height: "1.95rem", fontSize: "0.84rem" }}>
                      {formatRankLabel(rank, isTie)}
                    </span>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", minWidth: 0 }}>
                    <span className="avatar" aria-hidden="true">{name.slice(0, 2).toUpperCase()}</span>
                    <div style={{ minWidth: 0 }}>
                      <strong style={{ display: "block", fontSize: "0.96rem", color: "var(--ink)" }}>{name}</strong>
                      <span className="handle">@{handle}</span>
                    </div>
                  </div>

                  <div className="leaderboard-prs-cell demo-note tabular-nums" style={{ textAlign: "right" }}>
                    {pullRequests.length} {pullRequests.length === 1 ? "PR" : "PRs"}
                  </div>

                  <div className="leaderboard-bar-cell">
                    <div className="score-bar-track" aria-hidden="true">
                      <div className="score-bar-fill" style={{ width: `${widthPercent}%` }} />
                    </div>
                  </div>

                  <div className="leaderboard-points tabular-nums">{formatPoints(points)}</div>
                </button>
              );
            })}
          </div>

          {activeContributor && activePr && (
            <aside className="bezel-frame" aria-label="Selected contributor PR inspector">
              <div className="bezel-frame-inner" style={{ padding: "1.35rem", display: "grid", gap: "1.1rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "0.75rem" }}>
                  <div>
                    <div style={{ fontWeight: 650, fontSize: "1.1rem", color: "var(--ink)" }}>
                      {activeContributor.name}
                    </div>
                    <span className="handle">@{activeContributor.handle}</span>
                  </div>
                  <span className="status-chip status-chip-scored">
                    <CheckShieldIcon />
                    <span>{formatRankLabel(activeContributor.rank, activeContributor.isTie)}</span>
                  </span>
                </div>

                {activeContributor.pullRequests.length > 1 && (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem" }} role="group" aria-label="Credited pull requests">
                    {activeContributor.pullRequests.map((pr, index) => (
                      <button
                        key={pr.url}
                        type="button"
                        className="console-tab"
                        aria-pressed={activePr.url === pr.url}
                        onClick={() => setSelectedPrIndex(index)}
                      >
                        {prReference(pr.url)}
                      </button>
                    ))}
                  </div>
                )}

                <div style={{ paddingTop: "0.5rem", borderTop: "1px solid var(--line-subtle)" }}>
                  <div className="console-pr-ref">{prReference(activePr.url)}</div>
                  <p className="console-pr-title">{activePr.title}</p>
                  <p className="demo-note" style={{ margin: "0.35rem 0 0" }}>
                    Merged <time dateTime={activePr.mergedAt}>{dateFormat.format(new Date(activePr.mergedAt))}</time>
                  </p>
                </div>

                <div className="console-score-row">
                  <div>
                    <span className="console-score-big tabular-nums">{formatPoints(prPoints(activePr))}</span>
                    <span className="console-score-cap tabular-nums">/ 10.0 PTS</span>
                  </div>
                </div>

                <div className="console-factors">
                  {scoreFactors.map(({ key, label, maximum }) => {
                    const value = activePr.evidence[key];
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

                <div style={{ paddingTop: "0.4rem", borderTop: "1px solid var(--line-subtle)" }}>
                  <a
                    className="btn btn-secondary"
                    href={activePr.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span>Open PR on GitHub</span>
                    <ExternalArrowIcon />
                  </a>
                </div>
              </div>
            </aside>
          )}
        </div>
      </div>
    </section>
  );
}
