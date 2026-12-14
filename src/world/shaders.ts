export const shared = /*glsl*/ `#version 300 es
precision highp float;
uniform mat4 vp;
uniform vec3 eye;
uniform vec4 clock; // journey, breathing, beat age, impulse
uniform vec4 sound; // mid, treble, scene reaction, unused
uniform vec3 deep, light, fire;
#define T clock.y
#define PI 3.14159265
#define TAU 6.2831853
float sat(float x){return clamp(x,0.,1.);}
float sq(float x){return x*x;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float wrapZ(float z){return z+360.;}
float hash(vec2 p){
 vec3 p3=fract(p.xyx*vec3(.1031,.1030,.0973));
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
// Six saturated bands with soft shoulders. Dyes vary along individual filaments.
vec3 prism(float hue){
 vec3 w=abs(fract(hue+vec3(0.,.666667,.333333))*6.-3.);
 return .009+.991*smoothstep(.88,2.16,w);
}
vec3 fog(vec3 rd){
 float a=sat(.5+.5*rd.y);
 return (.24+.5*a)*deep + .067*light*pow(sat(1.-abs(rd.y-.15)),3.);
}
vec3 finishColor(vec3 c){
 c=max(c,vec3(0));
 // a gentle shoulder preserves the hue of bright edges
 return min(c,vec3(.76))+.24*(1.-exp(-max(vec3(0),c-.76)*4.1667));
}
`

export const skyVertex =
  shared +
  /*glsl*/ `
uniform mat4 inverseVP;
out vec3 ray;
void main(){
 vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);
 vec4 world=inverseVP*vec4(p,1.,1.);
 ray=world.xyz/world.w-eye;
 gl_Position=vec4(p,.99999,1.);
}`
export const skyFragment =
  shared +
  /*glsl*/ `
in vec3 ray;
out vec4 outColor;
void main(){
 vec3 rd=normalize(ray);
 vec2 p=rd.xy*2.35 + vec2(rd.z*.65,.09*sin(clock.x*TAU/720.)) + eye.xy*.013;
 vec2 q=rot(-.39)*p;
 float n=noise(q+T*.011);
 float v=0., a=.52;
 q.y+=.75*n-.28;
 for(int i=0;i<5;i++){
    v+=noise(q)*a;
    q=rot(.59)*q*2.12+vec2(14.,21.);
    a*=.52;
 }
 float haze=exp(-2.*abs(p.y-.36*p.x-.2+.6*(v-.5)));
 vec3 c=fog(rd)*(.25+v*v*1.66);
 float cloud=pow(haze,2.)*smoothstep(.3,.88,v);
 c+=vec3(.14,.064,.30)*cloud;
 c+=light*.27*haze*v*v + fire*pow(v,5.)*.46;
 c+=vec3(.12,.17,.4)*pow(sat(dot(normalize(vec3(-.5,.38,-1.)),rd)),11.);
 // The final bands of the planet reappear as a setting, sliced sun.
 // Its position is projected from the world, so the horizon banks with the eye.
 float dusk=smoothstep(458.,479.,clock.x)*(1.-smoothstep(501.,522.,clock.x));
 if(dusk>.0001){
   vec3 sun=vec3(3.,17.,-1320.)-eye;
   vec2 uv=rd.xy/max(.12,-rd.z)-sun.xy/(-sun.z);
   uv/=43./(-sun.z);
   float radius=length(uv);
   float band=uv.y*8.+.17*sin(uv.x*4.+.45*T)+.08*T;
   float gap=1.-smoothstep(.17,.95,uv.y+1.);
   float slit=smoothstep(.03,.065,abs(fract(band)-.5)-gap*.34);
   vec3 orb=mix(vec3(1.,.017,.27),vec3(1.,.79,.075),smoothstep(-.86,.94,uv.y));
   float halo=exp(-sq((radius-1.)*2.7));
   float rim=exp(-sq((radius-1.)*80.));
   vec3 mist=vec3(.39,.024,.20)*exp(-sq(3.1*rd.y))+.23*vec3(.37,.08,.91)*v;
   vec3 tint=mix(c+mist+orb*(.23*halo+.08*rim),orb+.13*rim,slit*(1.-smoothstep(.991,1.,radius)));
   c=mix(c,tint,dusk);
 }
 // At the comet's waterline the ribbon of stars becomes a wavering ceiling.
 float sea=smoothstep(824.,833.,clock.x)*(1.-smoothstep(936.,958.,clock.x));
 if(sea>0.){
   vec3 sun=normalize(vec3(.26,.65,-.53));
   float rise=sat(.49+.62*rd.y);
   vec2 floorUV=rd.xz/(1.18+rd.y)+.001*eye.xz;
   vec2 lens=rd.xz/(1.28-rd.y)+.001*eye.xz;
   float wobble=noise(lens*6.+.15*T);
   vec2 wave=lens*vec2(16.,32.)+.7*wobble;
   float caustic=pow(1.-abs(noise(wave+.13*T)-noise(wave*1.35-.26*T)),10.);
   float fan=atan(rd.x-.32*rd.y,-rd.z-.18*rd.y);
   vec2 ray=vec2(11.*fan,.08*T);
   float shafts=pow(noise(ray)+.28*noise(ray*3.75),3.);
   float bloom=pow(sat(dot(rd,sun)),5.);
   vec3 seaColor=mix(vec3(.009,.004,.079),vec3(.014,.22,.33),rise*rise);
   seaColor+=vec3(.03,.24,.31)*shafts*(.14+.68*rise);
   seaColor+=vec3(.04,.44,.49)*bloom*(.5+shafts);
   seaColor+=vec3(.14,.66,.68)*caustic*smoothstep(.15,.83,rd.y)*(.24+.54*bloom);
   seaColor+=vec3(.18,.038,.34)*pow(noise(6.*floorUV+T*.034),2.)*(1.-rise);
   c=mix(c,seaColor,sea*.95);
 }
 float day=smoothstep(1080.,1118.,clock.x)*(1.-smoothstep(1242.,1280.,clock.x));
 if(day>0.){
   float stripe=exp(-abs(rd.y+.12*v)*6.);
   float gold=pow(sat(dot(rd,normalize(vec3(-.44,.27,-1)))),6.);
   c+=day*(stripe*vec3(.29,.048,.095)+gold*vec3(.29,.08,.05)+vec3(.055,.016,.105)*v);
 }
 c+=vec3((hash(gl_FragCoord.xy)-.5)*.012);
 outColor=vec4(finishColor(c),1.);
}`

