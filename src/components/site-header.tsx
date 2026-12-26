import Link from "next/link";
import { Suspense } from "react";
import { AccountCta, SessionAccountCta } from "@/components/auth-buttons";
import { BrandLockup } from "@/components/brand-wordmark";
import { GitHubIcon, StarIcon } from "@/components/icons";
import { SiteHeaderMenu } from "@/components/site-header-menu";

const repository = "n1dhruv/oss_competitor";
const repositoryUrl = `https://github.com/${repository}`;

export function SiteHeader({
  ctaLabel = "Sign in with GitHub",
  ctaCompactLabel = "Sign in",
  signedInLabel,
  signedInHref,
}: {
  ctaLabel?: string;
  ctaCompactLabel?: string;
  signedInLabel?: string;
  signedInHref?: string;
} = {}) {
  return (
    <header className="site-header">
      <div className="wrap site-header-inner">
        <div className="header-left">
          <Link className="site-brand" href="/#top">
            <BrandLockup />
          </Link>
          <nav className="site-nav" aria-label="Primary">
            <Link className="site-nav-link" href="/app">
              Workspace
            </Link>
            <Link className="site-nav-link" href="/league" prefetch={false}>
              League
            </Link>
            <Link className="site-nav-link" href="/how-it-works">
              How it works
            </Link>
          </nav>
        </div>

        <div className="header-actions">
          <Suspense fallback={<RepositoryLink />}>
            <RepositoryNavigation />
          </Suspense>
          <Suspense
            fallback={
              <AccountCta
                githubUserId={null}
                configured
                className="btn btn-secondary"
                label={ctaLabel}
                compactLabel={ctaCompactLabel}
                signedInLabel={signedInLabel}
                signedInHref={signedInHref}
              />
            }
          >
            <SessionAccountCta
              className="btn btn-secondary"
              label={ctaLabel}
              compactLabel={ctaCompactLabel}
              signedInLabel={signedInLabel}
              signedInHref={signedInHref}
            />
          </Suspense>
          <SiteHeaderMenu repositoryUrl={repositoryUrl} />
        </div>
      </div>
    </header>
  );
}

async function RepositoryNavigation() {
  const response = await fetch(`https://api.github.com/repos/${repository}`, {
    next: { revalidate: 3600 },
    signal: AbortSignal.timeout(3000),
  }).catch(() => null);
  const data = response?.ok ? await response.json().catch(() => null) : null;
  const stars: unknown = data?.stargazers_count;

  return (
    <RepositoryLink
      stars={
        typeof stars === "number" && Number.isSafeInteger(stars) && stars > 0
          ? stars
          : undefined
      }
    />
  );
}

function RepositoryLink({ stars }: { stars?: number }) {
  const count = stars?.toLocaleString("en-US");

  return (
    <a
      className="header-repo-link header-repo-desktop"
      href={repositoryUrl}
      aria-label={count ? `GitHub repository, ${count} ${stars === 1 ? "star" : "stars"}` : "GitHub repository"}
    >
      <GitHubIcon />
      {count ? (
        <>
          <StarIcon />
          <span className="tabular-nums">{count}</span>
        </>
      ) : (
        <span>GitHub</span>
      )}
    </a>
  );
}
