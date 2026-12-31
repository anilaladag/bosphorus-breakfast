import type { Save } from './frame'
import { clamp } from '../config'
import type { SimState } from '../sim/types'
import { payout } from '../sim/economy'
const key = 'bosphorus-breakfast-v1'
const catalogue = {
  foil: ['vehicle', 0],
  jetski: ['vehicle', 800],
  sesame: ['board', 0],
  tulip: ['board', 150],
  ferry: ['board', 150],
  none: ['hat', 0],
  fisherman: ['hat', 150],
  straw: ['hat', 150],
} as const
type Item = keyof typeof catalogue
const free = ['foil', 'sesame', 'none']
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
    bestSimit: Math.min(12, Math.floor(num(o.bestSimit))),
    bestTime: num(o.bestTime),
    vehicle:
      o.vehicle === 'jetski' && owned.includes('jetski') ? 'jetski' : 'foil',
    board:
      (o.board === 'tulip' || o.board === 'ferry') && owned.includes(o.board)
        ? o.board
        : 'sesame',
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
