/** Helper kecil untuk format angka & penggabungan className. */

const numberFormatter = new Intl.NumberFormat('id-ID')

/** 4294967296 -> "4.294.967.296" (pemisah ribuan gaya Indonesia). */
export function formatNumber(value) {
  return numberFormatter.format(value)
}

/** Gabungkan className yang truthy: cn('a', false && 'b', 'c') -> "a c". */
export function cn(...classes) {
  return classes.filter(Boolean).join(' ')
}

/** Salin teks ke clipboard dengan fallback untuk browser lama. */
export async function copyToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text)
    return
  }

  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.setAttribute('readonly', '')
  textarea.style.position = 'fixed'
  textarea.style.opacity = '0'
  document.body.appendChild(textarea)
  textarea.select()
  const succeeded = document.execCommand('copy')
  document.body.removeChild(textarea)
  if (!succeeded) throw new Error('Clipboard tidak tersedia')
}

/** Ringkasan teks semua hasil, dipakai tombol "Salin ringkasan". */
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
