import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { SessionAccountCta } from "@/components/auth-buttons";
import { BrandLockup } from "@/components/brand-wordmark";
import { FactorMeter } from "@/components/factor-meter";
import { CheckShieldIcon, GitHubIcon, PullRequestIcon } from "@/components/icons";
import { calculateSimulatedScore, formatPoints, scoreFactors } from "@/lib/scoring-spec";
import styles from "./workspace.module.css";

export const metadata: Metadata = {
  title: "PR scoring workspace",
  description: "Preview the OpenScore workspace and see how a pull request earns points.",
};

const exampleScore = calculateSimulatedScore({
  independentMerger: true,
  publicExternalRepo: true,
  evidence: { repository: 10, scope: 10, issue: 15, tests: 0, approval: 10 },
});

export default function WorkspacePage() {
  return (
    <div className={styles.workspace}>
      <a className="skip-link" href="#workspace-content">Skip to content</a>
      <aside className={styles.sidebar}>
        <Link className="site-brand" href="/app">
          <BrandLockup />
        </Link>
        <nav className={styles.nav} aria-label="Workspace">
          <Link href="/app" aria-current="page">
            <PullRequestIcon />
            Score my PR
          </Link>
          <Link href="/how-it-works#scoring">
            <CheckShieldIcon />
            Scoring rules
          </Link>
        </nav>
        <div className={styles.account}>
          <Suspense fallback={null}>
            <SessionAccountCta className="btn btn-secondary" />
          </Suspense>
        </div>
      </aside>

      <div>
        <header className={styles.bar}>
          <span>Workspace</span>
          <span className={styles.preview}>Preview</span>
        </header>

        <main className={styles.content} id="workspace-content" tabIndex={-1}>
          <div className={styles.intro}>
            <h1>Score a pull request</h1>
            <p>See how a merged GitHub pull request earns up to 10 points.</p>
          </div>

          <div className={styles.columns}>
            <section className={styles.panel} aria-labelledby="submission-heading">
              <h2 id="submission-heading">New submission</h2>
              <label className={styles.label} htmlFor="pr-url">GitHub pull request URL</label>
              <div className={styles.urlField}>
                <GitHubIcon />
                <input
                  id="pr-url"
                  type="url"
                  value="https://github.com/sample-org/streamline/pull/482"
                  aria-describedby="preview-note"
                  readOnly
                />
              </div>
              <p id="preview-note" className={styles.note}>This preview uses a sample pull request.</p>
              <a className="btn btn-primary" href="#example-score">
                <PullRequestIcon />
                View sample score
              </a>
            </section>

            <section
              id="example-score"
              className={`${styles.panel} ${styles.report}`}
              aria-labelledby="example-heading"
              tabIndex={-1}
            >
              <div className={styles.reportSummary}>
                <h2 id="example-heading">Sample score</h2>
                <p className={styles.score}>
                  <strong>{formatPoints(exampleScore.totalTenths)}</strong>
                  <span> / 10 points</span>
                </p>
                <p className={styles.prTitle}>Handle empty responses in the parser</p>
                <p className={styles.prRef}>sample-org/streamline #482</p>
              </div>

              <dl className={styles.factors} aria-label="Score breakdown">
                {scoreFactors.map(({ key, label, maximum }) => {
                  const earned = exampleScore.breakdown[key];

                  return (
                    <div className={styles.factor} key={key}>
                      <dt>{label}</dt>
                      <dd>
                        <span>{formatPoints(earned)} / {formatPoints(maximum)}</span>
                        <FactorMeter value={earned} maximum={maximum} />
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </section>

            <section className={styles.eligibility} aria-labelledby="eligibility-heading">
              <h2 id="eligibility-heading">What qualifies?</h2>
              <ul>
                <li>You authored the pull request.</li>
                <li>Someone else merged it.</li>
                <li>It belongs to a public open-source repo you don’t control.</li>
              </ul>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
