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
      "Connect your GitHub account once. OpenScore keys your record to your numeric GitHub ID so username changes stay unified.",
    previewLabel: "Account binding",
    previewValue: "Numeric GitHub account ID preserved across handle renames",
  },
  {
    step: "02",
    tag: "Submission",
    title: "Submit a merged PR URL",
    description:
      "Paste any public GitHub pull request link. The verifier checks authorship, merge status, and repository ownership on the server.",
    previewLabel: "Eligibility check",
    previewValue: "PR author matches contributor, merged by a different account",
  },
  {
    step: "03",
    tag: "Scoring engine",
    title: "Score six verified signals",
    description:
      "Each eligible PR scores up to 10.0 reproducible points across base validity, repository context, scope, issue closure, tests, and approval.",
    previewLabel: "Deterministic cap",
    previewValue: "4.0 base + 1.5 repo + 1.0 scope + 1.5 issue + 1.0 tests + 1.0 approval",
  },
  {
    step: "04",
    tag: "Standings",
    title: "Climb the tied league table",
    description:
      "Credited PR scores sum on one all-time scoreboard where equal totals share the exact same rank and breakdowns stay inspectable.",
    previewLabel: "All-time ranking",
    previewValue: "Equal cumulative totals share the exact rank without tie-breakers",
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
