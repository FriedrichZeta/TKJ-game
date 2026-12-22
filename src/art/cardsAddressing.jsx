import { CABLE, GOLD, INK, L, LAYER, LINE, NIGHT, OK, PANEL, T, wrap } from './kit.jsx'

const NET = LAYER[3]
const Pc = ({ x, y }) => <g transform={`translate(${x} ${y})`}><rect width="56" height="38" rx="5" fill={INK} /><rect x="5" y="5" width="46" height="28" rx="2" fill={NIGHT} /><path d="M22 38h12v8H22zM14 46h28v4H14z" fill={INK} /></g>

function Anatomy({ tr }) {
  const cell = (row, y, h) => row.map((v, i) => (
    <g key={i}><rect x={4 + i * 79} y={y} width="75" height={h} rx="8" fill={i < 3 ? NET : CABLE} opacity={y > 90 ? 0.75 : 1} /><T x={41.5 + i * 79} y={y + h / 2 + 1} size={y > 90 ? 20 : 26} weight={800}>{v}</T></g>
  ))
  return <>
    <T x={120} y={14} fill={NET}>Network</T><T x={278} y={14} fill={CABLE}>Host</T>
    {cell([192, 168, 5, 20], 28, 54)}
    <T x={4} y={100} fill={INK} anchor="start">Subnet mask</T>{cell([255, 255, 255, 0], 114, 38)}
    <T x={160} y={168} fill={INK} size={15} weight={500}>{tr(L('24 bits for the network, 8 for hosts', '24 bit untuk network, 8 untuk host'))}</T>
  </>
}

function Classes({ tr }) {
  const rows = [['A', '1–126', 8, 1, CABLE], ['B', '128–191', 16, 2, OK], ['C', '192–223', 24, 3, NET]]
  return <>
    <T x={62} y={12} fill={INK} anchor="start" size={15}>{tr(L('First octet', 'Oktet pertama'))}</T>
    <T x={228} y={12} fill={INK} size={15}>Network</T>
    {rows.map(([c, range, prefix, n, color], i) => (
      <g key={c}>
        <rect x="4" y={28 + i * 50} width="44" height="42" rx="9" fill={color} /><T x={26} y={50 + i * 50} size={24} weight={800}>{c}</T>
        <T x={62} y={50 + i * 50} fill={INK} anchor="start" size={18}>{range}</T>
        {[0, 1, 2, 3].map(o => <rect key={o} x={152 + o * 30} y={34 + i * 50} width="26" height="30" rx="5" fill={o < n ? color : PANEL} stroke={o < n ? color : LINE} strokeWidth="2" />)}
        <T x={318} y={50 + i * 50} fill={INK} anchor="end">/{prefix}</T>
      </g>
    ))}
  </>
}

function Ranges({ tr }) {
  return <>
    <rect x="4" y="4" width="166" height="172" rx="14" fill={PANEL} /><T x={87} y={24} fill={INK}>{tr(L('Private', 'Privat'))}</T>
    {['10.0.0.0/8', '172.16.0.0/12', '192.168.0.0/16'].map((r, i) => <g key={r}><rect x="12" y={42 + i * 43} width="150" height="36" rx="8" fill={NET} /><T x={87} y={60.5 + i * 43} size={15} mono>{r}</T></g>)}
    <path d="M170 92h26M236 92h22" stroke={CABLE} strokeWidth="6" />
    <rect x="190" y="68" width="50" height="48" rx="8" fill={CABLE} /><T x={215} y={93} weight={800}>NAT</T>
    <circle cx="286" cy="92" r="30" fill="none" stroke={GOLD} strokeWidth="4" /><path d="M256 92h60M286 62c-18 16-18 44 0 60M286 62c18 16 18 44 0 60" fill="none" stroke={GOLD} strokeWidth="3" />
    <T x={280} y={142} fill={INK}>{tr(L('Public', 'Publik'))}</T>
  </>
}

function Settings({ tr }) {
  const rows = [[L('IP address', 'Alamat IP'), '192.168.5.20', INK], ['Subnet mask', '255.255.255.0', NET], ['Gateway', '192.168.5.1', CABLE]]
  return <>
    <rect x="4" y="4" width="312" height="172" rx="12" fill={PANEL} /><path d="M4 16a12 12 0 0112-12h288a12 12 0 0112 12v16H4z" fill={LINE} />
    {[22, 40, 58].map(x => <circle key={x} cx={x} cy="18" r="5" fill={NIGHT} />)}
    {rows.map(([label, value, color], i) => (
      <g key={i}><T x={16} y={58 + i * 45} fill={INK} anchor="start">{typeof label === 'string' ? label : tr(label)}</T><rect x="132" y={41 + i * 45} width="172" height="34" rx="7" fill={NIGHT} stroke={color} strokeWidth="2" /><T x={144} y={58.5 + i * 45} fill={color} anchor="start" mono>{value}</T></g>
    ))}
  </>
}

