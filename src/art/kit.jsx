// Shared colors and helpers for the study card illustrations.
export const INK = '#f4f7ff', NIGHT = '#0a1b3d', PANEL = '#224788', LINE = '#6f92d1'
export const CABLE = '#ff9a4d', OK = '#5fd99a', BLUE = '#4f8ff0', GOLD = '#ffd166', BAD = '#e5484d'
export const LAYER = { 7: '#ff9a4d', 6: '#ffb87f', 5: '#ffd166', 4: '#5fd99a', 3: '#6cc7f0', 2: '#8fb0ff', 1: '#c3cbe6' }

export const T = ({ x, y, children, fill = NIGHT, size = 16, anchor = 'middle', weight = 700, mono }) => (
  <text x={x} y={y} fill={fill} fontSize={size} fontWeight={weight} textAnchor={anchor} dominantBaseline="central" fontFamily={mono ? 'ui-monospace, monospace' : undefined}>{children}</text>
)
export const L = (en, id) => ({ en, id })


export const wrap = Art => ({ tr }) => <svg viewBox="0 0 320 180" aria-hidden className="block w-full">{Art({ tr })}</svg>
