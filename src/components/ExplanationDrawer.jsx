import { useEffect, useRef } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import {
  Binary,
  BookOpen,
  Boxes,
  Braces,
  Check,
  Cpu,
  Layers,
  Lightbulb,
  LockKeyhole,
  Network,
  Radio,
  Route,
  ShieldCheck,
  Shuffle,
  Sparkles,
  X,
} from 'lucide-react'
import { BitOperation, OctetBits } from './BinaryVisuals.jsx'
import { ACCENTS, RESULT_META } from '../data/resultMeta.js'
import { describeResultValue } from '../lib/describe.js'
import { buildExplanation } from '../lib/explanations.js'
import { cn } from '../lib/format.js'
import { IP_CLASSES } from '../lib/subnet.js'

const ICONS = {
  network: Network,
  layers: Layers,
  radio: Radio,
  shield: ShieldCheck,
  shuffle: Shuffle,
  route: Route,
  boxes: Boxes,
  cpu: Cpu,
  binary: Binary,
  braces: Braces,
}

/* -------------------------------------------------------------------------- */
/*  Visual langkah perhitungan (semua datanya berasal dari buildExplanation)  */
/* -------------------------------------------------------------------------- */

/** Empat oktet biner beserta label peran: jaringan, host, atau campuran. */
function OctetVisual({ visual }) {
  const mode = visual.mode ?? 'ip'

  return (
    <div>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {visual.rows.map((row, index) => {
          const roleTone =
            row.role === 'jaringan'
              ? 'border-mint/20 bg-mint/[0.07] text-mint'
              : row.role === 'host'
                ? 'border-amber/20 bg-amber/[0.07] text-amber'
                : 'border-white/15 bg-white/[0.05] text-ink/80'

          return (
            <div
              key={index}
              className="rounded-xl border border-white/[0.07] bg-black/25 px-2.5 py-3"
            >
              <OctetBits
                bits={row.bits}
                offset={index * 8}
                splitAt={visual.splitAt}
                variant={mode === 'mask' ? 'mask' : 'ip'}
              />
              <div className="mt-2.5 flex items-center justify-between gap-1 px-0.5">
                <span className="font-mono text-[10px] text-mist/50">
                  oktet {index + 1}
                </span>
                <span className="font-mono text-[12px] font-semibold text-ink/85">
                  {row.decimal}
                </span>
              </div>
              <div className="mt-2 flex justify-center">
                <span
                  className={cn(
                    'inline-flex items-center rounded-full border px-2 py-0.5 text-[9.5px] font-medium capitalize',
                    roleTone,
                  )}
                >
                  {row.role === 'campuran' ? 'jaringan + host' : row.role}
                </span>
              </div>
            </div>
          )
        })}
      </div>
      {visual.caption && (
        <p className="mt-3 text-[11.5px] leading-relaxed text-mist/70">
          {visual.caption}
        </p>
      )}
    </div>
  )
}

/** Baris-baris rumus: ekspresi di kiri, hasil di kanan. */
function FormulaVisual({ visual }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-black/25">
      {visual.lines.map((line, index) => (
        <div
          key={index}
          className={cn(
            'flex flex-col gap-1 px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-5 sm:px-4',
            index > 0 && 'border-t border-white/[0.055]',
          )}
        >
          <span className="font-mono text-[11.5px] leading-relaxed text-mist/80 [overflow-wrap:anywhere]">
            {line.expression}
          </span>
          <span className="shrink-0 font-mono text-[12px] font-semibold leading-relaxed text-[color:var(--accent)] [overflow-wrap:anywhere] sm:text-right">
            {line.result}
          </span>
        </div>
      ))}
    </div>
  )
}

/** Daftar pemeriksaan kecocokan (mis. tiga blok privat RFC 1918). */
function ChecksVisual({ visual }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-black/25 px-2 sm:px-3">
      {visual.items.map((item, index) => (
        <div
          key={item.label}
          className={cn(
            'flex items-start gap-3 px-2 py-3',
            index > 0 && 'border-t border-white/[0.055]',
          )}
        >
          <span
            className={cn(
              'mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border',
              item.match
                ? 'border-mint/30 bg-mint/[0.1] text-mint'
                : 'border-white/[0.09] bg-white/[0.03] text-mist/40',
            )}
          >
            {item.match ? (
              <Check size={12} strokeWidth={2.6} />
            ) : (
              <X size={11} strokeWidth={2} />
            )}
          </span>
          <span className="min-w-0">
            <span className="block font-mono text-[12px] font-medium text-ink/85">
              {item.label}
            </span>
            <span className="mt-1 block text-[12.5px] leading-relaxed text-mist/75">
              {item.detail}
            </span>
          </span>
        </div>
      ))}
      {visual.caption && (
        <p className="border-t border-white/[0.055] px-2 py-3 text-[12px] font-medium text-[color:var(--accent)]">
          {visual.caption}
        </p>
      )}
    </div>
  )
}

