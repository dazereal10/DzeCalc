import { motion, useReducedMotion } from 'framer-motion'
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Binary,
  Boxes,
  Braces,
  Cpu,
  Layers,
  Network,
  Radio,
  Route,
  ShieldCheck,
  Shuffle,
} from 'lucide-react'
import AnimatedText from './AnimatedText.jsx'
import { BitStrip, OctetBits } from './BinaryVisuals.jsx'
import { ACCENTS, RESULT_META } from '../data/resultMeta.js'
import { describeResultValue } from '../lib/describe.js'
import { cn, formatNumber } from '../lib/format.js'
import { byteToBits, intToOctets } from '../lib/subnet.js'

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

/**
 * Pembagian kolom tiap kartu (grid 6 kolom di desktop, 2 di tablet, 1 di ponsel).
 * Variasi lebar inilah yang membuat tata letak terasa seperti bento, bukan kartu kaku.
 */
const SPAN = {
  network: 'md:col-span-1 lg:col-span-4',
  ipClass: 'md:col-span-1 lg:col-span-2',
  broadcast: 'md:col-span-1 lg:col-span-4',
  ipType: 'md:col-span-1 lg:col-span-2',
  subnetMask: 'md:col-span-1 lg:col-span-3',
  wildcard: 'md:col-span-1 lg:col-span-3',
  hostRange: 'md:col-span-2 lg:col-span-6',
  totalHosts: 'md:col-span-1 lg:col-span-3',
  usableHosts: 'md:col-span-1 lg:col-span-3',
  binaryIp: 'md:col-span-1 lg:col-span-3',
  binaryMask: 'md:col-span-1 lg:col-span-3',
}

const CLASS_LETTERS = ['A', 'B', 'C', 'D', 'E']

/** Sorot lembut yang mengikuti posisi kursor di atas kartu. */
function handlePointerMove(event) {
  if (event.pointerType !== 'mouse') return
  const rect = event.currentTarget.getBoundingClientRect()
  event.currentTarget.style.setProperty('--mx', `${event.clientX - rect.left}px`)
  event.currentTarget.style.setProperty('--my', `${event.clientY - rect.top}px`)
}

/* -------------------------------------------------------------------------- */
/*  Isi khusus tiap kartu                                                     */
/*  Semua elemen memakai <span> agar sah berada di dalam <button>.            */
/* -------------------------------------------------------------------------- */

function NetworkBody({ data }) {
  return (
    <span className="relative flex flex-1 flex-col justify-end pt-5">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-7 -top-10 h-36 w-36 rounded-full border border-mint/15"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-3 -top-3 h-24 w-24 rounded-full border border-dashed border-mint/20"
      />

      <span className="block text-[10.5px] font-medium uppercase tracking-[0.16em] text-mist/60">
        Alamat pertama di blok /{data.prefix}
      </span>
      <span className="mt-2.5 block font-mono text-[clamp(1.75rem,4.6vw,3.35rem)] font-semibold leading-[1.05] tracking-[-0.045em] text-ink">
        <AnimatedText text={data.network} />
      </span>
      <span className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-mint/20 bg-mint/[0.07] px-2.5 py-1 text-[11px] font-medium text-mint">
          <span className="h-1.5 w-1.5 rounded-full bg-mint" />
          Identitas jaringan
        </span>
        <span className="text-[11.5px] text-mist/65">
          <span className="font-mono text-mist">{data.networkBits}</span> bit jaringan ·{' '}
          <span className="font-mono text-mist">{data.hostBits}</span> bit host
        </span>
      </span>
    </span>
  )
}