// Mesh parameterisation uses u across a surface, v from root to tip.
// Each primitive is generated from a fixed shared UV lattice.
export const bodyVertex =
  shared +
  /*glsl*/ `
layout(location=0) in vec2 uv;
layout(location=1) in vec4 root;
layout(location=2) in vec4 data;
out vec3 world;
out vec2 st;
flat out vec4 meta;
out float pulse;
out vec3 normal;
vec3 surface(vec2 coord){
 float u=coord.x*2.-1., v=coord.y, f=data.y;
 vec3 p=vec3(root.xy,-wrapZ(root.z));
 float size=root.w;
 float wave=sin(T*.77+f*7.);
 float hit=clock.w;
 pulse=0.;
 st=coord;
 meta=data;
 #if KIND == 0
 // Three whorls rise and roll around an oblique axis. A contraction
 // starts at the ovule and reaches the free hem after 420 ms.
 float h=sqrt(max(0.,sin(PI*v)));
 float r=v*(1.-.10*u*u*v);
 float spiral=data.x+.65*r+.13*sin(r*4.+T*.52+data.x);
 float k=sin(T*.69+f*8.-4.*v);
 pulse=hit*exp(-sq((clock.z-.42*v)*10.));
 float curl=(.36+.087*k)*sin(PI*r)-.21*r*r+.085*sin(7.*r+data.x+T*.4)*r;
 float width=(.305+.085*data.z)*h*(.47+v);
 float folds=(sin(u*9.+v*3.+T*.7+f*9.)*.037+sin(u*23.+v*7.+T)*.009)*h*v;
 vec3 a=vec3(r+.052*wave*v,u*width,curl+.125*u*u*h+.1*u*v*k+folds+.046*pulse);
 a.xy=rot(spiral)*a.xy;
 a.yz=rot(-.46)*a.yz;
 // The lower lobes fold upward to make room for the incoming current.
 if(root.w>7. && root.z<33. && abs(root.x)<1.){
    float lift=1.-smoothstep(1.,24.,abs(eye.z+p.z));
    a.y+=.36*lift*smoothstep(-.06,.56,-a.y);
    a.z-=.21*lift*smoothstep(-.1,.38,-a.y);
 }
 a.xz=rot(.32)*a.xz;
 p+=size*a;
 #elif KIND == 1
 // A hanging lamella unfolds from the canopy into the lower current.
 float side=sign(root.x);
 float t=T*.56+f*12.;
 float w=sin(PI*v);
 pulse=hit*exp(-sq(9.*(clock.z-.32*v)));
 vec3 a=vec3(side*(-.54*v+.20*sin(5.*v+t*.6)+.09*wave+.2*u*u*w),
  -v+.13*u*w+.05*cos(t+7.*v),u*(.24+.12*w)+.16*sin(v*4.+t));
 a.x+=w*(.025*sin(13.*u+7.*v+t)+.008*sin(37.*u-6.*v)+.05*pulse);
 a.y+=.045*sin(u*6.+t)*v*v;
 a.y+=.12*pow(abs(u),3.0)*v*v;
 a.z*=1.-.32*v*v;
 a.xz=rot(data.x)*a.xz;
 float gap=1.-smoothstep(0.,12.,abs(p.z-eye.z));
 a.x+=side*gap*max(0.,4.4-side*(p.x+size*a.x-eye.x))/size;
 p+=size*a;
 #elif KIND == 2
 // The mineral forest grows in asymmetric facets, including a bevel at the tip.
 float phi=TAU*coord.x;
 float g=min(v*1.5,1.)*min(1.,(1.-v)*4.);
 vec3 a=vec3(cos(phi)*g*.119,v,sin(phi)*g*.119);
 a.xz=rot(.37*v+data.x)*a.xz;
 pulse=hit*exp(-sq(10.*(clock.z-.23*v)));
 a.y*=1.+.022*pulse;
 a.xy=rot(data.z)*a.xy;
 a.yz=rot(data.w)*a.yz;
 p+=a*size;
 #elif KIND == 3
 // Pearl. The nucleus has a shallower breathing cycle than the nectar.
 float theta=TAU*coord.x, phi=PI*v;
 float amp=data.w>.5?.06:.53;
 p.xy+=amp*vec2(sin(f*24.+T*.53),cos(T*.61+f*92.));
 pulse=hit;
 p+=size*(1.+.032*wave+.06*hit)*vec3(cos(theta)*sin(phi),cos(phi),sin(theta)*sin(phi));
 #elif KIND == 4
 // Paired swimming lobes. Their leading edges lift before their tails.
 float t=T*1.29+data.y*29.;
 float flight=(clock.x-144.)*TAU/96.;
 float swim=flight*6.+f*26.;
 p.xy+=vec2(2.4*sin(swim+T*.33),1.25*cos(swim*1.5+T*.56));
 p.z+=2.6*cos(swim);
 // The shoal splits around the eye, then curls back into its wake.
 float nearEye=1.-smoothstep(0.,size*2.9+5.,abs(p.z-eye.z));
 float flank=root.x>0.?1.:-1.;
 float clearance=max(0.,size*1.07+1.8-flank*(p.x-eye.x))*(1.-smoothstep(6.,10.,abs(p.x-eye.x)));
 p.x+=nearEye*flank*clearance;
 p.y+=nearEye*(1.9+sin(f*13.));
 float s=abs(u), wing=sin(PI*pow(v,.7));
 pulse=hit*exp(-sq((clock.z-.18*s)*13.));
 float flap=sin(t-2.8*s-3.*v);
 vec3 a=vec3(u*(.025+1.14*wing)*(1.-.48*v),.16*wing+s*(.54*flap-.17+.17*pulse),v*1.9-.81);
 a.z+=.55*s*s+.04*sin(8.*u+t);
 a.y+=.047*sin(12.*u+7.*v+t)*s+.15*sin(t-6.*v)*v*v;
 a.xy=rot(data.z+.34*sin(t*.4))*a.xy;
 a.xz=rot(data.x+.32*cos(swim))*a.xz;
 a.yz=rot(.42+.35*wave)*a.yz;
 p+=a*size;
 #elif KIND == 5
 // Long rolling seabed. All harmonics close exactly after 240 units.
 p.x+=u*46.;
 p.z-=v*size;
 float w=-TAU*p.z/240.;
 float b=sin(p.x*.23+w*7.+.23*T)+.66*cos(p.x*.39-w*11.-.16*T);
 p.y+=2.2*b+1.6*sin(w*5.)+.35*sin(p.x*1.8+w*24.+b*2.);
 p.y+=.24*abs(p.x);
 st=vec2(p.x,p.z);
 #endif
 return p;
}
void main() {
 float depth=wrapZ(root.z)+eye.z;
 if(depth< -24. || depth>101.){gl_Position=vec4(0.,0.,2.,1.);return;}
 #if KIND == 0 || KIND == 1 || KIND == 4
 // Differentiate the deformed patch, not each screen-space triangle.
 vec2 q=clamp(uv,.002,.998);
 vec3 a=surface(q), b=surface(q+vec2(.001,0)), c=surface(q+vec2(0,.001));
 normal=normalize(cross(b-a,c-a));
 #elif KIND == 3
 normal=vec3(cos(TAU*uv.x)*sin(PI*uv.y),cos(PI*uv.y),sin(TAU*uv.x)*sin(PI*uv.y));
 #else
 normal=vec3(0.);
 #endif
 world=surface(uv);
 gl_Position=vp*vec4(world,1.);
}`

