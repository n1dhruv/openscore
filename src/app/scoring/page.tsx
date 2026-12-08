import type { Metadata } from "next";
import Link from "next/link";
import { formatPoints, scoreFactors } from "@/lib/demo-data";

export const metadata: Metadata = { title: "How scoring works" };

export default function ScoringPage() {
  return (
    <div className="page wrap">
      <header className="page-heading">
        <h1>How scoring works</h1>
        <p>Each eligible pull request can earn up to 10 points. Your credited PR scores add up on the global scoreboard.</p>
      </header>
      <div className="method-layout">
        <section aria-labelledby="factors-heading">
          <h2 id="factors-heading">Points per PR</h2>
          <p className="demo-note">Proposed MVP weights</p>
          <dl className="score-factors">
            {scoreFactors.map(({ key, label, maximum, description }) => (
              <div key={key}>
                <dt>{label}<small>{description}</small></dt>
                <dd>Up to {formatPoints(maximum)}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section className="eligibility" aria-labelledby="eligibility-heading">
          <h2 id="eligibility-heading">Which PRs qualify?</h2>
          <ul>
            <li>You authored the PR and someone else merged it.</li>
            <li>The target is a qualifying public open-source repository outside your control.</li>
            <li>The PR has never been credited on MergeLeague. Any merge date can qualify.</li>
          </ul>
          <p>Incomplete required data keeps a PR pending. A bonus earns points when its evidence is verified.</p>
          <Link className="text-link" href="/submit">Submit a PR <span aria-hidden="true">→</span></Link>
        </section>
      </div>
    </div>
  );
}
