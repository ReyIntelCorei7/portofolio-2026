import { motion } from 'framer-motion';
import './GradientOrbs.css';

export default function GradientOrbs() {
  return (
    <div className="gradient-orbs">
      <motion.div
        className="orb orb-1"
        animate={{
          x: [0, 80, -40, 60, 0],
          y: [0, -60, 40, -20, 0],
          scale: [1, 1.15, 0.9, 1.1, 1],
        }}
        transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
      />
      <motion.div
        className="orb orb-2"
        animate={{
          x: [0, -100, 60, -30, 0],
          y: [0, 50, -80, 30, 0],
          scale: [1, 0.85, 1.15, 0.95, 1],
        }}
        transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
      />
      <motion.div
        className="orb orb-3"
        animate={{
          x: [0, 50, -70, 20, 0],
          y: [0, -40, 60, -50, 0],
          scale: [1, 1.1, 0.85, 1.05, 1],
        }}
        transition={{ duration: 35, repeat: Infinity, ease: 'linear' }}
      />
    </div>
  );
}
