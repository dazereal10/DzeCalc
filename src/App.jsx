import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import Background from './components/Background.jsx'
import ExplanationDrawer from './components/ExplanationDrawer.jsx'
import Footer from './components/Footer.jsx'
import Header from './components/Header.jsx'
import Hero from './components/Hero.jsx'
import HowItWorks from './components/HowItWorks.jsx'
import ResultsGrid from './components/ResultsGrid.jsx'
import { parseInput } from './lib/subnet.js'

const DEFAULT_INPUT = '192.168.1.10/24'

/**
 * Menyiapkan state awal: teks input, hasil parse saat ini, dan hasil valid
 * terakhir. Hasil valid terakhir dipakai agar kartu tidak "berkedip hilang"
 * saat pengguna sedang menghapus/mengetik ulang alamat.
 */
function createInitialState() {
  const parsed = parseInput(DEFAULT_INPUT)
  return {
    raw: DEFAULT_INPUT,
    parsed,
    lastValid: parsed.ok ? parsed.data : null,
  }
}

export default function App() {
  const [inputState, setInputState] = useState(createInitialState)
  const [activeKey, setActiveKey] = useState(null)

  const inputRef = useRef(null)
  const triggerRef = useRef(null)

  const { raw, parsed, lastValid } = inputState
  const isEmpty = !parsed.ok && parsed.error.code === 'EMPTY'
  const isStale = !parsed.ok && !isEmpty
  const displayData = parsed.ok ? parsed.data : lastValid

  /**
   * Satu pintu untuk semua perubahan input (mengetik, klik contoh, tombol
   * kosongkan). Bila hasil parse valid, simpan juga sebagai lastValid.
   */
  const updateInput = useCallback((nextRaw) => {
    setInputState((previous) => {
      const nextParsed = parseInput(nextRaw)
      return {
        raw: nextRaw,
        parsed: nextParsed,
        lastValid: nextParsed.ok ? nextParsed.data : previous.lastValid,
      }
    })
  }, [])

  // Shortcut "/" untuk fokus cepat ke kolom alamat (kecuali sedang mengetik
  // di kolom lain atau panel penjelasan sedang terbuka).
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return

      const target = event.target
      const tagName = target?.tagName
      if (
        tagName === 'INPUT' ||
        tagName === 'TEXTAREA' ||
        tagName === 'SELECT' ||
        target?.isContentEditable
      ) {
        return
      }
      if (document.querySelector('[role="dialog"]')) return

      const node = inputRef.current
      if (!node) return

      event.preventDefault()
      node.focus()
      node.select()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  // Simpan elemen pemicu agar fokus bisa dikembalikan ke kartu setelah drawer ditutup.
  const openExplanation = useCallback((key, event) => {
    triggerRef.current = event?.currentTarget ?? null
    setActiveKey(key)
  }, [])

  const closeExplanation = useCallback(() => setActiveKey(null), [])

  const restoreFocus = useCallback(() => {
    triggerRef.current?.focus?.({ preventScroll: true })
    triggerRef.current = null
  }, [])

  return (
    <div id="top" className="relative min-h-screen overflow-x-clip">
      {/* Tautan lompat untuk pengguna keyboard / pembaca layar */}
      <a
        href="#kalkulator"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-mint focus:px-4 focus:py-2 focus:text-[13px] focus:font-semibold focus:text-obsidian"
      >
        Lewati ke kalkulator
      </a>

      <Background />
      <Header />

      <main className="relative z-10">
        <Hero
          value={raw}
          parsed={parsed}
          inputRef={inputRef}
          onInputChange={updateInput}
          onExample={updateInput}
        />

        <ResultsGrid
          data={displayData}
          isStale={isStale}
          isEmpty={isEmpty}
          onOpen={openExplanation}
          onUseExample={updateInput}
        />

        <HowItWorks />
      </main>

      <Footer />

      {/* Drawer penjelasan: tetap ter-mount selama animasi keluar, lalu fokus dipulihkan */}
      <AnimatePresence onExitComplete={restoreFocus}>
        {activeKey && (
          <ExplanationDrawer
            key="explanation"
            resultKey={activeKey}
            data={displayData}
            onClose={closeExplanation}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
