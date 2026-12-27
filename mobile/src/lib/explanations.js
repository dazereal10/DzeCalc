/**
 * explanations.js — "otak" konten Click-to-Learn.
 *
 * Setiap fungsi di sini menerima hasil perhitungan subnet (data) dan
 * mengembalikan konten penjelasan yang dihitung dari angka pengguna saat itu:
 *   - concept  : kenapa hasilnya seperti itu (bahasa sederhana)
 *   - analogy  : perumpamaan sehari-hari
 *   - steps    : langkah hitung + data visual untuk komponen drawer
 *   - takeaway : kesimpulan singkat
 *
 * Tidak ada angka contoh yang di-hardcode. Semua angka berasal dari `data`.
 */

import { formatNumber } from './format.js'
import {
  IP_CLASSES,
  byteToBits,
  intToBinary,
  intToBitOctets,
  intToOctets,
} from './subnet.js'

// ---------------------------------------------------------------------------
// Pembantu kecil
// ---------------------------------------------------------------------------

function octetRole(index, prefix) {
  const start = index * 8
  const end = start + 8
  if (prefix >= end) return 'jaringan'
  if (prefix <= start) return 'host'
  return 'campuran'
}

/** Baris oktet untuk visual "octets": [{ decimal, bits, role }]. */
function octetRows(valueInt, prefix) {
  return intToOctets(valueInt).map((decimal, index) => ({
    decimal,
    bits: byteToBits(decimal),
    role: octetRole(index, prefix),
  }))
}

/** "192 = 128 + 64" untuk menjelaskan konversi desimal ke biner. */
function weightFormula(octet) {
  const weights = [128, 64, 32, 16, 8, 4, 2, 1]
  const bits = byteToBits(octet)
  const active = weights.filter((_, index) => bits[index] === '1')
  return `${octet} = ${active.length ? active.join(' + ') : '0'}`
}

/** Ubah 32 bit menjadi 4 kelompok 8 bit yang dipisah titik untuk teks. */
function dottedBits(valueInt) {
  return intToBitOctets(valueInt).join('.')
}

/** Visual baris bit untuk operasi AND / OR / NOT. */
function bitOp(rows, prefix, caption) {
  return { type: 'bit-op', rows, splitAt: prefix, caption }
}

function splitText(data) {
  if (data.prefix === 0) {
    return 'Karena prefix /0, tidak ada bit jaringan; seluruh 32 bit adalah bit host.'
  }
  if (data.hostBits === 0) {
    return 'Karena prefix /32, seluruh 32 bit adalah bit jaringan; tidak ada bit host yang tersisa.'
  }
  return `${data.prefix} bit pertama adalah bagian jaringan, dan ${data.hostBits} bit terakhir adalah bagian host.`
}

// ---------------------------------------------------------------------------
// 1. Network Address
// ---------------------------------------------------------------------------

function explainNetwork(data) {
  const { ip, mask, prefix, network, wildcard, broadcast } = data

  return {
    analogy: {
      label: 'Analogi',
      text: 'Network address itu seperti nomor gang perumahan. Semua rumah di gang yang sama punya awalan nomor yang sama — itulah identitas jaringannya.',
    },
    concept: [
      `Network address adalah alamat paling pertama dalam sebuah blok subnet. Alamat ini menjadi "nama" jaringan, bukan alamat yang dipasang ke komputer.`,
      `Untuk menemukannya, IP kamu di-AND-kan dengan subnet mask. Operasi AND artinya: dua bit harus sama-sama 1 supaya hasilnya 1; kombinasi lain menghasilkan 0. Dengan begitu, bit host dipaksa menjadi 0.`,
    ],
    steps: [
      {
        title: 'Tulis IP dan subnet mask dalam biner',
        body: `IP ${ip} terdiri dari 32 bit. Subnet mask ${mask} juga 32 bit, dengan ${prefix} angka 1 di depan sebagai penanda bagian jaringan. ${splitText(
          data,
        )}`,
        visual: bitOp(
          [
            { label: 'IP', bits: intToBinary(data.ipInt), kind: 'ip' },
            { label: 'Mask', bits: intToBinary(data.maskInt), kind: 'mask', join: 'AND' },
            { label: 'Network', bits: intToBinary(data.networkInt), kind: 'network', join: '=' },
          ],
          prefix,
          '1 AND 1 = 1. Selain itu (1 AND 0, 0 AND 1, 0 AND 0) hasilnya 0.',
        ),
      },
      {
        title: 'Kelompokkan 8 bit per oktet, lalu baca desimalnya',
        body: `Hasil AND tadi masih berupa 32 bit. Kelompokkan menjadi 4 oktet, lalu ubah setiap oktet menjadi angka desimal 0–255.`,
        visual: {
          type: 'formula',
          lines: intToOctets(data.networkInt).map((octet, index) => ({
            expression: `${intToBitOctets(data.networkInt)[index]}₂  →  ${weightFormula(octet)}`,
            result: String(octet),
          })),
        },
      },
      {
        title: 'Pastikan IP kamu memang berada di blok ini',
        body:
          data.ipInt === data.networkInt
            ? `IP yang kamu masukkan (${ip}) sama persis dengan network address-nya. Itu wajar, misalnya pada /31 atau ketika kamu memang mengetik alamat network.`
            : `IP aslimu (${ip}) masih berada di rentang ${network} – ${broadcast}, jadi ia termasuk host di jaringan ini. Alamat ${network} sendiri tidak dipakai sebagai alamat perangkat pada subnet standar.`,
      },
    ],
    takeaway: `${ip} AND ${mask} = ${network}. Inilah alamat pertama di blok /${prefix}, dengan wildcard ${wildcard} sebagai penanda sisa bit host.`,
  }
}

