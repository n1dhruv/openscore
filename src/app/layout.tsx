import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Link from "next/link";
import "./globals.css";

const sans = localFont({
  src: "./fonts/Geist-Variable.woff2",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const mono = localFont({
  src: "./fonts/GeistMono-Variable.woff2",
  variable: "--font-geist-mono",
  weight: "100 900",
  preload: false,
});
const pixel = localFont({
  src: "./fonts/GeistPixel-Square.woff2",
  variable: "--font-geist-pixel",
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  title: { default: "MergeLeague — Open-source scoreboard", template: "%s | MergeLeague" },
  description: "Submit your merged GitHub pull requests and see where you rank among open-source contributors.",
  openGraph: {
    title: "MergeLeague",
    description: "The global scoreboard for open-source contributors.",
    type: "website",
  },
};

export const viewport: Viewport = { themeColor: "#10110f" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-type="software" className={`${sans.variable} ${mono.variable} ${pixel.variable}`}>
      <head>
        <meta name="page-type" content="software" />
        <meta name="site-kind" content="software" />
      </head>
      <body>
        <a className="skip-link" href="#main-content">Skip to content</a>
        <header className="site-header wrap">
          <Link className="site-mark" href="/" aria-label="MergeLeague home">
            <span className="merge-mark" aria-hidden="true" />
          </Link>
          <nav aria-label="Main navigation">
            <Link href="/scoreboard">Scoreboard</Link>
            <Link href="/scoring">How scoring works</Link>
            <Link className="button button-outline nav-action" href="/sign-in">Sign in with GitHub</Link>
          </nav>
        </header>
        <main id="main-content" tabIndex={-1}>{children}</main>
        <footer className="site-footer wrap">
          <Link href="/" className="footer-brand">MergeLeague</Link>
          <Link href="/scoring">Scoring rules</Link>
        </footer>
      </body>
    </html>
  );
}
