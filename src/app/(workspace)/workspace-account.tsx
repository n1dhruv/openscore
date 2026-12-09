import { GitHubSignInButton } from "@/components/auth-buttons";
import { authConfigured } from "@/lib/auth/config";
import { getCachedGitHubUser } from "@/lib/auth/profile-data";
import { getSession, sessionGitHubToken } from "@/lib/auth/session";
import { WorkspaceProfileLink } from "./workspace-shell";
import styles from "./workspace.module.css";

function validGitHubUserId(id: string | null | undefined) {
  return id && /^\d+$/.test(id) ? id : null;
}

export function WorkspaceAccountFallback() {
  return (
    <div className={styles.profilePillSkeleton} aria-hidden="true">
      <span className={styles.profilePillSkeletonCircle} />
      <span className={styles.profilePillSkeletonLines}>
        <span className={styles.profilePillSkeletonLine} style={{ width: "68%" }} />
        <span className={styles.profilePillSkeletonLine} style={{ width: "48%" }} />
      </span>
    </div>
  );
}

export async function WorkspaceAccountSlot() {
  const session = await getSession().catch(() => null);
  const configured = authConfigured();
  const githubUserId = validGitHubUserId(session?.github_user_id);

  if (!session || !githubUserId) {
    return <GitHubSignInButton disabled={!configured} className="btn btn-secondary" />;
  }

  let displayName = "My profile";
  let handle = "GitHub account";

  try {
    const token = sessionGitHubToken(session);
    const user = await getCachedGitHubUser(token);
    if (String(user.id) === githubUserId) {
      displayName = user.name || user.login;
      handle = `@${user.login}`;
    }
  } catch {
    // Keep the signed-in profile link usable even if GitHub temporarily fails.
  }

  return (
    <WorkspaceProfileLink
      githubUserId={githubUserId}
      displayName={displayName}
      handle={handle}
    />
  );
}
