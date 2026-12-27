import { describe, expect, it } from 'vitest'
import {
  calculateSubnet,
  intToBinary,
  intToIp,
  ipToInt,
  maskOctetsToPrefix,
  parseInput,
  prefixToMaskInt,
  prefixToWildcardInt,
} from './subnet.js'

/** Bantuan: parse input dan pastikan valid, lalu kembalikan datanya. */
function parsed(input) {
  const result = parseInput(input)
  if (!result.ok) {
    throw new Error(`Input "${input}" seharusnya valid: ${result.error.title}`)
  }
  return result.data
}

describe('konversi dasar', () => {
  it('mengubah IP ke angka 32-bit unsigned dan kembali lagi', () => {
    expect(ipToInt([192, 168, 1, 10])).toBe(3232235786)
    expect(intToIp(3232235786)).toBe('192.168.1.10')
    expect(intToIp(ipToInt([0, 0, 0, 0]))).toBe('0.0.0.0')
    expect(intToIp(ipToInt([255, 255, 255, 255]))).toBe('255.255.255.255')
  })

  it('mengubah angka menjadi biner 32 digit', () => {
    expect(intToBinary(ipToInt([192, 168, 1, 10]))).toBe(
      '11000000101010000000000100001010',
    )
    expect(intToBinary(0)).toBe('0'.repeat(32))
  })

  it('menghitung subnet mask dan wildcard untuk prefix ekstrem', () => {
    expect(prefixToMaskInt(0)).toBe(0)
    expect(prefixToMaskInt(1)).toBe(2147483648)
    expect(prefixToMaskInt(24)).toBe(4294967040)
    expect(prefixToMaskInt(32)).toBe(4294967295)
    expect(prefixToWildcardInt(24)).toBe(255)
    expect(prefixToWildcardInt(0)).toBe(4294967295)
  })

  it('mengubah subnet mask menjadi prefix hanya bila berurutan', () => {
    expect(maskOctetsToPrefix([255, 255, 255, 0])).toBe(24)
    expect(maskOctetsToPrefix([255, 255, 240, 0])).toBe(20)
    expect(maskOctetsToPrefix([255, 255, 255, 254])).toBe(31)
    expect(maskOctetsToPrefix([255, 255, 255, 255])).toBe(32)
    expect(maskOctetsToPrefix([0, 0, 0, 0])).toBe(0)
    expect(maskOctetsToPrefix([255, 0, 255, 0])).toBeNull()
  })
})

describe('perhitungan subnet standar', () => {
  it('192.168.1.10/24', () => {
    const result = parsed('192.168.1.10/24')
    expect(result).toMatchObject({
      network: '192.168.1.0',
      broadcast: '192.168.1.255',
      mask: '255.255.255.0',
      wildcard: '0.0.0.255',
      firstUsable: '192.168.1.1',
      lastUsable: '192.168.1.254',
      totalHosts: 256,
      usableHosts: 254,
      ipClass: 'C',
      ipType: 'Privat',
      privateBlock: '192.168.0.0/16',
      hostRangeKind: 'standard',
    })
  })

  it('10.0.5.77/20', () => {
    const result = parsed('10.0.5.77/20')
    expect(result).toMatchObject({
      network: '10.0.0.0',
      broadcast: '10.0.15.255',
      mask: '255.255.240.0',
      wildcard: '0.0.15.255',
      firstUsable: '10.0.0.1',
      lastUsable: '10.0.15.254',
      totalHosts: 4096,
      usableHosts: 4094,
      ipClass: 'A',
      ipType: 'Privat',
    })
  })

  it('172.16.8.200/20', () => {
    const result = parsed('172.16.8.200/20')
    expect(result).toMatchObject({
      network: '172.16.0.0',
      broadcast: '172.16.15.255',
      firstUsable: '172.16.0.1',
      lastUsable: '172.16.15.254',
      totalHosts: 4096,
      usableHosts: 4094,
      ipType: 'Privat',
    })
  })

  it('203.0.113.42/30 (dokumentasi, publik, blok kecil)', () => {
    const result = parsed('203.0.113.42/30')
    expect(result).toMatchObject({
      network: '203.0.113.40',
      broadcast: '203.0.113.43',
      mask: '255.255.255.252',
      wildcard: '0.0.0.3',
      firstUsable: '203.0.113.41',
      lastUsable: '203.0.113.42',
      totalHosts: 4,
      usableHosts: 2,
      ipType: 'Publik',
    })
    expect(result.specialRange?.id).toBe('documentation-3')
  })

  it('batas blok privat 172.16.0.0/12', () => {
    expect(parsed('172.15.255.255/12').ipType).toBe('Publik')
    const inside = parsed('172.16.0.1/12')
    expect(inside.ipType).toBe('Privat')
    expect(inside.network).toBe('172.16.0.0')
    expect(inside.broadcast).toBe('172.31.255.255')
  })

  it('8.8.8.8/0 menjangkau seluruh ruang IPv4', () => {
    const result = parsed('8.8.8.8/0')
    expect(result).toMatchObject({
      network: '0.0.0.0',
      broadcast: '255.255.255.255',
      mask: '0.0.0.0',
      wildcard: '255.255.255.255',
      firstUsable: '0.0.0.1',
      lastUsable: '255.255.255.254',
      totalHosts: 4294967296,
      usableHosts: 4294967294,
    })
  })
})

