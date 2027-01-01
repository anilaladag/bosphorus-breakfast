import * as T from 'three'
import { Sculpt, group, rnd, tau, type Point } from './sculpt'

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

// Pupils, catchlights and other shallow clay inlays only show their front.
const disc = new T.SphereGeometry(1, 8, 2, 0, tau, 0, Math.PI / 2).rotateX(
  Math.PI / 2,
)
const glint = new T.CircleGeometry(1, 6)
const rim = new T.TorusGeometry(0.073, 0.009, 4, 13)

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
    16,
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
      6,
    )
    if (female)
      face.add(disc, 0xffbd46, side * 0.234, -0.08, 0.016, 0.019, 0.03, 0.023)
    face.ball(
      complexion,
      side * 0.121,
      -0.068,
      0.133,
      0.081,
      0.065,
      0.06,
      undefined,
      7,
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
      8,
    )
    face.add(
      disc,
      i % 3 === 0 ? 0x27666a : 0x643628,
      x * 0.95,
      0.018,
      0.207,
      0.026,
      0.033,
      0.015,
    )
    face.add(disc, ink, x * 0.91, 0.019, 0.218, 0.019, 0.023, 0.009)
    face.add(glint, 0xfffcf2, x * 0.91 - 0.009, 0.033, 0.227, 0.008, 0.008, 1)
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
        4,
        3,
      )
    if (eyeglasses.includes(i)) {
      face.add(rim, i === 0 ? 0x232130 : 0x754925, x, 0.018, 0.222, 1, 1, 1, [
        0,
        0.22 * side,
        0,
      ])
      face.rod(
        0x74482c,
        [side * 0.158, 0.048, 0.206],
        [side * 0.228, 0.032, 0],
        0.007,
        0.007,
        4,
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
        3,
        3,
      )
    }
  }
  if (eyeglasses.includes(i))
    face.rod(
      0x754925,
      [-0.02, 0.017, 0.239],
      [0.02, 0.017, 0.239],
      0.009,
      0.009,
      4,
    )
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
          7,
        )
      face.ball(haircut, 0, -0.232, 0.079, 0.153, 0.078, 0.125, undefined, 8)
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
        8,
      )
    }
  }
  if (wrap.includes(i)) {
    const scarf = i === 3 ? 0xedaf4e : 0x368894
    face.ball(scarf, 0, 0.026, -0.108, 0.268, 0.301, 0.212, undefined, 11)
    for (const j of [-1, 1]) {
      face.ball(
        scarf,
        0.109 * j,
        0.177,
        0.086,
        0.169,
        0.074,
        0.137,
        [0, j * 0.23, -0.49 * j],
        9,
      )
      face.ball(
        scarf,
        0.216 * j,
        -0.112,
        -0.04,
        0.068,
        0.244,
        0.163,
        [0, 0, j * 0.032],
        9,
      )
      for (let k = 0; k < 4; k++)
        face.add(
          disc,
          cream,
          (0.074 + k * 0.049) * j,
          0.238 - k * 0.038,
          0.19 - k * 0.031,
          0.013,
          0.013,
          0.014,
        )
    }
    face.ball(scarf, 0, -0.256, -0.021, 0.246, 0.12, 0.212, undefined, 9)
  } else {
    const hat = [2, 4, 9, 10, 11].includes(i)
    face.ball(
      haircut,
      0,
      hat ? 0.035 : 0.099,
      hat ? -0.053 : -0.061,
      hat ? 0.221 : 0.24,
      hat ? 0.143 : 0.21,
      hat ? 0.164 : 0.222,
      undefined,
      10,
    )
    if (female)
      face.ball(haircut, 0, -0.036, -0.16, 0.25, 0.291, 0.154, undefined, 9)
    for (let j = 0; j < 14; j++) {
      const a = (tau * j) / 14,
        z = Math.cos(a)
      if (hat ? Math.abs(z) > 0.6 : z < -0.6) continue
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
        hat ? 5 : 7,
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
          6,
        )
      if (i === 5)
        face.ball(haircut, 0, 0.344, -0.064, 0.129, 0.106, 0.131, undefined, 9)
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
    face.lathe(
      i === 2 ? 0x266875 : 0x912b25,
      0,
      0.159,
      0,
      [
        [0.273, 0],
        [0.271, 0.025],
      ],
      18,
    )
    face.ball(hat, 0, 0.161, 0.161, 0.213, 0.029, 0.171, undefined, 8)
  }
  if (i === 4 || i === 9) {
    const cap = i === 4 ? 0x935332 : 0x103e5d
    face.ball(cap, -0.013, 0.354, 0.006, 0.032, 0.023, 0.029, undefined, 6)
    face.lathe(
      i === 4 ? 0x623124 : 0x102842,
      0,
      0.126,
      0,
      [
        [0.242, 0],
        [0.266, 0.019],
      ],
      20,
    )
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

const marine = 0x173f58
const poppy = 0xd73e31
const brass = 0xffbb44
const trim = [
  brass,
  cream,
  0x234d5b,
  0xffd578,
  cream,
  0x7d3241,
  cream,
  cream,
  0x368894,
  0xfdf2d1,
  cream,
  0xc5472d,
]

function clothing(i: number) {
  const coat = new Sculpt()
  const fabric = outfits[i]
  coat.loft(
    fabric,
    [
      [-0.07, 0],
      [-0.035, 0.217, 0.16],
      [0.095, 0.229, 0.168],
      [0.403, 0.26, 0.157],
      [0.489, 0.229, 0.144],
      [0.543, 0.112, 0.103],
      [0.549, 0],
    ],
    12,
    0.86,
  )
  coat.rod(skins[i], [0, 0.413, 0], [0, 0.692, 0], 0.096, 0.083, 7)
  const stripe = (h: number, depth: number, color: number) => {
    const edge = (y: number) => [y, 0.223 + 0.1 * y, 0.175 - 0.036 * y]
    coat.loft(color, [edge(h), edge(h + depth)], 12, 0.86)
  }
  const button = (x: number, y: number, c: number, size = 0.015) => {
    coat.add(disc, c, x, y, 0.179 - y * 0.036 - x * x, size, size, 0.011)
  }
  if (i === 4 || i === 6 || i === 9) {
    for (let j = 0; j < 4; j++)
      stripe(0.107 + 0.068 * j, i === 9 ? 0.042 : 0.029, cream)
  }
  if ([0, 1, 4, 7, 11].includes(i)) {
    // Fold the two leaves of the collar over the shoulders.
    for (const s of [-1, 1]) {
      coat.loft(
        cream,
        [
          [0.396, 0.009, 0.006, 0.126 * s, 0.147],
          [0.444, 0.057, 0.024, 0.091 * s, 0.147],
          [0.506, 0.072, 0.027, 0.079 * s, 0.123],
          [0.543, 0.047, 0.016, 0.064 * s, 0.079],
        ],
        6,
      )
    }
    if (i !== 4) {
      coat.box(trim[i], 0, 0.299, 0.161, 0.021, 0.329, 0.009, [-0.04, 0, 0])
      for (let j = 0; j < 3; j++)
        button(0, 0.4 - 0.097 * j, i === 7 ? brass : cream)
    }
  }
  if (i === 2 || i === 5 || i === 9) {
    // Silk neckerchief. The loose tails sit just to the side of the knot.
    const c = i === 5 ? trim[i] : poppy
    for (const s of [-1, 1]) {
      coat.ball(
        c,
        s * 0.084,
        0.468,
        0.126,
        0.117,
        0.043,
        0.04,
        [-0.34, 0.34 * s, 0.35 * s],
        6,
      )
      coat.ball(
        c,
        0.012 + s * 0.045,
        0.372,
        0.169,
        0.037,
        s > 0 ? 0.103 : 0.08,
        0.015,
        [-0.04, 0, 0.54 * s],
        6,
      )
    }
    coat.ball(c, 0.015, 0.432, 0.17, 0.05, 0.047, 0.04, undefined, 6)
  }
  if (i === 10) {
    // Indigo bib, brass studs, contrasting pocket seam.
    stripe(0.04, 0.27, marine)
    coat.loft(
      marine,
      [
        [-0.04, 0.217, 0.161],
        [0.041, 0.227, 0.174],
      ],
      12,
      0.86,
    )
    for (const s of [-1, 1]) {
      coat.box(marine, s * 0.126, 0.397, 0.126, 0.063, 0.231, 0.039, [
        -0.17,
        0.3 * s,
        -0.24 * s,
      ])
      button(s * 0.106, 0.318, brass, 0.019)
    }
    coat.box(0x285874, 0, 0.196, 0.168, 0.161, 0.124, 0.018)
    coat.box(0xe0a65f, 0, 0.248, 0.181, 0.164, 0.012, 0.009)
  }
  if (i === 3 || i === 8 || i === 1 || i === 11) {
    // Small embroidered flowers follow the curve of the fabric.
    for (const s of [-1, 0, 1]) {
      const y = (i === 1 || i === 11 ? 0.24 : 0.296) + 0.046 * Math.abs(s)
      if (!s && (i === 1 || i === 11)) continue
      for (let j = 0; j < 5; j++) {
        const a = (tau * j) / 5
        const x = 0.128 * s + 0.029 * Math.sin(a)
        coat.add(
          glint,
          i === 11 ? poppy : cream,
          x,
          y + 0.029 * Math.cos(a),
          0.171 - x * x,
          0.013,
          0.022,
          1,
          [0, 0.4 * s, -a],
        )
      }
      button(0.128 * s, y, i === 1 ? poppy : brass, 0.017)
    }
    stripe(0.094, 0.025, trim[i])
  }
  return coat
}

// The same local Z axis runs from shoulder to knuckles in every pose.
// Shape the rolled sleeve, elbow and palm as continuous cross sections.
function sleeve(i: number, k: number) {
  const arm = new Sculpt()
  const forward: Point = [Math.PI / 2, 0, 0]
  const tone = skins[i]
  arm.loft(
    outfits[i],
    [
      [-0.084, 0, 0],
      [-0.046, 0.089, 0.092, 0.009 * k],
      [0.022, 0.102, 0.104, 0.021 * k, 0.006],
      [0.149, 0.089, 0.086, 0.056 * k, 0.043],
      [0.187, 0.082, 0.079, 0.06 * k, 0.056],
    ],
    8,
    1,
    forward,
  )
  arm.loft(
    trim[i],
    [
      [0.164, 0.091, 0.088, 0.057 * k, 0.047],
      [0.205, 0.092, 0.089, 0.064 * k, 0.064],
      [0.219, 0.069, 0.068, 0.065 * k, 0.068],
    ],
    8,
    1,
    forward,
  )
  arm.loft(
    tone,
    [
      [0.2, 0.068, 0.068, 0.065 * k, 0.068],
      [0.248, 0.075, 0.072, 0.068 * k, 0.077],
      [0.402, 0.046, 0.044, 0.021 * k, 0.048],
      [0.454, 0.067, 0.057, 0.012 * k, 0.037],
      [0.502, 0.068, 0.054, 0.002 * k, 0.034],
      [0.529, 0.054, 0.04, -0.003 * k, 0.039],
      [0.535, 0, 0, -0.005 * k, 0.041],
    ],
    8,
    0.88,
    forward,
  )
  for (const finger of [-1, 0, 1]) {
    arm.ball(
      tone,
      0.034 * finger,
      -0.043,
      0.521 - finger * finger * 0.008,
      0.025,
      0.04,
      0.028,
      undefined,
      5,
    )
  }
  arm.ball(
    tone,
    -0.045 * k,
    -0.006,
    0.466,
    0.036,
    0.033,
    0.058,
    [0.2, -k * 0.42, 0],
    6,
  )
  if (k === 1 && (i === 0 || i === 5 || i === 8 || i === 11))
    arm.rod(
      brass,
      [0.031, -0.055, 0.375],
      [0.026, -0.052, 0.393],
      0.057,
      0.056,
      8,
    )
  return arm
}

export function guest(parent: T.Object3D, i: number, x: number, z: number) {
  const side = Math.sign(x)
  const seat = group(parent, x, 0, z)
  const pivot = group(seat, 0, 0.504, 0)
  const middle = i < 6,
    near = i > 9
  seat.rotation.y = middle ? -side * 0.18 : -side * (near ? 0.89 : 0.67)
  const hairColor = hair[i]
  const base = 0.504 + (middle ? 0.176 : near ? -0.033 : i < 8 ? 0.237 : 0)
  const chair = new Sculpt()
  const trousers =
    i === 8 ? 0x2a5359 : i === 11 ? 0x36617d : i === 10 ? marine : 0x263d52
  const shoe = i === 10 ? poppy : i === 11 ? 0xc17935 : 0x663d2e
  for (const j of [-1, 1]) {
    chair.rod(
      0x623617,
      [0.184 * j, 0.017, -0.165],
      [0.193 * j, base + 0.492, -0.208],
      0.029,
      0.028,
      5,
    )
    chair.rod(
      0x734331,
      [0.185 * j, 0.017, 0.164],
      [0.183 * j, base - 0.04, 0.163],
      0.031,
      0.029,
      5,
    )
    const knee = (near ? 0.121 : 0.138) * j
    const ankle = knee + 0.018 * j
    const step = 0.377 + j * side * (near ? 0.074 : 0.035)
    // One rounded knee connects the shin to the seated thigh.
    chair.loft(
      trousers,
      [
        [0.078, 0.069, 0.071, ankle, step],
        [0.142, 0.076, 0.081, ankle, step],
        [base - 0.117, 0.089, 0.087, knee, 0.347],
        [base - 0.042, 0.097, 0.102, knee, 0.344],
        [base + 0.039, 0.084, 0.094, knee, 0.338],
        [base + 0.068, 0.048, 0.054, knee, 0.329],
        [base + 0.076, 0, 0, knee, 0.322],
      ],
      7,
      0.87,
    )
    chair.rod(
      trousers,
      [0.098 * j, base + 0.042, -0.016],
      [knee, base - 0.018, 0.34],
      0.119,
      0.096,
      7,
    )
    if (!middle) {
      chair.loft(
        near ? marine : 0x314857,
        [
          [0.116, 0.079, 0.084, ankle, step],
          [0.159, 0.08, 0.086, ankle, step],
        ],
        7,
        0.87,
      )
      chair.loft(
        shoe,
        [
          [0.02, 0.087, 0.143, ankle, step + 0.047],
          [0.065, 0.085, 0.142, ankle, step + 0.047],
          [0.103, 0.076, 0.098, ankle, step + 0.005],
          [0.114, 0.06, 0.067, ankle, step],
        ],
        8,
        0.77,
      )
      chair.loft(
        near ? cream : 0x352326,
        [
          [0.003, 0.084, 0.141, ankle, step + 0.047],
          [0.03, 0.09, 0.148, ankle, step + 0.047],
        ],
        8,
        0.72,
      )
      if (near)
        for (let lace = 0; lace < 2; lace++) {
          chair.box(
            cream,
            ankle,
            0.084 + 0.015 * lace,
            step + 0.131 - 0.029 * lace,
            0.092,
            0.011,
            0.013,
            [0.51, 0, 0],
          )
        }
    } else
      chair.ball(
        shoe,
        ankle,
        0.055,
        step + 0.047,
        0.079,
        0.054,
        0.135,
        undefined,
        5,
      )
  }
  chair.box(0x996334, 0, base - 0.055, 0, 0.441, 0.064, 0.405)
  chair.box(0x95542a, 0, base + 0.41, -0.206, 0.402, 0.071, 0.041)
  chair.mesh(seat)
  clothing(i).mesh(pivot)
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
      4,
      4,
    )
  }
  const brows = features.mesh(head)
  const smile = new Sculpt()
  smile.ball(0x59242a, 0, -0.007, 0.001, 0.081, 0.052, 0.023, undefined, 9)
  smile.add(disc, 0xf6745f, 0, -0.037, 0.016, 0.045, 0.016, 0.011)
  smile.add(disc, 0xfff0d9, 0, 0.013, 0.019, 0.066, 0.02, 0.012)
  const mouth = smile.mesh(head)
  mouth.position.set(0, -0.135, 0.174)
  const rest = [0, 1].map(
    (j) => (middle ? 0.045 : 0.14) + 0.183 * Math.sin(i * 2 + j),
  )
  const spread = 0.31 + 0.1 * Math.sin(i)
  const arms = [-1, 1].map((k) => {
    const arm = group(pivot, k * 0.222, 0.408, 0)
    sleeve(i, k).mesh(arm)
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
    pivot.position.y = base + wave * 0.055 + (dance ? 0.111 : 0)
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
    // Counter the lean to keep hands above knees and plates.
    const counter = mood === 1 ? 0.34 : mood === 2 ? 0.057 : 0
    for (let j = 0; j < 2; j++) {
      const lift = alive ? 0.18 + 0.18 * Math.cos(a + j) : 0
      const reach = j ? 1 : -1
      const raised = dance && (i + j) % 3 !== 0
      const outer = reach === side
      const fold = near && outer
      arms[j].rotation.set(
        raised
          ? -1.32 + wave * 0.23 + reach * 0.13
          : fold
            ? 0.51 - counter
            : i === 0 && !mood
              ? 0.1 * Math.sin(time)
              : rest[j] - lift - counter,
        raised ? reach * 0.15 * wave : outer ? -side * 0.37 : -reach * 0.14,
        raised ? -reach * spread : 0,
        'ZXY',
      )
    }
    return head
  }
}
