import { describe, expect, it } from 'vitest'
import { classOf, formatIp, isPrivate, maskOf, parseIp, subnetInfo } from '../src/net/ipv4.js'
import { problems, quizzes } from '../src/generators/index.js'
import { matches } from '../src/generators/match.js'

// The 20 cases from the PRD's Stage 2 done criteria. Worked out by hand, not by the code under test.
const CASES = [
  // address, prefix, mask, network, first, last, broadcast, hosts
  ['192.168.10.0', 26, '255.255.255.192', '192.168.10.0', '192.168.10.1', '192.168.10.62', '192.168.10.63', 62],
  ['192.168.10.77', 26, '255.255.255.192', '192.168.10.64', '192.168.10.65', '192.168.10.126', '192.168.10.127', 62],
  ['192.168.1.200', 24, '255.255.255.0', '192.168.1.0', '192.168.1.1', '192.168.1.254', '192.168.1.255', 254],
  ['192.168.1.200', 25, '255.255.255.128', '192.168.1.128', '192.168.1.129', '192.168.1.254', '192.168.1.255', 126],
  ['192.168.5.33', 27, '255.255.255.224', '192.168.5.32', '192.168.5.33', '192.168.5.62', '192.168.5.63', 30],
  ['192.168.5.31', 27, '255.255.255.224', '192.168.5.0', '192.168.5.1', '192.168.5.30', '192.168.5.31', 30],
  ['172.16.4.50', 28, '255.255.255.240', '172.16.4.48', '172.16.4.49', '172.16.4.62', '172.16.4.63', 14],
  ['10.1.1.13', 29, '255.255.255.248', '10.1.1.8', '10.1.1.9', '10.1.1.14', '10.1.1.15', 6],
  ['10.10.10.2', 30, '255.255.255.252', '10.10.10.0', '10.10.10.1', '10.10.10.2', '10.10.10.3', 2],
  ['192.168.255.255', 30, '255.255.255.252', '192.168.255.252', '192.168.255.253', '192.168.255.254', '192.168.255.255', 2],
  ['172.16.5.10', 23, '255.255.254.0', '172.16.4.0', '172.16.4.1', '172.16.5.254', '172.16.5.255', 510],
  ['172.16.130.7', 22, '255.255.252.0', '172.16.128.0', '172.16.128.1', '172.16.131.254', '172.16.131.255', 1022],
  ['172.20.77.1', 21, '255.255.248.0', '172.20.72.0', '172.20.72.1', '172.20.79.254', '172.20.79.255', 2046],
  ['172.31.200.9', 20, '255.255.240.0', '172.31.192.0', '172.31.192.1', '172.31.207.254', '172.31.207.255', 4094],
  ['10.4.100.3', 19, '255.255.224.0', '10.4.96.0', '10.4.96.1', '10.4.127.254', '10.4.127.255', 8190],
  ['10.4.200.3', 18, '255.255.192.0', '10.4.192.0', '10.4.192.1', '10.4.255.254', '10.4.255.255', 16382],
  ['172.16.200.1', 16, '255.255.0.0', '172.16.0.0', '172.16.0.1', '172.16.255.254', '172.16.255.255', 65534],
  ['172.29.1.1', 12, '255.240.0.0', '172.16.0.0', '172.16.0.1', '172.31.255.254', '172.31.255.255', 1048574],
  ['10.77.3.4', 10, '255.192.0.0', '10.64.0.0', '10.64.0.1', '10.127.255.254', '10.127.255.255', 4194302],
  ['10.200.30.40', 8, '255.0.0.0', '10.0.0.0', '10.0.0.1', '10.255.255.254', '10.255.255.255', 16777214],
]

