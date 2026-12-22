import Building from './Building.jsx'

// TIA-568B order, pins 1 to 8, seen with the contacts facing you and the cable below.
const WIRES = [
  ['#ff9a4d', true], ['#ff9a4d'], ['#4cc38a', true], ['#4f8ff0'], ['#4f8ff0', true], ['#4cc38a'], ['#a9714b', true], ['#a9714b'],
]
const STARS = [[24, 30], [66, 78], [38, 128], [98, 22], [336, 26], [372, 84], [322, 120], [288, 44], [14, 190], [388, 168]]

/** Start-screen picture: one plug, eight wires, eight campus buildings. */
export default function CampusHero({ label, className }) {
  return (
    <svg viewBox="0 0 400 330" role="img" aria-label={label} className={className}>
      {STARS.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 3 ? 1.5 : 2.5} fill="#bfd0f2" />)}
      <clipPath id="ground"><rect y="200" width="400" height="130" rx="28" /></clipPath>
      <path clipPath="url(#ground)" d="M0 268q100-26 200-14t200-6v82H0z" fill="#0a1b3d" />
      {WIRES.map(([color, striped], i) => {
        const x = 154 + i * 13.1, end = 26 + i * 49.7
        const d = `M${x} 78V136C${x} 210 ${end} 196 ${end} 282`
        return (
          <g key={i} fill="none" strokeWidth="8">
            <path d={d} stroke={striped ? '#f4f7ff' : color} />
            {striped && <path d={d} stroke={color} strokeDasharray="9 11" />}
          </g>
        )
      })}
      {/* Plug: clear body, gold contacts, pin 1 on the left. */}
      <path d="M140 26h120v88l-10 12H150l-10-12z" fill="#dfeaff" fillOpacity=".3" stroke="#f4f7ff" strokeWidth="4" strokeLinejoin="round" />
      <path d="M140 92h120" stroke="#f4f7ff" strokeWidth="3" opacity=".7" />
      {WIRES.map((_, i) => <rect key={i} x={149.5 + i * 13.1} y="30" width="9" height="34" rx="2" fill="#ffd166" />)}
      <path d="M147 34v52" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".7" />
      {WIRES.map((_, i) => <Building key={i} id={i + 1} lit x={i * 49.7 + 1} y={i % 2 ? 268 : 254} width="50" height="46" />)}
      <path clipPath="url(#ground)" d="M0 312h400v18H0z" fill="#071430" />
    </svg>
  )
}
