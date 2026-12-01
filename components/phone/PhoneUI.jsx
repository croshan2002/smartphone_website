'use client'

// The working phone on the 3D screen: a small app shell rendered as real DOM (drei <Html transform>),
// so every button is tappable, focusable and readable. 390 × 844 CSS pixels, like a real phone.
import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { stage } from '@/lib/store'

const APPS = [
  { id: 'camera', name: 'Camera', bg: '#2b2e35', glyph: 'M4 8h3l2-3h6l2 3h3v11H4z M12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z' },
  { id: 'photos', name: 'Photos', bg: '#f7f2e8', glyph: 'M12 4a4 4 0 0 1 0 8 4 4 0 0 1 0-8z M4 12a4 4 0 0 1 8 0 4 4 0 0 1-8 0z M12 20a4 4 0 0 1 0-8 4 4 0 0 1 0 8z M20 12a4 4 0 0 1-8 0 4 4 0 0 1 8 0z', fg: '#e8653a' },
  { id: 'music', name: 'Music', bg: '#e8443a', glyph: 'M9 18V6l10-2v12 M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z M19 16a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z' },
  { id: 'weather', name: 'Weather', bg: '#3f7fd9', glyph: 'M7 17h10a4 4 0 0 0 0-8 6 6 0 0 0-11.5 2A3 3 0 0 0 7 17z' },
  { id: 'clock', name: 'Clock', bg: '#1d1f24', glyph: 'M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18z M12 7v5l3 2' },
  { id: 'notes', name: 'Notes', bg: '#f4c542', glyph: 'M6 4h12v16H6z M9 9h6 M9 13h6 M9 17h3', fg: '#3a2f12' },
  { id: 'maps', name: 'Maps', bg: '#5fb57a', glyph: 'M4 6l5-2 6 2 5-2v14l-5 2-6-2-5 2z M9 4v14 M15 6v14' },
  { id: 'settings', name: 'Settings', bg: '#8d929c', glyph: 'M12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6z M12 2v3 M12 19v3 M2 12h3 M19 12h3 M4.9 4.9l2.1 2.1 M17 17l2.1 2.1 M4.9 19.1L7 17 M17 7l2.1-2.1' },
]
const DOCK = ['camera', 'photos', 'music', 'settings']

const ease = [0.23, 1, 0.32, 1]
const two = (n) => String(n).padStart(2, '0')

function useNow() {
  const [now, setNow] = useState(null)
  useEffect(() => {
    setNow(new Date())
    const id = setInterval(() => setNow(new Date()), 15000)
    return () => clearInterval(id)
  }, [])
  return now
}

function Icon({ app, size = 60 }) {
  return (
    <span className="pui-icon" style={{ width: size, height: size, background: app.bg }}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d={app.glyph} fill="none" stroke={app.fg || '#fff'} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  )
}

/* ---------------- apps ---------------- */

const ZOOMS = [0.5, 1, 3, 5, 10]
function CameraApp() {
  const [zoom, setZoom] = useState(1)
  const [shots, setShots] = useState(0)
  const [flash, setFlash] = useState(0)
  const scale = { 0.5: 0.78, 1: 1, 3: 1.9, 5: 2.8, 10: 4.6 }[zoom]
  return (
    <div className="pui-camera">
      <div className="pui-finder">
        <div className="pui-scene" style={{ transform: `scale(${scale})` }}>
          <div className="pui-sun" />
          <div className="pui-hill pui-hill--far" />
          <div className="pui-hill pui-hill--near" />
          <div className="pui-temple" />
        </div>
        <span className="pui-zoomtag">{zoom}×{zoom >= 5 ? ' periscope' : ''}</span>
        <AnimatePresence>
          {flash > 0 && <motion.div key={flash} className="pui-flash" initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ duration: 0.3 }} />}
        </AnimatePresence>
      </div>
      <div className="pui-zooms" role="radiogroup" aria-label="Lens">
        {ZOOMS.map((z) => (
          <button key={z} role="radio" aria-checked={zoom === z} className={zoom === z ? 'on' : ''} onClick={() => setZoom(z)}>
            {z === 0.5 ? '.5' : z}
            {zoom === z ? '×' : ''}
          </button>
        ))}
      </div>
      <div className="pui-modes" aria-hidden="true">
        <span>Video</span>
        <span className="on">Photo</span>
        <span>Portrait</span>
      </div>
      <div className="pui-shutterbar">
        <span className="pui-thumb" aria-label={`${shots} photos taken`}>{shots > 0 && <i />}</span>
        <button
          className="pui-shutter"
          aria-label="Take photo"
          onClick={() => {
            setShots((s) => s + 1)
            setFlash((f) => f + 1)
          }}
        />
        <span className="pui-flip" aria-hidden="true" />
      </div>
    </div>
  )
}

