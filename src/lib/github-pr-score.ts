import "server-only";
import approvedLicenses from "./osi-licenses.json";
import type { FetchedPrPayload, PrFileItem, PrScorePreview } from "./pr-types";
import { previewPullRequest, type PrScoringEvidenceV1 } from "./scoring-engine";

type ScoreRepository = PrScoringEvidenceV1["repository"];
type ScoreFile = NonNullable<PrScoringEvidenceV1["files"]>[number];

const osiLicenses = new Set(approvedLicenses);
const lockfiles = new Set([
  "bun.lock", "bun.lockb", "cargo.lock", "composer.lock", "deno.lock", "flake.lock", "gemfile.lock",
  "go.sum", "gradle.lockfile", "mix.lock", "npm-shrinkwrap.json", "package-lock.json", "packages.lock.json",
  "pipfile.lock", "pnpm-lock.yaml", "poetry.lock", "pubspec.lock", "uv.lock", "yarn.lock",
]);

function excludedPath(path: string): ScoreFile["kind"] {
  // shortcut: use common file conventions until the preview can resolve repository attributes.
  const parts = path.toLowerCase().split("/");
  const name = parts.pop() ?? "";
  if (lockfiles.has(name)) return "lockfile";
  if (parts.some((part) => ["vendor", "vendors", "vendored", "third_party", "third-party", "node_modules"].includes(part))) {
    return "vendored";
  }
  if (parts.some((part) => ["generated", "__generated__", "dist"].includes(part)) ||
      /(?:\.generated\.|\.min\.(?:js|css)$|\.pb\.go$|\.map$)/.test(name)) return "generated";
  return null;
}

function classifyFile(file: PrFileItem): ScoreFile["kind"] {
  const excluded = excludedPath(file.filename) ?? (file.previousFilename ? excludedPath(file.previousFilename) : null);
  if (excluded) return excluded;
  if (file.patch && /^[+-]Subproject commit [\da-f]{40}(?:-dirty)?$/m.test(file.patch)) return "submodule";
  if (file.patch && /^[+-].*(?:code generated .*do not edit|@generated|automatically generated.*do not edit)/im.test(file.patch)) {
    return "generated";
  }
  if (file.patch) return "text";
  return file.additions === 0 && file.deletions === 0 ? "binary" : null;
}

export function collectGitHubPrScore({
  pr, repository, files, observedAt, licenseSpdxId, visibility, mergerKind, authorControl, activity, issues,
  contributorId,
}: {
  pr: FetchedPrPayload["pr"];
  repository: FetchedPrPayload["repository"];
  files: readonly PrFileItem[];
  observedAt: number;
  licenseSpdxId: string | null | undefined;
  visibility: ScoreRepository["visibility"];
  mergerKind: NonNullable<PrScoringEvidenceV1["pr"]["merger"]>["kind"];
  authorControl: boolean | null;
  activity: { timestamps: number[]; complete: boolean };
  issues: PrScoringEvidenceV1["issues"];
  contributorId?: number;
}): { preview: PrScorePreview; evidence: PrScoringEvidenceV1 | null } {
  const eligibleFiles: ScoreFile[] = [];
  let scopeIncomplete = files.length !== pr.changedFilesCount;
  const seen = new Set<string>();
  for (const file of files) {
    const kind = classifyFile(file);
    if (!kind || seen.has(file.filename)) {
      scopeIncomplete = true;
      continue;
    }
    seen.add(file.filename);
    eligibleFiles.push({ path: file.filename, kind, additions: file.additions, deletions: file.deletions });
  }

  const evidence: PrScoringEvidenceV1 = {
    contributorId: contributorId ?? 0,
    observedAt,
    pr: {
      id: pr.id,
      state: pr.state === "MERGED" ? "merged" : pr.state === "CLOSED" ? "closed" : "open",
      authorId: pr.author.id,
      merger: pr.mergedBy?.id == null ? null : { id: pr.mergedBy.id, kind: mergerKind },
      mergedAt: pr.mergedAt ? Date.parse(pr.mergedAt) : null,
      baseSha: null,
      headSha: pr.headSha,
      changedFiles: pr.changedFilesCount ?? null,
    },
    repository: {
      ownerId: repository.ownerId,
      visibility,
      controlledByContributor: authorControl,
      license: licenseSpdxId === undefined ? null : {
        spdxId: licenseSpdxId,
        osiApproved: licenseSpdxId !== null && osiLicenses.has(licenseSpdxId),
      },
      stars: repository.stargazersCount ?? null,
      contributors: repository.contributorsCount,
      defaultBranchCommitTimes: activity.complete ? activity.timestamps : null,
    },
    files: scopeIncomplete ? null : eligibleFiles,
    issues,
    regressionTests: [],
    reviews: [],
  };
  // Previews for any PR can use partial metrics. Only the verified evidence is used for credit.
  const preview = previewPullRequest({
    ...evidence,
    contributorId: pr.author.id ?? 0,
    pr: { ...evidence.pr, changedFiles: eligibleFiles.length },
    repository: {
      ...evidence.repository,
      controlledByContributor: authorControl ?? false,
      stars: evidence.repository.stars ?? 0,
      contributors: evidence.repository.contributors ?? 0,
      defaultBranchCommitTimes: activity.timestamps,
    },
    files: eligibleFiles,
    issues: issues ?? [],
  });

  return {
    preview: {
      ...preview,
      repositoryIncomplete: repository.stargazersCount == null || repository.contributorsCount === null || !activity.complete,
      scopeIncomplete,
      issueEvidenceUnavailable: issues === null,
    },
    evidence: contributorId === undefined ? null : evidence,
  };
}
