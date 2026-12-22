// Flat portraits: six for players, plus Mira. No real people.
const LOOKS = [
  { bg: '#ff9a4d', skin: '#c98d63', hair: '#22160f', top: '#17356e', style: 'short' },
  { bg: '#5fd99a', skin: '#f0c7a0', hair: '#5a3218', top: '#0a1b3d', style: 'long' },
  { bg: '#8fb6ff', skin: '#7a4b30', hair: '#120c0a', top: '#d8582f', style: 'curly' },
  { bg: '#ffd166', skin: '#b97a50', hair: '#1c3a78', top: '#1c3a78', style: 'scarf' },
  { bg: '#e7a7c8', skin: '#e2ad84', hair: '#2b1d18', top: '#28795a', style: 'bun' },
  { bg: '#bfd0f2', skin: '#f2cfae', hair: '#b85a24', top: '#5868c8', style: 'cap' },
]
const MIRA = { bg: '#ff9a4d', skin: '#a86b45', hair: '#1a1210', top: '#0a1b3d', style: 'bun', headset: true }

const HAIR = {
  short: 'M27 44c-3-20 9-29 23-29s26 9 23 29c-3-9-7-13-12-15-9 3-20 3-26 0-4 3-7 7-8 15z',
  long: 'M24 74c-4-14 0-24 0-34 0-17 12-26 26-26s26 9 26 26c0 10 4 20 0 34H64V38c-10 0-18-3-23-8-2 5-5 8-5 14v30z',
  bun: 'M27 45c-3-20 9-29 23-29s26 9 23 29c-2-9-7-14-13-16-8 5-22 5-26 4-4 3-6 6-7 12zM41 14a9 9 0 1118 0 9 9 0 01-18 0z',
  cap: 'M26 38c0-15 10-24 24-24s24 9 24 24zM24 36h60c0 5-4 7-10 7H26z',
}

export default function Avatar({ id = 0, mira, className }) {
  const l = mira ? MIRA : LOOKS[id] ?? LOOKS[0]
  return (
    <svg viewBox="0 0 100 100" aria-hidden className={className}>
      <rect width="100" height="100" rx="22" fill={l.bg} />
      {l.style === 'scarf' && <path d="M22 100V44c0-19 12-30 28-30s28 11 28 30v56z" fill={l.hair} />}
      {l.style === 'curly' && [[30, 34], [38, 23], [50, 18], [62, 23], [70, 34], [27, 45], [73, 45]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="11" fill={l.hair} />)}
      <path d="M16 100c0-19 14-27 34-27s34 8 34 27z" fill={l.top} />
      <path d="M41 62h18v14c-5 5-13 5-18 0z" fill={l.skin} /><path d="M41 66c5 5 13 5 18 0v5c-5 5-13 5-18 0z" fill="#000" opacity=".15" />
      <ellipse cx="50" cy="47" rx="21" ry="23" fill={l.skin} />
      {HAIR[l.style] && <path d={HAIR[l.style]} fill={l.hair} />}
      {l.style === 'curly' && <path d="M30 38c4-9 11-12 20-12s16 3 20 12c-12-6-28-6-40 0z" fill={l.hair} />}
      {l.style === 'scarf' && <path d="M29 47c0-16 9-23 21-23s21 7 21 23c0 11-5 19-10 22 14 2 21 12 21 31H18c0-19 7-29 21-31-5-3-10-11-10-22zm21-17c-10 0-16 6-16 18s7 20 16 20 16-8 16-20-6-18-16-18z" fillRule="evenodd" fill={l.hair} stroke="#0a1b3d" strokeOpacity=".25" />}
      <circle cx="42" cy="48" r="2.6" fill="#1a1210" /><circle cx="58" cy="48" r="2.6" fill="#1a1210" />
      <path d="M43 57c4 4 10 4 14 0" stroke="#1a1210" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      {l.headset && <g fill="none" stroke="#f4f7ff" strokeWidth="4" strokeLinecap="round"><path d="M28 46c0-32 44-32 44 0" /><path d="M72 55c0 9-6 12-13 12" strokeWidth="3" /><path d="M28 45v9M72 45v9" strokeWidth="8" /></g>}
    </svg>
  )
}
