export const scoreFactors = [
  { key: "merge", label: "Verified merge", maximum: 40, description: "The PR is eligible and was merged by someone other than its author." },
  { key: "repository", label: "Repository context", maximum: 15, description: "Stars, contributors, and recent activity can each add up to half a point." },
  { key: "scope", label: "Change scope", maximum: 10, description: "Effective lines changed, excluding generated, vendored, and lock files." },
  { key: "issue", label: "Issue resolution", maximum: 15, description: "The PR resolved a linked issue." },
  { key: "tests", label: "Regression tests", maximum: 10, description: "The tests cover the behavior fixed by the PR." },
  { key: "approval", label: "Maintainer approval", maximum: 10, description: "An eligible reviewer approved the PR before its merge." },
] as const;

export type Evidence = Record<(typeof scoreFactors)[number]["key"], number>;

export type CreditedPR = {
  url: string;
  title: string;
  mergedAt: string;
  evidence: Evidence;
};

export type Contributor = {
  handle: string;
  name: string;
  bio: string;
  pullRequests: readonly CreditedPR[];
};

// Preview fixtures use public PR links with fictional contributor assignments and scores.
export const demoContributors: readonly Contributor[] = [
  {
    handle: "mira-dev",
    name: "Mira Chen",
    bio: "I work on smaller tooling fixes that make everyday development easier.",
    pullRequests: [
      {
        url: "https://github.com/sindresorhus/ky/pull/883", title: "Preserve caller stack for schema validation errors", mergedAt: "2026-09-05",
        evidence: { merge: 40, repository: 13, scope: 6, issue: 15, tests: 10, approval: 10 },
      },
      {
        url: "https://github.com/sharkdp/bat/pull/4214", title: "Avoid copying the input inspection prefix", mergedAt: "2026-12-06",
        evidence: { merge: 40, repository: 11, scope: 8, issue: 15, tests: 10, approval: 0 },
      },
      {
        url: "https://github.com/vitejs/vite/pull/24351", title: "Type the Svelte JS mount target", mergedAt: "2026-12-08",
        evidence: { merge: 40, repository: 12, scope: 3, issue: 15, tests: 0, approval: 10 },
      },
    ],
  },
  {
    handle: "sana-builds",
    name: "Sana Iqbal",
    bio: "Mostly build tools, documentation, and the occasional edge case.",
    pullRequests: [
      {
        url: "https://github.com/biomejs/biome/pull/13692", title: "Keep the widest scan kind of a project until it closes", mergedAt: "2026-12-08",
        evidence: { merge: 40, repository: 14, scope: 9, issue: 15, tests: 10, approval: 10 },
      },
      {
        url: "https://github.com/vitejs/vite/pull/24344", title: "Use for-loop consistently over test.for and test.each", mergedAt: "2026-12-07",
        evidence: { merge: 40, repository: 13, scope: 7, issue: 0, tests: 10, approval: 10 },
      },
    ],
  },
  {
    handle: "rhea-systems",
    name: "Rhea Sen",
    bio: "I contribute bug fixes and tests to developer tools.",
    pullRequests: [
      {
        url: "https://github.com/sharkdp/bat/pull/4218", title: "Preserve tracked ANSI attributes in SGR sequences", mergedAt: "2026-12-08",
        evidence: { merge: 40, repository: 12, scope: 6, issue: 15, tests: 10, approval: 10 },
      },
      {
        url: "https://github.com/sindresorhus/ky/pull/881", title: "Fix progress callbacks for empty request and response bodies", mergedAt: "2026-08-28",
        evidence: { merge: 40, repository: 12, scope: 8, issue: 15, tests: 10, approval: 0 },
      },
    ],
  },
  {
    handle: "theo-patches",
    name: "Theo Park",
    bio: "Interested in reproducible builds and better error messages.",
    pullRequests: [
      {
        url: "https://github.com/biomejs/biome/pull/13684", title: "Fix WASM artifact name in jobs without a matrix", mergedAt: "2026-12-08",
        evidence: { merge: 40, repository: 14, scope: 7, issue: 0, tests: 0, approval: 10 },
      },
    ],
  },
];

export function prPoints(pr: CreditedPR) {
  return Object.values(pr.evidence).reduce((sum, points) => sum + points, 0);
}

export function totalPoints(pullRequests: readonly CreditedPR[]) {
  return pullRequests.reduce((total, pr) => total + prPoints(pr), 0);
}

