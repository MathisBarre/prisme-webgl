import { track } from './path.ts'

const tau = Math.PI * 2
export function garden() {
  let seed = 16434
  function rnd() {
    seed = (1664525 * seed + 1013904223) >>> 0
    return seed / 4294967296
  }
  const corolla: number[] = [],
    sheets: number[] = [],
    crystal: number[] = [],
    drops: number[] = [],
    wings: number[] = [],
    floor: number[] = [],
    dust: number[] = []
  function pearl(x: number, y: number, z: number, r: number, f: number, core = 0) {
    drops.push(x, y, z, r, 0, f, 1, core)
    dust.push(x, y, z, r * 6.6, 0, f, 1, core)
  }
  // The same pollination pattern appears in miniature along each shore.
  function bloom(x: number, y: number, z: number, r: number, whorls = 1) {
    for (let n = 0; n < whorls; n++) {
      const count = 9 - 2 * n
      for (let i = 0; i < count; i++) {
        const angle = (i * tau) / count + 0.38 * n + 0.08 * rnd()
        corolla.push(x, y, z, r * (0.83 + 0.25 * rnd()) * (1 - n * 0.255), angle, rnd(), n, 0)
      }
    }
    pearl(x + 0.038 * r, y + 0.066 * r, z - 0.1 * r, r * 0.154, 0.75, 1)
  }
  bloom(0, 4.6, 32, 14.1, 3)
  bloom(-17, -5.5, 19, 7.7)
  bloom(19, 5, 50, 10)
  bloom(-17, 9, 65, 10)
  bloom(-19, -3.5, 225, 8.5)
  bloom(16, -4, 234, 7.2)
  for (let i = 0; i < 42; i++) {
    const a = 2.4 * i,
      r = 2.6 + 4 * rnd()
    pearl(
      Math.cos(a) * r,
      4.6 + Math.sin(a) * r,
      28 - 2 * rnd(),
      0.06 + 0.21 * rnd() ** 3,
      0.5 + 0.38 * rnd(),
    )
  }
  for (const side of [-1, 1]) {
    for (let j = 0; j < 13; j++) {
      const z = 34 + j * 4.65 + (side + 1) * 1.5
      const x = side * (15 + 4 * rnd()) + Math.sin(z * 0.135) * 1.8
      sheets.push(x, 12 + rnd() * 6, z, 13 + rnd() * 7, 0.18 * side * (rnd() - 0.5), rnd(), 0, 0)
    }
  }
  for (let i = 0; i < 105; i++) {
    const z = 37 + i * 0.67,
      a = i * 0.21
    pearl(
      3 * Math.sin(z * 0.13) + 3.6 * Math.cos(a),
      3 * Math.sin(a) - 0.05 * (z - 59),
      z,
      0.065 + rnd() ** 4 * 0.52,
      0.31 + 0.66 * rnd(),
    )
  }
  // Resolve the centreline at construction, leaving a safe gap in the crystals.
  const pathX = (z: number) => {
    let a = 0,
      b = 96
    for (let i = 0; i < 12; i++) {
      const m = (a + b) * 0.5
      if (track(m + 144, 2) < z + 360) a = m
      else b = m
    }
    return track(a + 144, 0)
  }
  for (const side of [-1, 1])
    for (let i = 0; i < 75; i++) {
      const z = 84 + 103 * rnd()
      const offset = 7.6 + 22 * rnd()
      const x = pathX(z) + side * offset
      const down = rnd() < 0.23
      const y = down ? 17 : -13
      const l = (6 + 19 * rnd()) * (0.54 + 0.46 * Math.min(1, offset / 14))
      for (let j = 0; j < 4; j++) {
        const angle = (down ? Math.PI : 0) + side * ((rnd() - 0.48) * 0.74)
        crystal.push(
          x + rnd() * 3 - 1.5,
          y,
          z + rnd() * 3,
          l * (1 - j * 0.16),
          rnd() * tau,
          rnd(),
          angle,
          (rnd() - 0.5) * 0.8,
        )
      }
      if (i % 3 === 0) pearl(x, y + l * (down ? -1 : 1), z, 0.22 + rnd() * 0.65, rnd())
    }
  for (let i = 0; i < 80; i++) {
    const z = 100 + 0.96 * i,
      phi = i * 0.279
    pearl(
      pathX(z) + 4.8 * Math.sin(phi),
      2.6 * Math.sin(phi * 0.4) + 4 * Math.cos(phi),
      z,
      0.08 + 0.29 * rnd() ** 2,
      rnd() * 0.7,
    )
  }
  for (let i = 0; i < 66; i++) {
    const z = 153 + rnd() * 91
    const side = rnd() < 0.5 ? 1 : -1
    wings.push(
      side * (5 + rnd() * 20),
      -6 + 22 * rnd(),
      z,
      1 + rnd() * 3,
      side * (-0.8 + rnd()),
      rnd(),
      side * (rnd() - 0.5) * 1.2,
      0,
    )
  }
  for (const z of [173, 190, 207, 225, 238, 13]) {
    const x = pathX(z)
    wings.push(x + 3.1, 2.4, z, z === 13 ? 1.55 : 3.4, 1.05, rnd(), 0.38, 0)
    wings.push(x - 4, 1, z + 2, z === 13 ? 0.78 : 1.55, -0.6, rnd(), -0.18, 0)
  }
  for (let i = 0; i < 12; i++) floor.push(0, -13, i * 20, 20, 0, 0, 0, 0)
  for (let i = 0; i < 6300; i++)
    dust.push(rnd() * 92 - 46, rnd() * 46 - 18, 240 * rnd(), 0.027 + 0.126 * rnd() ** 4, 0, rnd(), 0, 0)
  return [corolla, sheets, crystal, drops, wings, floor, dust]
}
