"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  CheckIcon,
  CloseIcon,
  ExternalLinkIcon,
  LockIcon,
  LogOutIcon,
  PullRequestIcon,
  SearchIcon,
  ShareIcon,
  StarIcon,
} from "@/components/icons";
import { type ContributionDay } from "@/components/ui/contribution-skyline";
import type { GitHubContributions, GitHubRepository, GitHubUser } from "@/lib/auth/github";
import type { ProfileActivitySummary } from "@/lib/auth/profile-stats";
import { WorkspaceSidebarTrigger } from "../workspace-shell";
import { ProfileActivitySection } from "./activity-section";
import styles from "./profile.module.css";

const joinedFormatter = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export function ProfileView({
  user,
  roleLabel,
  contributions,
  activitySummary,
  repositories,
}: {
  user: GitHubUser;
  roleLabel: string | null;
  contributions: GitHubContributions | null;
  activitySummary: ProfileActivitySummary | null;
  repositories: GitHubRepository[] | null;
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [copied, setCopied] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const privacyRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const githubUrl = `https://github.com/${user.login}`;
  const website = user.blog && URL.canParse(user.blog) ? new URL(user.blog) : null;
  const safeWebsite = website && ["https:", "http:"].includes(website.protocol) ? website : null;
  const displayName = user.name || user.login;

  const trimmedQuery = searchQuery.trim().toLowerCase();
  const filteredRepositories = useMemo(() => {
    if (!repositories) return null;
    if (!trimmedQuery) return repositories;
    return repositories.filter((repo) => {
      const name = repo.name.toLowerCase();
      const desc = repo.description?.toLowerCase() ?? "";
      const lang = repo.primaryLanguage?.name.toLowerCase() ?? "";
      return name.includes(trimmedQuery) || desc.includes(trimmedQuery) || lang.includes(trimmedQuery);
    });
  }, [repositories, trimmedQuery]);

  const calendarDays: ContributionDay[] = useMemo(() => {
    if (!contributions) return [];
    return contributions.contributionCalendar.weeks.flatMap(({ contributionDays }) =>
      contributionDays.map(({ date, contributionCount }) => ({ date, count: contributionCount })),
    );
  }, [contributions]);
  const lastDate = calendarDays.at(-1)?.date;

  useEffect(() => {
    if (!privacyOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (privacyRef.current && !privacyRef.current.contains(event.target as Node)) {
        setPrivacyOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPrivacyOpen(false);
    };
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [privacyOpen]);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function handleShare() {
    try {
      await navigator.clipboard.writeText(githubUrl);
      setCopied(true);
    } catch {
      // Fallback: focus/navigate isn't needed if clipboard is blocked.
    }
  }

  const statItems = [
    {
      value: activitySummary ? activitySummary.total.toLocaleString("en-US") : "—",
      label: "Past year",
    },
    {
      value: contributions ? contributions.totalPullRequestContributions.toLocaleString("en-US") : "—",
      label: "Pull requests",
    },
    {
      value: user.public_repos.toLocaleString("en-US"),
      label: "Public repos",
    },
    {
      value: activitySummary
        ? `${activitySummary.longestStreakDays} ${activitySummary.longestStreakDays === 1 ? "day" : "days"}`
        : user.followers.toLocaleString("en-US"),
      label: activitySummary ? "Longest streak" : "Followers",
    },
    {
      value: activitySummary
        ? `${activitySummary.currentStreakDays} ${activitySummary.currentStreakDays === 1 ? "day" : "days"}`
        : user.following.toLocaleString("en-US"),
      label: activitySummary ? "Current streak" : "Following",
    },
  ];

  return (
    <div className={styles.profileShell}>
      <header className={styles.topBar}>
        <div className={styles.topBarLeft}>
          <WorkspaceSidebarTrigger />
          <label className={styles.searchPill}>
            <SearchIcon />
            <input
              ref={searchInputRef}
              type="search"
              className={styles.searchInput}
              placeholder="Filter repos"
              aria-label="Filter repositories"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                className={styles.searchClear}
                onClick={() => {
                  setSearchQuery("");
                  searchInputRef.current?.focus();
                }}
                aria-label="Clear repository filter"
              >
                <CloseIcon />
              </button>
            )}
          </label>
        </div>

        <div className={styles.topBarActions}>
          <div className={styles.privacyWrap} ref={privacyRef}>
            <button
              type="button"
              className={styles.topAction}
              data-active={privacyOpen}
              aria-expanded={privacyOpen}
              onClick={() => setPrivacyOpen((open) => !open)}
            >
              <LockIcon />
              <span className={styles.topActionLabel}>Private</span>
            </button>
            {privacyOpen && (
              <div className={styles.privacyPopover} role="dialog" aria-label="Profile visibility">
                <p className={styles.privacyPopoverTitle}>Private contributor profile</p>
                <p className={styles.privacyPopoverBody}>
                  Your profile stays private until your first verified pull request is scored on OpenScore.
                </p>
                <Link className={styles.privacyPopoverLink} href="/app" onClick={() => setPrivacyOpen(false)}>
                  <PullRequestIcon />
                  <span>Score a pull request</span>
                </Link>
              </div>
            )}
          </div>

          <button
            type="button"
            className={styles.topAction}
            data-copied={copied}
            onClick={handleShare}
            aria-label={copied ? "Copied GitHub profile link" : "Copy GitHub profile link"}
          >
            {copied ? <CheckIcon /> : <ShareIcon />}
            <span className={styles.topActionLabel}>{copied ? "Copied" : "Share"}</span>
          </button>

          <a className={styles.topAction} href={githubUrl} rel="noreferrer">
            <ExternalLinkIcon />
            <span className={styles.topActionLabel}>GitHub</span>
          </a>

          <form action="/api/auth/logout" method="post">
            <button type="submit" className={styles.topAction}>
              <LogOutIcon />
              <span className={styles.topActionLabel}>Sign out</span>
            </button>
          </form>
        </div>
      </header>

      <main className={styles.content} id="workspace-content" tabIndex={-1}>
        <section className={styles.hero} aria-label="Contributor identity">
          <div className={styles.heroHeader}>
            <div className={styles.avatarFrame}>
              <Image
                className={styles.avatar}
                src={`https://avatars.githubusercontent.com/u/${user.id}?s=160`}
                alt=""
                width={96}
                height={96}
                loading="eager"
                fetchPriority="high"
              />
            </div>

            <div className={styles.identityMeta}>
              <h1 className={styles.displayName}>{displayName}</h1>

              <div className={styles.handleRow}>
                <a className={styles.handle} href={githubUrl} rel="noreferrer">
                  @{user.login}
                </a>
                {roleLabel && <span className={styles.roleBadge}>{roleLabel}</span>}
              </div>

              {user.bio && <p className={styles.bio}>{user.bio}</p>}
            </div>
          </div>

          <ul className={styles.metaRow}>
            {user.company && <li>{user.company}</li>}
            {user.location && <li>{user.location}</li>}
            <li>Joined {joinedFormatter.format(new Date(user.created_at))}</li>
            {safeWebsite && (
              <li>
                <a href={safeWebsite.href} rel="noreferrer">
                  Website
                </a>
              </li>
            )}
          </ul>

          <dl className={styles.statPill} aria-label="Contributor metrics">
            {statItems.map((item) => (
              <div className={styles.statItem} key={item.label}>
                <dd className={styles.statValue}>{item.value}</dd>
                <dt className={styles.statLabel}>{item.label}</dt>
              </div>
            ))}
          </dl>
        </section>

        <ProfileActivitySection
          githubUrl={githubUrl}
          contributions={contributions}
          activitySummary={activitySummary}
          calendarDays={calendarDays}
          lastDate={lastDate}
        />

        <section className={styles.section} aria-labelledby="showcase-heading">
          <div className={styles.sectionHeader}>
            <div className={styles.sectionHeadingGroup}>
              <h2 className={styles.sectionTitle} id="showcase-heading">
                Showcase
              </h2>
              {repositories && (
                <span className={styles.sectionMeta}>
                  {repositories.length} recent public {repositories.length === 1 ? "repo" : "repos"}
                </span>
              )}
            </div>
            <a className={styles.sectionLink} href={`${githubUrl}?tab=repositories`} rel="noreferrer">
              <span>View all on GitHub</span>
              <ExternalLinkIcon />
            </a>
          </div>

          <div className={styles.showcaseCard}>
            {filteredRepositories && filteredRepositories.length > 0 ? (
              <>
                <ul className={styles.repoGrid}>
                  {filteredRepositories.map(({ name, description, primaryLanguage, stargazerCount }) => (
                    <li key={name}>
                      <a
                        className={styles.repoCard}
                        href={`${githubUrl}/${encodeURIComponent(name)}`}
                        rel="noreferrer"
                      >
                        <div>
                          <div className={styles.repoCardTop}>
                            <strong className={styles.repoName}>{name}</strong>
                            <ExternalLinkIcon className={styles.repoExternal} />
                          </div>
                          {description && <p className={styles.repoDescription}>{description}</p>}
                        </div>
                        <div className={styles.repoMeta}>
                          {primaryLanguage && (
                            <span className={styles.repoLang}>
                              <span className={styles.repoLangDot} aria-hidden="true" />
                              <span>{primaryLanguage.name}</span>
                            </span>
                          )}
                          <span className={styles.repoStars}>
                            <StarIcon />
                            <span>{stargazerCount.toLocaleString("en-US")}</span>
                          </span>
                        </div>
                      </a>
                    </li>
                  ))}
                </ul>

                <div className={styles.showcaseFooter}>
                  <p className={styles.showcasePrompt}>
                    Submit a merged pull request to verify and feature your OpenScore breakdown.
                  </p>
                  <Link href="/app" className={styles.showcasePillBtn}>
                    <PullRequestIcon />
                    <span>Score a PR</span>
                  </Link>
                </div>
              </>
            ) : trimmedQuery ? (
              <div className={styles.showcaseEmpty}>
                <PullRequestIcon />
                <p className={styles.showcaseEmptyTitle}>
                  No repositories match &ldquo;{searchQuery.trim()}&rdquo;
                </p>
                <button
                  type="button"
                  className={styles.showcasePillBtn}
                  onClick={() => setSearchQuery("")}
                >
                  Clear filter
                </button>
              </div>
            ) : (
              <div className={styles.showcaseEmpty}>
                <PullRequestIcon />
                <p className={styles.showcaseEmptyTitle}>
                  {repositories
                    ? "Feature open-source repositories and scored PRs on your profile"
                    : "GitHub repository data is temporarily unavailable"}
                </p>
                <Link href="/app" className={styles.showcasePillBtn}>
                  <PullRequestIcon />
                  <span>Score a pull request</span>
                </Link>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