export function formatPoints(points: number) {
  return (points / 10).toFixed(1);
}

export function formatRankLabel(rank: number, isTie = false) {
  const padded = String(rank).padStart(2, "0");
  return isTie ? `T-${padded}` : `#${padded}`;
}

export function buildActivityGrid(seedInput: string, pullRequests: readonly CreditedPR[], cols = 22, rows = 4) {
  const totalCells = cols * rows;
  const totalScore = totalPoints(pullRequests);
  let seed = 0;
  for (let i = 0; i < seedInput.length; i += 1) {
    seed = (seed * 31 + seedInput.charCodeAt(i)) >>> 0;
  }

  const levels: number[] = [];
  for (let i = 0; i < totalCells; i += 1) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    if (!pullRequests.length || totalScore === 0) {
      levels.push(0);
      continue;
    }
    const threshold = (seed % 100) / 100;
    const density = Math.min(0.68, 0.18 + pullRequests.length * 0.14);
    if (threshold > density) {
      levels.push(0);
    } else {
      const intensity = ((seed >>> 8) % 4) + 1;
      levels.push(intensity);
    }
  }
  return levels;
}

export function rankContributors(contributors: readonly Contributor[]) {
  const ordered = contributors.map((contributor) => ({
    ...contributor,
    points: totalPoints(contributor.pullRequests),
  })).filter(({ points }) => points > 0)
    .sort((a, b) => b.points - a.points || a.handle.localeCompare(b.handle));

  let rank = 0;
  const withRanks = ordered.map((contributor, index) => {
    if (contributor.points !== ordered[index - 1]?.points) rank = index + 1;
    return { ...contributor, rank };
  });

  const rankCounts = new Map<number, number>();
  for (const item of withRanks) {
    rankCounts.set(item.rank, (rankCounts.get(item.rank) ?? 0) + 1);
  }

  return withRanks.map((item) => ({
    ...item,
    isTie: (rankCounts.get(item.rank) ?? 0) > 1,
  }));
}

export function prReference(url: string) {
  const [, owner, repo, , number] = new URL(url).pathname.split("/");
  return `${owner}/${repo} #${number}`;
}

export type DemoSubmission =
  | { status: "scored"; url: string; pr: CreditedPR }
  | { status: "pending" | "ineligible"; url: string; reason: string };

export const demoPrUrls = {
  scored: "https://github.com/sindresorhus/ky/pull/877",
  pending: "https://github.com/sindresorhus/ky/pull/874",
  ineligible: "https://github.com/sindresorhus/ky/pull/880",
} as const;

export function parsePullRequestUrl(input: string) {
  try {
    const url = new URL(input.trim());
    const path = /^\/([a-z\d-]+)\/([a-z\d._-]+)\/pull\/([1-9]\d*)\/?$/i.exec(url.pathname);
    if (url.origin !== "https://github.com" || url.username || url.password || !path) return null;
    const [, owner, repo, number] = path;
    if (repo === "." || repo === "..") return null;
    return `https://github.com/${owner.toLowerCase()}/${repo.toLowerCase()}/pull/${number}`;
  } catch {
    return null;
  }
}

export function evaluateDemoSubmission(url: string, retry = false): DemoSubmission {
  if (demoContributors.some(({ pullRequests }) => pullRequests.some((pr) => pr.url === url))) {
    return { status: "ineligible", url, reason: "This PR already appears in the demo scoreboard." };
  }

  if (url === demoPrUrls.ineligible) {
    return { status: "ineligible", url, reason: "This demo simulates a PR merged by its author." };
  }

  const isPendingSample = url === demoPrUrls.pending;
  if (url === demoPrUrls.scored || (retry && isPendingSample)) {
    const pr: CreditedPR = {
      url,
      title: isPendingSample ? "Improve Retry-After handling" : "Allow parseJson to handle empty bodies",
      mergedAt: isPendingSample ? "2026-07-06" : "2026-08-25",
      evidence: { merge: 40, repository: 12, scope: 7, issue: 15, tests: 10, approval: 0 },
    };
    return { status: "scored", url, pr };
  }

  return {
    status: "pending",
    url,
    reason: url === demoPrUrls.pending
      ? "This demo simulates missing repository data. Retry to complete the review."
      : "Live GitHub checks are unavailable in this preview. Use a demo URL to try a complete evaluation.",
  };
}
