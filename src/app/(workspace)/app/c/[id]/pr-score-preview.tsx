import type { PrScorePreview } from "@/lib/pr-types";
import { formatPoints, scoreFactors, type ScoreFactorKey } from "@/lib/scoring-spec";
import styles from "./pr-thread.module.css";

const scoreReasons = {
  contributor_is_not_author: "The contributor did not author this pull request.",
  not_merged: "GitHub has not marked this pull request as merged.",
  self_merge: "The author merged their own pull request.",
  non_human_merger: "A bot merged this pull request.",
  non_public_repository: "Scoring requires a public base repository.",
  contributor_controls_repository: "The PR author owns or has verified admin access to the base repository.",
  open_source_license_not_verified: "GitHub did not identify an eligible open-source license for the base repository.",
  incomplete_pr: "GitHub did not provide enough information about the author, merger, or merged revision. Try refreshing.",
  incomplete_repository_eligibility: "GitHub did not return enough repository information to check eligibility. Try refreshing.",
  incomplete_repository_metrics: "GitHub did not return enough repository metrics. Try refreshing.",
  incomplete_diff: "GitHub did not return a usable list of changed files. Try refreshing.",
  incomplete_issue_evidence: "Issue closure evidence is unavailable. Try refreshing.",
  incomplete_test_evidence: "Regression test evidence is unavailable. Try refreshing.",
  incomplete_review_evidence: "Review evidence is unavailable. Try refreshing.",
} satisfies Record<Exclude<PrScorePreview["score"], { status: "scored" }>["reason"], string>;

export function PrScorePreviewCard({ preview, authenticated }: { preview?: PrScorePreview; authenticated: boolean }) {
  const score = preview?.score;
  const licenseEstimate = score?.status === "rejected" && score.reason === "open_source_license_not_verified"
    ? preview?.licenseEstimate
    : undefined;
  const result = score?.status === "scored" ? score : licenseEstimate;
  if (!result) {
    return (
      <section className={styles.scoreCard} aria-labelledby="pr-score-heading">
        <h2 className={styles.scoreHeading} id="pr-score-heading">PR score preview</h2>
        {score && score.status !== "scored" ? (
          <p className={styles.scoreNote}>
            <strong>{score.status === "rejected" ? "Ineligible for points." : "Evidence incomplete."}</strong>{" "}
            {scoreReasons[score.reason]}
          </p>
        ) : (
          <p className={styles.scoreNote}>Refresh from GitHub to calculate a score for this PR.</p>
        )}
      </section>
    );
  }

  const { breakdown } = result;
  const repository = breakdown.repository;
  const descriptions: Record<ScoreFactorKey, string> = {
    merge: "Merged by a different person. Assumes the author lacked repository control at merge.",
    repository: `Stars ${formatPoints(repository.starsTenths)}, contributors ${formatPoints(repository.contributorsTenths)}, activity ${formatPoints(repository.activityTenths)}.${preview?.repositoryIncomplete ? " Some repository data was unavailable." : ""}`,
    scope: `${breakdown.scope.effectiveLines} effective lines${breakdown.scope.effectiveLines === 300 ? " (cap reached)" : ""}.${preview?.scopeIncomplete ? " Some files could not be assessed." : ""}`,
    issue: breakdown.issue.tenths > 0 ? "GitHub attributed a completed issue to this PR."
      : preview?.issueEvidenceUnavailable
        ? (authenticated ? "GitHub issue closure evidence was unavailable." : "Sign in with GitHub to check issue closure evidence.")
        : "GitHub did not verify a completed issue closed by this PR.",
    tests: "No verified test report showing the same assertion fail before the fix and pass after it.",
    approval: "No verified record of the reviewer’s maintainer permissions at the time of approval.",
  };

  return (
    <section className={styles.scoreCard} aria-labelledby="pr-score-heading">
      <div className={styles.scoreHeader}>
        <h2 className={styles.scoreHeading} id="pr-score-heading">PR score preview</h2>
        <p className={styles.scoreTotal} data-conditional={licenseEstimate ? "true" : undefined}>
          <strong>{formatPoints(result.totalTenths)}</strong> / 10.0 {licenseEstimate ? "estimated" : "points"}
        </p>
      </div>
      <p className={styles.scoreNote}>
        {licenseEstimate ? (
          <>
            <strong>Ineligible for leaderboard points.</strong>{" "}
            GitHub did not identify an eligible repository license. This estimate assumes the repository meets the license rule.
          </>
        ) : "Estimate for the PR author using available GitHub evidence. Preview points are separate from leaderboard credit."}
      </p>
      <dl className={styles.scoreBreakdown}>
        {scoreFactors.map(({ key, label, maximum }) => (
          <div className={styles.scoreFactor} key={key}>
            <dt>{key === "merge" ? "Independent merge" : label}</dt>
            <dd>
              <span className={styles.factorPoints}>{formatPoints(breakdown[key].tenths)} / {formatPoints(maximum)}</span>
              <span className={styles.factorEvidence}>{descriptions[key]}</span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
