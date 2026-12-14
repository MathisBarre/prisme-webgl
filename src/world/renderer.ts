import { nestedWorlds } from '../score.ts'
import { actLength, createAct, overlap } from './inside.ts'
import { Matrix4 } from 'three'
import { Path, span } from './path.ts'
import { garden } from './garden.ts'
import { skyVertex, skyFragment, bodyVertex, bodyFragment, moteVertex, moteFragment } from './shaders.ts'
import { duration, markers, wrap } from '../travel.ts'
import type { Reaction, Sample } from '../contracts.ts'

import { createSilk } from './silk.ts'
import { createCells } from './cells.ts'
import { createLoom } from './loom.ts'
import { createDust } from './dust.ts'
import { createFoil } from './foil.ts'

export type GL = WebGL2RenderingContext
type Material = { p: WebGLProgram; loc: Record<string, WebGLUniformLocation | null> }
export type Use = (m: Material) => void
export type Program = (gl: GL, v: string, f: string) => Material
export type Features = Pick<Sample, 'impulse' | 'age' | 'mid' | 'high'>

// The lab reports the shader's displacement at v = 0.5. In the garden it
// is a fraction of the parent mesh length. Elsewhere it is in world units.
type Wave = [string, number, number, number]
const motions: Record<string, Wave> = {
  inside: ['Impulsion', 0.28, 10, 100],
  silk: ['Vibration du fil', 0.34, 11, 0.62],
  cells: ['Relief de la membrane', 0.26, 11, 0.25],
  loom: ['Soulèvement de la trame', 0.3, 10, 0.4],
  dust: ['Expansion du nuage', 0.2, 13, 0.85],
  foil: ['Ondulation du miroir', 0.38, 9, 0.48],
}
const gardenWave: Wave[] = [
  ['Onde dans les pétales', 0.42, 10, 4.6],
  ['Frisson des lamelles', 0.32, 9, 5],
  ['Croissance des prismes', 0.23, 10, 1.1],
  ['Flexion des ailes', 0.18, 13, 8.5],
]
export function reactionAt(t: number, s: Features): Reaction {
  const { name, material, mode } = markers[Math.floor(wrap(t) / 24)]
  const [label, lag, width, scale] = material === 'garden' ? gardenWave[mode] : motions[material]
  const delay = lag * 0.5
  const impulse = s.impulse * Math.exp(-(((s.age - delay) * width) ** 2))
  return {
    scene: name,
    parameter: label + ' à mi-course',
    unit: material === 'garden' || material === 'inside' ? '%' : 'u',
    delay: Math.round(delay * 1000),
    value: impulse * scale,
  }
}