// ---------------------------------------------------------------------------
// 2. Broadcast Address
// ---------------------------------------------------------------------------

function explainBroadcast(data) {
  const { prefix, network, wildcard, broadcast, mask } = data

  return {
    analogy: {
      label: 'Analogi',
      text: 'Broadcast seperti pengumuman lewat toa ke semua rumah di gang yang sama. Satu paket dikirim, semua perangkat di blok itu menerimanya.',
    },
    concept: [
      `Broadcast address adalah alamat paling terakhir dalam sebuah blok subnet. Semua bit host-nya dibuat 1, sehingga alamat ini mewakili "semua perangkat" di jaringan tersebut.`,
      `Cara menghitungnya: OR-kan network address dengan wildcard mask. OR menghasilkan 1 jika minimal satu bit bernilai 1. Karena wildcard berisi 1 di posisi bit host, semua bit host pada hasil akhirnya menjadi 1.`,
    ],
    steps: [
      {
        title: 'Siapkan network address dan wildcard mask',
        body: `Network address ${network} punya bit host 0. Wildcard mask ${wildcard} adalah kebalikan subnet mask ${mask}: bit host-nya bernilai ${data.hostBits > 0 ? '1' : '0 semua karena /32'}, sehingga siap "menyalakan" seluruh bit host.`,
        visual: bitOp(
          [
            { label: 'Network', bits: intToBinary(data.networkInt), kind: 'network' },
            { label: 'Wildcard', bits: intToBinary(data.wildcardInt), kind: 'wildcard', join: 'OR' },
            { label: 'Broadcast', bits: intToBinary(data.broadcastInt), kind: 'broadcast', join: '=' },
          ],
          prefix,
          'Bit host pada hasil OR semuanya menjadi 1; bit jaringan mengikuti network address.',
        ),
      },
      {
        title: 'Baca hasilnya dalam desimal',
        body: 'Kelompokkan 32 bit hasil OR menjadi 4 oktet, lalu konversi tiap oktet ke desimal seperti biasa.',
        visual: {
          type: 'formula',
          lines: intToOctets(data.broadcastInt).map((octet, index) => ({
            expression: `${intToBitOctets(data.broadcastInt)[index]}₂  →  ${weightFormula(octet)}`,
            result: String(octet),
          })),
        },
      },
      {
        title: 'Cek hubungannya dengan blok jaringan',
        body: `Dalam bilangan bulat, ${network} OR ${wildcard} = ${broadcast}. Alamat ini menjadi batas akhir blok /${prefix}. Pada subnet standar, broadcast tidak boleh dipasang ke perangkat karena dipakai untuk mengirim pesan ke semua host sekaligus.`,
      },
    ],
    takeaway: `${network} OR ${wildcard} = ${broadcast}. Pada /31 alamat ini justru bisa dipakai (RFC 3021), dan pada /32 broadcast sama dengan alamat satu-satunya.`,
  }
}

// ---------------------------------------------------------------------------
// 3. Subnet Mask
// ---------------------------------------------------------------------------

function explainSubnetMask(data) {
  const { prefix, mask, hostBits, ip } = data

  return {
    analogy: {
      label: 'Analogi',
      text: 'Subnet mask seperti pagar pembatas di antara nomor gang dan nomor rumah. Pagar (bit 1) mengunci bagian jaringan; ruang bebas (bit 0) membolehkan nomor rumah berubah-ubah.',
    },
    concept: [
      `Subnet mask adalah pola 32 bit yang membagi alamat IP menjadi dua wilayah: bit jaringan dan bit host. Di mask, bit jaringan selalu 1 dan bit host selalu 0.`,
      `Panjang prefix (/${prefix}) adalah jumlah bit 1 tersebut. Mask yang sah selalu berbentuk deretan 1 di depan lalu deretan 0 sampai habis — tidak boleh ada 1 setelah 0.`,
    ],
    steps: [
      {
        title: `Tulis /${prefix} sebagai ${prefix} angka 1`,
        body: `Prefix /${prefix} berarti ${prefix} bit pertama adalah milik jaringan. Di subnet mask, ${prefix} bit itu ditulis 1, lalu ${hostBits} bit sisanya ditulis 0.`,
        visual: bitOp(
          [{ label: `Mask /${prefix}`, bits: intToBinary(data.maskInt), kind: 'mask' }],
          prefix,
          `${prefix} bit bernilai 1 (hijau) dan ${hostBits} bit bernilai 0 (redup).`,
        ),
      },
      {
        title: 'Kelompokkan menjadi 4 oktet lalu konversi ke desimal',
        body: 'Setiap 8 bit menjadi satu angka. Di bawah ini hasil konversi mask kamu:',
        visual: {
          type: 'octets',
          mode: 'mask',
          rows: octetRows(data.maskInt, prefix),
          splitAt: prefix,
          caption: `Jumlah bit 1 = ${prefix}, jadi subnet mask ${mask} setara dengan /${prefix}.`,
        },
      },
      {
        title: 'Uji mask dengan IP kamu',
        body: `Mask ${mask} bekerja dengan cara menahan bit jaringan dan mengabaikan bit host. Karena IP ${ip} punya ${hostBits} bit host, blok ini bisa menampung ${formatNumber(
          data.totalHosts,
        )} alamat. Kalau kamu menemui mask seperti 255.0.255.0, itu tidak sah karena pola 1-nya terputus oleh 0.`,
        visual: {
          type: 'formula',
          lines: [
            { expression: 'Jumlah bit 1', result: `${prefix} → /${prefix}` },
            { expression: 'Jumlah bit 0', result: `${hostBits} bit host` },
            { expression: 'Total bit', result: '32 bit' },
          ],
        },
      },
    ],
    takeaway: `/${prefix} selalu berarti ${prefix} bit 1 di depan, dan dalam desimal menjadi ${mask}.`,
  }
}

