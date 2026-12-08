export function FactorMeter({ value, maximum }: { value: number; maximum: number }) {
  const segments = 10;
  const filledExact = maximum > 0 ? (value / maximum) * segments : 0;
  const fullSegments = Math.floor(filledExact);
  const hasPartial = filledExact - fullSegments >= 0.35;

  return (
    <div className="factor-meter" aria-hidden="true">
      {Array.from({ length: segments }, (_, index) => {
        const state =
          index < fullSegments
            ? "true"
            : index === fullSegments && hasPartial
              ? "partial"
              : "false";
        return <span key={index} className="factor-segment" data-filled={state} />;
      })}
    </div>
  );
}
