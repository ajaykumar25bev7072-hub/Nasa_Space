import { useMemo, useState } from "react";
import { ChevronDown } from "lucide-react";
import { analyzeSite } from "../utils/scoring";

export default function ScientificRationale({ site, target, weights }) {
  const [open, setOpen] = useState(false);

  const analysis = useMemo(
    () => (site ? analyzeSite(site, target, weights) : null),
    [site, target, weights]
  );

  if (!site || !analysis) return null;

  return (
    <section className={`scientific-rationale ${open ? "open" : ""}`}>
      <button
        type="button"
        className="rationale-toggle"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="rationale-body"
      >
        <span>Scientific Rationale</span>
        <ChevronDown className="rationale-caret" size={16} aria-hidden="true" />
      </button>

      <div className="rationale-body" id="rationale-body">
        <p className="rationale-summary">{analysis.summary}</p>

        <div className="rationale-grid">
          <div className="rationale-card">
            <h4>Key Analog Features</h4>
            <ul>
              {(site.keyFeatures || []).map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </div>
          <div className="rationale-card">
            <h4>Mission Suitability Drivers</h4>
            <ul>
              {analysis.strengths.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>
          <div className="rationale-card warn">
            <h4>Limitations / Challenges</h4>
            <ul>
              {(site.limitations || []).map((l) => (
                <li key={l} className="warn">
                  {l}
                </li>
              ))}
              {analysis.challenges
                .filter((c) => !site.limitations || !site.limitations.includes(c))
                .slice(0, 2)
                .map((c) => (
                  <li key={c} className="warn">
                    {c}
                  </li>
                ))}
            </ul>
          </div>
          <div className="rationale-card">
            <h4>Mission History</h4>
            <ul>
              {(site.missionHistory || []).map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="rationale-refs">
          <h4>Scientific References</h4>
          <ul>
            {(site.scientificReferences || []).map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </div>

        {analysis.biggestCrossBodyGap && (
          <p className="rationale-gap">Cross-body note: {analysis.biggestCrossBodyGap}.</p>
        )}
      </div>
    </section>
  );
}
