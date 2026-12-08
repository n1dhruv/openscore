"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useId, useRef, useState } from "react";
import { AccountLink } from "@/components/account-link";
import { CloseIcon, MenuIcon, MergeForkIcon } from "@/components/icons";

const navItems = [
  { href: "/scoreboard", label: "Scoreboard" },
  { href: "/scoring", label: "How scoring works" },
  { href: "/submit", label: "Submit a PR" },
] as const;

function NavLinksActive() {
  const pathname = usePathname();

  return (
    <>
      {navItems.map(({ href, label }) => {
        const isCurrent = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link key={href} href={href} className="nav-link" aria-current={isCurrent ? "page" : undefined}>
            <span>{label}</span>
            <span className="nav-link-indicator" aria-hidden="true" />
          </Link>
        );
      })}
    </>
  );
}

function NavLinksFallback() {
  return (
    <>
      {navItems.map(({ href, label }) => (
        <Link key={href} href={href} className="nav-link">
          <span>{label}</span>
          <span className="nav-link-indicator" aria-hidden="true" />
        </Link>
      ))}
    </>
  );
}

function MobileDrawerLinks({ onClose }: { onClose: () => void }) {
  const pathname = usePathname();

  return (
    <div className="mobile-drawer-links">
      {navItems.map(({ href, label }) => {
        const isCurrent = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            className="mobile-drawer-link"
            aria-current={isCurrent ? "page" : undefined}
            onClick={onClose}
          >
            <span>{label}</span>
          </Link>
        );
      })}
    </div>
  );
}

export function SiteHeader() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!drawerOpen) return;
    closeRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setDrawerOpen(false);
        toggleRef.current?.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [drawerOpen]);

  function closeDrawer() {
    setDrawerOpen(false);
    toggleRef.current?.focus();
  }

  return (
    <header className="site-header">
      <div className="wrap site-header-inner">
        <Link className="site-brand" href="/">
          <span className="site-brand-mark" aria-hidden="true">
            <MergeForkIcon />
          </span>
          <span>MergeLeague</span>
        </Link>

        <nav className="site-nav" aria-label="Main navigation">
          <Suspense fallback={<NavLinksFallback />}>
            <NavLinksActive />
          </Suspense>
        </nav>

        <div className="header-actions">
          <div className="header-desktop-account">
            <AccountLink />
          </div>
          <button
            ref={toggleRef}
            type="button"
            className="mobile-menu-toggle"
            aria-label="Open navigation menu"
            aria-expanded={drawerOpen}
            aria-controls={drawerId}
            onClick={() => setDrawerOpen(true)}
          >
            <MenuIcon />
          </button>
        </div>
      </div>

      {drawerOpen && (
        <div
          className="mobile-drawer-backdrop"
          onClick={(event) => {
            if (event.target === event.currentTarget) closeDrawer();
          }}
        >
          <div id={drawerId} className="mobile-drawer" role="dialog" aria-modal="true" aria-label="Site navigation">
            <div className="mobile-drawer-top">
              <span className="site-brand">
                <span className="site-brand-mark" aria-hidden="true">
                  <MergeForkIcon />
                </span>
                <span>MergeLeague</span>
              </span>
              <button
                ref={closeRef}
                type="button"
                className="mobile-menu-toggle"
                aria-label="Close navigation menu"
                onClick={closeDrawer}
              >
                <CloseIcon />
              </button>
            </div>
            <Suspense
              fallback={
                <div className="mobile-drawer-links">
                  {navItems.map(({ href, label }) => (
                    <Link key={href} href={href} className="mobile-drawer-link" onClick={closeDrawer}>
                      <span>{label}</span>
                    </Link>
                  ))}
                </div>
              }
            >
              <MobileDrawerLinks onClose={closeDrawer} />
            </Suspense>
            <div style={{ marginTop: "auto", display: "grid", gap: "0.75rem" }}>
              <AccountLink onNavigate={closeDrawer} />
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
