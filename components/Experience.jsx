'use client'

import { useCallback, useEffect, useState } from 'react'
import Nav from './sections/Nav'
import Stage from './sections/Stage'
import Inside from './sections/Inside'
import Specs from './sections/Specs'
import Switch from './sections/Switch'
import Faq from './sections/Faq'
import Buy from './sections/Buy'
import Footer from './sections/Footer'
import { FINISHES } from '@/lib/content'
import { initSmoothScroll } from '@/lib/smooth'

const readTheme = () => (typeof document !== 'undefined' && document.documentElement.dataset.theme === 'light' ? 'light' : 'dark')

export default function Experience() {
  const [theme, setTheme] = useState('dark')
  const [mounted, setMounted] = useState(false)
  const [finish, setFinish] = useState(FINISHES[0])

  useEffect(() => {
    setTheme(readTheme())
    setMounted(true)
    return initSmoothScroll()
  }, [])

  // Shared by the nav toggle and the Dark mode switch inside the phone's Settings app.
  const toggleTheme = useCallback(() => {
    const next = readTheme() === 'dark' ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    try {
      localStorage.setItem('onda-theme', next)
    } catch {
      /* not remembered in private mode */
    }
    setTheme(next)
  }, [])

  return (
    <>
      <Nav onToggleTheme={toggleTheme} theme={mounted ? theme : null} />
      <main id="main">
        <Stage theme={theme} mounted={mounted} finish={finish} setFinish={setFinish} onToggleTheme={toggleTheme} />
        <Inside finish={finish} theme={theme} mounted={mounted} />
        <Specs />
        <Switch />
        <Faq />
        <Buy finish={finish} setFinish={setFinish} />
      </main>
      <Footer />
    </>
  )
}
