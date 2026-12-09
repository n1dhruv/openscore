"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { BrandLockup } from "@/components/brand-wordmark";
import { CloseIcon, MenuIcon, PullRequestIcon } from "@/components/icons";

const navItems = [
  { href: "/#workflow", label: "Workflow" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/how-it-works#scoring", label: "Scoring" },
  { href: "/#integrity", label: "Integrity" },
] as const;

export function SiteHeader() {
  const pathname = usePathname();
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
        <Link className="site-brand" href="/#top">
          <BrandLockup />
        </Link>

        <nav className="site-nav" aria-label="Main navigation">
          {navItems.map(({ href, label }) => {
            const isCurrent = href === "/how-it-works" && pathname === "/how-it-works";
            return (
              <Link
                key={href}
                href={href}
                className="nav-link"
                aria-current={isCurrent ? "page" : undefined}
              >
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="header-actions">
          <Link href="/how-it-works#simulator" className="btn btn-primary header-desktop-cta">
            <PullRequestIcon />
            <span>Score simulator</span>
          </Link>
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
                <BrandLockup />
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

            <div className="mobile-drawer-links">
              {navItems.map(({ href, label }) => {
                const isCurrent = href === "/how-it-works" && pathname === "/how-it-works";
                return (
                  <Link
                    key={href}
                    href={href}
                    className="mobile-drawer-link"
                    aria-current={isCurrent ? "page" : undefined}
                    onClick={() => setDrawerOpen(false)}
                  >
                    {label}
                  </Link>
                );
              })}
            </div>

            <div style={{ marginTop: "auto", display: "grid" }}>
              <Link
                href="/how-it-works#simulator"
                className="btn btn-primary btn-lg"
                onClick={() => setDrawerOpen(false)}
              >
                <PullRequestIcon />
                <span>Score simulator</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
