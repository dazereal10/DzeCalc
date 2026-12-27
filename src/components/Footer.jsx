import { LockKeyhole, Sparkles } from 'lucide-react'
import Brand from './Brand.jsx'

/** Footer ringkas: identitas, janji privasi, dan versi. */
export default function Footer() {
  return (
    <footer className="relative z-10 mx-auto w-full max-w-[1200px] px-5 pb-10 pt-2 sm:px-8">
      <div className="hairline" />

      <div className="flex flex-col gap-6 pt-8 md:flex-row md:items-start md:justify-between">
        <div>
          <Brand />
          <p className="mt-4 max-w-xs text-[12.5px] leading-relaxed text-mist/65">
            Kalkulator subnetting yang dirancang untuk dipahami, bukan sekadar
            disalin.
          </p>
        </div>

        <p className="flex max-w-sm items-start gap-2.5 text-[12px] leading-relaxed text-mist/60">
          <LockKeyhole size={14} className="mt-0.5 shrink-0 text-mint/65" />
          Semua perhitungan berjalan di browser kamu. Tidak ada alamat IP yang
          dikirim atau disimpan di server.
        </p>

        <div className="flex flex-wrap items-center gap-2 text-[11px] text-mist/50">
          <span className="rounded-full border border-white/[0.07] bg-white/[0.025] px-3 py-1.5 font-mono">
            v1.0 · IPv4
          </span>
          <span>© 2026 Dze Address</span>
        </div>
      </div>

      {/* Kredit pembuat: penanda bahwa proyek ini bagian dari portofolio */}
      <div className="mt-8 flex flex-col gap-3 border-t border-white/[0.06] pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-[12px] leading-relaxed text-mist/65">
          <span
            aria-hidden="true"
            className="grid h-5 w-5 shrink-0 place-items-center rounded-full border border-amber/20 bg-amber/[0.07] text-amber"
          >
            <Sparkles size={11} />
          </span>
          Dibuat oleh{' '}
          <span className="font-medium text-ink/90">Didas Dimas Rossi</span>
          <span className="rounded-full border border-mint/20 bg-mint/[0.07] px-2 py-0.5 text-[10.5px] font-medium text-mint">
            untuk portofolio
          </span>
        </p>

        <p className="text-[11px] text-mist/45">
          Dibangun dengan React, Tailwind CSS, dan Framer Motion.
        </p>
      </div>
    </footer>
  )
}
