"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, Suspense, useContext, useEffect, useId, useState, type ReactNode } from "react";
import { BrandLockup } from "@/components/brand-wordmark";
import { CloseIcon, MergeForkIcon, PlusIcon, SidebarToggleIcon, StarIcon } from "@/components/icons";
import { deletePrThread, usePrThreads } from "@/lib/pr-threads";
import styles from "./workspace.module.css";

type SidebarContextValue = {
  mobileOpen: boolean;
  openMobile: () => void;
};

const SidebarContext = createContext<SidebarContextValue | null>(null);

/** Render the mobile sidebar trigger inside workspace page top bars. */
export function WorkspaceSidebarTrigger({ showMobileBrand = false }: { showMobileBrand?: boolean }) {
  const ctx = useContext(SidebarContext);
  if (!ctx) return null;

  return (
    <>
      <button
        type="button"
        className={`${styles.iconBtn} ${styles.mobileOnly}`}
        onClick={ctx.openMobile}
        aria-label="Open workspace menu"
        aria-expanded={ctx.mobileOpen}
      >
        <SidebarToggleIcon />
      </button>
      {showMobileBrand && (
        <Link className={`site-brand ${styles.mobileBrand}`} href="/app">
          <BrandLockup />
        </Link>
      )}
    </>
  );
}

function WorkspaceNavLinks({ collapsed, onNavigate }: { collapsed: boolean; onNavigate: () => void }) {
  const pathname = usePathname();
  return (
    <>
      <Link
        href="/app"
        onClick={onNavigate}
        aria-current={pathname === "/app" ? "page" : undefined}
        aria-label="New"
        title={collapsed ? "New" : undefined}
      >
        <PlusIcon />
        <span>New</span>
      </Link>
      <Link
        href="/league"
        prefetch={false}
        onClick={onNavigate}
        aria-current={pathname === "/league" ? "page" : undefined}
        aria-label="League"
        title={collapsed ? "League" : undefined}
      >
        <StarIcon />
        <span>League</span>
      </Link>
    </>
  );
}