// ---------------------------------------------------------------------------
// 4. Wildcard Mask
// ---------------------------------------------------------------------------

function explainWildcard(data) {
  const { prefix, mask, wildcard, network, broadcast } = data

  return {
    analogy: {
      label: 'Analogi',
      text: 'Kalau subnet mask adalah cetakan, wildcard adalah kebalikannya. Bagian yang "dikunci" mask menjadi 0, dan bagian yang "bebas berubah" menjadi 1.',
    },
    concept: [
      'Wildcard mask adalah kebalikan bit-per-bit dari subnet mask (operasi NOT). Fungsi praktisnya: menunjukkan bit mana yang boleh berubah saat kita mencocokkan alamat.',
      'Wildcard sering dipakai di aturan firewall/ACL dan untuk mencari broadcast address. Nilainya selalu subnet mask di-XOR dengan 255.255.255.255, atau sama dengan NOT mask.',
    ],
    steps: [
      {
        title: 'Balik setiap bit subnet mask',
        body: `Subnet mask ${mask} punya ${prefix} bit 1 di depan dan ${data.hostBits} bit 0 di belakang. Balik semuanya: bit 1 menjadi 0, bit 0 menjadi 1.`,
        visual: bitOp(
          [
            { label: 'Mask', bits: intToBinary(data.maskInt), kind: 'mask' },
            { label: 'Wildcard', bits: intToBinary(data.wildcardInt), kind: 'wildcard', join: 'BALIK' },
          ],
          prefix,
          'Setiap 1 pada mask berubah menjadi 0, dan setiap 0 berubah menjadi 1.',
        ),
      },
      {
        title: 'Konversi tiap oktet ke desimal',
        body: 'Kelompokkan hasil pembalikan menjadi 4 oktet, lalu ubah ke desimal. Inilah wildcard mask kamu:',
        visual: {
          type: 'formula',
          lines: intToOctets(data.wildcardInt).map((octet, index) => ({
            expression: `${intToBitOctets(data.wildcardInt)[index]}₂  →  ${weightFormula(octet)}`,
            result: String(octet),
          })),
        },
      },
      {
        title: 'Lihat gunanya saat mencari broadcast',
        body: `Dengan wildcard ${wildcard}, kita tahu bit host yang boleh berubah berjumlah ${data.hostBits}. OR-kan wildcard dengan network ${network}, maka semua bit host menyala menjadi 1 dan menghasilkan broadcast ${broadcast}.`,
        visual: {
          type: 'formula',
          lines: [
            { expression: `${network} OR ${wildcard}`, result: `= ${broadcast}` },
            { expression: `255.255.255.255 − ${mask}`, result: `= ${wildcard}` },
          ],
        },
      },
    ],
    takeaway: `Wildcard = kebalikan subnet mask. Untuk /${prefix}, mask ${mask} berpasangan dengan wildcard ${wildcard}.`,
  }
}

// ---------------------------------------------------------------------------
// 5. Total Hosts
// ---------------------------------------------------------------------------