export const bodyFragment =
  shared +
  /*glsl*/ `
in vec3 world;
in vec2 st;
flat in vec4 meta;
in float pulse;
in vec3 normal;
out vec4 outColor;
float pattern(float s,float limit){return smoothstep(limit,1.,.5+.5*cos(s));}
void main(){
 vec3 view=eye-world;
 float dist=length(view);
 vec3 V=view/dist;
 #if KIND == 2 || KIND == 5
 vec3 N=normalize(cross(dFdx(world),dFdy(world)));
 #else
 vec3 N=normalize(normal);
 #endif
 if(dot(N,V)<0.) N=-N;
 float fr=pow(1.-sat(dot(V,N)),2.);
 vec3 R=reflect(-V,N);
 vec3 L=normalize(vec3(-.48,.78,.46));
 float sheen=pow(sat(dot(R,L)),16.)+.42*pow(sat(dot(R,normalize(vec3(.64,.02,-.7)))),24.);
 float diff=.5+.5*dot(L,N);
 float x=st.x,y=st.y;
 float seed=meta.y;
 vec3 c=vec3(0.);
 #if KIND == 0 || KIND == 1 || KIND == 4
 float u=2.*x-1.;
 float rib=u;
 float phase=seed*19.+.42*T;
 float wave=sin(9.*y+phase+u*4.);
 float border=min(min(x,1.-x),min(y,1.-y));
 float edge=1.-smoothstep(.0,.014+fwidth(border),border);
 #if KIND == 4
 rib=abs(u);
 float field=3.1*pow(rib,.8)+1.2*sin(5.*y+tanh(u*u))-.47*T;
 float film=.5+.5*sin(field+1.9*R.y);
 vec3 core=mix(vec3(.065,.023,.20),deep*1.6,film);
 vec3 base=mix(light,vec3(.34,.21,1.),.5+.5*sin(seed*18.+y*4.+u*u));
 vec3 tip=mix(fire,light,.4+ .36*sin(seed*9.));
 float vein=abs(u)*14.+y*4.+.72*wave;
 float spine=exp(-abs(u)*43.);
 #else
 float film=.5+.5*sin(6.7*y+seed*3.+wave*.43+R.y*3.+R.x*1.6+.38*sin(T));
 vec3 core=deep*.65;
 vec3 base=mix(light,vec3(.23,.075,.78),film*.93);
 vec3 tip=mix(fire,light,film*film*.68);
 float vein=13.*u+1.3*sin(6.*y+u*4.+phase)+u*y*3.;
 float spine=exp(-abs(u+.09*wave)*64.);
 #endif
 float lobe=.5+.5*sin(vein*1.45);
 float fibres=pattern(vein*16.+2.*wave,.71)*(1.-smoothstep(.3,2.,fwidth(vein*16.)));
 float veins=pattern(vein*2.,.96);
 float arc=.5+.5*cos(y*31.+4.*wave+2.*u+T);
 float glaze=.24+.64*diff*diff+.27*lobe+.12*arc+.23*fr;
 c=mix(core,base*(.44+.23*film),glaze);
 c=mix(c,tip*(.4+.6*glaze),.65*smoothstep(.54,1.,y)+.18*lobe);
 c+=vec3(.48,.65,1.)*sheen*.87+base*(.08*fibres+.09*veins+.29*fr);
 c+=tip*(.68*edge+.37*spine+.25*pow(arc,9.)*lobe+.4*pulse);
 c+=mix(light,vec3(1.,.79,.55),.45)*pulse*.33;
 float filigree=pattern(vein*4.8+1.7*arc+wave,.93)*(1.-smoothstep(.8,2.4,fwidth(vein*4.8)));
 float sweep=pow(.5+.5*cos(y*12.-T*1.6+seed*9.+.5*wave),5.);
 c*=.81+.14*lobe;
 c+=.16*sound.x*base*lobe+(.38*tip+.15*light)*filigree*(.18+.82*sweep);
 c+=vec3(.96,.75,.45)*pow(fr,4.)*sq(lobe)*.42;
 c+=.26*light*fr*arc+.20*tip*sweep*lobe;
 #if KIND == 0
 c=mix(c,vec3(1.,.21,.07)*(.62+.16*lobe)+.44*vec3(1.,.72,.16)*veins,exp(-y*7.));
 #elif KIND == 4
 float spots=length(vec2((rib-.71)*6.,(y-.36)*9.));
 c+=tip*(spine*.65+.64*pattern(vein*1.5,.84)*pow(rib,2.));
 c=mix(c,deep*.78,.69*(1.-smoothstep(.6,.9,spots)));
 c+=vec3(1.,.72,.20)*exp(-sq((spots-.82)*9.))*.66;
 #endif
 #elif KIND == 2
 float shards=abs(fract(x*6.+.84*R.y+seed+.3*R.x)-.5)*2.;
 float layer=fract(y*2.+.72*R.y+R.x*.4+seed+.23*shards);
 float fireline=exp(-abs(shards-.13)*12.)*pow(y,2.);
 float facets=abs(fract(x*6.)-.5)*2.;
 float line=smoothstep(.935,.995,facets);
 float flame=pow(y,4.)+pulse*.46;
 vec3 split=mix(light,fire,smoothstep(.27,.75,layer));
 c=deep*.49 + light*(.02+diff*diff*.22+fr*.25);
 c+=split*(.33*sq(layer)*y+.25*line+.33*flame+.22*sheen);
 c+=vec3(.66,.91,1.)*(line*.14+sheen*.58+pow(layer,15.)*.25)*y;
 c*=.46+.47*shards;
 float caustic=.5+.5*sin(18.*y+4.*shards+.84*T+R.y*4.);
 c+=light*(fireline*.68+.2*pow(caustic,5.)*shards+.09*sq(layer));
 c+=mix(fire,vec3(.22,.40,1.),shards)*pow(y,9.)*(.84+sound.y);
 c+=fire*.35*pulse+vec3(.33,.9,1.)*pow(layer,19.)*shards*.64;
 #elif KIND == 3
 float glow=pow(sat(dot(R,normalize(vec3(.3,-.6,.7)))),9.);
 vec3 b=mix(light,fire,sat(seed*1.6));
 c=deep*.36+b*(.09+fr*.83+glow*.84)+vec3(.9,.95,1.)*sheen*1.3;
 c+=b*pulse*.32;
 float caustic=.5+.5*sin(5.*R.y+sin(R.x*3.+T*.7)*3.+T*.21);
 c+=b*(.25*caustic+.28*pow(caustic,4.))+.16*light*pow(1.-caustic,6.);
 c+=vec3(1.,.68,.22)*pow(fr,3.)*.8;
 if(meta.w>.5) {
    float bands=.5+.5*sin(R.y*14.+sin(6.*R.x+T*.6)*2.-T*.74);
    c+=fire*(.33+.63*bands*bands+.65*fr)+vec3(1.,.52,.11)*(.34+glow+.39*caustic);
 }
 #elif KIND == 5
 float layer=sin(world.y*3.+.5*T);
 c=deep*(.14+.55*diff)+light*(.05*layer+.16*sheen+.09*fr)*diff;
 c+=fire*.12*pow(.5+.5*layer,8.)*diff;
 #endif
 #if KIND == 0 || KIND == 1 || KIND == 2 || KIND == 4
 float lum=dot(c,vec3(.27,.58,.15));
 c=mix(vec3(lum),c,1.35);
 float glowLine=exp(-sq(19.*(fract(2.9*y+.27*R.x+seed-.13*T)-.5)));
 c+=prism(.48+.44*y+.18*seed+.11*R.y)*(.24*glowLine+.28*fr);
 #endif
 float haze=smoothstep(6.,65.,dist);
 c=mix(c,fog(-V),haze);
 float alpha=1.-smoothstep(54.,79.,dist);
 #if KIND == 0 || KIND == 1 || KIND == 4
 alpha*=.89+.11*max(fr,edge);
 #endif
 if(alpha<.001) discard;
 outColor=vec4(finishColor(c),alpha);
}`

