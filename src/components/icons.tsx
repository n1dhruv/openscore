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

export function SidebarToggleIcon({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className} {...props}>
      <rect x="3" y="4" width="18" height="16" rx="2.5" />
      <path d="M9 4v16" />
    </svg>
  );
}

export function SearchIcon({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className} {...props}>
      <circle cx="11" cy="11" r="6.75" />
      <path d="m16 16 4.25 4.25" />
    </svg>
  );
}

export function LockIcon({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className} {...props}>
      <rect x="4.5" y="10.5" width="15" height="9.5" rx="2.25" />
      <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
    </svg>
  );
}

export function ShareIcon({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className} {...props}>
      <path d="M12 3.75v10.5" />
      <path d="m8 7.75 4-4 4 4" />
      <path d="M5 13.75v4.5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4.5" />
    </svg>
  );
}

export function CheckIcon({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className} {...props}>
      <path d="m5 12.5 4.5 4.5 9.5-9.5" />
    </svg>
  );
}

export function ExternalLinkIcon({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className} {...props}>
      <path d="M7 17 17 7" />
      <path d="M9 7h8v8" />
    </svg>
  );
}

export function StarIcon({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className} {...props}>
      <path d="m12 3.25 2.7 5.47 6.05.88-4.38 4.26 1.03 6.02L12 17.04l-5.4 2.84 1.03-6.02-4.38-4.26 6.05-.88L12 3.25Z" />
    </svg>
  );
}

export function LogOutIcon({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className} {...props}>
      <path d="M9 4.5H5.75A1.75 1.75 0 0 0 4 6.25v11.5A1.75 1.75 0 0 0 5.75 19.5H9" />
      <path d="M15.5 16.5 20 12l-4.5-4.5" />
      <path d="M9.5 12H20" />
    </svg>
  );
}

export function UserIcon({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className} {...props}>
      <circle cx="12" cy="8.25" r="3.75" />
      <path d="M5 19.75a7 7 0 0 1 14 0" />
    </svg>
  );
}

export function ShowcaseCardsIcon({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 96 56" width="96" height="56" fill="none" aria-hidden="true" className={className} {...props}>
      <rect x="8" y="13" width="28" height="34" rx="6" transform="rotate(-8 8 13)" fill="#181818" stroke="#2c2c2c" strokeWidth="1.5" />
      <rect x="60" y="9" width="28" height="34" rx="6" transform="rotate(8 60 9)" fill="#181818" stroke="#2c2c2c" strokeWidth="1.5" />
      <rect x="27" y="7" width="42" height="42" rx="8" fill="#1e1e1e" stroke="#343434" strokeWidth="1.5" />
      <circle cx="48" cy="24" r="7" fill="none" stroke="#39d353" strokeWidth="1.6" />
      <path d="M41.5 24h13M48 17c2 2 2 12 0 14M48 17c-2 2-2 12 0 14" stroke="#39d353" strokeWidth="1.4" />
      <path d="M38 39h20" stroke="#737373" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function PlusIcon({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" aria-hidden="true" className={className} {...props}>
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </svg>
  );
}

export function ArrowUpIcon({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className} {...props}>
      <path d="M12 19V5" />
      <path d="m6.5 10.5 5.5-5.5 5.5 5.5" />
    </svg>
  );
}

export function RefreshIcon({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className} {...props}>
      <path d="M21 12a9 9 0 0 0-15.5-6.36L3 8" />
      <path d="M3 3v5h5" />
      <path d="M3 12a9 9 0 0 0 15.5 6.36L21 16" />
      <path d="M16 16h5v5" />
    </svg>
  );
}

export function GitMergeIcon({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className} {...props}>
      <circle cx="18" cy="18" r="2.5" />
      <circle cx="6" cy="6" r="2.5" />
      <path d="M6 21V8.5" />
      <path d="M6 9a9 9 0 0 0 9 9h.5" />
    </svg>
  );
}

export function GitCommitIcon({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className} {...props}>
      <circle cx="12" cy="12" r="3" />
      <path d="M3 12h6" />
      <path d="M15 12h6" />
    </svg>
  );
}

export function MessageSquareIcon({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className} {...props}>
      <path d="M21 14a3 3 0 0 1-3 3H8l-5 4V6a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3z" />
    </svg>
  );
}

export function FileDiffIcon({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className} {...props}>
      <path d="M14 2.75H6.5A1.75 1.75 0 0 0 4.75 4.5v15A1.75 1.75 0 0 0 6.5 21.25h11a1.75 1.75 0 0 0 1.75-1.75V8z" />
      <path d="M14 2.75V8h5.25" />
      <path d="M9.5 13h5" />
      <path d="M12 10.5v5" />
      <path d="M9.5 18h5" />
    </svg>
  );
}

export function IssueCircleIcon({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className} {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" />
    </svg>
  );
}