/** Tabel lima kelas IP klasik dengan baris kelas aktif disorot. */
function ClassTableVisual({ active }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-black/25">
      <div className="hidden grid-cols-[44px_1fr_76px_1fr] gap-2 border-b border-white/[0.06] px-4 py-2.5 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-mist/50 sm:grid">
        <span>Kelas</span>
        <span>Oktet pertama</span>
        <span>Bit awal</span>
        <span>Mask bawaan</span>
      </div>

      {Object.values(IP_CLASSES).map((definition) => {
        const isActive = definition.letter === active

        return (
          <div
            key={definition.letter}
            className={cn(
              'grid grid-cols-[30px_1fr_auto] items-center gap-2 px-4 py-2.5 text-[12px] transition-colors sm:grid-cols-[44px_1fr_76px_1fr]',
              isActive && 'bg-[color:var(--accent-soft)]',
            )}
          >
            <span
              className={cn(
                'flex items-center gap-1.5 font-mono text-[12px] font-semibold',
                isActive ? 'text-[color:var(--accent)]' : 'text-mist/55',
              )}
            >
              <span
                className={cn(
                  'h-1.5 w-1.5 rounded-full',
                  isActive ? 'bg-[color:var(--accent)]' : 'bg-transparent',
                )}
              />
              {definition.letter}
            </span>
            <span className={isActive ? 'font-medium text-ink' : 'text-mist/65'}>
              {definition.range}
            </span>
            <span className="hidden font-mono text-[11px] text-mist/65 sm:block">
              {definition.prefixBits}
            </span>
            <span
              className={cn(
                'text-right font-mono text-[11px] sm:text-left',
                isActive ? 'text-ink/85' : 'text-mist/60',
              )}
            >
              {definition.defaultMask ?? '—'}
            </span>
          </div>
        )
      })}
    </div>
  )
}

/** Memilih komponen visual yang tepat untuk satu langkah. */
function StepVisual({ visual }) {
  switch (visual.type) {
    case 'bit-op':
      return (
        <BitOperation
          rows={visual.rows}
          splitAt={visual.splitAt}
          caption={visual.caption}
        />
      )
    case 'octets':
      return <OctetVisual visual={visual} />
    case 'formula':
      return <FormulaVisual visual={visual} />
    case 'checks':
      return <ChecksVisual visual={visual} />
    case 'class-table':
      return <ClassTableVisual active={visual.active} />
    default:
      return null
  }
}

/* -------------------------------------------------------------------------- */
/*  Drawer utama                                                              */
/* -------------------------------------------------------------------------- */

/**
 * Panel penjelasan interaktif yang meluncur dari kanan (atau memenuhi layar
 * di ponsel). Menangani Esc, klik overlay, kunci scroll, dan focus trap.
 */