function explainTotalHosts(data) {
  const { prefix, hostBits, totalHosts } = data
  const totalText = formatNumber(totalHosts)

  let stepThreeBody
  if (data.hostBits === 0) {
    stepThreeBody =
      'Karena tidak ada bit host yang tersisa, hanya ada satu kombinasi: alamat itu sendiri.'
  } else if (data.prefix === 31) {
    stepThreeBody =
      'Dua alamat ini biasanya yaitu network dan broadcast. Namun untuk /31, RFC 3021 mengizinkan keduanya dipakai sebagai tautan point-to-point.'
  } else {
    stepThreeBody = `Dari ${totalText} alamat tersebut, alamat pertama (${data.network}) adalah network address dan alamat terakhir (${data.broadcast}) adalah broadcast address. Karena itu jumlah yang bisa dipakai perangkat adalah ${formatNumber(
      data.usableHosts,
    )} alamat.`
  }

  return {
    analogy: {
      label: 'Analogi',
      text: `Bayangkan ${hostBits} bit host sebagai ${hostBits} saklar lampu. Tiap saklar punya 2 posisi (0 atau 1), jadi total kombinasi nyala-matinya adalah 2 pangkat ${hostBits}.`,
    },
    concept: [
      'Total hosts adalah banyaknya alamat dalam satu blok subnet, termasuk network address dan broadcast address. Angka ini ditentukan oleh sisa bit host.',
      'Alamat IPv4 panjangnya 32 bit. Bit yang tidak dipakai prefix akan menjadi bit host. Setiap bit host punya 2 kemungkinan (0 atau 1), sehingga total kombinasi = 2 pangkat jumlah bit host.',
    ],
    steps: [
      {
        title: 'Hitung sisa bit host',
        body: `Alamat IPv4 totalnya 32 bit. Prefix /${prefix} memakai ${prefix} bit untuk bagian jaringan, sisanya untuk host.`,
        visual: {
          type: 'formula',
          lines: [
            { expression: `32 − ${prefix}`, result: `${hostBits} bit host` },
            { expression: `Prefix /${prefix}`, result: `${prefix} bit jaringan` },
          ],
        },
      },
      {
        title: 'Hitung 2 pangkat jumlah bit host',
        body: `Setiap bit host punya dua kemungkinan. Kalikan 2 sebanyak ${hostBits} kali, atau langsung pakai 2 pangkat ${hostBits}.`,
        visual: {
          type: 'formula',
          lines: [
            { expression: `2^(32 − ${prefix}) = 2^${hostBits}`, result: `${totalText} alamat` },
            {
              expression: 'Total hosts',
              result: formatNumber(totalHosts),
            },
          ],
        },
      },
      {
        title: 'Pahami isi total tersebut',
        body: stepThreeBody,
      },
    ],
    takeaway: `Total hosts = 2^${hostBits} = ${totalText} alamat. Setelah dikurangi network dan broadcast (bila berlaku), tersisa ${formatNumber(
      data.usableHosts,
    )} usable hosts.`,
  }
}

// ---------------------------------------------------------------------------
// 6. Usable Hosts
// ---------------------------------------------------------------------------

function explainUsableHosts(data) {
  const { prefix, hostBits, totalHosts, usableHosts, network, broadcast } = data
  const totalText = formatNumber(totalHosts)
  const usableText = formatNumber(usableHosts)

  let steps

  if (data.hostRangeKind === 'rfc3021') {
    steps = [
      {
        title: 'Kenali kasus khusus /31',
        body: `Prefix /31 hanya menyisakan ${hostBits} bit host, sehingga totalnya 2 alamat: ${network} dan ${broadcast}. Dalam aturan umum dua alamat ini akan terbuang, tetapi RFC 3021 mengizinkan /31 dipakai untuk tautan point-to-point antar-router.`,
        visual: {
          type: 'formula',
          lines: [
            { expression: 'Total alamat /31', result: '2 alamat' },
            { expression: 'Dikurangi network & broadcast', result: '0 (RFC 3021)' },
            { expression: 'Usable hosts', result: '2 alamat' },
          ],
        },
      },
      {
        title: 'Gunakan keduanya sebagai host',
        body: `Karena tidak ada alamat yang dibuang, host pertama adalah ${data.firstUsable} dan host terakhir ${data.lastUsable}. Keduanya sah dipakai sebagai ujung tautan point-to-point.`,
      },
    ]
  } else if (data.hostRangeKind === 'host-route') {
    steps = [
      {
        title: 'Kenali kasus khusus /32',
        body: `Prefix /32 tidak menyisakan bit host sama sekali (${hostBits} bit host). Blok ini hanya berisi satu alamat, yaitu ${data.ip}, dan biasa dipakai untuk host route atau alamat satu perangkat.`,
        visual: {
          type: 'formula',
          lines: [
            { expression: 'Total alamat /32', result: '1 alamat' },
            { expression: 'Dikurangi network & broadcast', result: '0 (tidak berlaku)' },
            { expression: 'Usable hosts', result: '1 alamat' },
          ],
        },
      },
      {
        title: 'Satu alamat, satu host',
        body: `Alamat ${data.ip} berlaku sekaligus sebagai network, host, dan broadcast. Itulah sebabnya usable hosts untuk /32 adalah 1, bukan 0.`,
      },
    ]
  } else {
    steps = [
      {
        title: 'Mulai dari total hosts',
        body: `Blok /${prefix} punya ${hostBits} bit host, sehingga totalnya 2^${hostBits} = ${totalText} alamat.`,
        visual: {
          type: 'formula',
          lines: [
            { expression: `2^(32 − ${prefix})`, result: `${totalText} alamat` },
            { expression: `Alamat network`, result: network },
            { expression: `Alamat broadcast`, result: broadcast },
          ],
        },
      },
      {
        title: 'Kurangi 2 alamat yang tidak bisa dipakai host',
        body: `Alamat pertama (${network}) adalah network address dan alamat terakhir (${broadcast}) adalah broadcast address. Keduanya bukan untuk perangkat, jadi kurangi total dengan 2.`,
        visual: {
          type: 'formula',
          lines: [
            {
              expression: `${totalText} − 2`,
              result: `${usableText} usable hosts`,
            },
          ],
        },
      },
      {
        title: 'Cocokkan dengan rentang host',
        body: `Hitung mundur dari ${data.firstUsable} sampai ${data.lastUsable}. Jumlah alamat dalam rentang itu tepat ${usableText}, sama dengan hasil pengurangan tadi.`,
        visual: {
          type: 'formula',
          lines: [
            { expression: 'Host pertama', result: data.firstUsable },
            { expression: 'Host terakhir', result: data.lastUsable },
            { expression: 'Jumlah host', result: usableText },
          ],
        },
      },
    ]
  }

  return {
    analogy: {
      label: 'Analogi',
      text: 'Dari sekotak kursi, kursi pertama dipakai sebagai papan nama gang dan kursi terakhir untuk pengeras suara. Kursi yang benar-benar bisa diduduki adalah sisanya.',
    },
    concept: [
      'Usable hosts adalah jumlah alamat yang benar-benar bisa dipasang ke perangkat seperti komputer, printer, atau ponsel.',
      'Pada subnet biasa, network address dan broadcast address tidak bisa dipakai host, sehingga rumusnya 2^(32 − prefix) − 2. Ada dua pengecualian penting: /31 (RFC 3021) dan /32.',
    ],
    steps,
    takeaway:
      data.hostRangeKind === 'standard'
        ? `Usable hosts = 2^${hostBits} − 2 = ${usableText} alamat.`
        : data.hostRangeKind === 'rfc3021'
          ? 'Khusus /31: kedua alamat bisa dipakai, jadi usable hosts = 2.'
          : 'Khusus /32: satu alamat untuk satu host, jadi usable hosts = 1.',
  }
}

