import { formatNumber } from './format.js'
import { intToBinary } from './subnet.js'

/**
 * Ringkasan satu nilai hasil dalam bentuk teks pendek.
 * Dipakai untuk aria-label kartu dan ringkasan di panel penjelasan.
 */
export function describeResultValue(key, data) {
  switch (key) {
    case 'network':
      return data.network
    case 'ipClass':
      return `Kelas ${data.ipClass}`
    case 'broadcast':
      return data.broadcast
    case 'ipType':
      return `${data.ipType}${data.specialRange ? ` (${data.specialRange.label})` : ''}`
    case 'subnetMask':
      return data.mask
    case 'wildcard':
      return data.wildcard
    case 'hostRange':
      return `${data.firstUsable} sampai ${data.lastUsable}`
    case 'totalHosts':
      return `${formatNumber(data.totalHosts)} alamat`
    case 'usableHosts':
      return `${formatNumber(data.usableHosts)} alamat`
    case 'binaryIp':
      return intToBinary(data.ipInt)
    case 'binaryMask':
      return intToBinary(data.maskInt)
    default:
      return ''
  }
}
