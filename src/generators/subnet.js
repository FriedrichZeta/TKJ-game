import { classOf, formatIp, isPrivate, maskOf, parseIp, subnetInfo, usableHosts } from '../net/ipv4.js'
import { choices, int, pick } from './random.js'

const range = ([lo, hi], rng) => int(rng, lo, hi)

/** A private host address (never the network or broadcast address) for a prefix of /8 to /30. */
function privateHost(prefix, rng) {
  const bases = [['10.0.0.0', 8], ['172.16.0.0', 12], ['192.168.0.0', 16]].filter(([, p]) => p <= prefix)
  const [base, p] = pick(rng, bases)
  const net = subnetInfo(parseIp(base) + int(rng, 0, 2 ** (32 - p) - 1), prefix)
  return int(rng, net.first, net.last)
}

const F = {
  mask: { kind: 'ip', label: { en: 'Subnet mask', id: 'Subnet mask' } },
  gateway: { kind: 'ip', label: { en: 'Default gateway', id: 'Default gateway' } },
  network: { kind: 'ip', label: { en: 'Network', id: 'Network' } },
  first: { kind: 'ip', label: { en: 'First host', id: 'Host pertama' } },
  last: { kind: 'ip', label: { en: 'Last host', id: 'Host terakhir' } },
  broadcast: { kind: 'ip', label: { en: 'Broadcast', id: 'Broadcast' } },
  hosts: { kind: 'int', label: { en: 'Usable hosts', id: 'Jumlah host' } },
}
const field = (key, answer) => ({ key, ...F[key], answer: String(answer) })
const both = s => ({ en: s, id: s })

/** The octet where the prefix ends, and the block size counted in that octet. */
const block = prefix => ({ octet: Math.ceil(prefix / 8), size: 2 ** ((8 - (prefix % 8)) % 8) })

function maskStep(prefix) {
  const mask = formatIp(maskOf(prefix))
  return { en: `/${prefix} means ${prefix} one-bits, so the mask is ${mask}.`, id: `/${prefix} berarti ada ${prefix} bit bernilai 1, jadi mask-nya ${mask}.` }
}
function hostStep(prefix) {
  const h = 32 - prefix
  return { en: `${h} host bits are left: 2^${h} − 2 = ${usableHosts(prefix)} usable hosts.`, id: `Tersisa ${h} bit host: 2^${h} − 2 = ${usableHosts(prefix)} host yang bisa dipakai.` }
}
function blockStep(ip, prefix) {
  const { octet, size } = block(prefix)
  const s = subnetInfo(ip, prefix)
  if (prefix % 8 === 0) return { en: `/${prefix} ends exactly after octet ${octet}, so the network address keeps ${octet === 1 ? 'that octet' : `the first ${octet} octets`} and sets the rest to 0: ${formatIp(s.network)}.`, id: `/${prefix} berakhir tepat setelah oktet ${octet}, jadi alamat network mempertahankan ${octet === 1 ? 'oktet itu' : `${octet} oktet pertama`} dan sisanya 0: ${formatIp(s.network)}.` }
  const o = n => (n >>> (32 - octet * 8)) & 255
  return {
    en: `The block size is 256 − ${o(s.mask)} = ${size} in octet ${octet}. ${o(ip)} falls in the block that starts at ${o(s.network)}, so the network is ${formatIp(s.network)}.`,
    id: `Ukuran blok adalah 256 − ${o(s.mask)} = ${size} di oktet ${octet}. ${o(ip)} ada di blok yang dimulai dari ${o(s.network)}, jadi network-nya ${formatIp(s.network)}.`,
  }
}
function broadcastStep(s) {
  return { en: `The broadcast is the last address before the next block: ${formatIp(s.broadcast)}. Usable hosts are everything between the two.`, id: `Broadcast adalah alamat terakhir sebelum blok berikutnya: ${formatIp(s.broadcast)}. Host yang bisa dipakai adalah semua alamat di antara keduanya.` }
}
const BLOCK_HINT = { en: 'Block size = 256 minus the last mask octet that isn’t 0. Networks start at multiples of it.', id: 'Ukuran blok = 256 dikurangi oktet mask terakhir yang bukan 0. Network dimulai di kelipatannya.' }
const HOST_HINT = { en: 'Host bits = 32 minus the prefix. Usable hosts = 2 to the power of host bits, minus 2.', id: 'Bit host = 32 dikurangi prefix. Jumlah host = 2 pangkat bit host, dikurangi 2.' }

/** Prefix to mask and host count. */
export function mask({ prefix }, rng = Math.random) {
  const p = range(prefix, rng)
  return {
    kind: 'mask',
    text: { en: `Work out the mask and the size of a /${p} subnet.`, id: `Hitung mask dan ukuran subnet /${p}.` },
    fields: [field('mask', formatIp(maskOf(p))), field('hosts', usableHosts(p))],
    steps: [maskStep(p), hostStep(p)],
    hint: HOST_HINT,
  }
}

