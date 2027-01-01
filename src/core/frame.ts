import type { SimState, SimEvent } from '../sim/types'
export type Phase =
  | 'title'
  | 'opening'
  | 'ride'
  | 'pause'
  | 'countdown'
  | 'ending'
  | 'result'
  | 'dock'
export type Quality = 'high' | 'balanced' | 'smooth'
export interface Save {
  arrivals: number
  money: number
  owned: string[]
  vehicle: import('../sim/types').VehicleId
  board: 'sesame' | 'tulip' | 'ferry'
  tray: 'wood' | 'copper' | 'brass'
  trail: 'foam' | 'mint' | 'rose'
  outfit: 'moda' | 'sailor' | 'wind'
  hat: 'none' | 'fisherman' | 'straw'
  hintsSeen: string[]
  bestPoints: number
  bestSimit: number
  bestTime: number
  lang: 'en' | 'tr'
  muted: boolean
  quality: Quality
  reducedMotion: boolean
}
export interface Frame {
  preview?:
    'sailor' | 'wind' | 'jetski' | 'kalkan' | 'simsek' | 'copper' | 'brass'
  s: SimState
  save: Save
  phase: Phase
  elapsed: number
  time: number
  dt: number
  scene: string
  lift: boolean
  steer: number
  events: SimEvent[]
  thumb?: boolean
  touch: boolean
  hud: boolean
  hint: string
  pay: number
  deposit: boolean
  best: boolean
  restart: number
}
export type Action =
  | 'start'
  | 'skip'
  | 'next'
  | 'pause'
  | 'resume'
  | 'restart'
  | 'shoo'
  | 'dock'
  | 'ride'
  | 'language'
  | 'mute'
  | 'motion'
  | 'quality'
  | 'reset'
  | 'buy'
  | 'hints'
export type Dispatch = (action: Action, value?: string) => void
