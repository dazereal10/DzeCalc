import { motion, useReducedMotion } from 'framer-motion'
import { AlertCircle, Check, LockKeyhole, ScanLine, X } from 'lucide-react'
import PrefixRuler from './PrefixRuler.jsx'
import { cn } from '../lib/format.js'

/** Contoh alamat yang bisa diklik, dipilih untuk memperlihatkan variasi kasus. */
const EXAMPLES = [
  { value: '192.168.1.10/24', hint: 'Jaringan lokal klasik' },
  { value: '10.0.5.77/20', hint: 'Blok besar dengan prefix /20' },
  { value: '172.16.8.200/255.255.240.0', hint: 'IP dengan subnet mask desimal' },
  { value: '203.0.113.42/30', hint: 'IP publik untuk tautan kecil' },
  { value: '10.10.10.1/31', hint: 'Kasus khusus RFC 3021' },
]

/** Samakan penulisan spasi agar chip contoh bisa menyorot input yang setara. */
function normalize(value) {
  return value.trim().replace(/\s*\/\s*/g, '/').replace(/\s+/g, ' ')
}

/**
 * Kartu input utama. Satu kolom saja: pengguna mengetik alamat IPv4 lengkap
 * (dengan prefix atau subnet mask). Semua hasil di bawah ikut berubah langsung.
 */
