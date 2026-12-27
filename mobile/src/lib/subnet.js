/**
 * subNet.js — mesin perhitungan IPv4 untuk Dze Address.
 *
 * Semua logika di file ini murni (tidak bergantung pada React) supaya mudah
 * diuji. Alamat IPv4 disimpan sebagai angka 32-bit tanpa tanda (unsigned)
 * memakai operator `>>> 0`, karena operator bitwise JavaScript secara bawaan
 * menghasilkan angka bertanda (signed).
 */

export const IPV4_BITS = 32

/** Daftar blok privat sesuai RFC 1918. */
export const PRIVATE_BLOCKS = [
  { cidr: '10.0.0.0/8', base: '10.0.0.0', prefix: 8 },
  { cidr: '172.16.0.0/12', base: '172.16.0.0', prefix: 12 },
  { cidr: '192.168.0.0/16', base: '192.168.0.0', prefix: 16 },
]

/**
 * Rentang khusus yang bukan privat RFC 1918, tetapi punya peran istimewa.
 * Urutan penting: yang paling spesifik (prefix terpanjang) dicek lebih dulu.
 */
export const SPECIAL_RANGES = [
  {
    id: 'limited-broadcast',
    cidr: '255.255.255.255/32',
    base: '255.255.255.255',
    prefix: 32,
    label: 'Broadcast terbatas',
    short: 'Broadcast terbatas',
  },
  {
    id: 'loopback',
    cidr: '127.0.0.0/8',
    base: '127.0.0.0',
    prefix: 8,
    label: 'Loopback',
    short: 'Loopback',
  },
  {
    id: 'link-local',
    cidr: '169.254.0.0/16',
    base: '169.254.0.0',
    prefix: 16,
    label: 'Link-local (APIPA)',
    short: 'Link-local',
  },
  {
    id: 'cgnat',
    cidr: '100.64.0.0/10',
    base: '100.64.0.0',
    prefix: 10,
    label: 'CGNAT / Shared Address Space',
    short: 'CGNAT',
  },
  {
    id: 'documentation-1',
    cidr: '192.0.2.0/24',
    base: '192.0.2.0',
    prefix: 24,
    label: 'Dokumentasi (RFC 5737)',
    short: 'Dokumentasi',
  },
  {
    id: 'documentation-2',
    cidr: '198.51.100.0/24',
    base: '198.51.100.0',
    prefix: 24,
    label: 'Dokumentasi (RFC 5737)',
    short: 'Dokumentasi',
  },
  {
    id: 'documentation-3',
    cidr: '203.0.113.0/24',
    base: '203.0.113.0',
    prefix: 24,
    label: 'Dokumentasi (RFC 5737)',
    short: 'Dokumentasi',
  },
  {
    id: 'benchmark',
    cidr: '198.18.0.0/15',
    base: '198.18.0.0',
    prefix: 15,
    label: 'Benchmark jaringan (RFC 2544)',
    short: 'Benchmark',
  },
  {
    id: 'multicast',
    cidr: '224.0.0.0/4',
    base: '224.0.0.0',
    prefix: 4,
    label: 'Multicast (Kelas D)',
    short: 'Multicast',
  },
  {
    id: 'reserved',
    cidr: '240.0.0.0/4',
    base: '240.0.0.0',
    prefix: 4,
    label: 'Eksperimental / cadangan (Kelas E)',
    short: 'Eksperimental',
  },
  {
    id: 'this-network',
    cidr: '0.0.0.0/8',
    base: '0.0.0.0',
    prefix: 8,
    label: 'Jaringan "ini" (0.0.0.0/8)',
    short: '0.0.0.0/8',
  },
]

