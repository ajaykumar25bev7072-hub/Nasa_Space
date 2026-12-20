// Scientific criteria for planetary analog fidelity.
// Terminology aligned with NASA analog-mission and ESA PANGAEA methodology:
//   - NASA "Salient Characteristics for Terrestrial Analog Engineering Test Sites"
//     (NTRS 20000105009): terrain, soil/regolith properties, meteorology,
//     geologic features, biological history, remoteness.
//   - NASA Mars Exploration Zone / HEM-SAG site-selection criteria (2016):
//     scientific interest, ISRU resources (regolith, minerals, volatiles,
//     water ice), accessibility, terrain safety.
//   - ESA PANGAEA geology training: lithology & impact-crater analogs.
export const CRITERIA = [
  { key: "terrainFidelity", label: "Terrain Fidelity", short: "Terrain", weight: 0.18 },
  { key: "aridityIndex", label: "Aridity Index", short: "Aridity", weight: 0.12 },
  { key: "thermalExtremes", label: "Thermal Extremes", short: "Thermal", weight: 0.10 },
  { key: "isolationIndex", label: "Isolation Index", short: "Isolation", weight: 0.10 },
  { key: "lithologyMatch", label: "Lithology Match", short: "Lithology", weight: 0.20 },
  { key: "radiationEnvironment", label: "Radiation Environment", short: "Radiation", weight: 0.10 },
  { key: "regolithProperties", label: "Regolith Properties", short: "Regolith", weight: 0.12 },
  { key: "volatileResources", label: "Volatile Resources", short: "Volatiles", weight: 0.08 }
];

// Single similarity floor shared by the details panel and the rationale engine.
export const SIMILARITY_THRESHOLD = 0.6;

export const DEFAULT_WEIGHTS = CRITERIA.reduce((acc, c) => {
  acc[c.key] = c.weight;
  return acc;
}, {});

// Mission profiles. Each weight map sums to 1.0.
export const MISSION_PRESETS = [
  {
    id: "balanced",
    name: "Balanced Baseline",
    note: "Equal-weight baseline across all eight criteria.",
    weights: { ...DEFAULT_WEIGHTS }
  },
  {
    id: "rover",
    name: "Rover Mobility & Navigation",
    note: "Prioritizes terrain, regolith, and lithology for surface mobility.",
    weights: {
      terrainFidelity: 0.30,
      aridityIndex: 0.06,
      thermalExtremes: 0.06,
      isolationIndex: 0.04,
      lithologyMatch: 0.10,
      radiationEnvironment: 0.04,
      regolithProperties: 0.28,
      volatileResources: 0.12
    }
  },
  {
    id: "astrobiology",
    name: "Astrobiology & Sample Return",
    note: "Prioritizes lithology, volatiles, and geochemistry for life detection and sampling.",
    weights: {
      terrainFidelity: 0.04,
      aridityIndex: 0.12,
      thermalExtremes: 0.06,
      isolationIndex: 0.06,
      lithologyMatch: 0.32,
      radiationEnvironment: 0.06,
      regolithProperties: 0.12,
      volatileResources: 0.22
    }
  },
  {
    id: "habitat",
    name: "Human Habitat & ISRU",
    note: "Prioritizes radiation, thermal, volatiles, and access for crewed operations and ISRU.",
    weights: {
      terrainFidelity: 0.10,
      aridityIndex: 0.04,
      thermalExtremes: 0.20,
      isolationIndex: 0.12,
      lithologyMatch: 0.04,
      radiationEnvironment: 0.24,
      regolithProperties: 0.06,
      volatileResources: 0.20
    }
  }
];

export function normalizeWeights(weights) {
  const total = CRITERIA.reduce((sum, c) => sum + (Number(weights && weights[c.key]) || 0), 0);
  if (total <= 0) {
    const even = 1 / CRITERIA.length;
    return CRITERIA.reduce((acc, c) => ({ ...acc, [c.key]: even }), {});
  }
  return CRITERIA.reduce(
    (acc, c) => ({ ...acc, [c.key]: (Number(weights && weights[c.key]) || 0) / total }),
    {}
  );
}

