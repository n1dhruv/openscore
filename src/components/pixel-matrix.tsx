import { buildActivityGrid, type CreditedPR } from "@/lib/demo-data";

export function PixelMatrix({
  seed,
  pullRequests,
  cols = 22,
  rows = 4,
}: {
  seed: string;
  pullRequests: readonly CreditedPR[];
  cols?: number;
  rows?: number;
}) {
  const cells = buildActivityGrid(seed, pullRequests, cols, rows);

  return (
    <div
      className="pixel-matrix"
      style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
      aria-hidden="true"
    >
      {cells.map((level, index) => (
        <span key={index} className="pixel-cell" data-level={level} />
      ))}
    </div>
  );
}
