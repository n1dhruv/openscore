import { GitHubIcon } from "@/components/icons";

export function GitHubSignInButton({ disabled }: { disabled: boolean }) {
  return (
    <form action="/api/auth/github" method="post">
      <button type="submit" className="btn btn-primary btn-lg" disabled={disabled}>
        <GitHubIcon />
        Sign in with GitHub
      </button>
    </form>
  );
}

export function SignOutButton() {
  return (
    <form action="/api/auth/logout" method="post">
      <button type="submit" className="btn btn-secondary">Sign out</button>
    </form>
  );
}
