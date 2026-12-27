import { StyleSheet, View } from 'react-native'
import { ArrowDown } from 'lucide-react-native'
import { Mono, Sans } from './AppText.jsx'
import { BitStrip, OctetBits } from './BitVisuals.jsx'
import { ACCENTS } from '../data/resultMeta.js'
import { formatNumber } from '../lib/format.js'
import { byteToBits, intToOctets } from '../lib/subnet.js'

const CLASS_LETTERS = ['A', 'B', 'C', 'D', 'E']
const MINT = ACCENTS.mint
const AMBER = ACCENTS.amber
const TEAL = ACCENTS.teal

/** Label kecil huruf kapital di bagian atas kartu. */
function Kicker({ children, style }) {
  return (
    <Sans weight="medium" style={[styles.kicker, style]}>
      {children}
    </Sans>
  )
}

/** Pil kecil berisi ikon titik + teks, dipakai untuk penanda di kartu. */
function ToneChip({ dotColor, borderColor, backgroundColor, textColor, children }) {
  return (
    <View
      style={[
        styles.chip,
        { borderColor, backgroundColor },
      ]}
    >
      <View style={[styles.chipDot, { backgroundColor: dotColor }]} />
      <Sans weight="medium" style={[styles.chipText, { color: textColor }]}>
        {children}
      </Sans>
    </View>
  )
}

/* -------------------------------------------------------------------------- */
/*  Isi tiap kartu                                                            */
/* -------------------------------------------------------------------------- */

function NetworkBody({ data }) {
  return (
    <View style={styles.body}>
      <View pointerEvents="none" style={styles.ringMintOuter} />
      <View pointerEvents="none" style={styles.ringMintInner} />

      <Kicker>ALAMAT PERTAMA DI BLOK /{data.prefix}</Kicker>
      <Mono
        weight="semibold"
        adjustsFontSizeToFit
        numberOfLines={1}
        minimumFontScale={0.68}
        style={styles.bigIp}
      >
        {data.network}
      </Mono>

      <View style={styles.metaWrap}>
        <ToneChip
          dotColor={MINT.base}
          borderColor={MINT.line}
          backgroundColor={MINT.soft}
          textColor={MINT.base}
        >
          Identitas jaringan
        </ToneChip>
        <Sans style={styles.metaText}>
          <Mono weight="semibold" style={styles.metaStrong}>
            {data.networkBits}
          </Mono>{' '}
          bit jaringan ·{' '}
          <Mono weight="semibold" style={styles.metaStrong}>
            {data.hostBits}
          </Mono>{' '}
          bit host
        </Sans>
      </View>
    </View>
  )
}

function BroadcastBody({ data }) {
  return (
    <View style={styles.body}>
      <View pointerEvents="none" style={styles.ringAmberOuter} />
      <View pointerEvents="none" style={styles.ringAmberInner} />
      <View pointerEvents="none" style={styles.amberDot} />

      <Kicker>ALAMAT TERAKHIR DI BLOK /{data.prefix}</Kicker>
      <Mono
        weight="semibold"
        adjustsFontSizeToFit
        numberOfLines={1}
        minimumFontScale={0.68}
        style={styles.bigIp}
      >
        {data.broadcast}
      </Mono>

      <View style={styles.metaWrap}>
        <ToneChip
          dotColor={AMBER.base}
          borderColor={AMBER.line}
          backgroundColor={AMBER.soft}
          textColor={AMBER.base}
        >
          Pengumuman ke semua host
        </ToneChip>
        <Sans style={styles.metaText}>
          <Mono weight="semibold" style={styles.metaStrong}>
            {data.network}
          </Mono>{' '}
          OR{' '}
          <Mono weight="semibold" style={styles.metaStrong}>
            {data.wildcard}
          </Mono>
        </Sans>
      </View>
    </View>
  )
}

function IpClassBody({ data, compact }) {
  return (
    <View style={styles.body}>
      <Kicker>OKTET PERTAMA · {data.octets[0]}</Kicker>

      <View style={styles.classHead}>
        <Sans weight="bold" style={styles.classLetter}>
          {data.ipClass}
        </Sans>

        <View style={styles.classLadder}>
          {CLASS_LETTERS.map((letter) => {
            const active = letter === data.ipClass
            return (
              <View
                key={letter}
                style={[
                  styles.classTag,
                  active ? styles.classTagActive : styles.classTagIdle,
                ]}
              >
                <Mono
                  weight="semibold"
                  style={[
                    styles.classTagText,
                    active ? styles.classTagTextActive : styles.classTagTextIdle,
                  ]}
                >
                  {letter}
                </Mono>
              </View>
            )
          })}
        </View>
      </View>

      <View>
        <Sans weight="semibold" style={styles.subTitle}>
          Rentang oktet {data.classInfo.range}
        </Sans>
        <Sans
          style={styles.cardText}
          numberOfLines={compact ? 4 : 3}
        >
          {data.classInfo.summary}
        </Sans>
      </View>
    </View>
  )
}