function BroadcastBody({ data }) {
  return (
    <span className="relative flex flex-1 flex-col justify-end pt-5">
      {/* Cincin konsentris: kiasan sinyal pengumuman ke semua host */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-8 -top-9 h-36 w-36 rounded-full border border-amber/15"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-0 -top-1 h-20 w-20 rounded-full border border-amber/20"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-7 top-7 h-2 w-2 rounded-full bg-amber/70"
      />

      <span className="block text-[10.5px] font-medium uppercase tracking-[0.16em] text-mist/60">
        Alamat terakhir di blok /{data.prefix}
      </span>
      <span className="mt-2.5 block font-mono text-[clamp(1.75rem,4.6vw,3.35rem)] font-semibold leading-[1.05] tracking-[-0.045em] text-ink">
        <AnimatedText text={data.broadcast} />
      </span>
      <span className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber/20 bg-amber/[0.07] px-2.5 py-1 text-[11px] font-medium text-amber">
          <span className="h-1.5 w-1.5 rounded-full bg-amber" />
          Pengumuman ke semua host
        </span>
        <span className="text-[11.5px] text-mist/65">
          <span className="font-mono text-mist">{data.network}</span> OR{' '}
          <span className="font-mono text-mist">{data.wildcard}</span>
        </span>
      </span>
    </span>
  )
}

function IpClassBody({ data }) {
  return (
    <span className="flex flex-1 flex-col justify-between gap-5">
      <span className="block">
        <span className="block text-[10.5px] font-medium uppercase tracking-[0.16em] text-mist/60">
          Oktet pertama · {data.octets[0]}
        </span>
        <span className="mt-2.5 flex items-end gap-3">
          <span className="block font-sans text-[clamp(3.6rem,5vw,4.4rem)] font-semibold leading-[0.78] tracking-[-0.06em] text-ink">
            <AnimatedText text={data.ipClass} />
          </span>

          {/* Tangga kelas A–E dengan kelas aktif disorot */}
          <span aria-hidden="true" className="flex flex-col gap-1 pb-0.5">
            {CLASS_LETTERS.map((letter) => (
              <span
                key={letter}
                className={cn(
                  'grid h-4 w-5 place-items-center rounded-[5px] border font-mono text-[9px] font-semibold leading-none transition-colors duration-300',
                  letter === data.ipClass
                    ? 'border-[color:var(--accent-line)] bg-[color:var(--accent-soft)] text-[color:var(--accent)]'
                    : 'border-transparent text-mist/35',
                )}
              >
                {letter}
              </span>
            ))}
          </span>
        </span>
      </span>

      <span className="block">
        <span className="block text-[12.5px] font-medium text-ink/85">
          Rentang oktet {data.classInfo.range}
        </span>
        <span className="mt-1.5 block text-[12px] leading-[1.65] text-mist/70">
          {data.classInfo.summary}
        </span>
      </span>
    </span>
  )
}

function IpTypeBody({ data }) {
  const isPrivate = data.ipType === 'Privat'

  const kicker = isPrivate
    ? `RFC 1918 · ${data.privateBlock}`
    : data.specialRange
      ? `Rentang khusus · ${data.specialRange.short}`
      : 'Di luar tiga blok privat'

  const headline = isPrivate
    ? 'Hanya berlaku di jaringan lokal'
    : data.specialRange
      ? 'Publik, tetapi punya peran khusus'
      : 'Umumnya bisa dirutekan di internet'

  const detail = isPrivate
    ? 'Tidak bisa dirutekan langsung di internet.'
    : data.specialRange
      ? `${data.specialRange.label}. Bukan bagian dari blok privat.`
      : 'Tidak termasuk 10.0.0.0/8, 172.16.0.0/12, maupun 192.168.0.0/16.'

  return (
    <span className="relative flex flex-1 flex-col justify-between gap-5">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-10 -right-10 h-36 w-36 rounded-full bg-[radial-gradient(circle,rgba(168,230,201,0.13),transparent_65%)]"
      />

      <span className="block">
        <span className="block text-[10.5px] font-medium uppercase tracking-[0.16em] text-mist/60">
          {kicker}
        </span>
        <span className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-2">
          <span className="block font-sans text-[clamp(2.3rem,3.9vw,3.15rem)] font-semibold leading-none tracking-[-0.055em] text-ink">
            <AnimatedText text={data.ipType} />
          </span>
          {data.specialRange && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber/25 bg-amber/[0.08] px-2.5 py-1 text-[11px] font-medium text-amber">
              <span className="h-1.5 w-1.5 rounded-full bg-amber" />
              {data.specialRange.short}
            </span>
          )}
        </span>
      </span>

      <span className="block">
        <span className="block text-[12.5px] font-medium text-ink/85">{headline}</span>
        <span className="mt-1.5 block text-[12px] leading-[1.65] text-mist/70">{detail}</span>
      </span>
    </span>
  )
}

