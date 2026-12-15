import type { UncreditedPrScore } from "./pr-types";

export const scoreReasons = {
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
} satisfies Record<UncreditedPrScore["reason"], string>;
