import { motion } from "framer-motion";
import { Flame, Moon, Orbit } from "lucide-react";

export default function Header({ target, onTargetChange }) {
  return (
    <motion.header
      className="app-header"
      initial={{ opacity: 0, y: -16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.5 }}
    >
      <div className="header-brand">
        <Orbit className="header-logo" size={24} aria-hidden="true" />
        <div className="header-text">
          <strong>Analog Site Finder</strong>
          <span>Planetary Mission Control · NASA Space Apps 2026</span>
        </div>
      </div>

      <div className="target-toggle" role="group" aria-label="Target body">
        <button
          type="button"
          className={`target-btn ${target === "moon" ? "active" : ""}`}
          aria-pressed={target === "moon"}
          onClick={() => onTargetChange("moon")}
        >
          <Moon size={14} aria-hidden="true" /> Moon
        </button>
        <button
          type="button"
          className={`target-btn ${target === "mars" ? "active" : ""}`}
          aria-pressed={target === "mars"}
          onClick={() => onTargetChange("mars")}
        >
          <Flame size={14} aria-hidden="true" /> Mars
        </button>
      </div>
    </motion.header>
  );
}
