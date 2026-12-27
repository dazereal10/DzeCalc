import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowUpRight, LockKeyhole } from 'lucide-react'
import Brand from './Brand.jsx'
import { cn } from '../lib/format.js'

const NAV_ITEMS = [
  { id: 'kalkulator', label: 'Kalkulator' },
  { id: 'hasil', label: 'Peta jaringan' },
  { id: 'cara-pakai', label: 'Cara pakai' },
]

/**
 * Header melayang dengan gaya kaca. Saat halaman di-scroll, latarnya menjadi
 * lebih pekat. Menu tengah menyorot bagian yang sedang terlihat di layar.
 */
export default function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [activeSection, setActiveSection] = useState('kalkulator')

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 16)
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Scroll-spy sederhana: bagian yang melewati sepertiga atas layar dianggap aktif.
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(entry.target.id)
        })
      },
      { rootMargin: '-32% 0px -58% 0px', threshold: 0 },
    )

    NAV_ITEMS.forEach(({ id }) => {
      const element = document.getElementById(id)
      if (element) observer.observe(element)
    })

    return () => observer.disconnect()
  }, [])

  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-x-0 top-0 z-50 px-4 pt-4 sm:px-6 sm:pt-5"
    >
      <div
        className={cn(
          'mx-auto flex h-16 w-full max-w-[1200px] items-center justify-between gap-4 rounded-2xl px-4 transition-all duration-500 sm:px-5',
          scrolled
            ? 'glass-strong'
            : 'border border-white/[0.05] bg-[#070a0d]/25 backdrop-blur-xl',
        )}
      >
        <Brand />

        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-0.5 rounded-full border border-white/[0.06] bg-white/[0.025] p-1 md:flex"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                aria-current={isActive ? 'location' : undefined}
                className={cn(
                  'relative rounded-full px-3.5 py-1.5 text-[12.5px] font-medium transition-colors duration-300 lg:px-4',
                  isActive ? 'text-ink' : 'text-mist/75 hover:text-ink',
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="nav-active-pill"
                    className="absolute inset-0 rounded-full border border-white/[0.08] bg-white/[0.07]"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </a>
            )
          })}
        </nav>

        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-2 rounded-full border border-mint/15 bg-mint/[0.055] px-3 py-1.5 text-[11px] font-medium text-mint/90 sm:inline-flex">
            <LockKeyhole size={12} strokeWidth={2} />
            Diproses lokal
          </span>
          <a
            href="#kalkulator"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.04] px-3.5 py-2 text-[12px] font-medium text-ink/85 transition-colors duration-300 hover:border-mint/30 hover:text-mint sm:hidden"
          >
            Coba
            <ArrowUpRight size={13} />
          </a>
        </div>
      </div>
    </motion.header>
  )
}