function IpTypeBody({ data, compact }) {
  const isPrivate = data.ipType === 'Privat'

  const kicker = isPrivate
    ? `RFC 1918 · ${data.privateBlock}`
    : data.specialRange
      ? `Rentang khusus · ${data.specialRange.short}`
      : 'Di luar tiga blok privat'

  const headline = isPrivate
    ? 'Hanya berlaku di jaringan lokal'
    : data.specialRange
      ? 'Publik, tetapi punya peran khusus'
      : 'Umumnya bisa dirutekan di internet'

  const detail = isPrivate
    ? 'Tidak bisa dirutekan langsung di internet.'
    : data.specialRange
      ? `${data.specialRange.label}. Bukan bagian dari blok privat.`
      : 'Tidak termasuk 10.0.0.0/8, 172.16.0.0/12, maupun 192.168.0.0/16.'

  return (
    <View style={styles.body}>
      <View pointerEvents="none" style={styles.typeGlow} />

      <Kicker>{kicker}</Kicker>

      <View>
        <Sans weight="bold" style={styles.typeWord}>
          {data.ipType}
        </Sans>
        {data.specialRange ? (
          <View style={styles.typeSpecialBadge}>
            <ToneChip
              dotColor={AMBER.base}
              borderColor={AMBER.line}
              backgroundColor={AMBER.soft}
              textColor={AMBER.base}
            >
              {data.specialRange.short}
            </ToneChip>
          </View>
        ) : null}
      </View>

      <View>
        <Sans weight="semibold" style={styles.subTitle}>
          {headline}
        </Sans>
        <Sans style={styles.cardText} numberOfLines={compact ? 4 : 3}>
          {detail}
        </Sans>
      </View>
    </View>
  )
}

function SubnetMaskBody({ data }) {
  return (
    <View style={styles.body}>
      <Kicker>
        /{data.prefix} · {data.networkBits} bit jaringan
      </Kicker>
      <Mono
        weight="semibold"
        adjustsFontSizeToFit
        numberOfLines={1}
        minimumFontScale={0.72}
        style={styles.midIp}
      >
        {data.mask}
      </Mono>

      <View style={styles.stripWrap}>
        <BitStrip valueInt={data.maskInt} variant="mask" height={22} />
      </View>

      <View style={styles.betweenRow}>
        <Sans style={styles.stripLabel}>
          <Sans weight="semibold" color={MINT.base} style={styles.stripLabel}>
            {data.prefix}
          </Sans>{' '}
          bit bernilai 1
        </Sans>
        <Sans style={styles.stripLabel}>
          <Sans weight="semibold" color="#f3f0e8" style={styles.stripLabel}>
            {data.hostBits}
          </Sans>{' '}
          bit bernilai 0
        </Sans>
      </View>
    </View>
  )
}

function WildcardBody({ data }) {
  return (
    <View style={styles.body}>
      <Kicker>Kebalikan dari {data.mask}</Kicker>
      <Mono
        weight="semibold"
        adjustsFontSizeToFit
        numberOfLines={1}
        minimumFontScale={0.72}
        style={styles.midIp}
      >
        {data.wildcard}
      </Mono>

      <View style={styles.stripWrap}>
        <BitStrip valueInt={data.wildcardInt} variant="wildcard" height={22} />
      </View>

      <View style={styles.betweenRow}>
        <Sans style={styles.stripLabel}>
          <Sans weight="semibold" color={AMBER.base} style={styles.stripLabel}>
            {data.hostBits}
          </Sans>{' '}
          bit host bebas
        </Sans>
        <Sans style={styles.stripLabel}>OR → broadcast</Sans>
      </View>
    </View>
  )
}

