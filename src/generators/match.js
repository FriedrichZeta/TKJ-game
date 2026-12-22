import { parseIp } from '../net/ipv4.js'

const digits = (text, prefix) => String(text).toLowerCase().replace(/\s+/g, '').replace(prefix, '').replace(/^0+(?=.)/, '')
const READ = {
  ip: parseIp,
  // Host counts may carry thousands separators: 65,534 or 65.534.
  int: t => (/^\d+$|^\d{1,3}([.,\s]\d{3})+$/.test(String(t).trim()) ? Number(String(t).replace(/[.,\s]/g, '')) : null),
  bin: t => digits(t, /^0b/),
  oct: t => digits(t, /^0o/),
  hex: t => digits(t, /^0x/),
}

/** Compares values, not typing: leading zeros, spaces, and letter case don't matter. */
export function matches(kind, given, answer) {
  const value = READ[kind](given)
  return value !== null && value !== '' && value === READ[kind](answer)
}
