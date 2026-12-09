"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useId, useState, type ReactNode } from "react";
import { BrandLockup } from "@/components/brand-wordmark";
import { CloseIcon, MergeForkIcon, PlusIcon, SidebarToggleIcon } from "@/components/icons";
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

/** Shared pure-black workspace shell with collapsible sidebar and bottom GitHub profile link. */
export function WorkspaceShell({
  accountSlot,
  children,
}: {
  accountSlot: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpenForPath, setMobileOpenForPath] = useState<string | null>(null);
  const mobileOpen = mobileOpenForPath === pathname;
  const sidebarId = useId();

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpenForPath(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const contextValue: SidebarContextValue = {
    mobileOpen,
    openMobile: () => {
      setCollapsed(false);
      setMobileOpenForPath(pathname);
    },
  };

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
          onClick={() => setMobileOpenForPath(null)}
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
              <Link className="site-brand" href="/app">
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
              onClick={() => setMobileOpenForPath(null)}
              aria-label="Close workspace menu"
              aria-controls={sidebarId}
              aria-expanded={mobileOpen}
            >
              <CloseIcon />
            </button>
          </div>

          <nav className={styles.nav} aria-label="Workspace">
            <Link
              href="/app"
              aria-current={pathname === "/app" ? "page" : undefined}
              aria-label="New"
              title={collapsed ? "New" : undefined}
            >
              <PlusIcon />
              <span>New</span>
            </Link>
          </nav>

          <div className={styles.sidebarSection}>
            <p className={styles.sidebarSectionLabel}>Submissions</p>
            <Link href="/app" className={styles.sidebarEmptyItem}>
              <span>No scored PRs yet</span>
            </Link>
          </div>

          <div className={styles.account}>{accountSlot}</div>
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
      />
      <span className={styles.profilePillMeta}>
        <span className={styles.profilePillName}>{displayName}</span>
        <span className={styles.profilePillHandle}>{handle}</span>
      </span>
    </Link>
  );
}
