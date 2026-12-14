import { addresses } from './lattice.ts'
import { shared } from './shaders.ts'
import type { GL, Program, Use } from './renderer.ts'

// Ribbons only a pixel thick, expanded perpendicular to the projected tangent.
// This keeps their luminous core visible on both sides of a turn and at a distance.
const vertex =
  shared +
  /*glsl*/ `
layout(location=2) in float address;
uniform vec4 stage;
uniform vec2 viewport;
out float edge;
out vec3 dye;
out float core;
const float steps=176.;
vec2 circle(float x){return vec2(cos(x),sin(x));}

vec3 line(float u,float f,float k,float pulse){
  float m=stage.y;
  float t=T*.37;
  float v=f*2.-1.;
  float j=mod(k,3.)-1.;
  float a=TAU*u;
  vec3 p;
  if(m==0.){
    // Three sheets of falling ink roll over each other in opposing currents.
    float b=a*1.52+j*2.15+.67*sin(a*1.34-t*.72);
    float r=7.1+2.6*cos(a*1.7-j*3.+t)+v*.47;
    float curl=b+v*.78+.32*sin(2.*a+t*1.1+k);
    vec2 l=vec2(1.48,.94)*r*circle(curl);
    l+=v*4.25*circle(2.12*b-t*.82);
    l+=vec2(2.45*sin(a*1.8+t),2.*sin(t+a+k));
    p=vec3(l,6.+u*77.+v*3.4*cos(a*1.8+t));
  } else if (m==1.){
    // A series of asymmetric, interlocked trefoils, each turning on its own axis.
    float phase=a+.29*t;
    float b=phase*3.+v*.41;
    float r=7.3+3.6*cos(b)+v*1.25;
    p=vec3(r*circle(phase*2.+v*.12),5.*sin(b)+v*2.3);
    p.xz=rot(.36*sin(t*.4+k*3.)+.53*j)*p.xz;
    p.xy=rot(.55*sin(k*2.+t*.42)+k)*p.xy;
    p+=vec3(3.1*j,1.9*sin(2.*k+t),24.+k*21.);
  } else if(m==2.){
    // Slowly opening fans, like a photograph of water moving backwards.
    float side=mod(k,2.)*2.-1.;
    float b=PI*u;
    float r=10.+3.*sin(v*3.+t*.6+k*2.);
    p=vec3(side*(18.-26.*u+4.4*v*cos(b+t)), -11.+sin(b)*r*1.95+v*5., 14.+11.*k+6.*v);
    p.yz=rot(side*.56)*vec2(p.y,p.z-14.-11.*k)+vec2(0.,14.+11.*k);
    p.x+=sin(v*1.8+u*5.+t)*4.;
  } else if(m==3.){
    // Vanes radiate from a moving backbone. Adjacent feathers follow the leader.
    float side=mod(k,2.)*2.-1.;
    float z=12.+floor(k*.5)*16.+13.*f;
    float flutter=sin(t*2.3+k*.8-2.*u+f);
    p=vec3((1.6+u*(8.+11.*sin(f*PI)))*side,
      1.8*sin(z*.19+t)+5.4*flutter*u+sin(PI*u)*4.,z+8.*u*u);
    p.xy=rot(.54*sin(.15*z-t*.6))*p.xy;
  } else if(m==4.){
    float angle=a+t*.18;
    float tilt=k*1.45+t*.19;
    float r=12.+4.*v+3.*sin(3.*angle+2.*k+v*.9+t);
    p=vec3(r*1.6*cos(angle),2.*sin(angle*3.+k)+v*1.7,r*sin(angle));
    p.xy=rot(tilt)*p.xy;
    p.yz=rot(.45*sin(t*.37+k)+.42)*p.yz;
    p.z+=18.+9.*k;
  } else if(m==5.){
    // Strings of a travelling harp bend at the point where a wave hits them.
    float z=12.+k*17.+f*17.;
    float b=t*2.-.19*z;
    p=vec3(22.*v,32.*(u-.5),z+sin(PI*u)*5.1*sin(v*4.+b));
    p.x=5.*sin(b)+11.*j+sin(u*8.+b)*sin(PI*u)*(4.+3.*cos(v*3.+t));
    p.y+=6.*sin(b+v);
    p.xy=rot(.64*j+.48*sin(t*.7+z*.09))*p.xy;
  } else if(m==6.){
    // Luminous field lines join two wandering poles like iron filings.
    float theta=v*2.8+1.6*k+.54*t+.18*sin(6.*v+t);
    float b=PI*u;
    float r=sin(b)*(6.+9.*sq(cos(v*2.+k+t*.43)));
    p=vec3(13.*cos(b),r*circle(theta+1.7*u));
    p.xy=rot(k*.9+.39*sin(t))*p.xy;
    p.xz=rot(.63*cos(k+t*.56))*p.xz;
    p.z+=18.+k*14.;
  } else if(m==7.){
    // The hem of the sky folds into long, finely pleated curtains.
    float z=u*76.+7.;
    float b=a*1.5+t*.48+1.4*k;
    float curtain=sin(b)+.41*sin(b*2.7+t)+.17*cos(b*5.);
    p=vec3(13.*j+6.3*curtain+2.*v*cos(b*3.),
      3.+8.*v+2.5*sin(2.*a+t)+2.6*sin(b+v*.84),z+4.*v);
    p.xy=rot(.32*sin(b+t)+.2)*p.xy;
  } else if(m==8.){
    // Brushes draw moving, calligraphic loops in free space.
    float b=a*2.+v*.13;
    p=vec3(7.*sin(b),5.*sin(b*1.5+t*.57+k+v*.5),7.*cos(b)+2.4*v);
    p.xy=rot(k*2.2+.65*sin(t+.9*k))*p.xy;
    p+=vec3(7.*sin(k*2.4+t*.5),5.*cos(k*3.+t),13.+k*6.4);
  } else if(m==10.){
    // Magnetic prominences emerge from the same three hearts as the particles.
    float id=floor(k/5.);
    float k0=mod(k,5.);
    float outburst=.5+.5*sin(t*.71+k0*1.35+id*3.);
    float radius=sin(PI*u)*(4.1+7.*outburst+1.6*v);
    float phase=k0*1.256637+id*2.+t*.42;
    p=vec3(circle(phase+2.35*u+v*.12+sin(7.*u+t)*.36)*radius,3.*sin(a+v*.4));
    p.xz=rot(.47*cos(phase))*p.xz;
    p+=vec3(3.*sin(4.5*id),1.3*cos(id),21.+21.*id);
  } else {
    // A polar rosette. As it opens, its seed drawings turn into the first current.
    float pet=cos(5.*a+v*1.9+k*.47+.4*t);
    float r=7.6+3.2*pet+2.2*v+1.2*cos(t+3.*a);
    p=vec3(r*circle(a+.4*k+.08*t),4.*sin(5.*a+v*1.3)+v*3.);
    p.yz=rot(.5*sin(k*.87+t*.62))*p.yz;
    p+=vec3(3.*sin(k*2.4),1.9*cos(k*2.),21.+k*17.);
  }
  p.xy+=.62*pulse*circle(a*2.+k);
  return vec3(p.xy,-stage.x-p.z);
}
void main(){
  float i=float(gl_InstanceID);
  float k=floor(i/stage.z);
  float f=mod(i,stage.z)/(stage.z-1.);
  float u=float(int(address)/2)/steps;
  bool closed=stage.y==1.||stage.y==4.||stage.y==8.||stage.y==9.;
  float phase=closed ? 1.-abs(u*2.-1.) : u;
  float pulse=clock.w*exp(-sq((clock.z-.34*phase)*11.));
  vec3 p=line(u,f,k,pulse);
  vec4 a=vp*vec4(p,1.), b=vp*vec4(line(u+.00065,f,k,pulse),1.);
  vec2 dir=(b.xy*a.w-a.xy*b.w)*viewport;
  vec2 normal=vec2(-dir.y,dir.x)*inversesqrt(max(dot(dir,dir),1e-10));
  float d=distance(eye,p);
  float near=1.-smoothstep(3.,26.,d);
  edge=int(address)%2==0?-1.:1.;
  float r=max(1.35,viewport.y*(.0028+.0038*near));
  a.xy+=normal*edge*r*2./viewport*a.w;
  gl_Position=a;
  core=min(.84,.245+.56/r);
  float hue=.53+.36*f+.235*k+.29*sin(u*6.+.57*T+k*2.4)+.011*T;
  vec3 spectral=prism(hue);
  float ink=.5+.5*sin(u*9.+f*2.+k-.41*T);
  vec3 color=mix(spectral,mix(light,fire,ink),.18);
  if(stage.y==10.) color=prism(.04+.09*sin(k*7.+f*2.+.38*T)+.04*f);
  if(stage.y==6.){
     float spark=pow(.5+.5*cos(u*9.-T*3.1+k*.59),10.);
     color=mix(prism(.69+.19*cos(f*5.+.39*T+k*1.3)+.1*u),vec3(.29,1.,.97),spark*.78);
     color*=.81+1.6*spark;
  }
  float flash=pow(.5+.5*cos(u*18.-2.8*T+f*3.5+k),8.);
  float bright=.41+.28*ink+.38*flash+.75*pulse+sound.x*.17;
  float fade=smoothstep(.85,3.8,d)*(1.-smoothstep(33.,75.,d));
  float ends=smoothstep(0.,.07,min(u,1.-u));
  if(closed) ends=1.;
  dye=(color+flash*(.10+.18*sound.y))*fade*ends*bright*stage.w*min(1.,viewport.y/510.+.14);
}`
const fragment =
  shared +
  /*glsl*/ `
in float edge;
in float core;
in vec3 dye;
out vec4 outColor;
void main(){
  float x=abs(edge);
  float l=.86*exp(-sq(x/core)*2.8)+.163*exp(-x*3.3);
  outColor=vec4(dye*l,1.);
}`

// group count, fibres per group, emission
const designs = [
  [3, 48, 1.12],
  [3, 36, 0.94],
  [6, 41, 1.23],
  [8, 43, 1.24],
  [6, 32, 1.1],
  [4, 55, 1.14],
  [5, 57, 1.19],
  [3, 67, 1.25],
  [10, 21, 0.89],
  [4, 38, 1.05],
  [15, 9, 1.15],
]
export function createSilk(gl: GL, program: Program) {
  const m = program(gl, vertex, fragment)
  const vao = addresses(gl, 354)
  const stage = gl.getUniformLocation(m.p, 'stage')
  return (use: Use, mode: number, origin: number) => {
    const [bundles, strands, glow] = designs[mode]
    use(m)
    gl.bindVertexArray(vao)
    gl.uniform4f(stage, origin, mode, strands, glow)
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 354, strands * bundles)
  }
}
