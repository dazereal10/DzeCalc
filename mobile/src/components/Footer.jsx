import { StyleSheet, View } from 'react-native'
import { LockKeyhole, Sparkles } from 'lucide-react-native'
import Brand from './Brand.jsx'
import { Mono, Sans } from './AppText.jsx'
import { ALPHA, COLORS } from '../theme.js'

/**
 * Footer mobile: identitas, janji privasi, versi, dan kredit pembuat
 * sebagai bagian dari portofolio.
 */
export default function Footer() {
  return (
    <View style={styles.root}>
      <View style={styles.hairline} />

      <View style={styles.brandBlock}>
        <Brand />
        <Sans style={styles.description}>
          Kalkulator subnetting yang dirancang untuk dipahami, bukan sekadar
          disalin.
        </Sans>
      </View>

      <View style={styles.privacyRow}>
        <LockKeyhole
          size={14}
          color="rgba(168,230,201,0.65)"
          strokeWidth={2}
          style={styles.privacyIcon}
        />
        <Sans style={styles.privacyText}>
          Semua perhitungan berjalan di HP kamu. Tidak ada alamat IP yang
          dikirim atau disimpan di server.
        </Sans>
      </View>

      <View style={styles.metaRow}>
        <View style={styles.versionPill}>
          <Mono weight="medium" style={styles.versionText}>
            v1.0 · IPv4
          </Mono>
        </View>
        <Sans style={styles.copyright}>© 2026 Dze Address</Sans>
      </View>

      <View style={styles.creditBlock}>
        <View style={styles.creditRow}>
          <View style={styles.creditIcon}>
            <Sparkles size={11} color={COLORS.amber} strokeWidth={2} />
          </View>
          <Sans style={styles.creditText}>Dibuat oleh</Sans>
          <Sans weight="semibold" style={styles.creditName}>
            Didas Dimas Rossi
          </Sans>
          <View style={styles.creditBadge}>
            <Sans weight="semibold" style={styles.creditBadgeText}>
              untuk portofolio
            </Sans>
          </View>
        </View>
        <Sans style={styles.stackText}>
          Dibangun dengan React Native, Expo, dan Reanimated.
        </Sans>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    paddingTop: 8,
    paddingBottom: 12,
  },
  hairline: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.07)',
    marginBottom: 24,
  },
  brandBlock: {
    alignItems: 'flex-start',
  },
  description: {
    marginTop: 12,
    maxWidth: 280,
    fontSize: 12.5,
    lineHeight: 20,
    color: ALPHA.mist65,
  },
  privacyRow: {
    marginTop: 20,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
  },
  privacyIcon: {
    marginTop: 2,
  },
  privacyText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 19,
    color: ALPHA.mist60,
  },
  metaRow: {
    marginTop: 18,
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
  },
  versionPill: {
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.075)',
    backgroundColor: 'rgba(255,255,255,0.025)',
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  versionText: {
    fontSize: 10.5,
    lineHeight: 14,
    color: 'rgba(147,162,170,0.72)',
  },
  copyright: {
    fontSize: 11,
    lineHeight: 15,
    color: 'rgba(147,162,170,0.55)',
  },
  creditBlock: {
    marginTop: 22,
    paddingTop: 18,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.06)',
  },
  creditRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 7,
  },
  creditIcon: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(246,194,139,0.22)',
    backgroundColor: 'rgba(246,194,139,0.07)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  creditText: {
    fontSize: 12,
    lineHeight: 18,
    color: ALPHA.mist65,
  },
  creditName: {
    fontSize: 12,
    lineHeight: 18,
    color: ALPHA.ink90,
  },
  creditBadge: {
    borderWidth: 1,
    borderColor: 'rgba(168,230,201,0.22)',
    backgroundColor: 'rgba(168,230,201,0.07)',
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  creditBadgeText: {
    fontSize: 10.5,
    lineHeight: 14,
    color: COLORS.mint,
  },
  stackText: {
    marginTop: 10,
    fontSize: 11,
    lineHeight: 16,
    color: 'rgba(147,162,170,0.5)',
  },
})