describe('kasus khusus /31 dan /32', () => {
  it('/31 memakai aturan RFC 3021: dua alamat sama-sama usable', () => {
    const result = parsed('10.10.10.1/31')
    expect(result).toMatchObject({
      network: '10.10.10.0',
      broadcast: '10.10.10.1',
      firstUsable: '10.10.10.0',
      lastUsable: '10.10.10.1',
      totalHosts: 2,
      usableHosts: 2,
      hostRangeKind: 'rfc3021',
    })
  })

  it('/32 adalah satu alamat host tunggal', () => {
    const result = parsed('192.168.1.77/32')
    expect(result).toMatchObject({
      network: '192.168.1.77',
      broadcast: '192.168.1.77',
      firstUsable: '192.168.1.77',
      lastUsable: '192.168.1.77',
      mask: '255.255.255.255',
      wildcard: '0.0.0.0',
      totalHosts: 1,
      usableHosts: 1,
      hostRangeKind: 'host-route',
    })
  })
})

describe('kelas IP dan tipe khusus', () => {
  it('mengelompokkan kelas A–E berdasarkan oktet pertama', () => {
    expect(parsed('10.20.30.40/24').ipClass).toBe('A')
    expect(parsed('172.16.0.1/24').ipClass).toBe('B')
    expect(parsed('192.168.1.1/24').ipClass).toBe('C')
    expect(parsed('224.0.0.1/4').ipClass).toBe('D')
    expect(parsed('240.0.0.1/4').ipClass).toBe('E')
  })

  it('mengenali rentang khusus tanpa salah menyebutnya privat', () => {
    const loopback = parsed('127.0.0.1/8')
    expect(loopback).toMatchObject({ ipType: 'Publik', ipClass: 'A' })
    expect(loopback.specialRange?.id).toBe('loopback')

    expect(parsed('169.254.10.20/16').specialRange?.id).toBe('link-local')
    expect(parsed('100.64.0.1/10').specialRange?.id).toBe('cgnat')
    expect(parsed('224.0.0.1/4').specialRange?.id).toBe('multicast')
    expect(parsed('240.0.0.1/4').specialRange?.id).toBe('reserved')
    expect(parsed('255.255.255.255/32').specialRange?.id).toBe(
      'limited-broadcast',
    )
    expect(parsed('0.0.0.0/8').specialRange?.id).toBe('this-network')
  })

  it('calculateSubnet menolak prefix di luar 0–32', () => {
    expect(() => calculateSubnet([192, 168, 1, 1], 33)).toThrow()
    expect(() => calculateSubnet([192, 168, 1, 1], -1)).toThrow()
  })
})

describe('format input yang diterima', () => {
  it('menerima IP + subnet mask dengan garis miring', () => {
    const withSlash = parsed('172.16.8.200/255.255.240.0')
    const withDash = parsed('172.16.8.200/20')
    expect(withSlash).toEqual(withDash)
  })

  it('menerima IP + subnet mask atau prefix yang dipisah spasi', () => {
    expect(parsed('192.168.1.10 255.255.255.0')).toEqual(parsed('192.168.1.10/24'))
    expect(parsed('10.10.10.1 31')).toEqual(parsed('10.10.10.1/31'))
  })

  it('toleran terhadap spasi di sekitar garis miring', () => {
    expect(parsed('10.0.5.77 / 20')).toEqual(parsed('10.0.5.77/20'))
  })
})

describe('validasi input ramah pemula', () => {
  const cases = [
    ['', 'EMPTY'],
    ['   ', 'EMPTY'],
    ['192.168.1.10', 'MISSING_PREFIX'],
    ['192.168.1', 'DOTTED_PARTS'],
    ['192.168.1.10.5/24', 'DOTTED_PARTS'],
    ['192.168.1.300/24', 'OCTET_OUT_OF_RANGE'],
    ['192.168.1.abc/24', 'OCTET_NOT_NUMBER'],
    ['192.168.1./24', 'OCTET_NOT_NUMBER'],
    ['192.168.1.10/33', 'PREFIX_OUT_OF_RANGE'],
    ['192.168.1.10/-1', 'PREFIX_OUT_OF_RANGE'],
    ['192.168.1.10/abc', 'INVALID_PREFIX_FORMAT'],
    ['192.168.1.10/', 'INCOMPLETE_PREFIX'],
    ['192.168.1.10/24/25', 'TOO_MANY_SEPARATORS'],
    ['192.168.1.10/24 ekstra', 'UNEXPECTED_SPACE'],
    ['192.168.1.10/255.0.255.0', 'INVALID_MASK'],
    ['192.168.1.10/255.255.255', 'DOTTED_PARTS'],
    ['2001:db8::1/64', 'IPV6_NOT_SUPPORTED'],
  ]

  it.each(cases)('input %j menghasilkan kode error %s', (input, code) => {
    const result = parseInput(input)
    expect(result.ok).toBe(false)
    expect(result.error.code).toBe(code)
    expect(result.error.title.length).toBeGreaterThan(0)
    expect(result.error.detail.length).toBeGreaterThan(0)
  })

  it('pesan oktet menjelaskan posisi oktet yang salah', () => {
    const result = parseInput('192.168.1.300/24')
    expect(result.error.title).toContain('Oktet ke-4')
    expect(result.error.detail).toContain('300')
    expect(result.error.detail).toContain('255')
  })

  it('saran contoh menyesuaikan IP yang sudah benar saat prefix belum diisi', () => {
    const result = parseInput('10.1.2.3')
    expect(result.error.code).toBe('MISSING_PREFIX')
    expect(result.error.example).toBe('10.1.2.3/24')
  })
})
