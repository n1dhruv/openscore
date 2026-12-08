import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page wrap">
      <header className="page-heading">
        <h1>Page not found</h1>
        <p>The page may have moved, or the contributor isn’t on the scoreboard yet.</p>
      </header>
      <Link className="button button-outline" href="/scoreboard">Back to the scoreboard</Link>
    </div>
  );
}