/** Definisi kelas IP klasik (classful) berdasarkan oktet pertama. */
export const IP_CLASSES = {
  A: {
    letter: 'A',
    range: '0–127',
    rangeLabel: '0.0.0.0 – 127.255.255.255',
    prefixBits: '0',
    defaultPrefix: 8,
    defaultMask: '255.0.0.0',
    summary: 'Jaringan sangat besar, dipakai oleh sedikit organisasi raksasa.',
    note: 'Oktet pertama 0 dan 127 dipakai untuk keperluan khusus, sehingga praktiknya Kelas A yang umum adalah 1–126.',
  },
  B: {
    letter: 'B',
    range: '128–191',
    rangeLabel: '128.0.0.0 – 191.255.255.255',
    prefixBits: '10',
    defaultPrefix: 16,
    defaultMask: '255.255.0.0',
    summary: 'Jaringan menengah sampai besar.',
    note: 'Dua bit pertama selalu 10.',
  },
  C: {
    letter: 'C',
    range: '192–223',
    rangeLabel: '192.0.0.0 – 223.255.255.255',
    prefixBits: '110',
    defaultPrefix: 24,
    defaultMask: '255.255.255.0',
    summary: 'Jaringan kecil, Cocok untuk kantor kecil, lab, atau jaringan rumah.',
    note: 'Tiga bit pertama selalu 110.',
  },
  D: {
    letter: 'D',
    range: '224–239',
    rangeLabel: '224.0.0.0 – 239.255.255.255',
    prefixBits: '1110',
    defaultPrefix: null,
    defaultMask: null,
    summary: 'Multicast: satu paket dikirim ke banyak penerima sekaligus.',
    note: 'Kelas D tidak dipakai untuk alamat host biasa.',
  },
  E: {
    letter: 'E',
    range: '240–255',
    rangeLabel: '240.0.0.0 – 255.255.255.255',
    prefixBits: '1111',
    defaultPrefix: null,
    defaultMask: null,
    summary: 'Eksperimental dan cadangan, tidak untuk jaringan umum.',
    note: 'Kelas E dicadangkan untuk penelitian dan pengembangan.',
  },
}

// ---------------------------------------------------------------------------
// Konversi angka & biner
// ---------------------------------------------------------------------------

/** Ubah 4 oktet [a, b, c, d] menjadi satu angka 32-bit unsigned. */
export function ipToInt(octets) {
  return (
    (((octets[0] << 24) | (octets[1] << 16) | (octets[2] << 8) | octets[3]) >>>
      0) >>>
    0
  )
}

/** Ubah angka 32-bit unsigned menjadi 4 oktet. */
export function intToOctets(value) {
  const n = Number(value) >>> 0
  return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]
}

/** Ubah angka 32-bit unsigned menjadi string IPv4 dotted-decimal. */
export function intToIp(value) {
  return intToOctets(value).join('.')
}

/** Ubah angka 0–255 menjadi string biner 8 digit, misalnya 192 -> "11000000". */
export function byteToBits(byte) {
  return (Number(byte) & 255).toString(2).padStart(8, '0')
}

/** Ubah satu angka 32-bit unsigned menjadi string biner 32 digit. */
export function intToBinary(value) {
  return (Number(value) >>> 0).toString(2).padStart(IPV4_BITS, '0')
}

/** Pecah angka 32-bit menjadi biner per oktet: ["11000000", ...]. */
export function intToBitOctets(value) {
  return intToOctets(value).map(byteToBits)
}

/**
 * Panjang prefix (0–32) -> subnet mask 32-bit unsigned.
 * Kasus prefix 0 ditangani terpisah karena `x << 32` di JavaScript dianggap `x << 0`.
 */
export function prefixToMaskInt(prefix) {
  if (prefix === 0) return 0
  return (0xffffffff << (32 - prefix)) >>> 0
}

/** Panjang prefix -> wildcard mask 32-bit unsigned (kebalikan subnet mask). */
export function prefixToWildcardInt(prefix) {
  return (~prefixToMaskInt(prefix) >>> 0) >>> 0
}

/** Ubah subnet mask (4 oktet) menjadi panjang prefix, atau null bila tidak valid. */
export function maskOctetsToPrefix(octets) {
  const bits = octets.map(byteToBits).join('')
  // Mask yang sah selalu berupa deretan angka 1 lalu deretan angka 0.
  if (!/^1*0*$/.test(bits)) return null
  return bits.indexOf('0') === -1 ? 32 : bits.indexOf('0')
}