function HostRangeBody({ data }) {
  const rangeNote =
    data.hostRangeKind === 'standard'
      ? 'Network + 1 sampai broadcast − 1'
      : data.hostRangeKind === 'rfc3021'
        ? 'Khusus /31 · RFC 3021'
        : 'Khusus /32 · host route'

  return (
    <View style={styles.body}>
      <View style={styles.rangePanel}>
        <View style={styles.rangeLabelRow}>
          <View style={[styles.rangeDot, { backgroundColor: MINT.base }]} />
          <Sans weight="semibold" style={styles.rangeLabel}>
            HOST PERTAMA · USABLE
          </Sans>
        </View>
        <Mono
          weight="semibold"
          adjustsFontSizeToFit
          numberOfLines={1}
          minimumFontScale={0.72}
          style={styles.rangeIp}
        >
          {data.firstUsable}
        </Mono>
      </View>

      <View style={styles.rangeConnector} pointerEvents="none">
        <View style={styles.rangeLineLeft} />
        <View style={styles.rangeArrow}>
          <ArrowDown size={14} color={AMBER.base} strokeWidth={2} />
        </View>
        <View style={styles.rangeLineRight} />
      </View>

      <View style={styles.rangePanel}>
        <View style={styles.rangeLabelRow}>
          <View style={[styles.rangeDot, { backgroundColor: AMBER.base }]} />
          <Sans weight="semibold" style={styles.rangeLabel}>
            HOST TERAKHIR · USABLE
          </Sans>
        </View>
        <Mono
          weight="semibold"
          adjustsFontSizeToFit
          numberOfLines={1}
          minimumFontScale={0.72}
          style={styles.rangeIp}
        >
          {data.lastUsable}
        </Mono>
      </View>

      <View style={styles.rangeFooter}>
        <Sans style={styles.metaText}>
          <Mono weight="semibold" color={AMBER.base} style={styles.monoMeta}>
            {formatNumber(data.usableHosts)}
          </Mono>{' '}
          alamat siap dipakai perangkat
        </Sans>
        <View style={styles.rangeNote}>
          <Sans style={styles.rangeNoteText}>{rangeNote}</Sans>
        </View>
      </View>
    </View>
  )
}

function TotalHostsBody({ data, compact }) {
  return (
    <View style={styles.body}>
      <Kicker>SEMUA ALAMAT DI BLOK /{data.prefix}</Kicker>
      <Mono
        weight="semibold"
        adjustsFontSizeToFit
        numberOfLines={1}
        minimumFontScale={0.5}
        style={[styles.numberBig, compact && styles.numberBigCompact]}
      >
        {formatNumber(data.totalHosts)}
      </Mono>

      <View style={styles.formulaRow}>
        <View style={styles.formulaBadgeTeal}>
          <Mono weight="semibold" style={styles.formulaTextTeal}>
            2
            <Mono weight="semibold" style={styles.supTextTeal}>
              {data.hostBits}
            </Mono>{' '}
            kemungkinan
          </Mono>
        </View>
        <Sans style={styles.formulaNote}>dari {data.hostBits} bit host</Sans>
      </View>
    </View>
  )
}

function UsableHostsBody({ data, compact }) {
  const subtitle =
    data.hostRangeKind === 'standard'
      ? 'SETELAH NETWORK & BROADCAST'
      : data.hostRangeKind === 'rfc3021'
        ? 'KEDUA ALAMAT BISA DIPAKAI'
        : 'SATU ALAMAT, SATU HOST'

  const badge =
    data.hostRangeKind === 'standard'
      ? `2^${data.hostBits} − 2`
      : data.hostRangeKind === 'rfc3021'
        ? 'tanpa pengurangan'
        : 'host route'

  return (
    <View style={styles.body}>
      <Kicker>{subtitle}</Kicker>
      <Mono
        weight="semibold"
        adjustsFontSizeToFit
        numberOfLines={1}
        minimumFontScale={0.5}
        style={[styles.numberBig, compact && styles.numberBigCompact]}
      >
        {formatNumber(data.usableHosts)}
      </Mono>

      <View style={styles.formulaRow}>
        <View style={styles.formulaBadgeMint}>
          <Mono weight="semibold" style={styles.formulaTextMint}>
            {badge}
          </Mono>
        </View>
        <Sans style={styles.formulaNote}>siap untuk perangkat</Sans>
      </View>
    </View>
  )
}

/** Grid empat oktet; dipakai kartu Binary IP dan Binary Subnet Mask. */
function BinaryOctets({ octets, prefix, variant }) {
  return (
    <View style={styles.octetGrid}>
      {octets.map((octet, index) => (
        <View key={index} style={styles.octetPanel}>
          <OctetBits
            bits={byteToBits(octet)}
            offset={index * 8}
            splitAt={prefix}
            variant={variant}
            size="sm"
          />
          <View style={styles.octetMeta}>
            <Sans style={styles.octetLabel}>oktet {index + 1}</Sans>
            <Mono weight="semibold" style={styles.octetValue}>
              {octet}
            </Mono>
          </View>
        </View>
      ))}
    </View>
  )
}

