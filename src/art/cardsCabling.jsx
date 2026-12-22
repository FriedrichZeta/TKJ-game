import { STANDARDS, WIRES } from '../content/cabling.js'
import { BAD, GOLD, INK, L, LINE, NIGHT, OK, PANEL, T, wrap } from './kit.jsx'

const Wire = ({ id, d, width = 11 }) => {
  const { color, striped } = WIRES[id]
  return <g fill="none" strokeWidth={width}><path d={d} stroke={striped ? '#f4f7ff' : color} />{striped && <path d={d} stroke={color} strokeDasharray="7 8" />}</g>
}

function Orders({ tr }) {
  const plug = (x, name) => (
    <g key={name}>
      <T x={x + 70} y={11} fill={INK} weight={800}>{name}</T>
      <path d={`M${x} 24h140v76H${x}z`} fill={PANEL} stroke={INK} strokeWidth="3" />
      {STANDARDS[name].map((id, i) => {
        const cx = x + 14 + i * 16
        return <g key={id}><rect x={cx - 5} y="29" width="10" height="18" rx="2" fill={GOLD} /><Wire id={id} d={`M${cx} 50v82`} /><T x={cx} y={146} fill={i < 3 || i === 5 ? GOLD : INK} size={15}>{i + 1}</T></g>
      })}
    </g>
  )
  return <>{plug(8, 'T568A')}{plug(172, 'T568B')}<T x={160} y={170} fill={GOLD} size={15}>{tr(L('Only pins 1, 2, 3, and 6 differ', 'Hanya pin 1, 2, 3, dan 6 yang beda'))}</T></>
}

function Pairs({ tr }) {
  const x = i => 48 + i * 32
  const arc = (a, b, h, id) => <path key={id} d={`M${x(a)} 66V${h + 10}q0-10 10-10H${x(b) - 10}q10 0 10 10V66`} fill="none" stroke={WIRES[id].color} strokeWidth="5" />
  return <>
    {arc(0, 1, 40, 'o')}{arc(2, 5, 16, 'g')}{arc(3, 4, 40, 'b')}{arc(6, 7, 40, 'n')}
    {STANDARDS.T568B.map((id, i) => <g key={id}><Wire id={id} d={`M${x(i)} 66v66`} width={14} /><T x={x(i)} y={146} fill={INK}>{i + 1}</T></g>)}
    <T x={160} y={170} fill={INK} size={15}>{tr(L('The green pair goes around the blue pair', 'Pasangan hijau mengapit pasangan biru'))}</T>
  </>
}

function Plug({ tr }) {
  return <>
    <path d="M0 62h196v56H0z" fill="#8fa6d6" /><path d="M0 104h196v14H0z" fill="#6f86b8" />
    {STANDARDS.T568B.map((id, i) => <Wire key={id} id={id} d={`M196 ${68 + i * 6.3}h98`} width={5} />)}
    <path d="M150 44h152v92H150z" fill="#dfeaff" fillOpacity=".25" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
    {[0, 1, 2].map(i => <path key={i} d={`M${268 + i * 11} 44v12`} stroke={GOLD} strokeWidth="6" />)}
    <path d="M166 44h20v18l-10 8-10-8z" fill={BAD} />
    <T x={150} y={18} fill={INK}>{tr(L('Clamp grips the jacket', 'Penjepit menahan jaket'))}</T><path d="M176 28v12" stroke={INK} strokeWidth="3" />
    <T x={210} y={164} fill={INK}>{tr(L('Wires reach the front', 'Kabel sampai ujung depan'))}</T><path d="M292 152v-34" stroke={INK} strokeWidth="3" />
  </>
}

function TesterArt({ tr }) {
  const row = (y, label, bad) => (
    <g key={y}>
      <T x={4} y={y - 28} fill={INK} anchor="start">{tr(label)}</T>
      <rect x="4" y={y - 14} width="312" height="40" rx="10" fill={PANEL} />
      {Array.from({ length: 8 }, (_, i) => {
        const off = bad && i === 2, cx = 28 + i * 38
        return <g key={i}><circle cx={cx - 8} cy={y + 6} r="8" fill={off ? NIGHT : OK} stroke={off ? BAD : OK} strokeWidth="3" /><T x={cx + 11} y={y + 6.5} fill={off ? '#ff9b9b' : INK}>{i + 1}</T></g>
      })}
    </g>
  )
  return <>{row(40, L('Good cable: all eight light up', 'Kabel bagus: kedelapannya menyala'))}{row(126, L('Wire 3 is open', 'Kabel 3 putus (open)'), true)}<path d="M4 84h312" stroke={LINE} strokeWidth="1.5" strokeDasharray="4 5" /></>
}

export const cabling = { orders: wrap(Orders), pairs: wrap(Pairs), plug: wrap(Plug), tester: wrap(TesterArt) }
