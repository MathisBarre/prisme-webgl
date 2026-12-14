import { lattice } from './lattice.ts'
import { shared } from './shaders.ts'

type GL = WebGL2RenderingContext
type Material = { p: WebGLProgram; loc: Record<string, WebGLUniformLocation | null> }

const vertex =
  shared +
  /*glsl*/ `
layout(location=2) in float address;
layout(location=0) in vec4 root;
layout(location=1) in vec2 id;
uniform vec3 stage; // origin, species, organ (0 membrane, 1 nucleus, 2 hair)
uniform vec2 grid;
out vec3 world, normal;
out vec2 st;
out float pulse;
flat out float seed;

vec2 polar(float a){return vec2(cos(a),sin(a));}
vec3 surface(vec2 q){
 float a=q.x*TAU, v=q.y, h=cos(v*PI), r=sin(v*PI);
 float t=T*.83+id.x*16., k=id.y;
 vec3 p=vec3(r*polar(a),h);
 if(stage.y==0.){
    // A constricting waist separates the two daughter nuclei.
    float split=.5+.5*sin(t*.71);
    float neck=1.-(.22+.59*split)*exp(-9.*h*h);
    if(stage.z==1.) p=.35*p+vec3(.09*sin(t+k),.08*cos(t),(.66+.26*split)*k);
    else{
       p.xy*=neck*(1.09+.057*sin(4.*a+t+7.*h)*r+.05*cos(t-9.*h));
       p.z*=1.46+.33*split;
       p.x+=.23*h*h*sin(t);
    }
    p.xz=rot(1.34+.48*cos(t*.62))*p.xz;
    p.xy=rot(id.x*28.+.47*sin(t*.44))*p.xy;
 } else if(stage.y==1.){
    p.z*=.119+.68*r*r;
    p.z+=r*r*.18*cos(3.*a+t);
    p.xy*=1.+.064*r*sin(4.*a-.8*t);
    p.xz=rot(.36+.83*sin(t*.71))*p.xz;
    p.yz=rot(.63*cos(t*.6))*p.yz;
    p.xy=rot(.54*t)*p.xy;
 } else if(stage.y==2.){
    if(stage.z==2.){
       // A Fibonacci sphere of cilia with glass beads at their tips.
       float z=(k+.5)/16.-1.;
       float w=.018+.072*exp(-sq((v-.93)*17.))+.07*exp(-15.*v);
       p=vec3(polar(a)*w*min(1.,(1.-v)*18.),.92+v*(.83+.32*sin(k*9.)));
       p.xy+=.32*v*v*polar(4.*v+t+k);
       p.xz=rot(acos(z))*p.xz;
       p.xy=rot(k*2.399963)*p.xy;
    }else if(stage.z==1.) p*=.58;
    else p*=1.+.04*sin(8.*a+t)*r;
    p.yz=rot(.37*t)*p.yz;
    p.xy=rot(-.22*t)*p.xy;
 } else{
    float breath=sin(t*1.6);
    if(stage.z==2.){
       float b=k*TAU/14.;
       float len=2.58+.91*cos(k*8.);
       float curl=b+.9*sin(t-6.*v)*v+1.4*v;
       float w=.016+.016*(1.-v)+.007*cos(23.*v+t);
       p=vec3((.61+.17*sin(t-12.*v)-v*.29)*polar(curl)+w*polar(a),-.04-len*v);
       p.xy+=v*vec2(.55*sin(t-6.*v),.21*cos(7.*v-t));
    }else if(stage.z==1.) p=.46*p+vec3(0,0,.32);
    else{
       float b=v*(1.94+.28*breath);
       p=vec3(polar(a)*sin(b)*(1.+(.05+.07*v)*cos(10.*a)-.15*breath),
              (.97+.21*breath)*cos(b)+.19*cos(10.*a)*v*v+.05*sin(30.*a+t)*v*v);
    }
    p.yz=rot(-1.07+.45*sin(t*.47))*p.yz;
    p.xy=rot((id.x-.5)*3.2+sin(t*.49)*.53)*p.xy;
 }
 return p;
}
void main(){
 int n=int(grid.x)+1;
 st=vec2(int(address)%n,int(address)/n)/grid;
 seed=id.x;
 vec3 c=vec3(root.xy,-(stage.x+root.z));
 float size=root.w,t=T*.45+seed*14.;
 if(stage.y==1.) c.xy=rot(.49*T+.18*sin(t))*c.xy;
 c+=vec3(cos(t),sin(1.35*t),cos(.69*t))*1.21;
 float d=abs(eye.z-c.z);
 // Carry the current around the lens before a large shell can engulf it.
 vec2 side=normalize(root.xy+vec2(.001));
 c.xy+=side*max(0.,size*1.35+2.6-dot(c.xy-eye.xy,side))*(1.-smoothstep(3.,15.,d));
 vec2 q=clamp(st,vec2(0.,.002),vec2(1.,.998));
 vec3 base=surface(q);
 vec3 du=surface(q+vec2(.001,0))-base, dv=surface(q+vec2(0,.001))-base;
 normal=normalize(cross(dv,du));
 pulse=clock.w*exp(-sq((clock.z-.26*st.y)*11.));
 vec3 offset=.25*pulse*normal;
 if(stage.z==2.) offset=.22*pulse*vec3(sin(t+id.y),cos(t+id.y),0.)*st.y;
 world=c+size*surface(st)+offset;
 gl_Position=vp*vec4(world,1.);
}`