export default function IpConsole({
  value,
  parsed,
  inputRef,
  onInputChange,
  onExample,
}) {
  const shouldReduceMotion = useReducedMotion()
  const isValid = parsed.ok
  const preview = isValid ? parsed.data : null
  const error = isValid ? null : parsed.error
  const isEmpty = !isValid && error.code === 'EMPTY'
  const prefix = preview?.prefix ?? null
  const normalizedValue = normalize(value)

  const badge = isValid
    ? {
        key: `valid-${preview.prefix}`,
        dot: 'bg-mint',
        tone: 'border-mint/20 bg-mint/[0.07] text-mint',
        content: (
          <>
            Valid <span className="font-mono">/{preview.prefix}</span>
          </>
        ),
      }
    : isEmpty
      ? {
          key: 'empty',
          dot: 'bg-mist/60',
          tone: 'border-white/10 bg-white/[0.03] text-mist/75',
          content: 'Menunggu input',
        }
      : {
          key: 'invalid',
          dot: 'bg-coral',
          tone: 'border-coral/25 bg-coral/[0.07] text-[#ffc7b9]',
          content: 'Perlu dicek',
        }

  const handleClear = () => {
    onInputChange('')
    inputRef.current?.focus()
  }

  return (
    <motion.div
      id="kalkulator"
      initial={shouldReduceMotion ? false : { opacity: 0, y: 28, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.8, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
      className="glass-strong relative overflow-hidden rounded-[28px] p-5 sm:p-6 lg:p-7"
    >
      {/* Garis cahaya di tepi atas dan kabut lembut di sudut kanan atas */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-mint/70 to-transparent"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(168,230,201,0.14),transparent_65%)]"
      />

      {/* Baris judul + lencana status format */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[10px] border border-mint/20 bg-mint/[0.07] text-mint">
            <ScanLine size={16} strokeWidth={1.8} />
          </span>
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-mist/80">
            Alamat IPv4
          </p>
        </div>

        {/* Key berubah saat status berubah: elemen langsung diganti tanpa menunggu animasi keluar */}
        <motion.span
          key={badge.key}
          initial={shouldReduceMotion ? false : { opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18 }}
          className={cn(
            'inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium',
            badge.tone,
          )}
        >
          <span className={cn('h-1.5 w-1.5 rounded-full', badge.dot)} />
          {badge.content}
        </motion.span>
      </div>

      {/* Kolom input utama */}
      <div className="mt-5">
        <label htmlFor="ip-input" className="sr-only">
          Alamat IPv4 dengan prefix atau subnet mask
        </label>
        <div
          className={cn(
            'flex items-center gap-2.5 rounded-2xl border bg-black/25 px-3.5 py-3.5 transition-all duration-300 sm:gap-3 sm:px-4',
            isValid
              ? 'border-mint/25 focus-within:border-mint/60 focus-within:bg-black/35 focus-within:shadow-[0_0_0_4px_rgba(168,230,201,0.06)]'
              : 'border-coral/30 focus-within:border-coral/60 focus-within:bg-black/35 focus-within:shadow-[0_0_0_4px_rgba(255,159,138,0.07)]',
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              'hidden shrink-0 items-center rounded-lg border px-2 py-1.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em] sm:inline-flex',
              isValid
                ? 'border-mint/20 bg-mint/[0.06] text-mint/85'
                : 'border-white/10 bg-white/[0.04] text-mist/65',
            )}
          >
            IPv4
          </span>

          <input
            ref={inputRef}
            id="ip-input"
            name="ip-address"
            type="text"
            value={value}
            onChange={(event) => onInputChange(event.target.value)}
            placeholder="192.168.1.10/24"
            maxLength={64}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            inputMode="text"
            enterKeyHint="done"
            aria-invalid={!isValid}
            aria-describedby="ip-feedback"
            className="w-full min-w-0 bg-transparent font-mono text-[clamp(1.15rem,3.8vw,1.8rem)] font-medium tracking-[-0.025em] text-ink caret-mint outline-none placeholder:text-white/20"
          />

          {value.length > 0 && (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Kosongkan kolom alamat IP"
              className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-white/[0.08] bg-white/[0.035] text-mist/70 transition-colors duration-300 hover:border-white/20 hover:text-ink"
            >
              <X size={13} />
            </button>
          )}

          <kbd className="hidden shrink-0 items-center justify-center rounded-md border border-white/[0.1] bg-white/[0.04] px-2 py-1 font-mono text-[10px] text-mist/60 lg:inline-flex">
            /
          </kbd>
        </div>
      </div>

      {/* Umpan balik: valid = ringkasan singkat, tidak valid = pesan ramah pemula */}
      <div className="mt-3.5 min-h-[44px]" aria-live="polite">
        {isValid ? (
          <motion.p
            key={`ok-${preview.prefix}`}
            id="ip-feedback"
            initial={shouldReduceMotion ? false : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="flex items-start gap-2.5 px-0.5 text-[12.5px] leading-relaxed text-mist"
          >
            <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-mint/15 text-mint">
              <Check size={10} strokeWidth={3} />
            </span>
            <span>
              Format dikenali sebagai{' '}
              <span className="font-mono text-mint/90">/{preview.prefix}</span> —{' '}
              {preview.networkBits} bit jaringan, {preview.hostBits} bit host.
            </span>
          </motion.p>
        ) : (
          <motion.div
            key={`err-${error.code}-${error.title}`}
            id="ip-feedback"
            initial={shouldReduceMotion ? false : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="flex items-start gap-2.5 rounded-xl border border-coral/20 bg-coral/[0.065] px-3.5 py-3 text-[12.5px] leading-relaxed"
          >
            <AlertCircle size={15} className="mt-0.5 shrink-0 text-coral" />
            <span>
              <span className="block font-semibold text-[#ffd7cc]">{error.title}</span>
              <span className="mt-0.5 block text-ink/65">{error.detail}</span>
            </span>
          </motion.div>
        )}
      </div>

      {/* Peta 32 bit: langsung memperlihatkan pembagian bit jaringan & host */}
      <div className="mt-4 rounded-2xl border border-white/[0.065] bg-black/20 p-3.5 sm:p-4">
        <div className="flex items-center justify-between">
          <span className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-mist/65">
            Peta 32 bit
          </span>
          <span className="font-mono text-[11px] text-mint/80">
            {preview ? `/${preview.prefix}` : '—'}
          </span>
        </div>

        <div className="mt-3">
          <PrefixRuler prefix={prefix} />
        </div>

        <div className="mt-3 flex items-center justify-between gap-3 text-[11px]">
          <span className="flex items-center gap-1.5 text-mint/85">
            <span className="h-1.5 w-3 rounded-full bg-mint" />
            Jaringan {preview ? `${preview.networkBits} bit` : '—'}
          </span>
          <span className="flex items-center gap-1.5 text-amber/85">
            <span className="h-1.5 w-3 rounded-full bg-amber/70" />
            Host {preview ? `${preview.hostBits} bit` : '—'}
          </span>
        </div>
      </div>

      {/* Chip contoh cepat */}
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span className="mr-0.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-mist/55">
          Coba
        </span>
        {EXAMPLES.map((example) => {
          const isActive = normalizedValue === example.value
          return (
            <button
              key={example.value}
              type="button"
              title={example.hint}
              aria-label={`Coba contoh ${example.value} — ${example.hint}`}
              onClick={() => onExample(example.value)}
              className={cn(
                'rounded-full border px-3 py-1.5 font-mono text-[11px] transition-all duration-300 active:scale-[0.97]',
                isActive
                  ? 'border-mint/35 bg-mint/10 text-mint'
                  : 'border-white/[0.075] bg-white/[0.028] text-ink/65 hover:border-white/20 hover:bg-white/[0.05] hover:text-ink',
              )}
            >
              {example.value}
            </button>
          )
        })}
      </div>

      {/* Catatan privasi + petunjuk shortcut */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-4 text-[11.5px] leading-relaxed text-mist/70">
        <span className="flex items-center gap-2">
          <LockKeyhole size={13} className="shrink-0 text-mint/75" />
          Dihitung di browser kamu — tanpa dikirim ke server.
        </span>
        <span className="hidden items-center gap-1.5 lg:flex">
          Tekan
          <kbd className="rounded-md border border-white/[0.1] bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-mist/70">
            /
          </kbd>
          untuk fokus
        </span>
      </div>
    </motion.div>
  )
}
