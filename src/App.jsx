import { useCallback, useEffect, useRef, useState } from 'react'
import Lenis from 'lenis'
import ScrollProgress from './components/ScrollProgress'
import GradientOrbs from './components/GradientOrbs'
import ThreeBackground from './components/ThreeBackground'
import ForegroundDepth from './components/ForegroundDepth'
import SakuraCanvas from './components/sumie/SakuraCanvas'
import StoryHud from './components/StoryHud'
import IntroScene from './components/scenes/IntroScene'
import AboutScene from './components/scenes/AboutScene'
import SkillsScene from './components/scenes/SkillsScene'
import ProjectsScene from './components/scenes/ProjectsScene'
import CertificatesScene from './components/scenes/CertificatesScene'
import ContactScene from './components/scenes/ContactScene'
import './App.css'

function App() {
  const lenisRef = useRef(null)
  const [activeSceneIdx, setActiveSceneIdx] = useState(0)
  const scrollStateRef = useRef({
    scroll: 0,
    progress: 0,
    velocity: 0,
  })
  const storyStateRef = useRef({
    hoveredSkillIndex: -1,
    activeProjectIndex: 0,
    activeCertColor: '#d4a017',
    activeCertIndex: 0,
    hoveredSocialColor: '',
  })

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 2,
    })

    lenisRef.current = lenis

    const unsubscribeScroll = lenis.on('scroll', ({ scroll, progress, velocity }) => {
      scrollStateRef.current.scroll = scroll
      scrollStateRef.current.progress = progress
      scrollStateRef.current.velocity = velocity
    })

    let rafId = 0
    function raf(time) {
      lenis.raf(time)
      rafId = requestAnimationFrame(raf)
    }

    rafId = requestAnimationFrame(raf)

    return () => {
      cancelAnimationFrame(rafId)
      if (typeof unsubscribeScroll === 'function') {
        unsubscribeScroll()
      }
      lenis.destroy()
    }
  }, [])

  const handleJumpToChapter = useCallback((selector) => {
    const target = document.querySelector(selector)
    if (!target) return
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { duration: 1.1 })
    } else {
      target.scrollIntoView({ behavior: 'smooth' })
    }
  }, [])

  return (
    <div className="app">
      {/* Background ambient effects */}
      <GradientOrbs />

      {/* Scroll-driven 3D storytelling canvas */}
      <ThreeBackground
        scrollStateRef={scrollStateRef}
        storyStateRef={storyStateRef}
        onActiveSceneChange={setActiveSceneIdx}
      />

      {/* Subtle foreground parallax depth motes */}
      <ForegroundDepth scrollStateRef={scrollStateRef} />

      {/* Living sakura petals & sumi-e ink motes */}
      <SakuraCanvas scrollStateRef={scrollStateRef} />

      {/* Video-like scroll progress bar */}
      <ScrollProgress />

      {/* Interactive story chapter navigator */}
      <StoryHud
        activeSceneIdx={activeSceneIdx}
        onJumpToChapter={handleJumpToChapter}
      />

      {/* Scene 1: Cinematic Opening */}
      <IntroScene />

      {/* Scene 2: About Me */}
      <AboutScene />

      {/* Scene 3: Skills Showcase */}
      <SkillsScene storyStateRef={storyStateRef} />

      {/* Scene 4: Projects Gallery */}
      <ProjectsScene storyStateRef={storyStateRef} />

      {/* Scene 5: 3D Certificates & Honors Vault */}
      <CertificatesScene storyStateRef={storyStateRef} />

      {/* Scene 6: Contact & Closing */}
      <ContactScene storyStateRef={storyStateRef} />
    </div>
  )
}

export default App
