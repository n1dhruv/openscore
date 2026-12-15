"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { GitHubMarkdown } from "@/components/github-markdown";
import {
  CheckIcon,
  CheckShieldIcon,
  ExternalLinkIcon,
  FileDiffIcon,
  GitCommitIcon,
  GitMergeIcon,
  IssueCircleIcon,
  MessageSquareIcon,
  PlusIcon,
  PullRequestIcon,
  RefreshIcon,
} from "@/components/icons";
import { updatePrThreadEvaluation, usePrThreads } from "@/lib/pr-threads";
import type {
  FetchedPrPayload,
  PrActor,
  PrCommentItem,
  PrReactionSummary,
  PrReviewItem,
} from "@/lib/pr-types";
import { WorkspaceSidebarTrigger } from "../../../workspace-shell";
import { PrScorePreviewCard } from "./pr-score-preview";
import styles from "./pr-thread.module.css";

type InspectorTab = "conversation" | "issues" | "commits" | "checks" | "files" | "repo";

const dateTimeFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

const shortDateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

function formatDateTime(iso: string) {
  const ms = Date.parse(iso);
  return Number.isFinite(ms) ? dateTimeFormatter.format(new Date(ms)) : iso;
}

function formatShortDate(iso: string) {
  const ms = Date.parse(iso);
  return Number.isFinite(ms) ? shortDateFormatter.format(new Date(ms)) : iso;
}

function ActorLink({ actor }: { actor: PrActor }) {
  return (
    <a className={styles.actorInline} href={actor.url} target="_blank" rel="noreferrer">
      {actor.avatarUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img className={styles.miniAvatar} src={actor.avatarUrl} alt="" width={20} height={20} loading="lazy" referrerPolicy="no-referrer" />
      )}
      <span>@{actor.login}</span>
    </a>
  );
}

function ReactionsBar({ reactions }: { reactions: PrReactionSummary | null }) {
  if (!reactions || reactions.totalCount <= 0) return null;
  const entries = [
    ["+1", reactions.plusOne],
    ["-1", reactions.minusOne],
    ["Laugh", reactions.laugh],
    ["Hooray", reactions.hooray],
    ["Confused", reactions.confused],
    ["Heart", reactions.heart],
    ["Rocket", reactions.rocket],
    ["Eyes", reactions.eyes],
  ].filter(([, count]) => Number(count) > 0);

  if (entries.length === 0) return null;

  return (
    <div className={styles.reactionsRow}>
      {entries.map(([label, count]) => (
        <span key={label} className={styles.reactionChip}>
          <span>{label}</span>
          <strong>{count}</strong>
        </span>
      ))}
    </div>
  );
}

function GitHubCommentBox({
  comment,
  actionLabel = "commented",
}: {
  comment: PrCommentItem;
  actionLabel?: string;
}) {
  return (
    <article className={styles.commentBox}>
      <header className={styles.commentBoxHeader}>
        <div className={styles.commentAuthorGroup}>
          {comment.author.avatarUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              className={styles.commentAvatar}
              src={comment.author.avatarUrl}
              alt=""
              width={28}
              height={28}
              loading="lazy"
              referrerPolicy="no-referrer"
            />
          )}
          <a className={styles.actorInline} href={comment.author.url} target="_blank" rel="noreferrer">
            @{comment.author.login}
          </a>
          {comment.author.association && comment.author.association !== "NONE" && (
            <span className={styles.assocBadge}>{comment.author.association.toLowerCase()}</span>
          )}
          <span>
            {actionLabel} on{" "}
            <a href={comment.url} target="_blank" rel="noreferrer">
              {formatDateTime(comment.createdAt)}
            </a>
          </span>
        </div>
      </header>
      <div className={styles.commentBoxBody}>
        <GitHubMarkdown content={comment.body} emptyLabel="Empty comment." />
      </div>
      <ReactionsBar reactions={comment.reactions} />
    </article>
  );
}

function PatchLines({ patch }: { patch: string }) {
  const lines = patch.split("\n");
  return (
    <pre className={styles.diffPre}>
      <code>
        {lines.map((line, index) => {
          const cls = line.startsWith("+")
            ? styles.diffLineAdd
            : line.startsWith("-")
              ? styles.diffLineDel
              : line.startsWith("@@")
                ? styles.diffLineHunk
                : styles.diffLineCtx;
          return (
            <span key={index} className={cls}>
              {line || " "}
            </span>
          );
        })}
      </code>
    </pre>
  );
}

