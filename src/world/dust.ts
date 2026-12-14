import { shared } from './shaders.ts'
import type { GL, Program, Use } from './renderer.ts'

// A particle keeps the same address for the whole voyage. Reversing the
// camera and revisiting an eddy never restarts its simulation.
const vertex =
  shared +
  /*glsl*/ `
uniform vec2 stage,viewport;
out vec3 dye;
out float shape;
vec2 unit(float a){return vec2(cos(a),sin(a));}
void main(){
 float id=float(gl_VertexID);
 vec2 seed=vec2(mod(id,251.),floor(id/251.));
 float u=hash(seed+2.),v=hash(seed+13.),f=hash(seed+32.),b=hash(seed+4.);
 float m=stage.y,t=T*.31, h=TAU*u;
 vec3 p;
 float phase, fade=1.,size=.8;
 float pulse=clock.w*exp(-sq((clock.z-.20*v)*13.));
 if(m==0.){
    // A wing in phase space. A strand splits on every return to its centre.
    float k=floor(f*3.);
    float a=6.*h+.3*t;
    float r=exp(cos(a))-2.*cos(4.*a)-pow(abs(sin(a/12.)),5.);
    float r0=3.54*r*(.82+.18*v)+.2*(b-.5);
    float z=3.5*sin(3.*a+.58*t)+2.7*(v-.5)+1.2*sin(7.*a+t);
    p=vec3(r0*sin(a),r0*cos(a),z);
    p.x*=1.33;
    p.z+=2.6*sin(.43*p.x+t);
    p.xy=rot(.36*sin(k*2.+t*.67)+k*1.6)*p.xy;
    p+=vec3(3.2*cos(k*4.),2.2*sin(t+k),21.+k*22.);
    phase=.58+.24*cos(a)+.21*v+.07*k;
    size=1.28;
 }else if(m==1.){
    // Plumes of spores take off from a spiral of luminous pinheads.
    float k=floor(f*19.);
    float a=k*2.4+t*.6;
    float rise=fract(u+.048*T);
    float plume=.5+.5*sin(k*23.+t);
    vec3 hub=vec3((6.+4.*plume)*unit(a),15.+3.28*k);
    float theta=v*TAU+2.6*rise;
    float radial=sin(PI*rise)*(2.6+plume*2.5)*(.95+.06*b);
    p=hub+vec3(radial*unit(theta),0.).xzy;
    p.y+=10.*rise-6.+.38*sin(theta*13.+T);
    p.x+=1.3*sin(6.*rise+a+t);
    p.z+=2.*rise;
    fade=smoothstep(.0,.07,1.-rise);
    phase=.04+.105*sin(a*7.+t*.46)+.40*rise+.14*b;
    size=1.59;
 }else if(m==2.){
    // Flecks of plasma stream out of the three stars as we overtake them.
    float k=floor(f*3.);
    float x=fract(b+.062*T);
    float a=floor(h*6.)/6.+k*2.41;
    float latitude=floor(v*18.)/18.*PI;
    float radius=1.65+18.*x*x+.7*sin(4.*a+t+5.*x);
    vec3 dir=vec3(unit(a)*sin(latitude),cos(latitude));
    dir.xz=rot(.87*t+5.*x*x)*dir.xz;
    dir.xy=rot(.52*t+2.*x)*dir.xy;
    p=dir*radius+vec3(.14*sin(t+id),.13*cos(t+7.*id),0.);
    p+=vec3(3.*sin(4.5*k),1.3*cos(k),21.+21.*k);
    phase=.026+.085*sin(h+t)+.128*x;
    fade=1.-smoothstep(.76,1.,x);
    size=.98;
 }else{
    // A murmuration. Each curl borrows the phase of the curl ahead of it.
    float k=floor(f*5.);
    float z=8.+u*72., a=.124*z+k*1.256+t;
    float r=3.+6.*sq(sin(1.1*a+t*.34));
    float l=1.05+.68*sin(13.*u+k-t);
    p=vec3(r*1.51*cos(a+v*.54),r*sin(a*1.4+v*.4),z);
    p.xy+=l*unit(6.*v+z*.24+t*2.)*sqrt(b);
    p.xy+=1.1*unit(.23*z+5.*v+t);
    phase=.41+.28*sin(.076*z+t)+k*.055+v*.11;
    fade=smoothstep(0.,.11,min(u,1.-u));
    size=1.29;
 }
 p.xy+=.85*pulse*unit(h);
 p.z=-stage.x-p.z;
 gl_Position=vp*vec4(p,1.);
 float d=distance(eye,p);
 float star=pow(b,18.);
 float radius=viewport.y*size*(.092+.122*star)/max(d,2.);
 float energy=smoothstep(.65,4.5,d)*(1.-smoothstep(27.,67.,d))*fade;
 float tint=.5+.5*sin(2.*h+t);
 dye=mix(prism(phase),mix(light,fire,tint),.24)
    *energy*(.46+.68*star+.23*sin(t*4.+u*15.)+.62*pulse+.19*sound.y)*min(1.,radius*.83);
 gl_PointSize=clamp(radius,1.55,33.);
 shape=star;
}`
const fragment =
  shared +
  /*glsl*/ `
in vec3 dye;
in float shape;
out vec4 outColor;
void main(){
 vec2 uv=2.*gl_PointCoord-1.;
 float r2=dot(uv,uv);
 float a=exp(-6.*r2)+.18*exp(-2.6*r2);
 outColor=vec4(dye*(a+.28*shape*exp(-r2*19.)),1.);
}`
export function createDust(gl: GL, program: Program) {
  const m = program(gl, vertex, fragment)
  const stage = gl.getUniformLocation(m.p, 'stage')
  return (use: Use, mode: number, origin: number) => {
    use(m)
    gl.bindVertexArray(null)
    gl.uniform2f(stage, origin, mode)
    gl.drawArrays(gl.POINTS, 0, 86016)
  }
}