// ---------------------------------------------------------------------------
// 7. IP Host Range
// ---------------------------------------------------------------------------

function explainHostRange(data) {
  const {
    hostRangeKind,
    network,
    broadcast,
    networkInt,
    broadcastInt,
    firstUsable,
    lastUsable,
    firstUsableInt,
    lastUsableInt,
    usableHosts,
    prefix,
  } = data
  const usableText = formatNumber(usableHosts)

  let steps

  if (hostRangeKind === 'standard') {
    steps = [
      {
        title: 'Host pertama = network address + 1',
        body: `Network address ${network} tidak dipakai host. Maka host pertama adalah alamat tepat setelahnya: ${networkInt} + 1 = ${firstUsableInt}, yaitu ${firstUsable}.`,
        visual: {
          type: 'formula',
          lines: [
            { expression: 'Network address', result: network },
            { expression: `${networkInt} + 1`, result: `${firstUsableInt} → ${firstUsable}` },
          ],
        },
      },
      {
        title: 'Host terakhir = broadcast address − 1',
        body: `Broadcast address ${broadcast} juga tidak dipakai host. Maka host terakhir adalah alamat tepat sebelumnya: ${broadcastInt} − 1 = ${lastUsableInt}, yaitu ${lastUsable}.`,
        visual: {
          type: 'formula',
          lines: [
            { expression: 'Broadcast address', result: broadcast },
            { expression: `${broadcastInt} − 1`, result: `${lastUsableInt} → ${lastUsable}` },
          ],
        },
      },
      {
        title: 'Hitung jumlah alamat dalam rentang',
        body: `Rentang ${firstUsable} sampai ${lastUsable} bisa dihitung dengan mengurangi alamat terakhir dengan alamat pertama, lalu ditambah 1. Hasilnya ${usableText} alamat yang siap dipakai perangkat.`,
        visual: {
          type: 'formula',
          lines: [
            {
              expression: `${lastUsableInt} − ${firstUsableInt} + 1`,
              result: `${usableText} host`,
            },
          ],
        },
      },
    ]
  } else if (hostRangeKind === 'rfc3021') {
    steps = [
      {
        title: 'Kenali kasus khusus /31 (RFC 3021)',
        body: `Pada /${prefix}, network address ${network} dan broadcast address ${broadcast} keduanya boleh dipakai sebagai host karena hanya ada dua alamat dalam blok ini.`,
        visual: {
          type: 'formula',
          lines: [
            { expression: 'Network address', result: network },
            { expression: 'Broadcast address', result: broadcast },
            { expression: 'Keduanya dipakai sebagai', result: 'tautan point-to-point' },
          ],
        },
      },
      {
        title: 'Tulis rentang host-nya',
        body: `Host pertama adalah ${firstUsable} dan host terakhir adalah ${lastUsable}. Jumlahnya ${usableText} alamat.`,
        visual: {
          type: 'formula',
          lines: [
            { expression: `${lastUsableInt} − ${firstUsableInt} + 1`, result: `${usableText} host` },
          ],
        },
      },
    ]
  } else {
    steps = [
      {
        title: 'Kenali kasus khusus /32',
        body: `Pada /${prefix}, tidak ada bit host yang tersisa. Alamat ${data.ip} menjadi network, host, sekaligus broadcast.`,
        visual: {
          type: 'formula',
          lines: [
            { expression: 'Network address', result: network },
            { expression: 'Host pertama', result: firstUsable },
            { expression: 'Host terakhir', result: lastUsable },
          ],
        },
      },
      {
        title: 'Hanya satu alamat',
        body: `Karena ${firstUsable} dan ${lastUsable} menunjuk alamat yang sama, rentang host hanya berisi ${usableText} alamat.`,
      },
    ]
  }

  return {
    analogy: {
      label: 'Analogi',
      text: 'Bayangkan blok subnet sebagai deretan nomor rumah. Nomor pertama dipakai untuk nama gang, nomor terakhir untuk pengeras suara. Rentang host adalah nomor rumah yang benar-benar bisa dihuni.',
    },
    concept: [
      'IP host range adalah daftar alamat yang bisa dipasang ke perangkat di dalam subnet: dimulai dari host pertama dan berakhir di host terakhir.',
      'Pada subnet standar, host pertama adalah network + 1 dan host terakhir adalah broadcast − 1. Untuk /31 dan /32, aturan khusus berlaku.',
    ],
    steps,
    takeaway: `Host range /${prefix}: ${firstUsable} – ${lastUsable} (${usableText} alamat).`,
  }
}

