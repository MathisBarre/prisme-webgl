import { lattice } from './lattice.ts'
import type { GL, Program, Use } from './renderer.ts'
import { shared } from './shaders.ts'

// An act spans 120 seconds and 300 units. Position and target use positive
// downstream distances in camera keys, negative Z in the local GLSL space.
export const overlap = 22
export const actLength = 120
export type Shot = [number, number, number, number, number, number, number, number]
export type Chapter = [name: string, ink: string, cold: string, warm: string]
export type Layer = {
  id: number
  u: number
  v: number
  count: number
  blend?: 'glass' | 'light'
  from?: number // local seconds, fully visible after 6s
  to?: number // local seconds, fade out over final 6s
}
export type Act = {
  chapters: Chapter[] // five French titles and three hex colours without #
  shots: Shot[] // 20 rows every 6s, [x,y,d, targetX,targetY,targetD,verticalFOV,rollDegrees]
  layers: Layer[]
  vertex: string
  fragment: string
}
export const common =
  shared +
  /*glsl*/ `
uniform vec2 viewport;
uniform vec4 stage; // layer id, u segments, v segments, instance count
uniform float opacity;
#define PART int(stage.x)
#define J clock.x
float beat(float v){return clock.w*exp(-sq((clock.z-.28*v)*10.));}
`
// Vertex: define vec3 shape(vec2 uv, float instance), return LOCAL position.
// Fragment: define vec4 shade(), straight RGBA. Varyings available in both:
// st (uv), pos (local xyz), iid (float instance), aux and tint (free vec4).
const varyings = 'vec2 st; @ vec3 pos; @ float iid; @ vec4 aux; @ vec4 tint;'
export function createAct(gl: GL, program: Program, act: Act) {
  const vs =
    common +
    'out ' +
    varyings.replaceAll('@', 'out') +
    `
layout(location=2) in float address;
` +
    act.vertex +
    `
void main(){
  float row=stage.y+1.;
  st=vec2(mod(address,row),floor(address/row))/stage.yz;
  iid=float(gl_InstanceID);
  aux=vec4(0.); tint=vec4(1.);
  pos=shape(st,iid);
  gl_Position=vp*vec4(pos,1.);
}`
  const fs =
    common +
    'in ' +
    varyings.replaceAll('@', 'in') +
    `
out vec4 outColor;
` +
    act.fragment +
    `
void main(){
  vec4 c=shade();
  c.a*=opacity;
  if(c.a<.003) discard;
  outColor=vec4(finishColor(c.rgb),c.a);
}`
  const material = program(gl, vs, fs)
  const stage = gl.getUniformLocation(material.p, 'stage')
  const opacity = gl.getUniformLocation(material.p, 'opacity')
  const layers = act.layers.map((l) => ({ ...l, ...lattice(gl, l.u, l.v) }))
  return (use: Use, local: number, transparent: boolean) => {
    use(material)
    for (const l of layers) {
      if (!!l.blend !== transparent) continue
      const x = Math.min(1, (local - (l.from ?? -overlap)) / 6, ((l.to ?? actLength + overlap) - local) / 6)
      if (x <= 0) continue
      gl.uniform1f(opacity, x * x * (3 - 2 * x))
      gl.uniform4f(stage, l.id, l.u, l.v, l.count)
      gl.blendFunc(gl.SRC_ALPHA, l.blend === 'light' ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA)
      gl.bindVertexArray(l.vao)
      gl.drawElementsInstanced(gl.TRIANGLES, l.length, gl.UNSIGNED_SHORT, 0, l.count)
    }
  }
}
