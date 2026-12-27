import { StyleSheet, useWindowDimensions, View } from 'react-native'
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated'
import { Check } from 'lucide-react-native'
import IpConsole from './IpConsole.jsx'
import { Sans } from './AppText.jsx'
import { ALPHA, COLORS } from '../theme.js'

const HIGHLIGHTS = [
  '11 keluaran instan',
  'Penjelasan dari IP kamu',
  'Tanpa server',
]

/**
 * Bagian pembuka di ponsel: judul besar, ringkasan nilai jual, lalu kartu
 * input. Semua elemen muncul bertahap dengan Reanimated saat aplikasi dibuka.
 */
export default function Hero({
  value,
  parsed,
  inputRef,
  onInputChange,
  onExample,
}) {
  const { width } = useWindowDimensions()
  const shouldReduceMotion = useReducedMotion()

  const titleSize = width < 350 ? 29 : width < 430 ? 33.5 : width < 640 ? 38 : 42

  const enter = (delay) =>
    shouldReduceMotion
      ? undefined
      : FadeInDown.duration(560).delay(delay).springify().damping(18)

  return (
    <View>
      <Animated.View entering={enter(0)} style={styles.eyebrowPill}>
        <View style={styles.eyebrowDotWrap}>
          <View style={styles.eyebrowDotRing} />
          <View style={styles.eyebrowDot} />
        </View>
        <Sans weight="semibold" style={styles.eyebrowText}>
          KALKULATOR SUBNET IPV4 · INTERAKTIF
        </Sans>
      </Animated.View>

      <Animated.View entering={enter(70)}>
        <Sans
          weight="bold"
          style={[
            styles.title,
            { fontSize: titleSize, lineHeight: titleSize * 1.06 },
          ]}
        >
          Satu alamat IP.
        </Sans>
        <Sans
          weight="bold"
          color={COLORS.mint}
          style={[
            styles.title,
            styles.titleAccent,
            { fontSize: titleSize, lineHeight: titleSize * 1.06 },
          ]}
        >
          Semua jawabannya.
        </Sans>
      </Animated.View>

      <Animated.View entering={enter(140)}>
        <Sans style={styles.lead}>
          Masukkan satu alamat IPv4, dan biarkan{' '}
          <Sans weight="semibold" style={styles.leadStrong}>
            Dze Address
          </Sans>{' '}
          membedah jaringannya dalam sekejap. Network, broadcast, host, sampai
          biner — lengkap dengan penjelasan yang bisa kamu ketuk satu per satu.
        </Sans>
      </Animated.View>

      <Animated.View entering={enter(200)} style={styles.highlights}>
        {HIGHLIGHTS.map((highlight) => (
          <View key={highlight} style={styles.highlightItem}>
            <View style={styles.highlightCheck}>
              <Check size={9} color={COLORS.mint} strokeWidth={3} />
            </View>
            <Sans style={styles.highlightText}>{highlight}</Sans>
          </View>
        ))}
      </Animated.View>

      <Animated.View entering={enter(260)} style={styles.consoleWrap}>
        <IpConsole
          value={value}
          parsed={parsed}
          inputRef={inputRef}
          onInputChange={onInputChange}
          onExample={onExample}
        />
      </Animated.View>
    </View>
  )
}

const styles = StyleSheet.create({
  eyebrowPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.085)',
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  eyebrowDotWrap: {
    width: 8,
    height: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyebrowDotRing: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(168,230,201,0.35)',
  },
  eyebrowDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: COLORS.mint,
  },
  eyebrowText: {
    fontSize: 9,
    lineHeight: 12,
    letterSpacing: 1.5,
    color: ALPHA.ink85,
  },

  title: {
    letterSpacing: -1.6,
  },
  titleAccent: {
    marginTop: -1,
  },
  lead: {
    marginTop: 16,
    maxWidth: 440,
    fontSize: 14,
    lineHeight: 22.5,
    color: COLORS.mist,
  },
  leadStrong: {
    fontSize: 14,
    lineHeight: 22.5,
    color: ALPHA.ink90,
  },

  highlights: {
    marginTop: 18,
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: 14,
    rowGap: 8,
  },
  highlightItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  highlightCheck: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(168,230,201,0.26)',
    backgroundColor: 'rgba(168,230,201,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  highlightText: {
    fontSize: 11.5,
    lineHeight: 16,
    color: 'rgba(147,162,170,0.9)',
  },

  consoleWrap: {
    marginTop: 22,
  },
})
