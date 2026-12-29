// The solid world: one mesh a stage, one shader. Every surface is painted per pixel from its own position.
import { TRI_FN } from './shaders.js';
export const GROUND_VS = `layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec4 aA;layout(location=3) in vec4 aB;uniform mat4 uVP,uVPn,uPVP;out vec3 vP,vN;out vec4 vA,vB,vC,vQ;
void main(){vP=aP;vN=aN;vA=aA;vB=aB;gl_Position=uVP*vec4(aP,1.);vC=uVPn*vec4(aP,1.);vQ=uPVP*vec4(aP,1.);}`;
export const GSHADOW_VS = `layout(location=0) in vec3 aP;uniform mat4 uVP;void main(){gl_Position=uVP*vec4(aP,1.);}`;
export const GSHADOW_FS = `void main(){}`;
// A: distance to the edge, distance to the open air above, cover, kind. B: colour, parameter
export const GROUND_FS = `${TRI_FN}
in vec3 vP,vN;in vec4 vA,vB,vC,vQ;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;layout(location=2) out vec3 o2;layout(location=3) out vec2 o3;
uniform sampler2DArray uDet;uniform sampler2D uNoise;uniform float uTime,uWet;uniform vec3 uCam;
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 hash2(vec2 p){return vec2(hash(p),hash(p+37.2));}
float N1(vec2 p){return texture(uNoise,p).x;}
vec4 bond(vec2 p,vec2 s,float off,float r){vec2 q=p/s;float row=floor(q.y);q.x+=mod(row,2.)*off;vec2 id=floor(q),f=(fract(q)-.5)*s,d=abs(f)-s*.5+r;float e=length(max(d,0.))+min(max(d.x,d.y),0.)-r;return vec4(e,f/s,hash(id+vec2(0.,row*3.)));}
vec3 bev(float e,vec2 f,float w){float k=smoothstep(-w,0.,e);return vec3(normalize(f+1e-4)*k*.8,0.);}
void main(){
 int K=int(vA.w+.5),CV=int(vA.z+.5);vec3 n0=normalize(vN),b=pow(abs(n0),vec3(4.));b/=b.x+b.y+b.z;vec3 P=vP,base=vB.rgb,c=base,em=vec3(0.),d1=vec3(0.),dl=vec3(0.);float r=.8,m=0.,ao=1.,org=0.,pm=vB.a,D=vA.x,up=vA.y;
 bool front=abs(n0.z)>.62;bool top=!front&&abs(n0.y)>abs(n0.x);
 vec2 q=front?P.xy:top?P.xz:P.zy;vec3 tu=front?vec3(1,0,0):top?vec3(1,0,0):vec3(0,0,1),tv=front?vec3(0,1,0):top?vec3(0,0,1):vec3(0,1,0);
 vec4 mid=texture(uNoise,P.xy*.047+P.z*.05+.3),big=texture(uNoise,P.xy*.013+P.z*.017),fin=texture(uNoise,(P.xy+P.z)*.31);
 if(K==0){vec4 w=bond(q,vec2(1.5,.75),.5,.06);vec4 t=tri(uDet,P*.42,b,5.,d1);float j=smoothstep(-.01,-.06,w.x);c=base*mix(.66,1.26,w.w)*(.55+.7*t.z)*mix(.30,1.,j)*(.75+.5*big.x);dl=bev(w.x,w.yz,.10)*.9;d1*=.7;r=.72;ao=mix(.5,1.,j);}
 else if(K==1){vec4 w=bond(q,vec2(pm>0.?pm:3.,.34),.37,.02);vec4 t=tri(uDet,P*vec3(.28,1.6,1.6),b,2.,d1);float gr=N1(vec2(q.x*.05+w.w*7.,q.y*.9+w.w*3.)),g2=N1(vec2(q.x*.17,q.y*2.6+w.w*9.));float j=smoothstep(-.003,-.03,w.x);c=base*mix(.62,1.28,w.w)*(.5+1.*gr)*(.75+.5*g2)*mix(.2,1.,j);dl=bev(w.x,w.yz,.045)*.7+vec3(0.,(g2-.5)*.5,0.);d1*=.12;r=.66;ao=mix(.45,1.,j);vec2 nl=abs(abs(w.yz)*vec2(pm>0.?pm:3.,.34)-vec2(pm>0.?pm:3.,.34)*.5+vec2(.12,.09));if(max(nl.x,nl.y)<.026){c*=.35;m=.6;}}
 else if(K==2){vec4 w=bond(q,vec2(.72,.36),.5,.03);vec4 t=tri(uDet,P*.6,b,5.,d1);float j=smoothstep(-.006,-.035,w.x);float st=smoothstep(.42,.78,N1(vec2(P.x*.11,P.y*.013+.2)))*.8;c=base*mix(.72,1.25,w.w)*(.75+.35*t.z);float chip=step(.90,w.w);c=mix(c,vec3(.20,.13,.09)*(.6+.8*t.z),chip);c=mix(vec3(.10,.105,.09),c,j);c=mix(c,vec3(.16,.075,.03)*(.6+.6*t.z),st*.6);dl=bev(w.x,w.yz,.06)*.8+vec3(hash(w.ww)-.5,hash(w.ww+3.)-.5,0.)*.10;d1*=.12+.6*chip;r=mix(.62,mix(.14,.7,max(chip,st*.6)),j);ao=mix(.6,1.,j);}
 else if(K==3){vec4 t=tri(uDet,P*.22,b,3.,d1),t2=tri(uDet,P*.7,b,4.,dl);dl*=.4;float str=N1(vec2(P.x*.018,P.y*.16+.1*mid.x));c=mix(base,base*vec3(1.5,1.1,.8),smoothstep(.4,.7,str))*(.35+1.05*t.z)*(.7+.5*t2.z);vec2 g=P.xy*1.1;vec2 id=floor(g),f=fract(g)-.5-(hash2(id)-.5)*.6;float h=hash(id+9.);float rr=.10+.16*h;if(front&&h>.62){float e=length(f*vec2(1.,1.3))-rr;float k=smoothstep(.02,-.02,e);c=mix(c,vec3(.30,.27,.25)*(.5+.8*t2.z),k);dl+=vec3(f/rr*k*.8,0.);}
  float my=abs(N1(P.xy*.035+.02*mid.xy)-.5)+abs(N1(P.xy*.09+.4)-.5)*.5;float ml=smoothstep(.022,.0,my)*smoothstep(.2,1.4,D);em=pm*vec3(.10,.85,.62)*ml*(.5+.5*sin(uTime*1.3+P.x*.7+P.y*.4));r=.88;d1*=1.1;}
 else if(K==4){vec4 t=tri(uDet,P*.17,b,3.,d1),t2=tri(uDet,P*.6,b,5.,dl);dl*=.25;float cr=smoothstep(.86,.985,texture(uNoise,P.xy*.045+.02*fin.xy).z);float dp=smoothstep(0.,2.5,D);c=mix(base*1.35,base*.42,dp)*(.6+.6*t.z);c+=vec3(.35,.5,.58)*cr*.6;d1*=.45;r=mix(.16,.34,t2.z);em=base*.05*(1.-dp);}
 else if(K==5){vec4 w=bond(q+.02,vec2(2.,1.),.5,.04);vec4 t=tri(uDet,P*.35,b,5.,d1);float j=smoothstep(-.008,-.045,w.x);float ru=smoothstep(.50,.66,mid.x*.7+t.z*.35);c=base*mix(.8,1.15,w.w)*(.6+.6*t.z)*mix(.25,1.,j);vec2 s=vec2(2.,1.);vec2 rv=abs(w.yz)*s-s*.5+.13;vec2 rg=vec2(mod(w.y*s.x+.0,.43)-.215,rv.y);float rl=length(rg);float rk=smoothstep(.055,.04,rl);dl=bev(w.x,w.yz,.05)*.8+vec3(rg/.055*rk*.9,0.);c=mix(c,vec3(.17,.075,.03)*(.6+.7*t.z),ru*.75);m=mix(.42,.10,ru);r=mix(.42,.8,ru);c*=1.25;d1*=.4;ao=mix(.5,1.,j);
  if(pm>0.&&front&&D<.30&&D>.0){float hz=step(.5,fract((P.x+P.y)*.9));c=mix(vec3(.03),vec3(.80,.42,.02),hz)*(.5+.6*t.z)*mix(1.,.55,ru);m=.1;r=.5;dl*=.2;}}
 else if(K==6){vec4 t=tri(uDet,P*.12,b,4.,d1);d1*=.25;c=base*(.75+.4*t.z);r=.95;org=1.;em=base*.06;}
 else if(K==7){float s=step(.5,fract(q.x*.5+.001));vec4 t=tri(uDet,P*vec3(1.2,.3,.3),b,2.,d1);float gr=N1(vec2(q.x*.9,q.y*.06));c=mix(vec3(.70,.66,.58),base,s)*(.62+.5*gr)*(.75+.3*t.z);float pe=smoothstep(.70,.76,mid.x*.6+fin.x*.4);c=mix(c,vec3(.34,.25,.20)*(.6+gr),pe);float g=abs(fract(q.x)-.5);c*=smoothstep(.5,.47,g)*.8+.2;d1*=.15;r=.55;}
 else if(K==8){vec2 s=vec2(.52,.36);vec2 g=q/s;float row=floor(g.y);g.x+=mod(row,2.)*.5;vec2 f=fract(g)-vec2(.5,0.);float h=hash(vec2(floor(g.x),row));float e=length(vec2(f.x,(f.y-.55)*.8))-.5;vec4 t=tri(uDet,P*.5,b,3.,d1);float k=f.y<.55?smoothstep(.02,-.06,e):1.;c=base*mix(.6,1.3,h)*(.55+.6*t.z)*mix(.25,1.,k)*(.6+.6*f.y);dl=tv*-.35+tu*f.x*.5;d1*=.4;r=.42;ao=mix(.5,1.,k);}
 else if(K==9){ // town wall with lit windows; pm is the share that are lit
  vec4 t=tri(uDet,P*.34,b,5.,d1);d1*=.4;c=base*(.62+.5*t.z)*(.75+.45*mid.x);r=.85;float tm=min(abs(fract(P.x/4.)-.5)*4.,abs(fract(P.y/4.+.02)-.5)*4.);if(tm<.13){c=vec3(.075,.05,.035)*(.6+.9*fin.x);dl=vec3(0.);}
  vec2 g=P.xy/4.,id=floor(g+.5+vec2(0.,.02)),f=(fract(g+.5+vec2(0.,.02))-.5)*4.;f=(fract(P.xy/4.+vec2(0.,.02))-.5)*4.;id=floor(P.xy/4.+vec2(0.,.02));vec2 a=abs(f);float fr=max(a.x-.72,a.y-1.);if(front&&hash(id+3.)<.72){if(fr<0.){float bar=min(abs(f.x),abs(a.y-.42));float gl=step(.05,bar)*step(fr,-.10);if(gl>0.){float h=hash(id+7.);c=vec3(.015,.02,.028);r=.1;d1=vec3(0.);if(h<pm)em=mix(vec3(1.,.50,.16),vec3(1.,.72,.40),hash(id+1.))*(.9+.5*f.y)*(.7+.4*N1(f*.2+id*.3));}else{c=vec3(.16,.12,.09)*(.6+.6*t.z);}}else if(fr<.12){c=vec3(.26,.22,.18)*(.6+.6*t.z);}}}
 else{vec4 w=bond(q,vec2(.52,.20),.5,.02);vec4 t=tri(uDet,P*.6,b,5.,d1);float j=smoothstep(-.005,-.028,w.x);c=base*mix(.62,1.28,w.w)*(.6+.6*t.z)*(.7+.6*big.x);c=mix(vec3(.13,.12,.11)*(.6+.5*t.z),c,j);dl=bev(w.x,w.yz,.04)*.6;d1*=.4;r=.86;ao=mix(.7,1.,j);}
 // what has settled on top, and hangs a little over the edge
 float dr=up+(fin.x-.5)*.5+(mid.y-.5)*.7;
 if(CV==1){float k=smoothstep(.42,.12,dr)*step(-.3,n0.y+n0.z);k=max(k,smoothstep(.5,.75,n0.y));vec4 t=tri(uDet,P*.8,b,4.,dl);c=mix(c,vec3(.075,.17,.035)*(.4+1.1*t.z)*(.7+.7*mid.x),k);d1=mix(d1,dl*.6,k);r=mix(r,.9,k);m*=1.-k;}
 else if(CV==2){float k=max(smoothstep(.50,.36,dr),smoothstep(.45,.7,n0.y));vec4 t=tri(uDet,P*.4,b,5.,dl);c=mix(c,vec3(.76,.84,.96)*(.80+.25*t.z),k);d1=mix(d1,dl*.2+vec3(0.,-.25*smoothstep(.2,.45,dr)*(n0.z),0.),k);r=mix(r,.6,k);m*=1.-k;em*=1.-k;org=max(org,step(.5,k));em+=vec3(.7,.85,1.)*step(.993,hash(floor((P.xy+P.z*.7)*13.)))*.12*k;}
 else if(CV==4){float k=max(smoothstep(.62,.30,dr),smoothstep(.45,.7,n0.y));vec4 t=tri(uDet,P*.9,b,4.,dl);vec3 g=mix(vec3(.05,.20,.13),vec3(.16,.30,.06),mid.x);c=mix(c,g*(.4+1.2*t.z),k);d1=mix(d1,dl*.8,k);r=mix(r,.85,k);em+=vec3(.15,1.,.65)*k*.05*smoothstep(.55,.75,fin.y);}
 // a lighter lip along every edge and darkness deep inside: the way through must read at a glance
 if(front){c*=mix(1.,pm<-.5?1.:.20,smoothstep(.35,2.6,D));ao*=mix(1.,.7,smoothstep(.3,2.,D));}c*=1.+.35*smoothstep(.22,.0,D)*step(.3,n0.z);
 if(uWet>0.){float w=uWet*(n0.y>.6?1.:.45);float pd=smoothstep(.45,.62,N1(P.xz*vec2(.05,.12))*.8+mid.y*.25);r=mix(r,mix(.28,.04,pd),w*(n0.y>.6?1.:.6));c*=1.-.35*w;if(n0.y>.6){float kk=1.-.9*pd*uWet;d1*=kk;dl*=kk;vec2 rp=P.xz*1.7,ri=floor(rp);float h=hash(ri),ph=fract(uTime*1.5+h);vec2 rv=fract(rp)-.5-(hash2(ri)-.5)*.4;float l=length(rv);d1.xz+=normalize(rv+1e-4)*sin((l-ph*.5)*50.)*smoothstep(.06,.0,abs(l-ph*.45))*(1.-ph)*.35;}}
 vec3 N=normalize(n0+d1+tu*dl.x+tv*dl.y);
 o0=vec4(sqrt(clamp(c,0.,1.)),m);o1=vec4(octE(N),clamp(r,.045,1.),clamp(ao,0.,.999)+org);o2=em;o3=(vC.xy/vC.w-vQ.xy/vQ.w)*.5;}`;
