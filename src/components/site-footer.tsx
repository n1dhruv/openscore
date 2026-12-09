import HalftoneWordmarkFooter, { type FooterColumn } from "@/components/ui/halftone-wordmark-footer";

const footerColumns: FooterColumn[] = [
  {
    title: "Working",
    links: [
      { label: "Overview", href: "/#top" },
      { label: "Contributor flow", href: "/#workflow" },
      { label: "How it works", href: "/how-it-works" },
      { label: "Verification rules", href: "/#integrity" },
    ],
  },
  {
    title: "Specification",
    links: [
      { label: "No self-merge credit", href: "/#integrity" },
      { label: "One global credit per PR", href: "/#integrity" },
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
