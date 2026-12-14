import type { Act } from './inside.ts'

export const ocean: Act = {
  chapters: [
    ['Les bancs de lumière', '061440', '13f4ff', 'ff7744'],
    ['Le chant des géantes', '090f3c', '3dfff0', 'fc4dda'],
    ['L’œil du léviathan', '11093d', '37eaff', 'ffb12c'],
    ['Le palais des fanons', '240637', 'ff43aa', 'ffcf66'],
    ['Les côtes du monde', '17092d', '23f5c5', 'ff9153'],
  ],
  shots: [
    [0, 0, 0, 0, 0, 20, 62, 0],
    [5, -3, 14, 1, 6, 40, 67, 9],
    [-4, -2, 32, -6, 9, 55, 64, -11],
    [-1, 3, 56, 6, -6, 83, 70, -7],
    [-10, 5, 85, -4, -3, 136, 68, 12],
    [-44, -8, 126, 0, 0, 171, 58, 8],
    [-77, -7, 181, 0, 0, 191, 57, -6],
    [-54, 29, 235, 0, 1, 199, 71, -13],
    [21, 69, 227, 0, 0, 201, 74, -4],
    [67, 13, 181, 0, 0, 188, 58, 9],
    [29, 5, 155, 9, 1, 164, 58, 3],
    [17, -2, 126, 2, 0, 148, 65, -10],
    [1, 1, 112, 0, 0, 146, 56, 0],
    [-2, 1, 130, 0, -1, 150, 72, 8],
    [1, -2, 154, 0, 1, 172, 78, -13],
    [0, 2, 183, -2, -1, 202, 73, -16],
    [-2, -1, 211, 2, 0, 229, 83, 15],
    [2, 0, 240, 1, 3, 257, 77, 21],
    [-1, 2, 268, -3, 0, 287, 68, -7],
    [0, 0, 285, 0, 0, 305, 62, 0],
  ],
  layers: [
    { id: 1, u: 100, v: 88, count: 4, to: 86 }, // humpback
    { id: 2, u: 24, v: 32, count: 8, to: 86 }, // pectorals
    { id: 3, u: 24, v: 32, count: 8, to: 86 }, // flukes
    { id: 4, u: 16, v: 12, count: 4, to: 86 }, // dorsal
    { id: 5, u: 32, v: 24, count: 8, to: 86 }, // eyes
    { id: 6, u: 8, v: 10, count: 660, to: 79 }, // shoals
    { id: 7, u: 100, v: 132, count: 1, from: 57, to: 117 }, // throat
    { id: 8, u: 8, v: 12, count: 86, from: 60, to: 96 }, // baleen
    { id: 9, u: 12, v: 44, count: 64, from: 65, to: 130 }, // rib pairs
    { id: 10, u: 7, v: 32, count: 104, from: 85, to: 132 }, // tendrils
    { id: 11, u: 1, v: 1, count: 2100, blend: 'light' },
  ],
  vertex: /*glsl*/ `
float gape(){return smoothstep(62.,75.,J);}
vec3 lip(float a,float openJaw){
 float x=cos(a), y=sin(a);
 return vec3(10.6*x,y*(.055+openJaw*(8.3-1.15*y)),(22.-7.*openJaw)*pow(abs(x),2.));
}
// The same flexion carries the peduncle, dorsal fin and both flukes.
vec3 cetacean(vec2 uv,float id){
 float a=TAU*uv.x, v=uv.y, side=mod(id,2.)*2.-1.;
 float k=(PART==1||PART==4)?id:floor(id*.5);
 float t=k==0.?J*.41:T*.72+11.*k;
 vec3 p;
 if(PART==1){
   vec3 l=lip(a,k==0.?gape():0.);
   v*=v*(2.-v);
   float d=mix(l.z,89.,v);
   float mass=(1.-.91*smoothstep(30.,87.,d))*(1.-smoothstep(86.,89.,d));
   float r=(10.6+1.6*sqrt(sat(v*6.)))*mass;
   float bulge=sin(a)*r*(.8+.16*smoothstep(10.,28.,d));
   p=vec3(cos(a)*r,mix(l.y,bulge,sqrt(sat(1.-sq(1.-sat(v*4.))))),d);
 } else if(PART==2){
   float chord=pow(max(0.,sin(PI*v)),.57)*(7.4-3.*v);
   p=vec3(side*(9.+24.*v),
     -3.-8.*sin(2.1*v)+9.*v*sin(t-2.*v-.46)+.2*chord*sin(a),
     30.+24.*v+chord*cos(a)+.21*sin(56.*v)*cos(a));
 } else if(PART==3){
   float w=pow(1.-v,.56)*(4.+5.*sin(PI*v));
   p=vec3(side*21.*v,w*.18*sin(a),87.+9.*v*v+w*cos(a));
 } else if(PART==4){
   float w=4.*(1.-v);
   p=vec3(.21*w*sin(a),4.8+5.*v,57.+4.5*v+w*cos(a));
 } else {
   p=vec3(side*(11.15+.62*cos(PI*v)+(k==0.?gape()*.44:0.)),1.6+.82*sin(PI*v)*cos(a),24.+sin(PI*v)*sin(a));
 }
 aux=vec4(p,k);
 float f=sat((p.z-22.)/70.);
 p.y+=15.*f*f*sin(t-4.1*f)+1.2*sin(PI*f);
 p.x+=5.*f*f*sin(.48*t-3.*f);
 p.z=-p.z;
 if(k==0.)return p+vec3(0.,0.,-140.-12.*(1.-smoothstep(19.,59.,J)));
 float s=k==1.?.43:k==2.?.51:.23;
 p.z+=44.;
 p.xy=rot(.29*sin(t*.4))*p.xy;
 p.yz=rot(.22*sin(.37*t))*p.yz;
 p.xz=rot((k==1.?1.:-1.)*1.52+.22*sin(.19*t))*p.xz;
 vec3 center=k==1.?vec3(1.,11.,-54.):k==2.?vec3(0.,-13.,-90.):vec3(-12.,-7.,-103.);
 center.x+=8.*sin(.16*t);
 return center+s*p;
}
vec3 shoal(vec2 uv,float id){
 float k=floor(id/110.), n=hash(vec2(id,3.)), r=hash(vec2(id,10.)), h=hash(vec2(id,12.));
 float a=TAU*uv.x, v=uv.y;
 float z=16.+k*24.;
 float u=(k<3.?17.:33.);
 float t=T*.17+.24*sin(.61*T+n*8.)+2.*k+2.6*r;
 vec3 p=vec3(u*cos(t),6.*sin(t*2.+k),-z+u*.53*sin(t));
 p+=vec3(8.*(n-.5),4.*(h-.5)+.39*sin(T+n*70.),7.*(hash(vec2(id,6.))-.5));
 if(k>2.)p.y+=k==4.?16.:-16.;
 vec3 delta=p-eye;
 p+=normalize(delta+vec3(.01))*max(0.,3.4-length(delta));
 vec3 dir=normalize(vec3(-u*sin(t),12.*cos(2.*t+k),u*.53*cos(t)));
 vec3 right=normalize(cross(dir,vec3(0,1,0)));
 float fan=smoothstep(.78,1.,v);
 float w=pow(max(0.,sin(PI*sat(v/.82))),.8)*(1.-.49*v);
 float sway=.14*sin(T*6.+n*78.-v*5.)*v*v;
 aux=vec4(cos(a),sin(a),n,k);
 return p+(.7+1.35*h)*(k>2.?1.7:1.)*(
   dir*(.5-v-.13*fan*abs(sin(a)))+
   right*(cos(a)*(.102*w+.012*v)+sway)+cross(right,dir)*sin(a)*(.185*w+.174*fan+.026*v));
}
vec2 channel(float d){
 return vec2(2.4*sin(d*.096),2.*sin(.13*d+.3))*smoothstep(30.,56.,d);
}
vec3 shape(vec2 uv,float id){
 float u=uv.x, v=uv.y, a=TAU*u;
 if(PART<=5)return cetacean(uv,id);
 if(PART==6)return shoal(uv,id);
 if(PART==7){
    vec3 l=lip(a,gape());
    float d=mix(l.z,121.,v);
    float r=7.6+1.8*smoothstep(25.,39.,d)+.65*sin(d*.46-.82*T)+.35*sin(5.*a+.33*d)+12.*sq(smoothstep(85.,121.,d));
    r+=beat(v)*.46;
    vec2 p=mix(l.xy,channel(d)+r*vec2(cos(a),sin(a)),smoothstep(0.,.08,v));
    aux=vec4(d,cos(a),sin(a),r);
    return vec3(p,-140.-d);
 }
 if(PART==8){
    float angle=(id+.5)*PI/86.;
    vec3 l=lip(angle,gape());
    float w=(1.-v)*.155;
    l.y-=v*(l.y+3.)*(.21+.79*smoothstep(.15,.83,abs(cos(angle))))*gape();
    l.x+=w*cos(a)+.12*sin(7.*v+1.6*T+angle*5.)*v;
    l.z+=.14+1.3*v+w*(1.+3.*abs(cos(angle)))*sin(a);
    return vec3(l.xy,-140.-l.z);
 }
 if(PART<=10){
    float i=floor(.5*id),side=mod(id,2.)*2.-1.;
    float d=33.+i*3.48;
    float grow=smoothstep(75.,125.,d);
    float t=.83*T-.29*d;
    float angle=v*PI+.2*grow*sin(i*7.+t*.4);
    float r=7.6+.62*sin(t+4.*v)+.46*beat(v)+grow*(2.+3.*sin(i*5.+v*7.));
    float size=.53+.21*sin(PI*v);
    if(PART==10){
      d=91.+i*1.15;
      angle=hash(vec2(i,1.))*PI+.83*sin(5.*v+i);
      r=8.+v*16.+2.7*sin(6.*v+i+.6*T);
      d+=14.*v;
      size=.63*sq(1.-v)+.06;
    }
    vec2 dir=vec2(side*sin(angle),cos(angle));
    r+=size*cos(a);
    vec2 p=channel(d)+r*dir;
    d+=size*sin(a)+1.2*sin(PI*v)+grow*2.7*sin(angle*4.+t*.19);
    aux=vec4(r,d,angle,grow);
    return vec3(p,-140.-d);
 }
 vec3 p=eye+vec3(hash(vec2(id,1.)),hash(vec2(id,2.)),hash(vec2(id,3.)))*70.;
 p=eye+mod(p+vec3(.48*sin(id+T),T*.64,0.),70.)-35.;
 float dist=length(p-eye);
 vec3 b=normalize(cross(eye-p,vec3(0.,1.,0.)));
 float n=hash(vec2(id,11.));
 aux=vec4(n,dist,0.,0.);
 return p+(.09+.33*n*n)*(b*(2.*u-1.)+normalize(cross(b,eye-p))*(2.*v-1.));
}
`,
  fragment: /*glsl*/ `
float stroke(float t,float w){
 return 1.-smoothstep(w,w+fwidth(t)+.001,abs(t));
}
float caustic(vec2 p){
 p+=.7*sin(p.yx*1.48+T*.34)+.24*sin(2.7*p-.46*T);
 float x=sin(p.x+.19*T)+sin(p.y)+sin(1.6*p.x+.8*p.y);
 return exp(-2.6*abs(x));
}
vec4 shade(){
 vec3 V=eye-pos;
 float dist=length(V);
 V/=dist;
 float v=st.y, a=TAU*st.x;
 if(PART==11){
    float r=length(st*2.-1.);
    float f=.26*exp(-5.*r*r)+exp(-54.*r*r)+.4*exp(-sq(32.*(r-.34)));
    return vec4(mix(light,vec3(1.,.89,.54),aux.x),f*smoothstep(.8,2.,dist)*(1.-smoothstep(20.,34.,dist))*(.48+.38*sin(T+iid)+.45*beat(aux.x)));
 }
 vec3 N=normalize(cross(dFdx(pos),dFdy(pos)));
 if(dot(N,V)<0.)N=-N;
 float fr=sq(1.-sat(dot(V,N)));
 vec3 R=reflect(-V,N);
 float spec=pow(sat(dot(R,normalize(vec3(-.4,.84,.35)))),13.);
 float sun=.5+.5*N.y;
 float pulse=beat(v);
 vec3 c;
 float cover=1.;
 if(PART<=5){
    vec3 p=aux.xyz;
    float d=p.z;
    float phase=.52+.15*sin(d*.073+aux.w)+.17*R.x;
    // Once we look down the throat, the cavern continues past the tail.
    if(aux.w<.5 && PART!=2) cover-=smoothstep(36.,43.,d)*smoothstep(64.,67.,J);
    vec3 dye=prism(phase);
    float flow=caustic(.56*p.xz+.35*p.y);
    float grain=noise(vec2(p.x+p.y,d)*1.6);
    c=mix(vec3(.029,.03,.165),vec3(.07,.35,.72),sun*sun)*(.77+.3*grain);
    c+=vec3(.06,.68,.94)*flow*sun*sun*.62;
    c+=dye*(.11+.28*fr+.08*sin(.63*d+3.*R.y)+.31*pulse);
    if(PART==1){
       float jaw=sin(a);
       float pleat=abs(fract(st.x*68.+.24*sin(d*.32))-.5);
       float chest=smoothstep(.03,.31,-jaw)*(1.-smoothstep(41.,78.,d));
       vec3 pearl=mix(vec3(.21,.33,.74),vec3(.7,.82,.98),.5+.5*cos(TAU*pleat));
       c=mix(c,.59*pearl+.53*dye*stroke(pleat,.07),chest);
       float belt=jaw-.19-.135*sin(.22*d);
       c+=vec3(.16,.96,1.)*(stroke(belt,.013)+.4*stroke(belt-.057,.006));
       float spots=length(vec2(belt*4.,fract(d*.44)-.5));
       c+=vec3(1.,.62,.26)*stroke(spots-.097,.025);
       c+=vec3(1.,.43,.17)*(stroke(v,.035)+.34*exp(-v*31.));
       vec2 grid=vec2(st.x*36.,d*.56);
       float fleck=hash(floor(grid));
       c+=vec3(.55,1.,.94)*stroke(length(fract(grid)-.5),.1*fleck)*smoothstep(.76,.9,fleck);
    }else if(PART==5){
       c=vec3(.003,.005,.034)+vec3(1.,.53,.1)*(stroke(v-.34,.074)+.6*stroke(v-.49,.012));
       c+=vec3(.98,.94,.87)*stroke(length(vec2(v*cos(a)-.17,v*sin(a)+.05)),.067);
    }else{
       c+=vec3(.46,.79,1.)*(.64*stroke(sin(a),.18)+.36*stroke(sin(68.*v+a),.06));
       c+=vec3(.32,.08,.28)*v;
    }
    c+=vec3(.26,.89,1.)*(.99*fr+.46*spec)+vec3(.98,.38,.54)*sq(fr);
 }else if(PART==6){
    vec3 ink=prism(.52+.3*sin(aux.w*4.)+.19*aux.z);
    c=ink*(.44+.54*sun+fr+.64*pulse)+vec3(.36,.8,.98)*spec;
    c+=vec3(1.,.56,.12)*smoothstep(.72,.86,v)+.66*stroke(aux.y,.08);
    c*=1.-.64*stroke(sin(24.*v+aux.y),.23)*smoothstep(.28,.4,v);
    float pupil=length(vec2(6.*(v-.18),aux.y-.13));
    c=mix(c,vec3(.01,.01,.04),stroke(pupil,.22));
    c+=vec3(1.,.9,.45)*stroke(pupil-.26,.036);
 }else if(PART==7){
    if(!gl_FrontFacing || aux.x>31.+90.*smoothstep(65.,70.,J))discard;
    float d=aux.x;
    float q=.5+.5*sin(a*22.+d*.17+sin(d*.4-T));
    float flow=caustic(.9*vec2(12.*a,d));
    c=vec3(.094,.014,.134)+vec3(.39,.012,.16)*(flow+.38*q);
    c+=prism(.8+.24*aux.z+.005*d)*(.2*q+.18*fr+.31*flow*pulse);
    c+=fire*(.4*pow(q,14.)+.21*flow)*(.4+.5*sin(.7*d-.4*T));
    c*=1.-.61*smoothstep(39.,92.,d);
 }else if(PART==8){
    c=mix(vec3(1.,.65,.25),vec3(.9,.19,.53),v)*(.47+fr+.24*sun+.44*pulse);
 }else{
    float w=.5+.5*cos(5.*a+v*16.+iid);
    vec3 color=prism(.95+.22*aux.w+.12*sin(aux.y*.18+T*.4)+.09*R.y);
    c=mix(color,light,.53*aux.w)*(.14+.42*sun*sun+.16*w+.52*fr+.5*pulse);
    c+=fire*(.51*spec+.55*pow(w,18.)+.31*fr);
    c+=color*stroke(sin(13.*a+v*41.),.13)*(.15+.3*aux.w);
    c+=vec3(1.,.78,.5)*exp(-sq(7.*sin(v*12.-T*1.9+aux.y*.15)));
 }
 vec3 haze=mix(fog(-V),vec3(.015,.23,.47),.5-.39*V.y);
 if(PART>=7)haze=.91*fog(-V)+.08*light;
 return vec4(mix(c,haze,smoothstep(13.,PART<7?135.:71.,dist)*.94),cover);
}
`,
}
