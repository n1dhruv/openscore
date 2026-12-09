import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { GitHubSignInButton, SignOutButton } from "@/components/auth-buttons";
import { authConfigured } from "@/lib/auth/config";
import { getSession } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Sign in with GitHub",
  description: "Sign in to OpenScore to see your GitHub profile and contributions.",
};

const errors = {
  state: "This sign-in attempt expired or was opened in another browser. Start again to continue.",
  cancelled: "GitHub sign-in was cancelled. You can start again when you’re ready.",
  github: "OpenScore couldn’t complete GitHub sign-in. Try again in a moment.",
  expired: "Your GitHub connection expired. Sign in again to see your profile.",
  logout: "OpenScore couldn’t sign you out. Please try signing out again.",
};

export default function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  return (
    <section className="band-section account-section" aria-labelledby="sign-in-heading">
      <div className="wrap">
        <div className="surface-card account-card account-card-narrow">
          <h1 id="sign-in-heading" className="section-title">
            Sign in with <span className="text-green">GitHub</span>
          </h1>
          <p className="section-sub">See your GitHub profile and contribution activity on OpenScore.</p>
          <Suspense fallback={<p role="status">Loading sign-in…</p>}>
            <SignInControls searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
    </section>
  );
}

async function SignInControls({ searchParams }: Pick<PageProps<"/sign-in">, "searchParams">) {
  const { error } = await searchParams;
  const configured = authConfigured();
  const message = typeof error === "string" && Object.hasOwn(errors, error) ? errors[error as keyof typeof errors] : null;
  if (configured && !message && await getSession()) redirect("/profile");

  return (
    <>
      {message && <p className="account-notice" role="alert">{message}</p>}
      {!configured && <p className="account-notice" role="status">GitHub sign-in is unavailable until setup is complete.</p>}
      <div className="hero-actions">
        {error === "logout" ? <SignOutButton /> : <GitHubSignInButton disabled={!configured} />}
        <Link className="btn btn-secondary btn-lg" href="/">Back to home</Link>
      </div>
    </>
  );
}