function PrThreadsList({ onNavigate }: { onNavigate: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const threads = usePrThreads();

  if (threads.length === 0) {
    return (
      <Link href="/app" onClick={onNavigate} className={styles.sidebarEmptyItem}>
        <span>No inspected PRs yet</span>
      </Link>
    );
  }

  return (
    <ul className={styles.threadList}>
      {threads.map((thread) => {
        const href = `/app/c/${thread.id}`;
        const active = pathname === href;
        const prState = thread.payload.pr.state;

        return (
          <li key={thread.id} className={styles.threadListItem}>
            <Link
              href={href}
              onClick={onNavigate}
              className={styles.threadLink}
              aria-current={active ? "page" : undefined}
              title={`${thread.owner}/${thread.repo} #${thread.number} — ${thread.title}`}
            >
              <span
                className={styles.threadStateDot}
                data-state={prState.toLowerCase()}
                aria-hidden="true"
              />
              <span className={styles.threadText}>
                <span className={styles.threadTitle}>{thread.title}</span>
                <span className={styles.threadMeta}>
                  {thread.owner}/{thread.repo} #{thread.number}
                </span>
              </span>
            </Link>
            <button
              type="button"
              className={styles.threadDeleteBtn}
              aria-label={`Remove ${thread.owner}/${thread.repo} #${thread.number}`}
              title="Delete chat"
              onClick={() => {
                if (deletePrThread(thread.id) && active) router.push("/app");
              }}
            >
              <CloseIcon />
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/** Shared pure-black workspace shell with collapsible 56px rail and permanent PR chat sidebar. */
export function WorkspaceShell({
  accountSlot,
  children,
}: {
  accountSlot: ReactNode;
  children: ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const sidebarId = useId();

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const contextValue: SidebarContextValue = {
    mobileOpen,
    openMobile: () => {
      setCollapsed(false);
      setMobileOpen(true);
    },
  };

  const closeMobile = () => setMobileOpen(false);

  return (
    <SidebarContext.Provider value={contextValue}>
      <div
        className={styles.workspace}
        data-collapsed={collapsed}
        data-mobile-open={mobileOpen}
      >
        <a className="skip-link" href="#workspace-content">
          Skip to content
        </a>

        <div
          className={styles.backdrop}
          aria-hidden="true"
          onClick={closeMobile}
        />

        <aside id={sidebarId} className={styles.sidebar} aria-label="Workspace sidebar">
          <div className={styles.sidebarHeader}>
            {collapsed ? (
              <button
                type="button"
                className={styles.railLogoBtn}
                onClick={() => setCollapsed(false)}
                aria-label="Open sidebar"
                aria-controls={sidebarId}
                aria-expanded={false}
                title="Open sidebar"
              >
                <span className={`site-brand-mark ${styles.railLogoMark}`} aria-hidden="true">
                  <MergeForkIcon />
                </span>
                <span className={styles.railToggleMark} aria-hidden="true">
                  <SidebarToggleIcon />
                </span>
              </button>
            ) : (
              <Link className="site-brand" href="/app" onClick={closeMobile}>
                <BrandLockup />
              </Link>
            )}
            <button
              type="button"
              className={`${styles.iconBtn} ${styles.desktopOnly} ${styles.collapseBtn}`}
              onClick={() => setCollapsed(true)}
              aria-label="Collapse sidebar"
              aria-controls={sidebarId}
              aria-expanded={!collapsed}
              title="Collapse sidebar"
            >
              <SidebarToggleIcon />
            </button>
            <button
              type="button"
              className={`${styles.iconBtn} ${styles.mobileOnly}`}
              onClick={closeMobile}
              aria-label="Close workspace menu"
              aria-controls={sidebarId}
              aria-expanded={mobileOpen}
            >
              <CloseIcon />
            </button>
          </div>

          <nav className={styles.nav} aria-label="Workspace">
            <Suspense
              fallback={
                <>
                  <Link href="/app" aria-label="New" title={collapsed ? "New" : undefined}>
                    <PlusIcon />
                    <span>New</span>
                  </Link>
                  <Link href="/league" prefetch={false} aria-label="League" title={collapsed ? "League" : undefined}>
                    <StarIcon />
                    <span>League</span>
                  </Link>
                </>
              }
            >
              <WorkspaceNavLinks collapsed={collapsed} onNavigate={closeMobile} />
            </Suspense>
          </nav>

          <div className={styles.sidebarSection}>
            <p className={styles.sidebarSectionLabel}>Inspected PRs</p>
            <Suspense
              fallback={
                <Link href="/app" className={styles.sidebarEmptyItem}>
                  <span>No inspected PRs yet</span>
                </Link>
              }
            >
              <PrThreadsList onNavigate={closeMobile} />
            </Suspense>
          </div>

          <div className={styles.account} onClick={closeMobile}>
            {accountSlot}
          </div>
        </aside>

        <div className={styles.mainFrame}>{children}</div>
      </div>
    </SidebarContext.Provider>
  );
}

/** Bottom-left ChatGPT-inspired GitHub contributor card linking to /profile. */
export function WorkspaceProfileLink({
  githubUserId,
  displayName,
  handle,
}: {
  githubUserId: string;
  displayName: string;
  handle: string;
}) {
  const pathname = usePathname();
  const isActive = pathname === "/profile";

  return (
    <Link
      href="/profile"
      prefetch={false}
      className={styles.profilePill}
      aria-current={isActive ? "page" : undefined}
      aria-label={`My profile, ${displayName} (${handle})`}
    >
      <Image
        className={styles.profilePillAvatar}
        src={`https://avatars.githubusercontent.com/u/${githubUserId}?s=160`}
        alt=""
        width={32}
        height={32}
        loading="eager"
        fetchPriority="high"
      />
      <span className={styles.profilePillMeta}>
        <span className={styles.profilePillName}>{displayName}</span>
        <span className={styles.profilePillHandle}>{handle}</span>
      </span>
    </Link>
  );
}
