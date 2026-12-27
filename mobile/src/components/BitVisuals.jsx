import { StyleSheet, View } from 'react-native'
import { Mono, Sans } from './AppText.jsx'
import { intToBinary } from '../lib/subnet.js'
import { ALPHA, COLORS } from '../theme.js'

/**
 * Warna satu bit sesuai perannya. Semua warna ditulis sebagai style objek
 * agar mudah dipakai di OctetBits maupun BitOperation.
 */
export function getBitTone(kind, bit, globalIndex, splitAt) {
  const inNetwork = globalIndex < splitAt
  const isOne = bit === '1'

  if (kind === 'ip') {
    if (inNetwork) {
      return isOne
        ? { backgroundColor: 'rgba(168,230,201,0.17)', color: COLORS.mint }
        : { backgroundColor: 'rgba(168,230,201,0.055)', color: 'rgba(168,230,201,0.58)' }
    }
    return isOne
      ? { backgroundColor: 'rgba(246,194,139,0.17)', color: COLORS.amber }
      : { backgroundColor: 'rgba(246,194,139,0.06)', color: 'rgba(246,194,139,0.55)' }
  }

  if (kind === 'mask') {
    return isOne
      ? { backgroundColor: 'rgba(168,230,201,0.17)', color: COLORS.mint }
      : { backgroundColor: 'rgba(255,255,255,0.035)', color: 'rgba(255,255,255,0.28)' }
  }

  if (kind === 'wildcard') {
    return isOne
      ? { backgroundColor: 'rgba(246,194,139,0.17)', color: COLORS.amber }
      : { backgroundColor: 'rgba(255,255,255,0.035)', color: 'rgba(255,255,255,0.28)' }
  }

  if (kind === 'network') {
    if (inNetwork) {
      return isOne
        ? { backgroundColor: 'rgba(168,230,201,0.17)', color: COLORS.mint }
        : { backgroundColor: 'rgba(168,230,201,0.055)', color: 'rgba(168,230,201,0.58)' }
    }
    return { backgroundColor: 'rgba(255,255,255,0.035)', color: 'rgba(255,255,255,0.24)' }
  }

  if (kind === 'broadcast') {
    if (inNetwork) {
      return isOne
        ? { backgroundColor: 'rgba(168,230,201,0.14)', color: 'rgba(168,230,201,0.9)' }
        : { backgroundColor: 'rgba(255,255,255,0.035)', color: 'rgba(168,230,201,0.45)' }
    }
    return { backgroundColor: 'rgba(246,194,139,0.17)', color: COLORS.amber }
  }

  return { backgroundColor: 'rgba(255,255,255,0.035)', color: 'rgba(147,162,170,0.6)' }
}

/** Delapan sel bit untuk satu oktet. */
export function OctetBits({
  bits,
  offset = 0,
  splitAt = 0,
  variant = 'ip',
  size = 'sm',
}) {
  return (
    <View style={styles.bitsRow}>
      {bits.split('').map((bit, bitIndex) => {
        const tone = getBitTone(variant, bit, offset + bitIndex, splitAt)
        return (
          <View
            key={bitIndex}
            style={[
              styles.bitCell,
              size === 'md' ? styles.bitCellMd : styles.bitCellSm,
              { backgroundColor: tone.backgroundColor },
            ]}
          >
            <Mono
              weight="semibold"
              style={[
                styles.bitText,
                size === 'md' ? styles.bitTextMd : styles.bitTextSm,
                { color: tone.color },
              ]}
            >
              {bit}
            </Mono>
          </View>
        )
      })}
    </View>
  )
}

/**
 * Batang 32 bit ringkas: 4 kelompok berisi 8 batang. Dipakai di kartu
 * Subnet Mask, Wildcard, dan peta 32 bit pada konsol input.
 */
