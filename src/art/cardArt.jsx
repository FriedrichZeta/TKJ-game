// Illustrations for the study cards, keyed by the card's "svg" field.
// All use a 320 x 180 box, so 16-unit text stays readable on a 360 px phone.
const INK = '#f4f7ff', NIGHT = '#0a1b3d', PANEL = '#224788', LINE = '#6f92d1'
const CABLE = '#ff9a4d', OK = '#5fd99a', BLUE = '#4f8ff0', GOLD = '#ffd166', BAD = '#e5484d'
const LAYER = { 7: '#ff9a4d', 6: '#ffb87f', 5: '#ffd166', 4: '#5fd99a', 3: '#6cc7f0', 2: '#8fb0ff', 1: '#c3cbe6' }

const T = ({ x, y, children, fill = NIGHT, size = 16, anchor = 'middle', weight = 700, mono }) => (
  <text x={x} y={y} fill={fill} fontSize={size} fontWeight={weight} textAnchor={anchor} dominantBaseline="central" fontFamily={mono ? 'ui-monospace, monospace' : undefined}>{children}</text>
)
const L = (en, id) => ({ en, id })

function Controls({ tr }) {
  const rows = [L('Elimination', 'Eliminasi'), L('Substitution', 'Substitusi'), L('Engineering', 'Rekayasa teknik'), L('Administrative', 'Administratif'), L('PPE', 'APD')]
  const colors = [OK, '#a5dc7c', GOLD, CABLE, '#ff9b9b']
  const half = i => 150 - i * 26
  return rows.map((r, i) => (
    <g key={i}>
      <path d={`M${160 - half(i)} ${4 + i * 35}h${half(i) * 2}l-24 32H${160 - half(i) + 24}z`} fill={colors[i]} />
      <T x={160} y={20.5 + i * 35}>{tr(r)}</T>
    </g>
  ))
}

function Signs({ tr }) {
  const label = [L('Forbidden', 'Dilarang'), L('Required', 'Wajib'), L('Warning', 'Awas'), L('Safe', 'Aman')]
  return <>
    <circle cx="42" cy="72" r="30" fill="#fff" stroke={BAD} strokeWidth="8" />
    <path d="M42 92c-11 0-15-8-13-16 2-7 9-10 9-22 9 5 9 11 9 14 2-1 3-3 3-5 5 5 6 9 6 14 0 9-6 15-14 15z" fill={NIGHT} />
    <path d="M22 51l41 42" stroke={BAD} strokeWidth="8" />
    <circle cx="121" cy="72" r="34" fill="#1f5fd0" />
    <path d="M97 66h48M101 66c0 20 17 20 17 2h6c0 18 17 18 17-2" fill="#fff" fillOpacity=".25" stroke="#fff" strokeWidth="5" strokeLinejoin="round" />
    <path d="M200 38l37 66h-74z" fill="#ffd400" stroke={NIGHT} strokeWidth="6" strokeLinejoin="round" />
    <path d="M205 56l-15 24h10l-5 17 16-24h-10z" fill={NIGHT} />
    <path d="M246 38h68v68h-68z" fill="#12804a" /><path d="M273 50h14v15h15v14h-15v15h-14V79h-15V65h15z" fill="#fff" />
    {[42, 121, 200, 280].map((x, i) => <T key={x} x={x} y={138} fill={INK}>{tr(label[i])}</T>)}
  </>
}

function Esd({ tr }) {
  return <>
    <path d="M0 96c40-14 74-16 116-10 18 2 30 10 44 10 10 0 10 12 0 13l-24 2c18 4 22 8 20 14s-12 4-24 2c10 5 12 10 8 14-8 6-30-2-48-6-32-6-60-2-92 5z" fill="#c98d63" />
    <path d="M58 82l20-2 4 62-20 2z" fill="#1f5fd0" /><circle cx="70" cy="92" r="6" fill={INK} />
    <path d="M70 88C74 34 96 28 112 34s-2 22 6 24 6-26 16-24-2 24 6 26 6-26 16-24-2 22 8 22 14-16 36-16" fill="none" stroke={GOLD} strokeWidth="4" strokeLinecap="round" />
    <path d="M206 26h104v128H206z" fill={PANEL} stroke={INK} strokeWidth="4" /><path d="M220 66h58v48h-58zM290 40h8v60h-8z" fill={OK} opacity=".8" />
    <path d="M234 78h22v22h-22z" fill={NIGHT} /><path d="M196 36h18v12h-18z" fill={BAD} />
    <path d="M258 154v8M242 162h32M248 168h20M254 174h8" stroke={INK} strokeWidth="3" />
    <T x={12} y={164} fill={INK} anchor="start">{tr(L('Strap, cord, bare metal', 'Gelang, kabel, logam'))}</T>
  </>
}

function Emergency({ tr }) {
  const label = [L('Cut power', 'Putus listrik'), L('Alarm', 'Alarm'), L('CO2, not water', 'CO2, bukan air')]
  return <>
    {[0, 1, 2].map(i => <rect key={i} x={4 + i * 106} y="8" width="100" height="112" rx="14" fill={PANEL} />)}
    <rect x="30" y="24" width="48" height="80" rx="6" fill={INK} /><rect x="42" y="38" width="24" height="52" rx="4" fill={NIGHT} /><rect x="44" y="64" width="20" height="24" rx="3" fill={BAD} />
    <T x={54} y={51} fill={INK} size={14}>I</T><T x={54} y={77} fill="#fff" size={14}>O</T>
    <circle cx="160" cy="64" r="32" fill={BAD} /><circle cx="160" cy="64" r="22" fill="#fff" /><circle cx="160" cy="64" r="11" fill={NIGHT} />
    <path d="M250 50c0-10 32-10 32 0v56h-32z" fill={BAD} /><path d="M260 32h12v10h-12zM256 28h26v6h-26z" fill={INK} /><path d="M282 32c14 2 12 22 12 38" stroke={INK} strokeWidth="4" fill="none" /><path d="M289 68h10l5 18h-20z" fill={NIGHT} stroke={INK} strokeWidth="2" />
    <path d="M250 62h32v22h-32z" fill={INK} /><T x={266} y={73.5} size={13}>CO2</T>
    <T x={54} y={142} fill={INK} size={15}>{tr(label[0])}</T><T x={160} y={142} fill={INK} size={15}>{tr(label[1])}</T><T x={264} y={142} fill={INK} size={15}>{tr(label[2])}</T>
  </>
}

