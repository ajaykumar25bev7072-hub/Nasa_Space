import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { MotionConfig, motion } from "framer-motion";
import { BookOpen, Printer, X } from "lucide-react";
import data from "./data/sites.json";
import { DEFAULT_WEIGHTS, MISSION_PRESETS, rankSites, CRITERIA } from "./utils/scoring";
import Hero from "./components/Hero";
import Header from "./components/Header";
import Starfield from "./components/Starfield";
import ScrollProgress from "./components/ScrollProgress";
import Sidebar from "./components/Sidebar";
const MapView = lazy(() => import("./components/MapView"));
import DetailsPanel from "./components/DetailsPanel";
import ErrorBoundary from "./components/ErrorBoundary";

export default function App() {
  const [target, setTarget] = useState("mars");
  const [weights, setWeights] = useState({ ...DEFAULT_WEIGHTS });
  const [presetId, setPresetId] = useState("balanced");
  const [selectedId, setSelectedId] = useState(data.sites[0].id);
  const [compareId, setCompareId] = useState(null);
  const [showMethodology, setShowMethodology] = useState(false);
  const [query, setQuery] = useState("");
  const [minScore, setMinScore] = useState(0);
  const [sortBy, setSortBy] = useState("score");
  const [resetNonce, setResetNonce] = useState(0);

  const ranked = useMemo(() => rankSites(data.sites, weights, target), [weights, target]);
  const selected = ranked.find((site) => site.id === selectedId) || ranked[0];
  const compareSite =
    compareId && selected && compareId !== selected.id
      ? ranked.find((site) => site.id === compareId) || null
      : null;

  const visibleSites = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = ranked.filter((site) => {
      const region = site.name.split(",").slice(1).join(",");
      const haystack = `${site.name} ${region}`.toLowerCase();
      return (!q || haystack.includes(q)) && site.score >= minScore - 0.0001;
    });
    return [...filtered].sort((a, b) =>
      sortBy === "confidence"
        ? b.confidence - a.confidence || b.score - a.score
        : b.score - a.score
    );
  }, [ranked, query, minScore, sortBy]);

  useEffect(() => {
    if (!showMethodology) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") setShowMethodology(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showMethodology]);

  const handleWeightChange = (key, value) => {
    setWeights((prev) => ({ ...prev, [key]: value }));
    setPresetId("custom");
  };

  const handlePresetSelect = (id) => {
    const preset = MISSION_PRESETS.find((p) => p.id === id);
    if (!preset) return;
    setWeights({ ...preset.weights });
    setPresetId(id);
  };

  const handleResetWeights = () => {
    setWeights({ ...DEFAULT_WEIGHTS });
    setPresetId("balanced");
  };

  const handleToggleCompare = () => {
    if (!selected) return;
    setCompareId((prev) => (prev === selected.id ? null : selected.id));
  };

  const handleGlobalReset = () => {
    setTarget("mars");
    setWeights({ ...DEFAULT_WEIGHTS });
    setPresetId("balanced");
    setSelectedId(data.sites[0].id);
    setCompareId(null);
    setQuery("");
    setMinScore(0);
    setSortBy("score");
    setShowMethodology(false);
    setResetNonce((n) => n + 1);
  };

  const scrollToDashboard = () => {
    const el = document.getElementById("dashboard");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const targetLabel = target === "moon" ? "the Moon" : "Mars";

  return (
    <MotionConfig reducedMotion="user">
      <div className="app" data-target={target}>
        <Starfield />
        <ScrollProgress />
        <Hero onStart={scrollToDashboard} />

        <Header target={target} onTargetChange={setTarget} />

        <motion.main
          className="layout"
          id="dashboard"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          <motion.aside
            className="sidebar-wrap"
            initial={{ opacity: 0, x: -50, filter: "blur(10px)" }}
            animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          >
            <Sidebar
              ranked={visibleSites}
              totalCount={ranked.length}
              weights={weights}
              presetId={presetId}
              onPresetSelect={handlePresetSelect}
              onWeightChange={handleWeightChange}
              onResetWeights={handleResetWeights}
              target={target}
              selectedId={selected ? selected.id : null}
              onSelect={setSelectedId}
              query={query}
              onQueryChange={setQuery}
              minScore={minScore}
              onMinScoreChange={setMinScore}
              sortBy={sortBy}
              onSortByChange={setSortBy}
              onClearFilters={() => {
                setQuery("");
                setMinScore(0);
              }}
            />
          </motion.aside>

          <motion.div
            className="map-wrap"
            initial={{ opacity: 0, scale: 0.95, filter: "blur(8px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            transition={{ duration: 0.9, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            <ErrorBoundary
              key={`map-${target}-${selected ? selected.id : "none"}-${resetNonce}`}
              title="Map module offline"
              message="The map could not render. Sidebar ranking and the site dossier are still active."
            >
              <Suspense fallback={<div className="map-skeleton hud-skeleton" role="status" aria-label="Loading orbital map"><span className="skeleton-ring" aria-hidden="true" /><div className="skeleton-copy"><strong>Initializing Orbital Map</strong><span>Loading terrain tiles and site telemetry…</span></div></div>}>
                <MapView
                  sites={visibleSites}
                  selected={selected}
                  onSelect={setSelectedId}
                  target={target}
                  onReset={handleGlobalReset}
                  resetNonce={resetNonce}
                />
              </Suspense>
            </ErrorBoundary>
          </motion.div>

          <motion.aside
            className="details-wrap"
            initial={{ opacity: 0, x: 50, filter: "blur(10px)" }}
            animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.8, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            <ErrorBoundary
              key={`details-${selected ? selected.id : "none"}-${target}-${compareId}`}
              title="Dossier module offline"
              message="The selected site dossier could not render. Try another site or reset the dashboard."
            >
              <DetailsPanel
                site={selected}
                target={target}
                weights={weights}
                compareSite={compareSite}
                isBaseline={Boolean(selected && compareId === selected.id)}
                onToggleCompare={handleToggleCompare}
                onClearCompare={() => setCompareId(null)}
              />
            </ErrorBoundary>
          </motion.aside>
        </motion.main>

        <footer className="app-footer">
          <span>
            {data.sites.length} analog sites · NASA Space Apps Challenge 2026 · Scores indicative;
            field assessment required
          </span>
          <span className="footer-actions">
            <button className="footer-btn" onClick={() => setShowMethodology(true)}>
              <BookOpen size={13} aria-hidden="true" /> Methodology
            </button>
            <button className="footer-btn" onClick={() => window.print()}>
              <Printer size={13} aria-hidden="true" /> Export Report
            </button>
          </span>
          <span className="legend">
            <i style={{ background: "#10b981" }} /> ≥80%
            <i style={{ background: "#f59e0b" }} /> ≥60%
            <i style={{ background: "#ef4444" }} /> &lt;60%
          </span>
        </footer>

        {showMethodology && (
          <div className="modal-backdrop" onClick={() => setShowMethodology(false)}>
            <div
              className="modal-card"
              role="dialog"
              aria-modal="true"
              aria-labelledby="methodology-title"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-head">
                <h3 id="methodology-title">Scoring Methodology</h3>
                <button
                  className="modal-close"
                  onClick={() => setShowMethodology(false)}
                  aria-label="Close methodology"
                  type="button"
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </div>
              <div className="modal-body">
                <p>
                  Each site is scored as a weighted sum of eight analog-fidelity criteria,
                  normalized so weights sum to 1. Criteria are derived from NASA analog-mission
                  practice (NTRS 20000105009; Mars Exploration Zone criteria, 2016) and ESA
                  PANGAEA geology training.
                </p>
                <ul>
                  {CRITERIA.map((c) => (
                    <li key={c.key}>
                      <strong>{c.label}</strong>: {Math.round(DEFAULT_WEIGHTS[c.key] * 100)}%
                    </li>
                  ))}
                </ul>
                <p>
                  Scores are indicative only. Actual mission suitability requires field
                  assessment, vehicle capability analysis, and site-specific safety review.
                </p>
                <p>
                  Dossier for {selected ? selected.name : "the selected site"} — {targetLabel}.
                  Use Export Report to open your browser print dialog and save a NASA technical
                  brief PDF.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </MotionConfig>
  );
}
