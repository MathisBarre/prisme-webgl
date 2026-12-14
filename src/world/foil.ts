import { lattice } from './lattice.ts'
import { shared } from './shaders.ts'
import type { GL, Program, Use } from './renderer.ts'

const vertex =
  shared +
  /*glsl*/ `
layout(location=2) in float address;
uniform vec4 stage;
out vec3 world,normal;
out vec2 st;
out float pulse;
flat out float seed;
vec3 surface(vec2 q,float i){
 float m=stage.y,t=.44*T+seed*11.;
 float u=q.x*2.-1.,v=q.y;
 float side=mod(i,2.)*2.-1.;
 float z=6.+v*73.;
 vec3 p;
 if(m<.5){
    // A rolling sea grows ceilings around two off-axis whirlpools.
    float x=37.*u;
    float curl=sin(.22*x+.145*z+t)+cos(.36*x-.23*z+t*.79);
    float radius=length(vec2(x+side*7.,z-38.));
    float surf=1.48*curl+1.6*sin(.61*radius-.77*t+curl*.52);
    surf+=.29*sin(1.12*x+.13*z+.4*t+surf)+.46*cos(.7*x-.43*z+.4*t);
    float pull=(8.+5.*cos(t*.55))*exp(-.027*sq(radius));
    float trough=9.6+side*2.-.24*abs(x)+surf-pull;
    p=vec3(x,side*trough,z);
    p.xy=rot(.29*sin(t+v*5.)+.16)*p.xy;
 } else if(m<1.5){
    // Seismic blocks. The river follows the gap between strata.
    float y=21.*u;
    float phase=.17*z+.25*y;
    float terrace=3.*sin(phase)+1.2*sin(2.4*phase+t)+3.6*cos(.65*phase-.41*y+t*.45);
    float block=abs(fract(.056*z+u*.36+sin(t*.19))-.5);
    float x=side*(11.2+terrace+block*5.+.6*cos(12.*u+t));
    p=vec3(x,y,z);
    p.xy=rot(.67*sin(v*5.+.16*T)+.28)*p.xy;
 } else if(m<2.5){
    // Each skin swells out of phase with its neighbour. Constrictions
    // travel up its throat before the two lobes reconnect.
    float a=PI*u;
    float lat=cos(v*PI);
    float r=sin(v*PI)*(1.+.39*sin(6.9*lat+t)+.17*cos(3.*a+v*5.+t));
    float size=1.15+3.45*sq(seed);
    p=vec3(r*cos(a)+.21*sin(lat*4.+t),lat*(1.4+.88*seed),r*sin(a))*size;
    p.xy=rot(.41*sin(.61*t+v*1.9))*p.xy;
    p.yz=rot(.3*cos(t))*p.yz;
    float theta=i*2.4+.21*sin(.4*t);
    float d=5.+11.*(.5+.5*cos(i*2.754));
    vec3 center=vec3(cos(theta)*d,sin(theta)*d+3.2*sin(t*.71),74.-i*1.73);
    vec2 sideAxis=vec2(cos(theta),sin(theta));
    float glide=1.-smoothstep(3.,16.,abs(center.z+stage.x+eye.z));
    float clear=max(0.,size*1.24+2.6-dot(center.xy-eye.xy,sideAxis));
    center.xy+=glide*clear*sideAxis;
    p+=center;
 } else {
    // Paper gliders. Their folded creases are rendered with face normals.
    float id=floor(i/8.);
    float follow=mod(i,8.);
    float wing=1.-abs(2.*v-1.);
    float fold=abs(u);
    float stroke=.75*cos(T*1.18+id*3.+follow*.49-2.*fold);
    float r=1.1+3.*sq(1.-follow*.12);
    p=r*vec3(u*(.02+wing),fold*wing*(.15+stroke)+.15*abs(2.*v-1.),v*1.9-.94+fold*.94);
    p.xy=rot(.89*sin(.52*T+id*3.+follow*.43))*p.xy;
    p.yz=rot(.46+.22*cos(t))*p.yz;
    float phase=.53*T+.28*follow+id*3.1;
    p+=vec3(7.*sin(phase)+3.*cos(id*2.4),5.4*cos(phase*1.53+id),11.+8.9*id+2.38*follow);
 }
 return vec3(p.xy,-stage.x-p.z);
}
void main(){
 int row=int(stage.z)+1;
 st=vec2(int(address)%row,int(address)/row)/stage.zw;
 float i=float(gl_InstanceID);
 seed=fract(.59+i*.618034);
 pulse=clock.w*exp(-sq((clock.z-.38*st.y)*9.));
 vec2 q=clamp(st,.002,.998);
 vec3 a=surface(q,i);
 vec3 b=surface(q+vec2(.0006,0),i),c=surface(q+vec2(0,.0006),i);
 normal=normalize(cross(b-a,c-a));
 world=surface(st,i)+normal*(.48*pulse);
 gl_Position=vp*vec4(world,1.);
}`
const fragment =
  shared +
  /*glsl*/ `
in vec3 world,normal;
in vec2 st;
in float pulse;
flat in float seed;
uniform vec4 stage;
out vec4 outColor;
float contour(float p,float width){
 float d=max(.0001,fwidth(p));
 float x=abs(fract(p+.5)-.5);
 return (1.-smoothstep(width,width+d,x))*width/(width+.5*d);
}
void main(){
 float mode=stage.y;
 vec3 ray=world-eye;
 float d=length(ray);
 ray/=d;
 float fade=smoothstep(.85,4.,d)*(1.-smoothstep(38.,77.,d));
 if(mode<1.5) fade*=smoothstep(0.,.135,min(st.y,1.-st.y))*smoothstep(0.,.10,min(st.x,1.-st.x));
 if(fade<.003) discard;
 vec3 facet=normalize(cross(dFdx(world),dFdy(world)));
 vec3 n=mode>2.5?facet:normalize(normal);
 vec3 r=reflect(ray,n);
 float edge=pow(1.-sat(abs(dot(n,ray))),2.);
 float field=r.y+.48*sin(r.x*4.+r.z*2.+.29*T)+.24*sin(5.*r.z+seed*3.);
 float glint=exp(-sq(8.*(field-.41)))+.45*exp(-sq(24.*(field+.37)));
 float hue=.51+.26*field+.16*sin(.4*T+5.*r.x+2.*r.y);
 vec3 spectral=prism(hue);
 vec3 c;
 if(mode<.5){
    vec3 surface=mix(light,fire,smoothstep(-.2,.9,r.x+.2*field));
    vec3 metal=mix(surface,spectral,.67);
    float horizon=.5+.5*sin(6.*field+.6*sin(9.*r.x+.36*T));
    float caustic=contour(field*2.65+.65*r.x,.033);
    c=deep*.5+metal*(.14+.66*horizon*horizon+.42*edge);
    c+=mix(metal,vec3(1.,.94,.76),.37)*(.94*glint+.64*caustic);
 }else if(mode<1.5){
    float slope=world.x*.34+world.y*.14+sin(.4*world.z+.28*T);
    float v=.21*world.y+.29*slope+.033*world.z-.12*T;
    vec3 ink=prism(.64+.27*sin(.61*v+.2*T)+.075*floor(v));
    float hot=contour(v+sin(slope)*.34,.04);
    float terraces=contour((v+sin(slope)*.34)*7.,.055);
    c=mix(deep,ink,.12+.66*fract(v)*fract(v))*(.38+.51*abs(n.y)+.4*edge);
    c+=ink*(.19*terraces+.31*glint)+mix(light,fire,sq(sin(v)))*hot*1.4;
 }else if(mode<2.5){
    float a=TAU*st.x;
    float t=.51*T+seed*14.;
    float whorl=.38*field+.14*sin(4.*a+t)+.21*cos(14.*st.y+t);
    float heat=.5+.5*cos(24.*st.y+4.*whorl+t);
    vec3 flame=prism(.93+heat*.21+.10*whorl);
    vec3 base=mix(flame,spectral,smoothstep(.55,1.,edge));
    c=deep*.7+base*(.13+.66*heat+.32*edge);
    c+=flame*contour(st.y*13.+whorl*2.,.08);
    c+=mix(flame,vec3(1.,.9,.45),.61)*glint+.27*spectral*edge;
 }else{
    float rib=abs(2.*st.x-1.);
    float distanceToEdge=min(min(st.x,1.-st.x),min(st.y,1.-st.y));
    float line=1.-smoothstep(.0,.08,distanceToEdge);
    float shine=.55+.45*dot(n,normalize(vec3(.4,.83,.5)));
    vec3 dye=prism(seed+.37*st.y+.11*T+.25*rib);
    c=dye*(.25+.98*shine)+.27*spectral*glint;
    c+=mix(light,fire,st.x)*(line+.8*contour(st.y*7.+rib*1.6,.062));
    c+=exp(-rib*50.)*vec3(1.,.99,.53);
 }
 c+=.16*light*sound.x*glint+fire*edge*.18*sound.y+mix(spectral,light,.41)*pulse*.53;
 outColor=vec4(finishColor(mix(fog(ray),c,.3+.7*fade)),fade);
}`
export function createFoil(gl: GL, program: Program) {
  const m = program(gl, vertex, fragment)
  const stage = gl.getUniformLocation(m.p, 'stage')
  const meshes = [
    [152, 160, 2],
    [96, 120, 2],
    [36, 42, 36],
    [6, 4, 56],
  ].map(([x, y, count]) => {
    return { ...lattice(gl, x, y), x, y, count }
  })
  return (use: Use, mode: number, origin: number) => {
    const { vao, x, y, count, length } = meshes[mode]
    use(m)
    gl.uniform4f(stage, origin, mode, x, y)
    gl.bindVertexArray(vao)
    gl.drawElementsInstanced(gl.TRIANGLES, length, gl.UNSIGNED_SHORT, 0, count)
  }
}
