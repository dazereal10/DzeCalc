import { describe, expect, it } from 'vitest'
import { buildExplanation } from './explanations.js'
import { RESULT_ORDER } from '../data/resultMeta.js'
import { parseInput } from './subnet.js'

/** Parse input dan pastikan valid, lalu kembalikan data subnet-nya. */
function parsed(input) {
  const result = parseInput(input)
  if (!result.ok) {
    throw new Error(`Input "${input}" seharusnya valid: ${result.error.title}`)
  }
  return result.data
}

const SAMPLE_INPUTS = [
  '192.168.1.10/24',
  '10.0.5.77/20',
  '172.16.8.200/255.255.240.0',
  '203.0.113.42/30',
  '10.10.10.1/31',
  '8.8.8.8/32',
  '0.0.0.0/0',
  '127.0.0.1/8',
  '224.0.0.1/4',
  '240.1.2.3/12',
]

describe('buildExplanation — struktur umum', () => {
  it('membangun penjelasan lengkap untuk semua kartu di semua contoh input', () => {
    for (const input of SAMPLE_INPUTS) {
      const data = parsed(input)

      for (const key of RESULT_ORDER) {
        const explanation = buildExplanation(key, data)

        expect(explanation, `${key} @ ${input}`).toHaveProperty('analogy')
        expect(explanation.analogy.label.length).toBeGreaterThan(0)
        expect(explanation.analogy.text.length).toBeGreaterThan(20)

        expect(Array.isArray(explanation.concept)).toBe(true)
        expect(explanation.concept.length).toBeGreaterThanOrEqual(1)
        explanation.concept.forEach((paragraph) => {
          expect(typeof paragraph).toBe('string')
          expect(paragraph.length).toBeGreaterThan(20)
        })

        expect(Array.isArray(explanation.steps)).toBe(true)
        expect(explanation.steps.length).toBeGreaterThanOrEqual(2)
        explanation.steps.forEach((step) => {
          expect(step.title.length).toBeGreaterThan(3)
          expect(step.body.length).toBeGreaterThan(20)
          if (step.visual) {
            expect([
              'bit-op',
              'octets',
              'formula',
              'checks',
              'class-table',
            ]).toContain(step.visual.type)
          }
        })

        expect(typeof explanation.takeaway).toBe('string')
        expect(explanation.takeaway.length).toBeGreaterThan(15)
      }
    }
  })

  it('melempar error ramah untuk kunci yang tidak dikenal', () => {
    const data = parsed('192.168.1.10/24')
    expect(() => buildExplanation('tidakAda', data)).toThrow(/tidak ditemukan/)
  })
})

describe('buildExplanation — angka dinamis dari IP pengguna', () => {
  it('Network Address memuat IP, mask, dan hasil AND milik pengguna', () => {
    const data = parsed('10.0.5.77/20')
    const text = JSON.stringify(buildExplanation('network', data))

    expect(text).toContain('10.0.5.77')
    expect(text).toContain('255.255.240.0')
    expect(text).toContain(data.network) // 10.0.0.0
    expect(text).toContain(data.broadcast) // 10.0.15.255
  })

  it('Broadcast Address memuat network dan wildcard milik pengguna', () => {
    const data = parsed('172.16.8.200/255.255.240.0')
    const text = JSON.stringify(buildExplanation('broadcast', data))

    expect(text).toContain('172.16.0.0')
    expect(text).toContain('0.0.15.255')
    expect(text).toContain('172.16.15.255')
  })

  it('Subnet Mask dan Binary Subnet Mask mengikuti prefix pengguna', () => {
    const data = parsed('10.0.5.77/20')

    expect(JSON.stringify(buildExplanation('subnetMask', data))).toContain(
      '255.255.240.0',
    )
    const maskText = JSON.stringify(buildExplanation('binaryMask', data))
    expect(maskText).toContain('11111111111111111111000000000000')
    expect(maskText).toContain('255.255.240.0')
  })

  it('Total Hosts dan Usable Hosts memuat angka hasil hitungan', () => {
    const data = parsed('203.0.113.42/30')

    expect(data.totalHosts).toBe(4)
    expect(data.usableHosts).toBe(2)
    expect(JSON.stringify(buildExplanation('totalHosts', data))).toContain('4')
    expect(JSON.stringify(buildExplanation('usableHosts', data))).toContain('2')
  })

  it('Host Range memakai host pertama dan terakhir milik pengguna', () => {
    const data = parsed('192.168.1.10/24')
    const text = JSON.stringify(buildExplanation('hostRange', data))

    expect(text).toContain('192.168.1.1')
    expect(text).toContain('192.168.1.254')
  })

  it('Tipe IP menjelaskan privat sesuai blok RFC 1918 yang cocok', () => {
    const privateText = JSON.stringify(
      buildExplanation('ipType', parsed('172.20.1.1/16')),
    )
    expect(privateText).toContain('172.16.0.0/12')
    expect(privateText).toContain('Privat')

    const publicText = JSON.stringify(
      buildExplanation('ipType', parsed('8.8.8.8/24')),
    )
    expect(publicText).toContain('8.8.8.8')
    expect(publicText).toContain('Publik')
  })

  it('Binary IP memuat biner lengkap hasil konversi IP pengguna', () => {
    const data = parsed('192.168.1.10/24')
    const text = JSON.stringify(buildExplanation('binaryIp', data))

    expect(text).toContain('11000000101010000000000100001010')
    expect(text).toContain('192.168.1.10')
  })

  it('penjelasan ikut berubah saat alamat berubah (tidak hardcoded)', () => {
    const first = parsed('192.168.1.10/24')
    const second = parsed('10.0.5.77/20')

    for (const key of RESULT_ORDER) {
      const a = JSON.stringify(buildExplanation(key, first))
      const b = JSON.stringify(buildExplanation(key, second))
      expect(a, key).not.toBe(b)
    }
  })
})

