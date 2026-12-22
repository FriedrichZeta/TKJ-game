// Twisted-pair colors and the two TIA-568 pin orders, pins 1 to 8.
const c = (en, id, color, striped) => ({ text: { en, id }, color, striped })
export const WIRES = {
  wo: c('White-orange', 'Putih-oranye', '#ff9a4d', true), o: c('Orange', 'Oranye', '#ff9a4d'),
  wg: c('White-green', 'Putih-hijau', '#3fbf80', true), g: c('Green', 'Hijau', '#3fbf80'),
  wb: c('White-blue', 'Putih-biru', '#4f8ff0', true), b: c('Blue', 'Biru', '#4f8ff0'),
  wn: c('White-brown', 'Putih-cokelat', '#b07a52', true), n: c('Brown', 'Cokelat', '#b07a52'),
}
export const STANDARDS = {
  T568A: ['wg', 'g', 'wo', 'b', 'wb', 'o', 'wn', 'n'],
  T568B: ['wo', 'o', 'wg', 'b', 'wb', 'g', 'wn', 'n'],
}
