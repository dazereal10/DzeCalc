import { StyleSheet, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { COLORS } from '../theme.js'

/**
 * Latar obsidian dengan cahaya mint di kiri atas dan amber di kanan bawah.
 * Semua elemen dekoratif memakai pointerEvents="none" agar tidak menangkap
 * sentuhan.
 */
export default function Background() {
  return (
    <View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, styles.root]}
    >
      <LinearGradient
        colors={[
          'rgba(168,230,201,0.12)',
          'rgba(7,10,13,0)',
        ]}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.85, y: 0.85 }}
        style={styles.topGlow}
      />

      {/* Cincin tipis seperti peta jaringan yang samar */}
      <View style={styles.ringOne} />
      <View style={styles.ringTwo} />
      <View style={styles.ringThree} />

      <LinearGradient
        colors={[
          'rgba(7,10,13,0)',
          'rgba(7,10,13,0.35)',
          COLORS.obsidian,
        ]}
        locations={[0, 0.55, 1]}
        style={StyleSheet.absoluteFill}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    backgroundColor: COLORS.obsidian,
    overflow: 'hidden',
  },
  topGlow: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    height: 460,
  },
  ringOne: {
    position: 'absolute',
    top: -130,
    right: -110,
    width: 330,
    height: 330,
    borderRadius: 165,
    borderWidth: 1,
    borderColor: 'rgba(246,194,139,0.12)',
  },
  ringTwo: {
    position: 'absolute',
    top: -70,
    right: -50,
    width: 210,
    height: 210,
    borderRadius: 105,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: 'rgba(246,194,139,0.10)',
  },
  ringThree: {
    position: 'absolute',
    top: 520,
    left: -150,
    width: 340,
    height: 340,
    borderRadius: 170,
    borderWidth: 1,
    borderColor: 'rgba(168,230,201,0.07)',
  },
})
