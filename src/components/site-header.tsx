import Image from "next/image";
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
          <Suspense fallback={<AccountLink githubUserId={null} />}>
            <AccountNavigation />
          </Suspense>
        </div>
      </div>
    </header>
  );
}

async function AccountNavigation() {
  const session = await getSession().catch(() => null);
  const githubUserId = session && /^\d+$/.test(session.github_user_id) ? session.github_user_id : null;
  return <AccountLink githubUserId={githubUserId} />;
}

function AccountLink({ githubUserId }: { githubUserId: string | null }) {
  const signedIn = githubUserId !== null;
  return (
    <Link href={signedIn ? "/profile" : "/sign-in"} prefetch={false} className="btn btn-primary header-signin-cta">
      {signedIn ? (
        <Image
          className="header-avatar"
          src={`https://avatars.githubusercontent.com/u/${githubUserId}?s=160`}
          alt=""
          width={22}
          height={22}
          loading="eager"
        />
      ) : (
        <GitHubIcon />
      )}
      <span>{signedIn ? "My profile" : "Sign in with GitHub"}</span>
    </Link>
  );
}
