import type { GL } from './renderer.ts'

// Keep a real, non-instanced vertex attribute on every instanced draw.
// Each material reconstructs its parametric coordinates from this address.
export function addresses(gl: GL, count: number) {
  const vao = gl.createVertexArray()
  gl.bindVertexArray(vao)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  const addresses = Float32Array.from({ length: count }, (_, i) => i)
  gl.bufferData(gl.ARRAY_BUFFER, addresses, gl.STATIC_DRAW)
  gl.enableVertexAttribArray(2)
  gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 0, 0)
  gl.bindVertexArray(null)
  return vao
}
export function lattice(gl: GL, n: number, m: number) {
  const count = (n + 1) * (m + 1)
  if (count > 65535) throw new RangeError('Maillage trop dense')
  const vao = addresses(gl, count)
  gl.bindVertexArray(vao)
  const indices = new Uint16Array(n * m * 6)
  for (let y = 0; y < m; y++)
    for (let x = 0; x < n; x++) {
      const a = y * (n + 1) + x,
        b = a + n + 1
      indices.set([a, a + 1, b, b, a + 1, b + 1], 6 * (y * n + x))
    }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW)
  gl.bindVertexArray(null)
  return { vao, length: indices.length }
}