describe('buildExplanation — kasus khusus', () => {
  it('/31 memakai aturan RFC 3021 di Host Range dan Usable Hosts', () => {
    const data = parsed('10.10.10.1/31')
    expect(data.hostRangeKind).toBe('rfc3021')

    const usable = JSON.stringify(buildExplanation('usableHosts', data))
    expect(usable).toContain('RFC 3021')
    expect(usable).toContain('10.10.10.0')
    expect(usable).toContain('10.10.10.1')

    const range = JSON.stringify(buildExplanation('hostRange', data))
    expect(range).toContain('10.10.10.0')
    expect(range).toContain('10.10.10.1')
  })

  it('/32 memakai aturan host route di Host Range dan Usable Hosts', () => {
    const data = parsed('8.8.8.8/32')
    expect(data.hostRangeKind).toBe('host-route')

    const usable = JSON.stringify(buildExplanation('usableHosts', data))
    expect(usable).toContain('8.8.8.8')
    expect(usable).toContain('1 alamat')

    const range = JSON.stringify(buildExplanation('hostRange', data))
    expect(range).toContain('8.8.8.8')
  })

  it('/0 menghasilkan total 4.294.967.296 tanpa error', () => {
    const data = parsed('0.0.0.0/0')
    expect(data.totalHosts).toBe(4294967296)

    const total = JSON.stringify(buildExplanation('totalHosts', data))
    expect(total).toContain('4.294.967.296')
    expect(total).toContain('32 bit host')
  })

  it('Kelas A–E semua punya penjelasan tanpa error', () => {
    const samples = {
      A: '10.0.0.1/8',
      B: '172.16.0.1/16',
      C: '192.168.1.1/24',
      D: '224.0.0.1/4',
      E: '240.1.2.3/12',
    }

    for (const [letter, input] of Object.entries(samples)) {
      const data = parsed(input)
      expect(data.ipClass).toBe(letter)

      const explanation = buildExplanation('ipClass', data)
      const steps = JSON.stringify(explanation.steps)
      expect(steps).toContain(`"type":"class-table"`)
      expect(explanation.takeaway).toContain(`Kelas ${letter}`)
    }
  })

  it('rentang khusus (loopback, multicast) tetap dijelaskan di Tipe IP', () => {
    const loopback = buildExplanation('ipType', parsed('127.0.0.1/8'))
    expect(JSON.stringify(loopback)).toContain('Loopback')

    const multicast = buildExplanation('ipType', parsed('224.0.0.1/4'))
    expect(JSON.stringify(multicast)).toContain('Multicast')
    expect(multicast.takeaway).toContain('Publik')
  })
})