const fragment =
  shared +
  /*glsl*/ `
uniform vec3 stage;
in vec3 world, normal;
in vec2 st;
in float pulse;
flat in float seed;
out vec4 outColor;
float stripe(float u,float w){
 float dx=max(.001,fwidth(u));
 return (1.-smoothstep(w,w+dx,abs(fract(u+.5)-.5)))*w/(w+.43*dx);
}
vec3 film(float a){
 vec3 c=.5+.5*cos(a+vec3(0.,-2.094,2.094));
 return .052+.94*c*c;
}
void main(){
 vec3 rd=world-eye;
 float dist=length(rd);
 rd/=dist;
 vec3 n=normalize(normal);
 float f=sat(abs(dot(rd,n))), rim=1.-f;
 vec3 R=reflect(rd,n);
 float a=st.x*TAU, v=st.y, t=T*.53+seed*15.;
 float shade=dot(R,vec3(-.4,.8,.447));
 float wave=sin(5.*R.x+2.8*R.z+t)+cos(4.*R.y-t*.61);
 float caustic=shade+.14*wave;
 float gleam=exp(-sq(9.*(caustic-.69)))+.59*exp(-sq(19.*(caustic+.57)));
 float gloss=pow(sat(dot(R,normalize(vec3(.48,.78,.42)))),39.);
 float phase=seed*24.+wave+3.1*R.y+1.85*R.x+7.*rim+.6*sin(t);
 vec3 shell=film(phase);
 vec3 accent=mix(light,fire,.5+.5*sin(seed*22.+t*.42));
 vec3 c=deep*.46;
 float alpha=1.;
 if(stage.z==1.){
    vec3 hot=film(seed*22.+2.*wave);
    c+=mix(hot,accent,.54)*(.05+.21*gleam+1.72*pow(rim,2.));
    c+=fire*.38*exp(-sq(17.*(f-.48)))+.99*gloss;
 }else if(stage.z==2.){
    float flash=pow(.5+.5*sin(29.*v+seed*6.-T*4.),8.);
    c+=film(seed*19.+v*8.+sin(t))*(.42+.5*f+flash+sound.y)+.36*gleam+.19*light;
    c+=.55*exp(-sq(21.*(v-.93)));
 }else{
    float bands=stripe(2.4*wave+4.*R.y,.044);
    float edge=pow(rim,4.);
    float glow=0.;
    if(stage.y==0.){
       float micro=.5+.5*cos(13.*a+v*27.+t);
       glow=.29*stripe(26.*v+.67*micro+.3*sin(6.*a),.037)*micro;
       glow+=.56*exp(-sq(39.*(v-.5)));
       alpha=.28+.64*rim+.37*gleam+.4*glow;
       if(dot(rd,n)>0.) discard;
    }else if(stage.y==1.){
       float lip=abs(v-.5);
       glow=.75*exp(-sq(32.*(lip-.3)))+.86*exp(-sq(64.*(lip-.08)));
       c+=film(4.*v+seed*12.+2.*wave)*(.3+.23*shade);
       c*=smoothstep(.0,.21,min(1.-v,v));
       glow+=.19*stripe(32.*v+.22*sin(8.*a+t),.065);
    }else if(stage.y==2.){
       vec2 grid=vec2(26.*st.x,13.*v);
       grid.x+=.5*mod(floor(grid.y),2.);
       vec2 xy=fract(grid)-.5;
       float hole=length(xy*vec2(sin(v*PI),1.));
       float r=.36*smoothstep(.04,.44,min(v,1.-v));
       if(hole<r) discard;
       glow=.61*exp(-sq((hole-r)*24.));
       c+=accent*.14;
    }else{
       float rib=10.*st.x;
       float comb=stripe(rib,.03);
       float flicker=.5+.5*sin(35.*v-t*6.+a*2.);
       glow=comb*(.52+1.4*sq(flicker))+.26*stripe(rib*6.+.44*sin(12.*v+t),.025);
       glow+=.89*exp(-sq(66.*(1.-v)));
       alpha=.34+.52*rim+.3*gleam+glow;
    }
    c+=shell*(.11+.42*sq(rim)+.64*gleam+.18*bands+.19*sound.x);
    c+=film(phase+2.7)*(.15*sq(wave)+.95*edge);
    c+=mix(accent,film(t+v*12.),.61)*glow;
    c+=.88*gloss+vec3(.89,.97,1.)*(.22*gleam+.39*edge+.2*glow);
 }
 c+=pulse*(.36*accent+.26*shell+.17);
 alpha=sat(alpha)*smoothstep(1.,4.,dist)*(1.-smoothstep(40.,78.,dist));
 if(alpha<.005) discard;
 outColor=vec4(finishColor(mix(c,fog(rd),smoothstep(40.,78.,dist))),alpha);
}`

