import type { Act } from './inside.ts'

export const orbit: Act = {
  chapters: [
    ['Les soies de Saturne', '110834', '5dbaff', 'ff8860'],
    ['La ronde des comètes', '170936', '61eaff', 'ff5b94'],
    ['Le noyau creux', '140832', '39eaff', 'ffb75c'],
    ['Les orgues de givre', '100733', '41fff5', 'ed56ff'],
    ['La mer intérieure', '041942', '36ffe2', 'ff59b6'],
  ],
  shots: [
    [0, 0, 0, 0, 0, 20, 62, 0],
    [-6, 8, 10, -8, 7, 37, 56, -5],
    [-4, 17, 21, -6, 10, 52, 60, 3],
    [6, 6, 30, 2, 4, 53, 65, 12],
    [17, -11, 40, 14, -5, 65, 74, -7],
    [30, -14, 57, 25, -5, 76, 80, -23],
    [46, 10, 73, 35, 10, 92, 75, 4],
    [55, 24, 91, 35, 18, 106, 74, 21],
    [62, 17, 108, 48, 23, 126, 78, 4],
    [60, 27, 128, 50, 34, 152, 64, -17],
    [48, 41, 147, 43, 37, 168, 54, -5],
    [42, 38, 158, 43, 37, 170, 69, 13],
    [43, 37, 168, 42, 36, 184, 83, 25],
    [37, 33, 181, 29, 34, 200, 74, 8],
    [23, 23, 200, 15, 30, 220, 65, -12],
    [10, 32, 219, 8, 23, 238, 76, 9],
    [12, 18, 235, 4, 10, 255, 69, 18],
    [3, 10, 251, 0, 11, 269, 62, 3],
    [-2, 6, 266, 1, 0, 282, 72, -10],
    [0, 0, 285, 0, 0, 305, 62, 0],
  ],
  layers: [
    { id: 0, u: 128, v: 72, count: 1, to: 62 },
    { id: 1, u: 8, v: 5, count: 760, to: 70 },
    { id: 2, u: 96, v: 30, count: 1, from: 38, to: 78 },
    { id: 3, u: 96, v: 112, count: 1, from: 51, to: 116 },
    { id: 4, u: 6, v: 5, count: 270, from: 51, to: 116 },
    { id: 5, u: 144, v: 112, count: 1, from: 76, to: 116, blend: 'glass' },
    { id: 6, u: 256, v: 1, count: 1, to: 67, blend: 'glass' },
    { id: 7, u: 1, v: 8, count: 760, to: 67, blend: 'light' },
    { id: 8, u: 1, v: 1, count: 1, to: 62, blend: 'light' },
    { id: 9, u: 1, v: 84, count: 64, to: 25, blend: 'light' },
  ],
  vertex: /*glsl*/ `
const vec3 planet=vec3(-12.,7.,-126.);
vec3 tilt(vec3 p){
  p.yz=rot(.32)*p.yz;
  p.xy=rot(.30)*p.xy;
  return p;
}
vec2 spine(float d){
  return vec2(43.-43.*smoothstep(164.,245.,d)+10.*exp(-sq((d-236.)/13.)),
              37.-19.*smoothstep(169.,254.,d));
}
vec3 shape(vec2 uv,float i){
  float v=uv.y,u=uv.x*2.-1.,a=TAU*uv.x;
  vec2 dir=vec2(cos(a),sin(a));
  float f=hash(vec2(i,7)),g=hash(vec2(9,i)),h=hash(vec2(i,23));
  if(PART==0){
    float b=PI*(v-.5);
    vec3 n=vec3(dir.x*cos(b),sin(b),dir.y*cos(b));
    aux=vec4(tilt(n),0.);
    tint.xyz=n;
    return planet+tilt(n*vec3(39.,36.,39.));
  }
  if(PART==8){
    vec3 axis=normalize(eye-planet);
    vec3 side=normalize(cross(vec3(0,1,0),axis));
    float l=length(eye-planet);
    float r=39./sqrt(max(.1,1.-sq(39./l)));
    return planet+(side*u+cross(axis,side)*(v*2.-1.))*r*1.35;
  }
  if(PART==6)return planet+tilt(vec3(dir.x,0,dir.y)*(51.+49.*v));
  if(PART==1||PART==7){
    float r=51.+49.*f;
    float theta=TAU*g+T*1.85/r;
    float size=.24+1.9*pow(h,4.);
    float z=(hash(vec2(i,8))-.5)*(3.+24.*h*h);
    vec3 p=planet+tilt(vec3(r*cos(theta),z,r*sin(theta)));
    float fade=smoothstep(size+2.,size+7.,length(p-eye))
             *smoothstep(8.,16.,distance(p,vec3(43,37,-171)));
    aux=vec4(f,h,fade,g);
    if(PART==7){
      vec3 tangent=tilt(vec3(-sin(theta),0,cos(theta)));
      vec3 side=normalize(cross(tangent,p-eye));
      return p+size*(side*u*(1.15-.95*v)-tangent*11.*v);
    }
    vec3 rock=vec3(dir*max(0.,sin(PI*v)),cos(PI*v));
    rock*=.72+.57*hash(floor(rock.xy*5.+rock.z*3.+.15)+f);
    tint.xyz=rock;
    rock.x*=1.24;
    rock.yz=rot(g*12.+T*.51)*rock.yz;
    rock.xy=rot(T*(.2+g*.38)+f*16.)*rock.xy;
    return p+size*fade*rock;
  }
  // The shell rolls inwards at the lip. The same contour opens out
  // on the other side into a chamber many times larger than the nucleus.
  if(PART==2||PART==3){
    float rim=3.25+.36*sin(5.*a)+.28*cos(9.*a)+.16*sin(17.*a);
    if(PART==2){
      float b=(1.-v)*2.12;
      float r=rim+5.8*sin(b)+.62*sin(a*3.+b*4.)*sin(b);
      float d=166.+6.2*(1.-cos(b));
      float relief=noise(dir*5.+v*7.)*1.8-1.+.42*(noise(dir*13.-v*17.)-.5);
      return vec3(43.,37.,-d)+vec3(dir*r,0.)+vec3(dir,1.)*relief*smoothstep(0.,.16,b);
    }
    float d=166.+v*147.;
    float q=smoothstep(167.,198.,d);
    float crag=noise(dir*5.+d*.045)+.45*noise(dir*16.+d*.16);
    float r=mix(rim,24.+crag*22.,q)+2.*sin(4.*a+d*.29)*q;
    return vec3(spine(d)+dir*r*(1.-smoothstep(.88,1.,v)),-d);
  }
  if(PART==4){
    float d=189.+115.*g;
    float side=f>.5?1.:-1.;
    float x=side*(15.+abs(f-.5)*40.);
    float up=mod(i,2.)*2.-1.;
    float height=12.+29.*h;
    float radius=(1.6+4.*f)*(1.-.26*v)*min(1.,(1.-v)*5.);
    dir=rot(13.*h)*dir;
    vec3 p=vec3(dir.x*radius,-up*(v*height-32.),dir.y*radius);
    p.x-=side*v*height*.18;
    p.xy=rot(.245*sin(d*.08+f*2.))*p.xy;
    p.z+=v*7.*cos(i);
    return vec3(spine(d-p.z)+vec2(x,0.),-d)+p;
  }
  if(PART==5){
    float d=186.+v*133.,x=62.*u+16.;
    float y=.29*sin(.57*x+.31*d+.8*T)+.47*sin(.28*d-.19*x-.53*T);
    return vec3(x,7.+y,-d);
  }
  // Unspool the incoming threads in two wide arcs across the ring plane.
  float side=sign(f-.5);
  float q=f*5.+.14*T;
  vec3 p=vec3(side*(4.+12.*g+7.*v)+7.*sin(v*5.+q),
      4.+9.*cos(v*5.+q)-20.*v+3.*h,-mix(-38.,66.,v));
  p.xy+=side*vec2(7.,6.)*sin(v*PI);
  p.y+=u*(.10+.42*h*h)+.7*beat(v);
  return p;
}
`,
  fragment: /*glsl*/ `
float stripe(float s,float width){
  float w=fwidth(s);
  return (1.-smoothstep(width,width+w+.001,abs(fract(s)-.5)))*(1.-smoothstep(.2,.8,w));
}
vec4 shade(){
  vec3 V=eye-pos;
  float dist=length(V);
  V/=dist;
  float v=st.y,x=st.x,pulse=beat(v);
  vec3 c;
  if(PART==9){
    c=prism(iid*.026+v*.48+.02*T);
    return vec4(c,(1.-sq(x*2.-1.))*(.47+.4*pulse)*sin(v*PI)*smoothstep(2.,7.,dist));
  }
  if(PART==8){
    float d=abs(length(st*2.-1.)*1.35-.98);
    return vec4(vec3(.56,.19,1.),.24*exp(-7.*d)+.35*exp(-30.*d));
  }
  if(PART==0){
    vec3 n=normalize(aux.xyz),p=normalize(tint.xyz);
    float edge=1.-sat(dot(V,n));
    vec2 q=vec2(p.x*3.+p.z*1.4+T*.056,p.y*16.);
    float swirl=noise(q)+.34*noise(q*3.1)+.14*noise(q*7.);
    float y=p.y+.032*swirl;
    float belt=.5+.5*cos(22.*y+.75*sin(51.*y));
    float grain=noise(vec2(q.x*4.,201.*y))+.38*noise(vec2(q.x*9.,480.*y));
    vec3 magenta=vec3(.93,.09,.38);
    c=mix(vec3(.24,.07,.63),magenta,belt);
    c=mix(c,vec3(1.,.58,.2),smoothstep(.31,.77,grain)*(.37+.62*belt));
    c=mix(c,vec3(.04,.77,1.),smoothstep(.6,.9,.5+.5*cos(14.*y+3.))*grain*.85);
    c*=.64+.39*grain+.23*sin(y*190.);
    c+=vec3(1.,.7,.32)*(.35*stripe(y*18.,.04)+.21*stripe(y*52.,.035));
    float day=smoothstep(-.4,.74,dot(n,normalize(vec3(-.72,.6,.43))));
    c*=.19+.97*day;
    c+=vec3(.12,.28,1.)*sq(edge)+vec3(.75,1.,1.)*pow(edge,7.);
    c+=pulse*.18*vec3(1.,.37,.11);
    return vec4(c,1.);
  }
  if(PART==6){
    float gap=smoothstep(.03,.046,abs(v-.62))*smoothstep(.013,.018,abs(v-.79));
    gap*=smoothstep(10.,23.,distance(pos,vec3(43,37,-171)));
    float bands=noise(vec2(v*96.,0.))+.4*noise(vec2(v*321.,4.));
    float sparks=noise(vec2(v*70.,x*330.-T));
    c=mix(vec3(.19,.62,1.),vec3(1.,.34,.63),.5+.5*sin(v*13.));
    c=mix(c,vec3(1.,.84,.5),.69*bands);
    c*=.64+.57*sparks+.22*pulse+.65*stripe(v*14.,.019);
    return vec4(c,gap*(.18+.59*bands)*smoothstep(3.,21.,dist));
  }
  if(PART==7){
    c=mix(vec3(.24,.54,1.),vec3(1.,.18,.43),aux.x);
    return vec4(c,aux.z*sq(1.-v)*exp(-7.*sq(2.*x-1.))*(.73+.37*pulse));
  }
  vec3 n=normalize(cross(dFdx(pos),dFdy(pos)));
  float edge=sq(1.-sat(dot(V,n)));
  if(PART==1){
    if(pos.z< -166.&&eye.z> -166.){
      vec3 gate=mix(eye,pos,(eye.z+166.)/(eye.z-pos.z));
      if(length(gate.xy-vec2(43,37))<4.2)discard;
    }
    vec3 coat=prism(.52+.55*aux.x);
    float lit=sat(dot(n,normalize(vec3(-.7,.53,.42))));
    vec2 stratum=tint.xy*5.+tint.z*3.+floor(iid+.5);
    float ore=noise(stratum)+.21*noise(stratum*3.);
    c=vec3(.049,.021,.15)+coat*(.1+.5*lit+.8*edge);
    c+=vec3(1.,.61,.29)*(.64*lit*lit+.37*edge+.55*smoothstep(.91,1.08,ore));
    c+=vec3(.36,.79,1.)*.4*stripe(ore*1.65+tint.z*1.3,.019);
    return vec4(c+.22*pulse*coat,aux.z);
  }
  // Outside the comet the ice landscape can only be seen through the aperture.
  if(PART>=3&&eye.z> -166.){
    vec3 gate=mix(eye,pos,(eye.z+166.)/(eye.z-pos.z));
    if(length(gate.xy-vec2(43,37))>5.)discard;
  }
  vec3 R=reflect(-V,n);
  if(PART==5){
    vec2 q=pos.xz*vec2(.52,1.4);
    float a=noise(q+T*.31)+.53*noise(q*2.7-T*.4);
    float glow=pow(sat(1.-abs(V.y)),3.);
    vec3 mirror=mix(vec3(.02,.33,.74),vec3(.92,.08,.71),.5+.5*sin(pos.x*.51+R.x*5.+3.*a));
    c=mix(vec3(.008,.1,.33),mirror,.18+glow*.78);
    c+=vec3(.13,1.,.89)*(.31*a+.44*stripe(a*1.7,.019)+.13*pulse);
    c+=vec3(1.,.54,.15)*pow(sat(.48*a+.48*R.y),8.)*.89;
    return vec4(c,smoothstep(.24,2.4,dist)*(.63+.3*glow));
  }
  float f=hash(vec2(floor(iid+.5),9));
  vec2 p=pos.xy*.44+pos.z*vec2(.31,-.27);
  float grain=noise(p)+.41*noise(3.*p+T*.05);
  float bands=grain*.34+.21*pos.y+.13*pos.z+.19*sin(p.x*1.3+T*.34);
  float line=stripe(bands,.026);
  float glint=pow(.5+.5*sin(R.x*8.+R.z*4.+grain),9.);
  float sheen=pow(.5+.5*R.y,5.);
  vec3 violet=vec3(.48,.055,.97),aqua=vec3(.12,.97,1.);
  vec3 ore=mix(violet,aqua,.5+.5*sin(p.x*.62+f*10.+R.y*3.));
  c=vec3(.025,.013,.124)+ore*(.06+.23*grain+.21*glint+.24*edge+.21*sheen);
  c+=mix(aqua,vec3(1.,.25,.78),grain)*(.32*line+.13*pulse);
  if(PART==2){
    c*=.67;
    c+=aqua*(.42*edge+.92*pow(v,7.)+.39*line)+vec3(1.,.42,.09)*sheen;
  }else if(PART==4){
    float bevel=stripe(6.*x+.5,.017);
    c+=ore*(.58*bevel+.67*pow(v,5.)+.26*glint);
    c+=vec3(1.,.56,.23)*pow(v,11.)*(.75+.56*pulse);
  }else{
    c*=.63;
    c+=aqua*.46*exp(-sq(v*23.));
  }
  vec3 mist=mix(vec3(.16,.26,.68),vec3(.02,.78,.85),exp(-abs(pos.y-7.)*.12));
  c=mix(c,mist,smoothstep(20.,96.,dist)*smoothstep(55.,73.,J));
  return vec4(c,1.);
}
`,
}
