import { choices, int } from './random.js'

const NAMES = {
  2: { en: 'binary', id: 'biner' }, 8: { en: 'octal', id: 'oktal' },
  10: { en: 'decimal', id: 'desimal' }, 16: { en: 'hexadecimal', id: 'heksadesimal' },
}
const KIND = { 2: 'bin', 8: 'oct', 10: 'int', 16: 'hex' }

/** 0 to 255 written in a base; binary always shows all 8 bits, in two groups of four. */
export function write(n, base) {
  if (base === 2) return n.toString(2).padStart(8, '0').replace(/(....)(....)/, '$1 $2')
  return n.toString(base).toUpperCase()
}
const powers = n => [128, 64, 32, 16, 8, 4, 2, 1].filter(w => n & w)
const both = s => ({ en: s, id: s })
const digit = d => (d > 9 ? { en: `${d}, which is ${write(d, 16)}`, id: `${d}, yaitu ${write(d, 16)}` } : both(`${d}`))

/** Worked solution, as a list of steps. */
function steps(n, from, to) {
  if (n === 0) return [{ en: 'Zero is 0 in every base.', id: 'Nol tetap 0 di basis mana pun.' }]
  if (to === 10) {
    if (from === 2) return [{ en: 'Add the place values of the bits that are 1.', id: 'Jumlahkan nilai tempat dari bit yang bernilai 1.' }, both(`${powers(n).join(' + ')} = ${n}`)]
    const digits = [...n.toString(from)].map(d => parseInt(d, from))
    const terms = digits.map((d, i) => `${d} × ${from ** (digits.length - 1 - i)}`)
    const letters = [...new Set(digits.filter(d => d > 9))].map(d => `${write(d, 16)} = ${d}`)
    return [
      { en: `Multiply each digit by its place value.${letters.length ? ` Remember: ${letters.join(', ')}.` : ''}`, id: `Kalikan setiap digit dengan nilai tempatnya.${letters.length ? ` Ingat: ${letters.join(', ')}.` : ''}` },
      both(`${terms.join(' + ')} = ${n}`),
    ]
  }
  if (from === 10) {
    if (to === 2) return [{ en: 'Work from 128 down and use each value that still fits.', id: 'Mulai dari 128 ke bawah, pakai setiap nilai yang masih muat.' }, both(`${n} = ${powers(n).join(' + ')}`), both(`${n} = ${write(n, 2)}`)]
    const out = []
    for (let v = n; v > 0; v = Math.floor(v / to)) {
      const r = digit(v % to), q = Math.floor(v / to)
      out.push({ en: `${v} ÷ ${to} = ${q}, remainder ${r.en}`, id: `${v} ÷ ${to} = ${q}, sisa ${r.id}` })
    }
    return [...out, { en: `Read the remainders from last to first: ${write(n, to)}.`, id: `Baca sisanya dari yang terakhir: ${write(n, to)}.` }]
  }
  // Binary to or from octal or hexadecimal: regroup the bits.
  const base = from === 2 ? to : from
  const size = base === 16 ? 4 : 3
  const text = write(n, base)
  const pairs = [...text].map(d => `${d} = ${parseInt(d, base).toString(2).padStart(size, '0')}`).join(', ')
  return [
    { en: `One ${NAMES[base].en} digit stands for ${size} bits${from === 2 ? ', so group the bits from the right' : ''}.`, id: `Satu digit ${NAMES[base].id} mewakili ${size} bit${from === 2 ? ', jadi kelompokkan bit dari kanan' : ''}.` },
    both(pairs),
  ]
}

const hintFor = (from, to) => {
  if (to === 10) return from === 2
    ? { en: 'From left to right the bits are worth 128, 64, 32, 16, 8, 4, 2, 1.', id: 'Dari kiri ke kanan, bit bernilai 128, 64, 32, 16, 8, 4, 2, 1.' }
    : { en: `From right to left the digits are worth 1, ${from}, and ${from ** 2}.`, id: `Dari kanan ke kiri, digit bernilai 1, ${from}, dan ${from ** 2}.` }
  if (from === 10) return to === 2
    ? { en: 'Does 128 fit? If it does, write 1 and subtract it. Then try 64, 32, and so on.', id: 'Apakah 128 muat? Kalau ya, tulis 1 dan kurangi. Lalu coba 64, 32, dan seterusnya.' }
    : { en: `Keep dividing by ${to} and note the remainders.`, id: `Bagi terus dengan ${to} dan catat sisanya.` }
  return (from === 2 ? to : from) === 16
    ? { en: 'Each hexadecimal digit is exactly 4 bits. 10 is A and 15 is F.', id: 'Setiap digit heksadesimal tepat 4 bit. 10 adalah A dan 15 adalah F.' }
    : { en: 'Each octal digit is exactly 3 bits.', id: 'Setiap digit oktal tepat 3 bit.' }
}

/** One conversion with one answer field. */
export function convert({ from, to, min = 9, max = 254 }, rng = Math.random) {
  const n = int(rng, min, max)
  return {
    kind: `convert-${from}-${to}`,
    text: { en: `Convert ${NAMES[from].en} ${write(n, from)} to ${NAMES[to].en}.`, id: `Ubah ${NAMES[from].id} ${write(n, from)} ke ${NAMES[to].id}.` },
    fields: [{ key: 'value', kind: KIND[to], label: { en: `In ${NAMES[to].en}`, id: `Dalam ${NAMES[to].id}` }, answer: write(n, to) }],
    steps: steps(n, from, to),
    hint: hintFor(from, to),
  }
}

/** Build a number by switching eight bits on and off. */
export function bits({ min = 9, max = 254 } = {}, rng = Math.random) {
  const n = int(rng, min, max)
  return {
    kind: 'bits',
    board: 'bits',
    text: { en: `Switch on the bits that add up to ${n}.`, id: `Nyalakan bit yang jumlahnya ${n}.` },
    fields: [{ key: 'value', kind: 'bin', label: { en: 'Binary', id: 'Biner' }, answer: write(n, 2) }],
    steps: steps(n, 10, 2),
    hint: hintFor(10, 2),
  }
}

/** Conversion as multiple choice. Every wrong option is one flipped bit away. */
export function convertQuiz({ from, to, min = 17, max = 254 }, rng = Math.random) {
  const p = convert({ from, to, min, max }, rng)
  const n = parseInt(p.fields[0].answer.replace(' ', ''), to)
  const start = int(rng, 0, 7)
  const near = Array.from({ length: 8 }, (_, i) => n ^ (1 << ((start + i * 3) % 8))).filter(v => v > 0)
  const s = p.steps
  const explain = { en: s.map(x => x.en).join(' '), id: s.map(x => x.id).join(' ') }
  const value = v => (to === 10 ? write(v, from) : `${v}`)
  const [shown, base] = to === 10 ? [write(n, from), from] : [`${n}`, 10]
  return {
    ...choices([[write(n, to), explain], ...near.map(v => [write(v, to), {
      en: `${write(v, to)} equals ${value(v)} in ${NAMES[base].en}, not ${shown}.`,
      id: `${write(v, to)} sama dengan ${value(v)} dalam ${NAMES[base].id}, bukan ${shown}.`,
    }])]),
    kind: `quiz-${p.kind}`,
    text: { en: `What is ${NAMES[from].en} ${write(n, from)} in ${NAMES[to].en}?`, id: `Berapa ${NAMES[from].id} ${write(n, from)} dalam ${NAMES[to].id}?` },
    hint: p.hint,
  }
}
