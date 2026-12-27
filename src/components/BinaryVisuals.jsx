import { intToBinary } from '../lib/subnet.js'
import { cn } from '../lib/format.js'

/**
 * Menentukan warna satu bit berdasarkan perannya.
 * kind:
 *  - ip        : bit jaringan (mint) vs bit host (amber), 0 tetap terlihat samar
 *  - mask      : 1 = jaringan (mint), 0 = redup
 *  - wildcard  : 1 = host bebas (amber), 0 = redup
 *  - network   : bit jaringan mengikuti network address, bit host dipaksa 0 (redup)
 *  - broadcast : bit jaringan mengikuti network, bit host dipaksa 1 (amber)
 */
function getBitTone(kind, bit, globalIndex, splitAt) {
  const inNetwork = globalIndex < splitAt
  const isOne = bit === '1'

  if (kind === 'ip') {
    if (inNetwork) {
      return isOne
        ? 'bg-mint/[0.16] text-mint'
        : 'bg-mint/[0.055] text-mint/55'
    }
    return isOne
      ? 'bg-amber/[0.16] text-amber'
      : 'bg-amber/[0.055] text-amber/55'
  }

  if (kind === 'mask') {
    return isOne
      ? 'bg-mint/[0.16] text-mint'
      : 'bg-white/[0.035] text-white/25'
  }

  if (kind === 'wildcard') {
    return isOne
      ? 'bg-amber/[0.16] text-amber'
      : 'bg-white/[0.035] text-white/25'
  }

  if (kind === 'network') {
    if (inNetwork) {
      return isOne
        ? 'bg-mint/[0.16] text-mint'
        : 'bg-mint/[0.055] text-mint/55'
    }
    return 'bg-white/[0.035] text-white/22'
  }

  if (kind === 'broadcast') {
    if (inNetwork) {
      return isOne
        ? 'bg-mint/[0.13] text-mint/90'
        : 'bg-white/[0.035] text-mint/35'
    }
    return 'bg-amber/[0.16] text-amber'
  }

  return 'bg-white/[0.035] text-mist/55'
}

/**
 * Delapan sel bit (satu oktet). Dipakai di kartu Binary IP / Binary Mask
 * dan di dalam panel penjelasan.
 */
export function OctetBits({
  bits,
  offset = 0,
  splitAt = 0,
  variant = 'ip',
  size = 'sm',
  className,
}) {
  return (
    <span className={cn('flex gap-[2px] sm:gap-[3px]', className)}>
      {bits.split('').map((bit, bitIndex) => {
        const globalIndex = offset + bitIndex
        return (
          <span
            key={bitIndex}
            className={cn(
              'flex min-w-0 flex-1 items-center justify-center rounded-[4px] font-mono font-semibold leading-none transition-colors duration-300',
              size === 'md'
                ? 'h-6 text-[10.5px] sm:h-7 sm:text-[11.5px]'
                : 'h-5 text-[9.5px] sm:text-[10.5px]',
              getBitTone(variant, bit, globalIndex, splitAt),
            )}
          >
            {bit}
          </span>
        )
      })}
    </span>
  )
}

/**
 * Batang 32 bit ringkas untuk kartu Subnet Mask dan Wildcard Mask.
 * Setiap bit menjadi satu batang vertikal; dikelompokkan per 8 bit.
 */
export function BitStrip({ valueInt, variant = 'mask', label, className }) {
  const bits = intToBinary(valueInt)
  const isMask = variant === 'mask'

  return (
    <span
      role="img"
      aria-label={
        label ??
        (isMask
          ? 'Pola bit subnet mask'
          : 'Pola bit wildcard mask')
      }
      className={cn('grid grid-cols-4 gap-1.5 sm:gap-2', className)}
    >
      {[0, 1, 2, 3].map((group) => (
        <span key={group} className="flex gap-[3px]">
          {bits
            .slice(group * 8, group * 8 + 8)
            .split('')
            .map((bit, bitIndex) => {
              const isOne = bit === '1'
              return (
                <span
                  key={bitIndex}
                  className={cn(
                    'h-6 flex-1 rounded-[3px] transition-[background-color,box-shadow] duration-300 ease-out',
                    !isOne && 'bg-white/[0.065]',
                    isOne &&
                      (isMask
                        ? 'bg-mint/80 shadow-[0_0_11px_-3px_rgba(168,230,201,0.6)]'
                        : 'bg-amber/80 shadow-[0_0_11px_-3px_rgba(246,194,139,0.6)]'),
                  )}
                />
              )
            })}
        </span>
      ))}
    </span>
  )
}

/**
 * Tabel operasi bit untuk panel penjelasan. Setiap baris berisi 32 bit
 * (4 oktet) dengan label di kiri dan label operator di antara baris.
 */
export function BitOperation({ rows, splitAt, caption }) {
  return (
    <div className="rounded-2xl border border-white/[0.07] bg-black/25 p-3 sm:p-4">
      {rows.map((row, rowIndex) => (
        <div key={`${row.label}-${rowIndex}`}>
          {row.join && (
            <div className="flex items-center gap-2 py-2">
              <span className="h-px flex-1 bg-white/[0.06]" />
              <span className="rounded-md border border-white/[0.09] bg-white/[0.04] px-2 py-0.5 font-mono text-[9.5px] font-semibold tracking-[0.14em] text-ink/70">
                {row.join}
              </span>
              <span className="h-px flex-1 bg-white/[0.06]" />
            </div>
          )}

          <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-3">
            <span className="w-20 shrink-0 font-mono text-[9.5px] font-medium uppercase tracking-[0.14em] text-mist/65">
              {row.label}
            </span>
            <div className="grid flex-1 grid-cols-2 gap-x-2 gap-y-1.5 sm:grid-cols-4">
              {[0, 1, 2, 3].map((octetIndex) => (
                <span key={octetIndex} className="flex gap-[2px] sm:gap-[3px]">
                  {row.bits
                    .slice(octetIndex * 8, octetIndex * 8 + 8)
                    .split('')
                    .map((bit, bitIndex) => (
                      <span
                        key={bitIndex}
                        className={cn(
                          'flex h-5 min-w-0 flex-1 items-center justify-center rounded-[4px] font-mono text-[9.5px] font-semibold leading-none sm:h-6 sm:text-[10.5px]',
                          getBitTone(
                            row.kind,
                            bit,
                            octetIndex * 8 + bitIndex,
                            splitAt,
                          ),
                        )}
                      >
                        {bit}
                      </span>
                    ))}
                </span>
              ))}
            </div>
          </div>
        </div>
      ))}

      {caption && (
        <p className="mt-3.5 border-t border-white/[0.06] pt-3 text-[11.5px] leading-relaxed text-mist/70">
          {caption}
        </p>
      )}
    </div>
  )
}
