import { SiteHeader } from "@/components/site-header";
import styles from "@/components/scroll-film/scroll-film.module.css";

/** Full-bleed layout for `/` so the scroll film runs seamlessly behind the adaptive floating header. */
export default function LandingLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <div id="landing-header-host" className={styles.headerHost} data-polarity="dark" data-transition="false">
        <SiteHeader
          ctaLabel="Request access with GitHub"
          ctaCompactLabel="Access"
          signedInLabel="Open workspace"
          signedInHref="/app"
        />
      </div>
      <main id="main-content" tabIndex={-1}>{children}</main>
    </>
  );
}
