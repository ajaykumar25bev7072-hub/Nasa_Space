import { useMemo } from "react";
import { motion } from "framer-motion";
import {
  ArrowUpDown,
  Compass,
  FlaskConical,
  Gauge,
  Radiation,
  RotateCcw,
  Search,
  ShieldCheck,
  X
} from "lucide-react";
import {
  CRITERIA,
  MISSION_PRESETS,
  normalizeWeights,
  scoreColor,
  formatPercent
} from "../utils/scoring";

const PRESET_ICONS = {
  balanced: Gauge,
  rover: Compass,
  astrobiology: FlaskConical,
  habitat: Radiation
};

export default function Sidebar({
  ranked,
  totalCount,
  weights,
  presetId,
  onPresetSelect,
  onWeightChange,
  onResetWeights,
  target,
  selectedId,
  onSelect,
  query,
  onQueryChange,
  minScore,
  onMinScoreChange,
  sortBy,
  onSortByChange,
  onClearFilters
}) {
  const normalized = useMemo(() => normalizeWeights(weights), [weights]);
  const targetLabel = target === "moon" ? "the Moon" : "Mars";
  const hasFilters = query.trim() !== "" || minScore > 0;

  return (
    <aside className="sidebar">
      <div className="panel-head">
        <h2 className="panel-title">Mission Profile</h2>
        {presetId !== "balanced" && (
          <button
            type="button"
            className="reset-inline"
            onClick={onResetWeights}
            title="Reset weights to Balanced Baseline"
          >
            <RotateCcw size={11} aria-hidden="true" /> Reset
          </button>
        )}
      </div>
      <p className="panel-subtitle">Quick-select a profile tuned for {targetLabel}</p>

      <div className="preset-grid" role="group" aria-label="Mission presets">
        {MISSION_PRESETS.map((preset) => {
          const Icon = PRESET_ICONS[preset.id] || Gauge;
          const active = presetId === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              className={`preset-pill ${active ? "active" : ""}`}
              aria-pressed={active}
              title={preset.note}
              onClick={() => onPresetSelect(preset.id)}
            >
              <Icon size={13} aria-hidden="true" />
              <span>{preset.name}</span>
            </button>
          );
        })}
      </div>

      <div className="panel-head">
        <h2 className="panel-title">Weighted Criteria</h2>
        <button
          type="button"
          className="reset-inline"
          onClick={onResetWeights}
          title="Reset all eight weights to default"
        >
          <RotateCcw size={11} aria-hidden="true" /> Reset
        </button>
      </div>
      <p className="panel-subtitle">
        {presetId === "custom" ? "Custom profile" : "Mission profile"} · normalized to 100%
      </p>

      <div className="sliders">
        {CRITERIA.map((c) => (
          <label key={c.key} className="slider-row">
            <span className="slider-label">
              {c.label}
              <span className="slider-value">{formatPercent(normalized[c.key])}</span>
            </span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={weights[c.key]}
              onChange={(e) => onWeightChange(c.key, parseFloat(e.target.value))}
              aria-label={`${c.label} weight`}
            />
          </label>
        ))}
      </div>

      <div className="panel-head ranked-head">
        <h2 className="panel-title">Ranked Sites</h2>
        <span className="rank-count">
          {ranked.length}/{totalCount}
        </span>
      </div>

      <div className="filter-bar">
        <div className="search-box">
          <Search size={13} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Search site or country"
            aria-label="Search analog sites by name or region"
          />
          {query && (
            <button
              type="button"
              className="search-clear"
              onClick={() => onQueryChange("")}
              aria-label="Clear search"
            >
              <X size={12} aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="filter-row">
          <label className="min-score" htmlFor="min-score-range">
            Min match
            <input
              id="min-score-range"
              type="range"
              min="0"
              max="0.9"
              step="0.05"
              value={minScore}
              onChange={(e) => onMinScoreChange(parseFloat(e.target.value))}
            />
            <span className="mono">{formatPercent(minScore)}</span>
          </label>
          <span className="rank-count">{ranked.length} shown</span>
        </div>

        <div className="sort-toggle" role="group" aria-label="Sort sites">
          <button
            type="button"
            className={`sort-btn ${sortBy === "score" ? "active" : ""}`}
            aria-pressed={sortBy === "score"}
            onClick={() => onSortByChange("score")}
          >
            <ArrowUpDown size={11} aria-hidden="true" /> Best Match
          </button>
          <button
            type="button"
            className={`sort-btn ${sortBy === "confidence" ? "active" : ""}`}
            aria-pressed={sortBy === "confidence"}
            onClick={() => onSortByChange("confidence")}
          >
            <ShieldCheck size={11} aria-hidden="true" /> Confidence
          </button>
        </div>
      </div>

      {ranked.length === 0 ? (
        <div className="empty-filter">
          <p>No analog sites match this search or threshold.</p>
          <button type="button" className="reset-inline" onClick={onClearFilters}>
            <X size={11} aria-hidden="true" /> Clear filters
          </button>
        </div>
      ) : (
        <motion.ol
          className="ranked-list"
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05 } } }}
          initial="hidden"
          animate="show"
        >
          {ranked.map((site, i) => {
            const color = scoreColor(site.score);
            const region = site.name.split(",").slice(1).join(",").trim();
            return (
              <motion.li
                key={`${target}-${site.id}`}
                className={`rank-item ${selectedId === site.id ? "selected" : ""}`}
                variants={{ hidden: { opacity: 0, x: -20 }, show: { opacity: 1, x: 0 } }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                role="button"
                tabIndex={0}
                aria-pressed={selectedId === site.id}
                onClick={() => onSelect(site.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelect(site.id);
                  }
                }}
              >
                <div className="rank-top">
                  <span className="rank-number">{String(i + 1).padStart(2, "0")}</span>
                  <span className="rank-name">{site.name}</span>
                  <span className="rank-score" style={{ color }}>
                    {formatPercent(site.score)}
                  </span>
                </div>
                <div className="rank-bar">
                  <div
                    className="rank-bar-fill"
                    style={{
                      width: `${site.score * 100}%`,
                      background: color,
                      boxShadow: `0 0 8px ${color}`
                    }}
                  />
                </div>
                <div className="rank-meta">
                  <span>{region || "Analog site"}</span>
                  <span>Conf {site.confidence}%</span>
                </div>
              </motion.li>
            );
          })}
        </motion.ol>
      )}

      {hasFilters && ranked.length > 0 && (
        <button type="button" className="clear-filters-link" onClick={onClearFilters}>
          <X size={11} aria-hidden="true" /> Clear search and threshold
        </button>
      )}
    </aside>
  );
}
