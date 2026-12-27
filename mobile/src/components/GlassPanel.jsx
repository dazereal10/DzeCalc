/**
 * Komponen kaca utama (glassmorphism). BlurView dari expo-blur menjadi
 * lapisan belakang, lalu konten diletakkan di atasnya. Warna latar semi
 * transparan tetap membuat panel terbaca bila blur Android tidak aktif.
 */
import { StyleSheet, View } from 'react-native'
import { BlurView } from 'expo-blur'
import { ALPHA, SHADOW } from '../theme.js'

export default function GlassPanel({
  children,
  style,
  radius = 24,
  intensity = 26,
  shadow = false,
  ...rest
}) {
  return (
    <View
      style={[
        styles.base,
        { borderRadius: radius },
        shadow && SHADOW,
        style,
      ]}
      {...rest}
    >
      <BlurView
        pointerEvents="none"
        intensity={intensity}
        tint="dark"
        blurMethod="dimezisBlurView"
        style={[StyleSheet.absoluteFill, { borderRadius: radius }]}
      />
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  base: {
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: ALPHA.hairline,
    backgroundColor: 'rgba(12,18,23,0.66)',
  },
})
