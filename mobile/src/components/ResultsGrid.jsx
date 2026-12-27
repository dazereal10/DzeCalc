import { useEffect, useRef, useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import * as Clipboard from 'expo-clipboard'
import * as Haptics from 'expo-haptics'
import Animated, { FadeIn, FadeInDown, useReducedMotion } from 'react-native-reanimated'
import {
  ArrowUpRight,
  Check,
  Copy,
  Info,
  MousePointerClick,
  Radar,
} from 'lucide-react-native'
import GlassPanel from './GlassPanel.jsx'
import ResultCard from './ResultCard.jsx'
import { Mono, Sans } from './AppText.jsx'
import { RESULT_ORDER } from '../data/resultMeta.js'
import { buildSummaryText } from '../lib/format.js'
import { ALPHA, COLORS } from '../theme.js'

/** Tombol untuk menyalin seluruh hasil sebagai teks biasa. */
function CopySummaryButton({ data, disabled }) {
  const [state, setState] = useState('idle')
  const timerRef = useRef(null)

  // Bersihkan timer saat komponen dilepas agar tidak ada setState setelah unmount.
  useEffect(() => () => clearTimeout(timerRef.current), [])

  const handleCopy = async () => {
    if (disabled) return
    try {
      await Clipboard.setStringAsync(buildSummaryText(data))
      setState('copied')
      if (Haptics.notificationAsync) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
          () => {},
        )
      }
    } catch {
      setState('error')
    }
    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => setState('idle'), 2200)
  }

  const label =
    state === 'copied'
      ? 'Tersalin!'
      : state === 'error'
        ? 'Gagal menyalin'
        : 'Salin ringkasan'

  const tint =
    state === 'copied'
      ? {
          borderColor: 'rgba(168,230,201,0.35)',
          backgroundColor: 'rgba(168,230,201,0.1)',
          color: COLORS.mint,
        }
      : state === 'error'
        ? {
            borderColor: 'rgba(255,159,138,0.3)',
            backgroundColor: 'rgba(255,159,138,0.08)',
            color: COLORS.coral,
          }
        : {
            borderColor: 'rgba(255,255,255,0.09)',
            backgroundColor: 'rgba(255,255,255,0.035)',
            color: ALPHA.ink85,
          }

  return (
    <Pressable
      onPress={handleCopy}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel="Salin ringkasan semua hasil subnet"
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.copyButton,
        disabled
          ? styles.copyButtonDisabled
          : { borderColor: tint.borderColor, backgroundColor: tint.backgroundColor },
        pressed && !disabled && styles.pressed,
      ]}
    >
      {state === 'copied' ? (
        <Check size={14} color={disabled ? ALPHA.mist55 : tint.color} strokeWidth={2.4} />
      ) : (
        <Copy size={13} color={disabled ? ALPHA.mist55 : tint.color} strokeWidth={1.9} />
      )}
      <Sans
        weight="medium"
        style={[styles.copyText, { color: disabled ? ALPHA.mist55 : tint.color }]}
      >
        {label}
      </Sans>
    </Pressable>
  )
}

/** Tampilan ramah saat kolom input dikosongkan. */
function EmptyState({ onUseExample }) {
  const shouldReduceMotion = useReducedMotion()

  return (
    <Animated.View
      entering={
        shouldReduceMotion ? undefined : FadeIn.duration(360)
      }
      style={styles.emptyWrap}
    >
      <GlassPanel radius={28} intensity={24} style={styles.emptyPanel}>
        <View style={styles.emptyIconWrap}>
          <Radar size={26} color={COLORS.mint} strokeWidth={1.6} />
        </View>

        <Sans weight="semibold" style={styles.emptyTitle}>
          Peta jaringan menunggu alamatmu
        </Sans>
        <Sans style={styles.emptyText}>
          Ketik alamat IPv4 di kolom atas tadi, lalu semua kartu hasil beserta
          penjelasannya akan muncul di sini secara otomatis.
        </Sans>

        <Pressable
          onPress={() => onUseExample('192.168.1.10/24')}
          accessibilityRole="button"
          accessibilityLabel="Coba contoh 192.168.1.10/24"
          style={({ pressed }) => [
            styles.emptyButton,
            pressed && styles.pressed,
          ]}
        >
          <Sans weight="medium" style={styles.emptyButtonText}>
            Coba contoh 192.168.1.10/24
          </Sans>
          <ArrowUpRight size={14} color={COLORS.mint} strokeWidth={2} />
        </Pressable>
      </GlassPanel>
    </Animated.View>
  )
}

/**
 * Bagian "Peta jaringanmu": judul, tombol salin, peringatan bila input
 * sedang tidak valid, dan daftar 11 kartu hasil yang semuanya bisa ditekan.
 */