function ReviewBox({ review }: { review: PrReviewItem }) {
  const stateLower = review.state.toLowerCase();
  const stateLabel =
    review.state === "APPROVED"
      ? "approved these changes"
      : review.state === "CHANGES_REQUESTED"
        ? "requested changes"
        : review.state === "DISMISSED"
          ? "review dismissed"
          : "reviewed";

  return (
    <article className={styles.commentBox}>
      <header className={styles.commentBoxHeader}>
        <div className={styles.commentAuthorGroup}>
          {review.author.avatarUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              className={styles.commentAvatar}
              src={review.author.avatarUrl}
              alt=""
              width={28}
              height={28}
              loading="lazy"
              referrerPolicy="no-referrer"
            />
          )}
          <a className={styles.actorInline} href={review.author.url} target="_blank" rel="noreferrer">
            @{review.author.login}
          </a>
          <span className={styles.reviewStateBadge} data-state={stateLower}>
            {review.state}
          </span>
          <span>
            {stateLabel} on{" "}
            <a href={review.url} target="_blank" rel="noreferrer">
              {formatDateTime(review.submittedAt)}
            </a>
          </span>
        </div>
      </header>

      {review.body.trim() && (
        <div className={styles.commentBoxBody}>
          <GitHubMarkdown content={review.body} />
        </div>
      )}

      {review.inlineComments.length > 0 && (
        <div className={styles.inlineCommentsStack}>
          {review.inlineComments.map((ic) => (
            <div key={ic.id} className={styles.inlineCommentCard}>
              <div className={styles.inlineCommentPath}>
                <span>
                  {ic.path}
                  {ic.line ? `:${ic.line}` : ""}
                </span>
                <a href={ic.url} target="_blank" rel="noreferrer">
                  View on GitHub
                </a>
              </div>
              {ic.diffHunk && <PatchLines patch={ic.diffHunk} />}
              <div className={styles.inlineCommentBody}>
                <GitHubMarkdown content={ic.body} />
              </div>
            </div>
          ))}
        </div>
      )}
    </article>
  );
}

function sourceLabel(source: "closing_reference" | "timeline" | "pr_text") {
  if (source === "closing_reference") return "Closing reference";
  if (source === "timeline") return "Timeline cross-ref";
  return "Referenced in PR";
}

function eventLabel(event: string) {
  switch (event) {
    case "labeled":
      return "added label";
    case "unlabeled":
      return "removed label";
    case "review_requested":
      return "requested review from";
    case "review_request_removed":
      return "removed review request for";
    case "cross-referenced":
      return "cross-referenced";
    case "connected":
      return "linked issue";
    case "merged":
      return "merged";
    case "closed":
      return "closed this pull request";
    case "reopened":
      return "reopened this pull request";
    case "ready_for_review":
      return "marked this pull request as ready for review";
    case "convert_to_draft":
      return "marked this pull request as draft";
    case "head_ref_force_pushed":
      return "force-pushed the branch";
    default:
      return event.replace(/_/g, " ");
  }
}

const emptySubscribe = () => () => {};
const getClientTrue = () => true;
const getServerFalse = () => false;

