import type { Save } from './frame'
import { clamp } from '../config'
import type { SimState } from '../sim/types'
import { payout } from '../sim/economy'
const key = 'bosphorus-breakfast-v1'
export const catalogue = {
  foil: ['vehicle', 0],
  jetski: ['vehicle', 800],
  kalkan: ['vehicle', 1400],
  simsek: ['vehicle', 2200],
  sesame: ['board', 0],
  tulip: ['board', 150],
  ferry: ['board', 150],
  wood: ['tray', 0],
  copper: ['tray', 300],
  brass: ['tray', 600],
  foam: ['trail', 0],
  mint: ['trail', 150],
  rose: ['trail', 150],
  moda: ['outfit', 0],
  sailor: ['outfit', 100],
  wind: ['outfit', 200],
  none: ['hat', 0],
  fisherman: ['hat', 150],
  straw: ['hat', 150],
} as const
type Item = keyof typeof catalogue
const free = Object.keys(catalogue).filter(
  (id) => catalogue[id as Item][1] === 0,
)
export const sizes = { wood: 12, copper: 15, brass: 18 } as const
export const capacity = (s: Save) => sizes[s.tray]

export function dockGoal(s: Save) {
  if (!s.arrivals) return
  if (s.arrivals === 1 && !s.owned.includes('sailor')) return 'sailor'
  if (s.arrivals >= 4 && s.owned.includes('jetski')) {
    if (!s.owned.includes('kalkan')) return 'kalkan'
    if (!s.owned.includes('simsek')) return 'simsek'
  }
  const tray = s.owned.includes('copper') ? 'brass' : 'copper'
  if (
    !s.owned.includes('brass') &&
    s.money >= catalogue[tray][1] &&
    ((s.owned.includes('jetski') && s.owned.includes('wind')) ||
      (s.arrivals % 2 === 0 && s.money < catalogue.jetski[1]))
  )
    return tray
  if (!s.owned.includes('jetski')) return 'jetski'
  if (!s.owned.includes('sailor')) return 'sailor'
  if (!s.owned.includes('wind')) return 'wind'
}

function stored() {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}
export function readSave(
  raw = stored(),
  lang = 'en',
  touch = false,
  reduced = false,
): Save {
  let o: Partial<Save> = {}
  try {
    const value = JSON.parse(raw || 'null')
    if (value && typeof value === 'object') o = value
  } catch {}
  const items = Array.isArray(o.owned)
    ? o.owned.filter(
        (k) => typeof k === 'string' && Object.hasOwn(catalogue, k),
      )
    : []
  const owned = Array.from(new Set([...free, ...items]))
  const num = (v: unknown) =>
    typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : 0
  return {
    money: Math.floor(clamp(num(o.money), 0, 999999)),
    arrivals: Math.floor(num(o.arrivals)),
    owned,
    bestPoints: Math.floor(clamp(num(o.bestPoints), 0, 3100)),
    bestSimit: Math.min(sizes.brass, Math.floor(num(o.bestSimit))),
    bestTime: num(o.bestTime),
    vehicle:
      (o.vehicle === 'jetski' ||
        o.vehicle === 'kalkan' ||
        o.vehicle === 'simsek') &&
      owned.includes(o.vehicle)
        ? o.vehicle
        : 'foil',
    board:
      (o.board === 'tulip' || o.board === 'ferry') && owned.includes(o.board)
        ? o.board
        : 'sesame',
    tray:
      (o.tray === 'copper' || o.tray === 'brass') && owned.includes(o.tray)
        ? o.tray
        : 'wood',
    trail:
      (o.trail === 'mint' || o.trail === 'rose') && owned.includes(o.trail)
        ? o.trail
        : 'foam',
    outfit:
      (o.outfit === 'sailor' || o.outfit === 'wind') && owned.includes(o.outfit)
        ? o.outfit
        : 'moda',
    hat:
      (o.hat === 'fisherman' || o.hat === 'straw') && owned.includes(o.hat)
        ? o.hat
        : 'none',
    hintsSeen: Array.isArray(o.hintsSeen)
      ? o.hintsSeen.filter((h) => typeof h === 'string')
      : [],
    lang:
      o.lang === 'en' || o.lang === 'tr'
        ? o.lang
        : lang.startsWith('tr')
          ? 'tr'
          : 'en',
    quality:
      o.quality === 'high' || o.quality === 'balanced' || o.quality === 'smooth'
        ? o.quality
        : touch
          ? 'balanced'
          : 'high',
    muted: o.muted === true,
    reducedMotion:
      typeof o.reducedMotion === 'boolean' ? o.reducedMotion : reduced,
  }
}
export function persist(
  save: Save,
  write = (v: string) => localStorage.setItem(key, v),
) {
  try {
    write(JSON.stringify(save))
  } catch {
    /* The in-memory game remains playable. */
  }
}
export function buy(save: Save, id: string) {
  if (!Object.hasOwn(catalogue, id)) return
  const [slot, cost] = catalogue[id as Item]
  if (!save.owned.includes(id)) {
    if (save.money < cost) return
    save.money -= cost
    save.owned.push(id)
  }
  Object.assign(save, { [slot]: id })
}
export function finishRun(save: Save, s: SimState) {
  save.bestPoints = Math.max(save.bestPoints, s.points)
  const deposit = !save.arrivals && s.status === 'arrived'
  const pay = s.status === 'arrived' ? payout(deposit, s.simit, s.time) : 0
  const best =
    s.status === 'arrived' &&
    (s.simit > save.bestSimit ||
      (s.simit === save.bestSimit && s.time < save.bestTime))
  if (best) {
    save.bestSimit = s.simit
    save.bestTime = s.time
  }
  if (s.status === 'arrived') {
    save.arrivals++
    save.money = Math.min(999999, save.money + pay)
  }
  return { deposit, pay, best }
}
