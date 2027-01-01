// All shading. One small lighting model for everything: a soft key with its own shadow map, sky and floor light, a fill and a rim, and shadows where limbs
// come close to each other and to the floor. Skin, cotton, rubber and iron are drawn from the position in the bind pose, so there are no textures at all.
import { ShaderMaterial, GLSL3, Vector2, Vector3, Vector4, Color, Matrix4, DoubleSide } from 'three';
export const CAPS = 13;
const shared = /* glsl */`
precision highp float; precision highp int; precision highp sampler2DShadow;
float hash(vec3 p){p=fract(p*.3183099+vec3(.1,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float ss(float a,float b,float x){return smoothstep(a,b,x);}
// how the cloth lies. P: bind pose in decimetres, q: how much it is squashed here. Returns decimetres
float folds(vec3 P,float q,float part){
  float x=abs(P.x),n1=noise(P*1.35+7.*step(0.,P.x)),n2=noise(P*.8+31.);
  if(part==5.){
    float arm=ss(1.75,2.15,x)*ss(2.,3.,P.y),a=atan(P.x,P.z+.35),low=ss(4.6,1.2,P.y);
    float h=sin(a*8.+P.y*(.9+.5*sign(P.x)*n2)+5.*n1)*.030*low*(1.-arm);
    h+=sin((P.y*1.2+x*2.1)*2.3+4.5*n1)*.022*ss(5.4,4.2,abs(P.y-4.6)+4.2)*ss(.7,1.5,x)*(1.-arm);
    h+=sin((x*.75-P.y*.95)*3.4+P.z*2.4+4.*n1)*.026*arm;
    float s=clamp(q*2.6-.12,0.,1.),r=1.-abs(sin(P.y*3.1+2.6*n1+.5*sin(a*2.)));
    return h+s*(1.-arm)*.115*(r*r-.34)+s*arm*.07*(1.-abs(sin((x*.75-P.y*.95)*4.5+3.*n1))-.4);
  }
  float s=clamp(q*2.2-.1,0.,1.),t=P.y+x*.25;
  return sin(t*3.2+P.z*1.6+5.*n1)*.020+sin(atan(x-1.15,P.z)*4.+P.y*.8+4.*n2)*.026*ss(.4,-2.,P.y)+s*.075*(1.-abs(sin(t*3.6+3.*n1))-.42);
}`;
const caps = `uniform float flipX;uniform vec4 capA[${CAPS}],capB[${CAPS}];`;
const occl = /* glsl */`
float limbs(vec3 p,vec3 n,float me){float o=1.;for(int i=0;i<${CAPS};i++){if(abs(float(i)-me)<.5)continue;vec3 a=capA[i].xyz,b=capB[i].xyz-a,v=p-a;float r=capA[i].w,t=clamp(dot(v,b)/max(dot(b,b),1e-5),0.,1.);v=b*t-v;float d=length(v),k=r/max(d,r*.8);o*=1.-.62*max(0.,dot(n,v/max(d,1e-4))+.12)/1.12*k*k*ss(r*5.,r*1.5,d);}return o;}`;
const bendGL = /* glsl */`
uniform highp sampler2D nodes;uniform float uBlink,bench,cloth;uniform vec2 benchZ;uniform vec3 wall;uniform vec3 shank[4];
in vec4 ni,nw;in vec3 blink;in float part;
void bend(inout vec3 p,inout vec3 n,out float q){
  p+=blink*uBlink;mat3x4 m=mat3x4(0.);q=0.;
  for(int i=0;i<4;i++){float w=nw[i];if(w<=0.)continue;int k=int(ni[i]+.5),x=(k%128)*4,y=k/128;m[0]+=w*texelFetch(nodes,ivec2(x,y),0);m[1]+=w*texelFetch(nodes,ivec2(x+1,y),0);m[2]+=w*texelFetch(nodes,ivec2(x+2,y),0);q+=w*texelFetch(nodes,ivec2(x+3,y),0).x;}
  vec3 r=p;p=vec4(p,1.)*m;n=normalize(n*mat3(m[0].xyz,m[1].xyz,m[2].xyz));
  if(part==5.||part==6.)p+=n*folds(r*10.-vec3(0.,8.4,0.),q,part)*.1*cloth;
  if(part==6.)for(int i=0;i<4;i+=2){vec3 k=shank[i],d=shank[i+1]-k;float t=dot(p-k,d)/dot(d,d);if(t>.02&&t<.8){vec3 e=p-k-t*d;float l=max(length(e),1e-5),R=.068*min(1.,(t-.02)/.12);if(l<R)p+=e*(R/l-1.);}}
  float fl=bench>0.&&p.z>benchZ.x&&p.z<benchZ.y?bench:0.;if(p.y<fl)p.y=fl+(p.y-fl)*.02;
  if(wall.x>-.5){int a=int(wall.x+.5);float e=(p[a]-wall.z)*wall.y;if(e<0.)p[a]=wall.z+wall.y*e*.02;}
}`;
const vert = body => /* glsl */`${shared}${body ? caps + bendGL + occl : ''}
uniform mat4 sun;out vec3 vW,vN,vR;out vec4 vD;out float vQ;out vec3 vS;flat out float vP;
${body ? 'in vec3 aux;in float limb;' : 'in vec3 tint;'}
void main(){
  vec3 p=position,n=normal;vR=position;vQ=0.;
  ${body ? 'bend(p,n,vQ);vD=vec4(aux.x,aux.yz*.635,limbs(p,n,limb)*(1.-.5*max(0.,-n.y)*exp(-max(p.y,0.)*6.)));vP=part;' : 'vD=vec4(1.,0.,0.,1.);vP=tint.x;'}
  vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vN=mat3(modelMatrix)*n;vec4 s=sun*vec4(vW+normalize(vN)*.006,1.);vS=s.xyz/s.w*.5+.5;gl_Position=projectionMatrix*viewMatrix*w;
}`;
const light = /* glsl */`
uniform vec3 eye,keyD,keyC,sky,low,fillD,fillC,rimD,rimC;uniform float expo,taps,texel,soft;uniform sampler2DShadow shade;
in vec3 vW,vN,vR,vS;in vec4 vD;in float vQ;flat in float vP;out vec4 outC;
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float sunlit(vec3 s,float r){
  if(any(greaterThan(abs(s-.5),vec3(.4995))))return 1.;float a=ign(gl_FragCoord.xy)*6.2832,o=0.;int n=int(taps);
  for(int i=0;i<n;i++){float q=sqrt((float(i)+.5)/taps),t=float(i)*2.39996+a;o+=texture(shade,vec3(s.xy+vec2(cos(t),sin(t))*q*r*texel,s.z-.0011-q*r*.00006));}return o/taps;
}
vec3 bump(vec3 N,float h){vec3 x=dFdx(vW),y=dFdy(vW),a=cross(y,N),b=cross(N,x);float d=dot(x,a);vec3 g=sign(d)*(dFdx(h)*a+dFdy(h)*b);return normalize(abs(d)*N-g);}
vec3 film(vec3 x){x*=expo;vec3 y=clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);return mix(vec3(dot(y,vec3(.2126,.7152,.0722))),y,.86);}
vec3 srgb(vec3 c){return mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));}
// A: colour, r: roughness, f: reflectance, w: how far light creeps round an edge, per colour, fz: fuzz of cotton
vec3 lit(vec3 N,vec3 A,float r,float f,vec3 w,float fz,float ao,float sh){
  vec3 V=normalize(eye-vW),H=normalize(V+keyD);float nl=dot(N,keyD),nv=max(dot(N,V),.02),nh=max(dot(N,H),0.),vh=max(dot(V,H),0.),a=r*r,a2=a*a,d=nh*nh*(a2-1.)+1.,k=a*.5+.06,fr=pow(1.-nv,4.);
  vec3 df=clamp((vec3(nl)+w)/((1.+w)*(1.+w)),0.,1.),c=df*keyC*mix(sh,1.,.0)+vec3(w.r*.35,w.g*.2,w.b*.1)*keyC*ss(-.5,.15,nl)*ss(.45,.0,nl)*sh;
  float sp=a2/(3.14159*d*d)*(f+(1.-f)*pow(1.-vh,5.))/(4.*mix(max(nl,0.),1.,k)*mix(nv,1.,k)+.02)*max(nl,0.);
  vec3 o3=mix(vec3(ao),vec3(1.),A*.45*(1.-ao)*2.);vec3 amb=mix(low,sky,N.y*.5+.5)*o3,R=reflect(-V,N);
  vec3 o=A*(c+amb+fillC*max(0.,dot(N,fillD)*.7+.3)*o3)+sp*keyC*sh*ao+(f+(1.-r)*.35*fr)*mix(low,sky,ss(-.25,.5,R.y))*ao*(1.-.55*r);
  float e=pow(1.-nv,2.6);return o+rimC*e*max(0.,dot(N,rimD)*.75+.25)*(A*.75+.06)*ao+fz*A*e*(sky+keyC*max(nl+.3,0.)*sh*.4);
}`;
const bodyF = /* glsl */`${shared}${light}
uniform vec3 eyeC,eyeR;uniform vec2 gaze;uniform float fine;
uniform vec4 foot;
float shirtSeam(vec3 P,float x){float s=9.;if(P.y>4.3)s=abs(x-(1.66+.10*ss(4.2,6.2,P.y)-.16*ss(5.7,6.4,P.y)));if(P.y<4.5&&x>.8)s=min(s,abs(P.z-.02+.04*ss(.4,2.2,P.y)-.07*ss(3.4,4.5,P.y)));if(P.y>5.5&&x>.5&&x<1.62)s=min(s,abs(P.z+.02));return s;}
float shortSeam(vec3 P,float x){float s=x<1.15&&P.y>-.35?x:9.;if(x>1.25)s=min(s,abs(P.z-.03+.016*P.y));return s;}
vec3 col(int h){vec3 c=vec3(float((h>>16)&255),float((h>>8)&255),float(h&255))/255.;return c*(c*(c*.305306011+.682171111)+.012522878);}
void main(){
  vec3 P=vR*10.-vec3(0.,8.4,0.),N=normalize(vN),w=vec3(.02),A;if(!gl_FrontFacing)N=-N;float x=abs(P.x),r=.9,f=.03,fz=0.,h=0.,px=length(fwidth(P)),mic=fine*ss(.022,.006,px),lo=ss(.05,.016,px),ao=vD.x*vD.w,sh=1.,d1=vD.y,d2=vD.z;
  if(vP==0.){ // skin
    float t=noise(P*2.3)*.7+noise(P*7.)*.3,hd=ss(7.1,7.5,P.y)*ss(.9,.75,x*.72);A=mix(col(0xb07c5b),col(0xa26f50),t*.6);A=mix(A,col(0xa45d48),d2*.95*(.75+.5*t));
    w=vec3(.30,.15,.10);r=.54+.1*t;f=.035;h=(noise(P*30.)-.5)*.0012*mic+(noise(P*90.)-.5)*.0009*mic;
    if(hd>0.){
      float jaw=ss(8.02,7.72,P.y-.35*ss(.25,.62,x)+.35*ss(.5,-.1,P.z))*ss(7.28,7.5,P.y)*ss(.05,.35,P.z)+.8*ss(.13,.03,abs(P.y-7.775))*ss(.34,.2,x)*ss(1.2,1.35,P.z);
      A=mix(A,A*vec3(.80,.79,.82),clamp(jaw,0.,1.)*(.62+.35*noise(P*48.)*mic));
      // lips, a soft edge and a dark line between them
      vec2 l=vec2(x/.255,P.y-MOUTH-.036*x*x/.065);float lp=l.y>0.?.070*(1.-l.x*l.x)+.012*cos(x*24.)-l.y:.092*(1.-l.x*l.x)+l.y;lp=mix(-.1,lp,ss(1.,1.1,P.z));
      A=mix(A,mix(col(0x944c3b),col(0xa65b47),ss(.0,-.05,l.y)),ss(-.012,.022,lp)*.72);r=mix(r,.38,ss(0.,.02,lp));A*=1.-.55*ss(.016,.002,abs(l.y+.004))*ss(1.02,.86,l.x)*ss(1.,1.1,P.z);
      // brows: short strokes that follow the arch
      float u=(x-BX0)/BXL,by=BY0+BARC*sin(3.14159*clamp(u*.74+.04,0.,1.))-.018*u,bm=ss(-.05,.10,u)*ss(1.05,.80,u),bw=.066*(1.-.50*u),bs=noise(vec3((x-(P.y-by)*.8)*70.,(P.y-by)*16.,2.)),b=ss(1.15,.35,abs(P.y-by)/bw+(bs-.5)*.62)*bm*ss(.8,.95,P.z);
      A=mix(A,col(0x2e1f16),clamp(b,0.,1.)*.90);
      // lids: a little darker and redder round the eye
      vec2 e=(vec2(x,P.y)-eyeC.xy)/vec2(.27,.20);A*=mix(vec3(1.),vec3(.80,.70,.68),ss(1.25,.55,length(e))*ss(.85,1.05,P.z)*.7);
      // clipped hair at the sides, thinning out to nothing
      float g=d1+(noise(P*7.)-.5)*.06,st=noise(P*vec3(46.,20.,46.)),k=ss(-.02,.42,g)*.86+.16*ss(.0,.06,g),ears=ss(.030,-.02,length((vec2(P.z,P.y)-vec2(.42,8.03))/vec2(1.,1.5))-.22)*ss(.62,.72,x);
      k=max(k*ss(1.35,.75,P.z)*(1.-ss(.55,.78,P.z)*ss(8.5,8.3,P.y)),ss(-.05,.07,g)*ss(.6,.9,P.z)*ss(8.55,8.66,P.y)*.8);k*=1.-ears;A=mix(A,mix(col(0x4a3527),col(0x2c1e16),st),clamp(k*(.72+.55*st),0.,.94));h+=k*(st-.5)*.006*mic;w*=1.-k;
    }
  }else if(vP==1.){ // hair
    float s=noise(vec3(P.x*34.+noise(P*2.2)*7.,P.y*6.,P.z*6.)),e=d1+(noise(vec3(P.x*60.+P.y*9.,P.y*9.,P.z*14.))-.5)*.075+(noise(P*5.)-.5)*.10;if(e<.008)discard;float k=clamp(d2/.6,0.,1.);
    A=mix(col(0x1f1510),col(0x4b3526),.20+.42*k+.38*s);A*=.55+.6*k;r=.50;f=.045;h=(s-.5)*.020*fine;ao*=.55+.5*k;w=vec3(.06);
  }else if(vP==2.||vP==3.){ // eyes: painted from the direction on the eyeball
    vec3 q=vec3(P.x-sign(P.x)*eyeC.x,P.y-eyeC.y,P.z-eyeC.z)/eyeR;q=normalize(q);vec3 g=normalize(vec3(gaze,1.));float c=dot(q,g),a=acos(clamp(c,-1.,1.)),z=max(fwidth(a),.004),R=.475;vec3 t=normalize(q-g*c);float an=atan(t.y,t.x),ray=noise(vec3(an*9.,a*5.,1.))*.6+noise(vec3(an*26.,a*4.,4.))*.4;
    A=mix(col(0xe9e2da),col(0xd6b3a4),ss(.75,1.25,a)*.8);vec3 ir=mix(col(0x6d4c2c),col(0x3b2817),ss(.16,.46,a));ir*=.72+.75*ray;ir*=mix(1.,.34,ss(.37,.47,a));ir=mix(vec3(.004),ir,ss(.175-z,.19+z,a));A=mix(ir,A,ss(R-z*1.2-.02,R+z*1.2+.02,a));
    float lid=ss(.62,-.12,q.y);A*=.34+.66*lid;ao=.35+.65*lid;r=.12;f=.035;w=vec3(.15,.08,.06);
    vec3 C=film(lit(N,A,.35,.02,w,0.,ao,1.)),L=normalize(eye-vW+normalize(keyD)*length(eye-vW)*.55);float hl=ss(.985,.993,dot(normalize(N),L));outC=vec4(srgb(mix(C,vec3(1.),hl*.92)),1.);return;
  }else if(vP==4.){ // sock
    float an=atan(P.z-.2,x-1.95);A=col(0xe6e3dc);h=sin(an*46.)*.006*ss(.05,.0,px)*fine+(noise(P*60.)-.5)*.004*mic;A*=1.-.10*ss(.0,-.8,sin(an*46.));A*=1.-.25*ss(.03,.0,abs(d1-.34))*step(0.,d1);fz=.18;
  }else if(vP==5.){ // cotton T-shirt
    d2=shirtSeam(P,x);float in_=step(d1,-.2),kn=noise(P*vec3(95.,110.,95.))*.6+noise(P*170.)*.4,me=noise(P*17.)*.5+noise(P*41.)*.5;A=mix(col(0x44697f),col(0x527a91),me);A*=.95+.10*kn*mic+.05*(1.-mic);
    h=folds(P,vQ,5.);h+=(kn-.5)*.0035*mic;float ne=step(5.9,P.y)*ss(2.,1.3,x),rib=ne*ss(.205,.19,d1)*step(-.1,d1);
    h+=rib*(.022+sin(atan(P.x,P.z-.1)*95.)*.004*ss(.035,.0,px));A*=1.-.07*rib;float ed=mix(d1-.17,d1-.205,ne),s=abs(ed);A*=1.-.26*ss(.016,.004,s)*(1.-in_)*mix(.7,.55+.45*step(.38,fract((P.y+P.x+P.z)*5.5)),lo);h-=.012*lo*ss(.03,.0,s)*(1.-in_);
    float sm=ss(.030,.0,d2)*(1.-rib)*step(.05,d1);h-=sm*.020*lo;A*=1.-.24*ss(.014+px*.6,.002,d2)*(1.-rib)*step(.05,d1);h+=sin((P.y-x)*11.)*.006*ss(.35,.03,d2);
    A*=1.-.35*in_;ao*=1.-.3*in_;fz=.32;w=vec3(.10,.10,.12);
  }else if(vP==6.){ // shorts
    d2=shortSeam(P,x);float in_=step(d1,-.2),tw=sin((P.x+P.z)*55.+P.y*110.);A=mix(col(0x565b60),col(0x646a70),noise(P*vec3(20.,60.,20.)));A*=.97+.05*tw*mic;h=folds(P,vQ,6.)+tw*.002*mic;
    float s=min(abs(d1-.19),abs(d1-.225));A*=1.-.28*ss(.014,.003,s)*(1.-in_)*mix(.7,.5+.5*step(.4,fract((P.x+P.z)*6.)),lo);h-=.010*lo*ss(.03,0.,abs(d1-.2))*(1.-in_);h-=.018*lo*ss(.03,0.,d2);A*=1.-.26*ss(.014+px*.6,.002,d2)*step(.05,d1);
    A*=1.-.30*in_;ao*=1.-.25*in_;fz=.16;w=vec3(.05);
  }else if(vP==9.){A=col(0x2a1b14);r=.7;
  }else{ // trainers
    float lace=step(.6,d1),zl=d2*4.,xl=(x-foot.x)*cos(foot.z)-(P.z-foot.y)*sin(foot.z)-foot.w;d2=min(min(abs(length(vec2(max(abs(xl)-.27,0.),max(max(.40-zl,zl-1.16),0.)))-.06)+9.*step(P.y,-7.95),abs(zl-1.52+.9*xl*xl)),abs(zl+.28-.25*(P.y+7.8)));if(lace>.5){A=col(0xe9e6df);h=sin((P.x*3.+P.z*9.)*22.)*.004*mic;fz=.2;}
    else if(d1<0.){float y=d1;A=col(0xe7e4dc);r=.72;h=-.020*lo*ss(.022,.006,abs(y+.075));A*=1.-.28*lo*ss(.018,.004,abs(y+.075));A=mix(A,col(0x4a5056),ss(px*.8+.002,-px*.8-.002,P.y+8.375-.13*ss(.9,1.9,P.z)));A*=.94+.1*noise(P*30.);}
    else{float ms=noise(P*52.);A=mix(col(0x39444e),col(0x48545f),ms);h=(ms-.5)*.006*mic+(noise(P*vec3(40.,120.,40.))-.5)*.004*mic;A*=.93+.14*ms*mic;
      h-=.020*lo*ss(.030,.0,d2);A*=1.-.35*ss(.016,.003,abs(d2-.004));A*=1.-.22*ss(.010,.002,abs(d2-.042))*step(.42,fract((P.x+P.y+P.z)*7.5));A*=1.-.4*ss(.05,.0,d1);h-=.02*lo*ss(.04,0.,d1);r=.78;fz=.10;}
  }
  N=bump(N,h*.1);sh=sunlit(vS,soft);sh=min(sh,1.);outC=vec4(srgb(film(lit(N,A,r,f,w,fz,ao,sh))),1.);
}`;
const propF = /* glsl */`${shared}${light}${caps}${occl}
uniform vec3 base;uniform float kind,rough,fine;
void main(){
  vec3 N=normalize(vN),A=base,P=vR*10.;float r=rough,f=.035,h=0.,px=length(fwidth(P)),mic=fine*ss(.03,.006,px),ao=1.;
  if(kind==1.){ // powder-coated iron, the lettering a touch lighter where hands have polished it
    float g=noise(P*95.)*.55+noise(P*190.)*.45;h=(g-.5)*.0075*mic;A*=.90+.2*g*mic+.10*(1.-mic);r=.50+.14*g;f=.045;if(vP>1.5){A=A*1.9+.012;h*=.4;r=.42;}ao=.55+.45*ss(-2.32,-1.6,P.y);
  }else{ao=limbs(vW*vec3(flipX,1.,1.),N*vec3(flipX,1.,1.),-1.);if(kind==2.){h=(noise(P*42.)-.5)*.010*mic;A*=.96+.08*noise(P*42.)*mic;}if(kind==3.){float g=noise(vec3(P.x*.9,P.y*9.,P.z*9.)+noise(P*.7)*3.);A*=.84+.26*g;}}
  float sh=sunlit(vS,soft);outC=vec4(srgb(film(lit(bump(N,h*.1),A,r,f,vec3(.02),0.,ao,sh))),1.);
}`;
const groundF = /* glsl */`${shared}${light}${caps}${occl}
uniform float deep,glowA;uniform vec3 glowC,mid;uniform float size;
void main(){
  float sh=1.-sunlit(vS,soft*1.35),o=1.-limbs(vec3(vW.x*flipX,vW.y+.004,vW.z),vec3(0.,1.,0.),-1.),d=length((vW.xz-mid.xz)/size),e=ss(1.,.55,d);o=1.-(1.-o*.95)*(1.-sh*.62*max(keyD.y,.3));float a=clamp(o*deep,0.,1.)*e,g=glowA*pow(max(0.,1.-d),1.4);
  float t=a+g*(1.-a);t=max(0.,t+(ign(gl_FragCoord.xy)-.5)/200.*step(.002,t));outC=vec4(glowC*g*(1.-a)/max(t,1e-4),t);
}`;
const depthV = body => `${shared}${body ? caps + bendGL : ''}void main(){vec3 p=position,n=normal;${body ? 'float q;bend(p,n,q);' : ''}gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(p,1.);}`;
const V = v => ({ value: v });
export class Shades {
  constructor(meta) {
    const e = meta.eye[0].map((x, i) => x * 10 - (i === 1 ? 8.4 : 0)), m = meta.mouth * 10 - 8.4;
    this.u = { eye: V(new Vector3()), keyD: V(new Vector3(0, 1, 0)), keyC: V(new Color()), sky: V(new Color()), low: V(new Color()), fillD: V(new Vector3()), fillC: V(new Color()), rimD: V(new Vector3()), rimC: V(new Color()), expo: V(1), taps: V(12), texel: V(1 / 1024), soft: V(7), shade: V(null), sun: V(new Matrix4()), fine: V(1),
      nodes: V(null), uBlink: V(0), bench: V(0), flipX: V(1), cloth: V(1), benchZ: V(new Vector2()), wall: V(new Vector3(-1, 1, 0)), shank: V([0, 1, 2, 3].map(() => new Vector3(9, 9, 9))), capA: V(Array.from({ length: CAPS }, () => new Vector4(0, -9, 0, .01))), capB: V(Array.from({ length: CAPS }, () => new Vector4(0, -9, 0, 0))), eyeC: V(new Vector3(...e)), eyeR: V(new Vector3(...meta.eye[1].map(x => x * 10))), gaze: V(new Vector2()), foot: V(new Vector4(...meta.shoe)) };
    const fix = s => s.replaceAll('MOUTH', m.toFixed(4)).replaceAll('BX0', '.125').replaceAll('BXL', '.44').replaceAll('BY0', (e[1] + .222).toFixed(4)).replaceAll('BARC', '.060');
    const mk = (v, f, u = {}, o = {}) => new ShaderMaterial({ glslVersion: GLSL3, vertexShader: v, fragmentShader: fix(f), uniforms: { ...this.u, ...u }, ...o });
    this.body = mk(vert(true), bodyF, {}, { side: DoubleSide }); this.prop = (base, kind, rough) => mk(vert(false), propF, { base: V(new Color(base)), kind: V(kind), rough: V(rough) });
    this.ground = mk(vert(false), groundF, { deep: V(.5), glowA: V(.4), glowC: V(new Color(1, 1, 1)), mid: V(new Vector3()), size: V(1.4) }, { transparent: true, depthWrite: false });
    const none = `${shared}void main(){}`; this.depthBody = mk(depthV(true), none, {}, { side: DoubleSide, colorWrite: false }); this.depth = mk(depthV(false), none, {}, { colorWrite: false });
  }
  theme(dark) {
    const u = this.u, c = (k, h, s) => u[k].value.set(h).multiplyScalar(s);
    if (dark) { c('keyC', '#ffeedd', 2.05); c('sky', '#dfe9f5', .78); c('low', '#8d8a88', .55); c('fillC', '#cfe0f5', .32); c('rimC', '#e2eeff', 1.9); u.expo.value = .66; this.ground.uniforms.deep.value = .85; this.ground.uniforms.glowA.value = .30; this.ground.uniforms.glowC.value.set('#5d6669'); }
    else { c('keyC', '#fff1e0', 2.15); c('sky', '#eef3f8', .95); c('low', '#b9ada2', .72); c('fillC', '#e3ecf7', .34); c('rimC', '#ffffff', .55); u.expo.value = .66; this.ground.uniforms.deep.value = .50; this.ground.uniforms.glowA.value = .38; this.ground.uniforms.glowC.value.set('#ffffff'); }
  }
}
