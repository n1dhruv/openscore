import type { ReactNode } from "react";

function isSafeHttpUrl(raw: string): boolean {
  if (!URL.canParse(raw)) return false;
  const protocol = new URL(raw).protocol;
  return protocol === "https:" || protocol === "http:";
}

function cleanHtmlArtifacts(text: string): string {
  return text
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<relative-time[^>]*>([^<]*)<\/relative-time>/gi, "$1")
    .replace(/<\/?(?:strong|b)>/gi, "**")
    .replace(/<\/?(?:em|i)>/gi, "")
    .replace(/<\/?code>/gi, "`")
    .replace(/<\/?(?:p|div|span)[^>]*>/gi, "");
}

function renderInline(rawText: string): ReactNode[] {
  const text = cleanHtmlArtifacts(rawText);
  const nodes: ReactNode[] = [];
  const tokenRe =
    /(`[^`\n]+`|\*\*[^*\n]+\*\*|\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)|https?:\/\/[^\s<>"')\]]+)/g;
  let lastIndex = 0;
  let key = 0;

  for (const match of text.matchAll(tokenRe)) {
    const idx = match.index ?? 0;
    if (idx > lastIndex) {
      nodes.push(text.slice(lastIndex, idx));
    }

    const token = match[0];
    if (token.startsWith("`") && token.endsWith("`")) {
      nodes.push(
        <code key={key++} className="gh-md-inline-code">
          {token.slice(1, -1)}
        </code>,
      );
    } else if (token.startsWith("**") && token.endsWith("**")) {
      nodes.push(<strong key={key++}>{token.slice(2, -2)}</strong>);
    } else if (match[2] && match[3] && isSafeHttpUrl(match[3])) {
      nodes.push(
        <a key={key++} href={match[3]} target="_blank" rel="noreferrer" className="gh-md-link">
          {match[2]}
        </a>,
      );
    } else if (isSafeHttpUrl(token)) {
      nodes.push(
        <a key={key++} href={token} target="_blank" rel="noreferrer" className="gh-md-link">
          {token}
        </a>,
      );
    } else {
      nodes.push(token);
    }

    lastIndex = idx + token.length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

function isTableSeparator(line: string): boolean {
  return /^\s*\|?(?:\s*:?-{2,}:?\s*\|)+\s*:?-{2,}:?\s*\|?\s*$/.test(line);
}

function splitTableRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

function parseBlocks(lines: string[], keySeed = { val: 0 }, depth = 0): ReactNode[] {
  if (depth === 8) return [<p key={keySeed.val++}>{lines.join("\n")}</p>];
  const blocks: ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Fenced code block
    if (line.trimStart().startsWith("```")) {
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trimStart().startsWith("```")) {
        codeLines.push(lines[i]);
        i += 1;
      }
      i += 1;
      blocks.push(
        <pre key={keySeed.val++} className="gh-md-pre">
          <code>{codeLines.join("\n")}</code>
        </pre>,
      );
      continue;
    }

    // Collapsible <details> block
    if (/^\s*<details(?:\s[^>]*)?>/i.test(line)) {
      const innerLines: string[] = [];
      let summary = "Details";
      const inlineSummary = /<summary[^>]*>([\s\S]*?)<\/summary>/i.exec(line);
      if (inlineSummary) summary = inlineSummary[1];
      let nesting = 1;
      i += 1;
      while (i < lines.length && nesting > 0) {
        const current = lines[i];
        if (/^\s*<details(?:\s[^>]*)?>/i.test(current)) nesting += 1;
        if (/^\s*<\/details>/i.test(current)) {
          nesting -= 1;
          if (nesting === 0) {
            i += 1;
            break;
          }
        }
        const sumMatch = /^\s*<summary[^>]*>([\s\S]*?)<\/summary>\s*$/i.exec(current);
        if (sumMatch && nesting === 1 && summary === "Details") {
          summary = sumMatch[1];
        } else {
          innerLines.push(current);
        }
        i += 1;
      }
      blocks.push(
        <details key={keySeed.val++} className="gh-md-details" open>
          <summary className="gh-md-summary">{renderInline(summary)}</summary>
          <div className="gh-md-details-body">{parseBlocks(innerLines, keySeed, depth + 1)}</div>
        </details>,
      );
      continue;
    }

    if (!line.trim() || /^\s*<\/?(?:details|summary)[^>]*>\s*$/i.test(line)) {
      i += 1;
      continue;
    }

    // Markdown table
    if (line.includes("|") && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      const headers = splitTableRow(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].includes("|") && lines[i].trim()) {
        rows.push(splitTableRow(lines[i]));
        i += 1;
      }
      blocks.push(
        <div key={keySeed.val++} className="gh-md-table-wrap">
          <table className="gh-md-table">
            <thead>
              <tr>
                {headers.map((h, idx) => (
                  <th key={idx}>{renderInline(h)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rIdx) => (
                <tr key={rIdx}>
                  {headers.map((_, cIdx) => (
                    <td key={cIdx}>{renderInline(row[cIdx] ?? "")}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }

    if (/^\s*(?:---|\*\*\*|___)\s*$/.test(line)) {
      blocks.push(<hr key={keySeed.val++} className="gh-md-hr" />);
      i += 1;
      continue;
    }

    const headingMatch = /^(#{1,4})\s+(.+)$/.exec(line);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const text = headingMatch[2];
      const cls = `gh-md-h${level}`;
      if (level === 1) blocks.push(<h3 key={keySeed.val++} className={cls}>{renderInline(text)}</h3>);
      else if (level === 2) blocks.push(<h4 key={keySeed.val++} className={cls}>{renderInline(text)}</h4>);
      else blocks.push(<h5 key={keySeed.val++} className={cls}>{renderInline(text)}</h5>);
      i += 1;
      continue;
    }

    if (line.trimStart().startsWith(">")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trimStart().startsWith(">")) {
        quoteLines.push(lines[i].replace(/^\s*>\s?/, ""));
        i += 1;
      }
      blocks.push(
        <blockquote key={keySeed.val++} className="gh-md-quote">
          {renderInline(quoteLines.join(" "))}
        </blockquote>,
      );
      continue;
    }

    if (/^\s*[-*]\s+/.test(line)) {
      const items: { text: string; checked: boolean | null }[] = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        const rawItem = lines[i].replace(/^\s*[-*]\s+/, "");
        const task = /^\[(x|X| )\]\s+(.*)$/.exec(rawItem);
        if (task) {
          items.push({ checked: task[1].toLowerCase() === "x", text: task[2] });
        } else {
          items.push({ checked: null, text: rawItem });
        }
        i += 1;
      }
      blocks.push(
        <ul key={keySeed.val++} className="gh-md-list">
          {items.map((item, idx) => (
            <li key={idx}>
              {item.checked !== null && (
                <span className="gh-md-task" data-checked={item.checked} aria-label={item.checked ? "Completed" : "Incomplete"}>
                  {item.checked ? "✓" : ""}
                </span>
              )}
              <span>{renderInline(item.text)}</span>
            </li>
          ))}
        </ul>,
      );
      continue;
    }

    if (/^\s*\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*\d+\.\s+/, ""));
        i += 1;
      }
      blocks.push(
        <ol key={keySeed.val++} className="gh-md-ol">
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ol>,
      );
      continue;
    }

    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].trimStart().startsWith("```") &&
      !/^\s*<\/?(?:details|summary)[^>]*>/i.test(lines[i]) &&
      !(lines[i].includes("|") && i + 1 < lines.length && isTableSeparator(lines[i + 1])) &&
      !/^(#{1,4})\s+/.test(lines[i]) &&
      !lines[i].trimStart().startsWith(">") &&
      !/^\s*[-*]\s+/.test(lines[i]) &&
      !/^\s*\d+\.\s+/.test(lines[i]) &&
      !/^\s*(?:---|\*\*\*|___)\s*$/.test(lines[i])
    ) {
      paraLines.push(lines[i]);
      i += 1;
    }

    if (paraLines.length === 0) {
      paraLines.push(lines[i].replace(/<\/?(?:details|summary)[^>]*>/gi, ""));
      i += 1;
    }
    const joined = paraLines.join(" ").trim();
    const cleaned = cleanHtmlArtifacts(joined).trim();
    if (cleaned) {
      blocks.push(<p key={keySeed.val++} className="gh-md-p">{renderInline(joined)}</p>);
    }
  }

  return blocks;
}

/** Safe React Markdown renderer for GitHub PR, Issue, and Review bodies (no raw HTML injection). */
export function GitHubMarkdown({ content, emptyLabel = "No description provided." }: { content: string; emptyLabel?: string }) {
  const trimmed = content.trim();
  if (!trimmed) {
    return <p className="gh-md-empty">{emptyLabel}</p>;
  }

  const lines = trimmed.replace(/\r\n/g, "\n").split("\n");
  return <div className="gh-md">{parseBlocks(lines)}</div>;
}
