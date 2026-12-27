import { useEffect } from 'react'
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native'
import Animated, {
  Easing,
  FadeInDown,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import {
  BookOpen,
  Lightbulb,
  LockKeyhole,
  Sparkles,
  X,
} from 'lucide-react-native'
import GlassPanel from './GlassPanel.jsx'
import StepVisual from './StepVisual.jsx'
import { Mono, Sans } from './AppText.jsx'
import { RESULT_ICONS } from './icons.js'
import { ACCENTS, RESULT_META } from '../data/resultMeta.js'
import { describeResultValue } from '../lib/describe.js'
import { buildExplanation } from '../lib/explanations.js'
import { ALPHA, COLORS, SHADOW } from '../theme.js'

/**
 * Panel penjelasan interaktif yang meluncur dari bawah layar (bottom sheet).
 * Modal bawaan React Native dipakai agar menutup tombol Back Android dan
 * menjaga fokus tetap di dalam panel. Animasi buka/tutup memakai Reanimated.
 */
export default function ExplanationDrawer({ resultKey, open, data, onClose }) {
  const { height: windowHeight } = useWindowDimensions()
  const shouldReduceMotion = useReducedMotion()

  // Panel tetap ter-mount sebentar saat menutup agar animasi keluar selesai.
  // Penghapusan resultKey (unmount) diatur oleh HomeScreen setelah animasi.
  const progress = useSharedValue(0)

  useEffect(() => {
    progress.set(
      withTiming(open ? 1 : 0, {
        duration: shouldReduceMotion ? 0 : open ? 300 : 220,
        easing: open ? Easing.out(Easing.cubic) : Easing.in(Easing.cubic),
      }),
    )
  }, [open, progress, shouldReduceMotion])

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
  }))

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: interpolate(
          progress.value,
          [0, 1],
          [Math.min(windowHeight * 0.9, 760), 0],
        ),
      },
    ],
  }))

  if (!resultKey) return null

  const meta = RESULT_META[resultKey]
  const accent = ACCENTS[meta.accent]
  const Icon = RESULT_ICONS[meta.icon]
  const explanation = buildExplanation(resultKey, data)
  const recap = describeResultValue(resultKey, data)

  return (
    <Modal
      visible
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.root}>
        {/* Lapisan gelap di belakang panel; tekan untuk menutup */}
        <Animated.View style={[StyleSheet.absoluteFill, overlayStyle]}>
          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel="Tutup panel penjelasan"
            style={styles.overlay}
          />
        </Animated.View>

        {/* Lembar kaca utama yang meluncur dari bawah */}
        <Animated.View
          style={[styles.sheetWrap, sheetStyle]}
          accessibilityViewIsModal
        >
          <GlassPanel
            radius={30}
            intensity={42}
            style={styles.sheet}
          >
            {/* Garis aksen tipis di tepi atas */}
            <View
              pointerEvents="none"
              style={[styles.topAccent, { backgroundColor: accent.base }]}
            />

            {/* Pegangan kecil di puncak lembar */}
            <View style={styles.grabberWrap} pointerEvents="none">
              <View style={styles.grabber} />
            </View>

            {/* Kepala panel */}
            <View style={styles.header}>
              <View style={styles.headerRow}>
                <View style={styles.headerLeft}>
                  <View
                    style={[
                      styles.headerIcon,
                      {
                        borderColor: accent.line,
                        backgroundColor: accent.soft,
                      },
                    ]}
                  >
                    <Icon size={19} color={accent.base} strokeWidth={1.8} />
                  </View>
                  <View style={styles.headerText}>
                    <Mono
                      weight="medium"
                      style={[styles.kicker, { color: accent.base }]}
                    >
                      CLICK TO LEARN · {meta.kicker.toUpperCase()}
                    </Mono>
                    <Sans weight="semibold" style={styles.title}>
                      {meta.title}
                    </Sans>
                  </View>
                </View>

                <Pressable
                  onPress={onClose}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel="Tutup panel penjelasan"
                  style={({ pressed }) => [
                    styles.closeButton,
                    pressed && styles.closeButtonPressed,
                  ]}
                >
                  <X size={17} color={ALPHA.ink85} strokeWidth={2} />
                </Pressable>
              </View>

              {/* Ringkasan alamat & hasil yang sedang dipelajari */}
              <View style={styles.recapCard}>
                <View style={styles.recapCol}>
                  <Sans weight="semibold" style={styles.recapLabel}>
                    ALAMAT YANG DIPELAJARI
                  </Sans>
                  <Mono style={styles.recapCidr}>{data.cidr}</Mono>
                </View>
                <View style={[styles.recapCol, styles.recapColRight]}>
                  <Sans weight="semibold" style={styles.recapLabel}>
                    HASIL
                  </Sans>
                  <Mono
                    weight="medium"
                    style={[styles.recapValue, { color: accent.base }]}
                  >
                    {recap}
                  </Mono>
                </View>
              </View>
            </View>

            <View style={styles.divider} />

            {/* Isi penjelasan yang bisa digulir */}
            <ScrollView
              style={styles.scroll}
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
              nestedScrollEnabled
            >
              <Animated.View
                key={resultKey}
                entering={
                  shouldReduceMotion ? undefined : FadeInDown.duration(420)
                }
              >
                {/* Bagian 1: konsep dasar */}
                <View style={styles.sectionHead}>
                  <View
                    style={[
                      styles.sectionIcon,
                      {
                        borderColor: accent.line,
                        backgroundColor: accent.soft,
                      },
                    ]}
                  >
                    <Lightbulb size={14} color={accent.base} strokeWidth={2} />
                  </View>
                  <Sans weight="semibold" style={styles.sectionTitle}>
                    KENAPA HASILNYA SEPERTI ITU?
                  </Sans>
                </View>

                <View style={styles.conceptList}>
                  {explanation.concept.map((paragraph, index) => (
                    <Sans
                      key={index}
                      style={[
                        styles.conceptText,
                        index === 0 && styles.conceptTextLead,
                      ]}
                    >
                      {paragraph}
                    </Sans>
                  ))}
                </View>

                {explanation.analogy ? (
                  <View
                    style={[
                      styles.analogyBox,
                      {
                        borderColor: accent.line,
                        backgroundColor: accent.soft,
                      },
                    ]}
                  >
                    <View style={styles.analogyLabelRow}>
                      <View
                        style={[
                          styles.analogyDot,
                          { backgroundColor: accent.base },
                        ]}
                      />
                      <Sans
                        weight="semibold"
                        style={[styles.analogyLabel, { color: accent.base }]}
                      >
                        {explanation.analogy.label}
                      </Sans>
                    </View>
                    <Sans style={styles.analogyText}>
                      {explanation.analogy.text}
                    </Sans>
                  </View>
                ) : null}

                {/* Bagian 2: langkah perhitungan dinamis */}
                <View style={[styles.sectionHead, styles.sectionSpaced]}>
                  <View style={styles.sectionIconNeutral}>
                    <BookOpen size={14} color={ALPHA.ink85} strokeWidth={2} />
                  </View>
                  <Sans
                    weight="semibold"
                    style={[styles.sectionTitle, styles.sectionTitleFlex]}
                  >
                    LANGKAH HITUNG DENGAN IP KAMU
                  </Sans>
                  <View style={styles.prefixPill}>
                    <Mono style={styles.prefixPillText}>/{data.prefix}</Mono>
                  </View>
                </View>

                <Sans style={styles.stepsLead}>
                  Semua angka di bawah dihitung dari{' '}
                  <Mono weight="medium" style={styles.stepsLeadIp}>
                    {data.cidr}
                  </Mono>
                  .
                </Sans>

                <View style={styles.stepsList}>
                  {explanation.steps.map((step, index) => {
                    const isLast = index === explanation.steps.length - 1

                    return (
                      <View key={index} style={styles.stepRow}>
                        {/* Nomor langkah + rel penghubung */}
                        <View style={styles.stepRailCol}>
                          <View
                            style={[
                              styles.stepNumber,
                              {
                                borderColor: accent.line,
                                backgroundColor: '#0b1217',
                              },
                            ]}
                          >
                            <Mono
                              weight="semibold"
                              style={[styles.stepNumberText, { color: accent.base }]}
                            >
                              {String(index + 1).padStart(2, '0')}
                            </Mono>
                          </View>
                          {!isLast ? <View style={styles.stepRail} /> : null}
                        </View>

                        <View
                          style={[
                            styles.stepBody,
                            !isLast && styles.stepBodySpaced,
                          ]}
                        >
                          <Sans weight="semibold" style={styles.stepTitle}>
                            {step.title}
                          </Sans>
                          <Sans style={styles.stepText}>{step.body}</Sans>
                          {step.visual ? (
                            <View style={styles.stepVisual}>
                              <StepVisual visual={step.visual} accent={accent} />
                            </View>
                          ) : null}
                        </View>
                      </View>
                    )
                  })}
                </View>

                {/* Bagian 3: kesimpulan */}
                <View
                  style={[
                    styles.takeawayBox,
                    {
                      borderColor: accent.line,
                      backgroundColor: accent.soft,
                    },
                  ]}
                >
                  <View style={styles.takeawayLabelRow}>
                    <Sparkles size={12} color={accent.base} strokeWidth={2} />
                    <Sans
                      weight="semibold"
                      style={[styles.takeawayLabel, { color: accent.base }]}
                    >
                      INTINYA
                    </Sans>
                  </View>
                  <Sans weight="medium" style={styles.takeawayText}>
                    {explanation.takeaway}
                  </Sans>
                </View>

                <View style={styles.privacyRow}>
                  <LockKeyhole
                    size={12}
                    color="rgba(147,162,170,0.55)"
                    strokeWidth={2}
                  />
                  <Sans style={styles.privacyText}>
                    Semua langkah dihitung di HP kamu.
                  </Sans>
                </View>
              </Animated.View>
            </ScrollView>
          </GlassPanel>
        </Animated.View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(3,6,8,0.72)',
  },
  sheetWrap: {
    height: '88%',
    paddingHorizontal: 8,
    paddingBottom: 8,
  },
  sheet: {
    flex: 1,
    backgroundColor: 'rgba(9,14,18,0.86)',
    ...SHADOW,
  },
  topAccent: {
    position: 'absolute',
    top: 0,
    left: 42,
    right: 42,
    height: 1,
    opacity: 0.75,
  },
  grabberWrap: {
    alignItems: 'center',
    paddingTop: 9,
    paddingBottom: 2,
  },
  grabber: {
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.16)',
  },

  header: {
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  headerLeft: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  headerIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  headerText: {
    flex: 1,
    minWidth: 0,
  },
  kicker: {
    fontSize: 8.5,
    lineHeight: 12,
    letterSpacing: 1.35,
  },
  title: {
    marginTop: 4,
    fontSize: 23,
    lineHeight: 28,
    letterSpacing: -0.7,
    color: COLORS.ink,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.09)',
    backgroundColor: 'rgba(255,255,255,0.04)',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  closeButtonPressed: {
    opacity: 0.6,
  },

  recapCard: {
    marginTop: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
    backgroundColor: 'rgba(0,0,0,0.25)',
    borderRadius: 16,
    paddingHorizontal: 13,
    paddingVertical: 11,
    gap: 10,
  },
  recapCol: {
    minWidth: 0,
  },
  recapColRight: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.06)',
    paddingTop: 9,
  },
  recapLabel: {
    fontSize: 8.5,
    lineHeight: 12,
    letterSpacing: 1.4,
    color: 'rgba(147,162,170,0.55)',
  },
  recapCidr: {
    marginTop: 3,
    fontSize: 12.5,
    lineHeight: 18,
    color: ALPHA.ink90,
  },
  recapValue: {
    marginTop: 3,
    fontSize: 12.5,
    lineHeight: 18,
  },

  divider: {
    height: 1,
    marginHorizontal: 18,
    backgroundColor: 'rgba(255,255,255,0.07)',
  },

  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 20,
    paddingBottom: 42,
  },

  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  sectionSpaced: {
    marginTop: 30,
  },
  sectionIcon: {
    width: 28,
    height: 28,
    borderRadius: 9,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionIconNeutral: {
    width: 28,
    height: 28,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.09)',
    backgroundColor: 'rgba(255,255,255,0.035)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    fontSize: 9.5,
    lineHeight: 13,
    letterSpacing: 1.45,
    color: 'rgba(147,162,170,0.75)',
  },
  sectionTitleFlex: {
    flex: 1,
  },

  conceptList: {
    marginTop: 14,
    gap: 12,
  },
  conceptText: {
    fontSize: 13.5,
    lineHeight: 23,
    color: COLORS.mist,
  },
  conceptTextLead: {
    color: ALPHA.ink90,
  },

  analogyBox: {
    marginTop: 18,
    borderWidth: 1,
    borderRadius: 18,
    padding: 15,
  },
  analogyLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  analogyDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  analogyLabel: {
    fontSize: 9.5,
    lineHeight: 13,
    letterSpacing: 1.45,
    textTransform: 'uppercase',
  },
  analogyText: {
    marginTop: 8,
    fontSize: 13,
    lineHeight: 22,
    color: ALPHA.ink85,
  },

  prefixPill: {
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  prefixPillText: {
    fontSize: 10,
    lineHeight: 13,
    color: 'rgba(147,162,170,0.8)',
  },
  stepsLead: {
    marginTop: 12,
    fontSize: 12,
    lineHeight: 19,
    color: 'rgba(147,162,170,0.65)',
  },
  stepsLeadIp: {
    fontSize: 12,
    lineHeight: 19,
    color: ALPHA.ink90,
  },

  stepsList: {
    marginTop: 20,
  },
  stepRow: {
    flexDirection: 'row',
    gap: 13,
  },
  stepRailCol: {
    alignItems: 'center',
    width: 28,
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumberText: {
    fontSize: 9.5,
    lineHeight: 13,
  },
  stepRail: {
    flex: 1,
    width: 1,
    marginVertical: 6,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  stepBody: {
    flex: 1,
    minWidth: 0,
  },
  stepBodySpaced: {
    paddingBottom: 24,
  },
  stepTitle: {
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: -0.15,
    color: COLORS.ink,
  },
  stepText: {
    marginTop: 7,
    fontSize: 12.5,
    lineHeight: 21,
    color: COLORS.mist,
  },
  stepVisual: {
    marginTop: 12,
  },

  takeawayBox: {
    marginTop: 28,
    borderWidth: 1,
    borderRadius: 18,
    padding: 15,
  },
  takeawayLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  takeawayLabel: {
    fontSize: 9.5,
    lineHeight: 13,
    letterSpacing: 1.45,
  },
  takeawayText: {
    marginTop: 8,
    fontSize: 13.5,
    lineHeight: 22,
    color: ALPHA.ink90,
  },

  privacyRow: {
    marginTop: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  privacyText: {
    fontSize: 11,
    lineHeight: 15,
    color: 'rgba(147,162,170,0.5)',
  },
})
