import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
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
});
const pixel = localFont({
  src: "./fonts/GeistPixel-Square.woff2",
  variable: "--font-geist-pixel",
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  title: { default: "OpenScore — Open-source scoreboard", template: "%s | OpenScore" },
  description: "Submit your merged GitHub pull requests and see where you rank among open-source contributors.",
  openGraph: {
    title: "OpenScore",
    description: "The global scoreboard for open-source contributors.",
    type: "website",
  },
};

export const viewport: Viewport = { themeColor: "#060907" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-type="software"
      data-scroll-behavior="smooth"
      className={`${sans.variable} ${mono.variable} ${pixel.variable}`}
    >
      <head>
        <meta name="page-type" content="software" />
        <meta name="site-kind" content="software" />
      </head>
      <body>{children}</body>
    </html>
  );
}
