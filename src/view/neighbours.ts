import { Sculpt } from './sculpt'

const wood = 0x78432a,
  porcelain = 0xfff5dd,
  ink = 0x32222c
const jackets = [
  0x397e89, 0xcc6b3c, 0x855556, 0x56744f, 0x4d6789, 0xa44c35, 0x417770,
  0xb18242,
]
const skin = [0xe09c6a, 0xf2b689, 0xcc8659, 0xeeb082]
const hair = [0x39292b, 0x613528, 0x382224, 0xb2a096]

// The little café parties are seen at a distance. Bake the chairs, customers,
// crockery and food into one mesh per table, including the occupied seats.
export function neighbours(index: number) {
  const b = new Sculpt()
  const trim = [0x296477, 0xbb5232, 0xac742e, 0x336857][index]
  b.rod(wood, [0, 0, 0], [0, 0.78, 0], 0.11, 0.08, 9)
  b.rod(wood, [0, 0.014, 0], [0, 0.095, 0], 0.45, 0.34, 12)
  b.rod(trim, [0, 0.6, 0], [0, 0.8, 0], 0.85, 0.82, 24)
  b.rod(porcelain, [0, 0.665, 0], [0, 0.765, 0], 0.85, 0.84, 24)
  b.rod(porcelain, [0, 0.793, 0], [0, 0.82, 0], 0.822, 0.824, 24)
  b.ring(trim, 0, 0.822, 0, 0.779, 0.014, undefined, 24)
  // A little shared plate, a sesame ring, olives, tomato and feta.
  b.ball(porcelain, 0, 0.833, 0, 0.38, 0.027, 0.26, undefined, 12)
  b.ring(0xc46825, -0.12, 0.892, 0, 0.123, 0.039, undefined, 16)
  for (let i = 0; i < 7; i++)
    b.ball(
      i < 3 ? 0xc3391c : 0x40382b,
      0.085 + (i % 3) * 0.055,
      0.88,
      -0.12 + 0.042 * i,
      0.046,
      0.03,
      0.043,
      undefined,
      6,
    )
  b.box(0xffdf9b, 0.26, 0.885, -0.05, 0.086, 0.064, 0.14)
  for (const side of [-1, 1]) {
    const id = index * 2 + (side + 1) / 2,
      coat = jackets[id],
      tone = skin[id % 4],
      curls = hair[(id + index) % 4]
    const person = new Sculpt()
    const h = 1.345 + 0.057 * Math.sin(id * 3.7)
    person.box(wood, 0, 0.44, 0, 0.48, 0.065, 0.45)
    person.box(wood, 0, 0.88, -0.22, 0.46, 0.167, 0.058)
    for (const d of [-1, 1]) {
      person.box(wood, d * 0.193, 0.49, -0.19, 0.046, 0.98, 0.046)
      person.box(wood, d * 0.193, 0.223, 0.17, 0.046, 0.45, 0.046)
      person.rod(
        0x29384a,
        [d * 0.13, 0.536, 0],
        [d * 0.13, 0.49, 0.38],
        0.099,
        0.098,
        6,
      )
      person.rod(
        0x29384a,
        [d * 0.13, 0.49, 0.38],
        [d * 0.13, 0.08, 0.4],
        0.095,
        0.064,
        6,
      )
      person.ball(ink, d * 0.13, 0.066, 0.465, 0.085, 0.057, 0.15, undefined, 6)
      person.rod(
        coat,
        [d * 0.17, 0.978, 0],
        [d * 0.27, 0.87, 0.222],
        0.108,
        0.082,
        7,
      )
      const toast = side === 1 && d === 1
      const y = toast ? 1.158 : 0.895,
        z = toast ? 0.343 : 0.452
      person.rod(
        tone,
        [d * 0.27, 0.87, 0.222],
        [d * 0.18, y, z],
        0.065,
        0.05,
        7,
      )
      person.ball(tone, d * 0.18, y, z, 0.07, 0.067, 0.063, undefined, 7)
      if (d === 1) {
        const ty = toast ? 1.08 : 0.843,
          tz = toast ? 0.39 : 0.57
        person.rod(
          0x8d341c,
          [0.19, ty, tz],
          [0.19, ty + 0.152, tz],
          0.047,
          0.055,
          8,
        )
        person.ring(0xffbc72, 0.19, ty + 0.15, tz, 0.053, 0.008, undefined, 8)
        if (!toast)
          person.ball(
            porcelain,
            0.19,
            0.838,
            tz,
            0.115,
            0.019,
            0.115,
            undefined,
            9,
          )
      }
    }
    person.ball(coat, 0, 0.8, 0, 0.273, 0.37, 0.203, undefined, 10)
    person.rod(tone, [0, 1.038, 0], [0, h, 0], 0.105, 0.111)
    person.ball(tone, 0, h, 0, 0.229, 0.25, 0.218, undefined, 10)
    person.ball(curls, 0, h + 0.078, -0.105, 0.239, 0.22, 0.171, undefined, 10)
    person.ball(curls, 0, h + 0.204, 0, 0.243, 0.111, 0.226, [0, 0, 0.17], 10)
    if (id % 3 === 0)
      person.ball(curls, 0, h + 0.28, -0.106, 0.108, 0.12, 0.113, undefined, 8)
    if (id % 3 === 1) {
      person.ball(trim, 0, h + 0.239, 0, 0.26, 0.133, 0.25, undefined, 10)
      person.ball(trim, 0, h + 0.192, 0.174, 0.189, 0.027, 0.169, undefined, 8)
    }
    for (const d of [-1, 1]) {
      person.ball(tone, 0.22 * d, h - 0.02, 0, 0.04, 0.055, 0.042, undefined, 6)
      person.ball(
        porcelain,
        d * 0.083,
        h + 0.008,
        0.201,
        0.045,
        0.05,
        0.022,
        undefined,
        7,
      )
      person.ball(
        ink,
        d * 0.083,
        h + 0.007,
        0.222,
        0.021,
        0.026,
        0.01,
        undefined,
        6,
      )
      person.box(curls, d * 0.087, h + 0.088, 0.204, 0.09, 0.019, 0.022, [
        0,
        0,
        0.12 * d,
      ])
    }
    person.ball(tone, 0, h - 0.032, 0.227, 0.043, 0.043, 0.046, undefined, 7)
    person.box(ink, 0, h - 0.115, 0.2, 0.094, 0.018, 0.015)
    const angle = -side * 1.22
    const geo = person.geometry()
    b.add(geo, 0xffffff, side * 1.101, 0, -0.41, 1, 1, 1, [0, angle, 0])
    geo.dispose()
  }
  return b.geometry()
}
