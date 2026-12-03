'use client'

import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { PRODUCT, PARTS, REMOVAL_ORDER } from '@/lib/content'
import SceneBoundary from './SceneBoundary'

const Teardown = dynamic(() => import('../three/Teardown'), { ssr: false })
const N = PARTS.length
const byId = Object.fromEntries(PARTS.map((p, i) => [p.id, { ...p, n: i + 1 }]))
const ease = [0.23, 1, 0.32, 1]

export default function Inside({ finish, theme, mounted }) {
  const wrap = useRef(null)
  const target = useRef(0) // read every frame by the 3D view
  const labelEls = useRef({}) // part labels, positioned by the 3D view
  const [value, setValue] = useState(0) // 0..N, how many parts are off
  const [selected, setSelected] = useState(null)
  const [labels, setLabels] = useState(true)
  const [autoRotate, setAutoRotate] = useState(false)
  const [view, setView] = useState({ name: 'iso', n: 0 })
  const [zoom, setZoom] = useState({ n: 0, dir: 0 })
  const [active, setActive] = useState(false)
  const [webgl, setWebgl] = useState(true)

  // only render the 3D view while the section is on screen
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { rootMargin: '200px' })
    io.observe(wrap.current)
    return () => io.disconnect()
  }, [])

  const go = (v) => {
    const c = Math.max(0, Math.min(N, v))
    target.current = c / N
    setValue(c)
  }
  const steps = Math.round(value)
  const last = steps > 0 ? byId[REMOVAL_ORDER[steps - 1]] : null
  const info = selected ? byId[selected] : last
  const pick = (id) => setSelected((s) => (s === id ? null : id))
  const look = (name) => setView((v) => ({ name, n: v.n + 1 }))

  return (
    <section id="inside" ref={wrap} className="inside" aria-labelledby="inside-title">
      <div className="inside__head">
        <h2 id="inside-title" className="h2">
          Take the {PRODUCT.name} apart
        </h2>
        <p className="band__lead">Nine parts, one at a time. Drag to turn it, tap any part to look closer, then put it back together.</p>
      </div>

      <div className="inside__view">
        <div className="inside__canvas">
          {mounted && webgl && (
            <SceneBoundary onFail={() => setWebgl(false)} fallback={<p className="inside__fallback">3D is not available in this browser. The part list below still works.</p>}>
              <Teardown finish={finish} theme={theme} target={target} selected={selected} setSelected={setSelected} labels={labels} labelEls={labelEls} view={view} zoom={zoom} autoRotate={autoRotate} active={active} />
            </SceneBoundary>
          )}
          {mounted && webgl && (
            <div className="inside__labels" aria-hidden="true">
              {PARTS.map((p, i) => (
                <button key={p.id} ref={(el) => (labelEls.current[p.id] = el)} type="button" tabIndex={-1} className="td-label" style={{ opacity: 0, visibility: 'hidden' }} onClick={() => pick(p.id)}>
                  <span>{i + 1}</span>
                  {p.name}
                </button>
              ))}
            </div>
          )}
          <p className="inside__hint" aria-hidden="true">
            Drag to rotate · tap a part
          </p>
          <div className="inside__tools" role="toolbar" aria-label="View">
            {[
              ['iso', '3D'],
              ['front', 'Front'],
              ['side', 'Side'],
              ['back', 'Back'],
            ].map(([k, l]) => (
              <button key={k} className={view.name === k ? 'on' : ''} onClick={() => look(k)}>
                {l}
              </button>
            ))}
            <span className="inside__sep" />
            <button aria-label="Zoom in" onClick={() => setZoom((z) => ({ n: z.n + 1, dir: 1 }))}>
              +
            </button>
            <button aria-label="Zoom out" onClick={() => setZoom((z) => ({ n: z.n + 1, dir: -1 }))}>
              −
            </button>
            <button aria-pressed={autoRotate} className={autoRotate ? 'on' : ''} onClick={() => setAutoRotate((a) => !a)}>
              Spin
            </button>
            <button aria-pressed={labels} className={labels ? 'on' : ''} onClick={() => setLabels((a) => !a)}>
              Labels
            </button>
          </div>
        </div>

        <div className="inside__panel">
          <div className="inside__main-actions">
            <button className="btn btn--accent" onClick={() => go(N)} disabled={steps === N}>
              Disassemble
            </button>
            <button className="btn btn--ghost" onClick={() => go(0)} disabled={steps === 0}>
              Assemble
            </button>
          </div>

          <div className="inside__stepper">
            <button className="inside__step" onClick={() => go(steps - 1)} disabled={steps === 0} aria-label="Put the last part back">
              ‹
            </button>
            <div className="inside__range">
              <label htmlFor="explode" className="inside__count">
                {steps === 0 ? 'Fully assembled' : steps === N ? 'Fully apart' : `${steps} of ${N} parts off`}
              </label>
              <input
                id="explode"
                type="range"
                min={0}
                max={N}
                step={0.01}
                value={value}
                onChange={(e) => go(+e.target.value)}
                onPointerUp={() => go(Math.round(value))}
                onKeyUp={() => go(Math.round(value))}
                style={{ '--p': `${(value / N) * 100}%` }}
              />
            </div>
            <button className="inside__step" onClick={() => go(steps + 1)} disabled={steps === N} aria-label="Take the next part off">
              ›
            </button>
          </div>

          <div className="inside__info" aria-live="polite">
            <AnimatePresence mode="popLayout" initial={false}>
              {info ? (
                <motion.div key={info.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.1 } }} transition={{ duration: 0.3, ease }}>
                  <p className="inside__kicker">
                    Part {info.n} of {N}
                    {selected ? ' · selected' : ' · just removed'}
                  </p>
                  <h3>{info.name}</h3>
                  <p className="inside__detail">{info.detail}</p>
                  <p className="inside__text">{info.text}</p>
                </motion.div>
              ) : (
                <motion.div key="none" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <p className="inside__kicker">Ready</p>
                  <h3>Sealed and assembled</h3>
                  <p className="inside__text">Press Disassemble, or use the arrows to remove one part at a time.</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <ol className="inside__parts" aria-label="Parts, front to back">
            {PARTS.map((p, i) => {
              const off = REMOVAL_ORDER.indexOf(p.id) < steps
              return (
                <li key={p.id}>
                  <button className={selected === p.id ? 'on' : ''} aria-pressed={selected === p.id} onClick={() => pick(p.id)}>
                    <span className="inside__n">{i + 1}</span>
                    <span className="inside__pname">{p.name}</span>
                    <span className={`inside__state ${off ? 'is-off' : ''}`}>{off ? 'removed' : 'fitted'}</span>
                  </button>
                </li>
              )
            })}
          </ol>
        </div>
      </div>
    </section>
  )
}