function SubnetMaskBody({ data }) {
  return (
    <span className="flex flex-1 flex-col">
      <span className="block text-[10.5px] font-medium uppercase tracking-[0.16em] text-mist/60">
        /{data.prefix} · {data.networkBits} bit jaringan
      </span>
      <span className="mt-2.5 block font-mono text-[clamp(1.55rem,3.1vw,2.35rem)] font-semibold leading-tight tracking-[-0.045em] text-ink">
        <AnimatedText text={data.mask} />
      </span>

      <span className="mt-5 block">
        <BitStrip
          valueInt={data.maskInt}
          variant="mask"
          label={`Pola bit subnet mask: ${data.prefix} bit pertama bernilai 1, ${data.hostBits} bit terakhir bernilai 0`}
        />
      </span>
      <span className="mt-3 flex items-center justify-between gap-2 text-[11px] text-mist/65">
        <span>
          <span className="font-medium text-mint">{data.prefix}</span> bit bernilai 1
        </span>
        <span>
          <span className="font-medium text-mist/85">{data.hostBits}</span> bit bernilai 0
        </span>
      </span>
    </span>
  )
}

function WildcardBody({ data }) {
  return (
    <span className="flex flex-1 flex-col">
      <span className="block text-[10.5px] font-medium uppercase tracking-[0.16em] text-mist/60">
        Kebalikan dari {data.mask}
      </span>
      <span className="mt-2.5 block font-mono text-[clamp(1.55rem,3.1vw,2.35rem)] font-semibold leading-tight tracking-[-0.045em] text-ink">
        <AnimatedText text={data.wildcard} />
      </span>

      <span className="mt-5 block">
        <BitStrip
          valueInt={data.wildcardInt}
          variant="wildcard"
          label={`Pola bit wildcard mask: ${data.networkBits} bit pertama bernilai 0, ${data.hostBits} bit terakhir bernilai 1`}
        />
      </span>
      <span className="mt-3 flex items-center justify-between gap-2 text-[11px] text-mist/65">
        <span>
          <span className="font-medium text-amber">{data.hostBits}</span> bit host bebas
        </span>
        <span>OR → broadcast</span>
      </span>
    </span>
  )
}

function HostRangeBody({ data }) {
  const rangeNote =
    data.hostRangeKind === 'standard'
      ? 'Network + 1 sampai broadcast − 1'
      : data.hostRangeKind === 'rfc3021'
        ? 'Khusus /31 · RFC 3021'
        : 'Khusus /32 · host route'

  return (
    <span className="flex flex-1 flex-col">
      <span className="flex flex-col gap-3 lg:flex-row lg:items-stretch">
        <span className="flex min-w-0 flex-1 flex-col rounded-2xl border border-white/[0.065] bg-black/20 px-4 py-3.5 sm:px-5">
          <span className="flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.15em] text-mist/60">
            <span className="h-1.5 w-1.5 rounded-full bg-mint" />
            Host pertama · usable
          </span>
          <span className="mt-2 block font-mono text-[clamp(1.5rem,3.1vw,2.25rem)] font-semibold leading-none tracking-[-0.045em] text-ink">
            <AnimatedText text={data.firstUsable} />
          </span>
        </span>

        <span
          aria-hidden="true"
          className="flex items-center justify-center gap-2 py-0.5 lg:w-24 lg:py-0"
        >
          <span className="h-px flex-1 bg-gradient-to-r from-transparent via-amber/40 to-amber/25 lg:w-6 lg:flex-none lg:bg-amber/25" />
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-amber/25 bg-amber/[0.08] text-amber">
            <ArrowDown size={14} className="lg:hidden" />
            <ArrowRight size={14} className="hidden lg:block" />
          </span>
          <span className="h-px flex-1 bg-gradient-to-r from-amber/25 via-amber/40 to-transparent lg:w-6 lg:flex-none lg:bg-amber/25" />
        </span>

        <span className="flex min-w-0 flex-1 flex-col rounded-2xl border border-white/[0.065] bg-black/20 px-4 py-3.5 sm:px-5">
          <span className="flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.15em] text-mist/60">
            <span className="h-1.5 w-1.5 rounded-full bg-amber" />
            Host terakhir · usable
          </span>
          <span className="mt-2 block font-mono text-[clamp(1.5rem,3.1vw,2.25rem)] font-semibold leading-none tracking-[-0.045em] text-ink">
            <AnimatedText text={data.lastUsable} />
          </span>
        </span>
      </span>

      <span className="mt-3.5 flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-mist/65">
        <span>
          <span className="font-mono font-medium text-amber">
            {formatNumber(data.usableHosts)}
          </span>{' '}
          alamat siap dipakai perangkat
        </span>
        <span className="rounded-full border border-white/[0.07] bg-white/[0.025] px-2.5 py-1 text-[10.5px] text-mist/65">
          {rangeNote}
        </span>
      </span>
    </span>
  )
}

