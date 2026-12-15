import Link from "next/link";
import { scoreReasons } from "@/lib/pr-score-messages";
import type { PrLeagueCredit, PrScorePreview } from "@/lib/pr-types";
import { formatPoints, scoreFactors, type ScoreFactorKey } from "@/lib/scoring-spec";
import styles from "./pr-thread.module.css";

function LeagueCreditNotice({ credit }: { credit?: PrLeagueCredit }) {
  if (!credit) return <p className={styles.scoreNote}>Refresh from GitHub to check league credit.</p>;

  switch (credit.status) {
    case "credited":
      return <p className={styles.scoreNote}><strong>Credited to the PR author.</strong>{" "}<Link href="/league" prefetch={false}>View League</Link></p>;
    case "not_author":
      return <p className={styles.scoreNote}>Only the GitHub account that opened this PR can earn its points.</p>;
    case "sign_in_required":
      return <p className={styles.scoreNote}>Sign in with GitHub and refresh to claim points for your PR.</p>;
    case "unavailable":
      return <p className={styles.scoreNote}>League credit is temporarily unavailable. Refresh from GitHub to try again.</p>;
    case "pending":
      return <p className={styles.scoreNote}><strong>League credit pending.</strong>{" "}{scoreReasons[credit.reason]}</p>;
    case "rejected":
      return <p className={styles.scoreNote}><strong>Ineligible for league points.</strong>{" "}{scoreReasons[credit.reason]}</p>;
  }
}

export function PrScorePreviewCard({ preview, authenticated, credit }: {
  preview?: PrScorePreview;
  authenticated: boolean;
  credit?: PrLeagueCredit;
}) {
  const credited = credit?.status === "credited";
  const score = credited ? credit.score : preview?.score;
  const licenseEstimate = score?.status === "rejected" && score.reason === "open_source_license_not_verified"
    ? preview?.licenseEstimate
    : undefined;
  const result = score?.status === "scored" ? score : licenseEstimate;
  if (!result) {
    return (
      <section className={styles.scoreCard} aria-labelledby="pr-score-heading">
        <h2 className={styles.scoreHeading} id="pr-score-heading">PR score preview</h2>
        {score && score.status !== "scored" && credit?.status !== "rejected" && credit?.status !== "pending" && (
          <p className={styles.scoreNote}>
            <strong>{score.status === "rejected" ? "Ineligible for points." : "Evidence incomplete."}</strong>{" "}
            {scoreReasons[score.reason]}
          </p>
        )}
        <LeagueCreditNotice credit={credit} />
      </section>
    );
  }

  const { breakdown } = result;
  const repository = breakdown.repository;
  const descriptions: Record<ScoreFactorKey, string> = {
    merge: credited ? "GitHub confirmed a merge by a different person." : "Merged by a different person. Assumes the author lacked repository control at merge.",
    repository: `Stars ${formatPoints(repository.starsTenths)}, contributors ${formatPoints(repository.contributorsTenths)}, activity ${formatPoints(repository.activityTenths)}.${!credited && preview?.repositoryIncomplete ? " Some repository data was unavailable." : ""}`,
    scope: `${breakdown.scope.effectiveLines} effective lines${breakdown.scope.effectiveLines === 300 ? " (cap reached)" : ""}.${!credited && preview?.scopeIncomplete ? " Some files could not be assessed." : ""}`,
    issue: breakdown.issue.tenths > 0 ? "GitHub attributed a completed issue to this PR."
      : !credited && preview?.issueEvidenceUnavailable
        ? (authenticated ? "GitHub issue closure evidence was unavailable." : "Sign in with GitHub to check issue closure evidence.")
        : "GitHub did not verify a completed issue closed by this PR.",
    tests: "No verified test report showing the same assertion fail before the fix and pass after it.",
    approval: "No verified record of the reviewer’s maintainer permissions at the time of approval.",
  };

  return (
    <section className={styles.scoreCard} aria-labelledby="pr-score-heading">
      <div className={styles.scoreHeader}>
        <h2 className={styles.scoreHeading} id="pr-score-heading">{credited ? "Credited PR score" : "PR score preview"}</h2>
        <p className={styles.scoreTotal} data-conditional={licenseEstimate ? "true" : undefined}>
          <strong>{formatPoints(result.totalTenths)}</strong> / 10.0 {licenseEstimate ? "estimated" : "points"}
        </p>
      </div>
      {licenseEstimate && (
        <p className={styles.scoreNote}>This estimate assumes the repository meets the license rule.</p>
      )}
      <LeagueCreditNotice credit={credit} />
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
