import { lattice } from './lattice.ts'
import { shared } from './shaders.ts'

type GL = WebGL2RenderingContext
type Material = { p: WebGLProgram; loc: Record<string, WebGLUniformLocation | null> }

const vertex =
  shared +
  /*glsl*/ `
layout(location=2) in float address;
uniform int mode;
uniform float origin;
uniform vec2 grid;
out vec3 world;
out vec4 thread;
out float pulse;

void main(){
 int row=int(grid.x)+1;
 vec2 uv=vec2(int(address)%row,int(address)/row)/grid;
 float u=uv.x, v=uv.y, w=v-.5;
 float i=float(gl_InstanceID);
 float side=mod(i,2.)*2.-1.;
 float j=floor(i*.5);
 pulse=clock.w*exp(-sq((clock.z-.30*v)*10.));
 float displace=.40*pulse;
 vec3 p;
 float phase, count, gleam;
 if(mode==0){
   // Wind lifts the selvages of two opposing banks of silk.
   float z=70.-j*10.+2.*side;
   float t=.38*T+j*1.23+side;
   float x=(u-.5)*68.;
   float a=.19*x+t+.6*sin(.12*x-.31*T)+1.15*w;
   float b=.30*x-t*.55+w*1.9;
   float curl=3.6*sin(a)+1.95*cos(b)+4.*w;
   float y=side*(8.4+curl+displace+sound.x*.6*cos(a));
   p=vec3(x+3.3*sin(a+w),y,z+3.4*cos(a)+w*5.7+1.6*sin(b));
   p.xy=rot(.52*sin(.88*j+.22*T)+.13*side)*p.xy;
   phase=.14*j+.15*side+.20*sin(a*.72)+v*.24;
   count=26.;
   gleam=.5+.5*cos(a-1.6*w+.7*sin(b));
 } else if(mode==1){
   // Cantilevered helices wind around alternating, leaning axes.
   float t=.24*T+i*2.7;
   float a=side*(u*TAU*3.+t);
   float r=3.+v*(6.3+1.7*cos(2.*a))+displace;
   float y=(u-.5)*40.+1.6*sin(2.*a+t)+2.4*w;
   p=vec3(r*cos(a),y,r*sin(a));
   p.xy=rot(side*(.4*sin(j*2.6+t*.43)+.24))*p.xy;
   p.yz=rot(.38*sin(t*.4))*p.yz;
   p+=vec3(side*(12.+2.*sin(j*3.)),2.*sin(t),65.-20.*j+side*4.);
   phase=.22*j+.25*side+.27*cos(.45*a)+v*.33;
   count=23.;
   gleam=.5+.5*sin(a*2.+t*.4);
 } else if(mode==2){
   // A planet splits at the equator. Satellite globes peel off
   // along an inclined orbit as the viewer crosses the opening.
   float orb=floor(i/16.);
   float belt=mod(i,16.);
   float h=sign(belt-7.5);
   float size=orb==2.?11.8:(orb==0.?5.1:3.3);
   float t=.32*T+orb*9.;
   vec3 center=orb==2.?vec3(0.,0.,42.):
      vec3((orb==0.||orb==3.?-1.:1.)*11.,4.7*cos(t),70.-orb*12.);
   float split=1.-smoothstep(6.,31.,center.z+origin+eye.z);
   float a=TAU*u;
   float lat=PI*((belt+.5+w*.80)/16.-.5);
   float drift=.5+.5*sin(belt*1.17+t);
   float r=size*(1.+.061*drift+.04*sin(3.*a+t+lat*3.))+displace;
   p=vec3(cos(a)*cos(lat),sin(lat),sin(a)*cos(lat))*r;
   p.x+=drift*split*size*.48;
   p.y+=h*size*(.04+split*.72);
   p.xy=rot(.49+.38*sin(t*.58)+.075*drift)*p.xy;
   p.yz=rot(.33*cos(t*.62))*p.yz;
   p+=center;
   phase=.65*lat+.13*cos(a+t)+.07*orb;
   count=orb==2.?7.:3.;
   gleam=.5+.5*cos(3.*a+lat*4.+t);
 } else {
   // Each zigzag crest folds down into a valley of triangular facets.
   float x=(u-.5)*68.;
   float z=68.-i*8.;
   float peak=mod(float(int(address)%row),2.);
   float seed=hash(vec2(float(int(address)%row),i));
   float t=.42*T+seed*TAU;
   float rise=smoothstep(.03,1.,abs(x)*.082);
   float y=-7.2+rise*(3.+peak*(7.+14.*seed))+2.6*sin(t)+displace;
   p=vec3(x+2.*sin(i+t*.57)+w*3.,y-v*(5.+7.*seed),z+peak*3.-v*7.);
   p.xy=rot(.37*sin(i+.16*T))*p.xy;
   phase=.14*i+.55*seed+v*.39;
   count=34.;
   gleam=.22+.78*peak;
 }
 p.z=-(origin+p.z);
 world=p;
 thread=vec4(v*count,phase,gleam,v);
 gl_Position=vp*vec4(world,1.);
}`

