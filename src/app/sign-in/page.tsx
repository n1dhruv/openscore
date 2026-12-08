import type { Metadata } from "next";
import Link from "next/link";
import { DemoSignIn } from "./sign-in-button";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage() {
  return (
    <div className="page wrap">
      <header className="page-heading">
        <h1>Sign in</h1>
        <p>Use the demo contributor account to set up a profile and try submitting a PR.</p>
      </header>
      <div className="form-surface">
        <p className="demo-note">This preview uses a local demo account. It does not connect to GitHub.</p>
        <DemoSignIn />
        <Link className="text-link" href="/scoreboard">Browse the scoreboard</Link>
      </div>
    </div>
  );
}
