import { FactorMeter } from "@/components/factor-meter";
import { ChevronIcon, ExternalArrowIcon } from "@/components/icons";
import { formatPoints, prPoints, prReference, scoreFactors, type CreditedPR } from "@/lib/demo-data";

const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" });

export function CreditedPullRequest({ pr }: { pr: CreditedPR }) {
  const score = formatPoints(prPoints(pr));

  return (
    <details className="pr-entry">
      <summary>
        <span style={{ minWidth: 0 }}>
          <span className="pr-title">{pr.title}</span>
          <span className="pr-meta-ref">{prReference(pr.url)}</span>
        </span>
        <span className="pr-total tabular-nums">{score} <span className="demo-note">/ 10</span></span>
        <ChevronIcon className="pr-chevron" />
      </summary>

      <div className="pr-breakdown">
        <div className="pr-breakdown-meta">
          <span>
            Merged <time dateTime={pr.mergedAt}>{dateFormat.format(new Date(pr.mergedAt))}</time>
          </span>
          <span className="status-chip status-chip-scored tabular-nums">{score} / 10.0 PTS</span>
        </div>

        <dl className="score-factors">
          {scoreFactors.map(({ key, label, maximum, description }) => {
            const value = pr.evidence[key];
            const isZero = value === 0;
            return (
              <div key={key} className="score-factor-item">
                <div className="score-factor-head">
                  <dt>{label}</dt>
                  <dd className="tabular-nums" data-zero={isZero}>
                    {formatPoints(value)} / {formatPoints(maximum)}
                  </dd>
                </div>
                <FactorMeter value={value} maximum={maximum} />
                <p className="score-factor-desc">
                  {isZero ? "Omitted — no qualifying evidence in this demo score." : description}
                </p>
              </div>
            );
          })}
        </dl>

        <a
          className="text-link"
          href={pr.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          <span>Open PR on GitHub</span>
          <ExternalArrowIcon />
        </a>
      </div>
    </details>
  );
}
