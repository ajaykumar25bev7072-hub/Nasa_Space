import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Satellite } from "lucide-react";
import EarthGlobe from "./EarthGlobe";

export default function Hero({ onStart }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"]
  });
  const { scrollY } = useScroll();
  const earthScale = useTransform(scrollY, [0, 600], [1, 3]);
  const earthRotate = useTransform(scrollY, [0, 600], [0, 180]);
  const earthOpacity = useTransform(scrollY, [0, 600], [1, 0]);

  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1, 1.08]);
  const btnOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const btnScale = useTransform(scrollYProgress, [0, 0.5], [1, 0.9]);
  const contentY = useTransform(scrollYProgress, [0, 1], [0, -60]);

  return (
    <motion.section
      ref={ref}
      className="hero-section"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.1, ease: "easeOut" }}
    >
      <motion.div
        className="hero-bg"
        style={{ y: bgY, scale: bgScale, willChange: "transform" }}
      />
      <EarthGlobe
        style={{
          scale: earthScale,
          rotate: earthRotate,
          opacity: earthOpacity,
          willChange: "transform, opacity"
        }}
      />
      <div className="hero-overlay" />
      <motion.div
        className="hero-content"
        style={{ y: contentY }}
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
      >
        <span className="hero-eyebrow">
          <Satellite size={13} aria-hidden="true" /> NASA Space Apps Challenge 2026
        </span>
        <h1 className="hero-title">Analog Site Finder</h1>
        <p className="hero-subtitle">
          Rank Earth&apos;s most extreme landscapes by how closely they mimic the Moon and Mars —
          weighted by the criteria that matter to your mission.
        </p>
        <motion.button
          className="hero-btn"
          onClick={onStart}
          style={{ opacity: btnOpacity, scale: btnScale, willChange: "transform, opacity" }}
        >
          Start Exploration
        </motion.button>
      </motion.div>
    </motion.section>
  );
}
