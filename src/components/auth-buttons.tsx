import Image from "next/image";
import Link from "next/link";
import { GitHubIcon } from "@/components/icons";
import { authConfigured } from "@/lib/auth/config";
import { getSession } from "@/lib/auth/session";

function validGitHubUserId(id: string | null | undefined) {
  return id && /^\d+$/.test(id) ? id : null;
}

export function GitHubSignInButton({
  disabled = false,
  className = "btn btn-primary btn-lg",
  label = "Sign in with GitHub",
  compactLabel,
}: {
  disabled?: boolean;
  className?: string;
  label?: string;
  compactLabel?: string;
}) {
  return (
    <form action="/api/auth/github" method="post">
      <button
        type="submit"
        className={className}
        disabled={disabled}
        aria-label={label}
        title={label}
      >
        <GitHubIcon />
        {compactLabel ? (
          <span>
            <span className="cta-label-full">{label}</span>
            <span className="cta-label-compact">{compactLabel}</span>
          </span>
        ) : (
          <span>{label}</span>
        )}
      </button>
    </form>
  );
}

export function AccountCta({
  githubUserId,
  configured,
  className = "btn btn-primary btn-lg",
  avatarClassName = "header-avatar",
  label = "Sign in with GitHub",
  compactLabel,
  signedInLabel = "My profile",
  signedInHref = "/profile",
}: {
  githubUserId: string | null;
  configured: boolean;
  className?: string;
  avatarClassName?: string;
  label?: string;
  compactLabel?: string;
  signedInLabel?: string;
  signedInHref?: string;
}) {
  const validId = validGitHubUserId(githubUserId);
  if (validId) {
    return (
      <Link href={signedInHref} prefetch={false} className={className}>
        <Image
          className={avatarClassName}
          src={`https://avatars.githubusercontent.com/u/${validId}?s=160`}
          alt=""
          width={22}
          height={22}
          loading="eager"
          fetchPriority="high"
        />
        <span>{signedInLabel}</span>
      </Link>
    );
  }
  return (
    <GitHubSignInButton
      disabled={!configured}
      className={className}
      label={label}
      compactLabel={compactLabel}
    />
  );
}

export async function SessionAccountCta({
  className,
  label,
  compactLabel,
  signedInLabel,
  signedInHref,
}: {
  className?: string;
  label?: string;
  compactLabel?: string;
  signedInLabel?: string;
  signedInHref?: string;
}) {
  const session = await getSession().catch(() => null);
  return (
    <AccountCta
      githubUserId={session?.github_user_id ?? null}
      configured={authConfigured()}
      className={className}
      label={label}
      compactLabel={compactLabel}
      signedInLabel={signedInLabel}
      signedInHref={signedInHref}
    />
  );
}

export function SignOutButton() {
  return (
    <form action="/api/auth/logout" method="post">
      <button type="submit" className="btn btn-secondary">Sign out</button>
    </form>
  );
}
