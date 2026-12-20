import { confidenceColor } from "../utils/scoring";

export default function DataQualityBadge({ score }) {
  const color = confidenceColor(score);
  const label = score >= 85 ? "High confidence" : score >= 70 ? "Moderate confidence" : "Low confidence";
  return (
    <span
      className="data-quality-badge"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        fontSize: 11,
        fontWeight: 600,
        letterSpacing: "0.06em",
        textTransform: "uppercase",
        color,
        border: `1px solid ${color}55`,
        background: `${color}14`,
        borderRadius: 999,
        padding: "3px 9px"
      }}
    >
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: "50%",
          background: color,
          boxShadow: `0 0 6px ${color}`
        }}
      />
      {label} · {score}%
    </span>
  );
}
