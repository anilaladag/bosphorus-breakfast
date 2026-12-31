import * as T from 'three'
import { Sculpt, group, rnd, mix, tau, type Point } from './sculpt'

const cream = 0xffedca,
  ink = 0x201b28
const outfits = [
  0x17687b, 0xdd9231, 0x52928c, 0xc14539, 0x49749b, 0xd99050, 0x315363,
  0x67a882, 0xb1563f, 0x2e9093, 0xe16345, 0xf5ac34,
]
const skins = [
  0xd38f68, 0xfeb281, 0xe5a073, 0xbd7052, 0xd99068, 0xfbb085, 0xf2ad73,
  0xa85c3c, 0xf4b084, 0xec9b6c, 0xba7051, 0xf3a46f,
]
const hair = [
  0x32222a, 0x703a29, 0xb4a18e, 0x3b2623, 0x34242a, 0x853935, 0xcebaa2,
  0x352324, 0x4e302b, 0xd4c7ad, 0x3a2520, 0x643523,
]
const beard = [0, 2, 4, 6, 9, 10]
const ladies = [1, 3, 5, 7, 8, 11]
const wrap = [3, 8]
const eyeglasses = [0, 3, 6, 9]
const tall = [
  1, 0.95, 1.07, 0.97, 1.04, 0.95, 1.14, 1.11, 0.94, 0.97, 0.84, 0.87,
]
const width = [
  1.07, 0.89, 0.99, 0.93, 1.11, 1.01, 1.06, 0.87, 0.96, 1.04, 0.95, 0.82,
]

