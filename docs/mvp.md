# MergeLeague MVP

MergeLeague is the working name for a global competition based on verified open-source contributions. This document records the current MVP decisions and supersedes earlier group-first proposals for this release.

## Contributor flow

1. Sign in with GitHub and set up a contributor profile. Use the stable GitHub account ID to identify the contributor across username changes.
2. Paste a GitHub pull request URL. Every evaluation starts with a user submission. Use GitHub to verify the specific PR and fetch its scoring evidence.
3. Show the submission status and, once scored, the component breakdown and the evidence used.
4. Rank contributors on one all-time global scoreboard by the sum of their credited PR scores. Contributors with equal totals share a rank.

## Eligibility and verification

- The signed-in contributor must be the PR author, and a different person must have merged the PR into an eligible public open-source repository outside the contributor's control. Independent approval does not make a self-merge eligible.
- Any past merge date can qualify. Each GitHub PR counts once across the platform, including duplicate or concurrent submissions and submissions after repository renames.
- Parse and validate the submitted URL, then construct the request against GitHub's fixed API host. Verify eligibility and calculate scores on the server.
- If GitHub temporarily fails to return required data, keep the submission pending and allow a retry. If the PR and required data are verified but the evidence fails to establish a bonus, finalize the verified points and explain why the bonus was omitted.

## PR scoring

The engine will combine capped repository and change metrics with evidence-based bonuses, with a maximum of **10 points per PR**. The component weights below are the proposed starting values from the interview. Final thresholds and evidence rules belong in the scoring feature.

| Component | Proposed maximum | Evidence |
| --- | ---: | --- |
| Verified merged PR | 4.0 | The PR passes the eligibility checks |
| Repository context | 1.5 | Up to 0.5 each for stars, contributors, and recent activity, with diminishing returns |
| Change scope | 1.0 | Capped effective changed lines, excluding generated, vendored, and lock files |
| Issue resolution | 1.5 | Evidence that the PR resolved a linked issue |
| Regression tests | 1.0 | Evidence that the test covers the behavior fixed by the PR |
| Independent maintainer approval | 1.0 | Approval before the merge from an eligible reviewer other than the author |

Keep the calculator independent of UI, API calls, and persistence. Store the scoring version, verified inputs, and awarded breakdown so the score is reproducible. Pending and rejected submissions contribute zero to rankings and stay private. A public ranked profile shows the contributor's identity, rank, total, credited PR links, per-PR scores, and breakdowns.

## Deferred

Private groups and invitations, seasons, automatic PR discovery and backfill, inactivity penalties, maintainer rankings, and AI scoring are outside this release.
