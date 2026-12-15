import Link from "next/link";
import { formatPoints, scoreFactors } from "@/lib/scoring-spec";

const conciseCriteria: Record<(typeof scoreFactors)[number]["key"], string> = {
  merge: "Author opened, another human merged, OSI public repo",
  repository: "Stars, contributors, and 90-day commit activity",
  scope: "Effective diff lines capped at 300, lockfiles excluded",
  issue: "Linked issue closed as completed by this PR",
  tests: "Test assertion fails on base and passes on head",
  approval: "Independent maintainer approval prior to merge",
};

/** Architectural hero specimen showing the deterministic 10.0-point Scoring v1 allocation. */
export function HeroLedgerPreview() {
  return (
    <aside className="specimen-panel" aria-label="Scoring version 1 breakdown">
      <div className="specimen-top">
        <div>
          <h2 className="specimen-title">Scoring version 1</h2>
          <p className="specimen-sub">Maximum points per eligible pull request</p>
        </div>
        <div className="specimen-total">
          <span className="specimen-score tabular-nums">10.0</span>
          <span className="specimen-cap tabular-nums">/ 10.0 pts</span>
        </div>
      </div>

      <ul className="specimen-rows">
        {scoreFactors.map((factor) => {
          const widthPct = Math.round((factor.maximum / 40) * 100);
          return (
            <li key={factor.key} className="specimen-row">
              <div className="specimen-row-info">
                <span className="specimen-row-label">{factor.label}</span>
                <span className="specimen-row-rule">{conciseCriteria[factor.key]}</span>
              </div>
              <div className="specimen-bar-track" aria-hidden="true">
                <span className="specimen-bar-fill" style={{ width: `${widthPct}%` }} />
              </div>
              <span className="specimen-row-pts tabular-nums">{formatPoints(factor.maximum)}</span>
            </li>
          );
        })}
      </ul>

      <div className="specimen-foot">
        <span>Self-merged or controlled repositories score 0.0</span>
        <Link className="text-link" href="/how-it-works">
          Open simulator
        </Link>
      </div>
    </aside>
  );
}