export function BitStrip({ valueInt, variant = 'mask', height = 22 }) {
  const bits = intToBinary(valueInt)
  const isMask = variant === 'mask'

  return (
    <View style={styles.stripRow} accessibilityLabel="Pola bit 32 bit">
      {[0, 1, 2, 3].map((group) => (
        <View key={group} style={styles.stripGroup}>
          {bits
            .slice(group * 8, group * 8 + 8)
            .split('')
            .map((bit, bitIndex) => {
              const isOne = bit === '1'
              return (
                <View
                  key={bitIndex}
                  style={[
                    styles.stripBar,
                    { height },
                    isOne
                      ? {
                          backgroundColor: isMask
                            ? 'rgba(168,230,201,0.82)'
                            : 'rgba(246,194,139,0.82)',
                        }
                      : styles.stripBarOff,
                  ]}
                />
              )
            })}
        </View>
      ))}
    </View>
  )
}

/**
 * Tabel operasi bit (AND / OR / NOT) untuk panel penjelasan. Tiap baris
 * menampilkan 4 oktet dalam grid 2x2 agar tetap terbaca di layar sempit.
 */
export function BitOperation({ rows, splitAt, caption }) {
  return (
    <View style={styles.opCard}>
      {rows.map((row, rowIndex) => (
        <View key={`${row.label}-${rowIndex}`}>
          {row.join ? (
            <View style={styles.joinRow}>
              <View style={styles.joinLine} />
              <View style={styles.joinBadge}>
                <Mono weight="semibold" style={styles.joinText}>
                  {row.join}
                </Mono>
              </View>
              <View style={styles.joinLine} />
            </View>
          ) : null}

          <Mono weight="medium" style={styles.opLabel}>
            {row.label}
          </Mono>

          <View style={styles.octetGrid}>
            {[0, 1, 2, 3].map((octetIndex) => (
              <View key={octetIndex} style={styles.opOctet}>
                {row.bits
                  .slice(octetIndex * 8, octetIndex * 8 + 8)
                  .split('')
                  .map((bit, bitIndex) => {
                    const tone = getBitTone(
                      row.kind,
                      bit,
                      octetIndex * 8 + bitIndex,
                      splitAt,
                    )
                    return (
                      <View
                        key={bitIndex}
                        style={[
                          styles.opCell,
                          { backgroundColor: tone.backgroundColor },
                        ]}
                      >
                        <Mono
                          weight="semibold"
                          style={[styles.opBit, { color: tone.color }]}
                        >
                          {bit}
                        </Mono>
                      </View>
                    )
                  })}
              </View>
            ))}
          </View>
        </View>
      ))}

      {caption ? (
        <Sans style={styles.opCaption}>{caption}</Sans>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  bitsRow: {
    flexDirection: 'row',
    gap: 2,
  },
  bitCell: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 4,
  },
  bitCellSm: {
    height: 22,
  },
  bitCellMd: {
    height: 26,
  },
  bitText: {
    fontSize: 9.5,
    lineHeight: 12,
  },
  bitTextMd: {
    fontSize: 10.5,
  },

  stripRow: {
    flexDirection: 'row',
    gap: 8,
  },
  stripGroup: {
    flex: 1,
    flexDirection: 'row',
    gap: 2.5,
  },
  stripBar: {
    flex: 1,
    borderRadius: 2.5,
  },
  stripBarOff: {
    backgroundColor: 'rgba(255,255,255,0.065)',
  },

  opCard: {
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.075)',
    backgroundColor: 'rgba(0,0,0,0.25)',
    borderRadius: 18,
    padding: 12,
  },
  joinRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 9,
  },
  joinLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.07)',
  },
  joinBadge: {
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    backgroundColor: 'rgba(255,255,255,0.045)',
    borderRadius: 7,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  joinText: {
    fontSize: 9,
    lineHeight: 12,
    letterSpacing: 1.2,
    color: COLORS.ink,
  },
  opLabel: {
    fontSize: 9.5,
    lineHeight: 13,
    letterSpacing: 1.1,
    textTransform: 'uppercase',
    color: COLORS.mist,
    marginBottom: 6,
  },
  octetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  opOctet: {
    width: '48.2%',
    flexDirection: 'row',
    gap: 2,
  },
  opCell: {
    flex: 1,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 4,
  },
  opBit: {
    fontSize: 9.5,
    lineHeight: 12,
  },
  opCaption: {
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.065)',
    paddingTop: 10,
    fontSize: 11.5,
    lineHeight: 18,
    color: ALPHA.mist70,
  },
})
