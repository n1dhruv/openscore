"use client";

import Link from "next/link";
import { useState } from "react";
import { FactorMeter } from "@/components/factor-meter";
import { CheckShieldIcon, CloseIcon, ExternalArrowIcon, SearchIcon } from "@/components/icons";
import { PixelMatrix } from "@/components/pixel-matrix";
import {
  formatPoints,
  formatRankLabel,
  prPoints,
  prReference,
  rankContributors,
  scoreFactors,
  type Contributor,
} from "@/lib/demo-data";

const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" });

export function ScoreTable({ contributors }: { contributors: readonly Contributor[] }) {
  const ranked = rankContributors(contributors);
  const podium = ranked.slice(0, 3);
  const topScore = ranked[0]?.points ?? 1;

  const [query, setQuery] = useState("");
  const [selectedHandle, setSelectedHandle] = useState<string>(ranked[0]?.handle ?? "");
  const [selectedPrIndex, setSelectedPrIndex] = useState(0);

  const normalizedQuery = query.trim().toLowerCase();
  const filtered = normalizedQuery
    ? ranked.filter(
        ({ name, handle }) =>
          name.toLowerCase().includes(normalizedQuery) ||
          handle.toLowerCase().includes(normalizedQuery),
      )
    : ranked;

  const activeContributor =
    filtered.find((item) => item.handle === selectedHandle) ??
    filtered[0] ??
    ranked[0];

  const activePr =
    activeContributor?.pullRequests[selectedPrIndex] ?? activeContributor?.pullRequests[0];

  function selectContributor(handle: string) {
    setSelectedHandle(handle);
    setSelectedPrIndex(0);
  }

  return (
    <div>
      <section aria-label="Top ranked podium" className="podium-grid">
        {podium.map(({ handle, name, points, rank, isTie, pullRequests }) => (
          <Link
            key={handle}
            href={`/contributors/${handle}`}
            className="podium-card"
            data-leader={rank === 1}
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
              <span className="demo-note">Open profile</span>
            </div>

            <PixelMatrix seed={handle} pullRequests={pullRequests} cols={20} rows={2} />
          </Link>
        ))}
      </section>

      <div className="scoreboard-toolbar">
        <div className="search-field">
          <label htmlFor="scoreboard-search" className="sr-only">
            Filter contributors by name or handle
          </label>
          <SearchIcon className="search-field-icon" />
          <input
            id="scoreboard-search"
            type="search"
            className="search-input"
            value={query}
            placeholder="Filter contributor or @handle…"
            autoComplete="off"
            spellCheck={false}
            onChange={(event) => {
              setQuery(event.currentTarget.value);
              setSelectedPrIndex(0);
            }}
          />
          {query && (
            <button
              type="button"
              className="search-clear"
              aria-label="Clear search filter"
              onClick={() => setQuery("")}
            >
              <CloseIcon style={{ width: 16, height: 16 }} />
            </button>
          )}
        </div>
        <span className="demo-note tabular-nums">
          Showing {filtered.length} of {ranked.length} ranked contributors
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="onyx-panel" style={{ padding: "2rem", display: "grid", gap: "1rem", justifyItems: "start" }}>
          <p style={{ margin: 0, color: "var(--ink-soft)" }}>
            No ranked contributors match &ldquo;{query.trim()}&rdquo;.
          </p>
          <button type="button" className="btn btn-secondary" onClick={() => setQuery("")}>
            Reset filter
          </button>
        </div>
      ) : (
        <div className="arena-split">
          <div className="onyx-panel leaderboard-card" role="region" aria-label="Ranked leaderboard">
            <div className="leaderboard-header" aria-hidden="true">
              <span>Rank</span>
              <span>Contributor</span>
              <span style={{ textAlign: "right" }}>PRs</span>
              <span>Progress</span>
              <span style={{ textAlign: "right" }}>Score</span>
            </div>

            {filtered.map(({ handle, name, points, rank, isTie, pullRequests }) => {
              const isSelected = activeContributor?.handle === handle;
              const widthPercent = Math.max(8, Math.round((points / topScore) * 100));

              return (
                <div key={handle} className="leaderboard-row" data-selected={isSelected}>
                  <div>
                    <span className="rank-badge" data-leader={rank === 1} style={{ minWidth: "2.7rem", height: "1.95rem", fontSize: "0.85rem" }}>
                      {formatRankLabel(rank, isTie)}
                    </span>
                  </div>

                  <div className="leaderboard-contributor">
                    <span className="avatar" aria-hidden="true">{name.slice(0, 2).toUpperCase()}</span>
                    <div style={{ minWidth: 0 }}>
                      <Link className="contributor-name-link" href={`/contributors/${handle}`}>
                        {name}
                      </Link>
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

                  <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: "0.5rem" }}>
                    <span className="leaderboard-points tabular-nums">{formatPoints(points)}</span>
                    <button
                      type="button"
                      className="inspect-btn"
                      aria-pressed={isSelected}
                      aria-label={`Inspect ${name} PR scores`}
                      onClick={() => selectContributor(handle)}
                    >
                      {isSelected ? "Active" : "Inspect"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {activeContributor && activePr && (
            <aside className="bezel-frame" aria-label="PR score inspector">
              <div className="bezel-frame-inner inspector-panel">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "0.75rem" }}>
                  <div>
                    <div style={{ fontWeight: 650, fontSize: "1.1rem", color: "var(--ink)" }}>
                      PR Score Inspector
                    </div>
                    <span className="handle">
                      {activeContributor.name} (@{activeContributor.handle})
                    </span>
                  </div>
                  <span className="status-chip status-chip-scored">
                    <CheckShieldIcon />
                    <span>{formatRankLabel(activeContributor.rank, activeContributor.isTie)}</span>
                  </span>
                </div>

                {activeContributor.pullRequests.length > 1 && (
                  <div className="inspector-pr-tabs" role="group" aria-label="Credited pull requests">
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

                <div style={{ paddingTop: "0.25rem", borderTop: "1px solid var(--line-subtle)" }}>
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

                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", paddingTop: "0.5rem", borderTop: "1px solid var(--line-subtle)" }}>
                  <a
                    className="btn btn-secondary"
                    href={activePr.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span>Open PR on GitHub</span>
                    <ExternalArrowIcon />
                  </a>
                  <Link className="btn btn-ghost" href={`/contributors/${activeContributor.handle}`}>
                    Full profile
                  </Link>
                </div>
              </div>
            </aside>
          )}
        </div>
      )}
    </div>
  );
}
