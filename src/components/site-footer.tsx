import HalftoneWordmarkFooter, { type FooterColumn } from "@/components/ui/halftone-wordmark-footer";

const footerColumns: FooterColumn[] = [
  {
    title: "Platform",
    links: [
      { label: "Overview", href: "/#top" },
      { label: "PR workspace", href: "/app" },
      { label: "Global league", href: "/league" },
      { label: "How it works", href: "/how-it-works" },
    ],
  },
  {
    title: "Verification",
    links: [
      { label: "Scoring formula", href: "/how-it-works#scoring" },
      { label: "Submission workflow", href: "/#workflow" },
      { label: "Verification rules", href: "/#integrity" },
      { label: "GitHub source", href: "https://github.com/n1dhruv/oss_competitor" },
    ],
  },
];

const openscorePalette = {
  background: "#060907",
  ink: "#eef1ef",
  warm: "#39d353",
};

/** Global site footer powered by the interactive halftone wordmark canvas. */
export function SiteFooter() {
  return (
    <HalftoneWordmarkFooter
      wordmark="openscore"
      label="OpenScore"
      meta="Verified open-source competition"
      columns={footerColumns}
      palette={openscorePalette}
      fontFamily="var(--sans)"
      fontWeight={700}
      monoFamily="var(--sans)"
      height="clamp(310px, 32vw, 410px)"
      crop={0.18}
    />
  );
}