// ---------------------------------------------------------------------------
// 8. IP Class
// ---------------------------------------------------------------------------

function explainIpClass(data) {
  const { ip, ipClass, classInfo, prefix, specialRange } = data
  const firstOctet = data.octets[0]

  const classNote =
    ipClass === 'A'
      ? 'Perhatikan bahwa 0.x.x.x dan 127.x.x.x berada di rentang Kelas A tetapi dipakai untuk keperluan khusus. Alamat loopback 127.x.x.x, misalnya, menunjuk ke komputer itu sendiri.'
      : ipClass === 'B'
        ? 'Dua bit pertama Kelas B selalu 10, sehingga oktet pertamanya bergerak dari 128 sampai 191.'
        : ipClass === 'C'
          ? 'Tiga bit pertama Kelas C selalu 110, sehingga oktet pertamanya bergerak dari 192 sampai 223.'
          : ipClass === 'D'
            ? 'Kelas D tidak punya subnet mask bawaan karena tidak dipakai untuk host biasa — rentang ini untuk multicast.'
            : 'Kelas E dicadangkan untuk eksperimen dan pengembangan, sehingga tidak dipakai untuk alamat host di internet.'

  return {
    analogy: {
      label: 'Analogi',
      text: 'Kelas IP seperti golongan rumah berdasarkan nomor depan: 0–127 golongan A, 128–191 golongan B, dan seterusnya. Golongan ini ditentukan hanya dari oktet pertama.',
    },
    concept: [
      'Kelas IP adalah pengelompokan alamat gaya lama (classful). Setiap kelas punya rentang oktet pertama dan subnet mask bawaan sendiri.',
      'Penting: kelas ditentukan dari oktet pertama alamat IP, bukan dari prefix CIDR yang sedang dipakai. Jadi 192.168.1.10/26 tetap Kelas C meskipun prefix-nya /26, bukan /24.',
    ],
    steps: [
      {
        title: 'Ambil oktet pertama alamat IP',
        body: `IP yang kamu masukkan adalah ${ip}. Oktet pertamanya adalah ${firstOctet}, dan oktet inilah satu-satunya penentu kelas.`,
        visual: {
          type: 'formula',
          lines: [{ expression: ip, result: `oktet pertama → ${firstOctet}` }],
        },
      },
      {
        title: 'Cocokkan dengan tabel rentang kelas',
        body: `Oktet pertama ${firstOctet} jatuh di rentang ${classInfo.range}, sehingga IP ini termasuk Kelas ${classInfo.letter}.`,
        visual: { type: 'class-table', active: ipClass },
      },
      {
        title: 'Baca hasil dan catatannya',
        body: `${classNote} Prefix /${prefix} yang kamu pakai adalah bagian dari CIDR dan tidak mengubah kelas IP ini.${
          specialRange ? ` Alamat ${ip} juga termasuk rentang khusus ${specialRange.label}.` : ''
        }`,
        visual: {
          type: 'formula',
          lines: [
            { expression: 'Kelas', result: `${classInfo.letter} (${classInfo.rangeLabel})` },
            { expression: 'Bit awal kelas', result: classInfo.prefixBits },
            {
              expression: 'Mask bawaan kelas',
              result: classInfo.defaultMask ?? 'tidak ada (bukan untuk host)',
            },
          ],
        },
      },
    ],
    takeaway: `Oktet pertama ${firstOctet} → Kelas ${classInfo.letter}. Kelas menjelaskan warisan classful; prefix /${prefix} menjelaskan ukuran subnet modern.`,
  }
}

// ---------------------------------------------------------------------------
// 9. Tipe IP (Publik / Privat)
// ---------------------------------------------------------------------------