export default function ExplanationDrawer({ resultKey, data, onClose }) {
  const meta = RESULT_META[resultKey]
  const accent = ACCENTS[meta.accent]
  const Icon = ICONS[meta.icon]
  const explanation = buildExplanation(resultKey, data)
  const recap = describeResultValue(resultKey, data)

  const shouldReduceMotion = useReducedMotion()
  const panelRef = useRef(null)
  const closeButtonRef = useRef(null)

  // Kunci scroll halaman + fokus awal + focus trap + tombol Escape.
  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeButtonRef.current?.focus({ preventScroll: true })

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }

      if (event.key !== 'Tab') return

      const panel = panelRef.current
      if (!panel) return

      const focusable = Array.from(
        panel.querySelectorAll(
          'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.getClientRects().length > 0)

      if (focusable.length === 0) {
        event.preventDefault()
        panel.focus()
        return
      }

      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const activeElement = document.activeElement

      if (event.shiftKey) {
        if (activeElement === first || !panel.contains(activeElement)) {
          event.preventDefault()
          last.focus()
        }
      } else if (activeElement === last || !panel.contains(activeElement)) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [onClose])

  const panelStyle = {
    '--accent': accent.base,
    '--accent-soft': accent.soft,
    '--accent-line': accent.line,
  }

  // Keluar memakai tween pendek agar panel cepat lepas dari DOM dan fokus
  // bisa langsung dikembalikan ke kartu pemicu; masuk tetap memakai spring.
  const panelMotion = shouldReduceMotion
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1, transition: { duration: 0.16, ease: 'easeOut' } },
        exit: { opacity: 0, transition: { duration: 0.14, ease: 'easeIn' } },
      }
    : {
        initial: { x: '100%' },
        animate: {
          x: 0,
          transition: { type: 'spring', stiffness: 320, damping: 36, mass: 0.9 },
        },
        exit: {
          x: '100%',
          transition: { duration: 0.26, ease: [0.4, 0, 1, 1] },
        },
      }

  const contentVariants = {
    hidden: {},
    show: {
      transition: {
        staggerChildren: shouldReduceMotion ? 0 : 0.06,
        delayChildren: shouldReduceMotion ? 0 : 0.12,
      },
    },
  }

  const itemVariants = {
    hidden: shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 14 },
    show: {
      opacity: 1,
      y: 0,
      transition: {
        duration: shouldReduceMotion ? 0.12 : 0.45,
        ease: [0.22, 1, 0.36, 1],
      },
    },
  }

  return (
    <>
      {/* Lapisan gelap berblur di belakang panel */}
      <motion.div
        key="explanation-overlay"
        aria-hidden="true"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: shouldReduceMotion ? 0.15 : 0.3, ease: 'easeOut' }}
        className="fixed inset-0 z-[70] bg-[#030608]/70 backdrop-blur-md"
      />

      {/* Panel kaca utama */}
      <motion.aside
        key="explanation-panel"
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="explanation-title"
        tabIndex={-1}
        style={panelStyle}
        {...panelMotion}
        className="glass-strong fixed inset-y-0 right-0 z-[80] flex h-dvh w-full max-w-[600px] flex-col overflow-hidden outline-none sm:inset-y-3 sm:right-3 sm:h-[calc(100dvh-1.5rem)] sm:rounded-[28px]"
      >
        {/* Garis aksen di tepi atas panel */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-[color:var(--accent)] to-transparent opacity-80"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-24 h-64 w-64 rounded-full bg-[radial-gradient(circle,var(--accent-soft),transparent_68%)]"
        />

        {/* Kepala panel: judul, tombol tutup, ringkasan alamat & hasil */}
        <header className="relative shrink-0 px-5 pb-5 pt-6 sm:px-8 sm:pt-7">
          <div className="flex items-start justify-between gap-4">
            <div className="flex min-w-0 items-start gap-3.5">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[14px] border border-[color:var(--accent-line)] bg-[color:var(--accent-soft)] text-[color:var(--accent)]">
                <Icon size={19} strokeWidth={1.8} />
              </span>
              <div className="min-w-0">
                <p className="font-mono text-[9.5px] font-medium uppercase tracking-[0.2em] text-[color:var(--accent)]">
                  Click to learn · {meta.kicker}
                </p>
                <h2
                  id="explanation-title"
                  className="mt-1.5 text-[clamp(1.55rem,4vw,2.05rem)] font-semibold leading-[1.08] tracking-[-0.035em] text-ink"
                >
                  {meta.title}
                </h2>
              </div>
            </div>

            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="Tutup panel penjelasan"
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/[0.09] bg-white/[0.04] text-ink/70 transition-all duration-300 hover:rotate-90 hover:border-white/25 hover:text-ink active:scale-95"
            >
              <X size={17} />
            </button>
          </div>

          <div className="mt-5 rounded-2xl border border-white/[0.07] bg-black/25 px-4 py-3.5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-5">
              <div className="min-w-0">
                <p className="text-[9.5px] font-semibold uppercase tracking-[0.17em] text-mist/50">
                  Alamat yang dipelajari
                </p>
                <p className="mt-1 font-mono text-[13px] text-ink/90">{data.cidr}</p>
              </div>
              <div className="min-w-0 sm:text-right">
                <p className="text-[9.5px] font-semibold uppercase tracking-[0.17em] text-mist/50">
                  Hasil
                </p>
                <p className="mt-1 font-mono text-[13px] font-medium text-[color:var(--accent)] [overflow-wrap:anywhere]">
                  {recap}
                </p>
              </div>
            </div>
          </div>
        </header>

        <div className="h-px w-full shrink-0 bg-gradient-to-r from-transparent via-white/10 to-transparent" />

        {/* Isi penjelasan yang bisa di-scroll. tabIndex membuat pengguna keyboard
            dapat memfokuskan area ini lalu menggulirnya dengan tombol panah. */}
        <div
          role="region"
          aria-label="Isi penjelasan"
          tabIndex={0}
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-10 pt-6 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[color:var(--accent-line)] sm:px-8 sm:pb-12"
        >
          <motion.div
            variants={contentVariants}
            initial="hidden"
            animate="show"
            className="space-y-9"
          >
            {/* Bagian 1: konsep dasar */}
            <motion.section variants={itemVariants} aria-labelledby="why-heading">
              <div className="flex items-center gap-2.5">
                <span className="grid h-7 w-7 place-items-center rounded-[9px] border border-[color:var(--accent-line)] bg-[color:var(--accent-soft)] text-[color:var(--accent)]">
                  <Lightbulb size={14} />
                </span>
                <h3
                  id="why-heading"
                  className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-mist/70"
                >
                  Kenapa hasilnya seperti itu?
                </h3>
              </div>

              <div className="mt-4 space-y-3.5">
                {explanation.concept.map((paragraph, index) => (
                  <p
                    key={index}
                    className={cn(
                      'text-[14px] leading-[1.8]',
                      index === 0 ? 'text-ink/90' : 'text-mist',
                    )}
                  >
                    {paragraph}
                  </p>
                ))}
              </div>

              {explanation.analogy && (
                <div className="mt-5 rounded-2xl border border-[color:var(--accent-line)] bg-[color:var(--accent-soft)] p-4 sm:p-5">
                  <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[color:var(--accent)]">
                    <span className="h-1 w-1 rounded-full bg-current" />
                    {explanation.analogy.label}
                  </p>
                  <p className="mt-2 text-[13.5px] leading-[1.75] text-ink/85">
                    {explanation.analogy.text}
                  </p>
                </div>
              )}
            </motion.section>

            {/* Bagian 2: langkah perhitungan dinamis */}
            <motion.section variants={itemVariants} aria-labelledby="steps-heading">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="grid h-7 w-7 place-items-center rounded-[9px] border border-white/[0.09] bg-white/[0.035] text-ink/75">
                    <BookOpen size={14} />
                  </span>
                  <h3
                    id="steps-heading"
                    className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-mist/70"
                  >
                    Langkah hitung dengan IP kamu
                  </h3>
                </div>
                <span className="shrink-0 rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 font-mono text-[10.5px] text-mist/75">
                  /{data.prefix}
                </span>
              </div>

              <p className="mt-3 text-[12.5px] leading-relaxed text-mist/65">
                Semua angka di bawah dihitung dari{' '}
                <span className="font-mono text-ink/80">{data.cidr}</span>.
              </p>

              <div className="mt-6">
                {explanation.steps.map((step, index) => (
                  <motion.div
                    key={`${resultKey}-step-${index}`}
                    variants={itemVariants}
                    className="relative flex gap-3.5 sm:gap-4"
                  >
                    {/* Rel nomor langkah */}
                    <div className="flex flex-col items-center">
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-[color:var(--accent-line)] bg-[#0b1217] font-mono text-[10.5px] font-semibold text-[color:var(--accent)]">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      {index < explanation.steps.length - 1 && (
                        <span
                          aria-hidden="true"
                          className="mt-2 w-px flex-1 bg-gradient-to-b from-white/[0.14] to-white/[0.03]"
                        />
                      )}
                    </div>

                    <div
                      className={cn(
                        'min-w-0 flex-1',
                        index < explanation.steps.length - 1 ? 'pb-7' : 'pb-0',
                      )}
                    >
                      <h4 className="text-[14.5px] font-semibold leading-snug tracking-[-0.015em] text-ink">
                        {step.title}
                      </h4>
                      <p className="mt-2 text-[13px] leading-[1.8] text-mist">
                        {step.body}
                      </p>
                      {step.visual && (
                        <div className="mt-3.5">
                          <StepVisual visual={step.visual} />
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.section>

            {/* Bagian 3: kesimpulan */}
            <motion.section variants={itemVariants}>
              <div className="rounded-2xl border border-[color:var(--accent-line)] bg-gradient-to-br from-[color:var(--accent-soft)] to-transparent p-4 sm:p-5">
                <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[color:var(--accent)]">
                  <Sparkles size={12} />
                  Intinya
                </p>
                <p className="mt-2 text-[14px] font-medium leading-[1.7] text-ink/90">
                  {explanation.takeaway}
                </p>
              </div>
              <p className="mt-5 flex items-center justify-center gap-2 text-center text-[11px] text-mist/50">
                <LockKeyhole size={12} />
                Semua langkah dihitung di browser kamu.
              </p>
            </motion.section>
          </motion.div>
        </div>
      </motion.aside>
    </>
  )
}
