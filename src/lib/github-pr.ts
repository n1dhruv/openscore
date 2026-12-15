import "server-only";
import { collectGitHubPrScore } from "./github-pr-score";
import { extractReferencedIssues, normalizeActor } from "./pr-references";
import type { PrScoringEvidenceV1 } from "./scoring-engine";
import type {
  FetchedPrPayload,
  PrActor,
  PrCheckRunItem,
  PrCommentItem,
  PrCommitItem,
  PrFileItem,
  PrLabel,
  PrLinkedIssue,
  PrReactionSummary,
  PrReviewInlineComment,
  PrReviewItem,
  PrTimelineEvent,
} from "./pr-types";
import type { ParsedGitHubPr } from "./pr-url";

const API_BASE = "https://api.github.com";

export class GitHubPrFetchError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

function apiHeaders(token: string | null, extra: Record<string, string> = {}) {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "OpenScore-Workspace",
    "X-GitHub-Api-Version": "2022-11-28",
    ...extra,
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function githubFetchRaw(pathOrUrl: string, token: string | null, init: RequestInit = {}, hops = 0): Promise<Response> {
  const target = new URL(pathOrUrl, API_BASE);
  if (target.origin !== API_BASE) {
    throw new GitHubPrFetchError(400, "Refused non-GitHub API request.");
  }

  const response = await fetch(target.href, {
    ...init,
    cache: "no-store",
    redirect: "manual",
    signal: init.signal ?? AbortSignal.timeout(10_000),
    headers: {
      ...apiHeaders(token),
      ...(init.headers as Record<string, string> | undefined),
    },
  });

  if ([301, 302, 307, 308].includes(response.status) && hops < 2) {
    const location = response.headers.get("location");
    if (location) {
      const redirected = new URL(location, API_BASE);
      if (redirected.origin === API_BASE) {
        return githubFetchRaw(redirected.href, token, init, hops + 1);
      }
    }
  }

  return response;
}

async function githubRestResponse(path: string, token: string | null, signal?: AbortSignal): Promise<Response> {
  const response = await githubFetchRaw(path, token, { signal });
  if (!response.ok) {
    if (response.status === 404) {
      throw new GitHubPrFetchError(404, "Pull request not found or belongs to a private repository.");
    }
    if (response.status === 401) {
      throw new GitHubPrFetchError(401, "Your GitHub session expired. Sign in again to continue.");
    }
    if ((response.status === 403 || response.status === 429) && response.headers.get("x-ratelimit-remaining") === "0") {
      throw new GitHubPrFetchError(
        429,
        token
          ? "GitHub API rate limit reached for this session. Try again shortly."
          : "GitHub public API rate limit reached. Sign in with GitHub for higher rate limits.",
      );
    }
    throw new GitHubPrFetchError(response.status, `GitHub returned HTTP ${response.status}.`);
  }
  return response;
}

async function githubRestJson<T>(path: string, token: string | null): Promise<T> {
  const response = await githubRestResponse(path, token);
  return response.json() as Promise<T>;
}

async function githubRestList<T>(
  path: string,
  token: string | null,
  warnings: string[],
  label: string,
  { maxPages = 3, signal }: { maxPages?: number; signal?: AbortSignal } = {},
): Promise<T[]> {
  const items: T[] = [];
  let next: string | undefined = path;
  for (let page = 0; next && page < maxPages; page++) {
    try {
      const response = await githubRestResponse(next, token, signal);
      const data = await response.json() as T[];
      if (!Array.isArray(data)) throw new Error("Expected a list from GitHub.");
      items.push(...data);
      next = response.headers.get("link")?.match(/<([^>]+)>;\s*rel="next"/)?.[1];
    } catch {
      warnings.push(`${label} could not be fully loaded from GitHub.`);
      return items;
    }
  }
  if (next) warnings.push(`${label} is limited to the first ${items.length} GitHub results.`);
  return items;
}

async function fetchContributorsCount(owner: string, repo: string, token: string | null): Promise<number | null> {
  try {
    const response = await githubFetchRaw(
      `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contributors?per_page=1`,
      token,
    );
    if (!response.ok) return null;
    if (response.status === 204) return 0;
    const link = response.headers.get("link");
    if (link) {
      const match = /[?&]page=(\d+)>;\s*rel="last"/.exec(link);
      if (match) {
        const count = Number(match[1]);
        if (Number.isSafeInteger(count) && count >= 0) return count;
      }
      if (link.includes('rel="next"')) return null;
    }
    const items = (await response.json()) as unknown[];
    return Array.isArray(items) ? items.length : null;
  } catch {
    return null;
  }
}

type ClosingIssueReference = {
  owner: string;
  repo: string;
  number: number;
  evidence: NonNullable<PrScoringEvidenceV1["issues"]>[number] | null;
};

async function fetchClosingIssueRefsGraphQL(
  owner: string,
  repo: string,
  number: number,
  token: string,
): Promise<ClosingIssueReference[] | null> {
  try {
    const response = await githubFetchRaw("/graphql", token, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: `query ClosingIssues($owner: String!, $repo: String!, $number: Int!) {
          repository(owner: $owner, name: $repo) {
            pullRequest(number: $number) {
              closingIssuesReferences(first: 10) {
                nodes {
                  number
                  fullDatabaseId
                  closed
                  stateReason
                  timelineItems(last: 1, itemTypes: [CLOSED_EVENT, REOPENED_EVENT]) {
                    nodes {
                      ... on ClosedEvent {
                        createdAt
                        closer { ... on PullRequest { fullDatabaseId } }
                      }
                    }
                  }
                  repository { name owner { login } }
                }
              }
            }
          }
        }`,
        variables: { owner, repo, number },
      }),
    });
    if (!response.ok) return null;
    const payload = (await response.json()) as {
      errors?: unknown[];
      data?: {
        repository?: {
          pullRequest?: {
            closingIssuesReferences?: {
              nodes?: ({
                number: number;
                fullDatabaseId: number | string | null;
                closed: boolean;
                stateReason: string | null;
                timelineItems: { nodes: ({ createdAt?: string; closer?: { fullDatabaseId?: number | string } | null } | null)[] };
                repository: { name: string; owner: { login: string } };
              } | null)[];
            };
          };
        };
      };
    };
    const nodes = payload.data?.repository?.pullRequest?.closingIssuesReferences?.nodes;
    if (payload.errors?.length || !Array.isArray(nodes)) return null;
    return nodes.flatMap((issue) => {
      if (!issue?.number || !issue.repository?.name || !issue.repository.owner?.login) return [];
      const closure = issue.timelineItems?.nodes?.[0];
      return [{
        owner: issue.repository.owner.login,
        repo: issue.repository.name,
        number: issue.number,
        evidence: issue.closed && issue.stateReason === "COMPLETED" && closure?.createdAt && closure.closer?.fullDatabaseId
          ? {
              id: Number(issue.fullDatabaseId),
              stateReason: "completed" as const,
              closedAt: Date.parse(closure.createdAt),
              closedByPrId: Number(closure.closer.fullDatabaseId),
            }
          : null,
      }];
    });
  } catch {
    return null;
  }
}

