import { useCallback, useEffect, useRef, useState } from 'react'
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Background from '../components/Background.jsx'
import ExplanationDrawer from '../components/ExplanationDrawer.jsx'
import Footer from '../components/Footer.jsx'
import Header from '../components/Header.jsx'
import Hero from '../components/Hero.jsx'
import HowItWorks from '../components/HowItWorks.jsx'
import ResultsGrid from '../components/ResultsGrid.jsx'
import { parseInput } from '../lib/subnet.js'

const DEFAULT_INPUT = '192.168.1.10/24'

/**
 * Menyiapkan state awal: teks input, hasil parse saat ini, dan hasil valid
 * terakhir. Hasil valid terakhir dipakai agar kartu tidak "berkedip hilang"
 * saat pengguna sedang menghapus atau mengetik ulang alamat.
 */
function createInitialState() {
  const parsed = parseInput(DEFAULT_INPUT)
  return {
    raw: DEFAULT_INPUT,
    parsed,
    lastValid: parsed.ok ? parsed.data : null,
  }
}

/** Layar utama Dze Address versi mobile. */
export default function HomeScreen() {
  const insets = useSafeAreaInsets()
  const [inputState, setInputState] = useState(createInitialState)
  const [activeKey, setActiveKey] = useState(null)
  const [sheetOpen, setSheetOpen] = useState(false)
  const inputRef = useRef(null)
  const closeTimer = useRef(null)

  useEffect(() => () => clearTimeout(closeTimer.current), [])

  const { raw, parsed, lastValid } = inputState
  const isEmpty = !parsed.ok && parsed.error.code === 'EMPTY'
  const isStale = !parsed.ok && !isEmpty
  const displayData = parsed.ok ? parsed.data : lastValid

  /**
   * Satu pintu untuk semua perubahan input (mengetik, tekan contoh, tombol
   * kosongkan). Bila hasil parse valid, simpan juga sebagai lastValid.
   */
  const updateInput = useCallback((nextRaw) => {
    setInputState((previous) => {
      const nextParsed = parseInput(nextRaw)
      return {
        raw: nextRaw,
        parsed: nextParsed,
        lastValid: nextParsed.ok ? nextParsed.data : previous.lastValid,
      }
    })
  }, [])

  const openExplanation = useCallback((key) => {
    clearTimeout(closeTimer.current)
    setActiveKey(key)
    setSheetOpen(true)
  }, [])

  // Tutup langsung memicu animasi keluar; konten baru dilepas setelah animasi
  // selesai agar lembar tidak "berkedip hilang" di tengah jalan.
  const closeExplanation = useCallback(() => {
    setSheetOpen(false)
    clearTimeout(closeTimer.current)
    closeTimer.current = setTimeout(() => setActiveKey(null), 230)
  }, [])

  return (
    <View style={styles.root}>
      <Background />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={[
            styles.content,
            {
              paddingTop: insets.top + 14,
              paddingBottom: Math.max(insets.bottom, 16) + 28,
            },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          <Header />

          <View style={styles.hero}>
            <Hero
              value={raw}
              parsed={parsed}
              inputRef={inputRef}
              onInputChange={updateInput}
              onExample={updateInput}
            />
          </View>

          <ResultsGrid
            data={displayData}
            isStale={isStale}
            isEmpty={isEmpty}
            onOpen={openExplanation}
            onUseExample={updateInput}
          />

          <View style={styles.howItWorks}>
            <HowItWorks />
          </View>

          <View style={styles.footer}>
            <Footer />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Bottom sheet penjelasan; tetap di luar ScrollView agar tidak ikut menggulir */}
      <ExplanationDrawer
        resultKey={activeKey}
        open={sheetOpen}
        data={displayData}
        onClose={closeExplanation}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 18,
    maxWidth: 720,
    width: '100%',
    alignSelf: 'center',
  },
  hero: {
    marginTop: 26,
  },
  howItWorks: {
    marginTop: 34,
  },
  footer: {
    marginTop: 38,
  },
})