function program(gl: GL, vertex: string, fragment: string) {
  const p = gl.createProgram()!
  function attach(type: number, text: string) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, text)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
      throw new Error(gl.getShaderInfoLog(shader) || 'Erreur GLSL')
    gl.attachShader(p, shader)
    gl.deleteShader(shader)
  }
  attach(gl.VERTEX_SHADER, vertex)
  attach(gl.FRAGMENT_SHADER, fragment)
  gl.linkProgram(p)
  if (!gl.getProgramParameter(p, gl.LINK_STATUS))
    throw new Error(gl.getProgramInfoLog(p) || 'Échec de la liaison GLSL')
  const locations = ['vp', 'inverseVP', 'eye', 'clock', 'sound', 'deep', 'light', 'fire', 'viewport'] as const
  const loc = Object.fromEntries(locations.map((k) => [k, gl.getUniformLocation(p, k)]))
  return { p, loc }
}
function patch(gl: GL, n: number, m: number, data: number[]) {
  const vao = gl.createVertexArray()
  gl.bindVertexArray(vao)
  const uv = [],
    idx = []
  for (let y = 0; y <= m; y++)
    for (let x = 0; x <= n; x++) {
      uv.push(x / n, y / m)
      if (y === m || x === n) continue
      const i = y * (n + 1) + x,
        j = i + n + 1
      idx.push(i, i + 1, j, j, i + 1, j + 1)
    }
  function upload(target: number, array: Float32Array | Uint16Array) {
    gl.bindBuffer(target, gl.createBuffer())
    gl.bufferData(target, array, gl.STATIC_DRAW)
  }
  upload(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx))
  upload(gl.ARRAY_BUFFER, new Float32Array(uv))
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  upload(gl.ARRAY_BUFFER, new Float32Array(data))
  for (let k = 1; k <= 2; k++) {
    gl.enableVertexAttribArray(k)
    gl.vertexAttribPointer(k, 4, gl.FLOAT, false, 32, (k - 1) * 16)
    gl.vertexAttribDivisor(k, 1)
  }
  gl.bindVertexArray(null)
  return function draw() {
    gl.bindVertexArray(vao)
    gl.drawElementsInstanced(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0, data.length / 8)
  }
}
export function createWorld(gl: GL) {
  const path = new Path()
  const sky = program(gl, skyVertex, skyFragment)
  const geometry = garden()
  const subdivisions = [
    [40, 48],
    [38, 40],
    [6, 8],
    [16, 12],
    [32, 26],
    [128, 32],
    [1, 1],
  ]
  const meshes = geometry.map((data, k) => {
    const define = (source: string) =>
      source.replace('precision highp float;', 'precision highp float;\n#define KIND ' + k)
    const material =
      k === 6 ? program(gl, moteVertex, moteFragment) : program(gl, define(bodyVertex), define(bodyFragment))
    const [n, m] = subdivisions[k]
    return { ...material, draw: patch(gl, n, m, data) }
  })
  const vp = new Matrix4(),
    inverse = new Matrix4(),
    palette = new Float32Array(9)
  const regions = {
    silk: createSilk(gl, program),
    cells: createCells(gl, program),
    loom: createLoom(gl, program),
    dust: createDust(gl, program),
    foil: createFoil(gl, program),
  }
  const worlds = nestedWorlds.map(({ act, start, offset }) => ({
    draw: createAct(gl, program, act),
    start,
    offset,
  }))
  const localVP = new Matrix4()
  const renderOrder = [5, 2, 1, 0, 4, 3]
  return function render(t: number, life: number, s: Features) {
    t = wrap(t)
    const w = gl.drawingBufferWidth,
      h = gl.drawingBufferHeight
    const eye = path.pose(t, life, w / h)
    vp.multiplyMatrices(eye.projectionMatrix, eye.matrixWorldInverse)
    inverse.copy(vp).invert()
    const at = wrap(t - 9) / 24
    const a = markers[Math.floor(at)].palette,
      b = markers[(Math.floor(at) + 1) % markers.length].palette
    const u = at % 1,
      f = u * u * (3 - 2 * u)
    for (let i = 0; i < 9; i++) palette[i] = a[i] * (1 - f) + b[i] * f
    function use({ p, loc }: Material, offset = 0, seconds = t) {
      gl.useProgram(p)
      gl.uniformMatrix4fv(loc.vp, false, offset ? localVP.elements : vp.elements)
      if (loc.inverseVP != null) gl.uniformMatrix4fv(loc.inverseVP, false, inverse.elements)
      gl.uniform3f(loc.eye, eye.position.x, eye.position.y, eye.position.z + offset)
      gl.uniform4f(loc.clock, seconds, life, s.age, s.impulse)
      gl.uniform4f(loc.sound, s.mid, s.high, 0, 0)
      gl.uniform3f(loc.deep, palette[0], palette[1], palette[2])
      gl.uniform3f(loc.light, palette[3], palette[4], palette[5])
      gl.uniform3f(loc.fire, palette[6], palette[7], palette[8])
      if (loc.viewport != null) gl.uniform2f(loc.viewport, w, h)
    }
    gl.viewport(0, 0, w, h)
    gl.depthMask(true)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.disable(gl.DEPTH_TEST)
    gl.disable(gl.BLEND)
    gl.bindVertexArray(null)
    use(sky)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    gl.enable(gl.DEPTH_TEST)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
    const distance = -eye.position.z
    // Draw only the neighbourhood of the camera. The unwrapped origin of
    // each object is also valid on both sides of the last/first boundary.
    const head = Math.floor(t / 24)
    function regionPass(emissive: boolean) {
      for (let j = head + 2; j >= head - 2; j--) {
        const { material, mode, distance: z } = markers[wrap(j, markers.length)]
        if (
          material === 'inside' ||
          material === 'garden' ||
          emissive !== (material === 'silk' || material === 'dust')
        )
          continue
        const origin = z + span * Math.floor(j / markers.length)
        if (distance < origin - 92 || distance > origin + 98) continue
        regions[material](use, mode, origin)
        if (material === 'dust' && mode === 2) regions.silk(use, 10, origin)
      }
    }
    // Look through each opening into the adjacent act. The two sets of
    // meshes share depth, with no full-screen dissolve or camera teleport.
    function innerPass(transparent: boolean) {
      for (let i = worlds.length - 1; i >= 0; i--) {
        const world = worlds[i]
        // The last world is still visible behind the camera after a lap.
        const lap = Math.floor((t - world.start + overlap) / duration)
        const local = t - world.start - lap * duration
        if (local >= actLength + overlap) continue
        const offset = world.offset + lap * span
        localVP.makeTranslation(0, 0, -offset).premultiply(vp)
        world.draw((m) => use(m, offset, local), local, transparent)
      }
    }
    regionPass(false)
    innerPass(false)
    if (distance > 258 && distance < 640) {
      for (const k of renderOrder) {
        const mesh = meshes[k]
        use(mesh)
        mesh.draw()
      }
    }
    gl.depthMask(false)
    innerPass(true)
    // Screen blending gives bright tangles a soft shoulder in each channel.
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR ?? 0x0301)
    regionPass(true)
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE)
    use(meshes[6])
    meshes[6].draw()
    gl.bindVertexArray(null)
  }
}