async function fetchDefaultBranchActivity(
  repoBase: string,
  defaultBranch: string,
  mergedAt: number,
  token: string | null,
  verifyForCredit: boolean,
) {
  const params = new URLSearchParams({
    sha: defaultBranch,
    since: new Date(mergedAt - 90 * 86_400_000).toISOString(),
    until: new Date(mergedAt).toISOString(),
    per_page: "100",
  });
  const warnings: string[] = [];
  const commits = await githubRestList<{ commit?: { committer?: { date?: string } } }>(
    `${repoBase}/commits?${params}`, token, warnings, "Default branch activity",
    verifyForCredit ? { maxPages: Infinity, signal: AbortSignal.timeout(10_000) } : undefined,
  );
  const timestamps = commits.map((item) => Date.parse(item.commit?.committer?.date ?? ""));
  const validTimes = timestamps.filter(Number.isFinite);
  return { timestamps: validTimes, complete: warnings.length === 0 && validTimes.length === timestamps.length };
}

async function fetchCheckRuns(owner: string, repo: string, sha: string | null, token: string | null, warnings: string[]): Promise<PrCheckRunItem[]> {
  if (!sha || !/^[0-9a-f]{40}$/i.test(sha)) return [];
  try {
    const data = await githubRestJson<{
      total_count: number;
      check_runs: {
        id: number;
        name: string;
        status: string;
        conclusion: string | null;
        html_url: string | null;
        started_at: string | null;
        completed_at: string | null;
        app?: { name?: string | null } | null;
      }[];
    }>(`/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/commits/${sha}/check-runs?per_page=100`, token);

    // shortcut: display the first page of check runs until checks can load more on demand.
    if (data.total_count > data.check_runs.length) {
      warnings.push(`Check runs are limited to the first ${data.check_runs.length} GitHub results.`);
    }
    return data.check_runs.map((run) => ({
      id: String(run.id),
      name: run.name,
      status: run.status,
      conclusion: run.conclusion,
      url: run.html_url,
      appName: run.app?.name ?? null,
      startedAt: run.started_at,
      completedAt: run.completed_at,
    }));
  } catch {
    warnings.push("Check runs could not be loaded from GitHub.");
    return [];
  }
}

