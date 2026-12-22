import catalog from './catalog.json'
import world1 from './world1.json'
import world2 from './world2.json'
import world3 from './world3.json'
import world4 from './world4.json'

// To add a world's content, write its JSON pack and list it here.
export const packs = [world1, world2, world3, world4]

const levels = Object.fromEntries(packs.flatMap(p => p.levels).map(l => [l.id, l]))
const configs = Object.assign({}, ...packs.map(p => p.configs))
const pools = Object.assign({}, ...packs.map(p => p.questions))

export const worlds = catalog.worlds
export const getWorld = id => worlds.find(w => w.id === id)
export const worldOf = levelId => worlds.find(w => w.levels.some(l => l.id === levelId))
/** Catalog entry (title, engines, domains): exists for every level, built or not. */
export const getEntry = id => worldOf(id)?.levels.find(l => l.id === id)
/** Full content: exists only for built levels. */
export const getLevel = id => levels[id]
export const getConfig = id => configs[id]
export const getPool = id => pools[id] ?? []
export const builtLevels = new Set(Object.keys(levels))
