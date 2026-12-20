import { motion } from "framer-motion";

export default function EarthGlobe({ style }) {
  return (
    <motion.div
      className="earth-container"
      style={style}
      aria-hidden="true"
    >
      <div className="earth-sphere" />
    </motion.div>
  );
}
