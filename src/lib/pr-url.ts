export type ParsedGitHubPr = {
  owner: string;
  repo: string;
  number: number;
  canonicalUrl: string;
};

const OWNER_RE = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/;
const REPO_RE = /^[A-Za-z0-9._-]{1,100}$/;
const PR_NUMBER_RE = /^[1-9]\d{0,9}$/;

/** Parse and validate a canonical GitHub pull request URL on github.com. */
export function parseGitHubPrUrl(raw: string): ParsedGitHubPr | null {
  const trimmed = raw.trim();
  if (!trimmed || !URL.canParse(trimmed)) return null;

  const url = new URL(trimmed);
  if (url.protocol !== "https:" || url.hostname !== "github.com") return null;

  const segments = url.pathname.replace(/\/+$/, "").split("/").filter(Boolean);
  if (segments.length !== 4) return null;

  const [owner, repo, kind, numberStr] = segments;
  if (kind !== "pull" || !OWNER_RE.test(owner) || !REPO_RE.test(repo) || repo === "." || repo === "..") {
    return null;
  }
  if (!PR_NUMBER_RE.test(numberStr)) return null;

  const number = Number(numberStr);
  if (!Number.isSafeInteger(number) || number <= 0) return null;

  return {
    owner,
    repo,
    number,
    canonicalUrl: `https://github.com/${owner}/${repo}/pull/${number}`,
  };
}
