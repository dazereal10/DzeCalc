import { motion, useReducedMotion } from 'framer-motion'
import { Braces, Lightbulb, MousePointerClick } from 'lucide-react'

const STEPS = [
  {
    icon: Braces,
    title: 'Ketik satu alamat',
    body: 'Cukup satu baris: IP dengan prefix seperti /24, atau IP dengan subnet mask seperti 255.255.255.0.',
  },
  {
    icon: MousePointerClick,
    title: 'Klik kartu hasil',
    body: 'Setiap kartu adalah pintu masuk penjelasan. Pilih yang paling membuatmu penasaran.',
  },
  {
    icon: Lightbulb,
    title: 'Pahami polanya',
    body: 'Baca konsep singkatnya, lalu ikuti langkah biner yang dihitung dari alamatmu sendiri.',
  },
]

/**
 * Tiga langkah singkat cara memakai Dze Address, disajikan dalam satu pita
 * kaca lebar agar ritme halaman tetap tenang sebelum footer.
 */
export default function HowItWorks() {
  const shouldReduceMotion = useReducedMotion()

  return (
    <section
      id="cara-pakai"
      aria-labelledby="cara-pakai-title"
      className="relative mx-auto w-full max-w-[1200px] px-5 pb-10 sm:px-8 lg:pb-14"
    >
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 26 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="glass relative overflow-hidden rounded-[28px] p-6 sm:p-8 lg:p-10"
      >
        {/* Kabut tipis di sudut kanan atas agar pita tidak terasa datar */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-28 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(246,194,139,0.12),transparent_66%)]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -left-20 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(168,230,201,0.10),transparent_66%)]"
        />

        <div className="relative grid gap-8 lg:grid-cols-[0.82fr_1.55fr] lg:items-center lg:gap-12">
          <div>
            <p className="flex items-center gap-2.5 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-amber/85">
              <span className="h-px w-7 bg-amber/45" />
              Cara pakai
            </p>
            <h2
              id="cara-pakai-title"
              className="mt-3 text-[clamp(1.8rem,3vw,2.45rem)] font-semibold leading-[1.06] tracking-[-0.04em] text-ink"
            >
              Belajar dari angka{' '}
              <span className="text-mint/90">milikmu sendiri.</span>
            </h2>
            <p className="mt-4 max-w-md text-[13.5px] leading-[1.8] text-mist">
              Dze Address bukan sekadar memberi jawaban. Setiap kartu menyimpan
              penjelasan langkah demi langkah yang ikut berubah saat alamatmu
              berubah.
            </p>
          </div>

          <ol className="grid gap-3 sm:grid-cols-3 sm:gap-4">
            {STEPS.map((step, index) => {
              const Icon = step.icon

              return (
                <motion.li
                  key={step.title}
                  initial={
                    shouldReduceMotion ? false : { opacity: 0, y: 18 }
                  }
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{
                    duration: 0.55,
                    delay: shouldReduceMotion ? 0 : 0.1 + index * 0.08,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="group relative flex flex-col rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 transition-all duration-500 hover:-translate-y-1 hover:border-white/[0.15] hover:bg-white/[0.045]"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10.5px] font-medium tracking-[0.2em] text-mint/70">
                      0{index + 1}
                    </span>
                    <span className="h-1 w-1 rounded-full bg-white/15 transition-colors duration-500 group-hover:bg-amber/80" />
                  </div>

                  <span className="mt-5 grid h-10 w-10 place-items-center rounded-xl border border-white/[0.08] bg-black/25 text-ink/80 transition-colors duration-500 group-hover:border-mint/25 group-hover:text-mint">
                    <Icon size={18} strokeWidth={1.7} />
                  </span>

                  <h3 className="mt-4 text-[15px] font-semibold tracking-[-0.015em] text-ink">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-[12.5px] leading-[1.7] text-mist/80">
                    {step.body}
                  </p>
                </motion.li>
              )
            })}
          </ol>
        </div>
      </motion.div>
    </section>
  )
}