function explainIpType(data) {
  const { ip, octets, ipType, privateBlock, specialRange, prefix } = data
  const first = octets[0]
  const second = octets[1]

  const checks = [
    {
      label: '10.0.0.0/8',
      detail: `Oktet pertama harus 10. Oktet pertamamu ${first} → ${first === 10 ? 'cocok' : 'tidak cocok'}.`,
      match: first === 10,
    },
    {
      label: '172.16.0.0/12',
      detail: `Oktet pertama 172 dan oktet kedua 16–31. Milikmu ${first}.${second} → ${
        first === 172 && second >= 16 && second <= 31 ? 'cocok' : 'tidak cocok'
      }.`,
      match: first === 172 && second >= 16 && second <= 31,
    },
    {
      label: '192.168.0.0/16',
      detail: `Oktet pertama 192 dan oktet kedua 168. Milikmu ${first}.${second} → ${
        first === 192 && second === 168 ? 'cocok' : 'tidak cocok'
      }.`,
      match: first === 192 && second === 168,
    },
  ]

  const hasMatch = checks.some((check) => check.match)

  let conclusion
  if (hasMatch) {
    conclusion = `IP ${ip} cocok dengan blok ${privateBlock}. Karena itu tipe IP-nya Privat: alamat ini hanya bermakna di jaringan lokal dan tidak dirutekan langsung di internet.`
  } else if (specialRange) {
    conclusion = `IP ${ip} tidak cocok dengan blok privat mana pun, sehingga bukan IP privat. Alamat ini berada di rentang khusus ${specialRange.label} (${specialRange.cidr}); tetap berstatus Publik, tetapi punya fungsi khusus dan tidak bisa sembarang dipakai sebagai host internet.`
  } else {
    conclusion = `IP ${ip} tidak cocok dengan ketiga blok privat, sehingga tipenya Publik. Alamat publik adalah alamat yang bisa dirutekan di internet.`
  }

  return {
    analogy: {
      label: 'Analogi',
      text: 'IP privat seperti nomor rumah di kompleks perumahan: hanya dikenal di dalam kompleks. IP publik seperti alamat jalan utama yang terdaftar di peta kota, sehingga bisa ditemukan dari luar.',
    },
    concept: [
      'IP privat adalah alamat yang dicadangkan untuk jaringan lokal (RFC 1918). Ada tepat tiga blok: 10.0.0.0/8, 172.16.0.0/12, dan 192.168.0.0/16. Alamat ini tidak bisa dirutekan langsung di internet.',
      'IP publik adalah alamat di luar ketiga blok tersebut. Umumnya alamat publik bisa dirutekan di internet. Penentuan ini dilihat dari alamat IP yang kamu masukkan, bukan dari network atau broadcast-nya.',
    ],
    steps: [
      {
        title: 'Mulai dari alamat IP yang kamu masukkan',
        body: `Kita periksa IP ${ip}. Cukup fokus pada oktet pertama (${first}) dan oktet kedua (${second}) untuk mencocokkannya dengan tiga blok privat. Prefix /${prefix} tidak mengubah status publik/privat alamat ini.`,
        visual: {
          type: 'formula',
          lines: [
            { expression: 'IP yang diperiksa', result: ip },
            { expression: 'Oktet pertama & kedua', result: `${first}.${second}` },
          ],
        },
      },
      {
        title: 'Cocokkan dengan tiga blok privat RFC 1918',
        body:
          hasMatch
            ? 'Ada satu blok yang cocok. Satu kecocokan saja sudah cukup untuk menyebut alamat ini privat.'
            : 'Tidak ada blok yang cocok. Mari kita cek rentang khusus untuk memastikan apakah alamat ini punya peran istimewa.',
        visual: {
          type: 'checks',
          items: checks,
          caption: hasMatch ? `Cocok dengan ${privateBlock}.` : 'Tidak ada yang cocok dengan blok privat.',
        },
      },
      {
        title: 'Simpulkan tipenya',
        body: conclusion,
        visual: {
          type: 'formula',
          lines: [
            {
              expression: 'Tipe IP',
              result: specialRange && !hasMatch ? `${ipType} · ${specialRange.short}` : ipType,
            },
            {
              expression: 'Blok acuan',
              result: hasMatch ? privateBlock : specialRange ? specialRange.cidr : 'Di luar RFC 1918',
            },
          ],
        },
      },
    ],
    takeaway: hasMatch
      ? `${ip} termasuk blok ${privateBlock} → Privat.`
      : specialRange
        ? `${ip} di luar RFC 1918 → Publik, dengan catatan khusus: ${specialRange.label}.`
        : `${ip} di luar tiga blok RFC 1918 → Publik.`,
  }
}

// ---------------------------------------------------------------------------
// 10. Binary IP
// ---------------------------------------------------------------------------

function explainBinaryIp(data) {
  const { ip, prefix, octets, hostBits } = data

  return {
    analogy: {
      label: 'Analogi',
      text: 'Komputer tidak membaca "192" seperti kita. Ia melihat 192 sebagai delapan lampu saklar: menyala (1) atau mati (0). Empat kelompok delapan lampu itulah alamat IP-mu.',
    },
    concept: [
      'Alamat IPv4 adalah bilangan biner 32 bit. Karena terlalu panjang ditulis sekaligus, 32 bit itu dipecah menjadi 4 oktet, masing-masing 8 bit, lalu ditulis dalam desimal dan dipisah titik.',
      `Setiap oktet punya bobot 128, 64, 32, 16, 8, 4, 2, 1 dari kiri ke kanan. Jumlahkan bobot yang bit-nya 1 untuk mendapatkan angka desimalnya. Pada IP ini, ${splitText(
        data,
      )}`,
    ],
    steps: [
      {
        title: 'Ubah setiap oktet menjadi 8 bit',
        body: `Ambil empat oktet dari ${ip}, lalu tulis masing-masing sebagai 8 bit. Perhatikan bahwa 1 oktet selalu tepat 8 bit — angka 0 pun ditulis 00000000, bukan 0.`,
        visual: {
          type: 'octets',
          rows: octetRows(data.ipInt, prefix),
          splitAt: prefix,
          caption: `${prefix} bit pertama (hijau) = bagian jaringan, ${hostBits} bit terakhir (kuning) = bagian host.`,
        },
      },
      {
        title: 'Jumlahkan bobot bit yang bernilai 1',
        body: 'Untuk memeriksa konversinya, jumlahkan bobot bit yang menyala (1) pada tiap oktet. Hasilnya harus kembali ke angka desimal semula.',
        visual: {
          type: 'formula',
          lines: octets.map((octet, index) => ({
            expression: `${weightFormula(octet)}`,
            result: intToBitOctets(data.ipInt)[index],
          })),
        },
      },
      {
        title: 'Gabungkan menjadi 32 bit dan tandai batasnya',
        body: `Gabungkan keempat kelompok 8 bit: ${intToBinary(data.ipInt)}. ${splitText(
          data,
        )} Saat menghitung network, bit host diabaikan; saat menghitung broadcast, bit host dijadikan 1.`,
        visual: bitOp(
          [{ label: 'IP', bits: intToBinary(data.ipInt), kind: 'ip' }],
          prefix,
          `Biner lengkap ${ip} = ${dottedBits(data.ipInt)} (titik hanya pemisah antaroktet).`,
        ),
      },
    ],
    takeaway: `${ip} dalam biner = ${dottedBits(data.ipInt)}.`,
  }
}

