/** Helper format angka & teks ringkasan untuk mobile. */

const numberFormatter = new Intl.NumberFormat('id-ID')

/** 4294967296 -> "4.294.967.296" (pemisah ribuan gaya Indonesia). */
export function formatNumber(value) {
  return numberFormatter.format(value)
}

/** Gabungkan kelas/style yang truthy: cn('a', false && 'b', 'c') -> "a c". */
export function cn(...classes) {
  return classes.filter(Boolean).join(' ')
}

/**
 * Ringkasan teks semua hasil, dipakai tombol "Salin ringkasan".
 * Penyalinan ke clipboard dilakukan lewat expo-clipboard di komponen.
 */
export function buildSummaryText(result) {
  const lines = [
    `Dze Address — ${result.cidr}`,
    `Network Address   : ${result.network}`,
    `Broadcast Address : ${result.broadcast}`,
    `Subnet Mask       : ${result.mask}`,
    `Wildcard Mask     : ${result.wildcard}`,
    `Host Range        : ${result.firstUsable} – ${result.lastUsable}`,
    `Total Hosts       : ${formatNumber(result.totalHosts)}`,
    `Usable Hosts      : ${formatNumber(result.usableHosts)}`,
    `IP Class          : ${result.ipClass}`,
    `Tipe IP           : ${result.ipType}${
      result.specialRange ? ` (${result.specialRange.short})` : ''
    }`,
    `Binary IP         : ${result.octets.map((n) => n.toString(2).padStart(8, '0')).join('.')}`,
    `Binary Mask       : ${result.mask
      .split('.')
      .map((n) => Number(n).toString(2).padStart(8, '0'))
      .join('.')}`,
  ]
  return lines.join('\n')
}
