import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { GraduationCap, Trophy, Rocket, Briefcase, Palette, Star } from 'lucide-react';
import './TimelineScene.css';

const iconMap = { GraduationCap, Trophy, Rocket, Briefcase, Palette, Star };

const milestones = [
  { year: '2022', title: 'Masuk SMK Jurusan PPLG', description: 'Memulai perjalanan di dunia programming dan game development', icon: 'GraduationCap' },
  { year: '2023', title: 'Juara 2 Lomba Web Design', description: 'Kompetisi tingkat kota — membangun website sekolah responsif', icon: 'Trophy' },
  { year: '2023', title: 'Project Pertama: EduConnect', description: 'Membangun platform e-learning untuk tugas akhir semester', icon: 'Rocket' },
  { year: '2024', title: 'Magang di Startup Lokal', description: 'Frontend developer intern — belajar React dan kolaborasi tim', icon: 'Briefcase' },
  { year: '2024', title: 'Freelance UI/UX Designer', description: 'Mulai menerima project design dari klien UMKM lokal', icon: 'Palette' },
  { year: '2025', title: 'Membangun Portfolio', description: 'Mendesign dan develop portfolio website ini sebagai showcase', icon: 'Star' },
];

function MilestoneCard({ milestone, index, scrollYProgress, total }) {
  const Icon = iconMap[milestone.icon];
  const isLeft = index % 2 === 0;

  const start = 0.06 + (index / total) * 0.52;
  const end = start + 0.08;

  const opacity = useTransform(scrollYProgress, [start, end, 0.88, 0.98], [0, 1, 1, 0]);
  const x = useTransform(scrollYProgress, [start, end], [isLeft ? -40 : 40, 0]);
  const scale = useTransform(scrollYProgress, [start, end], [0.85, 1]);

  // Node dot
  const nodeScale = useTransform(scrollYProgress, [start, end], [0, 1]);
  const nodeOpacity = useTransform(scrollYProgress, [start, start + 0.03], [0, 1]);

  return (
    <div className={`milestone ${isLeft ? 'milestone-left' : 'milestone-right'}`}>
      {/* Node on timeline */}
      <motion.div className="milestone-node" style={{ scale: nodeScale, opacity: nodeOpacity }}>
        <div className="milestone-node-inner" />
      </motion.div>

      {/* Card */}
      <motion.div className="milestone-card" style={{ opacity, x, scale }}>
        <div className="milestone-year-badge">{milestone.year}</div>
        <div className="milestone-card-header">
          <div className="milestone-icon">
            <Icon size={18} strokeWidth={1.8} />
          </div>
          <h3 className="milestone-title">{milestone.title}</h3>
        </div>
        <p className="milestone-desc">{milestone.description}</p>
      </motion.div>
    </div>
  );
}

export default function TimelineScene() {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });

  const titleOpacity = useTransform(scrollYProgress, [0, 0.08, 0.88, 0.95], [0, 1, 1, 0]);
  const titleY = useTransform(scrollYProgress, [0, 0.08], [30, 0]);

  // Timeline line drawing
  const lineScaleY = useTransform(scrollYProgress, [0.08, 0.85], [0, 1]);
  const lineOpacity = useTransform(scrollYProgress, [0.05, 0.1, 0.9, 1], [0, 1, 1, 0]);

  return (
    <div ref={containerRef} className="timeline-scene">
      <div className="timeline-sticky">
        <div className="timeline-content">
          <motion.h2
            className="timeline-title"
            style={{ opacity: titleOpacity, y: titleY }}
          >
            <span className="timeline-title-gradient">JOURNEY</span>
          </motion.h2>

          <div className="timeline-container">
            {/* Animated vertical line */}
            <motion.div
              className="timeline-line"
              style={{ scaleY: lineScaleY, opacity: lineOpacity }}
            />

            {/* Milestones */}
            <div className="timeline-milestones">
              {milestones.map((m, i) => (
                <MilestoneCard
                  key={i}
                  milestone={m}
                  index={i}
                  scrollYProgress={scrollYProgress}
                  total={milestones.length}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