function TotalHostsBody({ data }) {
  return (
    <span className="flex flex-1 flex-col">
      <span className="block text-[10.5px] font-medium uppercase tracking-[0.16em] text-mist/60">
        Semua alamat di blok /{data.prefix}
      </span>
      <span className="tabular mt-2.5 block font-mono text-[clamp(1.8rem,4.2vw,2.8rem)] font-semibold leading-none tracking-[-0.05em] text-ink">
        <AnimatedText text={formatNumber(data.totalHosts)} />
      </span>
      <span className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-[11.5px] text-mist/65">
        <span className="inline-flex items-center rounded-full border border-teal/20 bg-teal/[0.07] px-2.5 py-1 font-mono text-[11px] text-teal">
          2<sup className="text-[0.72em]">{data.hostBits}</sup>
          <span className="ml-1 font-sans">kemungkinan</span>
        </span>
        <span>dari {data.hostBits} bit host</span>
      </span>
    </span>
  )
}

function UsableHostsBody({ data }) {
  const subtitle =
    data.hostRangeKind === 'standard'
      ? 'Setelah dikurangi network & broadcast'
      : data.hostRangeKind === 'rfc3021'
        ? 'Kedua alamat bisa dipakai (RFC 3021)'
        : 'Satu alamat untuk satu host'

  const badge =
    data.hostRangeKind === 'standard'
      ? `2^${data.hostBits} − 2`
      : data.hostRangeKind === 'rfc3021'
        ? 'tanpa pengurangan'
        : 'host route'

  return (
    <span className="flex flex-1 flex-col">
      <span className="block text-[10.5px] font-medium uppercase tracking-[0.16em] text-mist/60">
        {subtitle}
      </span>
      <span className="tabular mt-2.5 block font-mono text-[clamp(1.8rem,4.2vw,2.8rem)] font-semibold leading-none tracking-[-0.05em] text-ink">
        <AnimatedText text={formatNumber(data.usableHosts)} />
      </span>
      <span className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-[11.5px] text-mist/65">
        <span className="inline-flex items-center rounded-full border border-mint/20 bg-mint/[0.07] px-2.5 py-1 font-mono text-[11px] text-mint">
          {badge}
        </span>
        <span>siap untuk perangkat</span>
      </span>
    </span>
  )
}

function BinaryIpBody({ data }) {
  return (
    <span className="flex flex-1 flex-col">
      <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px] font-medium text-mist/60">
        <span className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-mint" />
          jaringan · {data.networkBits} bit
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-amber" />
          host · {data.hostBits} bit
        </span>
      </span>

      <span className="mt-3.5 grid grid-cols-2 gap-2.5 xl:grid-cols-4">
        {data.octets.map((octet, index) => (
          <span
            key={index}
            className="flex flex-col rounded-xl border border-white/[0.06] bg-black/20 px-2 py-2.5"
          >
            <OctetBits
              bits={byteToBits(octet)}
              offset={index * 8}
              splitAt={data.prefix}
              variant="ip"
              size="md"
            />
            <span className="mt-2 flex items-center justify-between px-0.5 font-mono text-[10px] text-mist/50">
              <span>oktet {index + 1}</span>
              <span className="text-[11px] font-medium text-ink/80">{octet}</span>
            </span>
          </span>
        ))}
      </span>
    </span>
  )
}

