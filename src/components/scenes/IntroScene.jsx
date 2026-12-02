import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { AnimatedText } from "../AnimatedText";
import { IntroSumieLayer } from "../sumie/JapaneseDetails";
import "./IntroScene.css";

export default function IntroScene() {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const subtitleOpacity = useTransform(scrollYProgress, [0.25, 0.4], [0, 1]);
  const subtitleY = useTransform(scrollYProgress, [0.25, 0.4], [30, 0]);

  const lineScaleX = useTransform(scrollYProgress, [0.45, 0.65], [0, 1]);
  const lineOpacity = useTransform(scrollYProgress, [0.45, 0.55], [0, 1]);

  const fadeOutOpacity = useTransform(scrollYProgress, [0.7, 1], [1, 0]);
  const fadeOutScale = useTransform(scrollYProgress, [0.7, 1], [1, 0.92]);

  const scrollIndicatorOpacity = useTransform(
    scrollYProgress,
    [0, 0.15],
    [1, 0],
  );
  const bgGradientOpacity = useTransform(scrollYProgress, [0, 0.5], [0.5, 0.2]);

  return (
    <div ref={containerRef} className="intro-scene">
      <div className="intro-sticky">
        {/* Background gradient */}
        <motion.div
          className="intro-bg-gradient"
          style={{ opacity: bgGradientOpacity }}
        />

        {/* Noise overlay */}
        <div className="intro-noise" />

        {/* Sumi-e mountains, pine, and swaying tanzaku branch */}
        <IntroSumieLayer />

        {/* Main content */}
        <motion.div
          className="intro-content"
          style={{ opacity: fadeOutOpacity, scale: fadeOutScale }}
        >
          <span className="jp-card-hanko" aria-hidden="true">玲</span>
          {/* Name - character by character */}
          <h1 className="intro-name">
            <AnimatedText
              text="REYNARA PRATAMA"
              scrollYProgress={scrollYProgress}
              startProgress={0}
              endProgress={0.3}
              className="intro-name-text"
            />
          </h1>

          {/* Subtitle */}
          <motion.p
            className="intro-subtitle"
            style={{ opacity: subtitleOpacity, y: subtitleY }}
          >
            XII PPLG 2 • Creative Developer
          </motion.p>

          {/* Decorative line */}
          <motion.div
            className="intro-line"
            style={{ scaleX: lineScaleX, opacity: lineOpacity }}
          />
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          className="intro-scroll-indicator"
          style={{ opacity: scrollIndicatorOpacity }}
        >
          <span className="intro-scroll-text">Scroll to explore</span>
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          >
            <ChevronDown size={20} strokeWidth={1.5} />
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
