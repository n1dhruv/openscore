import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { SignOutButton } from "@/components/auth-buttons";
import { getGitHubActivity, GitHubRequestError } from "@/lib/auth/github";
import { skillLevels } from "@/lib/auth/onboarding";
import { getCachedGitHubUser } from "@/lib/auth/profile-data";
import { summarizeContributionActivity } from "@/lib/auth/profile-stats";
import { getSession, sessionGitHubToken } from "@/lib/auth/session";
import { WorkspaceSidebarTrigger } from "../workspace-shell";
import { ProfileSkeleton } from "./profile-skeleton";
import { ProfileView } from "./profile-view";
import styles from "./profile.module.css";

export const metadata: Metadata = {
  title: "My profile",
  robots: { index: false, follow: false },
};

export default function ProfilePage() {
  return (
    <Suspense fallback={<ProfileSkeleton />}>
      <ProfileContent />
    </Suspense>
  );
}

async function ProfileContent() {
  const session = await getSession();
  if (!session) redirect("/");
  if (!session.onboarded) redirect("/onboarding");

  let token: string;
  try {
    token = sessionGitHubToken(session);
  } catch {
    redirect("/?error=expired");
  }

  const [profile, activity] = await Promise.allSettled([
    getCachedGitHubUser(token),
    getGitHubActivity(token),
  ]);

  if (profile.status === "rejected") {
    if (profile.reason instanceof GitHubRequestError && profile.reason.status === 401) {
      redirect("/?error=expired");
    }
    return (
      <div className={styles.profileShell}>
        <header className={styles.topBar}>
          <div className={styles.topBarLeft}>
            <WorkspaceSidebarTrigger showMobileBrand />
          </div>
        </header>
        <main className={styles.content} id="workspace-content" tabIndex={-1}>
          <div className={styles.noticeCard}>
            <h1>My profile</h1>
            <p role="alert">GitHub profile data is temporarily unavailable.</p>
            <div className={styles.noticeActions}>
              <form action="/profile" method="get">
                <button type="submit" className="btn btn-primary">
                  Try again
                </button>
              </form>
              <SignOutButton />
            </div>
          </div>
        </main>
      </div>
    );
  }

  const user = profile.value;
  if (String(user.id) !== session.github_user_id) redirect("/?error=expired");

  const githubActivity = activity.status === "fulfilled" ? activity.value : null;
  const contributions = githubActivity?.contributions ?? null;
  const activitySummary = contributions ? summarizeContributionActivity(contributions) : null;
  const repositories = githubActivity?.repositories ?? null;
  const matchedSkill = skillLevels.find((option) => option.value === session.skill_level);

  return (
    <ProfileView
      user={user}
      roleLabel={matchedSkill?.label ?? null}
      contributions={contributions}
      activitySummary={activitySummary}
      repositories={repositories}
    />
  );
}