function BinaryIpBody({ data }) {
  return (
    <View style={styles.body}>
      <View style={styles.legendRow}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: MINT.base }]} />
          <Sans style={styles.legendText}>jaringan · {data.networkBits} bit</Sans>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: AMBER.base }]} />
          <Sans style={styles.legendText}>host · {data.hostBits} bit</Sans>
        </View>
      </View>

      <BinaryOctets
        octets={data.octets}
        prefix={data.prefix}
        variant="ip"
      />
    </View>
  )
}

function BinaryMaskBody({ data }) {
  return (
    <View style={styles.body}>
      <View style={styles.legendRow}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: MINT.base }]} />
          <Sans style={styles.legendText}>1 = bit jaringan</Sans>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: 'rgba(255,255,255,0.28)' }]} />
          <Sans style={styles.legendText}>0 = bit host</Sans>
        </View>
      </View>

      <BinaryOctets
        octets={intToOctets(data.maskInt)}
        prefix={data.prefix}
        variant="mask"
      />
    </View>
  )
}

export const CARD_BODIES = {
  network: NetworkBody,
  ipClass: IpClassBody,
  broadcast: BroadcastBody,
  ipType: IpTypeBody,
  subnetMask: SubnetMaskBody,
  wildcard: WildcardBody,
  hostRange: HostRangeBody,
  totalHosts: TotalHostsBody,
  usableHosts: UsableHostsBody,
  binaryIp: BinaryIpBody,
  binaryMask: BinaryMaskBody,
}