function BinaryMaskBody({ data }) {
  const maskOctets = intToOctets(data.maskInt)

  return (
    <span className="flex flex-1 flex-col">
      <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px] font-medium text-mist/60">
        <span className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-mint" />1 = bit jaringan
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-white/20" />0 = bit host
        </span>
      </span>

      <span className="mt-3.5 grid grid-cols-2 gap-2.5 xl:grid-cols-4">
        {maskOctets.map((octet, index) => (
          <span
            key={index}
            className="flex flex-col rounded-xl border border-white/[0.06] bg-black/20 px-2 py-2.5"
          >
            <OctetBits
              bits={byteToBits(octet)}
              offset={index * 8}
              splitAt={data.prefix}
              variant="mask"
              size="md"
            />
            <span className="mt-2 flex items-center justify-between px-0.5 font-mono text-[10px] text-mist/50">
              <span>oktet {index + 1}</span>
              <span className="text-[11px] font-medium text-ink/80">{octet}</span>
            </span>
          </span>
        ))}
      </span>
    </span>
  )
}

const BODIES = {
  network: NetworkBody,
  ipClass: IpClassBody,
  broadcast: BroadcastBody,
  ipType: IpTypeBody,
  subnetMask: SubnetMaskBody,
  wildcard: WildcardBody,
  hostRange: HostRangeBody,
  totalHosts: TotalHostsBody,
  usableHosts: UsableHostsBody,
  binaryIp: BinaryIpBody,
  binaryMask: BinaryMaskBody,
}

/**
 * Satu kartu hasil yang seluruh permukaannya bisa diklik untuk membuka
 * panel penjelasan. Karena memakai <motion.button>, akses keyboard
 * (Enter/Spasi) dan fokus otomatis berjalan tanpa kode tambahan.
 */
export default function ResultCard({ id, data, index, onOpen }) {
  const meta = RESULT_META[id]
  const accent = ACCENTS[meta.accent]
  const Icon = ICONS[meta.icon]
  const Body = BODIES[id]
  const shouldReduceMotion = useReducedMotion()

  const cardStyle = {
    '--accent': accent.base,
    '--accent-soft': accent.soft,
    '--accent-line': accent.line,
  }

  return (
    <motion.button
      type="button"
      onClick={onOpen}
      onPointerMove={handlePointerMove}
      aria-label={`${meta.title}: ${describeResultValue(id, data)}. Klik untuk membuka penjelasan dan cara menghitungnya.`}
      initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      whileHover={shouldReduceMotion ? undefined : { y: -4 }}
      whileTap={shouldReduceMotion ? undefined : { scale: 0.992 }}
      transition={{
        duration: 0.55,
        delay: Math.min(index, 6) * 0.04,
        ease: [0.22, 1, 0.36, 1],
      }}
      style={cardStyle}
      className={cn(
        'glass spotlight-card group relative flex h-full w-full flex-col rounded-[24px] p-5 text-left transition-[border-color,box-shadow] duration-500 hover:border-[color:var(--accent-line)] hover:shadow-[0_34px_80px_-38px_rgba(0,0,0,0.9)] sm:p-6',
        SPAN[id],
      )}
    >
      {/* Baris judul kartu */}
      <span className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[10px] border border-[color:var(--accent-line)] bg-[color:var(--accent-soft)] text-[color:var(--accent)] transition-transform duration-500 group-hover:scale-105">
            <Icon size={15} strokeWidth={1.8} />
          </span>
          <span className="text-[12.5px] font-semibold tracking-[-0.005em] text-ink/85 sm:text-[13px]">
            {meta.cardTitle}
          </span>
        </span>

        <span className="flex shrink-0 items-center gap-1 text-[11px] font-medium text-mist/45 transition-colors duration-300 group-hover:text-[color:var(--accent)]">
          <span className="hidden sm:inline">Cara hitung</span>
          <ArrowUpRight
            size={14}
            className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          />
        </span>
      </span>

      <span className="mt-5 flex flex-1 flex-col">
        <Body data={data} />
      </span>
    </motion.button>
  )
}
