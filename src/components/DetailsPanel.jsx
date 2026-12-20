import { lazy, Suspense } from "react";
import { motion } from "framer-motion";
import { Activity, CalendarClock, CircuitBoard, Layers, Pin, PinOff, RadioTower, X } from "lucide-react";

const RadarChartPanel = lazy(() => import("./RadarChartPanel"));
import {
  CRITERIA,
  SIMILARITY_THRESHOLD,
  evaluateSite,
  formatPercent,
  scoreColor
} from "../utils/scoring";
import ScientificRationale from "./ScientificRationale";
import DataQualityBadge from "./DataQualityBadge";

const toPct = (v) => Number(((Number(v) || 0) * 100).toFixed(0));

// Computed once at module load so render stays pure.
const PRINT_DATE = new Date().toLocaleDateString("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric"
});

const GRAVITY = {
  moon: { factor: 0.165, label: "0.165 g", body: "Lunar" },
  mars: { factor: 0.38, label: "0.38 g", body: "Martian" }
};

function buildTelemetry(site, target) {
  const gravity = GRAVITY[target] || GRAVITY.mars;
  const offload = ((1 - gravity.factor) * 100).toFixed(1);
  const terrain = Number(site[target]?.terrainFidelity) || 0;
  const score = Number(site.score) || 0;
  const confidence = Number(site.confidence) || 0;
  const readiness = score * 0.7 + (confidence / 100) * 0.3;
  const readinessPct = Math.round(readiness * 100);

  const comms =
    target === "moon"
      ? { value: "1.28 s", sub: "One-way light-time · lunar distance" }
      : { value: "3m – 22m", sub: "One-way light-time · simulated orbital window" };

  let windowLabel;
  let tierLabel;
  if (readiness >= 0.85) {
    windowLabel = "6 – 8 weeks";
    tierLabel = "Tier 1 · Flight-Ready";
  } else if (readiness >= 0.78) {
    windowLabel = "4 – 6 weeks";
    tierLabel = "Tier 2 · Qualification";
  } else if (readiness >= 0.68) {
    windowLabel = "3 – 4 weeks";
    tierLabel = "Tier 3 · Prototype Trial";
  } else {
    windowLabel = "1 – 2 weeks";
    tierLabel = "Tier 4 · Concept Validation";
  }

  return {
    readinessPct,
    comms,
    gravity: `${gravity.label} · ${offload}% offload`,
    gravitySub: `Earth 1g → ${gravity.body} gravity simulation`,
    windowLabel,
    windowSub: `Derived from ${formatPercent(score)} match + ${confidence}% confidence`,
    tierLabel,
    tierSub: `Readiness index ${readinessPct}%`,
    context: `Terrain fidelity ${formatPercent(terrain)} · Elevation ${
      site.elevation != null ? `${site.elevation.toLocaleString()} m` : "n/a"
    } · Target ${target === "moon" ? "Moon" : "Mars"}`
  };
}


