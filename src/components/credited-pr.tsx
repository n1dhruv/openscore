import { formatPoints, prReference, scoreFactors, totalPoints, type CreditedPR } from "@/lib/demo-data";

const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" });

export function CreditedPullRequest({ pr }: { pr: CreditedPR }) {
  return (
    <details className="pr-entry">
      <summary>
        <span>
          <span className="pr-title">{pr.title}</span>
          <small>{prReference(pr.url)}</small>
        </span>
        <span className="pr-total">{formatPoints(totalPoints([pr]))} <small>/ 10</small></span>
      </summary>
      <div className="pr-breakdown">
        <p>Merged <time dateTime={pr.mergedAt}>{dateFormat.format(new Date(pr.mergedAt))}</time></p>
        <dl className="score-factors">
          {scoreFactors.map(({ key, label, maximum, description }) => (
            <div key={key}>
              <dt>{label}<small>{pr.evidence[key] ? description : "No qualifying evidence in this demo score."}</small></dt>
              <dd>{formatPoints(pr.evidence[key])} / {formatPoints(maximum)}</dd>
            </div>
          ))}
        </dl>
        <a className="text-link" href={pr.url}>Open PR on GitHub <span aria-hidden="true">↗</span></a>
      </div>
    </details>
  );
}
