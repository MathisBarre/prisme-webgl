import type { Act } from './inside.ts'

export const city: Act = {
  chapters: [
    ['Les vitraux de miel', '310928', 'ff519c', 'ffbc20'],
    ['La ville suspendue', '0a0842', '16e4ff', 'ff4974'],
    ['La fenêtre de la reine', '230431', 'ae47ff', 'ffac21'],
    ['Le théâtre des heures', '081634', '00fbbb', 'ff335e'],
    ['La grande roue des vents', '130641', '26baff', 'ff8352'],
  ],
  shots: [
    [0, 0, 0, 0, 0, 20, 62, 0],
    [1, 1, 11, 0, 2, 34, 72, 8],
    [-2, 3, 23, -4, 4, 43, 59, -9],
    [-4, 4, 36, 0, 0, 61, 73, -15],
    [2, 0, 52, 6, -6, 72, 67, 13],
    [6, -6, 69, -4, -1, 88, 77, 29],
    [-4, -2, 89, -6, 12, 105, 68, 12],
    [-6, 9, 104, 4, 9, 119, 63, -21],
    [4, 10, 120, 0, 0, 143, 69, -32],
    [6, -1, 138, -3, 4, 164, 54, -8],
    [-2, 2, 151, -3, 4, 164, 51, 10],
    [-3, 4, 159, -3, 4, 173, 54, 0],
    [-2.35, 4, 167, -1, 7, 187, 78, -14],
    [4, 7, 182, 5, -2, 198, 62, -24],
    [6, -4, 200, -6, -5, 216, 74, 4],
    [-5, -6, 216, -8, 3, 231, 69, 32],
    [-8, 2, 230, 0, 0, 274, 57, 20],
    [2, 8, 247, 0, 0, 274, 70, -20],
    [1, 1, 265, 0, 0, 282, 78, -13],
    [0, 0, 285, 0, 0, 305, 62, 0],
  ],
  layers: [
    { id: 0, u: 6, v: 6, count: 162, to: 25 },
    { id: 1, u: 8, v: 14, count: 216, to: 78 },
    { id: 2, u: 52, v: 8, count: 24, to: 65 },
    { id: 3, u: 1, v: 1, count: 1, to: 78 },
    { id: 4, u: 144, v: 10, count: 30, from: 26, to: 119 },
    { id: 5, u: 10, v: 8, count: 168, to: 74 },
    { id: 6, u: 10, v: 8, count: 112, blend: 'light', to: 74 },
    { id: 7, u: 1, v: 1, count: 720, blend: 'light', to: 120 },
  ],
  vertex: /*glsl*/ `
vec2 unit(float a){return vec2(cos(a),sin(a));}
vec3 shape(vec2 uv,float i){
 float u=uv.x,v=uv.y,a=u*TAU;
 float h=hash(vec2(i,1)),k=hash(vec2(i,5));
 float side=mod(i,2.)*2.-1.;
 tint=vec4(prism(.46+.69*h),k);
 if(PART==0){
   // Cut wax with one clear cell in each comb.
   float row=floor(mod(i,81.)/9.)-4.,col=mod(i,9.)-4.;
   float n=floor(i/81.);
   vec2 c=vec2(1.5*col,1.73205*(row+.5*mod(col,2.)));
   int s=int(round(6.*v));
   float r=float[7](1.,.89,.79,.69,.66,.72,.88)[s];
   float z=float[7](0.,.20,.24,.14,-.46,-.52,-.65)[s];
   float f=length(c);
   if(f>.1)r*=.83+.16*k+.16*cos(h*18.+.4*T)+.04*beat(h);
   aux=vec4(f,h,k,r);
   vec2 center=mix(vec2(1.,1.),vec2(-4.,4.),n);
   return vec3(center+rot(.3-.8*n)*(c+unit(a)*r)*5.8,-13.-22.*n+5.*z+min(f,4.)*(k-.5));
 }
 if(PART==1){
   // Stepped fluted crowns. Alternate districts grow downwards.
   float j=floor(i/2.), row=mod(j,12.), block=floor(j/12.);
   float d=44.+9.5*row+4.*sin(4.*i);
   float dir=1.-2.*mod(block,2.);
   float w=2.3+2.6*h;
   float x=side*(13.+10.*floor(block*.5)+k*5.);
   float height=-20.+56.*hash(vec2(i,13));
   if(dir<0.)height-=14.;
   int s=int(round(14.*v));
   float r=float[15](1.,1.,1.06,1.06,.81,.81,.86,.86,.50,.50,.34,.19,.075,.075,0.)[s];
   float y=float[15](-108.,-4.,-4.,-3.85,-3.85,-2.2,-2.2,-2.1,-2.1,-1.3,-1.25,-.85,-.8,-.12,0.)[s];
   y=height+y*w;
   vec2 q=unit(a+PI/8.)*r*w;
   aux=vec4(y,r,w,h);
   tint.rgb=mix(vec3(.34,.19,1.),prism(.48+.62*k),.84);
   return vec3(x+q.x,y*dir,-d+q.y);
 }
 if(PART==2){
   // Tilted viaducts with a second, bowed span beneath each deck.
   float j=floor(i/3.),sub=mod(i,3.);
   float d=50.+13.*j;
   float y=float[8](-6.,1.,-11.,7.,1.,16.,-4.,8.)[int(j)];
   float x=64.*(u-.5);
   float bow=max(0.,1.-sq(x/15.));
   float offset=sub==0.?0.:1.+5.*(1.-sqrt(bow));
   float r=sub==0.?1.:.47;
   aux=vec4(x,j,sub,0.);
   return vec3(x,y+.23*x*cos(j*3.)-offset+r*.67*cos(v*TAU),
               -d+sin(j)*.25*x+sign(sub-1.5)*.8*step(.5,sub)+r*1.25*sin(v*TAU));
 }
 if(PART==3) return vec3(-3.+(u-.5)*36.,4.+(v-.5)*94.,-164.);
 if(PART==4){
   // A gear has a closed section, sloped tooth shoulders, a bevel and a through bore.
   float j=floor(i/6.);
   float wheel=mod(i,6.);
   float r=6.+h*8.;
   float d=183.+18.*j+wheel*1.8;
   float alpha=wheel*TAU/6.+j*1.36;
   vec2 path=vec2[5](vec2(6.,4.),vec2(2.,-6.),vec2(-8.,-2.),vec2(-1.,7.),vec2(2.,6.))[int(j)];
   vec2 center=path+unit(alpha)*(r+7.+step(2.5,j)+k*5.);
   if(j==4.){
     center=wheel==0.?vec2(0.):unit((wheel-1.)*TAU/5.)*(22.+r*.94);
     d=274.; if(wheel==0.)r=23.;
   }
   float angle=a+side*T*1.35/r+7.*h;
   float tooth=step(.49,cos(24.*a));
   int s=int(round(v*10.));
   float b=float[11](.21,.21,.23,.77,.81,.88,.90,.90,.86,.23,.21)[s];
   float z=float[11](-.072,.072,.10,.10,.14,.14,.10,-.10,-.13,-.10,-.072)[s];
   if(s>=5 && s<=8)b+=.098*tooth;
   aux=vec4(b,h,r,z);
   tint.rgb=mix(vec3(1.,.48,.065),prism(.39+.67*h),.8*step(.3,k));
   vec3 p=r*vec3(b*unit(angle),z);
   if(j<4.)p.xz=rot(.62*sin(41.*k))*p.xz;
   return vec3(center,-d)+p;
 }
 if(PART==5||PART==6){
   float j=floor(i/(PART==5?3.:2.));
   h=hash(vec2(j,11));k=hash(vec2(j,36));
   float t=h*TAU+T*.35;
   float d=9.+146.*k;
   vec3 c=vec3(9.*sin(t),9.*cos(1.8*t)+2.*sin(8.*t),-d+2.*sin(t));
   float size=.36+1.15*h;
   vec2 diff=c.xy-eye.xy;
   c.xy+=normalize(diff+vec2(.0001))*max(0.,size*2.+1.2-length(c-eye));
   float id=mod(i,3.);
   vec3 p=vec3(unit(a)*sin(v*PI),cos(v*PI));
   if(PART==5){
     p*=id==0.?vec3(.39,.35,.72):vec3(.31);
     p.z+=id==0.?.45:id==1.?-.26:-.72;
   } else {
     p=vec3(side*1.34*v,(.54+.62*sin(T*14.+j))*v+.09*sin(a)*sin(v*PI),
       .4*cos(a)*sin(v*PI)+.57*v-.2);
   }
   aux=vec4(id,k,h,0.);
   p.xz=rot(.86*cos(t)+.55)*p.xz;
   p.xy=rot(.54*cos(t*4.))*p.xy;
   return c+size*p;
 }
 vec3 center=vec3((h-.5)*43.,(k-.5)*39.,-hash(vec2(i,23))*283.);
 center.xy+=2.*unit(T*.34+i);
 return center+vec3((2.*uv-1.)*.43,0.);
}
`,
  fragment: /*glsl*/ `
float stripe(float x,float w){
 return 1.-smoothstep(w,w+fwidth(x)+.0001,abs(x));
}
vec4 shade(){
 vec3 V=eye-pos;
 float dist=length(V);
 V/=dist;
 vec3 gold=vec3(1.,.52,.083);
 vec3 dye=tint.rgb;
 float hit=beat(tint.a);
 if(PART==7){
   float r=length(2.*st-1.);
   return vec4(mix(gold,dye,.47),(.19*exp(-8.*r*r)+exp(-140.*r*r))*
     smoothstep(.5,3.,dist)*(1.-smoothstep(20.,57.,dist))*(.65+hit));
 }
 vec3 N=normalize(cross(dFdx(pos),dFdy(pos)));
 vec3 R=reflect(-V,N);
 float edge=sq(1.-sat(dot(V,N)));
 float glaze=pow(sat(.5+.5*sin(R.y*8.+R.x*4.+.12*T)),5.);
 float sun=pow(sat(dot(R,normalize(vec3(.7,.5,.5)))),16.);
 float u=st.x,v=st.y;
 vec3 c;
 if(PART==0){
   float f=abs(fract(u*6.)-.5);
   float ray=pow(.5+.5*sin(155.*v+.63*sin(u*130.+T)),6.);
   c=mix(vec3(.64,.036,.012),gold,.35+.6*aux.y)*(.24+.44*glaze+.17*ray+edge*.6+hit*.33);
   c+=gold*(stripe(v-.29,.01)+.57*stripe(f-.5,.013)+.23*stripe(v-.68,.013));
   c+=vec3(1.,.31,.82)*(.34*edge+sun+.16*glaze);
 } else if(PART==1){
   float x=fract(8.*u),y=aux.x;
   float f=abs(x-.5);
   vec2 q=vec2(floor(aux.z*2.)*x,1.5*y);
   vec2 window=abs(fract(q)-.5);
   float lit=hash(floor(q)+round(iid));
   float panes=stripe(window.x,.17)*stripe(window.y,.25)*step(.45,lit);
   float rails=stripe(f-.41,.013)+stripe(f-.49,.009);
   float cornice=stripe(aux.y-1.06,.003)+stripe(aux.y-.86,.003);
   float ribbon=pow(sat(.5+.5*cos(.49*y+.5*T+tint.a*32.)),8.);
   c=dye*(.072+.08*N.x+.13*edge+.09*glaze)+deep*.37;
   c+=mix(gold,light,step(.4,tint.a))*(.21*rails+.42*cornice+.16*ribbon*rails);
   c+=mix(dye,gold,lit*lit)*panes*(.44+.51*ribbon+.35*lit+.39*beat(fract(y*.04)))*
      (1.-.83*smoothstep(.35,2.,length(fwidth(q))));
   c+=gold*smoothstep(.58,.98,v)*(.35+hit+stripe(f-.32,.03));
 } else if(PART==2){
   float cable=stripe(abs(fract(v*4.)-.5)-.38,.05);
   float train=fract(aux.x*.23+T*.53+aux.y);
   c=deep*.4+dye*(.12+.09*edge+.33*glaze)+gold*(.27*cable+sun);
   c+=light*(.42+.47*hit)*stripe(fract(v*2.)-.53,.06)*smoothstep(.2,.8,train);
 } else if(PART==3){
   vec2 p=pos.xy-vec2(-3.,4.);
   vec2 g=p/vec2(3.6,5.6);
   vec2 q=abs(fract(g+.5)-.5);
   float arch=max(q.x*1.34,length(vec2(q.x*1.34,max(0.,q.y-.14))));
   float portal=max(abs(g.x),abs(g.y));
   float n=hash(floor(g+.5));
   if(portal<.5 && arch<.31)discard;
   float fan=.5+.5*sin(atan(q.x,q.y+.00001)*16.+2.*length(p));
   c=vec3(.075,.023,.13)+light*(.08*fan+.06*sin(p.x*7.)+.08*glaze);
   c+=gold*(.56*stripe(arch-.35,.014)+.22*stripe(arch-.39,.004)+.37*stripe(q.x-.45,.014));
   c+=mix(light,fire,n)*(.26+.69*n+.34*hit)*stripe(arch,.29)*(.8+.2*sin(q.y*32.));
   c+=gold*(1.9+.38*sin(T*3.))*exp(-abs(arch-.314)*12.)*exp(-portal*.81);
   float key=length((q-vec2(.31,.36))*vec2(1.,1.4));
   c+=gold*(.78*stripe(key-.04,.006)+.56*stripe(key,.018));
   c+=fire*stripe(abs(q.y-.29)-.63*abs(q.x-.31),.003)*smoothstep(.40,.47,arch)*.46;
 } else if(PART==4){
   float r=aux.x;
   vec2 q=vec2(abs(fract(u*8.)-.5),r-.515);
   float hole=length(q*vec2(.70,1.));
   if(hole<.195)discard;
   float dial=step(.5,fract(120.*u))*stripe(r-.743,.026);
   float rim=stripe(r-.29,.008)+stripe(r-.79,.009)+stripe(r-.259,.002)+stripe(hole-.205,.006);
   float spoke=.5+.5*cos(8.*TAU*u);
   float wave=.5+.5*sin(4.*TAU*u+T+aux.y*18.+6.*r);
   c=dye*(.16+.14*spoke+.15*glaze+.23*edge+.21*wave);
   c+=gold*(.54*rim+.36*dial+.25*edge+.64*sun+.29*glaze);
   c+=mix(light,fire,spoke)*(.48+.61*beat(r))*(stripe(r-.225,.009)+stripe(r-.85,.012)+
     .52*stripe(hole-.217,.003)+.31*pow(wave,6.));
   // Jewelled rivets at the ends of the eight spokes.
   float stud=length(vec2((fract(u*8.+.5)-.5)*.49,r-.648));
   c=mix(c,dye*.08+light*(.28+hit+stripe(stud,.015)),stripe(stud,.034));
   c+=gold*(.88*stripe(stud-.036,.003)+.4*stripe(stud-.049,.0015));
   c+=fire*.38*stripe(abs(fract(8.*u+.5)-.5)-.09-.12*sin(14.*r),.003)*
      smoothstep(.29,.34,r)*(1.-smoothstep(.58,.68,r));
   c+=vec3(.56,.85,1.)*.36*stripe(1.-abs(2.*fract(24.*u)-1.),.05)*step(.83,r);
 } else if(PART==5){
   float stripeB=step(.47,fract(3.5*v));
   c=deep*.36+vec3(.23,.054,.071)*glaze+gold*(.21*edge+sun);
   if(aux.x<.5)c+=gold*stripeB*(.66+.39*hit+.22*glaze);
   if(aux.x>1.5)c+=light*.82*stripe(v-.49,.082);
 } else {
   return vec4(mix(light,gold,v),.24+.52*edge+.27*stripe(fract(4.*v)-.5,.04));
 }
 vec3 mist=fog(-V)+mix(vec3(.19,.035,.15),vec3(.12,.12,.43),sat(.5-.5*V.y));
 c=mix(c,mist,.88*smoothstep(12.,112.,dist));
 return vec4(c,1.-smoothstep(136.,190.,dist));
}
`,
}
