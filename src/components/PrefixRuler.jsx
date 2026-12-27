import { cn } from '../lib/format.js'

/**
 * Peta 32 bit berbentuk 32 balok kecil (4 kelompok × 8 bit).
 * - prefix berupa angka 0–32: bit pertama (jaringan) berwarna mint, sisanya amber.
 * - prefix null: semua balok redup (format input belum valid).
 */
export default function PrefixRuler({ prefix = null, className }) {
  const isKnown = Number.isInteger(prefix)

  return (
    <div
      role="img"
      aria-label={
        isKnown
          ? `Peta 32 bit: ${prefix} bit jaringan dan ${32 - prefix} bit host`
          : 'Peta 32 bit belum tersedia karena format alamat belum valid'
      }
      className={cn('grid grid-cols-4 gap-1.5 sm:gap-2', className)}
    >
      {[0, 1, 2, 3].map((group) => (
        <div key={group} className="flex gap-[3px]">
          {Array.from({ length: 8 }, (_, bitInGroup) => {
            const bitIndex = group * 8 + bitInGroup
            const isNetwork = isKnown && bitIndex < prefix

            return (
              <span
                key={bitIndex}
                className={cn(
                  'h-5 flex-1 rounded-[3px] transition-[background-color,box-shadow,opacity] duration-300 ease-out',
                  !isKnown && 'bg-white/[0.075]',
                  isKnown &&
                    (isNetwork
                      ? 'bg-mint shadow-[0_0_12px_-3px_rgba(168,230,201,0.55)]'
                      : 'bg-amber/65'),
                )}
              />
            )
          })}
        </div>
      ))}
    </div>
  )
}