const styles = StyleSheet.create({
  body: {
    flex: 1,
  },
  kicker: {
    fontSize: 10,
    lineHeight: 14,
    letterSpacing: 1.35,
    textTransform: 'uppercase',
    color: 'rgba(147,162,170,0.7)',
  },

  bigIp: {
    marginTop: 10,
    fontSize: 35,
    lineHeight: 42,
    letterSpacing: -1.6,
    color: '#f3f0e8',
  },
  midIp: {
    marginTop: 10,
    fontSize: 31,
    lineHeight: 38,
    letterSpacing: -1.3,
    color: '#f3f0e8',
  },
  metaWrap: {
    marginTop: 14,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: 10,
    rowGap: 7,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  chipDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  chipText: {
    fontSize: 10.5,
    lineHeight: 14,
  },
  metaText: {
    fontSize: 11.5,
    lineHeight: 17,
    color: 'rgba(147,162,170,0.72)',
  },
  metaStrong: {
    fontSize: 11.5,
    lineHeight: 17,
    color: 'rgba(147,162,170,0.95)',
  },
  monoMeta: {
    fontSize: 11.5,
    lineHeight: 17,
  },

  /* Hiasan cincin di kartu Network / Broadcast */
  ringMintOuter: {
    position: 'absolute',
    top: -46,
    right: -42,
    width: 142,
    height: 142,
    borderRadius: 71,
    borderWidth: 1,
    borderColor: 'rgba(168,230,201,0.16)',
  },
  ringMintInner: {
    position: 'absolute',
    top: -18,
    right: -14,
    width: 86,
    height: 86,
    borderRadius: 43,
    borderWidth: 1,
    borderColor: 'rgba(168,230,201,0.22)',
  },
  ringAmberOuter: {
    position: 'absolute',
    top: -48,
    right: -40,
    width: 142,
    height: 142,
    borderRadius: 71,
    borderWidth: 1,
    borderColor: 'rgba(246,194,139,0.16)',
  },
  ringAmberInner: {
    position: 'absolute',
    top: -20,
    right: -12,
    width: 86,
    height: 86,
    borderRadius: 43,
    borderWidth: 1,
    borderColor: 'rgba(246,194,139,0.22)',
  },
  amberDot: {
    position: 'absolute',
    top: 22,
    right: 28,
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: 'rgba(246,194,139,0.75)',
  },

  /* Kartu IP Class */
  classHead: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
  },
  classLetter: {
    fontSize: 58,
    lineHeight: 62,
    letterSpacing: -2.5,
    color: '#f3f0e8',
  },
  classLadder: {
    flexDirection: 'row',
    gap: 4,
    paddingBottom: 8,
    flexWrap: 'wrap',
    flexShrink: 1,
  },
  classTag: {
    width: 19,
    height: 18,
    borderRadius: 5,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  classTagActive: {
    borderColor: 'rgba(236,231,220,0.32)',
    backgroundColor: 'rgba(236,231,220,0.1)',
  },
  classTagIdle: {
    borderColor: 'transparent',
  },
  classTagText: {
    fontSize: 8.5,
    lineHeight: 11,
  },
  classTagTextActive: {
    color: '#ece7dc',
  },
  classTagTextIdle: {
    color: 'rgba(147,162,170,0.4)',
  },
  subTitle: {
    fontSize: 12.5,
    lineHeight: 18,
    color: 'rgba(243,240,232,0.88)',
  },
  cardText: {
    marginTop: 5,
    fontSize: 11.5,
    lineHeight: 17.5,
    color: 'rgba(147,162,170,0.72)',
  },

  /* Kartu Tipe IP */
  typeGlow: {
    position: 'absolute',
    right: -70,
    bottom: -72,
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: 'rgba(168,230,201,0.055)',
  },
  typeWord: {
    marginTop: 10,
    fontSize: 29,
    lineHeight: 34,
    letterSpacing: -1.2,
    color: '#f3f0e8',
  },
  typeSpecialBadge: {
    marginTop: 8,
    flexDirection: 'row',
  },

  /* Subnet Mask & Wildcard */
  stripWrap: {
    marginTop: 16,
  },
  betweenRow: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  stripLabel: {
    fontSize: 11,
    lineHeight: 16,
    color: 'rgba(147,162,170,0.68)',
    flexShrink: 1,
  },

  /* Host Range */
  rangePanel: {
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
    backgroundColor: 'rgba(0,0,0,0.22)',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  rangeLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  rangeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  rangeLabel: {
    fontSize: 9.5,
    lineHeight: 13,
    letterSpacing: 1.3,
    color: 'rgba(147,162,170,0.68)',
  },
  rangeIp: {
    marginTop: 8,
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -1.2,
    color: '#f3f0e8',
  },
  rangeConnector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 7,
  },
  rangeLineLeft: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(246,194,139,0.2)',
  },
  rangeLineRight: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(246,194,139,0.2)',
  },
  rangeArrow: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: 'rgba(246,194,139,0.26)',
    backgroundColor: 'rgba(246,194,139,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rangeFooter: {
    marginTop: 12,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  rangeNote: {
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.075)',
    backgroundColor: 'rgba(255,255,255,0.028)',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  rangeNoteText: {
    fontSize: 10,
    lineHeight: 14,
    color: 'rgba(147,162,170,0.68)',
  },

  /* Total / Usable Hosts */
  numberBig: {
    marginTop: 10,
    fontSize: 40,
    lineHeight: 46,
    letterSpacing: -1.8,
    color: '#f3f0e8',
  },
  numberBigCompact: {
    fontSize: 35,
    lineHeight: 41,
    letterSpacing: -1.5,
  },
  formulaRow: {
    marginTop: 12,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: 8,
    rowGap: 6,
  },
  formulaBadgeTeal: {
    borderWidth: 1,
    borderColor: 'rgba(155,212,217,0.22)',
    backgroundColor: 'rgba(155,212,217,0.07)',
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  formulaTextTeal: {
    fontSize: 10.5,
    lineHeight: 14,
    color: TEAL.base,
  },
  supTextTeal: {
    fontSize: 7.5,
    lineHeight: 10,
    color: TEAL.base,
  },
  formulaBadgeMint: {
    borderWidth: 1,
    borderColor: 'rgba(168,230,201,0.22)',
    backgroundColor: 'rgba(168,230,201,0.07)',
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  formulaTextMint: {
    fontSize: 10.5,
    lineHeight: 14,
    color: MINT.base,
  },
  formulaNote: {
    fontSize: 10.5,
    lineHeight: 15,
    color: 'rgba(147,162,170,0.68)',
    flexShrink: 1,
  },

  /* Binary IP / Mask */
  legendRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: 14,
    rowGap: 6,
    marginBottom: 12,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  legendText: {
    fontSize: 10.5,
    lineHeight: 14,
    color: 'rgba(147,162,170,0.72)',
  },
  octetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  octetPanel: {
    width: '48.3%',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.065)',
    backgroundColor: 'rgba(0,0,0,0.22)',
    borderRadius: 13,
    paddingHorizontal: 8,
    paddingVertical: 9,
  },
  octetMeta: {
    marginTop: 7,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 1,
  },
  octetLabel: {
    fontSize: 9.5,
    lineHeight: 13,
    color: 'rgba(147,162,170,0.55)',
  },
  octetValue: {
    fontSize: 11,
    lineHeight: 14,
    color: 'rgba(243,240,232,0.85)',
  },
})
