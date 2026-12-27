import { StyleSheet, useWindowDimensions, View } from 'react-native'
import { LockKeyhole } from 'lucide-react-native'
import Brand from './Brand.jsx'
import { Sans } from './AppText.jsx'
import { COLORS } from '../theme.js'

/**
 * Baris identitas di bagian atas layar. Tetap ringkas karena di ponsel ruang
 * vertikal lebih berharga daripada navigasi yang menempel.
 */
export default function Header() {
  const { width } = useWindowDimensions()
  const shortLabel = width < 360

  return (
    <View style={styles.row}>
      <Brand compact={shortLabel} />

      <View style={styles.pill}>
        <LockKeyhole size={11} color={COLORS.mint} strokeWidth={2} />
        <Sans weight="medium" style={styles.pillText}>
          {shortLabel ? 'Lokal' : 'Diproses lokal'}
        </Sans>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    borderColor: 'rgba(168,230,201,0.22)',
    backgroundColor: 'rgba(168,230,201,0.06)',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  pillText: {
    fontSize: 10.5,
    lineHeight: 14,
    letterSpacing: 0.1,
    color: COLORS.mint,
  },
})
