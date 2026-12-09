import Link from "next/link";
import { BrandLockup } from "@/components/brand-wordmark";
import { GitHubIcon } from "@/components/icons";

/** Minimalist site header pairing the OpenScore brand with the GitHub sign-in CTA. */
export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="wrap site-header-inner">
        <Link className="site-brand" href="/#top">
          <BrandLockup />
        </Link>

        <div className="header-actions">
          <Link href="/sign-in" className="btn btn-primary header-signin-cta">
            <GitHubIcon />
            <span>Sign in with GitHub</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