function Sharing({ tr }) {
  return <>
    <path d="M62 52h196M160 52v62" stroke={CABLE} strokeWidth="6" />
    <Pc x={6} y={28} /><Pc x={258} y={28} />
    <rect x="124" y="38" width="72" height="28" rx="6" fill={LAYER[2]} />{[0, 1, 2, 3].map(i => <rect key={i} x={131 + i * 15} y="47" width="11" height="11" rx="2" fill={NIGHT} />)}
    <path d="M136 104h48v16h-48z" fill={INK} /><rect x="124" y="116" width="72" height="34" rx="6" fill={LINE} /><path d="M136 134h48v26h-48z" fill={INK} /><path d="M142 142h36M142 150h24" stroke={NIGHT} strokeWidth="3" />
    <path d="M86 20h148" stroke={GOLD} strokeWidth="3" strokeDasharray="6 5" /><path d="M228 14l8 6-8 6" fill="none" stroke={GOLD} strokeWidth="3" /><T x={160} y={9} fill={GOLD} size={15}>SMB, TCP 445</T>
    <T x={200} y={122} fill={INK} anchor="start" size={15}>{tr(L('Shared printer', 'Printer bersama'))}</T><T x={200} y={144} fill={INK} anchor="start" size={15} weight={500}>{tr(L('fixed address', 'alamat tetap'))}</T>
  </>
}

function Borrow({ tr }) {
  const row = (y, prefix, n, note) => (
    <g key={prefix}>
      <T x={4} y={y + 22} fill={INK} anchor="start" size={20} weight={800}>/{prefix}</T>
      {Array.from({ length: 8 }, (_, i) => <g key={i}><rect x={54 + i * 33} y={y} width="30" height="42" rx="6" fill={i < n ? GOLD : CABLE} /><T x={69 + i * 33} y={y + 22} size={20} weight={800}>{i < n ? 'S' : 'H'}</T></g>)}
      <T x={54} y={y + 58} fill={INK} anchor="start" size={15} weight={500}>{tr(note)}</T>
    </g>
  )
  return <>
    <T x={54} y={12} fill={INK} anchor="start">{tr(L('Last octet', 'Oktet terakhir'))}</T>
    {row(26, 24, 0, L('1 network, 254 hosts', '1 network, 254 host'))}{row(106, 26, 2, L('4 subnets, 62 hosts each', '4 subnet, masing-masing 62 host'))}
  </>
}

function Blocks() {
  return <>
    <T x={160} y={14} fill={INK} mono>192.168.10.0/24</T>
    {[0, 64, 128, 192].map((n, i) => {
      const on = i === 1
      return <g key={n}><rect x={4 + i * 79} y="30" width="75" height="84" rx="10" fill={on ? GOLD : PANEL} stroke={on ? GOLD : LINE} strokeWidth="2" /><T x={41.5 + i * 79} y={56} fill={on ? NIGHT : INK} size={20} weight={800}>.{n}</T><T x={41.5 + i * 79} y={90} fill={on ? NIGHT : INK}>/26</T></g>
    })}
    <path d="M99 154v-34M91 128l8-9 8 9" stroke={CABLE} strokeWidth="4" fill="none" /><T x={99} y={166} fill={CABLE} size={18} weight={800}>.77</T>
    <T x={232} y={150} fill={INK}>256 − 192 = 64</T>
  </>
}

function Line({ tr }) {
  return <>
    <rect x="4" y="60" width="52" height="54" rx="8" fill={NET} /><rect x="60" y="60" width="200" height="54" rx="8" fill={OK} /><rect x="264" y="60" width="52" height="54" rx="8" fill={CABLE} />
    <T x={30} y={88} size={18} weight={800}>.64</T><T x={160} y={88} size={20} weight={800}>.65 – .126</T><T x={290} y={88} size={18} weight={800}>.127</T>
    <T x={4} y={42} fill={NET} anchor="start">Network</T><T x={160} y={134} fill={OK}>{tr(L('62 usable hosts', '62 host bisa dipakai'))}</T><T x={316} y={42} fill={CABLE} anchor="end">Broadcast</T>
    <T x={160} y={14} fill={INK} mono>192.168.10.64/26</T>
  </>
}

function Prefixes({ tr }) {
  return <>
    <T x={6} y={10} fill={INK} anchor="start" size={15}>Prefix</T><T x={148} y={10} fill={INK} size={15}>Mask</T><T x={314} y={10} fill={INK} anchor="end" size={15}>Host</T>
    {[25, 26, 27, 28, 29, 30].map((p, i) => {
      const y = 34 + i * 27, size = 2 ** (32 - p)
      return <g key={p}><rect x="0" y={y - 12} width="320" height="24" rx="5" fill={i % 2 ? NIGHT : PANEL} /><T x={8} y={y + 0.5} fill={GOLD} anchor="start" weight={800}>/{p}</T><T x={148} y={y + 0.5} fill={INK} size={15} mono>255.255.255.{256 - size}</T><T x={312} y={y + 0.5} fill={OK} anchor="end" weight={800}>{size - 2}</T></g>
    })}
    <title>{tr(L('Hosts per prefix', 'Jumlah host per prefix'))}</title>
  </>
}

export const addressing = {
  anatomy: wrap(Anatomy), classes: wrap(Classes), ranges: wrap(Ranges), settings: wrap(Settings), sharing: wrap(Sharing),
  borrow: wrap(Borrow), blocks: wrap(Blocks), line: wrap(Line), prefixes: wrap(Prefixes),
}
