import Link from "next/link";
import { Suspense } from "react";
import { AccountCta, GitHubSignInButton, SessionAccountCta, SignOutButton } from "@/components/auth-buttons";
import { BrandWordmark } from "@/components/brand-wordmark";
import { HeroLedgerPreview } from "@/components/hero-ledger-preview";
import { HorizontalWorkflowLazy } from "@/components/horizontal-workflow-lazy";
import { PullRequestIcon } from "@/components/icons";
import { authConfigured } from "@/lib/auth/config";
import { integrityRules } from "@/lib/scoring-spec";

const authErrors = {
  state: "This sign-in attempt expired or was opened in another browser. Start again to continue.",
  cancelled: "GitHub sign-in was cancelled. You can start again when you’re ready.",
  github: "OpenScore couldn’t complete GitHub sign-in. Try again in a moment.",
  expired: "Your GitHub connection expired. Sign in again to see your profile.",
  logout: "OpenScore couldn’t sign you out. Please try signing out again.",
} as const;

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <>
      <Suspense fallback={null}>
        <AuthErrorBanner searchParams={searchParams} />
      </Suspense>

      <section id="top" className="hero-stage" aria-labelledby="landing-title">
        <div className="wrap hero-grid">
          <div className="hero-copy-col">
            <p className="hero-wordmark" aria-hidden="true">
              <BrandWordmark />
            </p>

            <h1 id="landing-title" className="hero-headline">
              Verified rankings for open-source pull requests
            </h1>

            <p className="hero-lead">
              Score any merged GitHub PR up to 10.0 verified points.
            </p>

            <div className="hero-actions">
              <Link className="btn btn-primary btn-lg" href="/app">
                <PullRequestIcon />
                <span>Score my PR</span>
              </Link>
              <Link className="btn btn-ghost btn-lg" href="/how-it-works">
                How scoring works
              </Link>
            </div>
          </div>

          <HeroLedgerPreview />
        </div>
      </section>

      <HorizontalWorkflowLazy />

      <section id="integrity" className="band-section" aria-labelledby="integrity-heading">
        <div className="wrap integrity-editorial">
          <div className="integrity-lead">
            <h2 id="integrity-heading" className="section-title">
              Built for verifiable fairness
            </h2>
            <p className="section-sub">
              Every eligibility boundary and score calculation is enforced deterministically on the server before credit counts.
            </p>
            <div className="integrity-action">
              <Link className="btn btn-secondary" href="/how-it-works#scoring">
                Inspect scoring rules
              </Link>
            </div>
          </div>

          <ol className="integrity-ledger">
            {integrityRules.map(({ id, title, detail }, index) => (
              <li key={id} className="integrity-row">
                <span className="integrity-row-num tabular-nums">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="integrity-row-body">
                  <h3>{title}</h3>
                  <p>{detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="closing-band" aria-labelledby="closing-heading">
        <div className="wrap closing-inner">
          <h2 id="closing-heading" className="closing-display">
            Every merged PR counts once worldwide
          </h2>
          <p className="closing-sub">
            Connect GitHub to inspect your own pull requests, verify evidence on the server, and join the all-time standings.
          </p>
          <div className="hero-actions">
            <Suspense fallback={<AccountCta githubUserId={null} configured />}>
              <SessionAccountCta />
            </Suspense>
            <Link className="btn btn-ghost btn-lg" href="/league" prefetch={false}>
              View league standings
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

async function AuthErrorBanner({ searchParams }: Pick<PageProps<"/">, "searchParams">) {
  const { error } = await searchParams;
  const message =
    typeof error === "string" && Object.hasOwn(authErrors, error)
      ? authErrors[error as keyof typeof authErrors]
      : null;
  if (!message) return null;

  const configured = authConfigured();
  return (
    <div className="wrap auth-notice-wrap">
      <div className="auth-notice-bar" role="alert">
        <p className="auth-notice-text">{message}</p>
        <div className="auth-notice-actions">
          {error === "logout" ? (
            <SignOutButton />
          ) : (
            <GitHubSignInButton className="btn btn-primary" disabled={!configured} />
          )}
          <Link href="/" className="btn btn-ghost">Dismiss</Link>
        </div>
      </div>
    </div>
  );
}