// ---------------------------------------------------------------------------
// Klasifikasi
// ---------------------------------------------------------------------------

/** Tentukan kelas IP klasik dari oktet pertama. */
export function getIpClass(firstOctet) {
  if (firstOctet <= 127) return 'A'
  if (firstOctet <= 191) return 'B'
  if (firstOctet <= 223) return 'C'
  if (firstOctet <= 239) return 'D'
  return 'E'
}

/** Apakah angka IP berada di dalam blok privat RFC 1918? */
export function findPrivateBlock(ipInt) {
  return (
    PRIVATE_BLOCKS.find(
      (block) =>
        ((ipInt & prefixToMaskInt(block.prefix)) >>> 0) ===
        ipToInt(block.base.split('.').map(Number)),
    ) ?? null
  )
}

/** Cari rentang khusus (loopback, link-local, dokumentasi, dll.) untuk sebuah IP. */
export function findSpecialRange(ipInt) {
  return (
    SPECIAL_RANGES.find(
      (range) =>
        ((ipInt & prefixToMaskInt(range.prefix)) >>> 0) ===
        ipToInt(range.base.split('.').map(Number)),
    ) ?? null
  )
}

// ---------------------------------------------------------------------------
// Perhitungan utama
// ---------------------------------------------------------------------------

/**
 * Hitung seluruh data subnet dari 4 oktet IP dan panjang prefix (0–32).
 * Melempar Error bila input tidak valid secara teknis (dipakai oleh test).
 */
export function calculateSubnet(octets, prefix) {
  if (!Array.isArray(octets) || octets.length !== 4) {
    throw new Error('IP harus terdiri dari 4 oktet.')
  }
  if (!Number.isInteger(prefix) || prefix < 0 || prefix > 32) {
    throw new Error('Prefix harus bilangan bulat 0–32.')
  }

  const ipInt = ipToInt(octets)
  const maskInt = prefixToMaskInt(prefix)
  const wildcardInt = prefixToWildcardInt(prefix)
  const networkInt = (ipInt & maskInt) >>> 0
  const broadcastInt = (networkInt | wildcardInt) >>> 0

  const totalHosts = 2 ** (IPV4_BITS - prefix)
  let usableHosts
  let firstUsableInt
  let lastUsableInt
  let hostRangeKind = 'standard'

  if (prefix === 31) {
    // RFC 3021: /31 dipakai untuk tautan point-to-point, kedua alamat bisa dipakai.
    usableHosts = 2
    firstUsableInt = networkInt
    lastUsableInt = broadcastInt
    hostRangeKind = 'rfc3021'
  } else if (prefix === 32) {
    // /32 adalah satu alamat host tunggal (host route).
    usableHosts = 1
    firstUsableInt = networkInt
    lastUsableInt = networkInt
    hostRangeKind = 'host-route'
  } else {
    // Aturan umum: network & broadcast tidak bisa dipakai host.
    usableHosts = totalHosts - 2
    firstUsableInt = networkInt + 1
    lastUsableInt = broadcastInt - 1
  }

  const classLetter = getIpClass(octets[0])
  const classInfo = IP_CLASSES[classLetter]
  const privateBlock = findPrivateBlock(ipInt)
  const specialRange = privateBlock ? null : findSpecialRange(ipInt)

  return {
    // Input
    ip: octets.join('.'),
    prefix,
    cidr: `${octets.join('.')}/${prefix}`,
    octets: [...octets],

    // Inti subnet
    network: intToIp(networkInt),
    broadcast: intToIp(broadcastInt),
    mask: intToIp(maskInt),
    wildcard: intToIp(wildcardInt),
    firstUsable: intToIp(firstUsableInt),
    lastUsable: intToIp(lastUsableInt),

    // Versi numerik (berguna untuk perhitungan lanjutan & penjelasan)
    ipInt,
    maskInt,
    wildcardInt,
    networkInt,
    broadcastInt,
    firstUsableInt,
    lastUsableInt,

    // Jumlah host
    totalHosts,
    usableHosts,
    networkBits: prefix,
    hostBits: IPV4_BITS - prefix,
    hostRangeKind,

    // Klasifikasi
    ipClass: classLetter,
    classInfo,
    ipType: privateBlock ? 'Privat' : 'Publik',
    privateBlock: privateBlock ? privateBlock.cidr : null,
    specialRange: specialRange
      ? {
          id: specialRange.id,
          cidr: specialRange.cidr,
          label: specialRange.label,
          short: specialRange.short,
        }
      : null,
  }
}

