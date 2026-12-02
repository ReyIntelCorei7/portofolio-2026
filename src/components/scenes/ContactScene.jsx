import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Code2, Camera, Briefcase, Mail } from "lucide-react";
import { ContactSumieHorizon } from "../sumie/JapaneseDetails";
import "./ContactScene.css";

const socials = [
  { icon: Code2, label: "GitHub", href: "#", color: "hsl(0, 0%, 85%)" },
  { icon: Camera, label: "Instagram", href: "#", color: "hsl(330, 80%, 60%)" },
  {
    icon: Briefcase,
    label: "LinkedIn",
    href: "#",
    color: "hsl(210, 90%, 55%)",
  },
  {
    icon: Mail,
    label: "Email",
    href: "mailto:reynarapratama@email.com",
    color: "hsl(250, 90%, 65%)",
  },
];

export default function ContactScene({ storyStateRef }) {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // "LET'S"
  const letsOpacity = useTransform(scrollYProgress, [0, 0.15], [0, 1]);
  const letsScale = useTransform(scrollYProgress, [0, 0.15], [0.7, 1]);

  // "CONNECT"
  const connectOpacity = useTransform(scrollYProgress, [0.12, 0.3], [0, 1]);
  const connectY = useTransform(scrollYProgress, [0.12, 0.3], [30, 0]);

  // Decorative line
  const lineScaleX = useTransform(scrollYProgress, [0.25, 0.4], [0, 1]);

  // Description
  const descOpacity = useTransform(scrollYProgress, [0.3, 0.45], [0, 1]);
  const descY = useTransform(scrollYProgress, [0.3, 0.45], [20, 0]);

  // Social links stagger
  const social1 = useTransform(scrollYProgress, [0.4, 0.5], [0, 1]);
  const social2 = useTransform(scrollYProgress, [0.44, 0.54], [0, 1]);
  const social3 = useTransform(scrollYProgress, [0.48, 0.58], [0, 1]);
  const social4 = useTransform(scrollYProgress, [0.52, 0.62], [0, 1]);
  const socialOpacities = [social1, social2, social3, social4];

  const social1Y = useTransform(scrollYProgress, [0.4, 0.5], [30, 0]);
  const social2Y = useTransform(scrollYProgress, [0.44, 0.54], [30, 0]);
  const social3Y = useTransform(scrollYProgress, [0.48, 0.58], [30, 0]);
  const social4Y = useTransform(scrollYProgress, [0.52, 0.62], [30, 0]);
  const socialYs = [social1Y, social2Y, social3Y, social4Y];

  // Email
  const emailOpacity = useTransform(scrollYProgress, [0.6, 0.72], [0, 1]);
  const emailY = useTransform(scrollYProgress, [0.6, 0.72], [15, 0]);

  // Closing
  const closingOpacity = useTransform(
    scrollYProgress,
    [0.78, 0.88, 0.95, 1],
    [0, 1, 1, 0.5],
  );
  const closingScale = useTransform(scrollYProgress, [0.78, 0.88], [0.9, 1]);

  // Overall fade at the very end
  const overallScale = useTransform(scrollYProgress, [0.9, 1], [1, 0.95]);

  return (
    <div ref={containerRef} className="contact-scene">
      <div className="contact-sticky">
        {/* Background gradient */}
        <div className="contact-bg-gradient" />
        <ContactSumieHorizon />

        <motion.div className="contact-content" style={{ scale: overallScale }}>
          <span className="jp-card-hanko" aria-hidden="true">縁</span>
          {/* "LET'S" */}
          <motion.span
            className="contact-lets"
            style={{ opacity: letsOpacity, scale: letsScale }}
          >
            LET'S
          </motion.span>

          {/* "CONNECT" */}
          <motion.span
            className="contact-connect"
            style={{ opacity: connectOpacity, y: connectY }}
          >
            <span className="contact-connect-gradient">CONNECT</span>
          </motion.span>

          {/* Decorative line */}
          <motion.div className="contact-line" style={{ scaleX: lineScaleX }} />

          {/* Description */}
          <motion.p
            className="contact-desc"
            style={{ opacity: descOpacity, y: descY }}
          >
            Tertarik berkolaborasi atau punya project menarik?
            <br />
            Jangan ragu untuk menghubungi saya!
          </motion.p>

          {/* Social links */}
          <div className="contact-socials">
            {socials.map((s, i) => {
              const Icon = s.icon;
              return (
                <motion.a
                  key={s.label}
                  href={s.href}
                  className="contact-social-link"
                  style={{ opacity: socialOpacities[i], y: socialYs[i] }}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  onMouseEnter={() => {
                    if (storyStateRef?.current) {
                      storyStateRef.current.hoveredSocialColor =
                        s.label === "GitHub" ? "#151515" : s.color;
                    }
                  }}
                  onFocus={() => {
                    if (storyStateRef?.current) {
                      storyStateRef.current.hoveredSocialColor =
                        s.label === "GitHub" ? "#151515" : s.color;
                    }
                  }}
                  onMouseLeave={() => {
                    if (storyStateRef?.current) {
                      storyStateRef.current.hoveredSocialColor = "";
                    }
                  }}
                  onBlur={() => {
                    if (storyStateRef?.current) {
                      storyStateRef.current.hoveredSocialColor = "";
                    }
                  }}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <div
                    className="contact-social-circle"
                    style={{ "--social-color": s.color }}
                  >
                    <Icon size={22} strokeWidth={1.8} />
                  </div>
                  <span className="contact-social-label">{s.label}</span>
                </motion.a>
              );
            })}
          </div>

          {/* Email */}
          <motion.a
            href="mailto:reynarapratama@email.com"
            className="contact-email"
            style={{ opacity: emailOpacity, y: emailY }}
            whileHover={{ scale: 1.03 }}
          >
            reynarapratama@email.com
          </motion.a>

          {/* Closing */}
          <motion.p
            className="contact-closing"
            style={{ opacity: closingOpacity, scale: closingScale }}
          >
            Thanks for scrolling ✨
          </motion.p>
        </motion.div>
      </div>
    </div>
  );
}
