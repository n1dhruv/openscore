export const scoreFactors = [
  {
    key: "merge",
    label: "Verified merged PR",
    maximum: 40,
    steps: [40] as const,
    description: "Passes author, independent merger, and external public repository checks.",
  },
  {
    key: "repository",
    label: "Repository context",
    maximum: 15,
    steps: [0, 5, 10, 15] as const,
    description: "Up to 0.5 each for stars, contributors, and recent activity with diminishing returns.",
  },
  {
    key: "scope",
    label: "Change scope",
    maximum: 10,
    steps: [0, 5, 10] as const,
    description: "Capped effective changed lines, excluding generated, vendored, and lock files.",
  },
  {
    key: "issue",
    label: "Issue resolution",
    maximum: 15,
    steps: [0, 15] as const,
    description: "Verifiable evidence that the pull request resolved a linked issue.",
  },
  {
    key: "tests",
    label: "Regression tests",
    maximum: 10,
    steps: [0, 10] as const,
    description: "Verifiable evidence that tests cover the behavior fixed by the PR.",
  },
  {
    key: "approval",
    label: "Maintainer approval",
    maximum: 10,
    steps: [0, 10] as const,
    description: "Approval before the merge from an eligible reviewer other than the author.",
  },
] as const;

export type ScoreFactorKey = (typeof scoreFactors)[number]["key"];
export type EvidenceSelection = Record<Exclude<ScoreFactorKey, "merge">, number>;

export type ScoreSimulationInput = {
  independentMerger: boolean;
  publicExternalRepo: boolean;
  evidence: EvidenceSelection;
};

export type ScoreSimulationResult = {
  eligible: boolean;
  totalTenths: number;
  breakdown: Record<ScoreFactorKey, number>;
};

export const workflowSteps = [
  {
    step: "01",
    tag: "Identity",
    title: "Sign in with GitHub",
    description:
      "Connect your GitHub identity once. OpenScore tracks your stable GitHub account ID so username changes never split your record.",
    previewLabel: "GitHub OAuth · Stable ID",
    previewValue: "account_id #849201 · Bound across handle renames",
  },
  {
    step: "02",
    tag: "Submission",
    title: "Submit a merged PR URL",
    description:
      "Paste any merged GitHub pull request link. The engine validates the URL and fetches merge, diff, issue, test, and review evidence directly from GitHub.",
    previewLabel: "Server Verification",
    previewValue: "github.com/org/repo/pull/482 · Merger != Author",
  },
  {
    step: "03",
    tag: "Scoring Engine",
    title: "Earn deterministic points",
    description:
      "Each verified PR scores up to 10.0 reproducible points across merge validity, repo context, effective diff scope, linked issue, regression tests, and review.",
    previewLabel: "6 Signals · Max 10.0 PTS",
    previewValue: "4.0 base + 1.5 repo + 1.0 scope + 1.5 issue + 1.0 tests + 1.0 review",
  },
  {
    step: "04",
    tag: "Global Rank",
    title: "Climb the tied scoreboard",
    description:
      "Credited PR scores sum on one all-time global scoreboard where equal totals share the exact same rank and every score breakdown remains inspectable.",
    previewLabel: "All-Time Standings",
    previewValue: "#01 48.6 pts  ·  #01 48.6 pts  ·  #03 41.2 pts",
  },
] as const;

export const integrityRules = [
  {
    id: "self-merge",
    title: "No self-merge credit",
    detail:
      "You must be the PR author, and a different person must merge it. Independent maintainer approval never rescues a self-merge.",
  },
  {
    id: "dedup",
    title: "One global credit per PR",
    detail:
      "Any past merge date qualifies, and each GitHub pull request counts once platform-wide across duplicate submissions or repository renames.",
  },
  {
    id: "retry",
    title: "Graceful partial & pending states",
    detail:
      "Temporary GitHub API gaps keep submissions pending for retry. Verified PRs missing a bonus finalize earned points with clear reasons.",
  },
  {
    id: "reproducible",
    title: "Versioned, auditable scoring",
    detail:
      "Every credited submission records the scoring engine version, verified inputs, and awarded component breakdown. Pending and rejected entries stay private.",
  },
] as const;

export const integrityLayers = [
  {
    id: "identity",
    step: "01",
    name: "Identity & merger gate",
    summary: "Author verified via stable GitHub ID; merger must be a different person.",
    metrics: ["Author = Signed-in user", "Merger != Author", "Public OSS repo"],
  },
  {
    id: "evidence",
    step: "02",
    name: "Server-side evidence",
    summary: "GitHub API payload parsed into capped repository, scope, issue, test, and review signals.",
    metrics: ["Deduplicated worldwide", "Any merge date valid", "Graceful API retry"],
  },
  {
    id: "audit",
    step: "03",
    name: "Versioned audit record",
    summary: "Every credited submission stores the engine version, verified inputs, and breakdown.",
    metrics: ["Reproducible 0-10.0 pts", "Breakdown stays public", "Rejected stays private"],
  },
] as const;

export function formatPoints(tenths: number): string {
  return (tenths / 10).toFixed(1);
}

export function calculateSimulatedScore(input: ScoreSimulationInput): ScoreSimulationResult {
  const eligible = input.independentMerger && input.publicExternalRepo;

  if (!eligible) {
    return {
      eligible: false,
      totalTenths: 0,
      breakdown: {
        merge: 0,
        repository: 0,
        scope: 0,
        issue: 0,
        tests: 0,
        approval: 0,
      },
    };
  }

  const clampFactor = (key: Exclude<ScoreFactorKey, "merge">) => {
    const spec = scoreFactors.find((factor) => factor.key === key)!;
    const raw = input.evidence[key];
    return Math.max(0, Math.min(spec.maximum, raw));
  };

  const breakdown: Record<ScoreFactorKey, number> = {
    merge: 40,
    repository: clampFactor("repository"),
    scope: clampFactor("scope"),
    issue: clampFactor("issue"),
    tests: clampFactor("tests"),
    approval: clampFactor("approval"),
  };

  const totalTenths = Object.values(breakdown).reduce((sum, value) => sum + value, 0);

  return {
    eligible: true,
    totalTenths,
    breakdown,
  };
}
