import { StyleSheet, View } from 'react-native'
import { Check, X } from 'lucide-react-native'
import { Mono, Sans } from './AppText.jsx'
import { BitOperation, OctetBits } from './BitVisuals.jsx'
import { ACCENTS } from '../data/resultMeta.js'
import { IP_CLASSES } from '../lib/subnet.js'

/**
 * Visual langkah perhitungan untuk panel penjelasan mobile.
 * Setiap tipe visual (bit-op, octets, formula, checks, class-table) diubah
 * menjadi komponen React Native yang setara dengan versi website.
 */

/** Empat oktet biner beserta peran jaringan / host / campuran. */
function OctetVisual({ visual, accent }) {
  const mode = visual.mode ?? 'ip'

  return (
    <View>
      <View style={styles.octetGrid}>
        {visual.rows.map((row, index) => {
          const isNetwork = row.role === 'jaringan'
          const isHost = row.role === 'host'
          const roleColor = isNetwork
            ? ACCENTS.mint.base
            : isHost
              ? ACCENTS.amber.base
              : ACCENTS.ivory.base
          const roleBg = isNetwork
            ? 'rgba(168,230,201,0.07)'
            : isHost
              ? 'rgba(246,194,139,0.07)'
              : 'rgba(255,255,255,0.05)'
          const roleBorder = isNetwork
            ? 'rgba(168,230,201,0.22)'
            : isHost
              ? 'rgba(246,194,139,0.22)'
              : 'rgba(255,255,255,0.14)'

          return (
            <View key={index} style={styles.octetCard}>
              <OctetBits
                bits={row.bits}
                offset={index * 8}
                splitAt={visual.splitAt}
                variant={mode === 'mask' ? 'mask' : 'ip'}
                size="sm"
              />
              <View style={styles.octetMeta}>
                <Mono style={styles.octetLabel}>oktet {index + 1}</Mono>
                <Mono weight="semibold" style={styles.octetDecimal}>
                  {row.decimal}
                </Mono>
              </View>
              <View style={styles.octetRoleRow}>
                <View
                  style={[
                    styles.rolePill,
                    { borderColor: roleBorder, backgroundColor: roleBg },
                  ]}
                >
                  <Sans weight="medium" style={[styles.roleText, { color: roleColor }]}>
                    {row.role === 'campuran' ? 'jaringan + host' : row.role}
                  </Sans>
                </View>
              </View>
            </View>
          )
        })}
      </View>

      {visual.caption ? (
        <Sans style={styles.caption}>{visual.caption}</Sans>
      ) : null}
    </View>
  )
}

/** Baris rumus: ekspresi di kiri/atas, hasil berwarna di kanan/bawah. */
function FormulaVisual({ visual, accent }) {
  return (
    <View style={styles.formulaCard}>
      {visual.lines.map((line, index) => (
        <View
          key={index}
          style={[styles.formulaRow, index > 0 && styles.formulaRowBorder]}
        >
          <Mono style={styles.formulaExpr}>{line.expression}</Mono>
          <Mono weight="semibold" style={[styles.formulaResult, { color: accent.base }]}>
            {line.result}
          </Mono>
        </View>
      ))}
    </View>
  )
}

/** Daftar pencocokan blok privat (centang / silang). */
function ChecksVisual({ visual, accent }) {
  return (
    <View style={styles.checksCard}>
      {visual.items.map((item, index) => (
        <View
          key={item.label}
          style={[styles.checkRow, index > 0 && styles.checkRowBorder]}
        >
          <View
            style={[
              styles.checkIcon,
              item.match ? styles.checkIconMatch : styles.checkIconMiss,
            ]}
          >
            {item.match ? (
              <Check size={12} color={ACCENTS.mint.base} strokeWidth={2.6} />
            ) : (
              <X size={11} color="rgba(147,162,170,0.55)" strokeWidth={2} />
            )}
          </View>
          <View style={styles.checkBody}>
            <Mono weight="medium" style={styles.checkLabel}>
              {item.label}
            </Mono>
            <Sans style={styles.checkDetail}>{item.detail}</Sans>
          </View>
        </View>
      ))}
      {visual.caption ? (
        <Sans weight="semibold" style={[styles.checksCaption, { color: accent.base }]}>
          {visual.caption}
        </Sans>
      ) : null}
    </View>
  )
}

