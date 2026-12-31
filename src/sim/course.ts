import type { SimState } from './types'

// Coordinates are metres along the crossing and to port of its centre line.
export const gates = [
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
].map(([along, side]) => ({ along, side }))
export const gateRadius = 9
export function passGates(s: SimState, old: number, side: number) {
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
export function crossingTraffic() {
  return [
    { kind: 'ferry' as const, lane: 383, side: 93, speed: -9, range: 355 },
    { kind: 'ferry' as const, lane: 1004, side: -91, speed: 9, range: 368 },
    ...[1, 3, 4, 6, 9].map((i, j) => {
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
