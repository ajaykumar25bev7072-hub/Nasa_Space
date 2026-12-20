import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip
} from "recharts";

function RadarTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const row = payload[0].payload;
  return (
    <div className="radar-tooltip">
      <strong>{row.full}</strong>
      <div className="tt-row">
        <span className="tt-dot tt-current" />
        {row.currentLabel}
        <b>{row.target}%</b>
      </div>
      {row.baseline != null ? (
        <div className="tt-row">
          <span className="tt-dot tt-baseline" />
          Baseline
          <b>{row.baseline}%</b>
        </div>
      ) : (
        <div className="tt-row">
          <span className="tt-dot tt-other" />
          {row.otherLabel}
          <b>{row.other}%</b>
        </div>
      )}
    </div>
  );
}

export default function RadarChartPanel({ data, currentLabel, otherLabel, hasBaseline }) {
  return (
    <>
      <ResponsiveContainer width="100%" height={230}>
        <RadarChart data={data} outerRadius="68%" margin={{ top: 10, right: 34, bottom: 10, left: 34 }}>
          <PolarGrid stroke="#2a3350" />
          <PolarAngleAxis dataKey="criterion" tick={{ fill: "#9aa4c0", fontSize: 9.5 }} />
          <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
          {hasBaseline ? (
            <Radar
              name="Baseline"
              dataKey="baseline"
              stroke="#f59e0b"
              fill="#f59e0b"
              fillOpacity={0.16}
              strokeDasharray="4 3"
            />
          ) : (
            <Radar
              name={otherLabel}
              dataKey="other"
              stroke="#64748b"
              fill="#64748b"
              fillOpacity={0.16}
            />
          )}
          <Radar
            name={currentLabel}
            dataKey="target"
            stroke="var(--accent)"
            fill="var(--accent)"
            fillOpacity={0.32}
          />
          <Tooltip content={<RadarTooltip />} wrapperStyle={{ outline: "none" }} />
        </RadarChart>
      </ResponsiveContainer>
      <div className="radar-legend">
        <span>
          <i className="lg-dot lg-current" /> {currentLabel}
        </span>
        {hasBaseline ? (
          <span>
            <i className="lg-dot lg-baseline" /> Baseline
          </span>
        ) : (
          <span>
            <i className="lg-dot lg-other" /> {otherLabel}
          </span>
        )}
      </div>
    </>
  );
}
