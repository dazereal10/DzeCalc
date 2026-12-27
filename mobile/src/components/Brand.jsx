import { useId } from 'react'
import { StyleSheet, View } from 'react-native'
import Svg, {
  Circle,
  Defs,
  LinearGradient as SvgLinearGradient,
  Path,
  Rect,
  Stop,
} from 'react-native-svg'
import { Sans } from './AppText.jsx'
import { ALPHA, COLORS } from '../theme.js'

/**
 * Logo Dze Address: tiga node jaringan membentuk huruf "V" dengan garis
 * gradasi mint ke amber. Digambar ulang memakai react-native-svg agar tajam
 * di semua kepadatan layar.
 */
export function DzeMark({ size = 34 }) {
  // useId mencegah id gradien bertabrakan bila logo muncul lebih dari sekali.
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const bgId = `dzeBg${uid}`
  const lineId = `dzeLine${uid}`

  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <Defs>
        <SvgLinearGradient id={bgId} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#172128" />
          <Stop offset="1" stopColor="#090d11" />
        </SvgLinearGradient>
        <SvgLinearGradient id={lineId} x1="0" y1="1" x2="1" y2="0">
          <Stop offset="0" stopColor={COLORS.mint} />
          <Stop offset="1" stopColor={COLORS.amber} />
        </SvgLinearGradient>
      </Defs>

      <Rect
        x="0.75"
        y="0.75"
        width="38.5"
        height="38.5"
        rx="12"
        fill={`url(#${bgId})`}
      />
      <Rect
        x="0.75"
        y="0.75"
        width="38.5"
        height="38.5"
        rx="12"
        fill="none"
        stroke="rgba(255,255,255,0.16)"
        strokeWidth="1"
      />
      <Path
        d="M12 12 L26 20 L12 28"
        fill="none"
        stroke={`url(#${lineId})`}
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle cx="12" cy="12" r="2.9" fill={COLORS.mint} />
      <Circle cx="12" cy="28" r="2.9" fill={COLORS.amber} />
      <Circle cx="26" cy="20" r="2.9" fill={COLORS.ink} />
    </Svg>
  )
}

/** Wordmark lengkap: logo + nama aplikasi + subjudul kecil. */
export default function Brand({ compact = false }) {
  return (
    <View style={styles.row} accessibilityLabel="Dze Address">
      <DzeMark size={compact ? 32 : 36} />
      <View>
        <Sans weight="semibold" style={styles.name}>
          Dze Address
        </Sans>
        <Sans style={styles.tagline}>IPV4 LEARNING LAB</Sans>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  name: {
    fontSize: 16.5,
    lineHeight: 20,
    letterSpacing: -0.3,
    color: COLORS.ink,
  },
  tagline: {
    marginTop: 1.5,
    fontSize: 8.5,
    lineHeight: 11,
    letterSpacing: 1.3,
    color: ALPHA.mist65,
  },
})
