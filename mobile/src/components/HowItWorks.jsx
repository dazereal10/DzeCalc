import { StyleSheet, View } from 'react-native'
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated'
import { Braces, Lightbulb, MousePointerClick } from 'lucide-react-native'
import GlassPanel from './GlassPanel.jsx'
import { Mono, Sans } from './AppText.jsx'
import { ALPHA, COLORS } from '../theme.js'

const STEPS = [
  {
    icon: Braces,
    title: 'Ketik satu alamat',
    body: 'Cukup satu baris: IP dengan prefix seperti /24, atau IP dengan subnet mask seperti 255.255.255.0.',
  },
  {
    icon: MousePointerClick,
    title: 'Ketuk kartu hasil',
    body: 'Setiap kartu adalah pintu masuk penjelasan. Pilih yang paling membuatmu penasaran.',
  },
  {
    icon: Lightbulb,
    title: 'Pahami polanya',
    body: 'Baca konsep singkatnya, lalu ikuti langkah biner yang dihitung dari alamatmu sendiri.',
  },
]

/**
 * Tiga langkah singkat cara memakai Dze Address dalam satu panel kaca.
 * Disusun vertikal agar nyaman dibaca sambil menggulir dengan satu ibu jari.
 */
export default function HowItWorks() {
  const shouldReduceMotion = useReducedMotion()

  return (
    <Animated.View
      entering={
        shouldReduceMotion
          ? undefined
          : FadeInDown.duration(560).springify().damping(18)
      }
    >
      <GlassPanel radius={26} intensity={24} style={styles.panel}>
        {/* Cahaya tipis di sudut agar panel tidak terasa datar */}
        <View pointerEvents="none" style={styles.glowAmber} />
        <View pointerEvents="none" style={styles.glowMint} />

        <Sans weight="semibold" style={styles.eyebrow}>
          CARA PAKAI
        </Sans>
        <Sans weight="semibold" style={styles.title}>
          Belajar dari angka{' '}
          <Sans weight="semibold" color={COLORS.mint} style={styles.title}>
            milikmu sendiri.
          </Sans>
        </Sans>
        <Sans style={styles.lead}>
          Dze Address bukan sekadar memberi jawaban. Setiap kartu menyimpan
          penjelasan langkah demi langkah yang ikut berubah saat alamatmu
          berubah.
        </Sans>

        <View style={styles.steps}>
          {STEPS.map((step, index) => {
            const Icon = step.icon
            const isLast = index === STEPS.length - 1

            return (
              <View
                key={step.title}
                style={[styles.stepRow, !isLast && styles.stepRowBorder]}
              >
                <View style={styles.stepNumberWrap}>
                  <View style={styles.stepNumber}>
                    <Mono weight="semibold" style={styles.stepNumberText}>
                      0{index + 1}
                    </Mono>
                  </View>
                  {!isLast ? <View style={styles.stepRail} /> : null}
                </View>

                <View style={styles.stepBody}>
                  <View style={styles.stepHead}>
                    <View style={styles.stepIcon}>
                      <Icon size={17} color={COLORS.mint} strokeWidth={1.8} />
                    </View>
                    <Sans weight="semibold" style={styles.stepTitle}>
                      {step.title}
                    </Sans>
                  </View>
                  <Sans style={styles.stepText}>{step.body}</Sans>
                </View>
              </View>
            )
          })}
        </View>
      </GlassPanel>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  panel: {
    padding: 20,
  },
  glowAmber: {
    position: 'absolute',
    top: -70,
    right: -70,
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: 'rgba(246,194,139,0.055)',
  },
  glowMint: {
    position: 'absolute',
    bottom: -90,
    left: -70,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(168,230,201,0.045)',
  },
  eyebrow: {
    fontSize: 10,
    lineHeight: 14,
    letterSpacing: 1.8,
    color: 'rgba(246,194,139,0.88)',
  },
  title: {
    marginTop: 10,
    fontSize: 25,
    lineHeight: 30,
    letterSpacing: -0.8,
    color: COLORS.ink,
  },
  lead: {
    marginTop: 12,
    fontSize: 13,
    lineHeight: 21,
    color: COLORS.mist,
  },
  steps: {
    marginTop: 22,
  },
  stepRow: {
    flexDirection: 'row',
    gap: 12,
    paddingBottom: 18,
  },
  stepRowBorder: {
    marginBottom: 18,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.06)',
    paddingBottom: 18,
  },
  stepNumberWrap: {
    alignItems: 'center',
    width: 30,
  },
  stepNumber: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: 'rgba(168,230,201,0.24)',
    backgroundColor: 'rgba(168,230,201,0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumberText: {
    fontSize: 10,
    lineHeight: 13,
    color: COLORS.mint,
  },
  stepRail: {
    width: 1,
    flex: 1,
    marginTop: 7,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  stepBody: {
    flex: 1,
    minWidth: 0,
  },
  stepHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  stepIcon: {
    width: 30,
    height: 30,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.085)',
    backgroundColor: 'rgba(0,0,0,0.24)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepTitle: {
    flex: 1,
    fontSize: 14.5,
    lineHeight: 19,
    letterSpacing: -0.2,
    color: COLORS.ink,
  },
  stepText: {
    marginTop: 8,
    fontSize: 12.5,
    lineHeight: 20,
    color: ALPHA.mist70,
  },
})
