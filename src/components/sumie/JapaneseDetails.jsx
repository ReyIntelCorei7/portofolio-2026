import { useEffect, useRef } from 'react';
import './JapaneseDetails.css';

const INTRO_TAGS = ['WEB DEV', 'UI / UX', 'MOBILE', 'GAME'];

/**
 * Sumi-e landscape backdrop + swaying tanzaku branch tags for IntroScene.
 * Enhances the existing neo-brutalist hero card without hiding or replacing it.
 */
export function IntroSumieLayer() {
  const tagRefs = useRef([]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (prefersReducedMotion) return undefined;

    let rafId = 0;
    const start = performance.now();
    const animate = (now) => {
      const t = (now - start) * 0.001;
      tagRefs.current.forEach((el, idx) => {
        if (!el) return;
        const angle =
          Math.sin(t * (1.2 + idx * 0.22) + idx * 1.3) * 1.6 +
          Math.cos(t * 0.65 + idx) * 0.45;
        el.style.transform = `rotate(${angle.toFixed(2)}deg)`;
      });
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <div className="jp-intro-layer" aria-hidden="true">
      {/* Subtle misty sumi-e mountains along the bottom */}
      <svg
        className="jp-intro-mountains"
        viewBox="0 0 1440 420"
        preserveAspectRatio="xMidYMax slice"
        fill="none"
      >
        <defs>
          <linearGradient id="jpFarMount" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#151515" stopOpacity="0.11" />
            <stop offset="100%" stopColor="#f4f3ef" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="jpNearMount" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#151515" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#f4f3ef" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        <path
          d="M-40 310 Q180 165 390 245 T820 145 T1210 240 T1480 155 L1480 420 L-40 420 Z"
          fill="url(#jpFarMount)"
        />
        <path
          d="M-40 350 Q210 240 460 285 T940 220 T1480 275 L1480 420 L-40 420 Z"
          fill="url(#jpNearMount)"
        />
      </svg>

      {/* Pine silhouette in top-left corner */}
      <svg className="jp-pine-corner" viewBox="0 0 240 190" fill="none">
        <path
          d="M-10 34 Q68 48 145 96 Q172 112 204 116"
          stroke="#151515"
          strokeWidth="5"
          strokeLinecap="round"
          opacity="0.45"
        />
        <ellipse cx="48" cy="40" rx="28" ry="12" fill="#151515" opacity="0.32" />
        <ellipse cx="96" cy="44" rx="34" ry="14" fill="#151515" opacity="0.38" />
        <ellipse cx="145" cy="84" rx="32" ry="13" fill="#151515" opacity="0.32" />
      </svg>

      {/* Swaying sakura branch + 4 hanging tanzaku tags on upper-right */}
      <div className="jp-branch-tags">
        <svg className="jp-branch-svg" viewBox="0 0 380 130" fill="none">
          <path
            d="M390 16 Q295 54 205 64 Q120 72 45 50"
            stroke="#151515"
            strokeWidth="5.5"
            strokeLinecap="round"
            opacity="0.72"
          />
          <circle cx="88" cy="60" r="4" fill="#e9a6b5" opacity="0.85" />
          <circle cx="155" cy="66" r="4.5" fill="#e9a6b5" opacity="0.78" />
          <circle cx="242" cy="54" r="3.8" fill="#e9a6b5" opacity="0.82" />
        </svg>

        <div className="jp-tanzaku-row">
          {INTRO_TAGS.map((label, idx) => (
            <div
              key={label}
              ref={(el) => {
                tagRefs.current[idx] = el;
              }}
              className="jp-tanzaku"
              style={{ '--tanzaku-offset': `${(idx % 2) * 10}px` }}
            >
              <span className="jp-tanzaku__cord" />
              <span className="jp-tanzaku__paper">
                <span className="jp-tanzaku__dot" />
                <span className="jp-tanzaku__label">{label}</span>
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Subtle vertical Japanese tagline */}
      <div className="jp-vertical-motto">
        <span className="jp-hanko-mini">玲</span>
        <span>デジタル職人 • KARYA &amp; MAKNA</span>
      </div>
    </div>
  );
}

/**
 * Soft sakura blush watercolor wash & sumi-e branch for AboutScene.
 */
export function AboutSakuraWash() {
  return (
    <div className="jp-about-sakura" aria-hidden="true">
      <div className="jp-about-sakura__glow" />
      <svg className="jp-about-sakura__branch" viewBox="0 0 360 360" fill="none">
        <path
          d="M20 330 Q95 245 135 170 Q175 96 245 55"
          stroke="#151515"
          strokeWidth="8"
          strokeLinecap="round"
          opacity="0.22"
        />
        <path
          d="M126 185 Q195 165 258 175"
          stroke="#151515"
          strokeWidth="4.5"
          strokeLinecap="round"
          opacity="0.18"
        />
        {[
          [245, 55, 1.0],
          [190, 95, 0.85],
          [258, 175, 0.9],
          [138, 152, 0.78],
        ].map(([cx, cy, s], idx) => (
          <g key={idx} transform={`translate(${cx}, ${cy}) scale(${s})`} opacity="0.65">
            {[0, 72, 144, 216, 288].map((deg) => (
              <ellipse
                key={deg}
                cx="0"
                cy="-10"
                rx="6"
                ry="10"
                transform={`rotate(${deg})`}
                fill="#f2bcc9"
              />
            ))}
            <circle cx="0" cy="0" r="3" fill="#c8372d" opacity="0.7" />
          </g>
        ))}
      </svg>
    </div>
  );
}

/**
 * Concentric sumi-e water ripple & fluttering ink butterflies for SkillsScene.
 */
export function SkillsRippleLayer() {
  return (
    <div className="jp-skills-ripple" aria-hidden="true">
      <svg viewBox="0 0 700 260" fill="none">
        <ellipse
          cx="350"
          cy="135"
          rx="290"
          ry="74"
          stroke="#151515"
          strokeOpacity="0.1"
          strokeWidth="1.4"
          className="jp-ripple-ring"
        />
        <ellipse
          cx="350"
          cy="135"
          rx="200"
          ry="48"
          stroke="#151515"
          strokeOpacity="0.14"
          strokeWidth="1.4"
          className="jp-ripple-ring jp-ripple-ring--2"
        />
        <ellipse
          cx="350"
          cy="135"
          rx="115"
          ry="26"
          stroke="#151515"
          strokeOpacity="0.18"
          strokeWidth="1.4"
          className="jp-ripple-ring jp-ripple-ring--3"
        />
        <path
          className="jp-butterfly"
          d="M175 62 C164 49 156 59 167 68 C159 73 165 80 175 70 C185 80 191 73 183 68 C194 59 186 49 175 62 Z"
          fill="#151515"
          opacity="0.34"
        />
        <path
          className="jp-butterfly jp-butterfly--2"
          d="M525 84 C516 74 510 82 519 89 C512 93 517 98 525 90 C533 98 538 93 531 89 C540 82 534 74 525 84 Z"
          fill="#151515"
          opacity="0.28"
        />
      </svg>
    </div>
  );
}

/**
 * Ink-wash mountain & crescent moon horizon along the bottom of ContactScene.
 */
export function ContactSumieHorizon() {
  return (
    <div className="jp-contact-horizon" aria-hidden="true">
      <svg
        viewBox="0 0 1440 210"
        preserveAspectRatio="xMidYMax slice"
        fill="none"
      >
        <circle cx="1220" cy="64" r="24" fill="#e9a6b5" opacity="0.36" />
        <circle cx="1220" cy="64" r="14" fill="#fff8f0" opacity="0.7" />
        <path
          d="M-30 160 Q220 75 490 135 T980 85 T1470 128 L1470 210 L-30 210 Z"
          fill="#151515"
          opacity="0.1"
        />
        <path
          d="M-30 185 Q320 120 680 165 T1470 140 L1470 210 L-30 210 Z"
          fill="#151515"
          opacity="0.16"
        />
        {/* Water seal */}
        <text
          x="1310"
          y="174"
          fill="#151515"
          opacity="0.24"
          fontFamily="Noto Serif JP, serif"
          fontSize="28"
          fontWeight="700"
        >
          縁
        </text>
      </svg>
    </div>
  );
}
