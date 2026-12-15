import type { PrScoreEstimateV1, PrScoreV1 } from "./scoring-engine";

export type UncreditedPrScore = Exclude<PrScoreV1, { status: "scored" }>;

export type PrLeagueCredit =
  | { status: "sign_in_required" | "not_author" | "unavailable" }
  | { status: "credited"; score: Extract<PrScoreV1, { status: "scored" }> }
  | { status: "pending" | "rejected"; reason: UncreditedPrScore["reason"] };

export type PrScorePreview = {
  score: PrScoreV1;
  licenseEstimate?: PrScoreEstimateV1;
  repositoryIncomplete: boolean;
  scopeIncomplete: boolean;
  issueEvidenceUnavailable: boolean;
};

export type PrActor = {
  id: number | null;
  login: string;
  avatarUrl: string | null;
  url: string;
  association: string | null;
};

export type PrLabel = {
  name: string;
  color: string;
  description: string | null;
};

export type PrReactionSummary = {
  totalCount: number;
  plusOne: number;
  minusOne: number;
  laugh: number;
  hooray: number;
  confused: number;
  heart: number;
  rocket: number;
  eyes: number;
};

export type PrCommentItem = {
  id: string;
  url: string;
  author: PrActor;
  body: string;
  createdAt: string;
  updatedAt: string;
  reactions: PrReactionSummary | null;
};

export type PrReviewInlineComment = {
  id: string;
  reviewId: string | null;
  path: string;
  diffHunk: string;
  line: number | null;
  body: string;
  author: PrActor;
  createdAt: string;
  url: string;
};

export type PrReviewItem = {
  id: string;
  url: string;
  state: string;
  body: string;
  submittedAt: string;
  author: PrActor;
  inlineComments: PrReviewInlineComment[];
};

export type PrCommitItem = {
  sha: string;
  shortSha: string;
  messageHeadline: string;
  messageBody: string;
  url: string;
  authoredAt: string;
  author: PrActor;
};

export type PrFileItem = {
  filename: string;
  previousFilename: string | null;
  status: string;
  additions: number;
  deletions: number;
  changes: number;
  patch: string | null;
};

export type PrCheckRunItem = {
  id: string;
  name: string;
  status: string;
  conclusion: string | null;
  url: string | null;
  appName: string | null;
  startedAt: string | null;
  completedAt: string | null;
};

export type PrLinkedIssue = {
  owner: string;
  repo: string;
  number: number;
  title: string;
  url: string;
  state: string;
  stateReason: string | null;
  body: string;
  createdAt: string;
  closedAt: string | null;
  author: PrActor;
  labels: PrLabel[];
  commentsCount: number;
  comments: PrCommentItem[];
  source: "closing_reference" | "timeline" | "pr_text";
};

export type PrTimelineEvent =
  | {
      kind: "comment";
      id: string;
      createdAt: string;
      comment: PrCommentItem;
    }
  | {
      kind: "review";
      id: string;
      createdAt: string;
      review: PrReviewItem;
    }
  | {
      kind: "commit";
      id: string;
      createdAt: string;
      commit: PrCommitItem;
    }
  | {
      kind: "event";
      id: string;
      createdAt: string;
      event: string;
      actor: PrActor | null;
      label: PrLabel | null;
      targetName: string | null;
      targetUrl: string | null;
      commitSha: string | null;
    };

export type PrRepositoryContext = {
  owner: string;
  repo: string;
  nameWithOwner: string;
  description: string | null;
  url: string;
  isPrivate: boolean;
  isFork: boolean;
  isArchived: boolean;
  defaultBranch: string;
  stargazersCount: number;
  forksCount: number;
  subscribersCount: number;
  openIssuesCount: number;
  contributorsCount: number | null;
  primaryLanguage: string | null;
  languages: { name: string; bytes: number; percent: number }[];
  topics: string[];
  licenseName: string | null;
  ownerId: number | null;
  createdAt: string;
  updatedAt: string;
  pushedAt: string | null;
};

export type FetchedPrPayload = {
  fetchedAt: string;
  authenticatedFetch: boolean;
  scorePreview?: PrScorePreview;
  leagueCredit?: PrLeagueCredit;
  canonicalUrl: string;
  pr: {
    id: number;
    number: number;
    title: string;
    body: string;
    url: string;
    state: "OPEN" | "CLOSED" | "MERGED";
    isDraft: boolean;
    merged: boolean;
    createdAt: string;
    updatedAt: string;
    closedAt: string | null;
    mergedAt: string | null;
    mergeCommitSha: string | null;
    headSha: string | null;
    baseRef: string;
    headRef: string;
    headRepoFullName: string | null;
    author: PrActor;
    mergedBy: PrActor | null;
    labels: PrLabel[];
    assignees: PrActor[];
    requestedReviewers: PrActor[];
    milestone: { title: string; state: string; url: string } | null;
    commitsCount: number;
    changedFilesCount: number;
    additions: number;
    deletions: number;
    mergeableState: string | null;
    reactions: PrReactionSummary | null;
  };
  repository: PrRepositoryContext;
  linkedIssues: PrLinkedIssue[];
  commits: PrCommitItem[];
  files: PrFileItem[];
  filesTruncated: boolean;
  comments: PrCommentItem[];
  reviews: PrReviewItem[];
  checkRuns: PrCheckRunItem[];
  timeline: PrTimelineEvent[];
  warnings?: string[];
};
