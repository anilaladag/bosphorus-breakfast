import type { SimState } from './types'

// Coordinates are metres along the crossing and to port of its centre line.
const line = (pairs: number[][]) =>
  pairs.map(([along, side]) => ({ along, side }))
export const gates = line([
  [112, 13],
  [222, -19],
  [335, 22],
  [447, -20],
  [557, 20],
  [721, -16],
  [822, 24],
  [941, -21],
  [1050, 20],
  [1160, -18],
  [1260, 19],
  [1320, 0],
])
// Keep the landing approach clear of the anglers. The middle sweeps use
// different parts of the channel and moving boats follow the course.
const courses = [
  { id: 1, gates, crossings: [1, 3, 4, 6, 9] },
  {
    id: 2,
    gates: line([
      [96, -22],
      [198, -66],
      [310, -86],
      [430, -54],
      [565, -15],
      [692, 22],
      [822, 47],
      [922, 17],
      [1020, -34],
      [1140, -57],
      [1240, -27],
      [1320, 0],
    ]),
    crossings: [0, 2, 4, 7, 9],
  },
  {
    id: 3,
    gates: line([
      [114, 32],
      [226, 71],
      [324, 46],
      [456, -23],
      [553, -58],
      [704, -65],
      [830, -31],
      [934, 14],
      [1038, 54],
      [1138, 36],
      [1245, -12],
      [1320, 0],
    ]),
    crossings: [1, 3, 5, 7, 10],
  },
  {
    id: 4,
    gates: line([
      [100, -30],
      [221, 22],
      [342, -36],
      [448, 14],
      [556, -29],
      [710, 23],
      [816, -26],
      [920, 28],
      [1036, -36],
      [1150, 22],
      [1244, -21],
      [1320, 0],
    ]),
    crossings: [0, 2, 4, 6, 8],
  },
]
export function courseFor(runNumber: number) {
  return courses[(runNumber - 1) % courses.length]
}
export const gateRadius = 9
export function passGates(s: SimState, old: number, side: number) {
  const { gates } = courseFor(s.options.runNumber)
  while (s.nextGate < gates.length && s.along >= gates[s.nextGate].along) {
    const g = gates[s.nextGate++]
    if (old >= g.along) continue
    const at = side + ((s.side - side) * (g.along - old)) / (s.along - old)
    if (Math.abs(at - g.side) > gateRadius) {
      s.chain = 0
      s.events.push({ type: 'missGate' })
      continue
    }
    s.gatesHit++
    s.chain++
    const points = Math.min(300, 50 + 50 * s.chain)
    s.points += points
    s.events.push({ type: 'gate', points })
  }
}

// Travel across the route at constant speed once the rider comes into range.
// The two longer crossings clear the centre well before the fastest board.
export function crossingTraffic(runNumber = 1) {
  const { gates, crossings, id } = courseFor(runNumber)
  return [
    {
      kind: 'ferry' as const,
      lane: 383,
      side: id === 2 ? -93 : 93,
      speed: id === 2 ? 9 : -9,
      range: 355,
    },
    { kind: 'ferry' as const, lane: 1004, side: -91, speed: 9, range: 368 },
    ...crossings.map((i, j) => {
      const direction = Math.sign(gates[i].side)
      const speed = 7 + (j % 3)
      return {
        kind: 'boat' as const,
        lane: gates[i].along + 16,
        side: direction * (speed * 6.3 - 2),
        speed: -direction * speed,
        range: 124,
      }
    }),
  ].map((b) => ({ ...b, active: true, elapsed: 0 }))
}
