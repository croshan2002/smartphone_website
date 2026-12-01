'use client'

import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'motion/react'
import { PRODUCT, SHOTS, FINISHES, STORAGE } from '@/lib/content'
import { stage, prefersReducedMotion } from '@/lib/store'
import { ScrollTrigger, scrollToId } from '@/lib/smooth'
import SceneBoundary from './SceneBoundary'
import PhoneUI from '../phone/PhoneUI'

const Scene = dynamic(() => import('../three/Scene'), { ssr: false })
const ease = [0.23, 1, 0.32, 1]
const LABELS = ['Phone', 'Display', 'Camera', 'Titanium', 'Battery', 'Try it']
const inr = (n) => '₹' + n.toLocaleString('en-IN')

export default function Stage({ theme, mounted, finish, setFinish, onToggleTheme }) {
  const wrap = useRef(null)
  const [shot, setShot] = useState(0)
  // detached element the phone UI renders into; the 3D scene pins it onto the screen
  const [screenEl, setScreenEl] = useState(null)
  const [webgl, setWebgl] = useState(true)
  useEffect(() => setScreenEl(document.createElement('div')), [])

  useEffect(() => {
    const st = ScrollTrigger.create({
      trigger: wrap.current,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        const f = self.progress * SHOTS.length
        const i = Math.min(SHOTS.length - 1, Math.floor(f))
        stage.shot = i
        stage.shotP = Math.min(1, f - i)
        setShot(i)
      },
    })
    return () => st.kill()
  }, [])

  const jump = (i) => {
    const el = wrap.current
    const top = el.getBoundingClientRect().top + window.scrollY
    const y = top + ((i + 0.05) / SHOTS.length) * (el.offsetHeight - window.innerHeight)
    window.scrollTo({ top: y, behavior: prefersReducedMotion ? 'auto' : 'smooth' })
  }

  const s = SHOTS[shot]

  return (
    <section id="top" ref={wrap} className="stage" data-shot={shot} aria-labelledby="stage-title">
      <div className="stage__sticky">
        <div className="stage__canvas">
          {mounted && (
            <SceneBoundary
              onFail={() => setWebgl(false)}
              fallback={
                // No WebGL: the same working phone, in a flat CSS frame.
                <div className="flat-phone" style={{ '--frame': finish.hex }}>
                  <PhoneUI theme={theme} onToggleTheme={onToggleTheme} shot={shot} />
                </div>
              }
            >
              <Scene finish={finish} theme={theme} shot={shot} screenEl={screenEl} />
            </SceneBoundary>
          )}
        </div>

        {webgl && screenEl && createPortal(<PhoneUI theme={theme} onToggleTheme={onToggleTheme} shot={shot} />, screenEl)}

        {/* letterbox bars for the close-up shots */}
        <div className="bars" aria-hidden="true">
          <span />
          <span />
        </div>

        <h1 id="stage-title" className="sr-only">
          {PRODUCT.name}: {PRODUCT.tagline}
        </h1>
        {/* every shot's text is in the HTML; on screen one caption is shown at a time */}
        <ol className="sr-only" aria-label="Highlights">
          {SHOTS.map((x) => (
            <li key={x.id}>
              <h2>{x.title}</h2>
              <p>{x.text}</p>
            </li>
          ))}
        </ol>

        <div className="caption" aria-hidden="true">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div key={s.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.12 } }} transition={{ duration: 0.35, ease }}>
              <p className={`caption__title ${shot === 0 ? 'is-hero' : ''}`}>{s.title}</p>
              <p className="caption__text">{shot === 0 ? PRODUCT.tagline : s.text}</p>
            </motion.div>
          </AnimatePresence>
        </div>

        {shot === 0 && (
          <div className="hero-cta">
            <p className="hero-cta__summary">{PRODUCT.summary}</p>
            <div className="row">
              <a className="btn btn--accent" href="#buy" onClick={(e) => (e.preventDefault(), scrollToId('buy'))}>
                Buy from {inr(STORAGE[0].price)}
              </a>
              <button className="btn btn--ghost" onClick={() => jump(5)}>
                Try the phone
              </button>
            </div>
          </div>
        )}

        {shot === 3 && (
          <div className="finishes" role="radiogroup" aria-label="Frame colour">
            {FINISHES.map((f) => (
              <button key={f.id} role="radio" aria-checked={finish.id === f.id} aria-label={f.name} title={f.name} className="finish" onClick={() => setFinish(f)}>
                {finish.id === f.id && <motion.span layoutId="finish-ring" className="finish__ring" transition={{ type: 'spring', duration: 0.35, bounce: 0.15 }} />}
                <span className="finish__fill" style={{ background: f.hex }} />
              </button>
            ))}
            <span className="finishes__name">{finish.name}</span>
          </div>
        )}

        <nav className="shots" aria-label="Jump to a shot">
          <ol>
            {LABELS.map((l, i) => (
              <li key={l}>
                <button className={i === shot ? 'on' : ''} onClick={() => jump(i)} aria-current={i === shot ? 'step' : undefined}>
                  <span className="shots__tick" />
                  {l}
                </button>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </section>
  )
}