export const moteVertex =
  shared +
  /*glsl*/ `
layout(location=0) in vec2 uv;
layout(location=1) in vec4 root;
layout(location=2) in vec4 data;
uniform vec2 viewport;
out vec2 st;
out vec3 dye;
out float opacity;
void main(){
 float f=data.y;
 vec3 p=vec3(root.xy,-wrapZ(root.z));
 float t=T*.64+21.*f;
 float amp=data.w>.5?.06:.53;
 if(data.z<.5) p.z=eye.z-(mod(root.z*.9375+eye.z+95.,225.)-95.);
 if(data.z>.5) {
    p.xy+=amp*vec2(sin(f*24.+T*.53),cos(T*.61+f*92.));
 } else {
    p+=vec3(cos(t*.57),sin(t),sin(t*.53))*(.6+f);
 }
 float d=distance(p,eye);
 st=2.*uv-1.;
 gl_Position=vp*vec4(p,1.);
 float sz=root.w;
 gl_Position.xy+=st*vec2(viewport.y/viewport.x,1.)*max(sz,3.8*d/viewport.y);
 float intensity=data.z>.5 ? .47+.17*clock.w : .50+.30*sin(t*2.)+.22*sound.y;
 opacity=(1.-smoothstep(37.,70.,d))*intensity*smoothstep(.22,1.,d);
 dye=mix(light,fire,sat(f*1.6));
 if(data.z<.5) dye+=vec3(.27);
}`
export const moteFragment =
  shared +
  /*glsl*/ `
in vec2 st;
in vec3 dye;
in float opacity;
out vec4 outColor;
void main(){
 float r=dot(st,st);
 float a=exp(-5.*r)*.36+exp(-39.*r)*1.5;
 outColor=vec4(dye,opacity*a);
}`
