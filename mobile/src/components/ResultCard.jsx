import { Pressable, StyleSheet, View } from 'react-native'
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated'
import { ArrowUpRight } from 'lucide-react-native'
import GlassPanel from './GlassPanel.jsx'
import { Sans } from './AppText.jsx'
import { CARD_BODIES } from './CardBodies.jsx'
import { RESULT_ICONS } from './icons.js'
import { ACCENTS, RESULT_META } from '../data/resultMeta.js'
import { describeResultValue } from '../lib/describe.js'
import { ALPHA } from '../theme.js'

/**
 * Satu kartu hasil yang seluruh permukaannya bisa ditekan untuk membuka
 * panel penjelasan. Animasi masuk bertahap dengan Reanimated, dan saat
 * ditekan kartu mengecil sedikit sebagai umpan balik sentuhan.
 */
export default function ResultCard({ id, data, index, onOpen }) {
  const meta = RESULT_META[id]
  const accent = ACCENTS[meta.accent]
  const Icon = RESULT_ICONS[meta.icon]
  const Body = CARD_BODIES[id]
  const shouldReduceMotion = useReducedMotion()

  const pressed = useSharedValue(1)
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pressed.value }],
  }))

  const handlePressIn = () => {
    if (!shouldReduceMotion) {
      pressed.set(withSpring(0.985, { damping: 22, stiffness: 320 }))
    }
  }
  const handlePressOut = () => {
    if (!shouldReduceMotion) {
      pressed.set(withSpring(1, { damping: 20, stiffness: 300 }))
    }
  }

  return (
    <Animated.View
      entering={
        shouldReduceMotion
          ? undefined
          : FadeInDown.duration(520)
              .delay(Math.min(index, 6) * 45)
              .springify()
              .damping(18)
      }
    >
      <Animated.View style={animatedStyle}>
        <Pressable
          onPress={() => onOpen(id)}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          accessibilityRole="button"
          accessibilityLabel={`${meta.title}: ${describeResultValue(id, data)}. Tekan untuk membuka penjelasan dan cara menghitungnya.`}
          style={({ pressed: isPressed }) => [
            styles.pressable,
            isPressed && styles.pressablePressed,
          ]}
        >
        <GlassPanel radius={24} intensity={24} style={styles.card}>
          {/* Garis aksen halus di tepi atas kartu */}
          <View
            pointerEvents="none"
            style={[styles.topEdge, { backgroundColor: accent.line }]}
          />

          {/* Baris judul kartu */}
          <View style={styles.headRow}>
            <View style={styles.headLeft}>
              <View
                style={[
                  styles.iconWrap,
                  {
                    borderColor: accent.line,
                    backgroundColor: accent.soft,
                  },
                ]}
              >
                <Icon size={15} color={accent.base} strokeWidth={1.8} />
              </View>
              <Sans weight="semibold" style={styles.title}>
                {meta.cardTitle}
              </Sans>
            </View>

            <View style={styles.cta}>
              <Sans weight="medium" style={styles.ctaText}>
                Cara hitung
              </Sans>
              <ArrowUpRight size={14} color={ALPHA.mist55} strokeWidth={2} />
            </View>
          </View>

          <View style={styles.bodyWrap}>
            <Body data={data} compact />
          </View>
        </GlassPanel>
        </Pressable>
      </Animated.View>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  pressable: {
    borderRadius: 24,
  },
  pressablePressed: {
    opacity: 0.94,
  },
  card: {
    padding: 20,
  },
  topEdge: {
    position: 'absolute',
    top: 0,
    left: 28,
    right: 28,
    height: 1,
    opacity: 0.7,
  },
  headRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  headLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    flexShrink: 1,
  },
  iconWrap: {
    width: 32,
    height: 32,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  title: {
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: -0.1,
    color: ALPHA.ink85,
  },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    flexShrink: 0,
  },
  ctaText: {
    fontSize: 10.5,
    lineHeight: 14,
    color: ALPHA.mist55,
  },
  bodyWrap: {
    marginTop: 18,
  },
})