const PHOTO_TONES = [
  'linear-gradient(160deg,#ffb36b,#e2577a 60%,#3b2a6b)',
  'linear-gradient(200deg,#7fd1e8,#2a6fa8)',
  'linear-gradient(140deg,#d8f0b0,#4f9a5c)',
  'linear-gradient(170deg,#f6e0b8,#c78a4a)',
  'linear-gradient(120deg,#2b2d5c,#c25b8f)',
  'linear-gradient(190deg,#e9eef2,#93a3b8)',
  'linear-gradient(150deg,#ffcf8a,#ff7a59)',
  'linear-gradient(180deg,#0f3b4a,#5cc2b8)',
  'linear-gradient(130deg,#f2d1dc,#9a6bb0)',
]
function PhotosApp() {
  const [open, setOpen] = useState(null)
  return (
    <div className="pui-photos">
      <h3 className="pui-apptitle">Photos</h3>
      <p className="pui-sub">Shot on ONDA 3 in HDR</p>
      <div className="pui-grid">
        {PHOTO_TONES.map((t, i) => (
          <button key={i} style={{ background: t }} aria-label={`Open photo ${i + 1}`} onClick={() => setOpen(i)} />
        ))}
      </div>
      <AnimatePresence>
        {open !== null && (
          <motion.button
            className="pui-photo-open"
            style={{ background: PHOTO_TONES[open] }}
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.22, ease }}
            onClick={() => setOpen(null)}
            aria-label="Close photo"
          />
        )}
      </AnimatePresence>
    </div>
  )
}

function MusicApp() {
  const [playing, setPlaying] = useState(false)
  const [t, setT] = useState(38)
  useEffect(() => {
    if (!playing) return
    const id = setInterval(() => setT((x) => (x >= 214 ? 0 : x + 1)), 1000)
    return () => clearInterval(id)
  }, [playing])
  return (
    <div className="pui-music">
      <div className={`pui-art ${playing ? 'is-playing' : ''}`} />
      <h3 className="pui-track">Monsoon Drive</h3>
      <p className="pui-sub">ONDA Sessions</p>
      <div className="pui-progress">
        <span style={{ transform: `scaleX(${t / 214})` }} />
      </div>
      <div className="pui-times">
        <span>
          {Math.floor(t / 60)}:{two(t % 60)}
        </span>
        <span>3:34</span>
      </div>
      <div className="pui-transport">
        <button aria-label="Previous" onClick={() => setT(0)}>
          <svg viewBox="0 0 24 24"><path d="M6 5v14M19 5l-10 7 10 7z" /></svg>
        </button>
        <button className="pui-play" aria-label={playing ? 'Pause' : 'Play'} onClick={() => setPlaying(!playing)}>
          <svg viewBox="0 0 24 24">{playing ? <path d="M7 5h4v14H7zM13 5h4v14h-4z" /> : <path d="M7 4l13 8-13 8z" />}</svg>
        </button>
        <button aria-label="Next" onClick={() => setT(0)}>
          <svg viewBox="0 0 24 24"><path d="M18 5v14M5 5l10 7-10 7z" /></svg>
        </button>
      </div>
    </div>
  )
}

function WeatherApp() {
  const hours = [
    ['Now', 31],
    ['5 pm', 31],
    ['6 pm', 30],
    ['7 pm', 29],
    ['8 pm', 28],
  ]
  return (
    <div className="pui-weather">
      <p className="pui-city">Chennai</p>
      <p className="pui-temp">31°</p>
      <p className="pui-sub">Humid, clear evening</p>
      <div className="pui-hours">
        {hours.map(([h, d]) => (
          <div key={h}>
            <span>{h}</span>
            <strong>{d}°</strong>
          </div>
        ))}
      </div>
      <p className="pui-note">Sea breeze picks up after 6 pm.</p>
    </div>
  )
}

function ClockApp() {
  const [running, setRunning] = useState(false)
  const [ms, setMs] = useState(0)
  const start = useRef(0)
  useEffect(() => {
    if (!running) return
    start.current = performance.now() - ms
    let raf
    const tick = () => {
      setMs(performance.now() - start.current)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running])
  const s = Math.floor(ms / 1000)
  return (
    <div className="pui-clock">
      <h3 className="pui-apptitle">Stopwatch</h3>
      <p className="pui-stopwatch">
        {two(Math.floor(s / 60))}:{two(s % 60)}.{two(Math.floor((ms % 1000) / 10))}
      </p>
      <div className="pui-row">
        <button onClick={() => (setRunning(false), setMs(0))}>Reset</button>
        <button className={running ? 'stop' : 'go'} onClick={() => setRunning(!running)}>
          {running ? 'Stop' : 'Start'}
        </button>
      </div>
    </div>
  )
}

function NotesApp() {
  return (
    <div className="pui-notes">
      <h3 className="pui-apptitle">Notes</h3>
      <div className="pui-note-card">
        <strong>Weekend</strong>
        <p>Marina at 6 am for sunrise. Try the 5× lens on the lighthouse.</p>
      </div>
      <div className="pui-note-card">
        <strong>Groceries</strong>
        <p>Filter coffee powder, curry leaves, jaggery.</p>
      </div>
    </div>
  )
}

function MapsApp() {
  return (
    <div className="pui-maps">
      <div className="pui-map">
        <span className="pui-road r1" />
        <span className="pui-road r2" />
        <span className="pui-road r3" />
        <span className="pui-pin" />
      </div>
      <div className="pui-mapcard">
        <strong>Besant Nagar Beach</strong>
        <span>18 min by car</span>
      </div>
    </div>
  )
}

function Toggle({ on, onChange, label }) {
  return (
    <button className={`pui-toggle ${on ? 'on' : ''}`} role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)}>
      <span />
    </button>
  )
}

