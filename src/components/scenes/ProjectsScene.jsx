import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  Laptop,
  Smartphone,
  Gamepad2,
  Layers,
  Code2,
  ArrowUpRight,
  Sparkles,
} from "lucide-react";
import "./ProjectsScene.css";

const PROJECTS_DATA = [
  {
    id: 1,
    number: "01",
    title: "EduConnect",
    category: "Web Application",
    description:
      "Platform pembelajaran online interaktif untuk siswa SMK dengan fitur video conference, quiz, dan tracking progress.",
    tech: ["React", "Node.js", "MongoDB", "Socket.io"],
    color: "hsl(250, 90%, 65%)",
    icon: Laptop,
    demoLink: "#",
    codeLink: "#",
    range: [0.1, 0.17, 0.28, 0.33],
    badgeLabel: "Fullstack Platform",
  },
  {
    id: 2,
    number: "02",
    title: "FoodieGo",
    category: "Mobile Application",
    description:
      "Aplikasi delivery makanan lokal dengan fitur real-time tracking, payment gateway, dan review system.",
    tech: ["Flutter", "Firebase", "Google Maps API"],
    color: "hsl(160, 80%, 50%)",
    icon: Smartphone,
    demoLink: "#",
    codeLink: "#",
    range: [0.32, 0.39, 0.5, 0.55],
    badgeLabel: "Mobile App",
  },
  {
    id: 3,
    number: "03",
    title: "PixelQuest",
    category: "Game Development",
    description:
      "Game 2D platformer dengan pixel art style, 20+ level, boss fights, dan leaderboard online.",
    tech: ["Unity", "C#", "Photoshop"],
    color: "hsl(25, 95%, 60%)",
    icon: Gamepad2,
    demoLink: "#",
    codeLink: "#",
    range: [0.54, 0.61, 0.72, 0.77],
    badgeLabel: "Indie Game",
  },
  {
    id: 4,
    number: "04",
    title: "BrandForge",
    category: "UI/UX Design",
    description:
      "Redesign complete branding dan UI/UX untuk startup e-commerce lokal, meningkatkan conversion rate 40%.",
    tech: ["Figma", "Adobe XD", "Illustrator"],
    color: "hsl(340, 80%, 65%)",
    icon: Layers,
    demoLink: "#",
    codeLink: "#",
    range: [0.76, 0.83, 0.94, 0.99],
    badgeLabel: "Design System",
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

        {/* Right Column: Interactive Mockup Visual */}
        <div className="project-visual-col" aria-hidden="true">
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
                <div className="mockup-icon-box">
                  <IconComponent size={32} />
                </div>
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
export function ProjectsScene() {
  const containerRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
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
        <div className="projects-bottom-progress">
          <motion.div
            className="projects-bottom-progress-fill"
            style={{ scaleX: progressLineScaleX }}
          />
        </div>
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