function getSim(site, target) {
  if (!site) return {};
  return site[target] || site.mars || {};
}

export function scoreSite(site, weights, target) {
  const sim = getSim(site, target);
  const w = normalizeWeights(weights);
  const raw = CRITERIA.reduce((sum, c) => sum + w[c.key] * (Number(sim[c.key]) || 0), 0);
  return Math.round(raw * 1000) / 1000;
}

// Confidence (0-100) derived from the site's data-quality metadata.
export function confidenceScore(site) {
  const q = Number(site && site.dataQuality);
  if (!Number.isFinite(q) || q <= 0) return 70;
  return Math.round(Math.min(1, Math.max(0, q)) * 100);
}

export function scoreColor(score) {
  if (score >= 0.8) return "#10b981";
  if (score >= 0.6) return "#f59e0b";
  return "#ef4444";
}

export function confidenceColor(score) {
  if (score >= 85) return "#10b981";
  if (score >= 70) return "#06b6d4";
  return "#f59e0b";
}

export function rankSites(sites, weights, target) {
  return (sites || [])
    .map((site) => ({
      ...site,
      score: scoreSite(site, weights, target),
      confidence: confidenceScore(site)
    }))
    .sort((a, b) => b.score - a.score);
}

export const formatPercent = (value) => (value * 100).toFixed(0) + "%";

// Shared strengths/challenges evaluation so every panel uses the same rules.
export function evaluateSite(site, target) {
  const sim = getSim(site, target);
  const ranked = [...CRITERIA].sort(
    (a, b) => (Number(sim[b.key]) || 0) - (Number(sim[a.key]) || 0)
  );
  const strengths = ranked
    .filter((c) => (Number(sim[c.key]) || 0) >= SIMILARITY_THRESHOLD)
    .slice(0, 3);
  const challenges = ranked
    .filter((c) => (Number(sim[c.key]) || 0) < SIMILARITY_THRESHOLD)
    .reverse();
  return { sim, ranked, strengths, challenges };
}

// Dynamic scientific reasoning for a site/target/weight combination.
export function analyzeSite(site, target, weights) {
  const { sim, ranked, strengths, challenges } = evaluateSite(site, target);
  const otherKey = target === "moon" ? "mars" : "moon";
  const other = (site && site[otherKey]) || {};
  const otherLabel = target === "moon" ? "Mars" : "Moon";

  const crossDeltas = CRITERIA.map((c) => ({
    key: c.key,
    label: c.label,
    delta: (Number(sim[c.key]) || 0) - (Number(other[c.key]) || 0)
  })).sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));
  const biggestGap = crossDeltas[0];

  const score = scoreSite(site, weights || DEFAULT_WEIGHTS, target);
  const targetLabel = target === "moon" ? "the Moon" : "Mars";
  const top = ranked[0];

  const summary =
    `${site.name} achieves ${formatPercent(score)} analog fidelity to ${targetLabel} ` +
    `across ${CRITERIA.length} weighted criteria. ` +
    `Strongest signature: ${top.label} (${formatPercent(sim[top.key])}).` +
    (challenges.length
      ? ` Limiting factor: ${challenges[0].label} at ${formatPercent(sim[challenges[0].key])}.`
      : " No criterion falls below the 60% similarity floor.");

  return {
    score,
    strengths: strengths.length
      ? strengths.map((c) => `${c.label} (${formatPercent(sim[c.key])})`)
      : ["No criterion meets the 60% strength threshold"],
    challenges: challenges.length
      ? challenges.map((c) => `${c.label} only ${formatPercent(sim[c.key])} analogous`)
      : ["No criterion falls below the 60% similarity floor"],
    biggestCrossBodyGap: biggestGap
      ? `${biggestGap.label} differs by ${(biggestGap.delta * 100).toFixed(0)} pts vs ${otherLabel}`
      : null,
    summary
  };
}
