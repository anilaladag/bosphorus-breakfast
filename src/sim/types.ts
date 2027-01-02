import type { MapData } from '../world/mapData'
export type VehicleId = keyof typeof import('../config').vehicles
export type BotKind =
  'expert' | 'novice' | 'straight' | 'neverLift' | 'alwaysLift'
export type Status = 'riding' | 'arrived' | 'failed'
export interface SimInput {
  steer: number
  lift: boolean
  liftPressed: boolean
  shooPressed: boolean
}
export interface SimOptions {
  easyStart?: boolean
  lesson?: boolean
  capacity?: 12 | 15 | 18
  seed: number
  runNumber: number
  vehicle: VehicleId
  hazards: boolean
}
export interface SimState {
  lesson?: 'rise' | 'turn' | 'flags'
  level: ReturnType<typeof import('./economy').difficulty>
  nextGate: number
  chain: number
  gatesHit: number
  points: number
  traffic: ReturnType<typeof import('./course').crossingTraffic>
  missed: boolean
  wrongWay: boolean
  nearShore: boolean
  recovering: boolean
  awayTime: number
  flocks: number
  meals: number[]
  lastLand: number
  shooCooldown: number
  subTime: number
  crossed: Set<number>
  lines: Set<number>
  presses: number
  map: MapData
  options: SimOptions
  events: SimEvent[]
  time: number
  x: number
  z: number
  heading: number
  yawRate: number
  speed: number
  height: number
  vy: number
  along: number
  side: number
  status: Status
  simit: number
  gullsOnTray: number
  caught: number
  immune: number
  stall: number
  boost: number
  crashes: number
  ferries: { lane: number; side: number; elapsed: number; active: boolean }[]
  dives: { at: number; flock: number; warned?: boolean; done: boolean }[]
}
export type SimEvent =
  | { type: 'gate'; points: number }
  | { type: 'missGate' }
  | {
      type:
        | 'gullWarn'
        | 'gullMiss'
        | 'gullLand'
        | 'gullEat'
        | 'gullsScared'
        | 'shoo'
        | 'surface'
    }
  | { type: 'wake'; cost: 0 | 1 | 2 }
  | { type: 'lineCaught' | 'lineFree' }
  | { type: 'collision'; with: 'buoy' | 'boat' | 'ferry' | 'land' }
  | { type: 'crash' | 'arrive' | 'fail' }
export interface RunResult {
  status: Status | 'timeout'
  time: number
  simit: number
  crashes: number
  closestToFinish: number
}
