import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  ArrowUpRight,
  Check,
  Copy,
  Info,
  MousePointerClick,
  Radar,
} from 'lucide-react'
import ResultCard from './ResultCard.jsx'
import { RESULT_ORDER } from '../data/resultMeta.js'
import { buildSummaryText, cn, copyToClipboard } from '../lib/format.js'

/** Tombol untuk menyalin seluruh hasil sebagai teks biasa. */
function CopySummaryButton({ data, disabled }) {
  const [state, setState] = useState('idle')
  const timerRef = useRef(null)

  // Bersihkan timer saat komponen dilepas agar tidak ada setState setelah unmount.
  useEffect(() => () => clearTimeout(timerRef.current), [])

  const handleCopy = async () => {
    if (disabled) return
    try {
      await copyToClipboard(buildSummaryText(data))
      setState('copied')
    } catch {
      setState('error')
    }
    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => setState('idle'), 2200)
  }

  const label =
    state === 'copied'
      ? 'Tersalin!'
      : state === 'error'
        ? 'Gagal menyalin'
        : 'Salin ringkasan'

  return (
    <button
      type="button"
      onClick={handleCopy}
      disabled={disabled}
      aria-label="Salin ringkasan semua hasil subnet"
      className={cn(
        'inline-flex h-10 items-center gap-2 rounded-full border px-3.5 text-[12px] font-medium transition-all duration-300 active:scale-[0.98]',
        disabled
          ? 'cursor-not-allowed border-white/[0.05] bg-white/[0.02] text-mist/35'
          : state === 'copied'
            ? 'border-mint/35 bg-mint/10 text-mint'
            : state === 'error'
              ? 'border-coral/30 bg-coral/[0.08] text-coral'
              : 'border-white/[0.09] bg-white/[0.035] text-ink/75 hover:border-mint/30 hover:text-mint',
      )}
    >
      <span className="grid h-4 w-4 place-items-center">
        {state === 'copied' ? (
          <Check size={14} strokeWidth={2.4} />
        ) : (
          <Copy size={13} strokeWidth={1.9} />
        )}
      </span>
      <span aria-live="polite">{label}</span>
    </button>
  )
}

/** Tampilan ramah saat kolom input dikosongkan. */
function EmptyState({ onUseExample }) {
  const shouldReduceMotion = useReducedMotion()

  return (
    <motion.div
      key="empty-results"
      initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="glass mt-8 flex flex-col items-center justify-center rounded-[28px] px-6 py-16 text-center sm:py-20"
    >
      <span className="relative grid h-16 w-16 place-items-center rounded-2xl border border-mint/20 bg-mint/[0.06] text-mint">
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-2xl border border-mint/20 motion-safe:animate-pulse-soft"
        />
        <Radar size={26} strokeWidth={1.6} />
      </span>

      <h3 className="mt-6 text-[21px] font-semibold tracking-[-0.03em] text-ink sm:text-[23px]">
        Peta jaringan menunggu alamatmu
      </h3>
      <p className="mt-2.5 max-w-md text-[13.5px] leading-relaxed text-mist">
        Ketik alamat IPv4 di kolom atas tadi, lalu semua kartu hasil beserta
        penjelasannya akan muncul di sini secara otomatis.
      </p>

      <button
        type="button"
        onClick={() => onUseExample('192.168.1.10/24')}
        className="mt-6 inline-flex items-center gap-2 rounded-full border border-mint/25 bg-mint/[0.08] px-4 py-2.5 text-[12.5px] font-medium text-mint transition-all duration-300 hover:border-mint/45 hover:bg-mint/[0.12] active:scale-[0.98]"
      >
        Coba contoh 192.168.1.10/24
        <ArrowUpRight size={14} />
      </button>
    </motion.div>
  )
}

/**
 * Bagian "Peta jaringanmu": judul, tombol salin, peringatan bila input
 * sedang tidak valid, dan grid 11 kartu hasil yang semuanya dapat diklik.
 */
export default function ResultsGrid({
  data,
  isStale,
  isEmpty,
  onOpen,
  onUseExample,
}) {
  const shouldReduceMotion = useReducedMotion()

  return (
    <section
      id="hasil"
      aria-labelledby="hasil-title"
      className="relative mx-auto w-full max-w-[1200px] px-5 pb-16 pt-2 sm:px-8 lg:pb-24"
    >
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between"
      >
        <div>
          <p className="flex items-center gap-2.5 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-mint/80">
            <span className="h-px w-7 bg-mint/50" />
            Peta jaringanmu
          </p>
          <h2
            id="hasil-title"
            className="mt-3 text-[clamp(1.9rem,3.6vw,2.75rem)] font-semibold leading-[1.05] tracking-[-0.04em] text-ink"
          >
            Kenali blokmu, <span className="text-ink/40">bit demi bit.</span>
          </h2>
          <p className="mt-3 max-w-xl text-[14px] leading-relaxed text-mist">
            Klik kartu mana pun untuk membuka penjelasan yang dihitung ulang dari
            IP kamu sendiri — bukan contoh hafalan.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <span className="hidden items-center gap-2 rounded-full border border-white/[0.07] bg-white/[0.025] px-3.5 py-2 font-mono text-[11.5px] text-mist sm:inline-flex">
            <span
              className={cn(
                'h-1.5 w-1.5 rounded-full transition-colors duration-300',
                isStale ? 'bg-amber' : 'bg-mint',
              )}
            />
            {data.cidr}
          </span>
          <CopySummaryButton
            key={data.cidr}
            data={data}
            disabled={isStale || isEmpty}
          />
        </div>
      </motion.div>

      {/* Peringatan lembut saat input belum valid: hasil valid terakhir tetap ditampilkan */}
      <AnimatePresence initial={false}>
        {isStale && (
          <motion.div
            key="stale-banner"
            role="status"
            initial={{ opacity: 0, y: -8, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -8, height: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="overflow-hidden"
          >
            <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-amber/20 bg-amber/[0.06] px-4 py-3 text-[12.5px] leading-relaxed text-amber/90">
              <Info size={15} className="mt-0.5 shrink-0" />
              <span>
                Input belum valid. Kartu di bawah masih menampilkan hasil valid
                terakhir untuk{' '}
                <span className="font-mono text-amber">{data.cidr}</span> sampai
                formatnya benar kembali.
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait" initial={false}>
        {isEmpty ? (
          <EmptyState key="empty" onUseExample={onUseExample} />
        ) : (
          <motion.div
            key="results"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <div
              className={cn(
                'mt-8 grid grid-cols-1 gap-4 transition-[opacity,filter] duration-500 md:grid-cols-2 lg:grid-cols-6',
                isStale && 'opacity-60 saturate-[0.75]',
              )}
            >
              {RESULT_ORDER.map((key, index) => (
                <ResultCard
                  key={key}
                  id={key}
                  data={data}
                  index={index}
                  onOpen={(event) => onOpen(key, event)}
                />
              ))}
            </div>

            <p className="mt-6 flex items-center justify-center gap-2 text-center text-[11.5px] text-mist/50">
              <MousePointerClick size={13} />
              Semua kartu bisa diklik — pilih satu untuk melihat cara
              menghitungnya.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