export default function ResultsGrid({
  data,
  isStale,
  isEmpty,
  onOpen,
  onUseExample,
}) {
  const shouldReduceMotion = useReducedMotion()

  return (
    <View style={styles.root}>
      {/* Kepala bagian */}
      <Animated.View
        entering={
          shouldReduceMotion ? undefined : FadeInDown.duration(520).springify().damping(18)
        }
      >
        <View style={styles.eyebrowRow}>
          <View style={styles.eyebrowRule} />
          <Sans weight="semibold" style={styles.eyebrow}>
            PETA JARINGANMU
          </Sans>
        </View>

        <Sans weight="semibold" style={styles.heading}>
          Kenali blokmu,{' '}
          <Sans weight="semibold" color={ALPHA.mist55} style={styles.heading}>
            bit demi bit.
          </Sans>
        </Sans>
        <Sans style={styles.lead}>
          Tekan kartu mana pun untuk membuka penjelasan yang dihitung ulang dari
          IP kamu sendiri — bukan contoh hafalan.
        </Sans>

        <View style={styles.controlsRow}>
          <View style={styles.cidrPill}>
            <View
              style={[
                styles.cidrDot,
                {
                  backgroundColor: isEmpty
                    ? 'rgba(147,162,170,0.45)'
                    : isStale
                      ? COLORS.amber
                      : COLORS.mint,
                },
              ]}
            />
            <Mono weight="medium" style={styles.cidrText}>
              {isEmpty ? '—' : data.cidr}
            </Mono>
          </View>

          <CopySummaryButton
            key={data.cidr}
            data={data}
            disabled={isStale || isEmpty}
          />
        </View>
      </Animated.View>

      {/* Peringatan lembut saat input belum valid */}
      {isStale ? (
        <Animated.View
          entering={shouldReduceMotion ? undefined : FadeIn.duration(240)}
          style={styles.staleBanner}
          accessibilityRole="alert"
        >
          <Info size={15} color={COLORS.amber} strokeWidth={2} style={styles.staleIcon} />
          <Sans style={styles.staleText}>
            Input belum valid. Kartu di bawah masih menampilkan hasil valid
            terakhir untuk{' '}
            <Mono weight="semibold" style={styles.staleCidr}>
              {data.cidr}
            </Mono>{' '}
            sampai formatnya benar kembali.
          </Sans>
        </Animated.View>
      ) : null}

      {isEmpty ? (
        <EmptyState onUseExample={onUseExample} />
      ) : (
        <View style={[styles.resultsWrap, isStale && styles.resultsStale]}>
          {RESULT_ORDER.map((key, index) => (
            <ResultCard
              key={key}
              id={key}
              data={data}
              index={index}
              onOpen={onOpen}
            />
          ))}

          <View style={styles.hintRow}>
            <MousePointerClick size={13} color={ALPHA.mist55} strokeWidth={2} />
            <Sans style={styles.hintText}>
              Semua kartu bisa ditekan — pilih satu untuk melihat cara
              menghitungnya.
            </Sans>
          </View>
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    marginTop: 36,
  },
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  eyebrowRule: {
    width: 26,
    height: 1,
    backgroundColor: 'rgba(168,230,201,0.5)',
  },
  eyebrow: {
    fontSize: 10,
    lineHeight: 13,
    letterSpacing: 1.9,
    color: 'rgba(168,230,201,0.82)',
  },
  heading: {
    marginTop: 11,
    fontSize: 29,
    lineHeight: 33,
    letterSpacing: -1.15,
    color: COLORS.ink,
  },
  lead: {
    marginTop: 11,
    maxWidth: 440,
    fontSize: 13.5,
    lineHeight: 21.5,
    color: COLORS.mist,
  },
  controlsRow: {
    marginTop: 18,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 9,
  },
  cidrPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
    backgroundColor: 'rgba(255,255,255,0.025)',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  cidrDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  cidrText: {
    fontSize: 11,
    lineHeight: 15,
    color: COLORS.mist,
  },

  copyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    height: 38,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 13,
  },
  copyButtonDisabled: {
    borderColor: 'rgba(255,255,255,0.05)',
    backgroundColor: 'rgba(255,255,255,0.02)',
  },
  copyText: {
    fontSize: 11.5,
    lineHeight: 15,
  },
  pressed: {
    opacity: 0.65,
  },

  staleBanner: {
    marginTop: 18,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
    borderWidth: 1,
    borderColor: 'rgba(246,194,139,0.2)',
    backgroundColor: 'rgba(246,194,139,0.06)',
    borderRadius: 16,
    paddingHorizontal: 13,
    paddingVertical: 11,
  },
  staleIcon: {
    marginTop: 1.5,
  },
  staleText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 19,
    color: 'rgba(246,194,139,0.9)',
  },
  staleCidr: {
    fontSize: 12,
    lineHeight: 19,
    color: COLORS.amber,
  },

  resultsWrap: {
    marginTop: 22,
    gap: 14,
  },
  resultsStale: {
    opacity: 0.6,
  },
  hintRow: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingHorizontal: 12,
  },
  hintText: {
    flexShrink: 1,
    fontSize: 11,
    lineHeight: 16,
    textAlign: 'center',
    color: ALPHA.mist55,
  },

  emptyWrap: {
    marginTop: 24,
  },
  emptyPanel: {
    alignItems: 'center',
    paddingHorizontal: 22,
    paddingVertical: 38,
  },
  emptyIconWrap: {
    width: 62,
    height: 62,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(168,230,201,0.2)',
    backgroundColor: 'rgba(168,230,201,0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    marginTop: 20,
    fontSize: 20,
    lineHeight: 25,
    letterSpacing: -0.5,
    textAlign: 'center',
    color: COLORS.ink,
  },
  emptyText: {
    marginTop: 9,
    maxWidth: 320,
    fontSize: 13,
    lineHeight: 21,
    textAlign: 'center',
    color: COLORS.mist,
  },
  emptyButton: {
    marginTop: 22,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    borderWidth: 1,
    borderColor: 'rgba(168,230,201,0.25)',
    backgroundColor: 'rgba(168,230,201,0.08)',
    borderRadius: 999,
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  emptyButtonText: {
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.mint,
  },
})