const OSI = ['Application', 'Presentation', 'Session', 'Transport', 'Network', 'Data Link', 'Physical']

function Osi() {
  return OSI.map((name, i) => (
    <g key={name}>
      <path d={`M40 ${3 + i * 25}h240v22H40z`} fill={LAYER[7 - i]} /><path d={`M280 ${3 + i * 25}l14-3v22l-14 3z`} fill={LAYER[7 - i]} opacity=".55" />
      <T x={58} y={14.5 + i * 25} weight={800}>{7 - i}</T><T x={160} y={14.5 + i * 25}>{name}</T>
    </g>
  ))
}

function TcpIp() {
  const groups = [['Application', 0, 3, 7], ['Transport', 3, 1, 4], ['Internet', 4, 1, 3], ['Link', 5, 2, 1]]
  return <>
    {OSI.map((name, i) => <g key={name}><path d={`M6 ${3 + i * 25}h138v22H6z`} fill={LAYER[7 - i]} /><T x={75} y={14.5 + i * 25}>{name}</T></g>)}
    {groups.map(([name, from, n, c]) => (
      <g key={name}>
        <path d={`M148 ${4 + from * 25}l26 0v${n * 25 - 5}h-26z`} fill={LAYER[c]} opacity=".3" />
        <path d={`M176 ${3 + from * 25}h138v${n * 25 - 3}H176z`} fill={LAYER[c]} /><T x={245} y={from * 25 + n * 12.5 + 2} weight={800}>{name}</T>
      </g>
    ))}
  </>
}

function Pdu({ tr }) {
  const box = { D: [246, 68, LAYER[7], 'Data'], T: [198, 46, LAYER[4], 'TCP'], I: [160, 36, LAYER[3], 'IP'], M: [104, 54, LAYER[2], 'MAC'] }
  const rows = [['Data', 'D'], ['Segment', 'TD'], ['Packet', 'ITD'], ['Frame', 'MITD']]
  return <>
    {rows.map(([name, parts], r) => (
      <g key={name}>
        <T x={4} y={19 + r * 35} fill={INK} anchor="start">{name}</T>
        {[...parts].map(p => { const [x, w, c, text] = box[p]; return <g key={p}><path d={`M${x} ${5 + r * 35}h${w}v28h-${w}z`} fill={c} /><T x={x + w / 2} y={19.5 + r * 35}>{text}</T></g> })}
      </g>
    ))}
    <T x={4} y={161} fill={INK} anchor="start">{tr(L('Bits', 'Bit'))}</T><T x={209} y={161} fill={LAYER[1]} mono>0110100101110101001</T>
  </>
}

function Devices({ tr }) {
  const rows = [
    ['Router', 3, L('reads IP', 'baca IP'), <g key="r"><rect x="98" y="16" width="66" height="26" rx="6" fill={LAYER[3]} /><path d="M108 16V4M154 16V4" stroke={LAYER[3]} strokeWidth="4" strokeLinecap="round" /><path d="M110 29h40M118 23l-8 6 8 6M142 23l8 6-8 6" stroke={NIGHT} strokeWidth="3" fill="none" /></g>],
    ['Switch', 2, L('reads MAC', 'baca MAC'), <g key="s"><rect x="92" y="78" width="78" height="26" rx="4" fill={LAYER[2]} />{[0, 1, 2, 3, 4].map(i => <rect key={i} x={98 + i * 14} y="86" width="10" height="10" rx="1.5" fill={NIGHT} />)}</g>],
    ['Hub', 1, L('repeats all', 'ulang semua'), <g key="h"><rect x="102" y="138" width="58" height="26" rx="4" fill={LAYER[1]} />{[0, 1, 2].map(i => <circle key={i} cx={116 + i * 15} cy="151" r="4.5" fill={NIGHT} />)}</g>],
  ]
  return rows.map(([name, layer, reads, icon], i) => (
    <g key={name}>
      <T x={6} y={29 + i * 61} fill={INK} anchor="start">{name}</T>{icon}
      <path d={`M176 ${29 + i * 61}h18`} stroke={LINE} strokeWidth="4" /><rect x="196" y={9 + i * 61} width="120" height="42" rx="10" fill={PANEL} />
      <T x={256} y={21 + i * 61} fill={LAYER[layer]} size={15}>{`${tr(L('Layer', 'Lapisan'))} ${layer}`}</T><T x={256} y={39 + i * 61} fill={INK} size={15} weight={500}>{tr(reads)}</T>
    </g>
  ))
}

const wrap = Art => ({ tr }) => <svg viewBox="0 0 320 180" aria-hidden className="block w-full">{Art({ tr })}</svg>

export const cardArt = {
  controls: wrap(Controls), signs: wrap(Signs), esd: wrap(Esd), emergency: wrap(Emergency),
  osi: wrap(Osi), tcpip: wrap(TcpIp), pdu: wrap(Pdu), devices: wrap(Devices),
}
