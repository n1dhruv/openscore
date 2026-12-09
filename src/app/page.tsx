import Link from "next/link";
import { Suspense } from "react";
import { AccountCta, GitHubSignInButton, SignOutButton, validGitHubUserId } from "@/components/auth-buttons";
import { BrandWordmark } from "@/components/brand-wordmark";
import { HeroIntroInteractive } from "@/components/hero-intro-interactive";
import { HorizontalWorkflowLazy } from "@/components/horizontal-workflow-lazy";
import { CheckShieldIcon, MouseScrollIcon, PullRequestIcon } from "@/components/icons";
import { ScrollRevealLazy } from "@/components/scroll-reveal-lazy";
import { authConfigured } from "@/lib/auth/config";
import { getSession } from "@/lib/auth/session";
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

      <HeroIntroInteractive>
        <div className="wrap hero-center">
          <h1 id="landing-title" className="hero-wordmark hero-enter" style={{ animationDelay: "0ms" }}>
            <BrandWordmark />
          </h1>

          <p className="hero-headline hero-enter" style={{ animationDelay: "70ms" }}>
            Global rankings for <span className="text-green no-break">open-source</span> contributors.
          </p>

          <p className="hero-lead hero-enter" style={{ animationDelay: "140ms" }}>
            Submit any merged GitHub pull request URL. Earn up to{" "}
            <strong className="text-green tabular-nums">10.0 verified points</strong>{" "}
            from real merge, repository, issue, test, and review evidence.
          </p>

          <div className="hero-actions hero-enter" style={{ animationDelay: "210ms" }}>
            <Link className="btn btn-primary btn-lg" href="/how-it-works">
              <PullRequestIcon />
              <span>How it works</span>
            </Link>
            <Suspense fallback={<AccountCta githubUserId={null} configured className="btn btn-secondary btn-lg" />}>
              <HomeAccountAction className="btn btn-secondary btn-lg" scorePr />
            </Suspense>
          </div>

          <a
            className="hero-scroll-mouse hero-enter"
            style={{ animationDelay: "300ms" }}
            href="#workflow"
            aria-label="Scroll to workflow"
          >
            <MouseScrollIcon />
          </a>
        </div>
      </HeroIntroInteractive>

      <HorizontalWorkflowLazy />

      <section id="integrity" className="band-section" aria-labelledby="integrity-heading">
        <ScrollRevealLazy className="wrap integrity-editorial">
          <div className="integrity-lead pop-item">
            <h2 id="integrity-heading" className="section-title">
              Built for <span className="text-green">verifiable</span> fairness
            </h2>
            <p className="section-sub">
              No self-merges, no duplicate credits, and no black-box numbers. Every rule is enforced deterministically on the server.
            </p>
            <div style={{ marginTop: "1.5rem" }}>
              <Link className="btn btn-secondary" href="/how-it-works#scoring">
                Inspect scoring rules
              </Link>
            </div>
          </div>

          <div className="integrity-grid">
            {integrityRules.map(({ id, title, detail }) => (
              <article key={id} className="surface-card pop-item">
                <div style={{ display: "flex", alignItems: "flex-start", gap: "0.65rem" }}>
                  <CheckShieldIcon style={{ color: "var(--green)", flexShrink: 0, marginTop: "0.2rem" }} />
                  <h3>{title}</h3>
                </div>
                <p>{detail}</p>
              </article>
            ))}
          </div>
        </ScrollRevealLazy>
      </section>

      <section className="closing-band" aria-labelledby="closing-heading">
        <ScrollRevealLazy className="wrap closing-inner">
          <h2 id="closing-heading" className="closing-display pop-item">
            <span className="text-white">Ship code. </span>
            <span className="text-green">Prove it.</span>
          </h2>
          <p className="section-sub pop-item" style={{ marginTop: 0 }}>
            One global all-time scoreboard grounded in independent, reproducible open-source pull request evidence.
          </p>
          <div className="hero-actions pop-item">
            <Suspense fallback={<AccountCta githubUserId={null} configured />}>
              <HomeAccountAction />
            </Suspense>
          </div>
        </ScrollRevealLazy>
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

async function HomeAccountAction({ className, scorePr }: { className?: string; scorePr?: boolean }) {
  const session = await getSession().catch(() => null);
  const githubUserId = validGitHubUserId(session?.github_user_id);
  if (githubUserId && scorePr) {
    return (
      <Link href="/how-it-works#simulator" className={className}>
        Score My PR <span aria-hidden="true">→</span>
      </Link>
    );
  }
  return <AccountCta githubUserId={githubUserId} configured={authConfigured()} className={className} />;
}
