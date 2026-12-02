import { useRef } from "react";
import { motion, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import {
  Laptop,
  Smartphone,
  Code2,
  ArrowUpRight,
  Sparkles,
} from "lucide-react";
import ProjectDevice3D from "../ProjectDevice3D";
import "./ProjectsScene.css";

const PROJECTS_DATA = [
  {
    id: 1,
    number: "01",
    kanji: "宿",
    title: "YAGATAW HOTEL",
    category: "UI/UX Landing Page",
    description:
      "Landing page hotel bergaya elegan dengan informasi fasilitas, galeri, culinary, dan tempat peristirahatan terbaik.",
    tech: ["HTML", "CSS", "JavaScript", "Figma"],
    color: "hsl(210, 35%, 45%)",
    icon: Laptop,
    image: "/YAGATAW HOTEL.png",
    demoLink: "#",
    codeLink: "#",
    range: [0.1, 0.18, 0.43, 0.49],
    badgeLabel: "Hotel UI/UX Design",
  },
  {
    id: 2,
    number: "02",
    kanji: "商",
    title: "TOKOPEDIA CLONE",
    category: "Landing Page",
    description:
      "Implementasi halaman toko online bertema Tokopedia menggunakan HTML, CSS, JavaScript, dan framework Bootstrap.",
    tech: ["HTML", "CSS", "JavaScript", "Bootstrap"],
    color: "hsl(145, 55%, 40%)",
    icon: Smartphone,
    image: "/tokped.png",
    demoLink: "#",
    codeLink: "#",
    range: [0.51, 0.59, 0.94, 0.99],
    badgeLabel: "E-Commerce Clone",
  },
];

/**
 * Individual Project Card with dedicated scroll-driven zoom and crossfade
 */
function ProjectCard({ project, scrollYProgress }) {
  const IconComponent = project.icon;

  // Zoom from small (scale 0.3, opacity 0) to fullscreen view (scale 1, opacity 1) then fades out as next project comes in
  const scale = useTransform(scrollYProgress, project.range, [0.3, 1, 1, 1.15]);

  const opacity = useTransform(scrollYProgress, project.range, [0, 1, 1, 0]);

  const y = useTransform(scrollYProgress, project.range, [80, 0, 0, -60]);

  const pointerEvents = useTransform(scrollYProgress, (v) =>
    v >= project.range[0] && v <= project.range[3] ? "auto" : "none",
  );

  return (
    <motion.div
      className="project-card-container"
      style={{
        scale,
        opacity,
        y,
        pointerEvents,
      }}
    >
      {/* Large gradient background circle with project's color */}
      <div
        className="project-glow-backdrop"
        style={{
          background: `radial-gradient(circle, ${project.color} 0%, transparent 70%)`,
        }}
      />

      {/* Large semi-transparent project watermark number */}
      <div className="project-watermark-num" aria-hidden="true">
        {project.number}
      </div>

      {/* Main Glassmorphic Card Surface */}
      <div
        className="project-fullscreen-card"
        style={{
          "--card-accent-color": project.color,
        }}
      >
        {/* Left Column: Details & Tech */}
        <div className="project-content-col">
          <div className="project-meta-header">
            <span className="project-index-pill">PROJECT {project.number}</span>
            <div className="project-category-badge">
              <IconComponent size={14} />
              <span>{project.category}</span>
            </div>
            <span className="jp-project-kanji" aria-hidden="true">{project.kanji}</span>
          </div>

          <h3 className="project-title">{project.title}</h3>

          <p className="project-description">{project.description}</p>

          <div className="project-tech-list">
            {project.tech.map((t, idx) => (
              <span key={idx} className="project-tech-chip">
                <span className="project-tech-dot" />
                {t}
              </span>
            ))}
          </div>

          <div className="project-actions">
            <a
              href={project.demoLink}
              className="project-action-btn-primary"
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>Explore Project</span>
              <ArrowUpRight size={17} />
            </a>

            <a
              href={project.codeLink}
              className="project-action-btn-secondary"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Code2 size={16} />
              <span>Source Details</span>
            </a>
          </div>
        </div>

        {/* Right Column: Interactive 3D Hardware Showcase */}
        <div className="project-visual-col">
          <div className="project-preview-mockup">
            <div className="mockup-window-header">
              <span className="mockup-dot red" />
              <span className="mockup-dot yellow" />
              <span className="mockup-dot green" />
              <span className="mockup-tab-title">
                {project.title.toLowerCase()}.reynara.dev
              </span>
            </div>

            <div className="mockup-window-body">
              <div className="mockup-feature-badge">
                <Sparkles size={13} />
                <span>{project.badgeLabel}</span>
              </div>

              <div className="mockup-center-graphic">
                {project.image ? (
                  <ProjectDevice3D
                    image={project.image}
                    variant={project.id === 1 ? "laptop" : "phone"}
                    accentColor={project.color}
                    title={project.title}
                  />
                ) : (
                  <div className="mockup-icon-box">
                    <IconComponent size={32} />
                  </div>
                )}
                <div className="mockup-preview-label">{project.title}</div>
              </div>

              <div className="mockup-status-bar">
                <span className="mockup-status-active">
                  <span className="mockup-status-dot" />
                  Production Ready
                </span>
                <span>Case Study & Spec</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/**
 * ProjectsScene
 * Height: 600vh, Sticky frame: 100vh
 * Features scroll-driven title entrance and 4 fullscreen zoom project crossfades
 */
export function ProjectsScene({ storyStateRef }) {
  const containerRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    if (storyStateRef?.current) {
      storyStateRef.current.activeProjectIndex = v >= 0.5 ? 1 : 0;
    }
  });

  // Section title "MY PROJECTS" appears first (0 - 0.1 progress)
  const titleOpacity = useTransform(
    scrollYProgress,
    [0.01, 0.04, 0.08, 0.12],
    [0, 1, 1, 0],
  );

  const titleScale = useTransform(
    scrollYProgress,
    [0.01, 0.04, 0.08, 0.12],
    [0.85, 1, 1, 1.08],
  );

  const titleY = useTransform(
    scrollYProgress,
    [0.01, 0.04, 0.08, 0.12],
    [40, 0, 0, -40],
  );

  // Overall scene bottom progress line
  const progressLineScaleX = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const progressBarOpacity = useTransform(scrollYProgress, [0, 0.04, 0.94, 1], [0, 1, 1, 0]);

  return (
    <section
      ref={containerRef}
      className="projects-scene-container"
      id="projects"
    >
      <div className="projects-sticky-frame">
        {/* Subtle background tech grid */}
        <div className="projects-grid-bg" />

        {/* Section title "MY PROJECTS" (0 - 0.1 progress) */}
        <motion.div
          className="projects-intro-title-wrapper"
          style={{
            opacity: titleOpacity,
            scale: titleScale,
            y: titleY,
          }}
        >
          <div className="projects-intro-badge">
            <Sparkles size={14} />
            <span>Featured Showcase</span>
          </div>
          <h2 className="projects-intro-heading">MY PROJECTS</h2>
          <p className="projects-intro-subtitle">
            Eksplorasi pilihan karya aplikasi web interaktif, aplikasi mobile,
            dan pengembangan game
          </p>
        </motion.div>

        {/* 4 Project cards zooming from scale 0.3 to 1 and crossfading */}
        <div className="projects-cards-wrapper">
          {PROJECTS_DATA.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              scrollYProgress={scrollYProgress}
            />
          ))}
        </div>

        {/* Side Indicator / Quick Tracker */}
        <div className="projects-tracker-bar" aria-hidden="true">
          {PROJECTS_DATA.map((proj) => (
            <TrackerDot
              key={proj.id}
              project={proj}
              scrollYProgress={scrollYProgress}
            />
          ))}
        </div>

        {/* Bottom scene progress bar */}
        <motion.div className="projects-bottom-progress" style={{ opacity: progressBarOpacity }}>
          <motion.div
            className="projects-bottom-progress-fill"
            style={{ scaleX: progressLineScaleX }}
          />
        </motion.div>
      </div>
    </section>
  );
}

/**
 * Side dot indicator tracking which project is active
 */
function TrackerDot({ project, scrollYProgress }) {
  const opacity = useTransform(scrollYProgress, (v) =>
    v >= project.range[0] && v <= project.range[3] ? 1 : 0.4,
  );

  const scale = useTransform(scrollYProgress, (v) =>
    v >= project.range[0] && v <= project.range[3] ? 1.15 : 1,
  );

  const background = useTransform(scrollYProgress, (v) =>
    v >= project.range[0] && v <= project.range[3]
      ? "var(--accent-gradient)"
      : "hsla(0, 0%, 100%, 0.08)",
  );

  const color = useTransform(scrollYProgress, (v) =>
    v >= project.range[0] && v <= project.range[3]
      ? "#ffffff"
      : "var(--text-muted)",
  );

  return (
    <motion.div
      className="projects-tracker-dot"
      style={{
        opacity,
        scale,
        background,
        color,
      }}
    >
      {project.number}
    </motion.div>
  );
}

export default ProjectsScene;
