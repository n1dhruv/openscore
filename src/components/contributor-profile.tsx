import Link from "next/link";
import { CreditedPullRequest } from "@/components/credited-pr";
import { PixelMatrix } from "@/components/pixel-matrix";
import { formatPoints, formatRankLabel, totalPoints, type Contributor } from "@/lib/demo-data";

export function ContributorProfile({
  contributor,
  rank,
  isTie = false,
}: {
  contributor: Contributor;
  rank?: number;
  isTie?: boolean;
}) {
  const { name, handle, bio, pullRequests } = contributor;

  return (
    <div className="page wrap">
      <Link className="text-link back-link" href="/scoreboard">
        Back to scoreboard
      </Link>

      <header className="page-heading">
        <div className="profile-identity">
          <span className="avatar avatar-large" aria-hidden="true">{name.slice(0, 2).toUpperCase()}</span>
          <div>
            <h1>{name}</h1>
            <p className="handle" style={{ marginTop: "0.35rem" }}>@{handle}</p>
          </div>
        </div>
        {bio && <p style={{ marginTop: "1rem" }}>{bio}</p>}
        <p className="demo-note" style={{ marginTop: "0.6rem" }}>
          Demo profile · Contribution history and fixture scores are illustrative.
        </p>
      </header>

      <dl className="stat-strip">
        <div>
          <dt>Global rank</dt>
          <dd className="tabular-nums">{rank === undefined ? "Unranked" : formatRankLabel(rank, isTie)}</dd>
        </div>
        <div>
          <dt>Total points</dt>
          <dd className="tabular-nums">{formatPoints(totalPoints(pullRequests))}</dd>
        </div>
        <div>
          <dt>Credited PRs</dt>
          <dd className="tabular-nums">{pullRequests.length}</dd>
        </div>
      </dl>

      <div className="onyx-panel" style={{ padding: "1.15rem", marginBottom: "2.25rem", display: "grid", gap: "0.65rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontWeight: 600, fontSize: "0.94rem" }}>Contribution activity lattice</span>
          <span className="demo-note">Credited merge density</span>
        </div>
        <PixelMatrix seed={handle} pullRequests={pullRequests} cols={28} rows={3} />
      </div>

      <section aria-labelledby="credited-heading">
        <div className="section-header" style={{ marginBottom: "1.25rem" }}>
          <h2 id="credited-heading" style={{ margin: 0, fontSize: "1.65rem", fontWeight: 650, letterSpacing: "-0.03em" }}>
            Credited pull requests
          </h2>
          {pullRequests.length === 0 && (
            <Link className="btn btn-primary" href="/submit">Submit your first PR</Link>
          )}
        </div>

        {pullRequests.length > 0 ? (
          <div className="pr-list">
            {pullRequests.map((pr) => <CreditedPullRequest key={pr.url} pr={pr} />)}
          </div>
        ) : (
          <div className="onyx-panel" style={{ padding: "1.5rem" }}>
            <p style={{ margin: 0, color: "var(--ink-soft)" }}>
              No PRs have been credited to this profile yet. Submit a merged GitHub pull request URL to start scoring.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
