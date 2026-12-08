import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page wrap">
      <div className="bezel-frame" style={{ maxWidth: "40rem" }}>
        <div className="bezel-frame-inner" style={{ padding: "2rem", display: "grid", gap: "1rem", justifyItems: "start" }}>
          <span
            style={{
              fontFamily: "var(--pixel)",
              fontSize: "clamp(2.5rem, 6vw, 4rem)",
              lineHeight: 1,
              color: "var(--green)",
            }}
          >
            404
          </span>
          <h1 style={{ margin: 0, fontSize: "clamp(1.75rem, 3.5vw, 2.5rem)", fontWeight: 650, letterSpacing: "-0.03em" }}>
            Page not found
          </h1>
          <p style={{ margin: 0, color: "var(--ink-soft)" }}>
            The route may have moved, or this contributor does not have any credited pull requests on the scoreboard yet.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginTop: "0.5rem" }}>
            <Link className="btn btn-primary" href="/scoreboard">Back to scoreboard</Link>
            <Link className="btn btn-secondary" href="/">Go home</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
