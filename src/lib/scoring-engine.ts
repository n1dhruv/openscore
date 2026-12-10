export const scoringVersion = "1";

type Account = { id: number; kind: "user" | "bot" | null };

type FileEvidence = {
  path: string;
  kind: "text" | "generated" | "vendored" | "lockfile" | "binary" | "submodule" | null;
  additions: number;
  deletions: number;
};

type IssueEvidence = {
  id: number;
  stateReason: "completed" | "not_planned" | "duplicate" | null;
  closedAt: number | null;
  closedByPrId: number | null;
};

type TestOutcome = "passed" | "assertion_failed" | "error";

type RegressionEvidence = {
  reportId: string;
  testPath: string;
  assertion: string;
  baseSha: string;
  headSha: string;
  baseOutcome: TestOutcome;
  headOutcome: TestOutcome;
};

type ReviewEvidence = {
  id: number;
  reviewer: Account;
  stateAtMerge: "approved" | "changes_requested" | "dismissed" | "commented" | "pending";
  submittedAt: number | null;
  commitSha: string | null;
  maintainerAtReview: boolean | null;
};

export type PrScoringEvidenceV1 = {
  contributorId: number;
  observedAt: number;
  pr: {
    id: number | null;
    state: "open" | "closed" | "merged" | null;
    authorId: number | null;
    merger: Account | null;
    mergedAt: number | null;
    baseSha: string | null;
    headSha: string | null;
    changedFiles: number | null;
  };
  repository: {
    ownerId: number | null;
    visibility: "public" | "private" | "internal" | null;
    controlledByContributor: boolean | null;
    license: { spdxId: string | null; osiApproved: boolean } | null;
    stars: number | null;
    contributors: number | null;
    defaultBranchCommitTimes: readonly number[] | null;
  };
  files: readonly FileEvidence[] | null;
  issues: readonly IssueEvidence[] | null;
  regressionTests: readonly RegressionEvidence[] | null;
  reviews: readonly ReviewEvidence[] | null;
};

type PendingReason =
  | "incomplete_pr"
  | "incomplete_repository_eligibility"
  | "incomplete_repository_metrics"
  | "incomplete_diff"
  | "incomplete_issue_evidence"
  | "incomplete_test_evidence"
  | "incomplete_review_evidence";

type RejectionReason =
  | "contributor_is_not_author"
  | "not_merged"
  | "self_merge"
  | "non_human_merger"
  | "non_public_repository"
  | "contributor_controls_repository"
  | "open_source_license_not_verified";

type ScoreBreakdown = {
  merge: { tenths: number };
  repository: { tenths: number; starsTenths: number; contributorsTenths: number; activityTenths: number; activeWeeks: number };
  scope: { tenths: number; effectiveLines: number };
  issue: { tenths: 15; issueId: number } | { tenths: 0; reason: "no_attributed_issue_closure" };
  tests: { tenths: 10; reportId: string } | { tenths: 0; reason: "no_verified_regression_test" };
  approval: { tenths: 10; reviewId: number } | { tenths: 0; reason: "no_eligible_approval" };
};

export type PrScoreV1 =
  | { version: typeof scoringVersion; prId: number | null; status: "pending"; totalTenths: 0; reason: PendingReason }
  | { version: typeof scoringVersion; prId: number | null; status: "rejected"; totalTenths: 0; reason: RejectionReason }
  | { version: typeof scoringVersion; prId: number; status: "scored"; totalTenths: number; breakdown: ScoreBreakdown };

export type PrScoreEstimateV1 = { totalTenths: number; breakdown: ScoreBreakdown };

const day = 24 * 60 * 60 * 1000;
const week = 7 * day;
const scopeThresholds = [1, 5, 10, 20, 35, 55, 80, 120, 180, 300];
const scopeCap = scopeThresholds[scopeThresholds.length - 1];

function isCount(value: number | null): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

function isId(value: number | null): value is number {
  return isCount(value) && value > 0;
}

function isSha(value: string | null): value is string {
  return typeof value === "string" && /^[0-9a-f]{40}$/.test(value);
}