/** The full picture of the subnet around one host. */
export function subnet({ prefix }, rng = Math.random) {
  const p = range(prefix, rng)
  const ip = privateHost(p, rng)
  const s = subnetInfo(ip, p)
  return {
    kind: 'subnet',
    text: { en: `A PC has the address ${formatIp(ip)}/${p}. Describe its subnet.`, id: `Sebuah PC punya alamat ${formatIp(ip)}/${p}. Jabarkan subnet-nya.` },
    fields: [...['network', 'first', 'last', 'broadcast'].map(k => field(k, formatIp(s[k]))), field('hosts', s.hosts)],
    steps: [blockStep(ip, p), broadcastStep(s), hostStep(p)],
    hint: BLOCK_HINT,
  }
}

/** Fill in a workstation's network settings from a work order. */
export function workstation({ prefix }, rng = Math.random) {
  const p = pick(rng, prefix)
  const ip = privateHost(p, rng)
  const s = subnetInfo(ip, p)
  const pc = ip === s.first ? s.first + 1 : ip
  const net = formatIp(s.network)
  return {
    kind: 'workstation',
    text: {
      en: `Work order: the PC gets ${formatIp(pc)}/${p}. The router uses the first usable address in that network. Fill in the PC’s settings.`,
      id: `Perintah kerja: PC mendapat alamat ${formatIp(pc)}/${p}. Router memakai alamat pertama yang bisa dipakai di network itu. Isi pengaturan PC-nya.`,
    },
    fields: [field('mask', formatIp(s.mask)), field('network', net), field('gateway', formatIp(s.first))],
    steps: [maskStep(p), blockStep(pc, p), {
      en: `The first usable address is ${formatIp(s.first)}. The router has it, so it is the default gateway.`,
      id: `Alamat pertama yang bisa dipakai adalah ${formatIp(s.first)}. Alamat itu dipakai router, jadi itulah default gateway-nya.`,
    }],
    hint: { en: 'A /24 mask covers three octets, a /16 covers two, and a /8 covers one. The covered octets are the network.', id: 'Mask /24 mencakup tiga oktet, /16 dua oktet, dan /8 satu oktet. Oktet yang tercakup itulah network-nya.' },
  }
}

export function hostsQuiz({ prefix }, rng = Math.random) {
  const p = range(prefix, rng)
  const n = usableHosts(p)
  const other = q => [String(usableHosts(q)), { en: `${usableHosts(q)} is the size of a /${q}.`, id: `${usableHosts(q)} adalah ukuran /${q}.` }]
  return {
    ...choices([
      [String(n), hostStep(p)],
      [String(n + 2), { en: `${n + 2} still counts the network and broadcast addresses, which no host can use.`, id: `${n + 2} masih menghitung alamat network dan broadcast, yang tidak boleh dipakai host.` }],
      other(p + 1), other(p - 1),
    ]),
    kind: 'quiz-hosts',
    text: { en: `How many usable hosts fit in a /${p} subnet?`, id: `Berapa host yang bisa dipakai dalam subnet /${p}?` },
    hint: HOST_HINT,
  }
}

export function maskQuiz({ prefix }, rng = Math.random) {
  const p = range(prefix, rng)
  const other = q => [formatIp(maskOf(q)), { en: `${formatIp(maskOf(q))} is /${q}.`, id: `${formatIp(maskOf(q))} adalah /${q}.` }]
  return {
    ...choices([[formatIp(maskOf(p)), maskStep(p)], other(p - 1), other(p + 1), other(p - 2)]),
    kind: 'quiz-mask',
    text: { en: `Which subnet mask matches /${p}?`, id: `Subnet mask mana yang sama dengan /${p}?` },
    hint: { en: 'Fill the octets with one-bits from the left, 8 per octet. 192 is two one-bits, 224 is three.', id: 'Isi oktet dengan bit 1 dari kiri, 8 per oktet. 192 berarti dua bit 1, 224 berarti tiga.' },
  }
}

export function broadcastQuiz({ prefix }, rng = Math.random) {
  const p = range(prefix, rng)
  const ip = privateHost(p, rng)
  const s = subnetInfo(ip, p)
  const whole = subnetInfo(ip, 24).broadcast
  return {
    ...choices([
      [formatIp(s.broadcast), { en: `${blockStep(ip, p).en} ${broadcastStep(s).en}`, id: `${blockStep(ip, p).id} ${broadcastStep(s).id}` }],
      [formatIp(s.broadcast + 1), { en: 'That is where the next subnet starts.', id: 'Itu awal subnet berikutnya.' }],
      [formatIp(s.last), { en: 'That is the last usable host, one address before the broadcast.', id: 'Itu host terakhir yang bisa dipakai, satu alamat sebelum broadcast.' }],
      [formatIp(whole), { en: 'That is the broadcast of the whole /24.', id: 'Itu broadcast untuk seluruh /24.' }],
      [formatIp(s.network), { en: 'That is the network address, the first one in the subnet.', id: 'Itu alamat network, yang pertama di subnet.' }],
    ]),
    kind: 'quiz-broadcast',
    text: { en: `What is the broadcast address of the subnet that holds ${formatIp(ip)}/${p}?`, id: `Apa alamat broadcast dari subnet yang memuat ${formatIp(ip)}/${p}?` },
    hint: BLOCK_HINT,
  }
}

