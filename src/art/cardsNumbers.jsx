import { CABLE, GOLD, INK, L, LINE, NIGHT, OK, PANEL, T, wrap } from './kit.jsx'

const WEIGHTS = [128, 64, 32, 16, 8, 4, 2, 1]

function Bits() {
  return <>
    {WEIGHTS.map((w, i) => {
      const on = i < 2, x = 4 + i * 39.3
      return (
        <g key={w}>
          <T x={x + 18} y={22} fill={INK}>{w}</T>
          <rect x={x} y="38" width="36" height="64" rx="8" fill={on ? GOLD : PANEL} stroke={on ? GOLD : LINE} strokeWidth="2" />
          <T x={x + 18} y={70} size={28} fill={on ? NIGHT : INK} weight={800}>{on ? 1 : 0}</T>
        </g>
      )
    })}
    <path d="M22 108v14h40v-14M42 122v10" stroke={GOLD} strokeWidth="3" fill="none" />
    <T x={160} y={150} size={26} fill={INK} weight={800}>128 + 64 = 192</T>
  </>
}

function Subtract({ tr }) {
  let left = 178
  return WEIGHTS.map((w, i) => {
    const before = left, fits = w <= before
    if (fits) left -= w
    const y = 12 + i * 22
    return (
      <g key={w}>
        <T x={62} y={y} fill={fits ? GOLD : LINE} anchor="end" mono>{w}</T>
        <T x={84} y={y} fill={INK} anchor="start" size={15} weight={500}>{fits ? `${before} − ${w} = ${left}` : `${tr(L('too big for', 'terlalu besar untuk'))} ${before}`}</T>
        <rect x="270" y={y - 10} width="28" height="20" rx="4" fill={fits ? GOLD : PANEL} /><T x={284} y={y + 0.5} fill={fits ? NIGHT : INK} weight={800}>{fits ? 1 : 0}</T>
      </g>
    )
  })
}

function Nibbles() {
  const half = (x, bits, value, digit, color) => (
    <g key={x}>
      <rect x={x} y="6" width="140" height="42" rx="10" fill={PANEL} stroke={color} strokeWidth="3" /><T x={x + 70} y={28} size={26} fill={INK} mono>{bits}</T>
      <path d={`M${x + 70} 50v14`} stroke={color} strokeWidth="4" /><T x={x + 40} y={86} size={20} fill={INK}>{value} =</T>
      <rect x={x + 74} y="66" width="40" height="40" rx="8" fill={color} /><T x={x + 94} y={87} size={26} weight={800}>{digit}</T>
    </g>
  )
  return <>
    {half(12, '1011', 11, 'B', CABLE)}{half(168, '0010', 2, '2', OK)}
    {['A', 'B', 'C', 'D', 'E', 'F'].map((d, i) => (
      <g key={d}><rect x={6 + i * 52} y="122" width="48" height="52" rx="8" fill={PANEL} /><T x={30 + i * 52} y={138} fill={GOLD} size={18} weight={800}>{d}</T><T x={30 + i * 52} y={160} fill={INK}>{10 + i}</T></g>
    ))}
  </>
}

function Bases({ tr }) {
  const rows = [
    [L('Binary', 'Biner'), 2, '11000000', L('subnet masks', 'subnet mask'), GOLD],
    [L('Octal', 'Oktal'), 8, 'chmod 755', L('Linux permissions', 'izin file Linux'), OK],
    [L('Hexadecimal', 'Heksadesimal'), 16, '00:00:5E:00:53:01', L('MAC addresses', 'alamat MAC'), CABLE],
  ]
  return rows.map(([name, base, sample, use, color], i) => (
    <g key={base}>
      <rect x="4" y={4 + i * 59} width="312" height="54" rx="10" fill={PANEL} />
      <rect x="4" y={4 + i * 59} width="46" height="54" rx="10" fill={color} /><T x={27} y={32 + i * 59} size={20} weight={800}>{base}</T>
      <T x={62} y={20 + i * 59} fill={INK} anchor="start">{tr(name)}</T><T x={308} y={20 + i * 59} fill={INK} anchor="end" size={15} weight={500}>{tr(use)}</T>
      <T x={62} y={43 + i * 59} fill={color} anchor="start" mono>{sample}</T>
    </g>
  ))
}

export const numbers = { bits192: wrap(Bits), subtract: wrap(Subtract), nibbles: wrap(Nibbles), bases: wrap(Bases) }
