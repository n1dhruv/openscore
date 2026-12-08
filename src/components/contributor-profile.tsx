import Link from "next/link";
import { CreditedPullRequest } from "@/components/credited-pr";
import { formatPoints, totalPoints, type Contributor } from "@/lib/demo-data";

export function ContributorProfile({ contributor, rank }: { contributor: Contributor; rank?: number }) {
  const { name, handle, bio, pullRequests } = contributor;

  return (
    <div className="page wrap">
      <Link className="text-link back-link" href="/scoreboard"><span aria-hidden="true">←</span> Scoreboard</Link>
      <header className="page-heading profile-heading">
        <div className="profile-identity">
          <span className="avatar avatar-large" aria-hidden="true">{name.slice(0, 2).toUpperCase()}</span>
          <div>
            <h1>{name}</h1>
            <p className="handle">@{handle}</p>
          </div>
        </div>
        {bio && <p>{bio}</p>}
        <p className="demo-note">Demo profile. Contribution history and scores are illustrative.</p>
      </header>
      <dl className="stat-strip">
        <div><dt>Global rank</dt><dd>{rank === undefined ? "Unranked" : `#${rank}`}</dd></div>
        <div><dt>Total points</dt><dd>{formatPoints(totalPoints(pullRequests))}</dd></div>
        <div><dt>Credited PRs</dt><dd>{pullRequests.length}</dd></div>
      </dl>
      <section className="profile-contributions" aria-labelledby="credited-heading">
        <h2 id="credited-heading">Credited pull requests</h2>
        {pullRequests.length ? pullRequests.map((pr) => <CreditedPullRequest key={pr.url} pr={pr} />) :
          <p>No PRs have been credited to this profile yet.</p>}
      </section>
    </div>
  );
}