const fragment =
  shared +
  /*glsl*/ `
in vec3 world;
in vec4 thread;
in float pulse;
out vec4 outColor;

// Integrate narrow threads across a pixel. At a grazing angle
// unresolved fibres merge into the mean luminance of the fabric.
float ink(float x,float width){
 float px=max(fwidth(x),.001);
 float d=abs(fract(x+.5)-.5);
 float w=max(width,.54*px);
 float stroke=(1.-smoothstep(w-.48*px,w+.48*px,d))*width/w;
 return mix(stroke,2.*width,smoothstep(.38,.96,px));
}
void main(){
 vec3 ray=world-eye;
 float dist=length(ray);
 float fade=smoothstep(1.,4.,dist)*(1.-smoothstep(40.,78.,dist));
 float x=thread.x;
 float g=thread.z;
 float edge=min(thread.w,1.-thread.w);
 float rim=1.-smoothstep(.0,.009+fwidth(edge),edge);
 float lines=ink(x,.106);
 float accent=ink(x/6.,.034);
 float wave=.5+.5*cos(14.*thread.w-1.28*T+4.*g);
 vec3 dye=.52+.48*cos(TAU*(thread.y+.026*T+vec3(.0,.33,.67)));
 dye=mix(dye,mix(light,fire,g),.22);
 vec3 tint=dye*(.82+.42*g+.22*wave+.2*sound.x);
 vec3 c=deep*.6+tint*(.08+.07*wave+.12*g);
 c+=tint*(1.12*lines+.38*accent+.68*rim);
 c+=(.28+.46*sound.y)*vec3(1.,.89,.8)*(accent+rim)*sq(g);
 c+=pulse*(.25+.94*lines)*mix(tint,vec3(1.),.38);
 float alpha=fade*min(1.,.83+.2*lines+.18*rim);
 if(alpha<.005) discard;
 outColor=vec4(finishColor(mix(fog(ray/dist),c,.44+.56*fade)),alpha);
}`

export function createLoom(gl: GL, program: (gl: GL, v: string, f: string) => Material) {
  const material = program(gl, vertex, fragment)
  const modeLocation = gl.getUniformLocation(material.p, 'mode')
  const originLocation = gl.getUniformLocation(material.p, 'origin')
  const gridLocation = gl.getUniformLocation(material.p, 'grid')
  const meshes = [
    [144, 16, 12],
    [224, 12, 6],
    [64, 4, 80],
    [16, 8, 7],
  ].map(([n, m, instances]) => {
    const { vao, length } = lattice(gl, n, m)
    return { vao, n, m, instances, count: length }
  })
  return function draw(use: (m: Material) => void, mode: number, origin: number) {
    const { vao, n, m, instances, count } = meshes[mode]
    use(material)
    gl.uniform1i(modeLocation, mode)
    gl.uniform1f(originLocation, origin)
    gl.uniform2f(gridLocation, n, m)
    gl.bindVertexArray(vao)
    gl.drawElementsInstanced(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0, instances)
  }
}