function SettingsApp({ theme, onToggleTheme }) {
  const [hz, setHz] = useState(true)
  return (
    <div className="pui-settings">
      <h3 className="pui-apptitle">Settings</h3>
      <div className="pui-group">
        <div className="pui-setting">
          <span>
            Dark mode
            <small>Also switches this website</small>
          </span>
          <Toggle on={theme === 'dark'} onChange={onToggleTheme} label="Dark mode" />
        </div>
        <div className="pui-setting">
          <span>
            Smooth display
            <small>{hz ? 'Up to 120 Hz' : 'Fixed 60 Hz'}</small>
          </span>
          <Toggle on={hz} onChange={setHz} label="Smooth display" />
        </div>
      </div>
      <div className="pui-group">
        <div className="pui-setting">
          <span>Battery</span>
          <span className="pui-value">82%, about 1 day 14 h left</span>
        </div>
        <div className="pui-setting">
          <span>Storage</span>
          <span className="pui-value">256 GB</span>
        </div>
        <div className="pui-setting">
          <span>Software</span>
          <span className="pui-value">Android 17</span>
        </div>
      </div>
    </div>
  )
}

const APP_VIEWS = { camera: CameraApp, photos: PhotosApp, music: MusicApp, weather: WeatherApp, clock: ClockApp, notes: NotesApp, maps: MapsApp, settings: SettingsApp }

/* ---------------- shell ---------------- */

export default function PhoneUI({ theme, onToggleTheme, shot }) {
  const now = useNow()
  const [screen, setScreen] = useState('lock') // lock | home | <app id>
  const [touched, setTouched] = useState(false)

  // The film sets a sensible screen for each shot until the visitor takes over.
  useEffect(() => {
    if (touched) return
    if (shot === 1) setScreen('photos')
    else if (shot === 4) setScreen('lock')
    else if (shot === 5) setScreen('home')
    else if (shot === 0) setScreen('lock')
  }, [shot, touched])

  const go = (s) => {
    setTouched(true)
    setScreen(s)
  }

  const time = now ? `${now.getHours() % 12 || 12}:${two(now.getMinutes())}` : '9:41'
  const date = now ? now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' }) : ''
  const App = APP_VIEWS[screen]
  const charging = shot === 4

  return (
    <div className="pui" data-screen={screen}>
      <div className="pui-status" aria-hidden="true">
        <span>{time}</span>
        <span className="pui-island" />
        <span className="pui-batt">
          {charging ? '⚡ ' : ''}82%
        </span>
      </div>

      <AnimatePresence initial={false} mode="popLayout">
        {screen === 'lock' && (
          <motion.button
            key="lock"
            className="pui-lock"
            aria-label="Unlock phone"
            onClick={() => go('home')}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -60 }}
            transition={{ duration: 0.25, ease }}
          >
            <span className="pui-date">{date}</span>
            <span className="pui-time">{time}</span>
            {charging ? (
              <span className="pui-charging">
                <i style={{ transform: `scaleX(0.82)` }} />
                Charging fast. 50% in 15 minutes.
              </span>
            ) : (
              <span className="pui-notif">
                <strong>ONDA 3</strong>
                Tap anywhere to unlock and try the apps.
              </span>
            )}
          </motion.button>
        )}

        {screen === 'home' && (
          <motion.div key="home" className="pui-home" initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.25, ease }}>
            <div className="pui-widget">
              <span className="pui-widget__t">31°</span>
              <span>Chennai, clear</span>
            </div>
            <div className="pui-apps">
              {APPS.map((a) => (
                <button key={a.id} className="pui-app" onClick={() => go(a.id)}>
                  <Icon app={a} />
                  <span>{a.name}</span>
                </button>
              ))}
            </div>
            <div className="pui-dock">
              {DOCK.map((id) => {
                const a = APPS.find((x) => x.id === id)
                return (
                  <button key={id} className="pui-app" onClick={() => go(id)} aria-label={a.name}>
                    <Icon app={a} size={58} />
                  </button>
                )
              })}
            </div>
          </motion.div>
        )}

        {App && (
          <motion.div key={screen} className="pui-appview" initial={{ opacity: 0, scale: 0.9, y: 30 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.25, ease }}>
            <App theme={theme} onToggleTheme={onToggleTheme} />
          </motion.div>
        )}
      </AnimatePresence>

      {screen !== 'lock' && <button className="pui-homebar" aria-label="Go to home screen" onClick={() => go('home')} />}
    </div>
  )
}
