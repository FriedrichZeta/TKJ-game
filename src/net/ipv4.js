// IPv4 arithmetic on unsigned 32-bit numbers.

/** Dotted text to a number, or null. Accepts commas, which some phone keypads offer in place of dots. */
export function parseIp(text) {
  const parts = String(text).trim().replaceAll(',', '.').split('.')
  if (parts.length !== 4 || !parts.every(p => /^\d{1,3}$/.test(p) && Number(p) <= 255)) return null
  return parts.reduce((n, p) => n * 256 + Number(p), 0)
}

export const formatIp = n => [24, 16, 8, 0].map(s => (n >>> s) & 255).join('.')
export const maskOf = prefix => (prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0)

/** Usable hosts: /31 is a two-host point-to-point link (RFC 3021) and /32 is one host. */
export const usableHosts = prefix => (prefix === 32 ? 1 : prefix === 31 ? 2 : 2 ** (32 - prefix) - 2)

/** Everything about the subnet that holds `ip` (a number) at `prefix`. */
export function subnetInfo(ip, prefix) {
  const mask = maskOf(prefix)
  const size = 2 ** (32 - prefix)
  const network = (ip & mask) >>> 0
  const broadcast = network + size - 1
  const edge = prefix >= 31 ? 0 : 1
  return { prefix, mask, size, network, broadcast, first: network + edge, last: broadcast - edge, hosts: usableHosts(prefix) }
}

export function classOf(ip) {
  const a = ip >>> 24
  return a < 128 ? 'A' : a < 192 ? 'B' : a < 224 ? 'C' : a < 240 ? 'D' : 'E'
}

const inside = (ip, base, prefix) => ((ip & maskOf(prefix)) >>> 0) === parseIp(base)
/** RFC 1918 ranges. */
export const isPrivate = ip => inside(ip, '10.0.0.0', 8) || inside(ip, '172.16.0.0', 12) || inside(ip, '192.168.0.0', 16)
