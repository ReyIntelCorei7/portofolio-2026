import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Monitor, Server, Smartphone, Palette } from "lucide-react";
import { SkillsRippleLayer } from "../sumie/JapaneseDetails";
import "./SkillsScene.css";

const skillCategories = [
  {
    title: "Frontend",
    kanji: "表",
    icon: Monitor,
    color: "hsl(250, 90%, 65%)",
    skills: ["HTML", "CSS", "JavaScript", "React", "Tailwind CSS"],
  },
  {
    title: "Backend",
    kanji: "裏",
    icon: Server,
    color: "hsl(160, 80%, 50%)",
    skills: ["PHP", "Laravel", "Node.js", "MySQL", "Python"],
  },
  {
    title: "Mobile & Game",
    kanji: "動",
    icon: Smartphone,
    color: "hsl(25, 95%, 60%)",
    skills: ["Flutter", "React Native", "Unity", "C#"],
  },
  {
    title: "Design Tools",
    kanji: "美",
    icon: Palette,
    color: "hsl(340, 80%, 65%)",
    skills: ["Figma", "Adobe XD", "Photoshop", "Canva"],
  },
];

function SkillCard({ category, index, scrollYProgress, storyStateRef }) {
  const Icon = category.icon;

  const cardStart = 0.15 + index * 0.15;
  const opacity = useTransform(
    scrollYProgress,
    [cardStart, cardStart + 0.08, 0.85, 0.95],
    [0, 1, 1, 0],
  );
  const scale = useTransform(
    scrollYProgress,
    [cardStart, cardStart + 0.1],
    [0.85, 1],
  );
  const rotateY = useTransform(
    scrollYProgress,
    [cardStart, cardStart + 0.12],
    [15, 0],
  );

  const handleEnter = () => {
    if (storyStateRef?.current) {
      storyStateRef.current.hoveredSkillIndex = index;
    }
  };

  const handleLeave = () => {
    if (storyStateRef?.current && storyStateRef.current.hoveredSkillIndex === index) {
      storyStateRef.current.hoveredSkillIndex = -1;
    }
  };

  const handleToggleTap = () => {
    if (!storyStateRef?.current) return;
    storyStateRef.current.hoveredSkillIndex =
      storyStateRef.current.hoveredSkillIndex === index ? -1 : index;
  };

  return (
    <motion.div
      className="skill-card"
      style={{ opacity, scale, rotateY, perspective: 800 }}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      onClick={handleToggleTap}
    >
      <div className="skill-card-header">
        <div
          className="skill-card-icon"
          style={{ background: `${category.color}22`, color: category.color }}
        >
          <Icon size={22} strokeWidth={1.8} />
        </div>
        <h3 className="skill-card-title">{category.title}</h3>
        <span className="jp-skill-kanji" aria-hidden="true">{category.kanji}</span>
      </div>
      <div className="skill-card-list">
        {category.skills.map((skill) => (
          <div key={skill} className="skill-item">
            <div className="skill-dot" style={{ background: category.color }} />
            <span>{skill}</span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

export default function SkillsScene({ storyStateRef }) {
  const containerRef = useRef(null);
  const trackRef = useRef(null);
  const [maxScrollX, setMaxScrollX] = useState(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  useEffect(() => {
    const updateMaxScroll = () => {
      const track = trackRef.current;
      if (!track) return;
      const overflow = Math.max(0, track.scrollWidth - window.innerWidth);
      setMaxScrollX(overflow);
    };
    updateMaxScroll();
    const ro = new ResizeObserver(updateMaxScroll);
    if (trackRef.current) ro.observe(trackRef.current);
    window.addEventListener("resize", updateMaxScroll);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", updateMaxScroll);
    };
  }, []);

  const titleOpacity = useTransform(
    scrollYProgress,
    [0, 0.1, 0.85, 0.95],
    [0, 1, 1, 0],
  );
  const titleY = useTransform(scrollYProgress, [0, 0.1], [30, 0]);

  // Horizontal scroll driven accurately by measured overflow across all viewport widths
  const cardsX = useTransform(scrollYProgress, [0.12, 0.82], [0, -maxScrollX]);
  const cardsOpacity = useTransform(scrollYProgress, [0.85, 0.95], [1, 0]);

  return (
    <div ref={containerRef} className="skills-scene">
      <div className="skills-sticky">
        <SkillsRippleLayer />
        <div className="skills-content">
          <motion.h2
            className="skills-title"
            style={{ opacity: titleOpacity, y: titleY }}
          >
            <span className="skills-title-gradient">MY SKILLS</span>
          </motion.h2>

          <motion.div
            ref={trackRef}
            className="skills-cards-track"
            style={{ x: cardsX, opacity: cardsOpacity }}
          >
            {skillCategories.map((cat, i) => (
              <SkillCard
                key={cat.title}
                category={cat}
                index={i}
                scrollYProgress={scrollYProgress}
                storyStateRef={storyStateRef}
              />
            ))}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
