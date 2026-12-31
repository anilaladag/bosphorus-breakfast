import { test, expect } from 'vitest'
import { diveLead, dt } from '../src/config'
import { flightPath } from '../src/view/flight'
test('each side gives a clear warning and flares into the perch without snapping', () => {
  for (const direction of [-1, 1]) {
    const pose = {
      x: 0,
      y: 0,
      z: 0,
      bank: 0,
      pitch: 0,
      spread: 0,
      yaw: 0,
      effort: 0,
    }
    flightPath(pose, diveLead, direction)
    expect(pose.x * direction).toBeGreaterThan(3)
    for (let k = 191; k >= 0; k--) {
      const { x, y, z } = pose
      flightPath(pose, k * dt, direction)
      expect(Math.hypot(x - pose.x, y - pose.y, z - pose.z)).toBeLessThan(0.14)
      expect(pose.y).toBeGreaterThanOrEqual(0)
      if (k === 12) expect(pose.pitch).toBeLessThan(0)
    }
    expect(Math.hypot(pose.x, pose.y, pose.z)).toBeLessThan(0.0001)
    expect(pose.spread).toBeGreaterThan(0.9)
  }
})
