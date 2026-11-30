import { motion, useScroll, useSpring, useTransform, useMotionValueEvent } from 'framer-motion';
import { useState } from 'react';
import './ScrollProgress.css';

export default function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });
  const [percent, setPercent] = useState(0);
  const [hovered, setHovered] = useState(false);

  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    setPercent(Math.round(v * 100));
  });

  const indicatorLeft = useTransform(scaleX, (v) => `${v * 100}%`);

  return (
    <div
      className="scroll-progress-container"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <motion.div className="scroll-progress-bar" style={{ scaleX }} />
      {hovered && (
        <motion.div
          className="scroll-progress-indicator"
          style={{ left: indicatorLeft }}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <span className="scroll-progress-text">{percent}%</span>
        </motion.div>
      )}
    </div>
  );
}
