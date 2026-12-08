import Link from "next/link";
import { formatPoints, rankContributors, type Contributor } from "@/lib/demo-data";

export function ScoreTable({ contributors }: { contributors: readonly Contributor[] }) {
  const ranked = rankContributors(contributors);

  return (
    <table className="score-table">
      <caption className="sr-only">All-time global scoreboard</caption>
      <thead>
        <tr>
          <th scope="col">Rank</th>
          <th scope="col">Contributor</th>
          <th scope="col">PRs</th>
          <th scope="col">Points</th>
        </tr>
      </thead>
      <tbody>
        {ranked.map(({ handle, name, points, rank, pullRequests }) => (
          <tr key={handle}>
            <td className={rank === 1 ? "top-rank" : undefined}>{String(rank).padStart(2, "0")}</td>
            <th scope="row">
              <Link className="contributor-link" href={`/contributors/${handle}`}>
                <span className="avatar" aria-hidden="true">{name.slice(0, 2).toUpperCase()}</span>
                <span>
                  <strong>{name}</strong>
                  <small>@{handle}</small>
                </span>
              </Link>
            </th>
            <td>{pullRequests.length}</td>
            <td>{formatPoints(points)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
