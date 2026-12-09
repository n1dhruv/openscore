import { MergeForkIcon } from "@/components/icons";

/** Shared two-tone OpenScore brand wordmark used across hero, header, and footer. */
export function BrandWordmark() {
  return (
    <>
      <span className="text-white">Open</span>
      <span className="text-green">Score</span>
    </>
  );
}

/** Brand icon mark paired with the two-tone OpenScore wordmark. */
export function BrandLockup() {
  return (
    <>
      <span className="site-brand-mark" aria-hidden="true">
        <MergeForkIcon />
      </span>
      <span>
        <BrandWordmark />
      </span>
    </>
  );
}
