import { useEffect, useRef } from 'react'
import Lenis from 'lenis'
import ScrollProgress from './components/ScrollProgress'
import GradientOrbs from './components/GradientOrbs'
import IntroScene from './components/scenes/IntroScene'
import AboutScene from './components/scenes/AboutScene'
import SkillsScene from './components/scenes/SkillsScene'
import ProjectsScene from './components/scenes/ProjectsScene'
import TimelineScene from './components/scenes/TimelineScene'
import ContactScene from './components/scenes/ContactScene'
import './App.css'

function App() {
  const lenisRef = useRef(null)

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

    function raf(time) {
      lenis.raf(time)
      requestAnimationFrame(raf)
    }

    requestAnimationFrame(raf)

    return () => {
      lenis.destroy()
    }
  }, [])

  return (
    <div className="app">
      {/* Background ambient effects */}
      <GradientOrbs />

      {/* Video-like scroll progress bar */}
      <ScrollProgress />

      {/* Scene 1: Cinematic Opening */}
      <IntroScene />

      {/* Scene 2: About Me */}
      <AboutScene />

      {/* Scene 3: Skills Showcase */}
      <SkillsScene />

      {/* Scene 4: Projects Gallery */}
      <ProjectsScene />

      {/* Scene 5: Journey Timeline */}
      <TimelineScene />

      {/* Scene 6: Contact & Closing */}
      <ContactScene />
    </div>
  )
}

export default App