// Instances are sorted along the current so transparent shells composite over their contents.
function bodies(mode: number) {
  const rows: number[][] = []
  const count = [26, 94, 20, 19][mode]
  for (let i = 0; i < count; i++) {
    const u = i / (count - 1),
      z = 75 - 61 * u,
      seed = (i * 0.618034 + 0.173) % 1
    const scale = 0.54 + 0.46 * Math.sin(u * Math.PI)
    const angle = mode === 1 ? i * Math.PI + z * 0.32 + seed * 0.8 : i * 2.4 + 0.3
    const hero = i % 3 === 1
    const radius = mode === 1 ? 3 + seed * 12 : hero ? 4.7 : 9 + seed * 9
    const size =
      mode === 1 ? 0.57 + 1.77 * seed : [3.7, 0, 2.7, 3.8][mode] * (hero ? 1.13 : 0.46 + seed * 0.52)
    rows.push([radius * Math.cos(angle), radius * Math.sin(angle) * 0.8, z, size * scale, seed])
  }
  return rows
}

export function createCells(gl: GL, program: (gl: GL, v: string, f: string) => Material) {
  const mat = program(gl, vertex, fragment)
  const stage = gl.getUniformLocation(mat.p, 'stage'),
    grid = gl.getUniformLocation(mat.p, 'grid')
  function mesh(rows: number[][], organ: number, n: number, m: number, copies = 1) {
    const { vao, length } = lattice(gl, n, m)
    gl.bindVertexArray(vao)
    const data: number[] = []
    for (const row of rows) for (let k = 0; k < copies; k++) data.push(...row, copies === 2 ? k * 2 - 1 : k)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW)
    for (let k = 0; k < 2; k++) {
      gl.enableVertexAttribArray(k)
      gl.vertexAttribPointer(k, k ? 2 : 4, gl.FLOAT, false, 24, k * 16)
      gl.vertexAttribDivisor(k, 1)
    }
    gl.bindVertexArray(null)
    return (mode: number, origin: number) => {
      gl.uniform3f(stage, origin, mode, organ)
      gl.uniform2f(grid, n, m)
      gl.bindVertexArray(vao)
      gl.drawElementsInstanced(gl.TRIANGLES, length, gl.UNSIGNED_SHORT, 0, data.length / 6)
    }
  }
  const draws = [0, 1, 2, 3].map((mode) => {
    const rows = bodies(mode)
    if (mode === 1) return [mesh(rows, 0, 32, 22)]
    const passes = [mesh(rows, 1, 24, 16, mode === 0 ? 2 : 1)]
    if (mode >= 2) passes.push(mesh(rows, 2, 6, mode === 2 ? 18 : 38, mode === 2 ? 32 : 14))
    passes.push(mesh(rows, 0, mode === 3 ? 80 : 48, mode === 0 ? 40 : 32))
    return passes
  })
  return function draw(use: (m: Material) => void, mode: number, origin: number) {
    use(mat)
    for (const pass of draws[mode]) pass(mode, origin)
  }
}
