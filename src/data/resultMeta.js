/**
 * Metadata untuk 11 kartu hasil. Dipakai bersama oleh grid hasil
 * (ResultsGrid) dan panel penjelasan (ExplanationDrawer) agar konsisten.
 */

export const ACCENTS = {
  mint: {
    base: '#a8e6c9',
    soft: 'rgba(168, 230, 201, 0.11)',
    line: 'rgba(168, 230, 201, 0.30)',
  },
  amber: {
    base: '#f6c28b',
    soft: 'rgba(246, 194, 139, 0.11)',
    line: 'rgba(246, 194, 139, 0.30)',
  },
  ivory: {
    base: '#ece7dc',
    soft: 'rgba(236, 231, 220, 0.09)',
    line: 'rgba(236, 231, 220, 0.24)',
  },
  teal: {
    base: '#9bd4d9',
    soft: 'rgba(155, 212, 217, 0.11)',
    line: 'rgba(155, 212, 217, 0.30)',
  },
}

export const RESULT_META = {
  network: {
    title: 'Network Address',
    cardTitle: 'Network Address',
    icon: 'network',
    accent: 'mint',
    kicker: 'Pintu masuk jaringan',
  },
  ipClass: {
    title: 'IP Class',
    cardTitle: 'IP Class',
    icon: 'layers',
    accent: 'ivory',
    kicker: 'Kelas klasik IP',
  },
  broadcast: {
    title: 'Broadcast Address',
    cardTitle: 'Broadcast Address',
    icon: 'radio',
    accent: 'amber',
    kicker: 'Alamat terakhir blok',
  },
  ipType: {
    title: 'Tipe IP',
    cardTitle: 'Tipe IP',
    icon: 'shield',
    accent: 'mint',
    kicker: 'Privat atau publik',
  },
  subnetMask: {
    title: 'Subnet Mask',
    cardTitle: 'Subnet Mask',
    icon: 'layers',
    accent: 'mint',
    kicker: 'Pembagi jaringan & host',
  },
  wildcard: {
    title: 'Wildcard Mask',
    cardTitle: 'Wildcard Mask',
    icon: 'shuffle',
    accent: 'amber',
    kicker: 'Kebalikan subnet mask',
  },
  hostRange: {
    title: 'IP Host Range',
    cardTitle: 'Host Range',
    icon: 'route',
    accent: 'amber',
    kicker: 'Alamat yang bisa dipakai',
  },
  totalHosts: {
    title: 'Total Hosts',
    cardTitle: 'Total Hosts',
    icon: 'boxes',
    accent: 'teal',
    kicker: 'Semua alamat di blok',
  },
  usableHosts: {
    title: 'Usable Hosts',
    cardTitle: 'Usable Hosts',
    icon: 'cpu',
    accent: 'mint',
    kicker: 'Siap untuk perangkat',
  },
  binaryIp: {
    title: 'Binary IP',
    cardTitle: 'Binary IP',
    icon: 'binary',
    accent: 'mint',
    kicker: 'Alamat dalam 32 bit',
  },
  binaryMask: {
    title: 'Binary Subnet Mask',
    cardTitle: 'Binary Mask',
    icon: 'braces',
    accent: 'amber',
    kicker: 'Mask dalam 32 bit',
  },
}

/** Urutan tampil kartu di grid hasil. */
export const RESULT_ORDER = [
  'network',
  'ipClass',
  'broadcast',
  'ipType',
  'subnetMask',
  'wildcard',
  'hostRange',
  'totalHosts',
  'usableHosts',
  'binaryIp',
  'binaryMask',
]
