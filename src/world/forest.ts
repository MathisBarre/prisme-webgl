import type { Act } from './inside.ts'

export const forest: Act = {
  chapters: [
    ['Le sous-bois', '0a0530', '00ffe1', 'ff347c'],
    ['La sève', '0c0435', '12ffad', 'ffaf20'],
    ['La canopée', '181055', '61eaff', 'ff5097'],
    ['La corolle', '140431', '91aaff', 'ff5835'],
    ['Le grain de pollen', '230838', '39e4ff', 'ffac18'],
  ],
  shots: [
    [0, 0, 0, 0, 0, 20, 62, 0],
    [3, -1, 17, 0, 2, 37, 69, -9],
    [-3, 1, 39, 0, -1, 53, 64, 10],
    [2, -2, 56, -3, 4, 82, 72, -3],
    [-6, 2, 72, 3, 14, 92, 76, -14],
    [15, 11, 82, -1, 24, 97, 75, -26],
    [17, 21, 106, -3, 35, 94, 76, -19],
    [-6, 32, 113, -3, 44, 90, 71, -13],
    [-19, 45, 95, 2, 54, 92, 72, -24],
    [-7, 58, 77, 6, 65, 99, 75, -14],
    [19, 62, 81, 1, 53, 114, 66, 8],
    [12, 58, 112, -4, 40, 143, 61, 17],
    [-4, 45, 135, 0, 33, 160, 52, -7],
    [0, 40, 147, 0, 33, 160, 49, -12],
    [2, 33, 152, 0, 33, 160, 72, 6],
    [0, 33, 164, 0, 31, 179, 79, 22],
    [-2, 30, 179, 0, 24, 214, 58, 12],
    [0, 26, 201, 0, 21, 225, 77, -11],
    [1, 14, 238, 0, 7, 265, 68, -7],
    [0, 0, 285, 0, 0, 305, 62, 0],
  ],
  layers: [
    { id: 0, u: 96, v: 128, count: 1, to: 73 },
    { id: 1, u: 14, v: 20, count: 158, to: 82 },
    { id: 2, u: 18, v: 16, count: 185, to: 44 },
    { id: 3, u: 112, v: 128, count: 1, to: 78 },
    { id: 4, u: 6, v: 14, count: 440, to: 80 },
    // Draw the corolla before the stems fade across its front.
    { id: 8, u: 32, v: 48, count: 36, from: 54, to: 96 },
    { id: 9, u: 12, v: 6, count: 560, from: 71, to: 115 },
    { id: 5, u: 26, v: 74, count: 1, from: 36, to: 82 },
    { id: 6, u: 6, v: 10, count: 58, from: 36, to: 82 },
    { id: 7, u: 8, v: 10, count: 456, from: 36, to: 82 },
    { id: 10, u: 1, v: 1, count: 4200, blend: 'light', to: 116 },
  ],
  vertex: /* glsl */ `
vec2 dir(float a){return vec2(cos(a),sin(a));}
float rnd(float i){return hash(vec2(i+3.,31.));}
vec3 limb(float t){
 return vec3(5.*sin(t*TAU),54.-26.*t-6.*sin(t*PI),-94.-66.*t);
}
vec3 sprout(float j,float v){
 float f=rnd(j);
 vec3 a=limb(.25+.75*j/57.);
 float l=(j==57.?5.:3.+10.*f);
 return a+l*vec3((j==57.?0.:1.-mod(j,2.)*2.)*sin(v*1.7),v*v,.2*sin(v*PI));
}
vec3 shape(vec2 uv,float i){
 float u=uv.x*2.-1., v=uv.y, f=rnd(i), g=rnd(i+452.);
 float a=uv.x*TAU, h=sin(PI*v), b=beat(v);
 vec2 d=dir(a);
 aux.x=f;
 if(PART==0){
   vec3 p=vec3(u*97.,-7.,14.-v*198.);
   p.y+=2.*noise(p.xz*.19)+.6*noise(.51*p.xz)+.12*abs(p.x);
   return p;
 }
 if(PART==1||PART==3){
   bool giant=PART==3;
   float z=189.*f;
   float x=(mod(i,2.)*2.-1.)*(17.+g*g*50.+11.*smoothstep(54.,72.,z));
   vec3 p=giant?vec3(0.,-7.+v*78.,-94.):vec3(x,-8.+v*(53.+45.*rnd(i+26.)), -z);
   float phase=13.*v+f*62.;
   if(!giant)p.xz+=dir(phase*.56)*v*6.;
   d=rot(2.5*v+.4*sin(phase*.54))*d;
   float r=(giant?10.:.8+3.*g)*(1.-.55*v+1.4*exp(-20.*v))*min(1.,9.*(1.-v));
   p.xz+=r*(1.+.11*sin(a*7.+phase)+.04*sin(15.*a+v*7.)+.027*b)*d;
   tint.xyz=vec3(d.x,.08,d.y);
   return p;
 }
 if(PART==2){
   aux.y=rnd(i+43.);
   float z=f*74., x=(mod(i,2.)*2.-1.)*(6.8+9.*g*g);
   float l=(1.+8.*pow(rnd(i+21.),3.))*smoothstep(-2.,12.,z);
   vec3 p=vec3(x,-5.+.12*abs(x),-z);
   float t=(v-.5)*TAU;
   float r=v<.5?.075+.17*exp(-13.*v):.54*sin(t);
   float y=v<.5?1.54*v:.77-.09*sin(t)+.32*max(0.,-cos(t));
   p+=l*vec3(d.x*r+.19*sin(9.*f)*y*y,y+.037*b,d.y*r);
   return p;
 }
 if(PART==4){
   float w=6.28*fract(i*.618034);
   bool crown=i>=180.;
   vec3 p=vec3(0.,crown?65.+5.*f:7.+54.*f,-94.);
   float l=crown?7.+15.*g:3.+3.7*g;
   vec2 axis=dir(w);
   p.xz+=rot(.14*v)*axis*(crown?.4+v*l:7.7-3.*f+v*l);
   p.xz+=vec2(axis.y,-axis.x)*l*u*.26*h;
   p.y+=l*(.32*h+.18*u*u*h+(.54*g-.31)*v+.055*sin(T+f*71.)*v+.04*b);
   return p;
 }
 if(PART==5||PART==6){
   vec3 p=PART==5?limb(v):sprout(i,v);
   if(PART==5)p.xy+=d*(2.5-2.25*v);
   else p.xz+=d*(.36-.29*v);
   return p;
 }
 if(PART==7||PART==8){
   // The final stem alone carries a three-tiered flower with an opening iris.
   bool mainBloom=PART==8;
   float j=floor(i/8.), q=rnd(j);
   float grow=smoothstep(73.,92.,J);
   float ring=mainBloom?floor(i/12.):0.;
   float w=mainBloom?(i+.47*ring)*TAU/12.+.2*ring*grow+.07*sin(T*.25):i*TAU/8.+q*14.;
   vec3 p=sprout(mainBloom?57.:j,1.);
   float l=mainBloom?(2.2+43.*grow)*(1.-ring*.17):1.+1.9*q;
   float k=.35*sin(5.*v+T*.83+f*TAU);
   float r=(.04+v*(1.-.06*u*u))*(1.+.08*f);
   float depth=.28*h-.18*v+.29*v*ring+.15*h*u*u+.035*h*sin(u*11.+k)+k*.32*v*v+.044*b;
   vec3 petal=vec3(r,.31*u*sqrt(max(0.,h))*(v+.39),depth);
   petal.xy=rot(w+.26*v+.04*k)*petal.xy;
   if(!mainBloom)petal.yz=rot(-.8+q)*petal.yz;
   else petal.xy+=dir(w)*grow*(.08+.05*ring);
   aux.y=mainBloom?ring*.12:.44*q;
   return p+l*petal;
 }
 if(PART==9){
   // Staggered rows of hexagonal cups. The aperture opens along the polar axis.
   float j=floor(i/28.);
   float turn=(mod(i,28.)+.5*mod(j,2.))*TAU/28.;
   float opening=smoothstep(93.,100.,J);
   float tail=smoothstep(99.,107.,J);
   float theta=mix(.11+.35*opening,PI-.11-.64*tail,j/19.);
   float grow=smoothstep(85.,98.,J);
   float radius=.64+24.*grow;
   float drift=smoothstep(80.,87.,J);
   vec3 p=vec3(0.,33.-9.*grow,-160.1-3.9*drift-50.*grow);
   float t=v*6.;
   float rim=min(1.,t)*(.98-.08*max(0.,t-4.));
   vec2 hex=mix(dir(floor(uv.x*6.)*TAU/6.+PI/6.),dir(ceil(uv.x*6.)*TAU/6.+PI/6.),fract(uv.x*6.));
   turn+=rim*.125*hex.x;
   theta+=rim*.104*hex.y;
   float bevel=.92+.05*sin(PI*v)+.14*smoothstep(.35,.8,v)+.08*g+.05*b;
   vec3 q=vec3(dir(turn+.13*T)*sin(theta),cos(theta));
   q.yz=rot(-.26)*q.yz;
   return p+radius*bevel*q;
 }
 vec3 p=vec3(112.*(f-.5),96.*rnd(i+818.)-10.,-mod(300.*g+eye.z+45.,135.)+eye.z+45.);
 p+=vec3(cos(T*.44+i),sin(T*.77+f*54.),cos(T*.5+7.*i));
 vec3 front=normalize(eye-p);
 vec3 right=normalize(cross(front,vec3(0.,1.,0.)));
 return p+(.14+.68*f+.14*b)*(right*u+cross(right,front)*(2.*v-1.));
}
`,
  fragment: /* glsl */ `
float line(float x,float w){
 float dx=fwidth(x);
 return (1.-smoothstep(w,w+max(dx,.001),abs(fract(x)-.5)))*(1.-smoothstep(.2,.7,dx));
}
vec4 shade(){
 float x=st.x,y=st.y,u=abs(2.*x-1.),f=aux.x;
 float b=beat(y);
 float dist=length(pos-eye);
 vec3 V=(eye-pos)/dist;
 vec3 N=normalize(cross(dFdx(pos),dFdy(pos)));
 vec3 R=reflect(-V,N);
 float fr=sq(1.-sat(abs(dot(V,N))));
 float shine=pow(sat(dot(R,normalize(vec3(-.4,.6,.75)))),16.);
 vec3 gold=vec3(1.,.61,.12);
 vec3 cyan=vec3(.07,.96,.78);
 vec3 c=vec3(0.);
 if(PART==0){
   float w=noise(pos.xz*.27);
   c=deep*.4+cyan*(.026+.09*w)+prism(.47+.44*w)*(.28*line(7.*w+.07*T,.028)+.08*fr);
 }else if(PART==1||PART==3||PART==5||PART==6){
   float k=PART==3?40.:10.;
   float p=x*k+sin(25.*y+4.*sin(TAU*x*4.))*.52+.26*sin(TAU*x*7.+33.*y);
   float rivulet=.5+.5*cos(TAU*p);
   float flow=pow(.5+.5*sin(p*1.7+44.*y-1.4*T),6.);
   float rim=PART==3||PART==1?sq(1.-abs(dot(V,normalize(tint.xyz)))):fr;
   vec3 ink=prism(.37+.44*f+.16*sin(8.*y+f)+.031*sin(p));
   c=vec3(.025,.01,.09)+ink*(.06+.075*rivulet+.26*rim+.07*line(p*6.,.12));
   c+=mix(ink,gold,flow)*line(p,.045)*(.18+.64*flow+b+.24*rim);
   c+=cyan*flow*(.045+.085*rivulet)+.2*gold*pow(rim,4.);
 }else if(PART==2){
   vec3 dye=prism(.28+.61*f+.28*aux.y+.14*y);
   float pores=noise(vec2(42.*x,17.*y)+aux.y);
   float gills=line(36.*x+.3*sin(y*13.),.1);
   c=mix(deep,dye,.18+.21*fr+.14*pores);
   c+=dye*(.54+.51*gills+b)*exp(-sq((y-.67)*8.));
   c+=vec3(1.,.78,.44)*(exp(-abs(y-.75)*90.)+.73*shine+smoothstep(.7,.82,pores)*smoothstep(.73,.81,y));
   c+=vec3(.28,.48,.96)*(.42*exp(-abs(y-.48)*11.)+.16*line(15.*x-y*2.,.08));
 }else if(PART==4){
   vec3 dye=prism(.22+.39*f+.21*y);
   float vein=line(11.*y-3.*u,.02);
   c=dye*(.13+.2*fr+.16*y+.42*vein+.5*b)+vec3(.06,.018,.13);
   c+=cyan*(.6*exp(-u*30.)+.25*pow(u,15.))+.4*shine;
 }else if(PART==7||PART==8){
   float angle=6.*y-1.34*u*u+.16*sin(12.*u+4.*y);
   float vein=u*3.7+.23*sin(angle*2.7+.6*T);
   float tile=hash(floor(vec2(angle-.5,vein-.5)));
   float web=max(line(angle,.031),line(vein,.045));
   float lead=max(line(angle,.009),line(vein,.017));
   vec3 dye=prism(.77+.27*y+.23*f+.24*tile-aux.y+.05*sin(6.*R.y+T*.4));
   float shiver=.5+.5*sin(37.*y+5.*vein-T*1.8);
   c=vec3(.041,.01,.08)+dye*(.39+.32*tile+.24*shiver+.37*fr+.45*b);
   c*=1.-.85*web;
   c+=gold*(lead*.53+.85*exp(-u*27.)+.65*pow(u,15.)+.33*pow(shiver,8.));
   c+=vec3(.45,.76,1.)*(shine*.61+fr*.33+line(vein*7.,.04)*.18);
 }else if(PART==9){
   float cell=sin(15.*y+.9*R.y+.5*T)*.5+.5;
   vec3 dye=mix(vec3(1.,.18,.007),gold,.47*f+.38*cell);
   c=deep*.66+dye*(.15+.34*f+.25*fr+.33*cell+.55*b);
   c+=gold*(line(6.*x,.007)*.3+line(y*6.,.03)*.16+exp(-abs(y-.84)*32.));
   c+=vec3(1.,.82,.38)*(.84*shine+.5*fr);
 }else{
   vec2 p=2.*st-1.;
   float r=dot(p,p);
   float glint=.5+.5*cos(31.*f+2.*T);
   return vec4(mix(light,fire,f)+.22,(exp(-6.*r)*.35+exp(-86.*r)*2.)*(.45+glint+b)*smoothstep(.4,3.,dist)*(1.-smoothstep(31.,76.,dist)));
 }
 float mist=smoothstep(6.,86.,dist);
 c=mix(c,fog(-V)+vec3(.076,.049,.18)+light*.078,mist);
 return vec4(c,1.-smoothstep(77.,113.,dist));
}
`,
}
