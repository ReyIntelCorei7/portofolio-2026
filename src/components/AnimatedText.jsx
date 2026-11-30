import { useTransform, motion, useMotionValue } from "framer-motion";
import "./AnimatedText.css";

/**
 * Character-level scroll-linked animated text item
 */
function CharacterItem({ char, scrollYProgress, start, end }) {
  const opacity = useTransform(scrollYProgress, [start, end], [0, 1]);
  const y = useTransform(scrollYProgress, [start, end], [32, 0]);
  const filter = useTransform(
    scrollYProgress,
    [start, end],
    ["blur(8px)", "blur(0px)"],
  );

  return (
    <motion.span
      className="animated-text-char"
      style={{
        opacity,
        y,
        filter,
        display: "inline-block",
      }}
    >
      {char}
    </motion.span>
  );
}

/**
 * AnimatedText
 * Animates text character by character based on scroll progress.
 *
 * Props:
 * - text: string to animate
 * - className: additional CSS class names
 * - scrollYProgress: Framer Motion scroll motion value
 * - startProgress: scroll progress at which animation starts (0 - 1)
 * - endProgress: scroll progress at which animation finishes (0 - 1)
 */
export function AnimatedText({
  text = "",
  className = "",
  scrollYProgress,
  startProgress = 0,
  endProgress = 1,
}) {
  const fallback = useMotionValue(1);
  const progress = scrollYProgress || fallback;

  const words = text.split(" ");
  const totalChars = text.replace(/\s/g, "").length || 1;
  const range = Math.max(0.001, endProgress - startProgress);

  return (
    <span className={`animated-text ${className}`.trim()} aria-label={text}>
      {words.map((word, wordIndex) => {
        const wordChars = word.split("");
        const charsBeforeWord = words
          .slice(0, wordIndex)
          .join(" ")
          .replace(/\s/g, "").length;

        return (
          <span key={wordIndex} className="animated-text-word">
            {wordChars.map((char, charIndex) => {
              const globalIndex = charsBeforeWord + charIndex;
              const fraction =
                totalChars > 1 ? globalIndex / (totalChars - 1) : 0;
              const start = startProgress + fraction * range;
              const end = Math.min(endProgress, start + range * 0.35);

              return (
                <CharacterItem
                  key={`${wordIndex}-${charIndex}-${char}`}
                  char={char}
                  scrollYProgress={progress}
                  start={start}
                  end={end}
                />
              );
            })}
          </span>
        );
      })}
    </span>
  );
}

/**
 * Word-level scroll-linked animated item
 */
function WordItem({ word, scrollYProgress, start, end }) {
  const opacity = useTransform(scrollYProgress, [start, end], [0, 1]);
  const y = useTransform(scrollYProgress, [start, end], [24, 0]);
  const filter = useTransform(
    scrollYProgress,
    [start, end],
    ["blur(6px)", "blur(0px)"],
  );

  return (
    <motion.span
      className="word-by-word-item"
      style={{
        opacity,
        y,
        filter,
        display: "inline-block",
      }}
    >
      {word}
    </motion.span>
  );
}

/**
 * WordByWord
 * Animates text word by word based on scroll progress.
 *
 * Props:
 * - text: string to animate
 * - className: additional CSS class names
 * - scrollYProgress: Framer Motion scroll motion value
 * - startProgress: scroll progress at which animation starts (0 - 1)
 * - endProgress: scroll progress at which animation finishes (0 - 1)
 */
export function WordByWord({
  text = "",
  className = "",
  scrollYProgress,
  startProgress = 0,
  endProgress = 1,
}) {
  const fallback = useMotionValue(1);
  const progress = scrollYProgress || fallback;

  const words = text.trim().split(/\s+/).filter(Boolean);
  const totalWords = words.length || 1;
  const range = Math.max(0.001, endProgress - startProgress);
  const wordDuration = range * 0.38;
  const availableStagger = Math.max(0, range - wordDuration);

  return (
    <span className={`word-by-word ${className}`.trim()} aria-label={text}>
      {words.map((word, i) => {
        const fraction = totalWords > 1 ? i / (totalWords - 1) : 0;
        const start = startProgress + fraction * availableStagger;
        const end = Math.min(endProgress, start + wordDuration);

        return (
          <WordItem
            key={`${i}-${word}`}
            word={word}
            scrollYProgress={progress}
            start={start}
            end={end}
          />
        );
      })}
    </span>
  );
}

export default AnimatedText;
