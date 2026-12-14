import type { Act } from './inside.ts'

export const sky: Act = {
  chapters: [
    ['Les raies du ciel', '251058', '14ecff', 'ff9132'],
    ['Les îles à la dérive', '180957', '20eefe', 'ff426b'],
    ['Le cosmos sous le vitrail', '0c0431', '4990ff', 'ffad38'],
    ['La rose brisée', '260239', '46ffd2', 'ff347c'],
    ['La pluie à rebours', '0b1451', '27fff3', 'ff954c'],
  ],
  shots: [
    [0, 0, 0, 0, 0, 20, 62, 0],
    [5, -3, 13, -2, 2, 34, 57, -12],
    [1, 6, 26, -6, 0, 41, 71, 16],
    [-7, 6, 44, 5, 0, 63, 65, 21],
    [1, -2, 60, 4, -3, 79, 73, -13],
    [9, -7, 76, -6, 0, 103, 63, -21],
    [0, 3, 91, -10, 2, 119, 57, 9],
    [-7, 6, 105, 1, 0, 120, 65, 18],
    [0, 0, 120, 0, 0, 145, 78, 3],
    [6, -4, 133, -4, 1, 159, 70, -17],
    [-2, 3, 147, -5, 0, 170, 59, -12],
    [-6, 5, 159, 0, 0, 180, 63, 16],
    [0, 0, 179, 0, 0, 199, 76, 34],
    [1, 0, 192, 0, 0, 212, 59, 3],
    [-1, 1, 205, 0, 0, 225, 75, -32],
    [0, -1, 222, 0, 1, 246, 64, 5],
    [1, 6, 240, 1, -2, 263, 71, 22],
    [-4, 3, 251, 3, -7, 271, 58, -7],
    [3, -6, 267, 0, -1, 285, 73, -19],
    [0, 0, 285, 0, 0, 305, 62, 0],
  ],
  layers: [
    { id: 0, u: 11, v: 10, count: 77, to: 51 },
    { id: 1, u: 96, v: 30, count: 10, to: 53 },
    { id: 2, u: 40, v: 22, count: 10, to: 53 },
    { id: 3, u: 6, v: 90, count: 50, to: 53, blend: 'light' },
    { id: 4, u: 24, v: 20, count: 95, from: 37, to: 75 },
    { id: 5, u: 12, v: 8, count: 1, from: 44, to: 74 },
    { id: 6, u: 6, v: 4, count: 264, from: 60, to: 99 },
    { id: 7, u: 18, v: 18, count: 260, from: 86, to: 127 },
    { id: 8, u: 8, v: 8, count: 260, from: 86, to: 127, blend: 'light' },
    { id: 9, u: 150, v: 3, count: 38, from: 37, to: 77, blend: 'light' },
  ],
  vertex: /*glsl*/ `
vec2 unit(float a){return vec2(cos(a),sin(a));}
vec3 orb(vec2 uv){return vec3(unit(uv.x*TAU)*sin(uv.y*PI),cos(uv.y*PI)).xzy;}
vec3 shape(vec2 uv,float i){
 float u=uv.x,v=uv.y,a=TAU*u,s=u*2.-1.,r=abs(s);
 float h=hash(vec2(i,17)),g=hash(vec2(i,36)),f=hash(vec2(i,41));
 tint=vec4(h,g,f,1);
 if(PART==0){
   // Basalt islands with a crown of broken spires.
   float z=10.+i*1.65;
   float x=(mod(i,2.)*2.-1.)*(22.+g*35.);
   float y=cos(17.2*i)*24.-7.+1.8*sin(T*.46+i);
   float w=2.+9.*f;
   float b=hash(vec2(i,mod(round(u*11.),11.)));
   float k=min(1.,v*1.43)*min(1.,(1.-v)*4.);
   vec2 rim=unit(a)*w*k*(.75+.48*b);
   return vec3(x+rim.x,y+w*(v<.8?(v-.75)*(1.7+b):(.13+(.93-v)*b*6.)),rim.y-z);
 }
 if(PART<=3){
   // Torso, membrane and five wake streamers share one transform per ray.
   float j=PART==3?floor(i/5.):i;
   float t=T*.93+4.*j;
   vec3 c=vec3((mod(j,2.)*2.-1.)*(26.+10.*cos(j)),15.*sin(j*3.4),-12.*j);
   float scale=7.+3.*sin(j),bank=cos(j)+sin(.41*t)*.28;
   float pitch=.78+.32*sin(t*.4);
   if(j==0.){
     c=vec3(-24.*smoothstep(4.,15.,J),2.+sin(t),-35.);
     scale=15.; bank=-.26+.2*cos(t*.62);
   }
   if(j==1.){
     c=vec3(6.+24.*smoothstep(16.,27.,J),-2.+cos(t),-69.);
     scale=17.; bank=.44+.24*sin(t*.35);
   }
   if(j==2.){
     float approach=1.-smoothstep(27.,41.,J);
     c=vec3(-17.+8.*approach,0.,-120.);scale=36.;bank=.23*approach;pitch=1.48;
   }
   float b=beat(r);
   vec3 p;
   if(PART==1){
     float chord=mix(-.43*(1.-r*r)+.26*pow(r,4.),.64-.48*sin(PI*r*.83)+.025*sin(PI*12.*r),v);
     float flex=r*(.29*sin(t-4.*r-2.*v)+.05*b)+.018*cos(38.*r+v*5.+t);
     p=vec3(s,flex,chord);
     aux.xy=p.xz;
   } else if(PART==2){
     p=orb(uv)*vec3(.114,.129,.57);
     aux.xyz=orb(uv);
   } else {
     float l=mod(i,5.)-2.;
     float d=2.7*v;
     float x=.045*l+.083*s*(1.-.94*v);
     p=vec3(x+.22*v*(l+sin(t*.72-6.*v)),.33*v*cos(7.*v-t*.6+.56*l),.43+d);
     pitch*=1.-smoothstep(.0,.68,v);
   }
   p.yz=rot(pitch)*p.yz;
   p.xy=rot(bank)*p.xy;
   tint.x=j;
   return c+scale*p;
 }
 if(PART==4 || PART==9){
   // A miniature orrery beyond the right ocellus.
   float j=PART==9?floor(i*.5):i;
   float d=16.+mod(j*13.7,35.);
   float w=j==0.?5.:.38+2.7*hash(vec2(5,j));
   float z=133.+mod(j*14.75,46.);
   float ang=2.4*j+.055*T;
   vec3 c=vec3(unit(ang)*d,-z);
   if(j==0.)c=vec3(-11.,1.,-152.);
   vec3 p=orb(uv);
   aux.xyz=p;
   if(PART==9) p=vec3(unit(a)*(1.4+.42*mod(i,2.)+.33*v),0).xzy;
   p.yz=rot(.28+.25*cos(j))*p.yz;p.xy=rot(-.62+j)*p.xy;
   return c+w*p;
 }
 if(PART==5 || PART==6){
   float k=floor(i/12.), l=mod(i,12.);
   float t=.41*T+k;
   float body=min(1.,min(v,1.-v)*3.);
   vec3 p=vec3(body*unit(a),2.*v-1.);
   if(PART==5){
     p.xy=rot(T*.079)*p.xy;
     return vec3(0,0,-182)+p*vec3(12.,12.,6.);
   }
   float bloom=sin(.76*k+.3*T);
   float spread=1.-smoothstep(5.,20.,abs(183.+k*3.+eye.z));
   p*=vec3(2.6+1.6*bloom,1.35,7.+4.*cos(k));
   p.xz=rot(.72+.7*cos(.67*k+.27*T))*p.xz;
   p.xy=rot(.71*sin(t))*p.xy;
   p.x+=10.+5.*bloom+spread*12.+.65*beat(v);
   p.xy=rot(TAU*l/12.+.4*sin(t*.36)+.17*k)*p.xy;
   tint.x=k;
   return p-vec3(0,0,183.+k*3.);
 }
 // Rain stretches into illuminated threads at the crests.
 float z=238.+94.*f;
 float x=(h-.5)*58.;
 float y=mod(61.*g-(1.4+4.*h)*T,60.)-30.;
 float w=.17+1.28*pow(hash(vec2(i,61)),4.);
 if(i<14.){
   z=247.+5.*i;
   x=(mod(i,2.)*2.-1.)*(4.+4.*h);
   y=mod(40.+i*8.7-2.7*T,42.)-21.;
   w=1.9;
 }
 vec3 p=orb(uv);
 aux.xyz=p;
 tint.w=y;
 p.xz*=.98-.5*p.y;
 p.y*=1.46;
 if(PART==8)p=vec3(.35*s*(1.-v),.64+v*15.,0);
 vec3 c=vec3(x,y,-z);
 float side=sign(x);
 c.x+=side*max(0.,2.+w-side*(x-eye.x))*(1.-smoothstep(3.,11.,z+eye.z));
 return c+p*w*(1.+.06*beat(v));
}`,
  fragment: /*glsl*/ `
float stripe(float x,float width){
 float px=max(.0001,fwidth(x));
 float d=abs(fract(x+.5)-.5);
 return mix(1.-smoothstep(width-.5*px,width+.5*px,d),2.*width,smoothstep(.25,.9,px));
}
float ring(float x,float w){return 1.-smoothstep(w,w+fwidth(x)+.0001,abs(x));}
const vec3 gold=vec3(1.,.58,.12);
vec4 shade(){
 vec3 V=eye-pos;
 float dist=length(V);
 V/=dist;
 vec3 N=normalize(cross(dFdx(pos),dFdy(pos)));
 vec3 R=reflect(-V,N);
 float rim=sq(1.-sat(abs(dot(V,N))));
 float sun=pow(sat(dot(normalize(vec3(.6,.65,.25)),R)),12.);
 float u=st.x,v=st.y,x=abs(2.*u-1.),h=tint.x,g=tint.y;
 float pulse=beat(v);
 float fade=1.-smoothstep(55.,126.,dist);
 if(PART==7 || PART==8)fade*=1.-smoothstep(17.,iid<13.5?21.:30.,abs(tint.w));
 vec3 c;
 if(PART==0){
   float w=14.*v+.17*sin(u*TAU*7.);
   c=vec3(.07,.025,.18)*(.42+.68*N.y+.44*N.x)+light*.21*rim;
   c+=prism(.52+.28*h)*(.42*stripe(4.*w,.087)+.64)*smoothstep(.62,.85,v);
   c+=fire*(.47+.78*pulse)*stripe(w,.036);
   c+=gold*ring(v-.69,.005);
   c=mix(c,vec3(.26,.17,.57),smoothstep(12.,83.,dist)*.86);
 } else if(PART==1){
   float r=abs(aux.x);
   vec2 q=vec2(r-.4722,aux.y);
   float d=length(q);
   float a=atan(q.y,q.x);
   float bow=r*11.+.57*sin(3.*v+4.*r);
   float lattice=6.*v+.51*sin(PI*r*3.);
   float lead=min(abs(fract(bow)-.5),abs(fract(lattice)-.5));
   float seed=hash(floor(vec2(bow,lattice)+.5));
   float hue=h*.167+.49*r+.16*v+.09*seed;
   vec3 glass=prism(hue);
   float edge=min(v,1.-v);
   c=glass*(.39+.61*seed+.24*sin(19.*v+16.*r+T)+.34*beat(r));
   c+=.25*prism(hue+.17)*stripe(6.*lattice,.14);
   c*=.14+.86*smoothstep(.03,.095,lead);
   c+=gold*(.84*ring(lead,.012)+ring(edge,.012));
   c+=.18*glass*rim+sun*.47;
   // Brass iris with rotating escapement. Its pupil opens onto the planets.
   float dial=a*24./PI+.78*T;
   float inner=.213-.021*cos(8.*a);
   vec3 iris=vec3(.023,.018,.089)+gold*(ring(d-inner,.003)+stripe(dial,.137)*smoothstep(.157,.207,d));
   iris+=gold*(ring(d-.162,.003)+ring(d-.141,.004)+ring(d-.116,.002));
   iris+=prism(hue+.49)*(.42+.45*stripe(dial*.5,.34))*ring(d-.096,.017);
   iris+=vec3(.6,1.,1.)*ring(d-.064,.004);
   iris+=prism(.51+.17*h)*exp(-sq(34.*d))*(1.3+pulse);
   c=mix(c,iris,1.-smoothstep(inner,inner+.008,d));
   if(abs(h-2.)<.1 && aux.x>0.){
     float hole=.233*smoothstep(38.,48.,J);
     c+=gold*ring(d-hole,.003);
     if(d<hole)discard;
   }
 } else if(PART==2){
   float rib=v*17.+sin(u*TAU*5.)*.4;
   c=vec3(.06,.018,.1)+gold*(.28*rim+.15*stripe(6.*rib,.1)+stripe(rib,.06)+sun);
   c+=prism(.5+.13*h)*stripe(u*6.,.08)*(1.+pulse);
 } else if(PART==3){
   float wind=.5+.5*cos(30.*v-T*3.+iid);
   c=prism(.07*iid+.18*v+.09*u)+.09;
   return vec4(c,fade*smoothstep(.35,2.1,dist)*(1.-v)*(.19+.57*stripe(6.*u,.1)+.46*wind*wind+.42*pulse));
 } else if(PART==4){
   float band=aux.y*11.+noise(aux.xy*4.+.16*T)+.46*noise(aux.zy*8.);
   c=prism(.48+h*.55+.08*sin(band))*(.34+.31*sin(3.*band)+.34*stripe(band*4.,.23));
   c*=sat(.45+dot(N,normalize(vec3(.6,.47,.35))));
   c+=prism(.03+.4*h)*rim+.36*light*pow(rim,3.);
 } else if(PART==9){
   c=mix(gold,prism(.62+.37*g),v);
   return vec4(c,fade*smoothstep(.35,2.1,dist)*(.2+.4*stripe(v*14.,.24)+.4*stripe(v*3.,.07)));
 } else if(PART==5 || PART==6){
   float a=atan(R.y,R.x);
   float w=.41*R.x+1.42*R.y+.025*T+.087*h;
   float bands=w+v*.49+.17*sin(5.*a+v*6.+.55*T);
   float f=abs(fract(4.*bands)-.5);
   vec3 dye=prism(w+.34*v);
   c=dye*(.11+.28*rim+1.22*f*f+.34*stripe(bands*12.,.1));
   c+=prism(w+.34*v+.24)*(.46*stripe(bands*4.,.14)+.45*rim+.4*pulse);
   c+=vec3(.47,.86,1.)*(sun+.8*stripe(u*stage.y,.018)+.7*stripe(v*stage.z,.014));
   if(PART==5){
     float d=length(pos.xy);
     float hole=13.*smoothstep(63.,73.,J);
     c+=gold*ring(d-hole,.09);
     if(d<hole)discard;
   }
 } else if(PART==7){
   vec3 n=normalize(aux.xyz);
   R=reflect(-V,n);
   rim=sq(1.-sat(abs(dot(V,n))));
   float caustic=.5+.5*cos(8.*R.y+3.*R.x+sin(R.z*7.+T));
   c=prism(.42+.24*g+.12*R.y)*(.18+.21*caustic+rim);
   c+=prism(.94+.22*g)*pow(caustic,6.)*(.86+.47*pulse);
   c+=mix(gold,light,g)*pow(sat(-n.y),5.)*.9;
   c+=vec3(.68,1.,1.)*(.54*pow(rim,3.)+pow(sat(dot(R,normalize(vec3(.6,.5,.3)))),19.));
 } else {
   return vec4(mix(light,fire,g),.66*fade*sq(1.-v)*exp(-5.*x*x));
 }
 return vec4(mix(c,fog(-V),.38*(1.-fade)),fade);
}`,
}
