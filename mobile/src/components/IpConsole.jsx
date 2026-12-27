import { useState } from 'react'
import {
  Keyboard,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import Animated, { FadeIn, useReducedMotion } from 'react-native-reanimated'
import {
  AlertCircle,
  Check,
  LockKeyhole,
  ScanLine,
  X,
} from 'lucide-react-native'
import GlassPanel from './GlassPanel.jsx'
import { Mono, Sans } from './AppText.jsx'
import { ALPHA, COLORS, FONTS } from '../theme.js'

/** Contoh alamat yang bisa diketuk, dipilih untuk memperlihatkan variasi kasus. */
const EXAMPLES = [
  '192.168.1.10/24',
  '10.0.5.77/20',
  '172.16.8.200/255.255.240.0',
  '203.0.113.42/30',
  '10.10.10.1/31',
]

/** Samakan penulisan spasi agar chip contoh bisa menyorot input yang setara. */
function normalize(value) {
  return value.trim().replace(/\s*\/\s*/g, '/').replace(/\s+/g, ' ')
}

/** Peta 32 bit: batang hijau untuk bit jaringan, amber untuk bit host. */
function PrefixRulerInline({ prefix }) {
  const known = prefix !== null

  return (
    <View style={styles.rulerRow}>
      {[0, 1, 2, 3].map((group) => (
        <View key={group} style={styles.rulerGroup}>
          {Array.from({ length: 8 }, (_, bitIndex) => {
            const globalIndex = group * 8 + bitIndex
            const isNetwork = known && globalIndex < prefix

            return (
              <View
                key={bitIndex}
                style={[
                  styles.rulerBar,
                  !known && styles.rulerBarIdle,
                  known && isNetwork && styles.rulerBarNetwork,
                  known && !isNetwork && styles.rulerBarHost,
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
 * Kartu input utama. Satu kolom: pengguna mengetik alamat IPv4 lengkap
 * (dengan prefix atau subnet mask), lalu semua kartu di bawah ikut berubah.
 */
export default function IpConsole({
  value,
  parsed,
  inputRef,
  onInputChange,
  onExample,
}) {
  const [focused, setFocused] = useState(false)
  const shouldReduceMotion = useReducedMotion()
  const { width } = useWindowDimensions()

  // Di layar sangat sempit (320px) label "IPv4" disembunyikan dan ukuran font
  // input dikecilkan agar alamat lengkap seperti 192.168.1.10/24 tetap terbaca.
  const hideTag = width < 350
  const inputFontSize = width < 350 ? 15.5 : width < 400 ? 16.5 : 19

  const isValid = parsed.ok
  const preview = isValid ? parsed.data : null
  const error = isValid ? null : parsed.error
  const isEmpty = !isValid && error.code === 'EMPTY'
  const prefix = preview?.prefix ?? null
  const normalizedValue = normalize(value)

  const tone = isValid ? 'valid' : isEmpty ? 'empty' : 'invalid'

  const badge = isValid
    ? {
        key: `valid-${preview.prefix}`,
        label: `Valid /${preview.prefix}`,
        dot: COLORS.mint,
        color: COLORS.mint,
        border: 'rgba(168,230,201,0.22)',
        bg: 'rgba(168,230,201,0.07)',
      }
    : isEmpty
      ? {
          key: 'empty',
          label: 'Menunggu input',
          dot: 'rgba(147,162,170,0.6)',
          color: 'rgba(243,240,232,0.72)',
          border: 'rgba(255,255,255,0.1)',
          bg: 'rgba(255,255,255,0.03)',
        }
      : {
          key: 'invalid',
          label: 'Perlu dicek',
          dot: COLORS.coral,
          color: '#ffc7b9',
          border: 'rgba(255,159,138,0.26)',
          bg: 'rgba(255,159,138,0.07)',
        }

  const handleClear = () => {
    onInputChange('')
    inputRef?.current?.focus()
  }

  const handleExample = (example) => {
    Keyboard.dismiss()
    onExample(example)
  }

  const inputBorder =
    tone === 'valid'
      ? 'rgba(168,230,201,0.26)'
      : tone === 'invalid'
        ? 'rgba(255,159,138,0.34)'
        : 'rgba(255,255,255,0.1)'

  const focusedBorder =
    tone === 'valid'
      ? 'rgba(168,230,201,0.62)'
      : tone === 'invalid'
        ? 'rgba(255,159,138,0.65)'
        : 'rgba(255,255,255,0.24)'

  return (
    <GlassPanel radius={26} intensity={30} style={styles.console}>
      {/* Garis cahaya tipis di tepi atas kartu */}
      <LinearGradient
        pointerEvents="none"
        colors={[
          'rgba(168,230,201,0)',
          'rgba(168,230,201,0.65)',
          'rgba(168,230,201,0)',
        ]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.topHairline}
      />

      {/* Judul + lencana status format */}
      <View style={styles.headRow}>
        <View style={styles.headLeft}>
          <View style={styles.headIcon}>
            <ScanLine size={15} color={COLORS.mint} strokeWidth={1.9} />
          </View>
          <Sans weight="semibold" style={styles.eyebrow}>
            ALAMAT IPV4
          </Sans>
        </View>

        <Animated.View
          key={badge.key}
          entering={shouldReduceMotion ? undefined : FadeIn.duration(180)}
          style={[
            styles.badge,
            { borderColor: badge.border, backgroundColor: badge.bg },
          ]}
        >
          <View style={[styles.badgeDot, { backgroundColor: badge.dot }]} />
          <Mono weight="semibold" style={[styles.badgeText, { color: badge.color }]}>
            {badge.label}
          </Mono>
        </Animated.View>
      </View>

      {/* Kolom input */}
      <View
        style={[
          styles.inputWrap,
          { borderColor: focused ? focusedBorder : inputBorder },
          focused && {
            backgroundColor:
              tone === 'invalid'
                ? 'rgba(255,159,138,0.055)'
                : 'rgba(0,0,0,0.34)',
          },
        ]}
      >
        {hideTag ? null : (
          <View style={styles.ipv4Tag}>
            <Mono weight="semibold" style={styles.ipv4TagText}>
              IPv4
            </Mono>
          </View>
        )}

        <TextInput
          ref={inputRef}
          value={value}
          onChangeText={onInputChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onSubmitEditing={() => Keyboard.dismiss()}
          placeholder="192.168.1.10/24"
          placeholderTextColor="rgba(255,255,255,0.2)"
          selectionColor={COLORS.mint}
          cursorColor={COLORS.mint}
          autoCapitalize="none"
          autoCorrect={false}
          spellCheck={false}
          maxLength={64}
          returnKeyType="done"
          keyboardType={
            Platform.OS === 'ios' ? 'numbers-and-punctuation' : 'default'
          }
          accessibilityLabel="Alamat IPv4 dengan prefix atau subnet mask"
          accessibilityHint="Contoh: 192.168.1.10/24"
          style={[styles.input, { fontSize: inputFontSize }]}
        />

        {value.length > 0 ? (
          <Pressable
            onPress={handleClear}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Kosongkan kolom alamat IP"
            style={({ pressed }) => [
              styles.clearButton,
              pressed && styles.clearButtonPressed,
            ]}
          >
            <X size={13} color={COLORS.mist} strokeWidth={2} />
          </Pressable>
        ) : null}
      </View>

      {/* Umpan balik: valid = ringkasan, tidak valid = pesan ramah pemula */}
      <View style={styles.feedbackWrap}>
        {isValid ? (
          <Animated.View
            key={`ok-${preview.prefix}`}
            entering={shouldReduceMotion ? undefined : FadeIn.duration(180)}
            style={styles.feedbackRow}
          >
            <View style={styles.feedbackCheck}>
              <Check size={10} color={COLORS.mint} strokeWidth={3} />
            </View>
            <Sans style={styles.feedbackText}>
              Format dikenali sebagai{' '}
              <Mono weight="semibold" style={styles.feedbackStrong}>
                /{preview.prefix}
              </Mono>{' '}
              — {preview.networkBits} bit jaringan, {preview.hostBits} bit host.
            </Sans>
          </Animated.View>
        ) : (
          <Animated.View
            key={`err-${error.code}-${error.title}`}
            entering={shouldReduceMotion ? undefined : FadeIn.duration(180)}
            style={styles.errorBox}
          >
            <AlertCircle
              size={15}
              color={COLORS.coral}
              strokeWidth={2}
              style={styles.errorIcon}
            />
            <View style={styles.errorTextWrap}>
              <Sans weight="semibold" style={styles.errorTitle}>
                {error.title}
              </Sans>
              <Sans style={styles.errorDetail}>{error.detail}</Sans>
            </View>
          </Animated.View>
        )}
      </View>

      {/* Peta 32 bit */}
      <View style={styles.rulerCard}>
        <View style={styles.rulerHead}>
          <Sans weight="semibold" style={styles.rulerTitle}>
            PETA 32 BIT
          </Sans>
          <Mono weight="semibold" style={styles.rulerPrefix}>
            {preview ? `/${preview.prefix}` : '—'}
          </Mono>
        </View>

        <View style={styles.rulerBody}>
          <PrefixRulerInline prefix={prefix} />
        </View>

        <View style={styles.rulerLegend}>
          <View style={styles.legendItem}>
            <View style={[styles.legendSwatch, styles.legendNetwork]} />
            <Sans style={styles.legendText}>
              Jaringan {preview ? `${preview.networkBits} bit` : '—'}
            </Sans>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendSwatch, styles.legendHost]} />
            <Sans style={styles.legendText}>
              Host {preview ? `${preview.hostBits} bit` : '—'}
            </Sans>
          </View>
        </View>
      </View>

      {/* Chip contoh cepat */}
      <View style={styles.examplesBlock}>
        <Sans weight="semibold" style={styles.examplesLabel}>
          COBA
        </Sans>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.chipsRow}
        >
          {EXAMPLES.map((example) => {
            const isActive = normalizedValue === example
            return (
              <Pressable
                key={example}
                onPress={() => handleExample(example)}
                accessibilityRole="button"
                accessibilityLabel={`Coba contoh ${example}`}
                style={({ pressed }) => [
                  styles.chip,
                  isActive && styles.chipActive,
                  pressed && styles.chipPressed,
                ]}
              >
                <Mono
                  weight="medium"
                  style={[styles.chipText, isActive && styles.chipTextActive]}
                >
                  {example}
                </Mono>
              </Pressable>
            )
          })}
        </ScrollView>
      </View>

      {/* Catatan privasi */}
      <View style={styles.privacyRow}>
        <LockKeyhole size={13} color="rgba(168,230,201,0.75)" strokeWidth={2} />
        <Sans style={styles.privacyText}>
          Dihitung di HP kamu — tanpa dikirim ke server.
        </Sans>
      </View>
    </GlassPanel>
  )
}

const styles = StyleSheet.create({
  console: {
    padding: 18,
  },
  topHairline: {
    position: 'absolute',
    top: 0,
    left: 36,
    right: 36,
    height: 1,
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
  headIcon: {
    width: 30,
    height: 30,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(168,230,201,0.22)',
    backgroundColor: 'rgba(168,230,201,0.07)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyebrow: {
    fontSize: 10.5,
    lineHeight: 14,
    letterSpacing: 1.8,
    color: 'rgba(147,162,170,0.86)',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
    flexShrink: 0,
  },
  badgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  badgeText: {
    fontSize: 10.5,
    lineHeight: 14,
  },

  inputWrap: {
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    borderWidth: 1.5,
    borderRadius: 17,
    backgroundColor: 'rgba(0,0,0,0.25)',
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  ipv4Tag: {
    borderWidth: 1,
    borderColor: 'rgba(168,230,201,0.2)',
    backgroundColor: 'rgba(168,230,201,0.06)',
    borderRadius: 8,
    paddingHorizontal: 7,
    paddingVertical: 5,
  },
  ipv4TagText: {
    fontSize: 8.5,
    lineHeight: 11,
    letterSpacing: 1.2,
    color: 'rgba(168,230,201,0.88)',
  },
  input: {
    flex: 1,
    minWidth: 0,
    height: 42,
    paddingVertical: 0,
    fontFamily: FONTS.monoMedium,
    fontSize: 19,
    letterSpacing: -0.4,
    color: COLORS.ink,
    textAlignVertical: 'center',
    includeFontPadding: false,
    ...(Platform.OS === 'web' ? { outlineStyle: 'none' } : null),
  },
  clearButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.09)',
    backgroundColor: 'rgba(255,255,255,0.04)',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  clearButtonPressed: {
    opacity: 0.65,
  },

  feedbackWrap: {
    marginTop: 11,
    minHeight: 42,
    justifyContent: 'center',
  },
  feedbackRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    paddingHorizontal: 2,
  },
  feedbackCheck: {
    marginTop: 2,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: 'rgba(168,230,201,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  feedbackText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
    color: COLORS.mist,
  },
  feedbackStrong: {
    fontSize: 12,
    lineHeight: 18,
    color: COLORS.mint,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,159,138,0.22)',
    backgroundColor: 'rgba(255,159,138,0.065)',
    borderRadius: 13,
    paddingHorizontal: 11,
    paddingVertical: 10,
  },
  errorIcon: {
    marginTop: 1.5,
  },
  errorTextWrap: {
    flex: 1,
  },
  errorTitle: {
    fontSize: 12.5,
    lineHeight: 17,
    color: '#ffd7cc',
  },
  errorDetail: {
    marginTop: 2,
    fontSize: 11.5,
    lineHeight: 17.5,
    color: ALPHA.ink85,
  },

  rulerCard: {
    marginTop: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: 17,
    paddingHorizontal: 13,
    paddingVertical: 12,
  },
  rulerHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rulerTitle: {
    fontSize: 10,
    lineHeight: 14,
    letterSpacing: 1.5,
    color: COLORS.mist,
  },
  rulerPrefix: {
    fontSize: 11,
    lineHeight: 14,
    color: 'rgba(168,230,201,0.85)',
  },
  rulerBody: {
    marginTop: 11,
  },
  rulerRow: {
    flexDirection: 'row',
    gap: 7,
  },
  rulerGroup: {
    flex: 1,
    flexDirection: 'row',
    gap: 2.5,
  },
  rulerBar: {
    flex: 1,
    height: 18,
    borderRadius: 3,
  },
  rulerBarIdle: {
    backgroundColor: 'rgba(255,255,255,0.07)',
  },
  rulerBarNetwork: {
    backgroundColor: COLORS.mint,
  },
  rulerBarHost: {
    backgroundColor: 'rgba(246,194,139,0.72)',
  },
  rulerLegend: {
    marginTop: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendSwatch: {
    width: 12,
    height: 5,
    borderRadius: 3,
  },
  legendNetwork: {
    backgroundColor: COLORS.mint,
  },
  legendHost: {
    backgroundColor: 'rgba(246,194,139,0.72)',
  },
  legendText: {
    fontSize: 11,
    lineHeight: 15,
    color: 'rgba(168,230,201,0.85)',
  },

  examplesBlock: {
    marginTop: 16,
  },
  examplesLabel: {
    fontSize: 10,
    lineHeight: 13,
    letterSpacing: 1.5,
    color: ALPHA.mist65,
    marginBottom: 8,
  },
  chipsRow: {
    gap: 8,
    paddingRight: 6,
  },
  chip: {
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.09)',
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  chipActive: {
    borderColor: 'rgba(168,230,201,0.38)',
    backgroundColor: 'rgba(168,230,201,0.1)',
  },
  chipPressed: {
    opacity: 0.7,
  },
  chipText: {
    fontSize: 10.5,
    lineHeight: 14,
    color: 'rgba(243,240,232,0.68)',
  },
  chipTextActive: {
    color: COLORS.mint,
  },

  privacyRow: {
    marginTop: 16,
    paddingTop: 13,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.065)',
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  privacyText: {
    flex: 1,
    fontSize: 11.5,
    lineHeight: 17,
    color: ALPHA.mist70,
  },
})