export function PrThreadView() {
  const params = useParams<{ id: string }>();
  const hydrated = useSyncExternalStore(emptySubscribe, getClientTrue, getServerFalse);
  const threads = usePrThreads();
  const thread = threads.find((item) => item.id === params.id) ?? null;

  const [activeTab, setActiveTab] = useState<InspectorTab>("conversation");
  const [refreshing, setRefreshing] = useState(false);
  const [refreshError, setRefreshError] = useState<string | null>(null);
  const [refreshNotice, setRefreshNotice] = useState<string | null>(null);
  const [snapshotAt, setSnapshotAt] = useState<string | null>(null);

  if (!hydrated) {
    return (
      <div className={styles.shell}>
        <div className={styles.topBar}>
          <div className={styles.topBarLeft}>
            <WorkspaceSidebarTrigger showMobileBrand />
          </div>
        </div>
        <main className={styles.main} id="workspace-content" tabIndex={-1}>
          <div className={styles.emptyStateCard} role="status" aria-busy="true">
            Loading PR chat…
          </div>
        </main>
      </div>
    );
  }

  if (!thread) {
    return (
      <div className={styles.shell}>
        <div className={styles.topBar}>
          <div className={styles.topBarLeft}>
            <WorkspaceSidebarTrigger showMobileBrand />
          </div>
        </div>
        <main className={styles.main} id="workspace-content" tabIndex={-1}>
          <div className={styles.notFoundCard}>
            <h1>PR chat not found</h1>
            <p>
              PR chats are saved in the browser where you opened them.
            </p>
            <div>
              <Link href="/app" className="btn btn-primary">
                <PlusIcon />
                <span>Inspect a pull request</span>
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const snapshot = thread.history.find((entry) => entry.evaluatedAt === snapshotAt)?.payload;
  const payload = snapshot ?? thread.payload;
  const { pr, repository, linkedIssues, commits, files, checkRuns, timeline } = payload;

  async function handleReevaluate() {
    if (refreshing || !thread) return;
    setRefreshing(true);
    setRefreshError(null);
    setRefreshNotice(null);
    try {
      const response = await fetch("/api/pr/inspect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: thread.canonicalUrl }),
      });
      const data = (await response.json().catch(() => null)) as
        | (FetchedPrPayload & { error?: never })
        | { error?: string }
        | null;

      if (!response.ok || !data || "error" in data || !("pr" in data)) {
        const message =
          (data && "error" in data && typeof data.error === "string" && data.error) ||
          "Could not re-fetch pull request details from GitHub.";
        setRefreshError(message);
        return;
      }

      if (!updatePrThreadEvaluation(thread.id, data)) {
        setRefreshError("This browser could not save the refreshed snapshot. Check your storage settings and try again.");
        return;
      }
      setSnapshotAt(null);
      setRefreshNotice(`Re-fetched live from GitHub at ${formatDateTime(data.fetchedAt)}.`);
    } catch {
      setRefreshError("Network error while re-fetching from GitHub.");
    } finally {
      setRefreshing(false);
    }
  }

  const openingComment: PrCommentItem = {
    id: `pr-open-${pr.id}`,
    url: pr.url,
    author: pr.author,
    body: pr.body,
    createdAt: pr.createdAt,
    updatedAt: pr.updatedAt,
    reactions: pr.reactions,
  };

  const langColors = ["#39d353", "#60a5fa", "#f59e0b", "#a855f7", "#f472b6", "#94a3b8"];

  return (
    <div className={styles.shell}>
      <div className={styles.topBar}>
        <div className={styles.topBarLeft}>
          <WorkspaceSidebarTrigger />
          <a className={styles.topRef} href={pr.url} target="_blank" rel="noreferrer">
            {repository.nameWithOwner} #{pr.number}
          </a>
        </div>

        <div className={styles.topActions}>
          <button
            type="button"
            className={`${styles.actionBtn} ${styles.actionBtnPrimary}`}
            onClick={handleReevaluate}
            disabled={refreshing}
          >
            <RefreshIcon className={refreshing ? styles.spinning : undefined} />
            <span>{refreshing ? "Refreshing…" : "Refresh from GitHub"}</span>
          </button>

          <a className={styles.actionBtn} href={pr.url} target="_blank" rel="noreferrer">
            <ExternalLinkIcon />
            <span className={styles.actionBtnLabel}>GitHub</span>
          </a>

          <Link className={styles.actionBtn} href="/app">
            <PlusIcon />
            <span className={styles.actionBtnLabel}>New</span>
          </Link>
        </div>
      </div>

      <main className={styles.main} id="workspace-content" tabIndex={-1}>
        <div className={styles.userBubbleRow}>
          <div className={styles.userBubble}>
            <a className={styles.userBubbleUrl} href={thread.canonicalUrl} target="_blank" rel="noreferrer">
              {thread.canonicalUrl}
            </a>
            <span className={styles.userBubbleMeta}>
              Fetched {formatDateTime(payload.fetchedAt)} · {thread.history.length}{" "}
              {thread.history.length === 1 ? "snapshot" : "snapshots"} saved locally
            </span>
          </div>
        </div>

        {refreshError && (
          <div className={styles.errorBanner} role="alert">
            {refreshError}
          </div>
        )}

        {refreshNotice && (
          <div className={styles.statusBanner} role="status">
            {refreshNotice}
          </div>
        )}

        {snapshot && (
          <div className={styles.statusBanner}>
            Viewing the snapshot from {formatDateTime(snapshot.fetchedAt)}.{" "}
            <button type="button" className={styles.actionBtn} onClick={() => setSnapshotAt(null)}>
              View latest
            </button>
          </div>
        )}

        {(payload.warnings?.length ?? 0) > 0 && (
          <div className={styles.statusBanner}>
            <p>Some GitHub details may be incomplete.</p>
            <ul>{payload.warnings?.map((warning) => <li key={warning}>{warning}</li>)}</ul>
          </div>
        )}

        <section className={styles.prHeaderCard} aria-label="Pull request summary">
          <div className={styles.prTitleRow}>
            <h1 className={styles.prTitle}>{pr.title}</h1>
            <span className={styles.prNumber}>#{pr.number}</span>
          </div>

          <div className={styles.prBadgesRow}>
            <span className={styles.statePill} data-state={pr.state.toLowerCase()}>
              {pr.state === "MERGED" ? <GitMergeIcon /> : <PullRequestIcon />}
              <span>{pr.isDraft ? "Draft" : pr.state === "MERGED" ? "Merged" : pr.state === "OPEN" ? "Open" : "Closed"}</span>
            </span>

            <span className={styles.branchRef}>
              <span className={styles.branchPill} title={pr.headRepoFullName ? `${pr.headRepoFullName}:${pr.headRef}` : pr.headRef}>
                {pr.headRepoFullName && pr.headRepoFullName !== repository.nameWithOwner
                  ? `${pr.headRepoFullName.split("/")[0]}:${pr.headRef}`
                  : pr.headRef}
              </span>
              <span aria-hidden="true">→</span>
              <span className={styles.branchPill}>{pr.baseRef}</span>
            </span>
          </div>

          <div className={styles.prSummaryStats}>
            <span>
              Opened by <ActorLink actor={pr.author} /> on {formatShortDate(pr.createdAt)}
            </span>
            {pr.merged && pr.mergedBy && pr.mergedAt && (
              <span>
                Merged by <ActorLink actor={pr.mergedBy} /> on {formatShortDate(pr.mergedAt)}
              </span>
            )}
            <span>{pr.commitsCount} commits</span>
            <span>{pr.changedFilesCount} files changed</span>
            <span>
              <span className={styles.diffPlus}>+{pr.additions.toLocaleString("en-US")}</span>{" "}
              <span className={styles.diffMinus}>-{pr.deletions.toLocaleString("en-US")}</span>
            </span>
          </div>

          {(pr.labels.length > 0 || pr.milestone || pr.assignees.length > 0 || pr.requestedReviewers.length > 0) && (
            <div className={styles.prTagsRow}>
              {pr.labels.map((label) => (
                <span key={label.name} className={styles.labelChip} title={label.description ?? undefined}>
                  <span className={styles.labelDot} style={{ backgroundColor: `#${label.color}` }} />
                  <span>{label.name}</span>
                </span>
              ))}
              {pr.milestone && (
                <a className={styles.labelChip} href={pr.milestone.url} target="_blank" rel="noreferrer">
                  Milestone: {pr.milestone.title}
                </a>
              )}
              {pr.assignees.map((assignee) => (
                <span key={assignee.login} className={styles.labelChip}>
                  Assignee: @{assignee.login}
                </span>
              ))}
              {pr.requestedReviewers.map((reviewer) => (
                <span key={reviewer.login} className={styles.labelChip}>
                  Reviewer: @{reviewer.login}
                </span>
              ))}
            </div>
          )}

          <p className={styles.localStorageNote}>
            Fetched via {payload.authenticatedFetch ? "authenticated GitHub API" : "public GitHub REST API"} · Saved in this browser.
          </p>
        </section>

        <PrScorePreviewCard preview={payload.scorePreview} authenticated={payload.authenticatedFetch} credit={payload.leagueCredit} />

        <section className={styles.linkedIssuesBox} aria-label="Linked issues">
          <div className={styles.linkedIssuesHeader}>
            <h2 className={styles.linkedIssuesHeading}>
              <IssueCircleIcon />
              <span>Linked Issues ({linkedIssues.length})</span>
            </h2>
            {linkedIssues.length > 0 && (
              <button
                type="button"
                className={styles.actionBtn}
                onClick={() => setActiveTab("issues")}
              >
                Inspect full issue details
              </button>
            )}
          </div>

          {linkedIssues.length > 0 ? (
            <div className={styles.linkedIssuesGrid}>
              {linkedIssues.map((issue) => (
                <div key={`${issue.owner}/${issue.repo}#${issue.number}`} className={styles.linkedIssueRow}>
                  <div className={styles.linkedIssueTitleWrap}>
                    <span className={styles.issueStateDot} data-state={issue.state.toLowerCase()} aria-hidden="true" />
                    <a className={styles.linkedIssueLink} href={issue.url} target="_blank" rel="noreferrer">
                      {issue.owner}/{issue.repo} #{issue.number} — {issue.title}
                    </a>
                  </div>
                  <div className={styles.linkedIssueMeta}>
                    <span className={styles.sourceChip}>{sourceLabel(issue.source)}</span>
                    <span>{issue.state}</span>
                    <span>{issue.commentsCount} comments</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className={styles.emptyInlineNote}>
              No linked issues found in the available GitHub data.
            </p>
          )}
        </section>

        <div className={styles.tabsBar} role="tablist" aria-label="Pull request sections">
          {(
            [
              ["conversation", "Conversation", timeline.length + 1, MessageSquareIcon],
              ["issues", "Linked Issues", linkedIssues.length, IssueCircleIcon],
              ["commits", "Commits", commits.length, GitCommitIcon],
              ["checks", "Checks", checkRuns.length, CheckShieldIcon],
              ["files", "Files changed", pr.changedFilesCount, FileDiffIcon],
              ["repo", "Repository", null, PullRequestIcon],
            ] as const
          ).map(([tabKey, label, count, Icon]) => (
            <button
              key={tabKey}
              id={`${thread.id}-tab-${tabKey}`}
              type="button"
              role="tab"
              aria-selected={activeTab === tabKey}
              aria-controls={`${thread.id}-panel`}
              tabIndex={activeTab === tabKey ? 0 : -1}
              className={styles.tabBtn}
              onClick={() => setActiveTab(tabKey)}
              onKeyDown={(event) => {
                const { key, currentTarget } = event;
                if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(key)) return;
                const tabs = Array.from(currentTarget.parentElement!.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
                const index = tabs.indexOf(currentTarget);
                const nextIndex = key === "Home" ? 0
                  : key === "End" ? tabs.length - 1
                    : (index + (key === "ArrowLeft" ? -1 : 1) + tabs.length) % tabs.length;
                event.preventDefault();
                tabs[nextIndex].click();
                tabs[nextIndex].focus();
              }}
            >
              <Icon />
              <span>{label}</span>
              {count !== null && <span className={styles.tabCount}>{count}</span>}
            </button>
          ))}
        </div>

        <div
          className={styles.tabPanel}
          id={`${thread.id}-panel`}
          role="tabpanel"
          aria-labelledby={`${thread.id}-tab-${activeTab}`}
        >
          {activeTab === "conversation" && (
            <>
              <GitHubCommentBox comment={openingComment} actionLabel="opened this pull request" />

              {timeline.length > 0 ? (
                <div className={styles.timeline}>
                  {timeline.map((item) => {
                    if (item.kind === "comment") {
                      return (
                        <div key={item.id} className={styles.timelineItem}>
                          <span className={styles.timelineNode} aria-hidden="true">
                            <MessageSquareIcon />
                          </span>
                          <GitHubCommentBox comment={item.comment} />
                        </div>
                      );
                    }

                    if (item.kind === "review") {
                      const nodeKind =
                        item.review.state === "APPROVED"
                          ? "approved"
                          : item.review.state === "CHANGES_REQUESTED"
                            ? "changes_requested"
                            : undefined;

                      return (
                        <div key={item.id} className={styles.timelineItem}>
                          <span className={styles.timelineNode} data-kind={nodeKind} aria-hidden="true">
                            {item.review.state === "APPROVED" ? <CheckIcon /> : <MessageSquareIcon />}
                          </span>
                          <ReviewBox review={item.review} />
                        </div>
                      );
                    }

                    if (item.kind === "commit") {
                      return (
                        <div key={item.id} className={styles.timelineItem}>
                          <span className={styles.timelineNode} aria-hidden="true">
                            <GitCommitIcon />
                          </span>
                          <div className={styles.timelineCommitRow}>
                            <div className={styles.commentAuthorGroup}>
                              <ActorLink actor={item.commit.author} />
                              <span className={styles.commitHeadline}>{item.commit.messageHeadline}</span>
                            </div>
                            <div className={styles.commentAuthorGroup}>
                              <a
                                className={styles.shaBadge}
                                href={item.commit.url}
                                target="_blank"
                                rel="noreferrer"
                              >
                                {item.commit.shortSha}
                              </a>
                            </div>
                          </div>
                        </div>
                      );
                    }

                    return (
                      <div key={item.id} className={styles.timelineItem}>
                        <span
                          className={styles.timelineNode}
                          data-kind={item.event === "merged" ? "merged" : undefined}
                          aria-hidden="true"
                        >
                          {item.event === "merged" ? <GitMergeIcon /> : <GitCommitIcon />}
                        </span>
                        <div className={styles.timelineEventRow}>
                          {item.actor && <ActorLink actor={item.actor} />}
                          <span>{eventLabel(item.event)}</span>
                          {item.label && (
                            <span className={styles.labelChip}>
                              <span
                                className={styles.labelDot}
                                style={{ backgroundColor: `#${item.label.color}` }}
                              />
                              <span>{item.label.name}</span>
                            </span>
                          )}
                          {item.targetName &&
                            (item.targetUrl ? (
                              <a className={styles.shaBadge} href={item.targetUrl} target="_blank" rel="noreferrer">
                                {item.targetName}
                              </a>
                            ) : (
                              <span className={styles.shaBadge}>{item.targetName}</span>
                            ))}
                          {item.commitSha && <span className={styles.shaBadge}>{item.commitSha}</span>}
                          <span>on {formatDateTime(item.createdAt)}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className={styles.emptyStateCard} style={{ marginTop: "1rem" }}>
                  No additional comments, commits, reviews, or timeline events on this pull request.
                </div>
              )}
            </>
          )}

          {activeTab === "issues" && (
            <div className={styles.stackList}>
              {linkedIssues.length === 0 ? (
                <div className={styles.emptyStateCard}>
                  No linked issues were detected on this pull request.
                </div>
              ) : (
                linkedIssues.map((issue) => (
                  <article key={`${issue.owner}/${issue.repo}#${issue.number}`} className={styles.issueFullCard}>
                    <div className={styles.issueFullHeader}>
                      <div>
                        <h3 className={styles.issueFullTitle}>
                          <a href={issue.url} target="_blank" rel="noreferrer">
                            {issue.owner}/{issue.repo} #{issue.number}: {issue.title}
                          </a>
                        </h3>
                        <div className={styles.prBadgesRow}>
                          <span
                            className={styles.statePill}
                            data-state={issue.state === "OPEN" ? "open" : "merged"}
                          >
                            <IssueCircleIcon />
                            <span>{issue.state}</span>
                          </span>
                          <span className={styles.sourceChip}>{sourceLabel(issue.source)}</span>
                          <span className={styles.userBubbleMeta}>
                            Opened by @{issue.author.login} on {formatShortDate(issue.createdAt)}
                            {issue.closedAt ? ` · Closed ${formatShortDate(issue.closedAt)}` : ""}
                          </span>
                        </div>
                      </div>
                      <a className={styles.actionBtn} href={issue.url} target="_blank" rel="noreferrer">
                        <ExternalLinkIcon />
                        <span>View issue</span>
                      </a>
                    </div>

                    {issue.labels.length > 0 && (
                      <div className={styles.prTagsRow} style={{ marginTop: 0 }}>
                        {issue.labels.map((label) => (
                          <span key={label.name} className={styles.labelChip}>
                            <span className={styles.labelDot} style={{ backgroundColor: `#${label.color}` }} />
                            <span>{label.name}</span>
                          </span>
                        ))}
                      </div>
                    )}

                    <div className={styles.commentBox}>
                      <div className={styles.commentBoxBody}>
                        <GitHubMarkdown content={issue.body} emptyLabel="Issue has no description." />
                      </div>
                    </div>

                    {issue.comments.length > 0 && (
                      <div className={styles.stackList}>
                        {issue.comments.map((comment) => (
                          <GitHubCommentBox key={comment.id} comment={comment} />
                        ))}
                      </div>
                    )}
                  </article>
                ))
              )}
            </div>
          )}

          {activeTab === "commits" && (
            <div className={styles.stackList}>
              {commits.length === 0 ? (
                <div className={styles.emptyStateCard}>No commits returned for this pull request.</div>
              ) : (
                commits.map((commit) => (
                  <article key={commit.sha} className={styles.commentBox}>
                    <header className={styles.commentBoxHeader}>
                      <div className={styles.commentAuthorGroup}>
                        <ActorLink actor={commit.author} />
                        <span>committed on {formatDateTime(commit.authoredAt)}</span>
                      </div>
                      <a className={styles.shaBadge} href={commit.url} target="_blank" rel="noreferrer">
                        {commit.shortSha}
                      </a>
                    </header>
                    <div className={styles.commentBoxBody}>
                      <p className="gh-md-p" style={{ fontWeight: 600, color: "#ffffff", margin: 0 }}>
                        {commit.messageHeadline}
                      </p>
                      {commit.messageBody && (
                        <pre className="gh-md-pre" style={{ marginTop: "0.6rem" }}>
                          <code>{commit.messageBody}</code>
                        </pre>
                      )}
                    </div>
                  </article>
                ))
              )}
            </div>
          )}

          {activeTab === "checks" && (
            <div className={styles.stackList}>
              {checkRuns.length === 0 ? (
                <div className={styles.emptyStateCard}>
                  No GitHub check runs were found for head commit {pr.headSha ? pr.headSha.slice(0, 7) : "N/A"}.
                </div>
              ) : (
                checkRuns.map((run) => (
                  <div key={run.id} className={styles.checkRow}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: "0.875rem", color: "#ffffff" }}>
                        {run.name}
                      </div>
                      <div className={styles.userBubbleMeta}>
                        {run.appName ? `${run.appName} · ` : ""}
                        Status: {run.status}
                        {run.completedAt ? ` · Completed ${formatDateTime(run.completedAt)}` : ""}
                      </div>
                    </div>
                    <div className={styles.commentAuthorGroup}>
                      <span
                        className={styles.conclusionPill}
                        data-conclusion={run.conclusion ?? run.status}
                      >
                        {run.conclusion ?? run.status}
                      </span>
                      {run.url && (
                        <a className={styles.actionBtn} href={run.url} target="_blank" rel="noreferrer">
                          <ExternalLinkIcon />
                          <span>Details</span>
                        </a>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === "files" && (
            <div className={styles.stackList}>
              {payload.filesTruncated && (
                <div className={styles.statusBanner}>
                  Showing the first {files.length} of {pr.changedFilesCount} changed files returned by GitHub.
                </div>
              )}
              {files.length === 0 ? (
                <div className={styles.emptyStateCard}>No file diffs returned for this pull request.</div>
              ) : (
                files.map((file, idx) => (
                  <details key={file.filename} className={styles.fileCard} open={idx < 4}>
                    <summary className={styles.fileSummary}>
                      <span className={styles.fileName}>
                        {file.previousFilename ? `${file.previousFilename} → ${file.filename}` : file.filename}
                      </span>
                      <span className={styles.fileMeta}>
                        <span className={styles.sourceChip}>{file.status}</span>
                        <span className={styles.diffPlus}>+{file.additions}</span>
                        <span className={styles.diffMinus}>-{file.deletions}</span>
                      </span>
                    </summary>
                    {file.patch ? (
                      <PatchLines patch={file.patch} />
                    ) : (
                      <div className={styles.commentBoxBody}>
                        <p className={styles.emptyInlineNote}>
                          Binary file or large patch omitted by GitHub API.
                        </p>
                      </div>
                    )}
                  </details>
                ))
              )}
            </div>
          )}

          {activeTab === "repo" && (
            <div className={styles.stackList}>
              <section className={styles.prHeaderCard} aria-label="Repository details">
                <div className={styles.issueFullHeader}>
                  <div>
                    <h3 className={styles.issueFullTitle}>
                      <a href={repository.url} target="_blank" rel="noreferrer">
                        {repository.nameWithOwner}
                      </a>
                    </h3>
                    {repository.description && (
                      <p style={{ margin: "0.4rem 0 0", fontSize: "0.875rem", color: "#b5b5b5" }}>
                        {repository.description}
                      </p>
                    )}
                  </div>
                  <a className={styles.actionBtn} href={repository.url} target="_blank" rel="noreferrer">
                    <ExternalLinkIcon />
                    <span>Open repo</span>
                  </a>
                </div>

                <dl className={styles.repoStatsGrid} style={{ marginTop: "1rem" }}>
                  <div className={styles.repoStatBox}>
                    <dt>Stars</dt>
                    <dd>{repository.stargazersCount.toLocaleString("en-US")}</dd>
                  </div>
                  <div className={styles.repoStatBox}>
                    <dt>Forks</dt>
                    <dd>{repository.forksCount.toLocaleString("en-US")}</dd>
                  </div>
                  <div className={styles.repoStatBox}>
                    <dt>Watchers</dt>
                    <dd>{repository.subscribersCount.toLocaleString("en-US")}</dd>
                  </div>
                  <div className={styles.repoStatBox}>
                    <dt>Open issues</dt>
                    <dd>{repository.openIssuesCount.toLocaleString("en-US")}</dd>
                  </div>
                  <div className={styles.repoStatBox}>
                    <dt>Contributors</dt>
                    <dd>
                      {repository.contributorsCount !== null
                        ? repository.contributorsCount.toLocaleString("en-US")
                        : "—"}
                    </dd>
                  </div>
                  <div className={styles.repoStatBox}>
                    <dt>License</dt>
                    <dd>{repository.licenseName ?? "None"}</dd>
                  </div>
                  <div className={styles.repoStatBox}>
                    <dt>Default branch</dt>
                    <dd>{repository.defaultBranch}</dd>
                  </div>
                  <div className={styles.repoStatBox}>
                    <dt>Last pushed</dt>
                    <dd>{repository.pushedAt ? formatShortDate(repository.pushedAt) : "—"}</dd>
                  </div>
                </dl>

                {repository.languages.length > 0 && (
                  <div style={{ marginTop: "1.15rem" }}>
                    <p style={{ margin: "0 0 0.5rem", fontSize: "0.8125rem", color: "#8a8a8a" }}>
                      Languages
                    </p>
                    <div className={styles.langBar} aria-hidden="true">
                      {repository.languages.map((lang, i) => (
                        <span
                          key={lang.name}
                          style={{
                            width: `${Math.max(lang.percent, 2)}%`,
                            background: langColors[i % langColors.length],
                          }}
                        />
                      ))}
                    </div>
                    <ul className={styles.langList}>
                      {repository.languages.map((lang, i) => (
                        <li key={lang.name} className={styles.commentAuthorGroup}>
                          <span
                            className={styles.labelDot}
                            style={{ backgroundColor: langColors[i % langColors.length] }}
                          />
                          <span>
                            {lang.name} ({lang.percent}%)
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {repository.topics.length > 0 && (
                  <div className={styles.prTagsRow} style={{ marginTop: "1rem" }}>
                    {repository.topics.map((topic) => (
                      <span key={topic} className={styles.labelChip}>
                        {topic}
                      </span>
                    ))}
                  </div>
                )}
              </section>

              <section className={styles.prHeaderCard} aria-label="Fetch history">
                <h3 className={styles.issueFullTitle} style={{ marginBottom: "0.75rem" }}>
                  Fetch history ({thread.history.length})
                </h3>
                <div className={styles.stackList}>
                  {thread.history.map((entry, idx) => (
                    <div key={`${entry.evaluatedAt}-${idx}`} className={styles.checkRow}>
                      <div>
                        <div style={{ fontSize: "0.8125rem", fontWeight: 550, color: "#ffffff" }}>
                          {formatDateTime(entry.evaluatedAt)}
                        </div>
                        <div className={styles.userBubbleMeta}>
                          {entry.commitsCount} commits · {entry.changedFilesCount} files · {entry.commentsCount} comments · {entry.reviewsCount} reviews · {entry.linkedIssuesCount} linked issues
                        </div>
                      </div>
                      {entry.payload ? (
                        <button
                          type="button"
                          className={styles.actionBtn}
                          onClick={() => {
                            setSnapshotAt(entry.evaluatedAt);
                            setActiveTab("conversation");
                          }}
                        >
                          View snapshot
                        </button>
                      ) : (
                        <span className={styles.statePill} data-state={entry.state.toLowerCase()}>{entry.state}</span>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
