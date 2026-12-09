import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

export function MergeForkIcon({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true" className={className} {...props}>
      <rect x="3" y="3" width="4" height="4" fill="currentColor" />
      <rect x="17" y="3" width="4" height="4" fill="currentColor" />
      <rect x="7" y="7" width="3" height="3" fill="currentColor" opacity="0.85" />
      <rect x="14" y="7" width="3" height="3" fill="currentColor" opacity="0.85" />
      <rect x="10" y="10" width="4" height="4" fill="currentColor" />
      <rect x="10" y="14" width="4" height="7" fill="currentColor" />
    </svg>
  );
}

export function CheckShieldIcon({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true" className={className} {...props}>
      <path d="M12 2.75 4.75 6v5.5c0 4.65 3.1 8.85 7.25 10.1 4.15-1.25 7.25-5.45 7.25-10.1V6L12 2.75Z" />
      <path d="m8.75 12.25 2.25 2.25 4.5-4.5" />
    </svg>
  );
}

export function PendingClockIcon({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="square" aria-hidden="true" className={className} {...props}>
      <circle cx="12" cy="12" r="8.75" />
      <path d="M12 7.5v4.75l3.25 2" />
    </svg>
  );
}

export function IneligibleSlashIcon({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="square" aria-hidden="true" className={className} {...props}>
      <circle cx="12" cy="12" r="8.75" />
      <path d="M6.25 17.75 17.75 6.25" />
    </svg>
  );
}

export function MenuIcon({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="square" aria-hidden="true" className={className} {...props}>
      <path d="M4 7h16" />
      <path d="M4 12h16" />
      <path d="M4 17h16" />
    </svg>
  );
}

export function CloseIcon({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="square" aria-hidden="true" className={className} {...props}>
      <path d="M5 5 19 19" />
      <path d="M19 5 5 19" />
    </svg>
  );
}

export function PullRequestIcon({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="square" aria-hidden="true" className={className} {...props}>
      <circle cx="6.5" cy="6.5" r="2.25" />
      <circle cx="6.5" cy="17.5" r="2.25" />
      <circle cx="17.5" cy="17.5" r="2.25" />
      <path d="M6.5 8.75v6.5" />
      <path d="M13 6.5h2.5a2 2 0 0 1 2 2v6.75" />
      <path d="m14.5 4.75-2 1.75 2 1.75" />
    </svg>
  );
}

export function MouseScrollIcon({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 36" width="24" height="36" fill="none" aria-hidden="true" className={className} {...props}>
      <rect x="2" y="2" width="20" height="32" rx="10" stroke="currentColor" strokeWidth="1.6" />
      <rect className="mouse-wheel-dot" x="10.5" y="8" width="3" height="6" rx="1.5" fill="var(--green)" />
    </svg>
  );
}

export function GitHubIcon({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true" className={className} {...props}>
      <path d="M12 2C6.475 2 2 6.475 2 12a9.994 9.994 0 0 0 6.838 9.488c.5.087.687-.213.687-.476 0-.237-.013-1.024-.013-1.862-2.512.463-3.162-.612-3.362-1.175-.113-.287-.6-1.175-1.025-1.412-.35-.188-.85-.65-.013-.663.788-.012 1.35.725 1.538 1.025.9 1.512 2.337 1.087 2.912.825.088-.65.35-1.087.638-1.337-2.225-.25-4.55-1.113-4.55-4.938 0-1.088.387-1.987 1.025-2.688-.1-.25-.45-1.275.1-2.65 0 0 .837-.262 2.75 1.025a9.28 9.28 0 0 1 2.5-.337c.85 0 1.7.112 2.5.337 1.912-1.3 2.75-1.025 2.75-1.025.55 1.375.2 2.4.1 2.65.637.7 1.025 1.588 1.025 2.688 0 3.837-2.338 4.687-4.563 4.937.363.313.675.913.675 1.85 0 1.338-.012 2.413-.012 2.75 0 .263.187.575.687.475A10.004 10.004 0 0 0 22 12c0-5.525-4.475-10-10-10Z" />
    </svg>
  );
}