describe('subnet arithmetic', () => {
  it('covers 20 cases', () => expect(CASES).toHaveLength(20))
  it.each(CASES)('%s/%s', (ip, prefix, mask, network, first, last, broadcast, hosts) => {
    const s = subnetInfo(parseIp(ip), prefix)
    expect(Object.fromEntries(['mask', 'network', 'first', 'last', 'broadcast'].map(k => [k, formatIp(s[k])]))).toEqual({ mask, network, first, last, broadcast })
    expect(s.hosts).toBe(hosts)
  })
  it('handles /31 links, /32 hosts, and the ends of the address space', () => {
    expect(subnetInfo(parseIp('10.0.0.1'), 31)).toMatchObject({ first: parseIp('10.0.0.0'), last: parseIp('10.0.0.1'), hosts: 2 })
    expect(subnetInfo(parseIp('10.0.0.1'), 32).hosts).toBe(1)
    expect(formatIp(subnetInfo(parseIp('255.255.255.255'), 0).network)).toBe('0.0.0.0')
    expect(formatIp(maskOf(0))).toBe('0.0.0.0')
  })
  it.each(['1.2.3', '1.2.3.4.5', '256.1.1.1', 'a.b.c.d', '1..2.3', '', '1.2.3.-4'])('rejects %j', s => expect(parseIp(s)).toBeNull())
  it('knows classes and private ranges at their edges', () => {
    expect(['10.0.0.1', '127.0.0.1', '128.0.0.1', '191.255.0.1', '192.0.0.1', '223.1.1.1', '224.0.0.1', '240.0.0.1'].map(s => classOf(parseIp(s))).join('')).toBe('AABBCCDE')
    expect(['10.0.0.0', '172.16.0.0', '172.31.255.255', '192.168.0.0'].every(s => isPrivate(parseIp(s)))).toBe(true)
    expect(['9.255.255.255', '11.0.0.0', '172.15.255.255', '172.32.0.0', '192.167.0.1', '192.169.0.0'].some(s => isPrivate(parseIp(s)))).toBe(false)
  })
})

// An independent solver: it reads the question text and works on strings of bits.
const toBits = ip => ip.split('.').map(o => Number(o).toString(2).padStart(8, '0')).join('')
const toIp = b => b.match(/.{8}/g).map(o => parseInt(o, 2)).join('.')
function solve(text) {
  const [, ip, p] = text.match(/([\d.]+)?\/(\d+)/)
  const n = Number(p)
  const out = { mask: toIp('1'.repeat(n) + '0'.repeat(32 - n)), hosts: String(parseInt('1'.repeat(32 - n), 2) - 1) }
  if (!ip) return out
  const net = toBits(ip).slice(0, n), h = 32 - n
  return { ...out, network: toIp(net + '0'.repeat(h)), first: toIp(net + '0'.repeat(h - 1) + '1'), last: toIp(net + '1'.repeat(h - 1) + '0'), broadcast: toIp(net + '1'.repeat(h)), gateway: toIp(net + '0'.repeat(h - 1) + '1') }
}
const many = (f, params, n = 400) => Array.from({ length: n }, () => f(params))
const bilingual = v => typeof v === 'string' || !!(v?.en && v?.id && !/undefined|NaN/.test(v.en + v.id))