function normalizeReactions(raw: Record<string, unknown> | null | undefined): PrReactionSummary | null {
  if (!raw || typeof raw.total_count !== "number") return null;
  return {
    totalCount: raw.total_count,
    plusOne: Number(raw["+1"] ?? 0),
    minusOne: Number(raw["-1"] ?? 0),
    laugh: Number(raw.laugh ?? 0),
    hooray: Number(raw.hooray ?? 0),
    confused: Number(raw.confused ?? 0),
    heart: Number(raw.heart ?? 0),
    rocket: Number(raw.rocket ?? 0),
    eyes: Number(raw.eyes ?? 0),
  };
}

function normalizeLabel(raw: { name?: string; color?: string; description?: string | null }): PrLabel {
  return {
    name: raw.name ?? "label",
    color: /^[0-9A-Fa-f]{6}$/.test(raw.color ?? "") ? raw.color! : "39d353",
    description: raw.description ?? null,
  };
}

type RawActor = {
  id?: number | null;
  type?: string;
  login?: string | null;
  avatar_url?: string | null;
  html_url?: string | null;
};

type RawIssueComment = {
  id: number;
  html_url: string;
  user: RawActor | null;
  author_association?: string | null;
  body?: string | null;
  created_at: string;
  updated_at: string;
  reactions?: Record<string, unknown>;
};

function normalizeComment(raw: RawIssueComment): PrCommentItem {
  return {
    id: String(raw.id),
    url: raw.html_url,
    author: normalizeActor(raw.user, raw.author_association ?? null),
    body: raw.body ?? "",
    createdAt: raw.created_at,
    updatedAt: raw.updated_at,
    reactions: normalizeReactions(raw.reactions),
  };
}

async function fetchLinkedIssue(
  ref: { owner: string; repo: string; number: number; source: PrLinkedIssue["source"] },
  token: string | null,
  warnings: string[],
): Promise<PrLinkedIssue | null> {
  try {
    const base = `/repos/${encodeURIComponent(ref.owner)}/${encodeURIComponent(ref.repo)}/issues/${ref.number}`;
    const [issueRaw, commentsRaw] = await Promise.all([
      githubRestJson<{
        number: number;
        title: string;
        html_url: string;
        state: string;
        state_reason?: string | null;
        body?: string | null;
        created_at: string;
        closed_at?: string | null;
        user: RawActor | null;
        author_association?: string | null;
        labels?: { name?: string; color?: string; description?: string | null }[];
        comments?: number;
        pull_request?: unknown;
      }>(base, token),
      githubRestList<RawIssueComment>(
        `${base}/comments?per_page=100`, token, warnings, `Comments for ${ref.owner}/${ref.repo} #${ref.number}`,
      ),
    ]);

    if (issueRaw.pull_request) return null;

    return {
      owner: ref.owner,
      repo: ref.repo,
      number: issueRaw.number,
      title: issueRaw.title,
      url: issueRaw.html_url,
      state: issueRaw.state.toUpperCase(),
      stateReason: issueRaw.state_reason ?? null,
      body: issueRaw.body ?? "",
      createdAt: issueRaw.created_at,
      closedAt: issueRaw.closed_at ?? null,
      author: normalizeActor(issueRaw.user, issueRaw.author_association ?? null),
      labels: (issueRaw.labels ?? []).map(normalizeLabel),
      commentsCount: issueRaw.comments ?? commentsRaw.length,
      comments: commentsRaw.map(normalizeComment),
      source: ref.source,
    };
  } catch {
    warnings.push(`Issue ${ref.owner}/${ref.repo} #${ref.number} could not be loaded from GitHub.`);
    return null;
  }
}