function thresholdPoints(count: number, thresholds: readonly number[]) {
  return thresholds.filter((threshold) => count >= threshold).length;
}

function activeWeeks(commitTimes: readonly number[], mergedAt: number) {
  const weeks = new Set<number>();
  for (const timestamp of commitTimes) {
    if (!isCount(timestamp)) return null;
    const age = mergedAt - timestamp;
    if (age > 0 && age <= 90 * day) weeks.add(Math.floor((age - 1) / week));
  }
  return weeks.size;
}

function assessDiff(files: readonly FileEvidence[], changedFiles: number) {
  if (files.length !== changedFiles) return null;
  const byPath = new Map<string, FileEvidence>();
  let effectiveLines = 0;
  for (const file of files) {
    if (!file.path.trim() || byPath.has(file.path) || !file.kind ||
        !isCount(file.additions) || !isCount(file.deletions)) return null;
    byPath.set(file.path, file);
    if (file.kind === "text") {
      effectiveLines = Math.min(scopeCap, effectiveLines + Math.max(file.additions, file.deletions));
    }
  }
  return { byPath, effectiveLines };
}

function assessApprovals(reviews: readonly ReviewEvidence[], authorId: number, headSha: string, mergedAt: number) {
  const reviewIds = new Set<number>();
  const latest = new Map<number, ReviewEvidence & { submittedAt: number }>();
  for (const review of reviews) {
    if (review.stateAtMerge === "commented" || review.stateAtMerge === "pending") continue;
    if (!isId(review.id) || reviewIds.has(review.id) || !isCount(review.submittedAt)) return null;
    reviewIds.add(review.id);
    if (review.submittedAt >= mergedAt || review.reviewer.kind !== "user" ||
        !isId(review.reviewer.id) || review.reviewer.id === authorId) continue;
    const previous = latest.get(review.reviewer.id);
    if (!previous || review.submittedAt > previous.submittedAt ||
        (review.submittedAt === previous.submittedAt && review.id > previous.id)) {
      latest.set(review.reviewer.id, { ...review, submittedAt: review.submittedAt });
    }
  }

  let reviewId: number | undefined;
  for (const review of latest.values()) {
    if (review.stateAtMerge === "approved" && review.maintainerAtReview === true && review.commitSha === headSha &&
        (reviewId === undefined || review.id < reviewId)) reviewId = review.id;
  }
  return { reviewId };
}

export function scorePullRequest(input: PrScoringEvidenceV1): PrScoreV1 {
  return evaluatePullRequest(input, true);
}

export function previewPullRequest(input: PrScoringEvidenceV1): {
  score: PrScoreV1;
  licenseEstimate?: PrScoreEstimateV1;
} {
  const score = scorePullRequest(input);
  if (score.status !== "rejected" || score.reason !== "open_source_license_not_verified") return { score };

  const conditional = evaluatePullRequest(input, false);
  if (conditional.status !== "scored") return { score };
  return { score, licenseEstimate: { totalTenths: conditional.totalTenths, breakdown: conditional.breakdown } };
}

