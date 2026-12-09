import Image from "next/image";
import Link from "next/link";
import { GitHubIcon } from "@/components/icons";

export function validGitHubUserId(id: string | null | undefined) {
  return id && /^\d+$/.test(id) ? id : null;
}

export function GitHubSignInButton({
  disabled = false,
  className = "btn btn-primary btn-lg",
}: {
  disabled?: boolean;
  className?: string;
}) {
  return (
    <form action="/api/auth/github" method="post">
      <button type="submit" className={className} disabled={disabled}>
        <GitHubIcon />
        <span>Sign in with GitHub</span>
      </button>
    </form>
  );
}

export function AccountCta({
  githubUserId,
  configured,
  className = "btn btn-primary btn-lg",
  avatarClassName = "header-avatar",
}: {
  githubUserId: string | null;
  configured: boolean;
  className?: string;
  avatarClassName?: string;
}) {
  const validId = validGitHubUserId(githubUserId);
  if (validId) {
    return (
      <Link href="/profile" prefetch={false} className={className}>
        <Image
          className={avatarClassName}
          src={`https://avatars.githubusercontent.com/u/${validId}?s=160`}
          alt=""
          width={22}
          height={22}
          loading="eager"
        />
        <span>My profile</span>
      </Link>
    );
  }
  return <GitHubSignInButton disabled={!configured} className={className} />;
}

export function SignOutButton() {
  return (
    <form action="/api/auth/logout" method="post">
      <button type="submit" className="btn btn-secondary">Sign out</button>
    </form>
  );
}