function headShape(i: number) {
  const complexion = skins[i],
    haircut = hair[i]
  const face = new Sculpt(),
    female = ladies.includes(i),
    senior = [2, 6, 9].includes(i)
  face.loft(
    complexion,
    [
      [-0.227, 0.021, 0.03, 0, 0.047],
      [-0.215, 0.089, 0.095, 0, 0.041],
      [-0.164, 0.162, 0.145, 0, 0.018],
      [-0.087, 0.211, 0.189, 0, 0.006],
      [0.025, 0.232, 0.207],
      [0.141, 0.211, 0.19],
      [0.211, 0.153, 0.153],
      [0.263, 0.023, 0.012],
    ],
    18,
  )
  face.ball(
    complexion,
    0,
    -0.05,
    0.205,
    female ? 0.034 : 0.055,
    female ? 0.031 : 0.043,
    female ? 0.034 : 0.059,
    undefined,
    10,
  )
  face.ball(
    0xed875d,
    0,
    -0.052,
    0.21,
    female ? 0.032 : 0.047,
    0.02,
    0.028,
    undefined,
    8,
  )
  for (const side of [-1, 1]) {
    const x = side * 0.089
    face.ball(
      complexion,
      side * 0.224,
      -0.018,
      -0.001,
      0.047,
      0.069,
      0.034,
      undefined,
      8,
    )
    if (female)
      face.ball(
        0xffbd46,
        side * 0.234,
        -0.08,
        0.009,
        0.018,
        0.027,
        0.018,
        undefined,
        7,
      )
    face.ball(
      complexion,
      side * 0.121,
      -0.068,
      0.133,
      0.081,
      0.065,
      0.06,
      undefined,
      10,
    )
    face.ball(
      0xfffcf1,
      x,
      0.019,
      0.188,
      0.045,
      0.046,
      0.023,
      [0, 0.28 * side, 0],
      12,
    )
    face.ball(
      i % 3 === 0 ? 0x27666a : 0x643628,
      x * 0.95,
      0.018,
      0.207,
      0.026,
      0.033,
      0.015,
      undefined,
      11,
    )
    face.ball(ink, x * 0.91, 0.019, 0.218, 0.019, 0.023, 0.009, undefined, 9)
    face.ball(
      0xfffcf2,
      x * 0.91 - 0.009,
      0.033,
      0.227,
      0.008,
      0.008,
      0.005,
      undefined,
      7,
    )
    if (female)
      face.stroke(
        haircut,
        0.008,
        [
          [x - 0.043 * side, 0.049, 0.211],
          [x + 0.009 * side, 0.068, 0.182],
          [x + 0.06 * side, 0.045, 0.156],
          [x + 0.072 * side, 0.058, 0.141],
        ],
        7,
        4,
      )
    if (eyeglasses.includes(i)) {
      face.ring(
        i === 0 ? 0x232130 : 0x754925,
        x,
        0.018,
        0.222,
        0.073,
        0.009,
        [0, 0.22 * side, 0],
        15,
      )
      face.rod(
        0x74482c,
        [side * 0.158, 0.048, 0.206],
        [side * 0.228, 0.032, 0],
        0.007,
      )
    }
    if (senior) {
      face.stroke(
        haircut,
        0.004,
        [
          [x * 1.58, 0.007, 0.155],
          [x * 1.82, 0.01, 0.141],
          [x * 1.86, 0.008, 0.128],
        ],
        5,
        4,
      )
    }
  }
  if (eyeglasses.includes(i))
    face.rod(0x754925, [-0.02, 0.017, 0.239], [0.02, 0.017, 0.239], 0.009)
  if (beard.includes(i)) {
    if (i === 2 || i === 10 || i === 6) {
      for (const side of [-1, 1])
        face.ball(
          haircut,
          side * 0.153,
          -0.137,
          0.093,
          0.063,
          0.137,
          0.101,
          [0, 0.1, -side * 0.43],
          10,
        )
      face.ball(haircut, 0, -0.232, 0.079, 0.153, 0.078, 0.125, undefined, 11)
    }
    for (const side of [-1, 1]) {
      face.ball(
        haircut,
        side * 0.054,
        -0.09,
        0.201,
        0.078,
        0.023,
        0.029,
        [0, 0.25 * side, -0.29 * side],
        12,
      )
    }
  }
  if (wrap.includes(i)) {
    const scarf = i === 3 ? 0xedaf4e : 0x368894
    face.ball(scarf, 0, 0.026, -0.108, 0.268, 0.301, 0.212, undefined, 14)
    for (const j of [-1, 1]) {
      face.ball(scarf, 0.109 * j, 0.177, 0.086, 0.169, 0.074, 0.137, [
        0,
        j * 0.23,
        -0.49 * j,
      ])
      face.ball(scarf, 0.216 * j, -0.112, -0.04, 0.068, 0.244, 0.163, [
        0,
        0,
        j * 0.032,
      ])
      for (let k = 0; k < 4; k++)
        face.ball(
          cream,
          (0.074 + k * 0.049) * j,
          0.238 - k * 0.038,
          0.19 - k * 0.031,
          0.013,
          0.013,
          0.014,
          undefined,
          6,
        )
    }
    face.ball(scarf, 0, -0.256, -0.021, 0.246, 0.12, 0.212)
  } else {
    const hat = [2, 4, 9, 10, 11].includes(i)
    face.ball(
      haircut,
      0,
      hat ? 0.035 : 0.089,
      hat ? -0.053 : -0.091,
      hat ? 0.221 : 0.24,
      hat ? 0.143 : 0.203,
      hat ? 0.164 : 0.192,
      undefined,
      14,
    )
    if (female) face.ball(haircut, 0, -0.036, -0.16, 0.25, 0.291, 0.154)
    for (let j = 0; j < 14; j++) {
      const a = (tau * j) / 14,
        z = Math.cos(a)
      const y = hat
        ? 0.058 + z * 0.032
        : 0.128 +
          z * 0.066 +
          (i === 5 || i === 7 ? 0.06 : 0) +
          rnd(j * i) * 0.037
      const size = hat ? 0.046 : i === 7 ? 0.105 : 0.071
      face.ball(
        haircut,
        0.178 * Math.sin(a),
        y,
        0.144 * z - 0.007,
        size,
        size * 1.07,
        size * 1.32,
        [0, a, 0.35],
        8,
      )
    }
    if (female) {
      for (let j = 0; j < 6; j++)
        face.ball(
          haircut,
          (j % 2 ? 1 : -1) * (0.213 + 0.02 * rnd(i + j)),
          0.029 - 0.084 * j,
          0.015 - 0.032 * j,
          0.048,
          0.138,
          0.079,
          [0, 0, 0.21 * Math.sin(j)],
          9,
        )
      if (i === 5) face.ball(haircut, 0, 0.344, -0.064, 0.129, 0.106, 0.131)
    }
  }
  if (i === 2 || i === 10) {
    const hat = i === 2 ? cream : 0xc43627
    face.lathe(
      hat,
      0,
      0.145,
      0,
      [
        [0.271, 0.014],
        [0.262, 0.077],
        [0.194, 0.148],
        [0, 0.164],
      ],
      18,
    )
    face.ball(hat, 0, 0.161, 0.161, 0.213, 0.029, 0.171, undefined, 11)
  }
  if (i === 4 || i === 9) {
    const cap = i === 4 ? 0x935332 : 0x103e5d
    face.ball(cap, 0.008, 0.21, 0.001, 0.28, 0.145, 0.263, [0, 0, 0.168], 14)
    face.lathe(
      cap,
      0,
      0.129,
      0,
      [
        [0.247, 0],
        [0.264, 0.017],
        [0.252, 0.065],
      ],
      20,
    )
  }
  if (i === 11) {
    face.lathe(
      0xffc659,
      0,
      0.183,
      0,
      [
        [0.216, -0.01],
        [0.34, -0.03],
        [0.346, 0],
        [0.218, 0.047],
        [0.182, 0.142],
        [0, 0.18],
      ],
      20,
    )
    face.lathe(
      0xb54931,
      0,
      0.225,
      0,
      [
        [0.22, 0],
        [0.209, 0.042],
      ],
      19,
    )
  }
  return face
}
export function guest(parent: T.Object3D, i: number, x: number, z: number) {
  const side = Math.sign(x)
  const seat = group(parent, x, 0, z)
  const pivot = group(seat, 0, 0.504, 0)
  const middle = i < 6,
    near = i > 9
  seat.rotation.y = middle ? -side * 0.18 : -side * (near ? 0.89 : 0.67)
  const shirt = outfits[i],
    tone = skins[i],
    hairColor = hair[i]
  const chair = new Sculpt()
  for (const j of [-1, 1]) {
    chair.rod(
      0x623617,
      [0.184 * j, 0.017, -0.165],
      [0.193 * j, 0.996, -0.208],
      0.029,
      0.028,
      6,
    )
    chair.rod(
      0x734331,
      [0.185 * j, 0.017, 0.164],
      [0.183 * j, 0.46, 0.163],
      0.031,
      0.029,
      6,
    )
    chair.rod(
      0x22364a,
      [0.096 * j, 0.521, 0],
      [0.129 * j, 0.445, 0.354],
      0.107,
      0.095,
    )
    chair.rod(
      0x233748,
      [0.129 * j, 0.446, 0.354],
      [0.137 * j, 0.062, 0.367],
      0.091,
      0.061,
    )
    chair.ball(
      0x412b22,
      0.137 * j,
      0.059,
      0.428,
      0.075,
      0.046,
      0.129,
      undefined,
      7,
    )
  }
  chair.box(0x996334, 0, 0.449, 0, 0.441, 0.064, 0.405)
  chair.box(0x95542a, 0, 0.914, -0.206, 0.402, 0.071, 0.041)
  chair.mesh(seat)
  const torso = new Sculpt()
  torso.loft(
    shirt,
    [
      [-0.076, 0],
      [-0.056, 0.209, 0.155],
      [0.174, 0.241, 0.171],
      [0.392, 0.258, 0.153],
      [0.489, 0.232, 0.144],
      [0.543, 0.112, 0.103],
      [0.549, 0],
    ],
    13,
    0.86,
  )
  torso.rod(tone, [0, 0.413, 0], [0, 0.692, 0], 0.096, 0.083)
  torso.ring(cream, 0, 0.525, 0, 0.119, 0.023)
  if (i % 3 === 0)
    for (let j = 0; j < 4; j++)
      torso.ball(
        cream,
        0,
        0.445 - 0.061 * j,
        0.165,
        0.014,
        0.014,
        0.01,
        undefined,
        6,
      )
  if (i % 3 === 1)
    for (const k of [-1, 1])
      torso.ball(
        cream,
        0.084 * k,
        0.477,
        0.123,
        0.046,
        0.083,
        0.026,
        [0.27, 0, 0.51 * k],
        8,
      )
  if (i === 4 || i === 6)
    for (let j = 0; j < 4; j++)
      torso.loft(
        cream,
        [
          [0.161 + 0.064 * j, 0.251, 0.174],
          [0.19 + 0.064 * j, 0.252, 0.174],
        ],
        12,
        0.87,
      )
  torso.mesh(pivot)
  const head = group(pivot, 0, 0.756, 0.049)
  head.scale.setScalar(1.055)
  headShape(i).mesh(head)
  const features = new Sculpt()
  for (const side of [-1, 1]) {
    const x = 0.093 * side
    features.stroke(
      hairColor,
      0.016,
      [
        [x - 0.057 * side, 0.086, 0.206],
        [x - 0.004 * side, 0.101, 0.193],
        [x + 0.051 * side, 0.086, 0.154],
      ],
      7,
    )
  }
  const brows = features.mesh(head)
  const smile = new Sculpt()
  smile.ball(0x59242a, 0, -0.007, 0.001, 0.081, 0.052, 0.023, undefined, 14)
  smile.ball(0xf6745f, 0, -0.037, 0.016, 0.045, 0.016, 0.011, undefined, 9)
  smile.ball(0xfff0d9, 0, 0.013, 0.019, 0.066, 0.02, 0.012, undefined, 12)
  const mouth = smile.mesh(head)
  mouth.position.set(0, -0.135, 0.174)
  const arms = [-1, 1].map((k) => {
    const arm = group(pivot, k * 0.222, 0.408, 0)
    const shape = new Sculpt()
    shape.ball(shirt, k * 0.019, 0, 0.009, 0.094, 0.104, 0.092, undefined, 8)
    shape.rod(shirt, [0, 0, 0], [k * 0.067, -0.072, 0.221], 0.093, 0.078)
    shape.rod(
      cream,
      [k * 0.061, -0.067, 0.186],
      [k * 0.072, -0.079, 0.227],
      0.085,
    )
    shape.ball(
      tone,
      k * 0.071,
      -0.078,
      0.233,
      0.071,
      0.069,
      0.067,
      undefined,
      7,
    )
    shape.rod(
      tone,
      [k * 0.067, -0.078, 0.221],
      [k * 0.014, -0.043, 0.452],
      0.068,
      0.042,
    )
    shape.ball(
      tone,
      k * 0.014,
      -0.038,
      0.469,
      0.075,
      0.061,
      0.076,
      undefined,
      8,
    )
    shape.ball(
      tone,
      k * -0.051,
      -0.012,
      0.46,
      0.039,
      0.031,
      0.051,
      undefined,
      6,
    )
    shape.mesh(arm)
    return arm
  })
  pivot.scale.set(width[i], tall[i], 1)
  return (time: number, mood: number, speaking = 0) => {
    const a = time * 2.99 + i * 1.83
    const dance = mood === 4,
      alive = mood > 1
    const wave = dance ? Math.sin(a * 1.69) : 0
    pivot.rotation.x =
      (mood === 1 ? 0.36 : mood === 2 ? 0.139 : 0.059) +
      (alive ? 0.047 * Math.cos(a) : 0.006 * Math.sin(a))
    pivot.position.y =
      0.504 +
      (middle ? 0.176 : near ? -0.033 : i < 8 ? 0.237 : 0) +
      wave * 0.055 +
      (dance ? 0.111 : 0)
    head.rotation.set(
      mood === 1 ? 0.127 : dance ? -0.119 : 0.01,
      -seat.rotation.y * 0.66 +
        (mood === 1 ? -0.52 * side : alive ? 0.143 * Math.sin(a * 0.6) : 0),
      wave * 0.206 + Math.sin(i) * 0.081,
      'YXZ',
    )
    mouth.scale.set(
      mood < 2 ? 0.56 : mood === 2 ? 0.78 : 1,
      mood < 2 ? 0.126 : mood === 2 ? 0.36 : dance ? 1 : 0.71,
      mood < 2 ? 0.65 : 1,
    )
    brows.position.y =
      mood === 0 ? 0 : mood === 1 ? 0.019 : wave * 0.018 + 0.018
    if (speaking > 0) {
      const syllable =
        Math.sin(speaking * 15) ** 2 *
        (0.54 + 0.46 * Math.cos(speaking * 5.3) ** 2)
      mouth.scale.y = 0.23 + syllable * 0.95
      mouth.scale.z = 1
      brows.position.y += 0.013 * syllable
      head.rotation.x -= 0.055 * syllable
      head.rotation.y += i === 1 ? 0.18 : -0.18
    }
    for (let j = 0; j < 2; j++) {
      const lift = alive ? 0.18 + 0.18 * Math.cos(a + j) : 0
      const raised = dance && (i + j) % 3 !== 0
      const outer = (j ? 1 : -1) === side
      const fold = near && outer
      arms[j].rotation.set(
        raised
          ? -1.28 + wave * 0.36
          : fold
            ? 0.56
            : i === 0 && !mood
              ? 0.1 * Math.sin(time)
              : -0.084 - lift,
        raised ? (j ? 0.24 : -0.24) * wave : outer ? -side * 0.47 : 0.025,
        raised ? (j ? 1 : -1) * -0.22 : 0,
        'ZXY',
      )
    }
    return head
  }
}