describe('calculator problems', () => {
  it.each([['mask', { prefix: [8, 30] }], ['subnet', { prefix: [8, 30] }], ['workstation', { prefix: [8, 16, 24] }]])('%s answers match an independent solver', (name, params) => {
    for (const p of many(problems[name], params)) {
      const right = solve(p.text.en)
      for (const f of p.fields) expect(f.answer, `${p.text.en} ${f.key}`).toBe(right[f.key])
      expect([p.text, p.hint, ...p.steps, ...p.fields.map(f => f.label)].every(bilingual)).toBe(true)
    }
  })
  it('never gives the PC the router’s address or a reserved one', () => {
    for (const p of many(problems.workstation, { prefix: [8, 16, 24] })) {
      const pc = p.text.en.match(/[\d.]+(?=\/)/)[0]
      const s = solve(p.text.en)
      expect([s.network, s.broadcast, s.gateway]).not.toContain(pc)
    }
  })
  it.each([2, 8, 10, 16].flatMap(a => [2, 8, 10, 16].filter(b => a !== b && (a === 2 || b === 2 || a === 10 || b === 10)).map(b => [a, b])))('converts base %s to base %s', (from, to) => {
    for (const p of many(problems.convert, { from, to, min: 0, max: 255 })) {
      const shown = p.text.en.match(/^Convert \w+ (.+) to /)[1].replace(' ', '')
      expect(parseInt(p.fields[0].answer.replace(' ', ''), to)).toBe(parseInt(shown, from))
      expect(p.steps.every(bilingual)).toBe(true)
    }
  })
  it('bit boards add up', () => {
    for (const p of many(problems.bits, {})) expect(parseInt(p.fields[0].answer.replace(' ', ''), 2)).toBe(Number(p.text.en.match(/\d+/)[0]))
  })
})

describe('generated quiz questions', () => {
  it.each([
    ['convert', { from: 2, to: 10 }], ['convert', { from: 10, to: 2 }], ['convert', { from: 16, to: 10 }], ['convert', { from: 2, to: 16 }], ['convert', { from: 10, to: 8 }],
    ['hosts', { prefix: [20, 29] }], ['mask', { prefix: [10, 29] }], ['broadcast', { prefix: [25, 30] }], ['sameSubnet', { prefix: [26, 29] }], ['class', {}],
  ])('%s %j has four different options, each explained', (name, params) => {
    for (const q of many(quizzes[name], params)) {
      expect(q.options).toHaveLength(4)
      expect(new Set(q.options.map(o => o.en ?? o)).size, q.text.en).toBe(4)
      expect([q.text, q.hint, q.explain, ...q.options, ...[1, 2, 3].map(i => q.optionExplain[i])].every(bilingual)).toBe(true)
    }
  })
  it('has the right key', () => {
    for (const q of many(quizzes.hosts, { prefix: [20, 29] })) expect(q.options[0]).toBe(solve(q.text.en).hosts)
    for (const q of many(quizzes.mask, { prefix: [10, 29] })) expect(q.options[0]).toBe(solve(q.text.en).mask)
    for (const q of many(quizzes.broadcast, { prefix: [25, 30] })) expect(q.options[0]).toBe(solve(q.text.en).broadcast)
    for (const q of many(quizzes.sameSubnet, { prefix: [26, 29] })) {
      const [, ip, p] = q.text.en.match(/([\d.]+)\/(\d+)/)
      const net = a => toBits(a).slice(0, Number(p))
      expect(q.options.map(o => net(o) === net(ip))).toEqual([true, false, false, false])
      expect(q.options[0]).not.toBe(ip)
    }
    for (const q of many(quizzes.class, {})) {
      const [a, b] = q.text.en.match(/[\d.]+/)[0].split('.').map(Number)
      const cls = a < 128 ? 'A' : a < 192 ? 'B' : 'C'
      const priv = a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168)
      expect(q.options[0].en).toBe(`Class ${cls}, ${priv ? 'private' : 'public'}`)
    }
  })
})

describe('typed answers', () => {
  it.each([
    ['ip', '192,168,1,0', '192.168.1.0', true], ['ip', ' 192.168.1.0 ', '192.168.1.0', true], ['ip', '192.168.1', '192.168.1.0', false],
    ['int', '65,534', '65534', true], ['int', '65.534', '65534', true], ['int', '62', '62', true], ['int', '6.2', '62', false], ['int', '', '62', false],
    ['bin', '10110010', '1011 0010', true], ['bin', '1100', '0000 1100', true], ['bin', '', '0000 1100', false],
    ['hex', '0xb2', 'B2', true], ['hex', 'b3', 'B2', false], ['oct', '0262', '262', true],
  ])('%s %j against %j is %s', (kind, given, answer, ok) => expect(matches(kind, given, answer)).toBe(ok))
})
