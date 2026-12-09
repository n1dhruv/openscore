import Link from "next/link";
import { Suspense } from "react";
import { AccountCta, validGitHubUserId } from "@/components/auth-buttons";
import { BrandLockup } from "@/components/brand-wordmark";
import { GitHubIcon } from "@/components/icons";
import { authConfigured } from "@/lib/auth/config";
import { getSession } from "@/lib/auth/session";

const repository = "n1dhruv/oss_competitor";

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="wrap site-header-inner">
        <div className="header-actions">
          <Link className="site-brand" href="/#top">
            <BrandLockup />
          </Link>
          <Suspense fallback={<RepositoryLink />}>
            <RepositoryNavigation />
          </Suspense>
        </div>

        <div className="header-actions">
          <Link className="btn btn-secondary" href="/app">
            Workspace
          </Link>
          <Suspense fallback={<AccountCta githubUserId={null} configured className="btn btn-primary header-signin-cta" />}>
            <AccountNavigation />
          </Suspense>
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

  return <RepositoryLink stars={typeof stars === "number" && Number.isSafeInteger(stars) && stars >= 0 ? stars : undefined} />;
}

function RepositoryLink({ stars }: { stars?: number }) {
  const count = stars === undefined ? null : `${stars.toLocaleString("en-US")} ${stars === 1 ? "star" : "stars"}`;

  return (
    <a className="btn btn-secondary" href={`https://github.com/${repository}`}>
      <GitHubIcon />
      <span className={count ? "sr-only" : undefined}>GitHub</span>
      {count && <span>{count}</span>}
    </a>
  );
}

async function AccountNavigation() {
  const session = await getSession().catch(() => null);
  const configured = authConfigured();
  const githubUserId = validGitHubUserId(session?.github_user_id);
  return <AccountCta githubUserId={githubUserId} configured={configured} className="btn btn-primary header-signin-cta" />;
}
