import { useId } from 'react'
import { cn } from '../lib/format.js'

/** Logo Dze Address: tiga node jaringan yang membentuk sudut "V" khas. */
export function DzeMark({ className }) {
  // useId mencegah bentrok id gradien saat logo dipakai lebih dari sekali.
  const uid = useId().replace(/:/g, '')
  const bgId = `dze-bg-${uid}`
  const lineId = `dze-line-${uid}`

  return (
    <svg
      viewBox="0 0 40 40"
      className={cn('shrink-0', className)}
      role="img"
      aria-label="Logo Dze Address"
    >
      <defs>
        <linearGradient id={bgId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#172128" />
          <stop offset="1" stopColor="#090d11" />
        </linearGradient>
        <linearGradient id={lineId} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#a8e6c9" />
          <stop offset="1" stopColor="#f6c28b" />
        </linearGradient>
      </defs>
      <rect x="0.75" y="0.75" width="38.5" height="38.5" rx="12" fill={`url(#${bgId})`} />
      <rect
        x="0.75"
        y="0.75"
        width="38.5"
        height="38.5"
        rx="12"
        fill="none"
        stroke="rgba(255,255,255,0.16)"
        strokeWidth="1"
      />
      <path
        d="M12 12 L26 20 L12 28"
        fill="none"
        stroke={`url(#${lineId})`}
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="2.9" fill="#a8e6c9" />
      <circle cx="12" cy="28" r="2.9" fill="#f6c28b" />
      <circle cx="26" cy="20" r="2.9" fill="#f3f0e8" />
    </svg>
  )
}

/** Wordmark lengkap yang bisa diklik untuk kembali ke bagian atas halaman. */
export default function Brand({ className }) {
  return (
    <a
      href="#top"
      aria-label="Dze Address — kembali ke bagian atas"
      className={cn('group inline-flex items-center gap-3', className)}
    >
      <DzeMark className="h-10 w-10 transition-transform duration-500 ease-out group-hover:-rotate-3 group-hover:scale-[1.04]" />
      <span className="flex flex-col leading-none">
        <span className="text-[15px] font-bold tracking-[-0.025em] text-ink">
          Dze <span className="font-medium text-ink/65">Address</span>
        </span>
        <span className="mt-1.5 font-mono text-[8.5px] font-medium uppercase tracking-[0.24em] text-mint/65">
          IPv4 Learning Lab
        </span>
      </span>
    </a>
  )
}
