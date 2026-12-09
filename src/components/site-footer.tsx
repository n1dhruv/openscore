import HalftoneWordmarkFooter, { type FooterColumn } from "@/components/ui/halftone-wordmark-footer";

const footerColumns: FooterColumn[] = [
  {
    title: "Navigation",
    links: [
      { label: "Overview", href: "/#top" },
      { label: "Workflow", href: "/#workflow" },
      { label: "How it works", href: "/how-it-works" },
      { label: "Scoring formula", href: "/how-it-works#scoring" },
      { label: "Verification rules", href: "/#integrity" },
    ],
  },
  {
    title: "Scoring",
    links: [
      { label: "Score simulator", href: "/how-it-works#simulator" },
      { label: "Up to 10.0 pts / PR", href: "/how-it-works#scoring" },
      { label: "Six evidence signals", href: "/how-it-works#scoring" },
    ],
  },
  {
    title: "Specification",
    links: [
      { label: "No self-merge credit", href: "/#integrity" },
      { label: "All-time tied rank", href: "/#workflow" },
      { label: "GitHub ID binding", href: "/#integrity" },
    ],
  },
];

const openscorePalette = {
  background: "#000000",
  ink: "#e4e4e4",
  warm: "#39d353",
};

/** Global site footer powered by the interactive halftone wordmark canvas. */
export function SiteFooter() {
  return (
    <HalftoneWordmarkFooter
      wordmark="openscore"
      label="OpenScore"
      meta="Verified Open-Source Competition"
      columns={footerColumns}
      palette={openscorePalette}
      fontFamily="var(--sans)"
      fontWeight={700}
      monoFamily="var(--mono)"
      height="clamp(380px, 42vw, 520px)"
      crop={0.22}
    />
  );
}
