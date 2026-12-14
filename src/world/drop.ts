import type { Act } from './inside.ts'

// One drop falls more slowly than its neighbours. The stars reflected in its
// surface become a navigable stellar disc, then the fibres of an immense iris.
export const drop: Act = {
  chapters: [
    ['La pluie suspendue', '04082c', '24fafa', 'fc478e'],
    ['Un ciel dans une goutte', '0e093c', '9662ff', 'ffbf4c'],
    ['Les bras de la spirale', '080533', '49cfff', 'ff3c88'],
    ['L’œil de la nuit', '1c0329', '31fcd2', 'ff9214'],
    ['Les oiseaux de fil', '080429', '32ecff', 'ff2d91'],
  ],
  shots: [
    [0, 0, 0, 0, 0, 20, 62, 0],
    [5, -3, 14, 0, 0, 42, 66, 8],
    [1, 3, 28, -3, 1, 55, 59, -9],
    [-6, 3, 43, -3, 1, 55, 51, -11],
    [-3, 1, 52, -2, 1, 68, 61, 3],
    [0, -1, 62, 4, -4, 98, 77, 12],
    [10, -7, 79, 2, -2, 111, 73, 3],
    [13, -4, 97, 0, 2, 122, 59, -18],
    [7, 11, 109, -3, 0, 123, 62, -28],
    [-8, 16, 121, -5, 0, 142, 67, -13],
    [-15, 8, 139, 0, 0, 174, 64, 5],
    [-5, -4, 153, 0, 0, 192, 64, 2],
    [2, 0, 164, 0, 0, 192, 63, -7],
    [6, 4, 176, 0, 0, 193, 70, -12],
    [0, 0, 191, 0, 0, 211, 76, 3],
    [-3, 2, 211, 3, 1, 234, 65, 13],
    [2, -4, 228, -4, 0, 251, 54, -8],
    [6, 3, 246, 0, 1, 268, 67, -17],
    [-3, 4, 263, 0, 0, 283, 66, 2],
    [-6, -1, 283, 0, 0, 303, 57, 9],
  ],
  layers: [
    { id: 0, u: 20, v: 14, count: 310, from: -15, to: 34 },
    { id: 1, u: 84, v: 48, count: 1, blend: 'glass', from: -12, to: 34 },
    { id: 2, u: 1, v: 1, count: 18500, blend: 'light', from: 9, to: 80 },
    { id: 3, u: 128, v: 1, count: 126, blend: 'light', from: 9, to: 79 },
    { id: 4, u: 270, v: 32, count: 1, from: 46, to: 94 },
    { id: 5, u: 56, v: 1, count: 640, blend: 'light', from: 48, to: 94 },
    { id: 6, u: 112, v: 10, count: 2, from: 50, to: 94 },
    { id: 7, u: 9, v: 18, count: 108, from: 76, to: 135 },
    { id: 8, u: 82, v: 1, count: 432, blend: 'light', from: 78, to: 136 },
    { id: 10, u: 132, v: 1, count: 108, blend: 'light', from: 77, to: 119 },
    { id: 9, u: 1, v: 1, count: 360, blend: 'light', from: -17, to: 32 },
  ],
  vertex: /*glsl*/ `
vec2 unit(float a){return vec2(cos(a),sin(a));}
float rnd(float i,float k){return hash(vec2(i+3.,k+1.));}
vec3 billboard(vec3 p, vec2 uv, float size){
  vec3 d=normalize(eye-p);
  vec3 side=normalize(cross(d,vec3(0.,1.,0.)));
  vec2 q=2.*uv-1.;
  return p+(q.x*side+q.y*cross(d,side))*size;
}
vec3 spiral(float r, float theta, float h) {
  vec2 q=r*unit(theta+6.5*exp(-.066*r)+T*.064);
  vec3 p=vec3(q.x,h,q.y);
  p.yz=rot(.36)*p.yz;
  p.xy=rot(-.34+.1*sin(.1*T))*p.xy;
  return p+vec3(0.,0.,-121.);
}
vec3 flight(float n,float lag){
  float k=rnd(n,3.);
  float a=n*2.4+T*.29-lag*.42;
  float z=214.+rnd(n,1.)*92.+lag*8.+4.*sin(T*.27+n-lag);
  vec2 q=unit(a)*vec2(12.,8.)*(.44+k);
  q.y+=3.*sin(n+.26*T-lag);
  if(n<3.){
    q=vec2(3.*cos(a),1.6*sin(a*1.5));
    z=232.+n*26.+lag*8.;
  }
  return vec3(q,-z);
}
vec3 shape(vec2 uv,float i){
  float u=uv.x,v=uv.y,b=beat(v);
  float k=rnd(i,5.), f=rnd(i,4.), g=rnd(i,6.);
  if(PART<2 || PART==9){
    vec3 origin=vec3((f-.5)*57.,22.-mod(g*44.+T*(1.9+3.*k),44.),-7.-rnd(i,1.)*60.);
    float d=.18+1.35*pow(k,5.)+.14*b;
    float cut=smoothstep(3.,7.,length(origin.xy-vec2(-3,1)))*smoothstep(1.,4.,length(origin-eye));
    if(PART==9) {
      tint=vec4(prism(k+T*.017),cut*.32);
      origin.y+=u*9.;
      origin.x+=(v-.5)*.043;
      return origin;
    }
    if(PART==1){
      origin=vec3(-3.,1.,-55.);
      d=3.45+.12*sin(T*1.2)+.18*b;
      cut=1.;
    }
    float a=TAU*u,t=PI*(v-.5);
    vec3 norm=vec3(unit(a)*cos(t),sin(t)).xzy;
    aux=vec4(norm,k);
    tint.a=cut;
    vec3 p=norm*d;
    p.y*=1.24+.24*norm.y+.065*sin(T*2.+k*21.);
    p.xz*=1.-.26*norm.y;
    return origin+p;
  }
  if(PART==2 || PART==3){
    float a=mod(i,5.)*TAU/5.+.52*(g-.5);
    float r=2.+pow(k,1.3)*53.;
    float z=(f-.5)*(3.+.16*r)+beat(k)*3.;
    if(PART==3){
      r=3.+u*50.;
      z=(f-.5)*6.+sin(13.*u+3.*T*.32+g)*1.1 + (v-.5)*(.055+.08*k)+beat(u);
      tint=vec4(prism(.49+.66*u+.08*f+.027*T),.53*sin(PI*u));
      return spiral(r,a,z);
    }
    vec3 p=spiral(r,a,z);
    tint=vec4(mix(prism(.48+.008*r+g*.3),vec3(1.,.51,.06),exp(-r*.075)),.72);
    return billboard(p,uv,.12+.5*pow(g,4.)+r*.007);
  }
  if(PART<=6){
    float a=TAU*u;
    float inner=5.1+.44*cos(T*.83)+.45*beat(0.);
    float outer=14.5;
    float r=mix(inner,outer,v);
    if(PART==5){
      a=TAU*(i+.33)/stage.w+.024*sin(u*8.+k*8.+T*.72);
      r=mix(inner-.2,outer*(1.+.38*f),u);
      a+=(v-.5)*.006;
      tint=vec4(prism(.29+.29*k+.08*sin(a*5.+T*.3)+.45*u),sin(u*PI)*.92);
    }
    if(PART==6){
      float signY=i<.5?-1.:1.;
      float x=(u-.5)*59.;
      float s=sin(PI*u);
      float spread=smoothstep(55.,67.,J);
      float arch=mix(.05,1.,spread)*mix(13.,17.,i);
      float y=signY*(arch*pow(max(s,0.),1.24)+v*(3.+8.*s));
      return vec3(x,y,-188.-.008*x*x-1.6*v);
    }
    return vec3(r*unit(a),-191.-.026*sq(r-6.)+(PART==5?.33+.23*sin(5.*a+T):0.));
  }
  // Threads unwind from the iris into the updraft that carries the birds.
  if(PART==10){
    float strand=mod(i,18.)/18.;
    float band=floor(i/18.);
    float a=TAU*band/6.+.5*strand+u*5.+sin(8.*u+T*.28+band)*u+T*.16;
    float r=5.1+smoothstep(0.,.42,u)*(6.+4.*sin(12.*u+band+T*.31)+strand*4.);
    r+=.46*beat(u)+(v-.5)*(.085+.08*k);
    vec2 p=r*unit(a);
    p.y+=u*6.*sin(T*.27+3.*u);
    tint=vec4(prism(.12*band+.16*strand+u*.44+.024*T),(.42+.35*beat(u))*(1.-smoothstep(.5,1.,u)));
    return vec3(p,-191.-u*103.);
  }
  float n=PART==8?floor(i/4.):i;
  float scale=n<3.?4.4:1.75+.7*sin(n);
  if(PART==8){
    float side=mod(i,2.)<.5?-1.:1.;
    vec3 p=flight(n,u*2.);
    p.x+=side*(scale+u*.36+(v-.5)*.086);
    p.y+=scale*.69*sin(2.42*T+n-u*8.+.5)+.2*mod(floor(i*.5),2.);
    tint=vec4(prism(.01*n+.82*u+T*.039),.96*(1.-u));
    return p;
  }
  float wing=2.*v-1.;
  float width=(1.-pow(abs(wing),1.4))*(.44+.36*exp(-abs(wing)*15.));
  vec3 p=vec3(wing,.69*abs(wing)*sin(2.42*T+n+.5*abs(wing))+.12*sin(PI*u),.3*abs(wing)+(u-.5)*width);
  p.y+=b*.13;
  tint=vec4(prism(.01*n+.39*abs(wing)+T*.039),1.);
  return flight(n,0.)+p*scale;
}`,
  fragment: /*glsl*/ `
vec4 shade(){
  vec3 rd=normalize(pos-eye);
  float d=distance(pos,eye);
  if(PART==9)return tint*vec4(1.,1.,1.,pow(1.-st.x,3.));
  if(PART<=1){
    vec3 n=normalize(aux.xyz);
    float f=1.-abs(dot(rd,n));
    vec3 r=reflect(rd,n);
    float h=.6+.19*r.x+.36*r.y+.31*r.z+aux.w*.6+.046*T+.035*sin(8.*r.x+T);
    vec3 c=prism(h)*(.2+f*.7);
    float caustic=.5+.5*cos(r.y*20.+4.*sin(4.*r.x+T*.39)+r.z*5.);
    c+=pow(caustic,6.)*(.1+.5*f)*prism(h-.23);
    c+=vec3(.78,1.,1.)*(pow(max(dot(r,normalize(vec3(-.2,.7,.5))),0.),39.)+pow(f,7.));
    float a=PART==1?.04+.94*pow(f,1.5):.88;
    if(PART==1)a*=1.-smoothstep(21.,24.,J);
    return vec4(c,a*tint.a);
  }
  if(PART==2 || PART==3){
    // Confine the reflected sky to the drop until the lens fills the frame.
    vec3 axis=vec3(-3.,1.,-55.)-eye;
    vec3 delta=axis-rd*dot(axis,rd);
    delta.y*=.84;
    float aperture=mix(1.-smoothstep(2.94,3.54,length(delta)),1.,smoothstep(21.5,24.5,J));
    if(PART==3) return vec4(tint.rgb,tint.a*aperture);
    vec2 s=st*2.-1.;
    float r=dot(s,s);
    return vec4(tint.rgb+.62*exp(-52.*r),(.26*exp(-5.*r)+exp(-28.*r))*tint.a*aperture*smoothstep(.35,2.4,d));
  }
  if(PART==4){
    float a=atan(pos.y,pos.x),v=st.y;
    float l=noise(vec2(32.*a+.9*sin(v*6.+a*5.+.45*T),v*5.));
    float w=sin(a*215.+l*7.+v*8.);
    float ring=exp(-46.*v)+.26*exp(-150.*sq(v-.14*l));
    vec3 c=prism(.43+.12*sin(a*5.+T*.34)+.18*l-.28*v)*(.16+.48*l+.13*w);
    c+=vec3(1.,.39,.035)*(ring+.6*l*exp(-5.*v));
    c+=.84*pow(sat(dot(normalize(vec3(pos.xy,9.)),normalize(vec3(-.34,.4,1.)))),62.);
    return vec4(c,1.-smoothstep(.72,1.,v));
  }
  if(PART==6){
    float b=pow(.5+.5*cos(st.y*56.+4.*sin(PI*st.x)),5.);
    vec3 c=prism(.64+.46*st.x+st.y*.12+T*.02);
    return vec4(c*(.23+.72*b)+.52*exp(-st.y*24.),pow(1.-st.y,1.55));
  }
  if(PART==7){
    float vein=pow(.5+.5*cos((st.y-.5)*128.+st.x*5.),7.);
    return vec4(mix(tint.rgb,prism(.03*T+st.x*.45),.35)*(.44+.58*vein)+.65*exp(-37.*st.x),1.);
  }
  return tint;
}`,
}