export async function inspectGitHubPr(
  parsed: ParsedGitHubPr,
  token: string | null,
  viewerId?: number,
): Promise<{ payload: FetchedPrPayload; evidence: PrScoringEvidenceV1 | null }> {
  const { owner, repo, number } = parsed;
  const repoBase = `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;
  const prBase = `${repoBase}/pulls/${number}`;
  const issueBase = `${repoBase}/issues/${number}`;
  const warnings: string[] = [];

  const [
    prResult,
    repoResult,
    languagesResult,
    contributorsResult,
    commentsResult,
    reviewsResult,
    reviewCommentsResult,
    commitsResult,
    filesResult,
    timelineResult,
  ] = await Promise.allSettled([
    githubRestJson<{
      id: number;
      number: number;
      title: string;
      body: string | null;
      html_url: string;
      state: string;
      draft?: boolean;
      merged?: boolean;
      created_at: string;
      updated_at: string;
      closed_at: string | null;
      merged_at: string | null;
      merge_commit_sha: string | null;
      base: { ref: string };
      head: { ref: string; sha?: string; repo?: { full_name?: string } | null };
      user: RawActor | null;
      author_association?: string | null;
      merged_by: RawActor | null;
      labels?: { name?: string; color?: string; description?: string | null }[];
      assignees?: RawActor[];
      requested_reviewers?: RawActor[];
      milestone?: { title: string; state: string; html_url: string } | null;
      commits: number;
      changed_files: number;
      additions: number;
      deletions: number;
      mergeable_state?: string | null;
      reactions?: Record<string, unknown>;
    }>(prBase, token),
    githubRestJson<{
      full_name: string;
      name: string;
      description: string | null;
      html_url: string;
      private: boolean;
      visibility?: string;
      fork: boolean;
      archived: boolean;
      default_branch: string;
      stargazers_count: number;
      forks_count: number;
      subscribers_count?: number;
      open_issues_count: number;
      language: string | null;
      topics?: string[];
      license?: { name?: string; spdx_id?: string | null } | null;
      permissions?: { admin?: boolean };
      owner: { id?: number; login?: string };
      created_at: string;
      updated_at: string;
      pushed_at: string | null;
    }>(repoBase, token),
    githubRestJson<Record<string, number>>(`${repoBase}/languages`, token),
    fetchContributorsCount(owner, repo, token),
    githubRestList<RawIssueComment>(`${issueBase}/comments?per_page=100`, token, warnings, "PR comments"),
    githubRestList<
      {
        id: number;
        html_url: string;
        state: string;
        body: string | null;
        submitted_at: string | null;
        user: RawActor | null;
        author_association?: string | null;
      }
    >(`${prBase}/reviews?per_page=100`, token, warnings, "PR reviews"),
    githubRestList<
      {
        id: number;
        pull_request_review_id: number | null;
        path: string;
        diff_hunk?: string;
        line?: number | null;
        original_line?: number | null;
        body?: string;
        user: RawActor | null;
        author_association?: string | null;
        created_at: string;
        html_url: string;
      }
    >(`${prBase}/comments?per_page=100`, token, warnings, "Inline review comments"),
    githubRestList<
      {
        sha: string;
        html_url: string;
        commit: {
          message: string;
          author?: { name?: string; date?: string } | null;
        };
        author: RawActor | null;
      }
    >(`${prBase}/commits?per_page=100`, token, warnings, "PR commits"),
    githubRestList<
      {
        filename: string;
        previous_filename?: string;
        status: string;
        additions: number;
        deletions: number;
        changes: number;
        patch?: string;
      }
    >(`${prBase}/files?per_page=100`, token, warnings, "Changed files"),
    githubRestList<
      {
        id?: number;
        event?: string;
        created_at?: string;
        submitted_at?: string;
        actor?: RawActor | null;
        label?: { name?: string; color?: string; description?: string | null };
        commit_id?: string | null;
        source?: {
          issue?: {
            number?: number;
            html_url?: string;
            pull_request?: unknown;
            repository?: { full_name?: string; owner?: { login?: string }; name?: string };
          };
        };
        requested_reviewer?: RawActor | null;
      }
    >(`${issueBase}/timeline?per_page=100`, token, warnings, "Timeline events"),
  ]);

  if (prResult.status === "rejected") throw prResult.reason;
  if (repoResult.status === "rejected") throw repoResult.reason;

  const rawPr = prResult.value;
  const rawRepo = repoResult.value;
  const canonicalOwner = rawRepo.owner?.login || owner;
  const canonicalRepo = rawRepo.name || repo;
  const closingIssuesPromise = token
    ? fetchClosingIssueRefsGraphQL(canonicalOwner, canonicalRepo, rawPr.number, token)
    : Promise.resolve(null);
  const headSha = rawPr.head?.sha ?? null;
  if (languagesResult.status === "rejected") warnings.push("Repository languages could not be loaded from GitHub.");

  const languagesMap = languagesResult.status === "fulfilled" ? languagesResult.value : {};
  const totalBytes = Object.values(languagesMap).reduce((sum, n) => sum + (Number.isFinite(n) ? n : 0), 0);
  const languages = Object.entries(languagesMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([name, bytes]) => ({
      name,
      bytes,
      percent: totalBytes > 0 ? Math.round((bytes / totalBytes) * 1000) / 10 : 0,
    }));

  const repository: FetchedPrPayload["repository"] = {
    owner: canonicalOwner,
    repo: canonicalRepo,
    nameWithOwner: rawRepo.full_name,
    description: rawRepo.description,
    url: rawRepo.html_url,
    isPrivate: rawRepo.private,
    isFork: rawRepo.fork,
    isArchived: rawRepo.archived,
    defaultBranch: rawRepo.default_branch,
    stargazersCount: rawRepo.stargazers_count,
    forksCount: rawRepo.forks_count,
    subscribersCount: rawRepo.subscribers_count ?? 0,
    openIssuesCount: rawRepo.open_issues_count,
    contributorsCount: contributorsResult.status === "fulfilled" ? contributorsResult.value : null,
    primaryLanguage: rawRepo.language,
    languages,
    topics: rawRepo.topics ?? [],
    licenseName: rawRepo.license?.name ?? null,
    ownerId: typeof rawRepo.owner?.id === "number" ? rawRepo.owner.id : null,
    createdAt: rawRepo.created_at,
    updatedAt: rawRepo.updated_at,
    pushedAt: rawRepo.pushed_at,
  };

  const prState: FetchedPrPayload["pr"]["state"] = rawPr.merged
    ? "MERGED"
    : rawPr.state.toUpperCase() === "CLOSED"
      ? "CLOSED"
      : "OPEN";

  const pr: FetchedPrPayload["pr"] = {
    id: rawPr.id,
    number: rawPr.number,
    title: rawPr.title,
    body: rawPr.body ?? "",
    url: rawPr.html_url,
    state: prState,
    isDraft: Boolean(rawPr.draft),
    merged: Boolean(rawPr.merged),
    createdAt: rawPr.created_at,
    updatedAt: rawPr.updated_at,
    closedAt: rawPr.closed_at,
    mergedAt: rawPr.merged_at,
    mergeCommitSha: rawPr.merge_commit_sha,
    headSha,
    baseRef: rawPr.base.ref,
    headRef: rawPr.head.ref,
    headRepoFullName: rawPr.head.repo?.full_name ?? null,
    author: normalizeActor(rawPr.user, rawPr.author_association ?? null),
    mergedBy: rawPr.merged_by ? normalizeActor(rawPr.merged_by, null) : null,
    labels: (rawPr.labels ?? []).map(normalizeLabel),
    assignees: (rawPr.assignees ?? []).map((a) => normalizeActor(a)),
    requestedReviewers: (rawPr.requested_reviewers ?? []).map((a) => normalizeActor(a)),
    milestone: rawPr.milestone
      ? { title: rawPr.milestone.title, state: rawPr.milestone.state, url: rawPr.milestone.html_url }
      : null,
    commitsCount: rawPr.commits,
    changedFilesCount: rawPr.changed_files,
    additions: rawPr.additions,
    deletions: rawPr.deletions,
    mergeableState: rawPr.mergeable_state ?? null,
    reactions: normalizeReactions(rawPr.reactions),
  };

  const commits: PrCommitItem[] = (commitsResult.status === "fulfilled" ? commitsResult.value : []).map((c) => {
    const lines = c.commit.message.split("\n");
    const headline = lines[0] ?? "";
    const body = lines.slice(1).join("\n").trim();
    const author: PrActor = c.author
      ? normalizeActor(c.author)
      : {
          id: null,
          login: c.commit.author?.name || "contributor",
          avatarUrl: null,
          url: rawPr.html_url,
          association: null,
        };
    return {
      sha: c.sha,
      shortSha: c.sha.slice(0, 7),
      messageHeadline: headline,
      messageBody: body,
      url: c.html_url,
      authoredAt: c.commit.author?.date || rawPr.created_at,
      author,
    };
  });

  const rawFiles = filesResult.status === "fulfilled" ? filesResult.value : [];
  const files: PrFileItem[] = rawFiles.map((f) => {
    const patch =
      typeof f.patch === "string"
        ? f.patch.length > 6000
          ? `${f.patch.slice(0, 6000)}\n... (patch truncated)`
          : f.patch
        : null;
    return {
      filename: f.filename,
      previousFilename: f.previous_filename ?? null,
      status: f.status,
      additions: f.additions,
      deletions: f.deletions,
      changes: f.changes,
      patch,
    };
  });
  const filesTruncated = rawPr.changed_files > files.length;

  const comments: PrCommentItem[] = (commentsResult.status === "fulfilled" ? commentsResult.value : []).map(
    normalizeComment,
  );

  const inlineComments: PrReviewInlineComment[] = (
    reviewCommentsResult.status === "fulfilled" ? reviewCommentsResult.value : []
  ).map((rc) => ({
    id: String(rc.id),
    reviewId: rc.pull_request_review_id ? String(rc.pull_request_review_id) : null,
    path: rc.path,
    diffHunk: rc.diff_hunk ?? "",
    line: rc.line ?? rc.original_line ?? null,
    body: rc.body ?? "",
    author: normalizeActor(rc.user, rc.author_association ?? null),
    createdAt: rc.created_at,
    url: rc.html_url,
  }));

  const inlineByReview = new Map<string, PrReviewInlineComment[]>();
  const orphanInline: PrReviewInlineComment[] = [];
  for (const ic of inlineComments) {
    if (ic.reviewId) {
      const list = inlineByReview.get(ic.reviewId) ?? [];
      list.push(ic);
      inlineByReview.set(ic.reviewId, list);
    } else {
      orphanInline.push(ic);
    }
  }

  const rawReviews = reviewsResult.status === "fulfilled" ? reviewsResult.value : [];
  const reviews: PrReviewItem[] = rawReviews
    .filter((r) => Boolean(r.submitted_at) && r.state !== "PENDING")
    .map((r) => {
      const id = String(r.id);
      return {
        id,
        url: r.html_url,
        state: r.state.toUpperCase(),
        body: r.body ?? "",
        submittedAt: r.submitted_at || rawPr.updated_at,
        author: normalizeActor(r.user, r.author_association ?? null),
        inlineComments: inlineByReview.get(id) ?? [],
      };
    });

  const reviewIds = new Set(reviews.map((r) => r.id));
  for (const [revId, items] of inlineByReview.entries()) {
    if (!reviewIds.has(revId)) orphanInline.push(...items);
  }
  for (const orphan of orphanInline) {
    reviews.push({
      id: `inline-${orphan.id}`,
      url: orphan.url,
      state: "COMMENTED",
      body: "",
      submittedAt: orphan.createdAt,
      author: orphan.author,
      inlineComments: [orphan],
    });
  }

  const rawTimeline = timelineResult.status === "fulfilled" ? timelineResult.value : [];
  const issueCandidates = new Map<
    string,
    { owner: string; repo: string; number: number; source: PrLinkedIssue["source"] }
  >();

  const addIssueCandidate = (
    iOwner: string,
    iRepo: string,
    iNum: number,
    source: PrLinkedIssue["source"],
  ) => {
    if (!Number.isSafeInteger(iNum) || iNum <= 0) return;
    const sameRepository = iOwner.toLowerCase() === canonicalOwner.toLowerCase() &&
      iRepo.toLowerCase() === canonicalRepo.toLowerCase();
    if (sameRepository && iNum === rawPr.number) return;
    const key = `${iOwner.toLowerCase()}/${iRepo.toLowerCase()}#${iNum}`;
    const existing = issueCandidates.get(key);
    if (!existing || source === "closing_reference") {
      issueCandidates.set(key, { owner: iOwner, repo: iRepo, number: iNum, source });
    }
  };

  const closingIssues = await closingIssuesPromise;
  for (const ref of closingIssues ?? []) {
    addIssueCandidate(ref.owner, ref.repo, ref.number, "closing_reference");
  }

  for (const ev of rawTimeline) {
    if (ev.event === "cross-referenced" && ev.source?.issue && !ev.source.issue.pull_request) {
      const issue = ev.source.issue;
      const full = issue.repository?.full_name;
      const parts = full ? full.split("/") : [];
      const iOwner = issue.repository?.owner?.login || parts[0] || canonicalOwner;
      const iRepo = issue.repository?.name || parts[1] || canonicalRepo;
      if (issue.number) {
        addIssueCandidate(iOwner, iRepo, issue.number, "timeline");
      }
    }
  }

  const textRefs = extractReferencedIssues(
    [rawPr.title, rawPr.body ?? "", ...commits.map((c) => `${c.messageHeadline}\n${c.messageBody}`)],
    canonicalOwner,
    canonicalRepo,
  );
  for (const ref of textRefs) {
    addIssueCandidate(ref.owner, ref.repo, ref.number, ref.isClosing ? "closing_reference" : "pr_text");
  }

  const issueReferences = [...issueCandidates.values()].sort(
    (a, b) => Number(b.source === "closing_reference") - Number(a.source === "closing_reference"),
  );
  // shortcut: bound issue lookups until the inspector supports opening additional references on demand.
  if (issueReferences.length > 10) warnings.push("Only the first 10 issue references were inspected.");
  const fetchedAt = new Date().toISOString();
  const mergedAt = Date.parse(pr.mergedAt ?? "");
  const visibility = rawRepo.private === true || rawRepo.visibility === "private" ? "private"
    : rawRepo.visibility === "internal" ? "internal"
    : rawRepo.private === false ? "public" : null;
  const mergerKind = rawPr.merged_by?.type === "User" ? "user" : rawPr.merged_by?.type === "Bot" ? "bot" : null;
  const contributorId = token && viewerId === pr.author.id ? viewerId : undefined;
  const authorControl = rawPr.author_association === "OWNER" ? true
    : contributorId !== undefined && typeof rawRepo.permissions?.admin === "boolean"
      ? rawRepo.permissions.admin : null;
  const [linkedIssueResults, checkRuns, activity] = await Promise.all([
    Promise.all(issueReferences.slice(0, 10).map((ref) => fetchLinkedIssue(ref, token, warnings))),
    fetchCheckRuns(canonicalOwner, canonicalRepo, headSha, token, warnings),
    pr.merged && visibility === "public" && mergerKind === "user" && pr.author.id !== pr.mergedBy?.id &&
      pr.author.id !== repository.ownerId && authorControl !== true && rawRepo.default_branch && Number.isFinite(mergedAt)
      ? fetchDefaultBranchActivity(repoBase, rawRepo.default_branch, mergedAt, token, contributorId !== undefined)
      : { timestamps: [], complete: false },
  ]);
  const linkedIssues = linkedIssueResults.filter((item): item is PrLinkedIssue => item !== null);

  const timeline: PrTimelineEvent[] = [];

  for (const comment of comments) {
    timeline.push({
      kind: "comment",
      id: `comment-${comment.id}`,
      createdAt: comment.createdAt,
      comment,
    });
  }

  for (const review of reviews) {
    if (review.state === "COMMENTED" && !review.body.trim() && review.inlineComments.length === 0) {
      continue;
    }
    timeline.push({
      kind: "review",
      id: `review-${review.id}`,
      createdAt: review.submittedAt,
      review,
    });
  }

  for (const commit of commits) {
    timeline.push({
      kind: "commit",
      id: `commit-${commit.sha}`,
      createdAt: commit.authoredAt,
      commit,
    });
  }

  const interestingEvents = new Set([
    "labeled",
    "unlabeled",
    "review_requested",
    "review_request_removed",
    "cross-referenced",
    "connected",
    "merged",
    "closed",
    "reopened",
    "ready_for_review",
    "convert_to_draft",
    "head_ref_force_pushed",
  ]);

  const hasMergedEvent = rawTimeline.some((ev) => ev.event === "merged") || (pr.merged && Boolean(pr.mergedAt));
  let seenMergedEvent = false;
  for (let i = 0; i < rawTimeline.length; i++) {
    const ev = rawTimeline[i];
    const name = ev.event;
    if (!name || !interestingEvents.has(name)) continue;
    if (name === "closed" && hasMergedEvent) continue;
    if (name === "merged") seenMergedEvent = true;
    const ts = ev.created_at || ev.submitted_at;
    if (!ts) continue;

    let targetName: string | null = null;
    let targetUrl: string | null = null;
    if (name === "review_requested" || name === "review_request_removed") {
      targetName = ev.requested_reviewer?.login ? `@${ev.requested_reviewer.login}` : null;
      targetUrl = ev.requested_reviewer?.html_url ?? null;
    } else if (name === "cross-referenced" && ev.source?.issue) {
      const refNum = ev.source.issue.number;
      const refRepo = ev.source.issue.repository?.full_name;
      targetName = refRepo ? `${refRepo}#${refNum}` : refNum ? `#${refNum}` : null;
      targetUrl = ev.source.issue.html_url ?? null;
    }

    timeline.push({
      kind: "event",
      id: `ev-${ev.id ?? i}-${name}`,
      createdAt: ts,
      event: name,
      actor: ev.actor ? normalizeActor(ev.actor) : null,
      label: ev.label ? normalizeLabel(ev.label) : null,
      targetName,
      targetUrl,
      commitSha: ev.commit_id ? ev.commit_id.slice(0, 7) : null,
    });
  }

  if (pr.merged && pr.mergedAt && !seenMergedEvent) {
    timeline.push({
      kind: "event",
      id: "ev-merged-fallback",
      createdAt: pr.mergedAt,
      event: "merged",
      actor: pr.mergedBy,
      label: null,
      targetName: pr.baseRef,
      targetUrl: null,
      commitSha: pr.mergeCommitSha ? pr.mergeCommitSha.slice(0, 7) : null,
    });
  }

  timeline.sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt));

  const { preview, evidence } = collectGitHubPrScore({
    pr, repository, files, observedAt: Date.parse(fetchedAt),
    licenseSpdxId: rawRepo.license === null ? null : rawRepo.license?.spdx_id,
    visibility, mergerKind, authorControl, activity, contributorId,
    issues: closingIssues?.flatMap((ref) => ref.evidence ? [ref.evidence] : []) ?? null,
  });

  return {
    evidence,
    payload: {
      fetchedAt,
      authenticatedFetch: Boolean(token),
      scorePreview: preview,
      canonicalUrl: pr.url,
      pr,
      repository,
      linkedIssues,
      commits,
      files,
      filesTruncated,
      comments,
      reviews,
      checkRuns,
      timeline,
      warnings: warnings.sort(),
    },
  };
}
