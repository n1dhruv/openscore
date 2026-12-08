import Link from "next/link";

const mergeTiles = [
  [2, 2], [3, 2], [3, 3], [4, 3], [4, 4], [5, 4], [5, 5], [6, 5],
  [6, 6], [7, 6], [7, 7], [8, 7], [8, 8], [9, 8], [9, 9], [10, 9],
  [10, 10], [11, 10], [11, 11], [12, 11], [12, 12], [13, 12], [13, 13],
  [3, 21], [4, 21], [4, 20], [5, 20], [5, 19], [6, 19], [6, 18], [7, 18],
  [7, 17], [8, 17], [8, 16], [9, 16], [9, 15], [10, 15], [10, 14],
  [11, 14], [11, 13], [12, 13],
  [14, 13], [15, 13], [16, 13], [17, 13], [18, 13], [19, 13], [20, 13],
  [21, 13], [22, 13], [23, 13], [24, 13], [25, 13], [26, 13], [27, 13], [28, 13], [29, 13], [30, 13], [31, 13], [32, 13], [33, 13],
];

const traceTiles = [[2, 3], [4, 5], [6, 7], [8, 9], [9, 10], [10, 11], [4, 22], [6, 20], [8, 18], [10, 16], [11, 15]];

export default function Home() {
  return (
    <>
      <section className="hero wrap" aria-labelledby="landing-title" data-enter>
        <h1 id="landing-title" className="hero-wordmark">MergeLeague</h1>
        <div className="hero-lower">
          <div className="hero-copy">
            <p className="hero-heading">Global rankings for <span className="no-break">open-source</span> contributors.</p>
            <p>Submit a merged GitHub PR and see where you rank.</p>
            <Link className="button button-primary" href="/submit">Submit a PR <span aria-hidden="true">→</span></Link>
          </div>
          <div className="merge-canvas" aria-hidden="true" data-visual>
            {traceTiles.map(([x, y]) => (
              <span key={`trace-${x}-${y}`} className="merge-tile trace-tile" style={{ left: `${(x - 1) * 100 / 34}%`, top: `${(y - 1) * 100 / 23}%` }} />
            ))}
            {mergeTiles.map(([x, y], index) => (
              <span key={`${x}-${y}`} className={`merge-tile ${x === 13 && y === 13 ? "merge-node" : ""}`} style={{
                left: `${(x - 1) * 100 / 34}%`,
                top: `${(y - 1) * 100 / 23}%`,
                backgroundColor: x === 13 && y === 13 ? undefined : ["#168238", "#249e45", "#39d353", "#26a641"][index % 4],
              }} />
            ))}
          </div>
        </div>
      </section>
      <section className="landing-process wrap" aria-labelledby="process-heading">
        <h2 id="process-heading">PR scoring and rankings</h2>
        <ol>
          <li>
            <h3>PR submission</h3>
            <p>Paste the GitHub URL for a contribution you authored.</p>
          </li>
          <li>
            <h3>Score breakdown</h3>
            <p>Eligible PRs earn up to 10 points, with a breakdown of the evidence behind the score.</p>
          </li>
          <li>
            <h3>Global rank</h3>
            <p>Your credited PR scores add up on the all-time global scoreboard.</p>
          </li>
        </ol>
        <Link className="button button-outline" href="/scoreboard">View the scoreboard <span aria-hidden="true">→</span></Link>
      </section>
    </>
  );
}