/** Tabel lima kelas IP klasik dengan baris kelas aktif disorot. */
function ClassTableVisual({ active, accent }) {
  return (
    <View style={styles.classCard}>
      <View style={styles.classHeadRow}>
        <Sans weight="semibold" style={[styles.classHeadCell, styles.classCellLetter]}>
          Kelas
        </Sans>
        <Sans weight="semibold" style={[styles.classHeadCell, styles.classCellRange]}>
          Rentang oktet
        </Sans>
        <Sans weight="semibold" style={[styles.classHeadCell, styles.classCellMask]}>
          Mask bawaan
        </Sans>
      </View>

      {Object.values(IP_CLASSES).map((definition) => {
        const isActive = definition.letter === active

        return (
          <View
            key={definition.letter}
            style={[
              styles.classRow,
              isActive && { backgroundColor: accent.soft },
            ]}
          >
            <View style={[styles.classCellLetter, styles.classLetterWrap]}>
              <View
                style={[
                  styles.classDot,
                  { backgroundColor: isActive ? accent.base : 'transparent' },
                ]}
              />
              <Mono
                weight="semibold"
                style={[
                  styles.classLetterText,
                  { color: isActive ? accent.base : 'rgba(147,162,170,0.6)' },
                ]}
              >
                {definition.letter}
              </Mono>
            </View>
            <Sans
              weight={isActive ? 'medium' : 'regular'}
              style={[
                styles.classRangeText,
                { color: isActive ? 'rgba(243,240,232,0.95)' : 'rgba(147,162,170,0.7)' },
              ]}
            >
              {definition.range}
            </Sans>
            <Mono
              style={[
                styles.classMaskText,
                { color: isActive ? 'rgba(243,240,232,0.85)' : 'rgba(147,162,170,0.6)' },
              ]}
            >
              {definition.defaultMask ?? '—'}
            </Mono>
          </View>
        )
      })}
    </View>
  )
}

/** Memilih komponen visual yang tepat untuk satu langkah. */
export default function StepVisual({ visual, accent }) {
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
      return <OctetVisual visual={visual} accent={accent} />
    case 'formula':
      return <FormulaVisual visual={visual} accent={accent} />
    case 'checks':
      return <ChecksVisual visual={visual} accent={accent} />
    case 'class-table':
      return <ClassTableVisual active={visual.active} accent={accent} />
    default:
      return null
  }
}

const styles = StyleSheet.create({
  /* Octets */
  octetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  octetCard: {
    width: '47.9%',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
    backgroundColor: 'rgba(0,0,0,0.25)',
    borderRadius: 13,
    paddingHorizontal: 9,
    paddingVertical: 11,
  },
  octetMeta: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  octetLabel: {
    fontSize: 9.5,
    lineHeight: 13,
    color: 'rgba(147,162,170,0.55)',
  },
  octetDecimal: {
    fontSize: 12,
    lineHeight: 15,
    color: 'rgba(243,240,232,0.88)',
  },
  octetRoleRow: {
    marginTop: 7,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  rolePill: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2.5,
  },
  roleText: {
    fontSize: 9.5,
    lineHeight: 13,
    textTransform: 'capitalize',
  },
  caption: {
    marginTop: 11,
    fontSize: 11.5,
    lineHeight: 18,
    color: 'rgba(147,162,170,0.72)',
  },

  /* Formula */
  formulaCard: {
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
    backgroundColor: 'rgba(0,0,0,0.25)',
    borderRadius: 16,
  },
  formulaRow: {
    paddingHorizontal: 13,
    paddingVertical: 10,
    gap: 3,
  },
  formulaRowBorder: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.055)',
  },
  formulaExpr: {
    fontSize: 11.5,
    lineHeight: 18,
    color: 'rgba(147,162,170,0.82)',
  },
  formulaResult: {
    fontSize: 12,
    lineHeight: 18,
  },

  /* Checks */
  checksCard: {
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
    backgroundColor: 'rgba(0,0,0,0.25)',
    borderRadius: 16,
    paddingHorizontal: 4,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    paddingHorizontal: 10,
    paddingVertical: 11,
  },
  checkRowBorder: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.055)',
  },
  checkIcon: {
    marginTop: 1,
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  checkIconMatch: {
    borderColor: 'rgba(168,230,201,0.3)',
    backgroundColor: 'rgba(168,230,201,0.1)',
  },
  checkIconMiss: {
    borderColor: 'rgba(255,255,255,0.09)',
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
  checkBody: {
    flex: 1,
    minWidth: 0,
  },
  checkLabel: {
    fontSize: 12,
    lineHeight: 16,
    color: 'rgba(243,240,232,0.88)',
  },
  checkDetail: {
    marginTop: 3,
    fontSize: 12,
    lineHeight: 18.5,
    color: 'rgba(147,162,170,0.78)',
  },
  checksCaption: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.055)',
    paddingHorizontal: 10,
    paddingVertical: 11,
    fontSize: 11.5,
    lineHeight: 17,
  },

  /* Class table */
  classCard: {
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
    backgroundColor: 'rgba(0,0,0,0.25)',
    borderRadius: 16,
  },
  classHeadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.06)',
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  classHeadCell: {
    fontSize: 9,
    lineHeight: 12,
    letterSpacing: 1.1,
    textTransform: 'uppercase',
    color: 'rgba(147,162,170,0.5)',
  },
  classRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  classCellLetter: {
    width: 46,
  },
  classCellRange: {
    flex: 1,
  },
  classCellMask: {
    width: 104,
    textAlign: 'right',
  },
  classLetterWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  classDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  classLetterText: {
    fontSize: 12,
    lineHeight: 15,
  },
  classRangeText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 16,
  },
  classMaskText: {
    width: 92,
    textAlign: 'right',
    fontSize: 10.5,
    lineHeight: 14,
  },
})
