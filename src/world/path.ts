import { nestedWorlds } from '../score.ts'
import { PerspectiveCamera, Vector3 } from 'three'
import { wrap, duration } from '../travel.ts'

// Each row is six seconds apart: eye, point of interest, vertical FOV, bank.
// Distances run downstream. World space looks down -Z.
const garden = [
  [-4, 1, 0, 1, 2.6, 32, 54, -5],
  [2, 2, 10, 0, 3, 31, 57, 1],
  [7, 0.5, 17, 1, 3.4, 31, 64, 10],
  [5, -4.5, 24, 0, 0, 34, 76, 6],
  [0, -5.8, 38, -3, 0, 51, 72, -10],
  [-3, -1, 52, 1, 2, 66, 60, -13],
  [2, 2, 62, 4, 0, 74, 65, 6],
  [5, 0, 75, 0, -4, 88, 75, 17],
  [-1, -4, 96, -6, -4, 113, 70, 3],
  [-6, -5, 111, -1, 1, 131, 61, -12],
  [1, 1, 128, 5, 3, 139, 68, -16],
  [5, 4, 142, 0, -1, 155, 78, 5],
  [-2, 0, 166, -5, 2, 182, 65, 13],
  [-6, 1, 186, 0, 4, 199, 61, 5],
  [2, 4, 204, 4, 3, 218, 66, -11],
  [0, 2, 225, -4, 1, 247, 61, -14],
]
export const span = (duration / 24) * 60
// Each stanza has its own direction, camber, altitude, lens, timing and gaze.
// Four beats enter, drift, climb and resolve. A longer hold leaves room for a dive.
const moves = [
  [-4, 1, 4, 3, 7, -2, -2, -4, -10, 1, 55, 1],
  [-6, 0, -3, 5, 5, 4, 7, -1, 15, -1, 63, 2],
  [3, -4, -2, -3, -5, 2, -1, 4, 9, 0, 60, 3],
  [4, 1, 6, -3, 1, -4, -4, 1, -14, 2, 66, 0],
  [-6, 2, -2, 5, 4, 0, 5, -3, 17, -1, 61, 2],
  [2, -2, -5, 0, -6, 3, -2, 4, -12, 1, 57, 1],
  [],
  [],
  [],
  [],
  [-4, 1, 2, 4, 6, 1, 4, -3, -15, 1, 62, 3],
  [0, -4, -5, -3, -7, 0, -1, 3, 21, 0, 65, 1],
  [4, 3, 6, -2, 2, -4, -5, 0, -11, 2, 61, 0],
  [-6, 1, -3, 5, 4, 3, 7, -2, 14, -2, 55, 2],
  [4, -3, 0, -1, -5, 3, -6, 2, 8, 1, 67, 1],
  [-3, 0, -5, -4, 1, -5, 6, 1, -16, 0, 59, 2],
  [6, 4, 1, 5, -5, 1, -7, -4, 20, -1, 67, 0],
  [-2, -1, 1, 2, 2, 1, 1, -1, 6, 0, 52, 1],
  [4, 3, 6, -2, -1, -4, -6, 1, -21, 1, 69, 3],
  [-4, 4, 2, 1, 5, -3, 4, -2, 22, 0, 70, 0],
  [-1, 0, -5, 4, -5, 3, 0, -2, 10, -1, 62, 1],
  [6, -3, 4, 2, 0, 5, -5, 1, -10, 2, 58, 2],
  [-3, -3, 4, -1, 6, 2, 2, 4, 13, 1, 66, 1],
  [-4, 1, -6, -3, 1, -4, 5, 2, -16, 1, 64, 3],
  [4, 3, -2, 0, -5, -1, -5, 3, 12, 0, 60, 2],
  [-1, 5, 4, 1, 5, -4, 1, -2, 17, 1, 67, 0],
  [-6, 0, -4, 3, 3, 4, 5, 1, -13, -2, 62, 3],
  [2, -4, -3, 0, -5, 2, -1, 5, 9, 2, 57, 1],
  [4, 3, 5, -1, 1, -4, -4, -1, -17, 1, 70, 2],
  [-7, 2, -5, 4, 1, 3, 3, -1, 9, 0, 56, 1],
]
const rhythms = [
  [0, 14, 30, 46],
  [0, 9, 20, 37],
  [0, 17, 26, 38],
  [0, 21, 39, 50],
]
const keys = moves.flatMap((m, i) => {
  if (!m.length)
    return garden
      .slice((i - 6) * 4, (i - 5) * 4)
      .map((row) => row.map((v, k) => (k === 2 || k === 5 ? v + 360 : v)))
  const next = moves[i + 1] ?? [0, 0]
  return rhythms[m[11]].map((d, j) => {
    const x = m[j * 2],
      y = m[j * 2 + 1],
      z = 60 * i + d
    const gazeX = (j === 3 ? (next[0] ?? -4) : m[j * 2 + 2]) * 0.46
    const gazeY = (j === 3 ? (next[1] ?? 1) : m[j * 2 + 3]) * 0.48
    const bank = [-0.48, 0.52, 1, 0.1][j] * m[8]
    const ahead = [23, 18, 14, 18][j] + (i === 17 ? 6 : 0)
    return [x, y, z, gazeX, gazeY + m[9], z + ahead, m[10] + [0, -2, 4, 10][j], bank]
  })
})
for (const { act, offset } of nestedWorlds) {
  for (const [x, y, z, tx, ty, tz, fov, roll] of act.shots) {
    keys.push([x, y, z + offset, tx, ty, tz + offset, fov, roll])
  }
}

export function track(t: number, axis: number) {
  function k(i: number) {
    return (
      keys[wrap(i, keys.length)][axis] + (axis === 2 || axis === 5 ? span * Math.floor(i / keys.length) : 0)
    )
  }
  const i = Math.floor(t / 6),
    u = t / 6 - i
  const a = k(i - 1),
    b = k(i),
    c = k(i + 1),
    d = k(i + 2)
  return b + 0.5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a)))
}
export class Path {
  eye = new PerspectiveCamera(60, 1, 0.075, 220)
  private aim = new Vector3()
  pose(time: number, life: number, aspect: number) {
    const eye = this.eye
    const x = 0.22 * Math.sin(life * 0.49),
      y = 0.18 * Math.cos(life * 0.57)
    eye.position.set(track(time, 0) + x, track(time, 1) + y, -track(time, 2))
    this.aim.set(track(time, 3) - x * 0.4, track(time, 4), -track(time, 5))
    eye.lookAt(this.aim)
    eye.rotateZ((track(time, 7) * Math.PI) / 180 + 0.009 * Math.sin(life * 0.34))
    eye.fov = track(time, 6) + Math.max(0, 1.35 - aspect) * 27
    eye.aspect = aspect
    eye.updateProjectionMatrix()
    eye.updateMatrixWorld()
    return eye
  }
}