// ---------------------------------------------------------------------------
// Parser input yang ramah pemula
// ---------------------------------------------------------------------------

function fail(code, title, detail, example) {
  return { ok: false, error: { code, title, detail, ...(example ? { example } : {}) } }
}

/** Parse bagian beralamat titik, mis. "192.168.1.10" atau "255.255.255.0". */
function parseDotted(part, kind) {
  const label = kind === 'mask' ? 'Subnet mask' : 'Alamat IPv4'
  const text = part.trim()

  if (text.includes(':')) {
    return fail(
      'IPV6_NOT_SUPPORTED',
      'Sepertinya ini alamat IPv6',
      'Dze Address saat ini khusus IPv4. Gunakan format bertitik seperti 192.168.1.10/24.',
      '192.168.1.10/24',
    )
  }

  const pieces = text.split('.')
  if (pieces.length !== 4) {
    return fail(
      'DOTTED_PARTS',
      `${label} harus punya 4 oktet`,
      `Kamu memasukkan ${pieces.length} bagian. Format yang benar terdiri dari empat angka yang dipisahkan titik, misalnya ${
        kind === 'mask' ? '255.255.255.0' : '192.168.1.10'
      }.`,
      kind === 'mask' ? '255.255.255.0' : '192.168.1.10/24',
    )
  }

  const octets = []
  for (let i = 0; i < 4; i += 1) {
    const raw = pieces[i].trim()
    if (raw === '' || !/^\d+$/.test(raw)) {
      return fail(
        'OCTET_NOT_NUMBER',
        `Oktet ke-${i + 1} bukan angka yang benar`,
        `${label} hanya boleh berisi angka 0–255 di setiap oktet. Periksa kembali bagian "${
          raw || 'kosong'
        }".`,
        kind === 'mask' ? '255.255.255.0' : '192.168.1.10/24',
      )
    }
    const value = Number(raw)
    if (value > 255) {
      return fail(
        'OCTET_OUT_OF_RANGE',
        `Oktet ke-${i + 1} terlalu besar`,
        `Kamu menulis ${value}, padahal nilai paling besar untuk satu oktet adalah 255.`,
        kind === 'mask' ? '255.255.255.0' : '192.168.1.10/24',
      )
    }
    octets.push(value)
  }

  return { ok: true, octets }
}

/** Parse prefix angka ("24") atau subnet mask ("255.255.255.0") menjadi panjang prefix. */
function parseSuffix(suffix) {
  const text = suffix.trim()

  if (text === '') {
    return fail(
      'INCOMPLETE_PREFIX',
      'Prefix belum selesai ditulis',
      "Setelah tanda '/' tulis angka 0–32, misalnya /24, atau subnet mask seperti /255.255.255.0.",
      '192.168.1.10/24',
    )
  }

  // Prefix berupa angka, termasuk angka negatif agar pesannya lebih spesifik.
  if (/^-?\d+$/.test(text)) {
    const value = Number(text)
    if (value < 0 || value > 32) {
      return fail(
        'PREFIX_OUT_OF_RANGE',
        `Prefix /${value} di luar jangkauan`,
        'Panjang prefix IPv4 hanya boleh 0 sampai 32. Contoh yang benar: /24.',
        '192.168.1.10/24',
      )
    }
    return { ok: true, prefix: value }
  }

  // Selain angka, satu-satunya bentuk yang didukung adalah subnet mask bertitik.
  if (text.includes('.')) {
    const maskResult = parseDotted(text, 'mask')
    if (!maskResult.ok) return maskResult

    const prefix = maskOctetsToPrefix(maskResult.octets)
    if (prefix === null) {
      const binary = maskResult.octets.map(byteToBits).join('.')
      return fail(
        'INVALID_MASK',
        'Subnet mask tidak berurutan',
        `Biner mask yang kamu tulis adalah ${binary}. Angka 1 harus berderet di depan, baru diikuti 0. Contoh yang benar: 255.255.255.0.`,
        '192.168.1.10/255.255.255.0',
      )
    }
    return { ok: true, prefix }
  }

  return fail(
    'INVALID_PREFIX_FORMAT',
    'Prefix belum dikenali',
    "Setelah tanda '/' tulis angka 0–32 atau subnet mask seperti 255.255.255.0.",
    '192.168.1.10/24',
  )
}

