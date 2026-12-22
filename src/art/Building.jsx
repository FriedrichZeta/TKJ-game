// The eight campus buildings, one per world. Windows light up when a world has levels to play.
const HUES = {
  1: ['#e07a3c', '#b85a24'], 2: ['#a9714b', '#825233'], 3: ['#3f7fe0', '#2b5fb4'], 4: ['#3aa57a', '#28795a'],
  5: ['#2f9fc0', '#20768f'], 6: ['#8a86a8', '#686485'], 7: ['#5868c8', '#414e9c'], 8: ['#d9c6a0', '#b39f77'],
}

function Shape({ id, a, b, win }) {
  // Win: a grid of windows; a = lit face, b = shaded face and roof edge.
  const Win = ({ x, y, cols, rows, w = 8, h = 9, gx = 14, gy = 16 }) =>
    Array.from({ length: cols * rows }, (_, i) => (
      <rect key={i} x={x + (i % cols) * gx} y={y + Math.floor(i / cols) * gy} width={w} height={h} rx="1.5" fill={win} />
    ))
  switch (id) {
    case 1: return <>
      <path d="M24 60h112v70H24z" fill={a} /><path d="M104 60h32v70h-32z" fill={b} /><path d="M18 50h124v12H18z" fill={b} />
      <Win x={34} y={72} cols={2} rows={2} /><Win x={110} y={72} cols={2} rows={3} w={7} h={8} gx={12} />
      <path d="M66 92h30v38H66z" fill="#0a1b3d" /><path d="M69 95h11v35H69zM82 95h11v35H82z" fill={win} /><path d="M58 84h46l5 9H53z" fill="#f4f7ff" />
      <path d="M44 50V16" stroke="#f4f7ff" strokeWidth="3" /><path d="M45 17c10-6 16 6 28 0v18c-12 6-18-6-28 0z" fill="#ff9a4d" />
    </>
    case 2: return <>
      <path d="M16 62l30-24v24l30-24v24l30-24v24l38-24v92H16z" fill={a} /><path d="M46 38v24H16zM76 38v24H46zM106 38v24H76zM144 38v24h-38z" fill={b} />
      <path d="M28 82h56v48H28z" fill="#0a1b3d" /><path d="M32 86h48v7H32zM32 96h48v7H32zM32 106h48v7H32z" fill={win} />
      <g transform="translate(116 90)"><circle r="15" fill="none" stroke="#f4f7ff" strokeWidth="6" strokeDasharray="7 4.8" /><circle r="11" fill="#f4f7ff" /><circle r="5" fill={b} /></g>
      <path d="M128 20h10v26h-10z" fill={b} />
    </>
    case 3: return <>
      <path d="M18 66h36v64H18z" fill={b} /><path d="M108 54h36v76h-36z" fill={b} /><path d="M50 32h62v98H50z" fill={a} /><path d="M94 32h18v98H94z" fill={b} />
      <Win x={57} y={42} cols={3} rows={4} w={7} gx={12} /><Win x={24} y={76} cols={2} rows={3} /><Win x={119} y={66} cols={2} rows={3} w={7} gx={12} />
      <path d="M81 32V10M72 32l9-14 9 14" stroke="#f4f7ff" strokeWidth="3" fill="none" /><circle cx="81" cy="9" r="4" fill="#ff9a4d" />
      <path d="M72 108h18v22H72z" fill="#0a1b3d" />
    </>
    case 4: return <>
      <path d="M54 44h48v86H54z" fill={a} /><path d="M86 44h16v86H86z" fill={b} /><path d="M46 34h64v12H46z" fill={b} />
      <Win x={60} y={54} cols={2} rows={4} gx={13} /><path d="M20 92h34v38H20z" fill={b} /><Win x={27} y={100} cols={2} rows={1} gx={12} />
      <path d="M116 130V22M96 22h52M116 12l28 10M116 12L98 22" stroke="#ffd166" strokeWidth="4" fill="none" strokeLinejoin="round" />
      <path d="M140 22v26" stroke="#f4f7ff" strokeWidth="2" /><path d="M132 48h16v11h-16z" fill="#f4f7ff" />
    </>
    case 5: return <>
      <path d="M66 66h28l6 64H60z" fill={a} /><path d="M84 66h10l6 64H86z" fill={b} />
      <path d="M36 34h88l-14 34H50z" fill="#0a1b3d" /><path d="M42 38h20l6 26H53zM66 38h28v26H71zM98 38h20l-11 26H94z" fill={win} />
      <path d="M32 26h96v10H32z" fill={b} /><path d="M80 26V8" stroke="#f4f7ff" strokeWidth="3" /><path d="M66 14a14 14 0 0028 0z" fill="#f4f7ff" />
      <path d="M20 104h40v26H20zM100 104h40v26h-40z" fill={b} /><Win x={27} y={112} cols={2} rows={1} /><Win x={109} y={112} cols={2} rows={1} />
    </>
    case 6: return <>
      <path d="M14 48h8v8h8v-8h8v8h8v-8h8v82H14z" fill={b} /><path d="M106 48h8v8h8v-8h8v8h8v-8h8v82h-40z" fill={b} />
      <path d="M46 66h8v8h10v-8h10v8h12v-8h10v8h10v-8h8v64H46z" fill={a} />
      <Win x={30} y={70} cols={1} rows={2} w={7} h={12} gy={22} /><Win x={123} y={70} cols={1} rows={2} w={7} h={12} gy={22} />
      <path d="M80 78c7 6 12 7 18 7 0 16-6 26-18 31-12-5-18-15-18-31 6 0 11-1 18-7z" fill="#f4f7ff" />
      <path d="M71 98l7 7 12-13" stroke={b} strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </>
    case 7: return <>
      {[[16, 52], [60, 28], [106, 44]].map(([x, y]) => (
        <g key={x}>
          <path d={`M${x} ${y}h38V130H${x}z`} fill={a} /><path d={`M${x + 30} ${y}h8V130h-8z`} fill={b} />
          {Array.from({ length: Math.floor((122 - y) / 13) }, (_, i) => (
            <g key={i}><rect x={x + 5} y={y + 7 + i * 13} width="21" height="8" rx="2" fill="#0a1b3d" />
              <circle cx={x + 9} cy={y + 11 + i * 13} r="2" fill={win} /><path d={`M${x + 14} ${y + 11 + i * 13}h9`} stroke={win} strokeWidth="2" /></g>
          ))}
        </g>
      ))}
    </>
    default: return <>
      <path d="M80 18l62 34H18z" fill={a} /><path d="M80 18l62 34H80z" fill={b} /><path d="M22 52h116v9H22z" fill="#f4f7ff" />
      <path d="M28 61h104v55H28z" fill="#0a1b3d" /><path d="M66 74h28v42H66z" fill={win} />
      {[30, 50, 98, 118].map(x => <path key={x} d={`M${x} 61h12v55h-12z`} fill={a} />)}
      <path d="M22 116h116v7H22zM14 123h132v7H14z" fill="#f4f7ff" /><circle cx="80" cy="39" r="7" fill="#f4f7ff" />
    </>
  }
}

export default function Building({ id, lit, ...props }) {
  const [a, b] = HUES[id]
  return (
    <svg viewBox="0 0 160 136" aria-hidden {...props}>
      <ellipse cx="80" cy="130" rx="74" ry="6" fill="#07142f" opacity=".55" />
      <g style={lit ? undefined : { filter: 'grayscale(1) contrast(.6) brightness(.5) sepia(1) hue-rotate(186deg) saturate(2.4)' }}>
        <Shape id={id} a={a} b={b} win={lit ? '#ffe1a0' : '#2b4478'} />
      </g>
    </svg>
  )
}
