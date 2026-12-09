import Link from "next/link";
import SiteLayout from "./(site)/layout";

export default function NotFound() {
  return (
    <SiteLayout>
      <div className="wrap" style={{ paddingBlock: "clamp(4rem, 10vw, 7rem)" }}>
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
              This preview contains the OpenScore landing experience. Head back to explore the verification console and scoreboard preview.
            </p>
            <Link className="btn btn-primary" href="/">Return to landing page</Link>
          </div>
        </div>
      </div>
    </SiteLayout>
  );
}