/**
 * Parse satu input pengguna. Format yang diterima:
 *   - "192.168.1.10/24"               (CIDR)
 *   - "192.168.1.10 / 24"             (spasi di sekitar garis miring boleh)
 *   - "192.168.1.10/255.255.255.0"    (IP + subnet mask)
 *   - "192.168.1.10 255.255.255.0"    (IP + mask dipisah spasi)
 *   - "192.168.1.10 24"               (IP + prefix dipisah spasi)
 *
 * Hasil selalu berbentuk { ok: true, data } atau { ok: false, error }.
 */
export function parseInput(raw) {
  if (typeof raw !== 'string' || raw.trim() === '') {
    return fail(
      'EMPTY',
      'Alamat IP masih kosong',
      'Ketik alamat IPv4 lengkap, misalnya 192.168.1.10/24 atau 192.168.1.10/255.255.255.0.',
      '192.168.1.10/24',
    )
  }

  // Rapikan spasi: "192.168.1.10  /  24" menjadi "192.168.1.10/24".
  const compact = raw.trim().replace(/\s*\/\s*/g, '/').replace(/\s+/g, ' ')

  let ipPart
  let suffix = null

  if (compact.includes('/')) {
    const parts = compact.split('/')
    if (parts.length > 2) {
      return fail(
        'TOO_MANY_SEPARATORS',
        'Terlalu banyak tanda garis miring',
        "Gunakan satu garis miring saja, misalnya 192.168.1.10/24 atau 192.168.1.10/255.255.255.0.",
        '192.168.1.10/24',
      )
    }
    ipPart = parts[0].trim()
    suffix = parts[1].trim()

    if (/\s/.test(ipPart) || /\s/.test(suffix)) {
      return fail(
        'UNEXPECTED_SPACE',
        'Format alamat belum tepat',
        'Jika memakai garis miring, jangan ada bagian tambahan setelah prefix. Contoh: 192.168.1.10/24.',
        '192.168.1.10/24',
      )
    }
  } else {
    const parts = compact.split(' ')
    if (parts.length === 1) {
      ipPart = parts[0]
    } else if (parts.length === 2) {
      ipPart = parts[0]
      suffix = parts[1]
    } else {
      return fail(
        'UNEXPECTED_SPACE',
        'Format alamat belum tepat',
        'Gunakan satu alamat IP diikuti prefix atau subnet mask, misalnya 192.168.1.10/24 atau 192.168.1.10 255.255.255.0.',
        '192.168.1.10/24',
      )
    }
  }

  const ipResult = parseDotted(ipPart, 'ip')
  if (!ipResult.ok) return ipResult

  const normalizedIp = ipResult.octets.join('.')

  if (suffix === null) {
    return fail(
      'MISSING_PREFIX',
      'Prefix subnet belum ada',
      `Alamat IP-nya sudah benar. Tinggal tambahkan '/' dan panjang prefix, misalnya /24, atau subnet mask seperti 255.255.255.0.`,
      `${normalizedIp}/24`,
    )
  }

  const suffixResult = parseSuffix(suffix)
  if (!suffixResult.ok) return suffixResult

  return { ok: true, data: calculateSubnet(ipResult.octets, suffixResult.prefix) }
}
