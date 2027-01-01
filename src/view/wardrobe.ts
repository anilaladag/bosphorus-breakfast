import type { Group } from 'three'
import type { Save } from '../core/frame'
import { Sculpt } from './sculpt'

type Outfit = Save['outfit']
const navy = 0x142a52,
  cream = 0xfff3d9,
  gold = 0xffaa13,
  red = 0xe4392a,
  blue = 0x154dbe

// The rider faces +Z. Keep the back insignia readable from the chase camera.
export function makeJacket(body: Group, id: Outfit) {
  const top = new Sculpt()
  const sailor = id === 'sailor',
    wind = id === 'wind'
  const cloth = wind ? gold : sailor ? cream : blue
  const trim = sailor ? red : navy
  top.loft(
    cloth,
    [
      [-0.106, 0],
      [-0.104, 0.236, 0.185, 0, -0.01],
      [-0.06, 0.258, 0.19],
      [0.022, 0.26, 0.188],
      [0.15, 0.237, 0.167],
      [0.33, 0.244, 0.167],
      [0.444, 0.249, 0.153],
      [0.498, 0.223, 0.13],
      [0.544, 0.132, 0.103],
      [0.55, 0],
    ],
    24,
    0.76,
  )
  const band = (
    color: number,
    y: number,
    height: number,
    w: number,
    d: number,
  ) =>
    top.loft(
      color,
      [
        [y, w, d],
        [y + height, w, d],
      ],
      24,
      0.76,
    )
  band(trim, -0.103, 0.057, 0.257, 0.197)
  band(cream, -0.085, 0.014, 0.258, 0.199)
  top.rod(0xc47b50, [0, 0.495, 0], [0, 0.693, 0.025], 0.079, 0.083)
  if (sailor) {
    // A ferry deckhand's striped jersey and red knotted neckerchief.
    for (const [y, w, d] of [
      [0.015, 0.263, 0.19],
      [0.115, 0.247, 0.176],
      [0.215, 0.246, 0.17],
      [0.315, 0.25, 0.17],
    ])
      band(navy, y, 0.039, w, d)
    top.ball(red, 0, 0.524, 0, 0.177, 0.047, 0.138)
    top.ball(red, -0.034, 0.477, 0.135, 0.044, 0.041, 0.036)
    for (const i of [-1, 1]) {
      top.rod(
        red,
        [-0.034, 0.469, 0.135],
        [i * 0.086, 0.29 + i * 0.032, 0.17],
        0.018,
        0.032,
      )
      top.stroke(red, 0.022, [
        [i * 0.157, 0.523, -0.061],
        [i * 0.132, 0.448, -0.136],
        [0, 0.32, -0.168],
      ])
    }
  } else {
    // Ribbing, placket, welt pockets and brass snaps.
    top.ball(trim, 0, 0.535, 0, 0.158, 0.053, 0.123)
    band(wind ? cream : gold, 0.534, 0.014, 0.162, 0.126)
    top.stroke(trim, 0.016, [
      [0, -0.06, 0.196],
      [0, 0.18, 0.168],
      [0, 0.39, 0.162],
      [0, 0.53, 0.109],
    ])
    for (let i = 0; i < 5; i++)
      top.ball(cream, 0, 0.034 + i * 0.094, i === 0 ? 0.198 : 0.18, 0.012)
    for (const i of [-1, 1])
      top.stroke(trim, 0.012, [
        [i * 0.11, 0.039, 0.172],
        [i * 0.162, 0.101, 0.142],
        [i * 0.196, 0.144, 0.114],
      ])
    if (wind) {
      top.ball(0xe17a11, 0, 0.445, -0.129, 0.213, 0.125, 0.102)
      top.ball(gold, 0, 0.47, -0.124, 0.21, 0.108, 0.109)
      band(cream, 0.16, 0.055, 0.245, 0.173)
      band(navy, 0.132, 0.029, 0.245, 0.174)
      for (const i of [-1, 1])
        top.stroke(cream, 0.009, [
          [i * 0.098, 0.532, 0.103],
          [i * 0.081, 0.44, 0.158],
          [i * 0.078, 0.307, 0.173],
        ])
    } else {
      top.ball(cream, 0, 0.262, -0.155, 0.158, 0.154, 0.025, undefined, 24)
      top.ball(gold, 0, 0.262, -0.162, 0.141, 0.136, 0.026, undefined, 24)
      for (const side of [-1, 1])
        top.stroke(navy, 0.018, [
          [0, 0.219, -0.19],
          [side * 0.06, 0.283, -0.189],
          [side * 0.127, 0.29, -0.181],
        ])
    }
  }
  // Small chest patch echoes the round sesame ring in the logo.
  top.ball(navy, 0.115, 0.384, 0.143, 0.058, 0.056, 0.017)
  top.ring(gold, 0.115, 0.384, 0.16, 0.034, 0.011, [0, 0, 0])
  return top.mesh(body, true)
}

export function makeSleeve(up: Group, i: number, id: Outfit) {
  const sleeve = new Sculpt()
  const fabric = id === 'wind' ? gold : cream
  const band = (color: number, x: number, end: number, r: number, tip = r) =>
    sleeve.rod(
      color,
      [i * x, -x * 0.277, x * 0.069],
      [i * end, -end * 0.277, end * 0.069],
      r,
      tip,
      14,
    )
  sleeve.ball(fabric, i * 0.019, 0, 0, 0.106, 0.101, 0.097)
  band(fabric, 0.02, 0.23, 0.098, 0.077)
  if (id === 'sailor') {
    band(navy, 0.065, 0.097, 0.098)
    band(navy, 0.143, 0.176, 0.09)
  } else {
    band(id === 'moda' ? blue : cream, 0.124, 0.176, 0.092)
    band(id === 'moda' ? gold : navy, 0.176, 0.2, 0.089)
  }
  band(navy, 0.214, 0.249, 0.079)
  sleeve.ball(0xe69e6d, i * 0.249, -0.068, 0.017, 0.06, 0.055, 0.051)
  return sleeve.mesh(up, true)
}
