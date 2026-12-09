import styles from "./profile.module.css";

/** Skeleton placeholder matching the ChatGPT-inspired workspace profile layout. */
export function ProfileSkeleton() {
  return (
    <div className={styles.content} role="status" aria-busy="true">
      <span className="sr-only">Loading your GitHub profile…</span>
      <div className={styles.skeleton} aria-hidden="true">
        <span className={`${styles.skeletonBlock} ${styles.skeletonAvatar}`} />
        <span className={`${styles.skeletonBlock} ${styles.skeletonName}`} />
        <span className={`${styles.skeletonBlock} ${styles.skeletonHandle}`} />
        <span className={`${styles.skeletonBlock} ${styles.skeletonStatPill}`} />
        <span className={`${styles.skeletonBlock} ${styles.skeletonSectionHeader}`} />
        <span className={`${styles.skeletonBlock} ${styles.skeletonShowcase}`} />
        <span className={`${styles.skeletonBlock} ${styles.skeletonSectionHeader}`} />
        <span className={`${styles.skeletonBlock} ${styles.skeletonActivityGrid}`} />
      </div>
    </div>
  );
}
