import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { SignOutButton } from "@/components/auth-buttons";
import { getGitHubActivity, getGitHubUser, GitHubRequestError } from "@/lib/auth/github";
import { getSession, sessionGitHubToken } from "@/lib/auth/session";
import { ContributionCalendar } from "./contribution-calendar";
import { ProfileSkeleton } from "./profile-skeleton";

export const metadata: Metadata = { title: "My GitHub profile", robots: { index: false, follow: false } };

const joinedDate = new Intl.DateTimeFormat("en", { month: "long", year: "numeric", timeZone: "UTC" });

export default function ProfilePage() {
  return (
    <section className="band-section account-section" aria-label="My GitHub profile">
      <div className="wrap">
        <div className="account-profile">
          <Suspense fallback={<ProfileSkeleton />}>
            <ProfileContent />
          </Suspense>
        </div>
      </div>
    </section>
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

  const [profile, activity] = await Promise.allSettled([getGitHubUser(token), getGitHubActivity(token)]);
  if (profile.status === "rejected") {
    if (profile.reason instanceof GitHubRequestError && profile.reason.status === 401) {
      redirect("/?error=expired");
    }
    return (
      <div className="surface-card account-card">
        <h1 className="section-title">My GitHub profile</h1>
        <p className="account-notice" role="alert">GitHub profile data is temporarily unavailable.</p>
        <div className="hero-actions">
          <form action="/profile" method="get">
            <button type="submit" className="btn btn-primary">Try again</button>
          </form>
          <SignOutButton />
        </div>
      </div>
    );
  }

  const user = profile.value;
  if (String(user.id) !== session.github_user_id) redirect("/?error=expired");
  const githubUrl = `https://github.com/${user.login}`;
  const website = user.blog && URL.canParse(user.blog) ? new URL(user.blog) : null;
  const githubActivity = activity.status === "fulfilled" ? activity.value : null;
  const repositories = githubActivity?.repositories;

  return (
    <>
      <div className="surface-card account-card">
        <div className="profile-heading">
          <Image
            className="profile-avatar"
            src={`https://avatars.githubusercontent.com/u/${user.id}?s=160`}
            alt=""
            width={80}
            height={80}
            loading="eager"
          />
          <div>
            <h1 className="section-title">{user.name || user.login}</h1>
            <a className="profile-handle text-green" href={githubUrl}>@{user.login}</a>
          </div>
          <SignOutButton />
        </div>
        {user.bio && <p className="profile-bio">{user.bio}</p>}
        <ul className="profile-meta">
          {user.company && <li>{user.company}</li>}
          {user.location && <li>{user.location}</li>}
          <li>Joined {joinedDate.format(new Date(user.created_at))}</li>
          {website && ["https:", "http:"].includes(website.protocol) && (
            <li><a href={website.href} rel="noreferrer">Website</a></li>
          )}
        </ul>
        <dl className="profile-stats">
          <div><dt>Public repositories</dt><dd>{user.public_repos.toLocaleString("en")}</dd></div>
          <div><dt>Followers</dt><dd>{user.followers.toLocaleString("en")}</dd></div>
          <div><dt>Following</dt><dd>{user.following.toLocaleString("en")}</dd></div>
        </dl>
      </div>
      {githubActivity?.contributions ? (
        <ContributionCalendar contributions={githubActivity.contributions} />
      ) : (
        <div className="surface-card account-card">
          <h2 className="section-title">GitHub contributions</h2>
          <p className="account-notice" role="alert">GitHub contribution data is temporarily unavailable.</p>
          <a className="text-link" href={`${githubUrl}#year-list-container`}>View contributions on GitHub</a>
        </div>
      )}
      <section className="surface-card account-card" aria-labelledby="repositories-heading">
        <div className="profile-repositories-heading">
          <h2 className="section-title" id="repositories-heading">Public repositories</h2>
          <a className="text-link" href={`${githubUrl}?tab=repositories`}>View all on GitHub</a>
        </div>
        {repositories?.length ? (
          <ul className="profile-repositories">
            {repositories.map(({ name, description, primaryLanguage, stargazerCount }) => (
              <li key={name}>
                <a className="profile-repository" href={`${githubUrl}/${encodeURIComponent(name)}`}>
                  <strong>{name}</strong>
                  {description && <span className="profile-repository-description">{description}</span>}
                  <span className="profile-repository-meta">
                    {primaryLanguage && <span>{primaryLanguage.name}</span>}
                    <span>{stargazerCount.toLocaleString("en")} {stargazerCount === 1 ? "star" : "stars"}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="section-sub">
            {repositories ? "No public repositories yet." : "GitHub repository data is temporarily unavailable."}
          </p>
        )}
      </section>
    </>
  );
}
