import Link from "next/link";
import { Suspense } from "react";
import { BrandLockup } from "@/components/brand-wordmark";
import { GitHubIcon } from "@/components/icons";
import { getSession } from "@/lib/auth/session";

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="wrap site-header-inner">
        <Link className="site-brand" href="/#top">
          <BrandLockup />
        </Link>

        <div className="header-actions">
          <Suspense fallback={<AccountLink signedIn={false} />}>
            <AccountNavigation />
          </Suspense>
        </div>
      </div>
    </header>
  );
}

async function AccountNavigation() {
  const session = await getSession().catch(() => null);
  return <AccountLink signedIn={Boolean(session)} />;
}

function AccountLink({ signedIn }: { signedIn: boolean }) {
  return (
    <Link href={signedIn ? "/profile" : "/sign-in"} prefetch={false} className="btn btn-primary header-signin-cta">
      <GitHubIcon />
      <span>{signedIn ? "My profile" : "Sign in with GitHub"}</span>
    </Link>
  );
}