export default function DetailsPanel({
  site,
  target,
  weights,
  compareSite,
  isBaseline,
  onToggleCompare,
  onClearCompare
}) {
  if (!site) {
    return (
      <aside className="details-panel">
        <p className="empty-hint">Select a site on the map or in the ranked list.</p>
      </aside>
    );
  }

  const { sim, strengths, challenges } = evaluateSite(site, target);
  const other = site[target === "moon" ? "mars" : "moon"] || {};
  const compareSim = compareSite ? compareSite[target] || compareSite.mars || {} : null;
  const color = scoreColor(site.score);
  const targetLabel = target === "moon" ? "Moon" : "Mars";
  const currentLabel = target === "moon" ? "Moon profile" : "Mars profile";
  const otherLabel = target === "moon" ? "Mars profile" : "Moon profile";
  const telemetry = buildTelemetry(site, target);

  const radarData = CRITERIA.map((c) => ({
    criterion: c.short,
    full: c.label,
    currentLabel,
    otherLabel,
    target: toPct(sim[c.key]),
    other: toPct(other[c.key]),
    baseline: compareSim ? toPct(compareSim[c.key]) : null
  }));

  return (
    <aside className="details-panel" key={site.id + target}>
      <header className="print-dossier-head">
        <p className="pd-kicker">NASA Space Apps Challenge 2026 · Analog Site Dossier</p>
        <h1>{site.name}</h1>
        <p className="pd-meta">
          Target: {targetLabel} · Analog fidelity {formatPercent(site.score)} · Confidence{" "}
          {site.confidence}% · {PRINT_DATE}
          {compareSite ? ` · Baseline: ${compareSite.name}` : ""}
        </p>
      </header>

      <div className="details-head">
        <div className="details-head-top">
          <h2 className="details-name">{site.name}</h2>
          <button
            type="button"
            className={`compare-btn ${isBaseline ? "active" : ""}`}
            onClick={onToggleCompare}
            aria-pressed={isBaseline}
            title={
              isBaseline
                ? "Unpin this site as comparison baseline"
                : "Pin this site as comparison baseline"
            }
          >
            {isBaseline ? (
              <PinOff size={12} aria-hidden="true" />
            ) : (
              <Pin size={12} aria-hidden="true" />
            )}
            {isBaseline ? "Baseline" : "Compare Site"}
          </button>
        </div>
        <div className="details-meta-row">
          <span className="details-score" style={{ color }}>
            {formatPercent(site.score)} match
          </span>
          <DataQualityBadge score={site.confidence} />
        </div>
      </div>

      {compareSite && (
        <div className="compare-banner">
          <Layers size={13} aria-hidden="true" />
          <span>
            Comparing vs <strong>{compareSite.name}</strong>
          </span>
          <button
            type="button"
            onClick={onClearCompare}
            aria-label="Clear comparison baseline"
          >
            <X size={13} aria-hidden="true" />
          </button>
        </div>
      )}

      <p className="details-desc">{site.description}</p>

      <motion.div
        className="radar-wrap"
        initial={{ opacity: 0, scale: 0.85, filter: "blur(6px)" }}
        animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        <Suspense
          fallback={
            <div className="radar-skeleton" role="status" aria-label="Loading radar telemetry">
              <span className="skeleton-ring" aria-hidden="true" />
              <span className="skeleton-label">Loading radar telemetry…</span>
            </div>
          }
        >
          <RadarChartPanel
            data={radarData}
            currentLabel={currentLabel}
            otherLabel={otherLabel}
            hasBaseline={Boolean(compareSite)}
          />
        </Suspense>
      </motion.div>

      <section className="detail-section">
        <h3>Criterion Breakdown{compareSite ? " · Δ vs Baseline" : ""}</h3>
        <ul className="criterion-breakdown">
          {CRITERIA.map((c) => {
            const value = Number(sim[c.key]) || 0;
            const base = compareSite ? Number(compareSim[c.key]) || 0 : null;
            const delta = base === null ? null : Math.round((value - base) * 100);
            return (
              <li key={c.key} className={delta === null ? "no-compare" : ""}>
                <span className="cb-label" title={c.label}>
                  {c.label}
                </span>
                <span className="cb-track">
                  <span
                    className="cb-fill"
                    style={{ width: `${value * 100}%`, background: scoreColor(value) }}
                  />
                </span>
                <span className="cb-value">{formatPercent(value)}</span>
                {delta !== null && (
                  <span
                    className={`cb-delta ${
                      delta > 0 ? "up" : delta < 0 ? "down" : "same"
                    }`}
                  >
                    {delta > 0 ? "+" : ""}
                    {delta}%
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      <section className="telemetry-card" aria-label="Mission readiness and communications telemetry">
        <div className="telemetry-head">
          <h3>
            <RadioTower size={13} aria-hidden="true" /> Mission Readiness &amp; Comms Telemetry
          </h3>
          <span className="telemetry-index">INDEX {telemetry.readinessPct}%</span>
        </div>
        <div className="telemetry-grid">
          <div className="telemetry-cell">
            <span className="telemetry-key">
              <RadioTower size={10} aria-hidden="true" /> One-Way Light-Time
            </span>
            <span className="telemetry-val">{telemetry.comms.value}</span>
            <span className="telemetry-sub">{telemetry.comms.sub}</span>
          </div>
          <div className="telemetry-cell">
            <span className="telemetry-key">
              <Activity size={10} aria-hidden="true" /> Gravity Simulation
            </span>
            <span className="telemetry-val">{telemetry.gravity}</span>
            <span className="telemetry-sub">{telemetry.gravitySub}</span>
          </div>
          <div className="telemetry-cell">
            <span className="telemetry-key">
              <CalendarClock size={10} aria-hidden="true" /> Recommended Test Window
            </span>
            <span className="telemetry-val">{telemetry.windowLabel}</span>
            <span className="telemetry-sub">{telemetry.windowSub}</span>
          </div>
          <div className="telemetry-cell">
            <span className="telemetry-key">
              <CircuitBoard size={10} aria-hidden="true" /> Hardware Readiness
            </span>
            <span className="telemetry-val">{telemetry.tierLabel}</span>
            <span className="telemetry-sub">{telemetry.tierSub}</span>
          </div>
        </div>
        <p className="telemetry-foot">{telemetry.context}</p>
      </section>

      <section className="detail-section">
        <h3>Mission Suitability</h3>
        <ul>
          {strengths.map((c) => (
            <li key={c.key}>
              Strong {c.label.toLowerCase()} signature at {formatPercent(sim[c.key])}
            </li>
          ))}
          {strengths.length === 0 && (
            <li>No criterion reaches the {Math.round(SIMILARITY_THRESHOLD * 100)}% strength threshold</li>
          )}
        </ul>
      </section>

      <section className="detail-section">
        <h3>Mission Challenges</h3>
        <ul>
          {challenges.map((c) => (
            <li key={c.key} className="warn">
              {c.label} only {formatPercent(sim[c.key])} similar
            </li>
          ))}
          {challenges.length === 0 && (
            <li>No criterion falls below the {Math.round(SIMILARITY_THRESHOLD * 100)}% similarity floor</li>
          )}
        </ul>
      </section>

      <ScientificRationale site={site} target={target} weights={weights} />

      <section className="detail-section">
        <h3>Mission Heritage</h3>
        <p className="heritage-coords">
          {site.coords[0].toFixed(2)}°, {site.coords[1].toFixed(2)}°
          {site.elevation != null ? ` · ${site.elevation.toLocaleString()} m` : ""}
        </p>
        <ul>
          {(site.scientificReferences || []).map((source) => (
            <li key={source}>{source}</li>
          ))}
        </ul>
      </section>
    </aside>
  );
}
