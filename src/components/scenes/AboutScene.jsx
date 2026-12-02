import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { WordByWord } from "../AnimatedText";
import { AboutSakuraWash } from "../sumie/JapaneseDetails";
import "./AboutScene.css";

const stats = [
  { value: "18", label: "Tahun" },
  { value: "XII PPLG 2", label: "Kelas" },
  { value: "2008", label: "Lahir" },
];

export default function AboutScene() {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // Title
  const titleOpacity = useTransform(
    scrollYProgress,
    [0, 0.12, 0.8, 0.95],
    [0, 1, 1, 0],
  );
  const titleY = useTransform(scrollYProgress, [0, 0.12], [40, 0]);

  // Avatar
  const avatarScale = useTransform(
    scrollYProgress,
    [0.12, 0.3, 0.8, 0.95],
    [0.5, 1, 1, 0.8],
  );
  const avatarOpacity = useTransform(
    scrollYProgress,
    [0.12, 0.25, 0.8, 0.95],
    [0, 1, 1, 0],
  );

  // Stats
  const statsOpacity = useTransform(
    scrollYProgress,
    [0.42, 0.54, 0.8, 0.95],
    [0, 1, 1, 0],
  );
  const stat1Y = useTransform(scrollYProgress, [0.42, 0.52], [32, 0]);
  const stat2Y = useTransform(scrollYProgress, [0.45, 0.55], [32, 0]);
  const stat3Y = useTransform(scrollYProgress, [0.48, 0.58], [32, 0]);
  const statYValues = [stat1Y, stat2Y, stat3Y];

  // Fade all
  const contentOpacity = useTransform(scrollYProgress, [0.85, 1], [1, 0]);

  return (
    <div ref={containerRef} className="about-scene">
      <div className="about-sticky">
        <AboutSakuraWash />
        <motion.div
          className="about-content"
          style={{ opacity: contentOpacity }}
        >
          <span className="jp-card-hanko" aria-hidden="true">道</span>
          {/* Section title */}
          <motion.h2
            className="about-title"
            style={{ opacity: titleOpacity, y: titleY }}
          >
            <span className="about-title-gradient">ABOUT ME</span>
          </motion.h2>

          <div className="about-layout">
            {/* Avatar */}
            <motion.div
              className="about-avatar-wrapper"
              style={{ scale: avatarScale, opacity: avatarOpacity }}
            >
              <div className="about-avatar">
                <img
                  src="/reynara.jpeg?v=2"
                  alt="Foto Reynara Pratama"
                  className="about-avatar-photo"
                  loading="eager"
                />
              </div>
              <span className="jp-avatar-seal" aria-hidden="true">玲</span>
              <div className="about-avatar-ring" />
            </motion.div>

            {/* Bio */}
            <div className="about-bio">
              <WordByWord
                text="Saya Reynara Pratama, siswa kelas XII PPLG 2 yang berusia 18 tahun dan lahir pada 2008. Saya passionate di bidang pengembangan perangkat lunak serta percaya bahwa teknologi dan kreativitas dapat mengubah dunia, satu baris kode pada satu waktu."
                scrollYProgress={scrollYProgress}
                startProgress={0.25}
                endProgress={0.55}
                className="about-bio-text"
              />
            </div>
          </div>

          {/* Stats */}
          <motion.div className="about-stats" style={{ opacity: statsOpacity }}>
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                className="about-stat-card"
                style={{ y: statYValues[i] }}
              >
                <span className="about-stat-value">{stat.value}</span>
                <span className="about-stat-label">{stat.label}</span>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
