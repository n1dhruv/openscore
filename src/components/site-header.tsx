import Link from "next/link";
import { Suspense } from "react";
import { AccountCta, validGitHubUserId } from "@/components/auth-buttons";
import { BrandLockup } from "@/components/brand-wordmark";
import { authConfigured } from "@/lib/auth/config";
import { getSession } from "@/lib/auth/session";

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="wrap site-header-inner">
        <Link className="site-brand" href="/#top">
          <BrandLockup />
        </Link>

        <div className="header-actions">
          <Suspense fallback={<AccountCta githubUserId={null} configured className="btn btn-primary header-signin-cta" />}>
            <AccountNavigation />
          </Suspense>
        </div>
      </div>
    </header>
  );
}

async function AccountNavigation() {
  const session = await getSession().catch(() => null);
  const configured = authConfigured();
  const githubUserId = validGitHubUserId(session?.github_user_id);
  return <AccountCta githubUserId={githubUserId} configured={configured} className="btn btn-primary header-signin-cta" />;
}