// ---------------------------------------------------------------------------
// 11. Binary Subnet Mask
// ---------------------------------------------------------------------------

function explainBinaryMask(data) {
  const { mask, prefix, hostBits } = data

  const composition =
    prefix === 0
      ? 'tidak ada angka 1 sama sekali'
      : hostBits === 0
        ? 'angka 1 dari awal sampai akhir, tanpa angka 0'
        : `${prefix} angka 1 lalu ${hostBits} angka 0`

  return {
    analogy: {
      label: 'Analogi',
      text: 'Subnet mask biner seperti barisan pintu: pintu pertama sampai ke-sekian terkunci (1) untuk menjaga nama jaringan, sisanya dibiarkan terbuka (0) agar nomor host bisa berganti.',
    },
    concept: [
      'Subnet mask juga 32 bit. Bentuknya sangat khas: deretan angka 1 di bagian paling kiri, lalu deretan angka 0 sampai habis. Tidak pernah ada pola 1 setelah 0.',
      `Jumlah angka 1 itulah panjang prefix. Untuk /${prefix}, mask biner berisi ${composition}. Karena bentuknya selalu berurutan, satu angka prefix sudah cukup menggambarkan seluruh mask.`,
    ],
    steps: [
      {
        title: `Tulis ${prefix} angka 1 dari kiri`,
        body: `Prefix /${prefix} berarti ${composition}. Setelah 32 bit itu dikelompokkan per 8 bit, kita bisa mengubahnya menjadi subnet mask desimal.`,
        visual: bitOp(
          [{ label: `Mask /${prefix}`, bits: intToBinary(data.maskInt), kind: 'mask' }],
          prefix,
          'Hijau = bit 1 (bagian jaringan). Redup = bit 0 (bagian host).',
        ),
      },
      {
        title: 'Kelompokkan per 8 bit, lalu jumlahkan bobot bit 1',
        body: `Setiap kelompok 8 bit menjadi satu oktet. Jumlahkan bobot bit yang bernilai 1 pada tiap oktet untuk mendapatkan angka desimalnya. Hasilnya adalah ${mask}.`,
        visual: {
          type: 'octets',
          mode: 'mask',
          rows: octetRows(data.maskInt, prefix),
          splitAt: prefix,
          caption: `${prefix} bit bernilai 1 + ${hostBits} bit bernilai 0 = 32 bit.`,
        },
      },
      {
        title: 'Baca kembali sebagai prefix',
        body: `Hitung jumlah angka 1 pada biner mask: ada ${prefix}. Jadi ${mask} = /${prefix}. Kalau ada mask yang angka 1-nya terputus, misalnya 11111111.00000000.11111111.00000000, mask itu tidak sah dan tidak bisa dipakai.`,
        visual: {
          type: 'formula',
          lines: [
            { expression: 'Biner mask', result: dottedBits(data.maskInt) },
            { expression: 'Jumlah bit 1', result: `${prefix} → /${prefix}` },
            { expression: 'Subnet mask', result: mask },
          ],
        },
      },
    ],
    takeaway: `${mask} = ${dottedBits(data.maskInt)} = /${prefix}.`,
  }
}

const BUILDERS = {
  network: explainNetwork,
  broadcast: explainBroadcast,
  subnetMask: explainSubnetMask,
  wildcard: explainWildcard,
  totalHosts: explainTotalHosts,
  usableHosts: explainUsableHosts,
  hostRange: explainHostRange,
  ipClass: explainIpClass,
  ipType: explainIpType,
  binaryIp: explainBinaryIp,
  binaryMask: explainBinaryMask,
}

/**
 * Bangun penjelasan untuk satu kartu hasil.
 * @param {string} key salah satu kunci di RESULT_META
 * @param {object} data hasil calculateSubnet / parseInput
 */
export function buildExplanation(key, data) {
  const builder = BUILDERS[key]
  if (!builder) {
    throw new Error(`Penjelasan untuk "${key}" tidak ditemukan.`)
  }
  return builder(data)
}

export { IP_CLASSES }