function evaluatePullRequest(input: PrScoringEvidenceV1, requireLicense: boolean): PrScoreV1 {
  const { pr, repository, contributorId, observedAt } = input;
  const prId = isId(pr.id) ? pr.id : null;
  const common = { version: scoringVersion, prId } as const;
  const reject = (reason: RejectionReason): PrScoreV1 => ({ ...common, status: "rejected", totalTenths: 0, reason });
  const pending = (reason: PendingReason): PrScoreV1 => ({ ...common, status: "pending", totalTenths: 0, reason });

  if (isId(contributorId) && isId(pr.authorId) && contributorId !== pr.authorId) return reject("contributor_is_not_author");
  if (pr.state === "open" || pr.state === "closed") return reject("not_merged");
  if (pr.merger && isId(pr.authorId) && pr.merger.id === pr.authorId) return reject("self_merge");
  if (pr.merger?.kind === "bot") return reject("non_human_merger");
  if (repository.visibility === "private" || repository.visibility === "internal") return reject("non_public_repository");
  if ((isId(contributorId) && repository.ownerId === contributorId) || repository.controlledByContributor === true) {
    return reject("contributor_controls_repository");
  }
  if (requireLicense && repository.license?.osiApproved === false) return reject("open_source_license_not_verified");

  if (prId === null || !isId(contributorId) || !isId(pr.authorId) || pr.state !== "merged" ||
      pr.merger?.kind !== "user" || !isId(pr.merger.id) || !isSha(pr.headSha) ||
      !isCount(pr.mergedAt) || !isCount(observedAt) || pr.mergedAt > observedAt) return pending("incomplete_pr");
  if (repository.visibility !== "public" || !isId(repository.ownerId) || repository.controlledByContributor !== false ||
      (requireLicense && (repository.license?.osiApproved !== true || !repository.license.spdxId?.trim()))) {
    return pending("incomplete_repository_eligibility");
  }

  if (!isCount(repository.stars) || !isCount(repository.contributors) || !repository.defaultBranchCommitTimes) {
    return pending("incomplete_repository_metrics");
  }
  const weeks = activeWeeks(repository.defaultBranchCommitTimes, pr.mergedAt);
  if (weeks === null) return pending("incomplete_repository_metrics");
  const starsTenths = thresholdPoints(repository.stars, [5, 25, 100, 500, 2500]);
  const contributorsTenths = thresholdPoints(repository.contributors, [2, 5, 15, 50, 150]);
  const activityTenths = thresholdPoints(weeks, [1, 2, 4, 8, 12]);

  const diff = input.files && isCount(pr.changedFiles) && assessDiff(input.files, pr.changedFiles);
  if (!diff) return pending("incomplete_diff");
  if (!input.issues) return pending("incomplete_issue_evidence");
  if (!input.regressionTests) return pending("incomplete_test_evidence");
  if (!input.reviews) return pending("incomplete_review_evidence");
  const approval = assessApprovals(input.reviews, pr.authorId, pr.headSha, pr.mergedAt);
  if (!approval) return pending("incomplete_review_evidence");

  let issueId: number | undefined;
  for (const issue of input.issues) {
    if (isId(issue.id) && issue.stateReason === "completed" && issue.closedByPrId === prId &&
        isCount(issue.closedAt) && issue.closedAt >= pr.mergedAt && issue.closedAt <= observedAt &&
        (issueId === undefined || issue.id < issueId)) issueId = issue.id;
  }

  let reportId: string | undefined;
  for (const proof of input.regressionTests) {
    const file = diff.byPath.get(proof.testPath);
    if (file?.kind === "text" && file.additions > 0 && proof.reportId.trim() && proof.assertion.trim() &&
        isSha(pr.baseSha) && pr.baseSha !== pr.headSha && proof.baseSha === pr.baseSha && proof.headSha === pr.headSha &&
        proof.baseOutcome === "assertion_failed" && proof.headOutcome === "passed" &&
        (reportId === undefined || proof.reportId < reportId)) reportId = proof.reportId;
  }

  const breakdown: ScoreBreakdown = {
    merge: { tenths: 40 },
    repository: { tenths: starsTenths + contributorsTenths + activityTenths, starsTenths, contributorsTenths, activityTenths, activeWeeks: weeks },
    scope: { tenths: thresholdPoints(diff.effectiveLines, scopeThresholds), effectiveLines: diff.effectiveLines },
    issue: issueId === undefined ? { tenths: 0, reason: "no_attributed_issue_closure" } : { tenths: 15, issueId },
    tests: reportId === undefined ? { tenths: 0, reason: "no_verified_regression_test" } : { tenths: 10, reportId },
    approval: approval.reviewId === undefined ? { tenths: 0, reason: "no_eligible_approval" } : { tenths: 10, reviewId: approval.reviewId },
  };
  const totalTenths = Object.values(breakdown).reduce((total, component) => total + component.tenths, 0);
  return { version: scoringVersion, prId, status: "scored", totalTenths, breakdown };
}
