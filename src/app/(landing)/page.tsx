import Link from "next/link";
import { Suspense } from "react";
import { AccountCta, GitHubSignInButton, SessionAccountCta, SignOutButton } from "@/components/auth-buttons";
import { ScrollFilmStage } from "@/components/scroll-film/scroll-film-stage";
import styles from "@/components/scroll-film/scroll-film.module.css";
import { authConfigured } from "@/lib/auth/config";

const repositoryUrl = "https://github.com/n1dhruv/oss_competitor";

const authErrors = {
  state: "This sign-in attempt expired or was opened in another browser. Start again to continue.",
  cancelled: "GitHub sign-in was cancelled. You can start again when you’re ready.",
  github: "OpenScore couldn’t complete GitHub sign-in. Try again in a moment.",
  expired: "Your GitHub connection expired. Sign in again to see your profile.",
  logout: "OpenScore couldn’t sign you out. Please try signing out again.",
} as const;

export default function Home({ searchParams }: PageProps<"/">) {
  const configured = authConfigured();
  const primaryCta = (
    <Suspense
      fallback={
        <AccountCta
          githubUserId={null}
          configured={configured}
          className={`btn btn-primary btn-lg ${styles.heroCtaBtn}`}
          label="Request access with GitHub"
          signedInLabel="Open workspace"
          signedInHref="/app"
        />
      }
    >
      <SessionAccountCta
        className={`btn btn-primary btn-lg ${styles.heroCtaBtn}`}
        label="Request access with GitHub"
        signedInLabel="Open workspace"
        signedInHref="/app"
      />
    </Suspense>
  );

  return (
    <>
      <Suspense fallback={null}>
        <AuthErrorBanner searchParams={searchParams} />
      </Suspense>

      <ScrollFilmStage
        heroCta={primaryCta}
        finaleCta={primaryCta}
        authConfigured={configured}
        repoUrl={repositoryUrl}
      />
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
    <div className={styles.authBannerFloat}>
      <div className="wrap">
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
    </div>
  );
}
