import { motion, useReducedMotion } from 'framer-motion'
import { Check } from 'lucide-react'
import IpConsole from './IpConsole.jsx'

const HIGHLIGHTS = [
  '11 keluaran instan',
  'Penjelasan dari IP kamu',
  'Tanpa server',
]

/**
 * Hero dua kolom: di kiri ajakan singkat, di kanan kartu input interaktif.
 * Di layar kecil keduanya ditumpuk dengan input tetap menjadi fokus utama.
 */
export default function Hero({
  value,
  parsed,
  inputRef,
  onInputChange,
  onExample,
}) {
  const shouldReduceMotion = useReducedMotion()

  const container = {
    hidden: {},
    show: {
      transition: {
        staggerChildren: shouldReduceMotion ? 0 : 0.085,
        delayChildren: 0.06,
      },
    },
  }

  const item = {
    hidden: shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 22 },
    show: {
      opacity: 1,
      y: 0,
      transition: {
        duration: shouldReduceMotion ? 0.15 : 0.7,
        ease: [0.22, 1, 0.36, 1],
      },
    },
  }

  return (
    <section
      aria-labelledby="hero-title"
      className="relative mx-auto w-full max-w-[1200px] px-5 pb-14 pt-28 sm:px-8 sm:pt-32 lg:pb-20 lg:pt-40"
    >
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-12 xl:gap-16">
        {/* Kolom kiri: judul & nilai jual singkat */}
        <motion.div variants={container} initial="hidden" animate="show">
          <motion.div
            variants={item}
            className="inline-flex items-center gap-2.5 rounded-full border border-white/[0.08] bg-white/[0.03] px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.19em] text-ink/65 backdrop-blur-md sm:text-[10.5px]"
          >
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full rounded-full bg-mint opacity-60 motion-safe:animate-pulse-soft" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-mint" />
            </span>
            Kalkulator subnet IPv4 · Interaktif
          </motion.div>

          <motion.h1
            id="hero-title"
            variants={item}
            className="mt-6 text-[clamp(2.2rem,8.6vw,3.4rem)] font-semibold leading-[0.98] tracking-[-0.05em] text-ink lg:text-[clamp(2.6rem,5.3vw,4.25rem)]"
          >
            Satu alamat IP.
            <br />
            <span className="text-gradient-mint">Semua jawabannya.</span>
          </motion.h1>

          <motion.p
            variants={item}
            className="mt-6 max-w-[34rem] text-[14.5px] leading-[1.8] text-mist sm:text-[15.5px]"
          >
            Masukkan satu alamat IPv4, dan biarkan{' '}
            <span className="font-medium text-ink/90">Dze Address</span> membedah
            jaringannya dalam sekejap. Network, broadcast, host, sampai biner —
            lengkap dengan penjelasan yang bisa kamu klik satu per satu.
          </motion.p>

          <motion.ul
            variants={item}
            className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3 text-[12.5px] text-mist/85"
          >
            {HIGHLIGHTS.map((highlight) => (
              <li key={highlight} className="inline-flex items-center gap-2">
                <span className="grid h-4 w-4 shrink-0 place-items-center rounded-full border border-mint/25 bg-mint/[0.08] text-mint">
                  <Check size={10} strokeWidth={2.6} />
                </span>
                {highlight}
              </li>
            ))}
          </motion.ul>

          <motion.div
            variants={item}
            className="mt-9 hidden items-center gap-3 lg:flex"
          >
            <div className="h-px w-10 bg-gradient-to-r from-mint/50 to-transparent" />
            <p className="text-[12px] leading-relaxed text-mist/55">
              Dibuat untuk yang baru belajar jaringan — pelan-pelan, tanpa
              menghakimi salah ketik.
            </p>
          </motion.div>
        </motion.div>

        {/* Kolom kanan: konsol input */}
        <IpConsole
          value={value}
          parsed={parsed}
          inputRef={inputRef}
          onInputChange={onInputChange}
          onExample={onExample}
        />
      </div>
    </section>
  )
}