export function sameSubnetQuiz({ prefix }, rng = Math.random) {
  const p = range(prefix, rng)
  const ip = privateHost(p, rng)
  const s = subnetInfo(ip, p)
  let mate = int(rng, s.first, s.last - 1)
  if (mate >= ip) mate++
  // Hosts from other subnets of the same /24, so only the last octet decides.
  const base = subnetInfo(ip, 24).network
  const count = 256 / s.size
  const mine = (s.network - base) / s.size
  const others = Array.from({ length: Math.min(3, count - 1) }, (_, i) => {
    const o = subnetInfo(base + ((mine + i + 1) % count) * s.size, p)
    const host = int(rng, o.first, o.last)
    return [formatIp(host), { en: `${formatIp(host)} is in ${formatIp(o.network)}/${p}, a different subnet.`, id: `${formatIp(host)} ada di ${formatIp(o.network)}/${p}, subnet yang berbeda.` }]
  })
  return {
    ...choices([[formatIp(mate), {
      en: `${blockStep(ip, p).en} The subnet runs up to ${formatIp(s.broadcast)}, so ${formatIp(mate)} is inside.`,
      id: `${blockStep(ip, p).id} Subnet ini berakhir di ${formatIp(s.broadcast)}, jadi ${formatIp(mate)} ada di dalamnya.`,
    }], ...others]),
    kind: 'quiz-same',
    text: { en: `Which address can ${formatIp(ip)}/${p} reach without a router?`, id: `Alamat mana yang bisa dijangkau ${formatIp(ip)}/${p} tanpa router?` },
    hint: { en: 'Devices reach each other directly only inside the same subnet. Find its first and last address.', id: 'Perangkat hanya bisa saling menjangkau langsung di subnet yang sama. Cari alamat pertama dan terakhirnya.' },
  }
}

const SCOPE = { true: { en: 'private', id: 'privat' }, false: { en: 'public', id: 'publik' } }
const CLASS_RANGE = { A: '1–126', B: '128–191', C: '192–223' }

export function classQuiz(_, rng = Math.random) {
  // Public picks sit next to the private ranges, where mistakes happen.
  const [lo, hi] = pick(rng, [
    ['10.0.0.1', '10.255.255.254'], ['172.16.0.1', '172.31.255.254'], ['192.168.0.1', '192.168.255.254'],
    ['11.0.0.1', '12.255.255.254'], ['172.32.0.1', '172.40.255.254'], ['192.169.0.1', '192.170.255.254'],
  ])
  const ip = int(rng, parseIp(lo), parseIp(hi))
  const cls = classOf(ip), priv = isPrivate(ip), first = ip >>> 24
  const text = (c, s) => ({ en: `Class ${c}, ${SCOPE[s].en}`, id: `Kelas ${c}, ${SCOPE[s].id}` })
  const ranges = { en: 'The private ranges are 10.0.0.0/8, 172.16.0.0/12 (172.16 to 172.31), and 192.168.0.0/16.', id: 'Rentang privat adalah 10.0.0.0/8, 172.16.0.0/12 (172.16 sampai 172.31), dan 192.168.0.0/16.' }
  const where = { en: `The first octet, ${first}, is in ${CLASS_RANGE[cls]}, so this is class ${cls}.`, id: `Oktet pertama, ${first}, ada di ${CLASS_RANGE[cls]}, jadi ini kelas ${cls}.` }
  return {
    type: 'mcq',
    kind: 'quiz-class',
    text: { en: `What class is ${formatIp(ip)}, and is it public or private?`, id: `Termasuk kelas apa ${formatIp(ip)}, dan apakah publik atau privat?` },
    options: [text(cls, priv), text(cls, !priv), ...['A', 'B', 'C'].filter(c => c !== cls).map(c => text(c, priv))],
    answer: [0],
    explain: { en: `${where.en} ${ranges.en}`, id: `${where.id} ${ranges.id}` },
    optionExplain: { 1: { en: `The class is right, but check the range. ${ranges.en}`, id: `Kelasnya benar, tetapi periksa rentangnya. ${ranges.id}` }, 2: where, 3: where },
    hint: { en: 'The first octet gives the class: A is 1–126, B is 128–191, C is 192–223.', id: 'Oktet pertama menentukan kelas: A 1–126, B 128–191, C 192–223.' },
  }
}
