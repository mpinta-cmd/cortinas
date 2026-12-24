/* =====================================================================
   La habitación: una sola escena 3D con luz calculada.
   El sol entra por la ventana, pasa por la cortina y cae en el piso.
   No necesitas editar este archivo para cambiar textos, colores o datos:
   eso está en index.html y script.js.
   ===================================================================== */
import * as T from './vendor/three.min.js?v=2';

// Medidas de la habitación en metros
const ZV = -.13, ZC = .15, AN = 2.84, TOPE = 2.46;
// Modelos de ventana. v: izquierda, derecha, abajo, arriba; nx y ny: divisiones; tra: altura del travesaño; arco: cuánto sube la curva; t: medio grosor
export const MODELOS = {
  tres: { v: [-1.15, 1.15, .34, 2.28], nx: 2, tra: 1.76, t: .025 }, dos: { v: [-1.15, 1.15, .34, 2.28], nx: 1, t: .034 }, cuadricula: { v: [-1.15, 1.15, .34, 2.28], nx: 3, ny: 3, t: .014 },
  ventanal: { v: [-1.15, 1.15, .035, 2.36], nx: 1, t: .036 }, arco: { v: [-1.15, 1.15, .34, 2.37], arco: .66, nx: 2, tra: 1.71, t: .022 } };
const lin = h => { const c = new T.Color(h); return new T.Vector3(c.r, c.g, c.b); };   // Color ya entrega valores lineales
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mez = (a, b, t) => a + (b - a) * t, sua = t => { t = lim(t); return t * t * (3 - 2 * t); };

const U = {};
const u = (n, v) => (U[n] = { value: v });
u('uL', new T.Vector3(.4, .5, -.8)); u('uSol', new T.Vector3()); u('uCielo', new T.Vector3()); u('uAmb', new T.Vector3()); u('uReb', new T.Vector3()); u('uPat', new T.Vector3()); u('uBrillo', new T.Vector3());
u('uLamp', new T.Vector3()); u('uLampP', new T.Vector3(2.34, 1.62, .5)); u('uPared', lin('#48616a')); u('uAb', new T.Vector4()); u('uCu', new T.Vector4());
u('uTipo', [0, 0]); u('uOp', [1, 0]); u('uGap', [0, 0]); u('uYb', [0, 0]); u('uCol', [new T.Vector3(), new T.Vector3()]); u('uTilt', 0); u('uFac', new T.Vector3(1, 1, 1)); u('uVen', new T.Vector4(...MODELOS.tres.v)); u('uDiv', new T.Vector4()); u('uArco', 0); u('uBal', 0); u('uHalo', 0); u('uTi', 0); u('uViento', .4); u('uCam', new T.Vector3());

const COMUN = /* glsl */`
precision highp float; precision highp int;
#define ZV ${ZV.toFixed(3)}
#define ZC ${ZC.toFixed(3)}
uniform vec3 uL,uSol,uCielo,uAmb,uReb,uPat,uBrillo,uLamp,uLampP,uPared,uCam,uFac,uCol[2]; uniform vec4 uAb,uCu,uVen,uDiv; uniform int uTipo[2]; uniform float uOp[2],uGap[2],uYb[2],uTilt,uHalo,uTi,uViento,uArco,uBal;
float sm(float x,float w){return smoothstep(-w,w,x);}
float caja(float x,float a,float b,float w){return sm(x-a,w)-sm(x-b,w);}
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ruido2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*ruido2(p);p=p*2.03+7.1;a*=.5;}return v;}
float ventana(vec2 q,float w){
  float h=caja(q.x,uVen.x,uVen.y,w)*caja(q.y,uVen.z,uVen.w,w);
  if(uArco>0.&&q.y>uVen.w-uArco){vec2 e=vec2(q.x/(.5*(uVen.y-uVen.x)),(q.y-uVen.w+uArco)/uArco);h=min(h,sm((1.-length(e))*uArco,w));}
  float t=uDiv.z,x=mod(q.x-uVen.x+.5*uDiv.x,uDiv.x)-.5*uDiv.x,y=mod(q.y-uVen.z+.5*uDiv.y,uDiv.y)-.5*uDiv.y;
  return h*(1.-caja(x,-t,t,w))*(1.-caja(y,-t,t,w))*(1.-caja(q.y,uDiv.w-t,uDiv.w+t,w)); }
vec3 capa(int i,vec2 q,float w){            // cuánta luz deja pasar una capa de cortina en ese punto
  if(uOp[i]<.003)return vec3(1.); float c=0.; vec3 t=vec3(0.),k=uCol[i]; int n=uTipo[i];
  if(n==0){c=(1.-caja(q.x,-uGap[i],uGap[i],w))*caja(q.x,-1.5,1.5,w)*step(q.y,2.6);t=k*k*.05;}
  else if(n==1){c=(1.-caja(q.x,-uGap[i],uGap[i],w))*caja(q.x,-1.5,1.5,w);t=mix(vec3(1.),k,.5)*.42;}
  else if(n==2){c=sm(q.y-uYb[i],w)*caja(q.x,-1.34,1.34,w);t=k*k*.035;}
  else if(n==3){c=sm(q.y-uYb[i],w)*caja(q.x,-1.34,1.34,w);t=k*k*.05;}
  else if(n==4){c=caja(q.x,-1.46,uGap[i],w);t=k*k*.05;}
  else {float pi=.0625,f=clamp(abs(sin(uTilt+atan(uL.y,-uL.z)))*.86+.10,0.,1.),y=fract(q.y/pi),e=clamp(w/pi,.02,1.);
    float r=smoothstep(f+e,f-e,y)+smoothstep(1.-e,1.+e,y)*step(f,.99);c=mix(r,f,smoothstep(.25,.75,e))*sm(q.y-uYb[i],w)*caja(q.x,-1.34,1.34,w);}
  return mix(vec3(1.),t,clamp(c,0.,1.)*uOp[i]); }
vec3 paso(vec2 q,float w){return capa(0,q,w)*capa(1,q,w);}
vec3 sol(vec3 P){
  float k=(ZV-P.z)/uL.z; if(k<0.)return vec3(0.); vec3 Q=P+uL*k; vec3 v=vec3(ventana(Q.xy,.007+.010*k));
  float c=(ZC-P.z)/uL.z; if(c>0.){vec3 R=P+uL*c;v*=paso(R.xy,.005+.010*c);} return v; }
float ed(vec3 a,vec3 b,vec3 n){float c=clamp(dot(a,b),-.9999,.9999);vec3 x=cross(a,b);return acos(c)*dot(x,n)/max(length(x),1e-4);}
float rectE(vec3 P,vec3 N,vec4 r,float z){       // luz que llega desde un rectángulo luminoso
  if(P.z<z+.004)return 0.; vec3 a=normalize(vec3(r.x,r.z,z)-P),b=normalize(vec3(r.y,r.z,z)-P),c=normalize(vec3(r.y,r.w,z)-P),d=normalize(vec3(r.x,r.w,z)-P);
  return max(0.,-(ed(a,b,N)+ed(b,c,N)+ed(c,d,N)+ed(d,a,N))/6.2832); }
vec3 indirecta(vec3 P,vec3 N){
  vec3 E=uAmb*(.72+.28*N.y+.12*N.z);
  E+=uCielo*uFac*rectE(P,N,uAb,ZV); E+=uBrillo*rectE(P,N,uCu,ZC);
  vec3 d=uPat-P;float r2=max(dot(d,d),1e-4);vec3 l=d/sqrt(r2);E+=uReb*max(dot(N,l)*.75+.25,0.)*max(-l.y,.06)/(r2+.55);
  vec3 m=uLampP-P;float s2=max(dot(m,m),1e-4);m/=sqrt(s2);E+=uLamp*max(dot(N,m)*.8+.2,0.)/(s2+.12);
  return E; }
vec3 reflejo(vec3 P,vec3 R,float asp){           // reflejo borroso de la ventana
  if(R.z>-.02)return uAmb*.5; float k=(ZV-P.z)/R.z; vec3 Q=P+R*k; float w=.02+asp*k; float c=(ZC-P.z)/R.z; vec3 v=uCielo*ventana(Q.xy,w); if(c>0.){vec3 C=P+R*c;vec3 t=paso(C.xy,w);v=v*t+uBrillo*(1.-t)*caja(C.x,-1.42,1.42,w)*caja(C.y,0.,2.46,w);} return v+uAmb*.35; }
`;
const VBASE = COMUN + `varying vec3 vP,vN;varying vec2 vU;void main(){vec4 p=vec4(position,1.);vec3 n=normal;
#ifdef USE_INSTANCING
p=instanceMatrix*p;n=mat3(instanceMatrix)*n;
#endif
p=modelMatrix*p;vP=p.xyz;vN=normalize(mat3(modelMatrix)*n);vU=uv;gl_Position=projectionMatrix*viewMatrix*p;}`;
const sh = (fr, extra = {}, o = {}) => new T.ShaderMaterial({ uniforms: { ...U, ...extra }, vertexShader: o.vs || VBASE, fragmentShader: COMUN + `varying vec3 vP,vN;varying vec2 vU;` + fr, side: o.side ?? T.FrontSide, transparent: !!o.tr, depthWrite: o.dw ?? true, blending: o.bl ?? T.NormalBlending });

/* ---------- Pared, piso y marcos ---------- */
const FPARED = `void main(){vec3 N=normalize(vN);float r=fbm(vP.xy*vec2(3.,3.5));float g=fbm(vP.xy*vec2(34.,30.)+3.);
  vec2 q=abs(vP.xy-.5*vec2(uVen.x+uVen.y,uVen.z+uVen.w))-.5*vec2(uVen.y-uVen.x,uVen.w-uVen.z);float d=length(max(q,0.));
  vec3 E=indirecta(vP,normalize(N+vec3((r-.5)*.10,(g-.5)*.10,0.)))+uSol*sol(vP)*max(dot(N,uL),0.);
  E+=uCielo*uHalo*(exp(-d/.10)*.16+exp(-d/.42)*.05);
  E=mix(E,vec3(dot(E,vec3(.2126,.7152,.0722))),uBal);float ao=1.-.42*exp(-vP.y/.16);ao*=mix(1.,.42,smoothstep(2.7,6.2,vP.y));
  vec3 pa=uPared*(1.+1.83*uBal*exp(-uPared/.08));gl_FragColor=vec4(pa*(.93+.10*r+.04*g)*E*ao,1.);}`;
const FPISO = `void main(){vec2 q=vP.xz;float an=.152;float i=floor(q.x/an);float des=hash(vec2(i,3.))*2.3;float j=floor((q.y+des)/2.1);float h=hash(vec2(i,j));
  vec2 v=vec2(q.x*26.+h*40.,(q.y+des)*1.5+h*17.);float ve=fbm(v+vec2(fbm(v*.6)*2.2,0.));float fi=ruido2(vec2(q.x*420.,q.y*7.+h*9.));
  vec3 c=mix(vec3(.235,.150,.088),vec3(.42,.285,.175),ve)*(.80+.36*h)*(.93+.12*fi);
  float fx=abs(fract(q.x/an)-.5)*an,fz=abs(fract((q.y+des)/2.1)-.5)*2.1;float px=fwidth(q.x),pz=fwidth(q.y);
  float ju=smoothstep(an*.5-.0016-px,an*.5-.0004,fx)*clamp(.004/px,0.,1.)+smoothstep(1.05-.0016-pz,1.05-.0004,fz)*clamp(.004/pz,0.,1.);c*=1.-.72*clamp(ju,0.,1.);
  vec3 N=normalize(vec3((ve-.5)*.05+(h-.5)*.012,1.,(h-.5)*.01));vec3 V=normalize(uCam-vP);
  vec3 s=sol(vP);vec3 E=indirecta(vP,vec3(0.,1.,0.))+uSol*s*max(uL.y,0.);
  float ao=1.-.5*exp(-vP.z/.14);vec2 b=(vP.xz-vec2(1.86,.40))/vec2(.27,.25);ao*=1.-.62*exp(-dot(b,b)*1.1);vec2 l=(vP.xz-vec2(2.34,.5))/.2;ao*=1.-.5*exp(-dot(l,l));
  vec3 R=reflect(-V,N);float F=.035+.55*pow(clamp(1.-dot(N,V),0.,1.),4.);vec3 sp=reflejo(vP,R,.13+.05*ve)*F*.42;
  vec3 H=normalize(V+uL);sp+=uSol*s*pow(max(dot(N,H),0.),60.)*.10;
  gl_FragColor=vec4(c*E*ao+sp*(.45+.55*ao),1.);}`;
const FSOLIDO = `uniform vec3 uC;uniform float uMet,uEm,uVe;void main(){vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 V=normalize(uCam-vP);vec3 c=uC;
  if(uVe>0.){float v=fbm(vec2(vP.x*2.2+vP.z*3.,vP.y*60.+vP.z*46.));c*=mix(1.,.62+.76*v,uVe);}
  vec3 E=indirecta(vP,N)+uSol*sol(vP+N*.002)*max(dot(N,uL),0.);vec3 R=reflect(-V,N);float f=pow(clamp(1.-dot(N,V),0.,1.),4.);
  vec3 d=c*E,m=c*(reflejo(vP,R,.12)*1.3+indirecta(vP,R)*.9+uSol*sol(vP)*pow(max(dot(R,uL),0.),24.)*.6);
  float ao=1.-.35*exp(-max(vP.y,0.)/.05);gl_FragColor=vec4((mix(d+reflejo(vP,R,.2)*(.02+.12*f),m,uMet)+c*uEm)*ao,1.);}`;
const solido = (c, o = {}) => sh(FSOLIDO, { uC: { value: typeof c === 'string' ? lin(c) : c }, uMet: { value: o.met || 0 }, uEm: { value: o.em || 0 }, uVe: { value: o.ve || 0 } }, { side: T.DoubleSide });

/* ---------- Telas ---------- */
const FTELA = `uniform vec3 uTela;uniform int uCapa;uniform float uAl,uHilo;varying float vPf;
  void main(){vec3 G=normalize(vN);vec3 V=normalize(uCam-vP);if(dot(G,V)<0.)G=-G;
  vec2 h=vU*uHilo;float fw=max(fwidth(h.x),fwidth(h.y));float lod=1.-smoothstep(.22,.62,fw);
  float e1=.75+.5*ruido2(vec2(h.x*.9,h.y*.035)),e2=.75+.5*ruido2(vec2(h.x*.035,h.y*.9)+9.);
  float cx=cos(6.2832*h.x),cy=cos(6.2832*h.y),tr=step(0.,sin(3.1416*h.x)*sin(3.1416*h.y));float alt=mix((.5+.5*cx)*e1,(.5+.5*cy)*e2,tr);
  vec3 tx=normalize(cross(vec3(0.,1.,0.),G)+vec3(1e-5,0.,0.)),ty=cross(G,tx);vec2 gr=vec2(sin(6.2832*h.x)*(1.-tr*.75),sin(6.2832*h.y)*(.25+tr*.75))*.42*lod;vec3 N=normalize(G+tx*gr.x+ty*gr.y);
  float mota=fbm(vU*vec2(60.,9.))*.5+fbm(vU*vec2(9.,70.))*.5;vec3 c=uTela*(.90+.20*mota)*mix(1.,.62+.62*alt,lod*.9);
  float hondo=smoothstep(-1.,1.,vPf);float ao=mix(.40,1.,hondo);
  vec3 E=indirecta(vP,N)*ao;
  vec3 S=vec3(vP.xy,ZC);float k=(ZV-S.z)/uL.z;vec3 Q=S+uL*k;float dob=mix(1.,.52,smoothstep(.115,.108,vP.y));dob*=mix(1.,.55,smoothstep(2.36,2.37,vP.y));
  float gz=max(abs(G.z),.16);vec3 tau=exp(-(1.12-uTela*.72)*1.15*(1.-uAl*.0)/gz)*uTras.x;
  vec3 atras=uCielo*(rectE(vec3(S.xy,ZV+.19),vec3(0.,0.,-1.),uVen,ZV)*1.35+.02)+uSol*ventana(Q.xy,.045)*(.30+.70*pow(max(dot(-G,uL),0.),1.3))*max(-uL.z,0.)*.62;if(uCapa==0)atras*=capa(1,S.xy,.07);
  vec3 col=c*E+c*atras*tau*dob*mix(.72,1.,hondo);
  float pu=smoothstep(.0035,.0015,abs(vP.y-.112))*step(.45,fract(vU.x*110.))*.35;col*=1.-pu;
  float f=pow(clamp(1.-dot(G,V),0.,1.),3.);col+=uTela*E*f*.16;
  float a=uAl<.5?1.-exp(-uTras.y/gz)*1.:1.;gl_FragColor=vec4(col,a*uPres);}`;
const RUI = `float rui(float a,float b){return(sin(1.7*a+.9*b+.4)*.8+sin(2.9*a-1.7*b+2.1)*.6+sin(4.3*a+2.6*b+4.4)*.55+sin(5.6*a+1.2*b+1.3)*.5+sin(6.7*a-3.1*b+5.2)*.4)*.25;}`;
const VONDA = COMUN + RUI + `uniform float uN,uAmp,uSem,uPp,uZ;attribute float lado;varying vec3 vP,vN;varying vec2 vU;varying float vPf;
  const float W0=${(AN / 2 + .012).toFixed(4)};
  vec4 pto(float s,float t){float k=lado>0.?0.:1.;float w=mix(W0,${(AN * .125).toFixed(4)},uPp);
    float per=rui(s*9.+k*4.+uSem,t*1.1)*.42*(.25+t)+rui(s*3.+k*9.+uSem,t*.5)*.5*t;float ph=6.28318*uN*s+per+.6*k;float lam=w/uN;
    float a=min(.525*lam,.044+.030*uPp)*uAmp*(1.+.28*sin(s*uN*2.1+k*2.+uSem))*(.62+.38*min(1.,t*3.5));
    float x=s*w+.13*lam*sin(2.*ph)*min(1.,t*4.);x=x*(1.+.05*uPp*t)+.012*uPp*sin(t*3.1);
    float br=uViento*t*t;x+=br*.018*sin(uTi*.55+t*1.8+k);float z=ZC+uZ+a*cos(ph)+.012*rui(s*2.+uSem,t*2.)*t+br*.030*sin(uTi*.72-s*4.+t*2.2+k*1.4);
    return vec4(-lado*${(AN / 2).toFixed(3)}+lado*x,mix(${TOPE.toFixed(3)},.022,t),z,cos(ph));}
  void main(){float s=uv.x,t=uv.y;vec4 a=pto(s,t),b=pto(s+.0012,t),c=pto(s,t+.006);vec3 n=normalize(cross(c.xyz-a.xyz,b.xyz-a.xyz));vN=n.z<0.?-n:n;vP=a.xyz;vPf=a.w;vU=vec2(s*W0*2.1,t*2.44);gl_Position=projectionMatrix*viewMatrix*vec4(a.xyz,1.);}`;
const VLISA = COMUN + `varying vec3 vP,vN;varying vec2 vU;varying float vPf;void main(){vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;vN=normalize(mat3(modelMatrix)*normal);vU=uv;vPf=.9;gl_Position=projectionMatrix*viewMatrix*p;}`;
function matTela(o) {
  const m = new T.ShaderMaterial({ uniforms: { ...U, uAl: { value: o.velo ? 0 : 1 }, uHilo: { value: o.hilo || 620 }, uTras: { value: new T.Vector2(o.tras ?? .5, o.dens ?? .5) }, uPres: { value: 1 }, uN: { value: o.n || 9 }, uAmp: { value: o.amp || 1 }, uSem: { value: o.sem || 0 }, uPp: { value: 0 }, uZ: { value: 0 }, uCapa: { value: 0 }, uTela: { value: new T.Vector3() } },
    vertexShader: o.liso ? VLISA : VONDA, fragmentShader: COMUN + `uniform vec2 uTras;uniform float uPres;varying vec3 vP,vN;varying vec2 vU;` + FTELA, side: T.DoubleSide, transparent: true, depthWrite: !o.velo });
  return m;
}
const geoOnda = (nx, nt) => { const g = new T.BufferGeometry(), P = [], V = [], L = [], I = []; for (const l of [1, -1]) { const b = V.length / 2; for (let j = 0; j <= nt; j++) for (let i = 0; i <= nx; i++) { P.push(0, 0, 0); V.push(i / nx, j / nt); L.push(l); } for (let j = 0; j < nt; j++) for (let i = 0; i < nx; i++) { const a = b + j * (nx + 1) + i, c = a + nx + 1; I.push(a, c, a + 1, a + 1, c, c + 1); } } g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(V), 2)); g.setAttribute('lado', new T.BufferAttribute(new Float32Array(L), 1)); g.setIndex(I); return g; };

/* ---------- Horas del día ---------- */
const v3 = (...a) => new T.Vector3(...a);
const HORAS = [   // hora, elevación, giro del sol, color del sol, cielo, ambiente, paisaje, lámpara
  { h: 0, e: 13, g: .62, s: [2.4, 1.25, .66], c: [.62, .70, .95], a: [.050, .060, .078], p: [.62, .54, .60], l: 0 },
  { h: .25, e: 33, g: .50, s: [11, 9.0, 6.6], c: [2.7, 3.1, 3.5], a: [.050, .054, .058], p: [.92, .91, .88], l: 0 },
  { h: .5, e: 44, g: .30, s: [11.5, 10.6, 9.2], c: [3.2, 3.6, 3.9], a: [.060, .063, .066], p: [1.0, 1.0, .97], l: 0 },
  { h: .75, e: 23, g: .34, s: [12, 7.0, 3.3], c: [2.3, 2.1, 2.0], a: [.044, .042, .044], p: [1.05, .84, .64], l: 0 },
  { h: .9, e: 7, g: .3, s: [2.0, .75, .34], c: [.62, .52, .78], a: [.022, .022, .032], p: [.50, .36, .46], l: .55 },
  { h: 1, e: 5, g: .3, s: [0, 0, 0], c: [.05, .075, .15], a: [.013, .014, .019], p: [.040, .060, .115], l: 1 }];
function hora(t) { t = lim(t); let i = 0; while (i < HORAS.length - 2 && t > HORAS[i + 1].h) i++; const A = HORAS[i], B = HORAS[i + 1], k = lim((t - A.h) / (B.h - A.h)), m = (x, y) => x.map((v, j) => mez(v, y[j], k)); return { e: mez(A.e, B.e, k), g: mez(A.g, B.g, k), s: m(A.s, B.s), c: m(A.c, B.c), a: m(A.a, B.a), p: m(A.p, B.p), l: mez(A.l, B.l, k) }; }

export const TIPOS = ['tela', 'velo', 'enrollable', 'romana', 'panel', 'persiana'];

export function crearEscena(lienzo, op = {}) {
  const re = new T.WebGLRenderer({ canvas: lienzo, antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false }); re.outputColorSpace = T.LinearSRGBColorSpace; re.toneMapping = T.NoToneMapping; re.autoClear = true; re.setClearColor(0x05080a, 1);
  const es = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .05, 60), chico = Math.min(innerWidth, innerHeight) < 700;
  const add = (g, m, p, o = es) => { const q = new T.Mesh(g, m); if (p) q.position.set(...p); q.frustumCulled = false; o.add(q); return q; };
  const bloque = (x0, x1, y0, y1, z0, z1, m, o = es) => add(new T.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], o);
  const cil = (a, b, r, m, o = es, n = 24, r2 = r) => { const A = v3(...a), B = v3(...b), d = B.clone().sub(A), q = add(new T.CylinderGeometry(r2, r, d.length(), n), m, A.clone().add(B).multiplyScalar(.5).toArray(), o); q.quaternion.setFromUnitVectors(v3(0, 1, 0), d.normalize()); return q; };
  // paisaje
  const mp = sh(`uniform sampler2D uImg;uniform vec3 uPai;uniform float uNoc;void main(){vec3 c=texture2D(uImg,vU).rgb;c*=c*1.06;float n=fbm(vU*vec2(3.,10.)+vec2(uTi*.012,0.));c=mix(c,vec3(.80,.81,.78),smoothstep(.45,.85,n)*.26*smoothstep(.80,.40,vU.y)*(1.-uNoc));
    vec2 g=vU*vec2(95.,76.);vec2 i=floor(g);float h=hash(i);vec2 o=vec2(hash(i+3.),hash(i+7.))*.6+.2;float l=smoothstep(.16,.0,length(fract(g)-o))*step(.93,h)*smoothstep(.55,.42,vU.y)*step(.10,vU.y);gl_FragColor=vec4(c*uPai+uNoc*l*vec3(2.2,1.35,.6),1.);}`, { uImg: { value: null }, uPai: { value: v3(1, 1, 1) }, uNoc: { value: 0 } });
  const tex = new T.TextureLoader().load(op.paisaje || 'img/paisaje.webp', () => { sucio = true; op.lista && op.lista(); }); tex.colorSpace = ''; tex.generateMipmaps = true; tex.minFilter = T.LinearMipmapLinearFilter; tex.anisotropy = 4; mp.uniforms.uImg.value = tex; add(new T.PlaneGeometry(7.8, 6.24), mp, [.15, 1.17, -7]);
  // piso, pared con el hueco de cada modelo, marco, contramarco y alféizar
  const pa = sh(FPARED), pi = add(new T.PlaneGeometry(16, 14), sh(FPISO), [0, 0, 7]); pi.rotation.x = -Math.PI / 2;
  const bl = solido('#d9d6cc'), la = solido('#b08a52', { met: 1 }), ac = solido('#aab0b2', { met: 1 }), ma = solido('#7a5a40', { ve: .8 }), mar = solido('#d9d6cc'), zoc = solido('#5f7577'), MV = {};
  const contorno = (P, m, d) => { const [a, b, c, e] = [m.v[0] + d, m.v[1] - d, m.v[2] + d, m.v[3] - d]; P.moveTo(a, c); P.lineTo(b, c); if (m.arco) { P.lineTo(b, m.v[3] - m.arco); P.absellipse(0, m.v[3] - m.arco, (b - a) / 2, m.arco - d, 0, Math.PI, false, 0); } else { P.lineTo(b, e); P.lineTo(a, e); } P.lineTo(a, c); return P; };
  for (const n in MODELOS) {
    const m = MODELOS[n], [x0, x1, y0, y1] = m.v, g = new T.Group(), aro = (d0, d1, za, zb) => { const f = contorno(new T.Shape(), m, d0); f.holes.push(contorno(new T.Path(), m, d1)); add(new T.ExtrudeGeometry(f, { depth: zb - za, bevelEnabled: false, curveSegments: 40 }), mar, [0, 0, za], g); }, alto = x => m.arco ? y1 - m.arco + m.arco * Math.sqrt(Math.max(0, 1 - (x / x1) ** 2)) : y1;
    const w = new T.Shape(); w.moveTo(-7, 0); w.lineTo(7, 0); w.lineTo(7, 9); w.lineTo(-7, 9); w.lineTo(-7, 0); w.holes.push(contorno(new T.Path(), m, 0)); add(new T.ShapeGeometry(w, 40), pa, null, g);
    aro(0, .055, -.17, -.08); aro(0, .002, -.08, 0); aro(-.062, .004, 0, .014);
    for (let i = 1; i <= (m.nx || 0); i++) { const x = mez(x0, x1, i / (m.nx + 1)); bloque(x - m.t, x + m.t, y0, alto(x), -.16, -.092, mar, g); } for (let i = 1; i <= (m.ny || 0); i++) { const y = mez(y0, y1, i / (m.ny + 1)); bloque(x0, x1, y - m.t, y + m.t, -.155, -.096, mar, g); } if (m.tra) bloque(x0, x1, m.tra - m.t, m.tra + m.t, -.158, -.096, mar, g);
    if (y0 > .15) { bloque(-7, 7, 0, .13, 0, .018, zoc, g); bloque(x0 - .10, x1 + .10, y0 - .034, y0, -.08, .05, mar, g); } else { bloque(-7, x0 - .06, 0, .13, 0, .018, zoc, g); bloque(x1 + .06, 7, 0, .13, 0, .018, zoc, g); }
    g.visible = false; es.add(g); MV[n] = { g, m };
  }
  // banco con florero y lámpara
  const bx = 1.86, bz = .40; add(new T.CylinderGeometry(.21, .205, .038, 56), ma, [bx, .47, bz]); for (const a of [.6, 2.17, 3.74, 5.31]) cil([bx + .13 * Math.cos(a), .45, bz + .13 * Math.sin(a)], [bx + .185 * Math.cos(a), 0, bz + .185 * Math.sin(a)], .013, ma, es, 14, .017);
  const pf = [[0, 0], [.05, 0], [.078, .018], [.098, .06], [.102, .105], [.088, .155], [.055, .2], [.034, .232], [.029, .262], [.037, .285], [.031, .284], [.022, .25]], cu = new T.CatmullRomCurve3(pf.map(p => v3(p[0], p[1], 0))), pr = cu.getPoints(60).map(p => new T.Vector2(Math.max(0, p.x), p.y)); add(new T.LatheGeometry(pr, 64), solido('#cfc9bd'), [bx + .01, .489, bz]);
  { let sd = 7; const r = (a, b) => { sd = (sd * 16807) % 2147483647; return a + (b - a) * (sd / 2147483647); }, ra = solido('#6a5946'), ho = [], hm = new T.Matrix4(), hq = new T.Quaternion();
    for (let j = 0; j < 9; j++) { const az = r(0, 6.28), inc = r(.1, .48), L = r(.42, .78); let p = v3(bx + .01, .75, bz), d = v3(Math.sin(inc) * Math.cos(az), Math.cos(inc), Math.sin(inc) * Math.sin(az) * .6); const pts = [p.clone()]; for (let i = 0; i < 9; i++) { p = p.clone().addScaledVector(d, L / 9); pts.push(p); d.add(v3(r(-.1, .1), -.035, r(-.06, .06))).normalize(); if (i > 1) for (let k = 0; k < 2; k++) { hq.setFromEuler(new T.Euler(r(-1.2, 1.2), r(0, 6.28), r(.3, 1.2) * (k ? 1 : -1))); const e = r(.7, 1.25); ho.push(hm.clone().compose(p, hq, v3(e, e, e))); } } add(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 24, .0028, 6), ra); }
    const g = new T.PlaneGeometry(.021, .066, 2, 6), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const t = P.getY(i) / .066 + .5; P.setXYZ(i, P.getX(i) * Math.sin(Math.PI * lim(t * .94 + .03)), P.getY(i) + .033, Math.abs(P.getX(i)) * .3 - .012 * t * t); } g.computeVertexNormals(); const h = new T.InstancedMesh(g, solido('#8e9a80'), ho.length); ho.forEach((m, i) => h.setMatrixAt(i, m)); h.frustumCulled = false; es.add(h); }
  const lx = U.uLampP.value.x, lz = U.uLampP.value.z, pan = solido('#e2d3b6', { em: 0 }); const lam = [cil([lx, 0, lz], [lx, .018, lz], .13, la, es, 48), cil([lx, .01, lz], [lx, 1.6, lz], .0085, la)]; const pn = add(new T.CylinderGeometry(.13, .2, .27, 56, 1, true), pan, [lx, 1.62, lz]); lam.push(pn);
  // cortinas
  const K = {}, gr = n => (K[n] = { g: new T.Group(), telas: [] }, es.add(K[n].g), K[n]);
  const barra = (g, m, r, bola) => { cil([-1.55, 2.5, ZC], [1.55, 2.5, ZC], r, m, g, 28); for (const x of [-1.57, 1.57]) add(new T.SphereGeometry(bola, 32, 20), m, [x, 2.5, ZC], g); for (const x of [-1.47, 1.47]) cil([x, 2.5, ZC], [x, 2.5, 0], r * .7, m, g, 14); };
  for (const [n, o] of [['tela', { n: 9, amp: 1.12, tras: .62, hilo: 620 }], ['velo', { n: 17, amp: .8, sem: 3, tras: .62, velo: true, dens: .50, hilo: 900 }]]) { const k = gr(n); barra(k.g, n === 'tela' ? la : ac, n === 'tela' ? .015 : .011, n === 'tela' ? .03 : .021); const m = matTela(o); k.telas.push(m); const w = add(geoOnda(chico ? 300 : 460, chico ? 36 : 60), m, null, k.g); w.renderOrder = 3; }
  { const k = gr('tela_'); es.remove(k.g); delete K.tela_; }
  const plana = (w, nx = 24, ny = 1) => { const g = new T.PlaneGeometry(w, 1, nx, ny); g.translate(0, -.5, 0); return g; };
  { const k = gr('enrollable'), m = matTela({ liso: true, tras: .34, hilo: 1100 }); k.telas.push(m); k.pano = add(plana(2.62), m, [0, TOPE, ZC - .02], k.g); k.tubo = add(new T.CylinderGeometry(1, 1, 2.62, 40), m, [0, TOPE, ZC - .045], k.g); k.tubo.rotation.z = Math.PI / 2; k.peso = bloque(-1.31, 1.31, -.02, .02, ZC - .032, ZC - .008, ac, k.g); for (const x of [-1.34, 1.34]) bloque(x - .015, x + .015, TOPE - .055, TOPE + .055, .02, ZC + .035, bl, k.g); cil([1.335, TOPE - .02, ZC + .03], [1.335, 1.2, ZC + .03], .0032, ac, k.g, 8); }
  { const k = gr('romana'), m = matTela({ liso: true, tras: .46, hilo: 560 }); k.telas.push(m); const N = 6, n = 20, nx = 28, f = N * n + 1, g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(f * (nx + 1) * 3), 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(f * (nx + 1) * 3), 3)); const uv = new Float32Array(f * (nx + 1) * 2), I = []; for (let j = 0; j < f; j++) for (let i = 0; i <= nx; i++) { const a = j * (nx + 1) + i; uv[a * 2] = i / nx * 2.62; uv[a * 2 + 1] = j / (f - 1) * 2.4; if (j < f - 1 && i < nx) I.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2); } g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(I); add(g, m, null, k.g); bloque(-1.33, 1.33, TOPE - .02, TOPE + .035, .05, ZC + .02, bl, k.g);
    k.pon = p => { const L = 2.3, seg = L / N, rec = p * N * .86, P = g.attributes.position.array; let z = [TOPE], c = 0; for (let i = 0; i < N; i++) { const d = lim(rec - (N - 1 - i)); z.push(z[i] - mez(seg, .05, d)); } for (let i = 0; i < N; i++) { const a = z[i], b = z[i + 1], h = a - b, fl = 1 - (h - .05) / (seg - .05), P0 = [0, a], P1 = [.12 * fl + .02, a - h * .33 - (seg - h) * .36 * fl], P2 = [.14 * fl + .02, a - h * .66 - (seg - h) * .62 * fl], P3 = [0, b]; for (let t0 = 0; t0 < n + (i === N - 1 ? 1 : 0); t0++) { const t = t0 / n, v = 1 - t, zz = v * v * v * P0[0] + 3 * v * v * t * P1[0] + 3 * v * t * t * P2[0] + t * t * t * P3[0], y = v * v * v * P0[1] + 3 * v * v * t * P1[1] + 3 * v * t * t * P2[1] + t * t * t * P3[1]; for (let e = 0; e <= nx; e++) { const s = e / nx * 2 - 1; P[c++] = s * 1.31; P[c++] = y - .02 * (1 - s * s) * Math.min(1, zz * 9); P[c++] = ZC - .03 + zz + .005 * Math.sin(s * 3.3 + y * 5); } } } g.attributes.position.needsUpdate = true; g.computeVertexNormals(); return z[N]; }; }
  { const k = gr('panel'); k.t = []; bloque(-1.5, 1.5, TOPE + .005, TOPE + .05, .04, ZC + .09, ac, k.g); for (let i = 0; i < 5; i++) { const m = matTela({ liso: true, tras: .42, hilo: 430 }); k.telas.push(m); const g = new T.Group(); add(plana(.59, 6), m, [.295, TOPE, 0], g).scale.y = 2.4; bloque(0, .59, .045, .07, -.006, .006, ac, g); k.g.add(g); k.t.push(g); } }
  { const k = gr('persiana'), n = 34; k.mad = solido('#8a6444', { ve: 1 }); const g = new T.PlaneGeometry(2.6, .05, 1, 6), P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, .0055 * (1 - (P.getY(i) / .025) ** 2)); g.computeVertexNormals(); k.i = new T.InstancedMesh(g, k.mad, n); k.i.frustumCulled = false; k.i.instanceMatrix.setUsage(T.DynamicDrawUsage); k.g.add(k.i); bloque(-1.32, 1.32, TOPE - .02, TOPE + .05, .045, ZC + .04, k.mad, k.g); k.inf = bloque(-1.3, 1.3, -.012, .012, ZC - .028, ZC + .028, k.mad, k.g); k.cu = [-.95, 0, .95].flatMap(x => [-.028, .028].map(d => cil([x, 0, ZC + d], [x, 1, ZC + d], .0016, bl, k.g, 6)));
    const M = new T.Matrix4(), Q = new T.Quaternion(), X = v3(1, 0, 0), S = v3(1, 1, 1); k.pon = (gi, sube) => { const pi = .0675, zt = TOPE - .05, H = n * pi, zf = zt - H * (1 - .84 * sube), an = mez(1.42, .10, gi); for (let i = 0; i < n; i++) { const pz = zf + .022 + (n - 1 - i) * .0085, y = Math.max(zt - (i + .5) * pi, pz), a = y > pz + .001 ? an : .05; Q.setFromAxisAngle(X, -Math.PI / 2 + a); k.i.setMatrixAt(i, M.compose(v3(0, y, ZC), Q, S)); } k.i.instanceMatrix.needsUpdate = true; k.inf.position.y = zf; k.cu.forEach(c => { c.position.y = (zf + TOPE) / 2; c.scale.y = TOPE - zf; }); return [zf, an]; }; }
  // polvo que se ve solo donde pega el sol
  const np = chico ? 160 : 420, pg = new T.BufferGeometry(), pp = new Float32Array(np * 3); for (let i = 0; i < np; i++) { pp[i * 3] = Math.random() * 5 - 2.6; pp[i * 3 + 1] = Math.random() * 2.6; pp[i * 3 + 2] = .3 + Math.random() * 3.6; } pg.setAttribute('position', new T.BufferAttribute(pp, 3));
  const polvo = new T.Points(pg, new T.ShaderMaterial({ uniforms: { ...U, uPx: { value: 1 } }, vertexShader: COMUN + `uniform float uPx;varying vec3 vC;void main(){vec3 p=position;float f=fract(position.x*7.3);p.x+=.16*sin(uTi*.11+f*40.);p.y=mod(p.y+uTi*(.006+.010*f),2.6);p.z+=.14*cos(uTi*.09+f*31.);vC=sol(p)*uSol*(.05+.10*f);vec4 q=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=uPx*(1.2+2.2*f)*3.6/max(-q.z,.6);}`, fragmentShader: `precision highp float;varying vec3 vC;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vC*smoothstep(.5,.0,d),1.);}`, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); polvo.frustumCulled = false; polvo.renderOrder = 5; es.add(polvo);

  /* ---------- Acabado: rayos de luz, resplandor y color ---------- */
  const rt = (o = {}) => new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false, ...o }), R0 = rt({ depthBuffer: true, samples: 4 }), RV = rt(), RV2 = rt(), B1 = rt(), B2 = rt(), B3 = rt(), B4 = rt();
  const oc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), oe = new T.Scene(), om = new T.Mesh(new T.PlaneGeometry(2, 2)); om.frustumCulled = false; oe.add(om);
  const pas = (f, un) => new T.ShaderMaterial({ uniforms: un, vertexShader: `varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}`, fragmentShader: `precision highp float;varying vec2 vU;` + f, depthTest: false, depthWrite: false });
  const PASOS = chico ? 14 : 22;
  const mV = new T.ShaderMaterial({ uniforms: { ...U, uInv: { value: new T.Matrix4() }, uSd: { value: 0 } }, vertexShader: `varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}`, depthTest: false, depthWrite: false, fragmentShader: COMUN + `varying vec2 vU;uniform mat4 uInv;uniform float uSd;void main(){vec4 f=uInv*vec4(vU*2.-1.,1.,1.);vec3 d=normalize(f.xyz/f.w-uCam);float a=max(0.,(uCam.z-5.2)/max(-d.z,1e-3)),b=d.z<-.001?(ZC+.12-uCam.z)/d.z:9.;if(d.y<-.001)b=min(b,(.01-uCam.y)/d.y);b=min(b,14.);
    float ds=(b-a)/float(${PASOS}),j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+uSd);vec3 c=vec3(0.);for(int i=0;i<${PASOS};i++){vec3 p=uCam+d*(a+ds*(float(i)+j));float n=.65+.7*ruido2(p.xy*1.7+vec2(uTi*.03,p.z*1.3));c+=sol(p)*n*exp(-p.y*.18);}
    float fa=.55+.9*pow(max(dot(d,uL),0.),3.);gl_FragColor=vec4(c*max(ds,0.)*uSol*fa,1.);}` });
  const mB = pas(`uniform sampler2D uA;uniform vec2 uD;void main(){vec3 c=texture2D(uA,vU).rgb*.227027;c+=(texture2D(uA,vU+uD*1.384615).rgb+texture2D(uA,vU-uD*1.384615).rgb)*.316216;c+=(texture2D(uA,vU+uD*3.230769).rgb+texture2D(uA,vU-uD*3.230769).rgb)*.070270;gl_FragColor=vec4(c,1.);}`, { uA: { value: null }, uD: { value: new T.Vector2() } });
  const mU = pas(`uniform sampler2D uA;uniform vec2 uD;void main(){vec3 c=(texture2D(uA,vU+uD).rgb+texture2D(uA,vU-uD).rgb+texture2D(uA,vU+vec2(uD.x,-uD.y)).rgb+texture2D(uA,vU+vec2(-uD.x,uD.y)).rgb)*.25;float l=dot(c,vec3(.2126,.7152,.0722));if(!(l>=0.&&l<400.)){c=vec3(0.);l=0.;}c=min(c,vec3(6.));gl_FragColor=vec4(c*smoothstep(.55,1.7,l),1.);}`, { uA: { value: null }, uD: { value: new T.Vector2() } });
  const mF = pas(`uniform sampler2D uA,uV,uB,uC;uniform float uExp,uVol,uOsc,uSd,uVin;uniform vec2 uRes;vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
    void main(){vec3 c=texture2D(uA,vU).rgb+texture2D(uV,vU).rgb*uVol+texture2D(uB,vU).rgb*.10+texture2D(uC,vU).rgb*.16;vec2 q=vU-.5;c*=1.-uVin*smoothstep(.25,.95,length(q*vec2(1.05,1.15)));c*=uExp;c=aces(c*.92);
    float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.05);c=mix(c,c*c*(3.-2.*c),.22);c=pow(c,vec3(1./2.2));c=mix(c,vec3(.052,.075,.078),uOsc);float g=fract(sin(dot(gl_FragCoord.xy+uSd*61.,vec2(12.9898,78.233)))*43758.5453);c+=(g-.5)*.020;gl_FragColor=vec4(c,1.);}`, { uA: { value: R0.texture }, uV: { value: RV.texture }, uB: { value: B1.texture }, uC: { value: B3.texture }, uExp: { value: 1 }, uVol: { value: .026 }, uOsc: { value: 0 }, uSd: { value: 0 }, uVin: { value: .55 }, uRes: { value: new T.Vector2() } });
  const pinta = (m, d) => { om.material = m; re.setRenderTarget(d); re.render(oe, oc); };

  let W = 1, H = 1, esc = 1, sucio = true;
  function medir(w, h, px) { W = w; H = h; esc = px; re.setPixelRatio(1); re.setSize(Math.max(2, Math.round(w * px)), Math.max(2, Math.round(h * px)), false); const a = lienzo.width, b = lienzo.height; R0.setSize(a, b); const s = (r, k) => r.setSize(Math.max(2, a / k | 0), Math.max(2, b / k | 0)); s(RV, 2); s(RV2, 2); s(B1, 4); s(B2, 4); s(B3, 12); s(B4, 12); polvo.material.uniforms.uPx.value = px * h / 900; sucio = true; }

  // Estado que controla la página
  const E = { x: 0, y: 1.35, z: 6, gx: 0, gy: 0, fov: 30, sx: 0, sy: 0, hora: 0, tipo: 'tela', p: 0, op: 1, oscuro: 0, viento: .5, exp: 1, ventana: 'tres', capa: null, capaOp: 0, claro: 0 };   // claro: luz pareja para que los colores se vean fieles   // capa: { tipo, p, delante }
  const tela = lin('#d8cbb3'), telaM = tela.clone(), pared = lin('#48616a'), paredM = pared.clone(), mad = lin('#8a6444'), madM = mad.clone(), capaC = lin('#efece4'), capaM = capaC.clone(), marco = lin('#d9d6cc'), marcoM = marco.clone(), pared0 = pared.clone(), brilla = v => v.x * .2126 + v.y * .7152 + v.z * .0722; let veta = 0;
  // Coloca una cortina y dice cuánta luz deja: hueco libre, parte abierta, brillo de la tela
  function poner(c, i, dos, L, V) {
    const ti = TIPOS.indexOf(c.tipo), p = lim(c.p), k = K[c.tipo], dz = dos ? (i ? -.045 : .06) : 0, w0 = V[1] - V[0], h0 = V[3] - V[2]; k.g.visible = c.op > .003; k.g.position.z = dz; let ab = [...V], cu = [-1.42, 1.42, .02, TOPE], tr = .12, area = 1;
    k.g.traverse(o => { o.renderOrder = dos ? (i ? 2 : 5) : 3; }); k.telas.forEach(m => { const u = m.uniforms; u.uPres.value = c.op; u.uPp.value = p; u.uZ.value = dz; u.uCapa.value = i; u.uTela.value.copy(c.color); });
    if (ti < 2) { const w = mez(AN / 2 + .012, AN * .125, p), g = Math.max(0, AN / 2 - w * (1 + .02 * p)); U.uGap.value[i] = g; ab[0] = -Math.min(g, V[1]); ab[1] = Math.min(g, V[1]); tr = ti ? .62 : .16; area = Math.min(1, g / V[1]); }
    else if (ti === 2) { const yb = mez(.12, 2.22, p); U.uYb.value[i] = yb; k.pano.scale.y = TOPE - yb; k.peso.position.y = yb; const r = mez(.024, .042, p); k.tubo.scale.set(r, 1, r); const a = k.pano.geometry.attributes; for (let j = 0; j < a.uv.count; j++) a.uv.setXY(j, a.position.getX(j), a.position.getY(j) * (TOPE - yb) + yb); a.uv.needsUpdate = true; ab[3] = lim(yb, V[2], V[3]); tr = .07; area = (ab[3] - V[2]) / h0; cu = [-1.31, 1.31, yb, TOPE]; }
    else if (ti === 3) { const yb = k.pon(p); U.uYb.value[i] = yb; ab[3] = lim(yb, V[2], V[3]); tr = .10; area = (ab[3] - V[2]) / h0; cu = [-1.31, 1.31, yb, TOPE]; }
    else if (ti === 4) { let mx = -2; k.t.forEach((g, j) => { const x = mez(-1.45 + j * .578, -1.45 + j * .05, p); g.position.set(x, 0, ZC + .05 - j * .024); mx = Math.max(mx, x + .59); }); U.uGap.value[i] = mx; ab[0] = lim(mx, V[0], V[1]); tr = .09; area = (V[1] - ab[0]) / w0; cu = [-1.45, mx, .05, TOPE]; }
    else { const gi = lim(p / .6), su = lim((p - .6) / .4), [zf, an] = k.pon(gi, su); U.uYb.value[i] = zf; U.uTilt.value = an; const pa = 1 - Math.min(1, Math.abs(Math.sin(an + Math.atan2(L.y, -L.z))) * .86 + .1); area = mez(pa, 1, su); tr = .05 + pa * .5; ab[3] = V[2] + h0 * Math.max(area, .02); cu = [-1.3, 1.3, zf, TOPE]; }
    if (c.op < 1) { ab = ab.map((v, j) => mez(V[j], v, c.op)); area = mez(1, area, c.op); } U.uTipo.value[i] = ti; U.uOp.value[i] = c.op; U.uCol.value[i].copy(c.color); return { ti, ab, cu, tr: tr * c.op, area, color: c.color };
  }
  function aplicar(t, dt) {
    const a = 1 - Math.exp(-dt * 5); telaM.lerp(tela, a); paredM.lerp(pared, a); madM.lerp(mad, a); capaM.lerp(capaC, a); marcoM.lerp(marco, a); K.persiana.mad.uniforms.uC.value.copy(madM); U.uPared.value.copy(paredM); mar.uniforms.uC.value.copy(marcoM); mar.uniforms.uVe.value = mez(mar.uniforms.uVe.value, veta, a); zoc.uniforms.uC.value.copy(paredM).multiplyScalar(.80).addScalar(.055);
    const h = hora(E.hora), el = h.e * Math.PI / 180, L = v3(h.g, Math.tan(el) * Math.hypot(1, h.g), -1).normalize(); U.uL.value.copy(L); U.uSol.value.set(...h.s); U.uCielo.value.set(...h.c); mp.uniforms.uPai.value.set(...h.p); mp.uniforms.uNoc.value = sua((E.hora - .88) / .12); U.uTi.value = t; U.uViento.value = E.viento;
    const lu = h.l; U.uLamp.value.set(1.9 * lu, 1.12 * lu, .52 * lu); pan.uniforms.uEm.value = lu * 2.6; lam.forEach(q => q.visible = E.hora > .82);
    // ventana elegida
    const mo = MV[E.ventana].m, V = mo.v; for (const n in MV) MV[n].g.visible = n === E.ventana; U.uVen.value.set(...V); U.uArco.value = mo.arco || 0; U.uDiv.value.set(mo.nx ? (V[1] - V[0]) / (mo.nx + 1) : 99, mo.ny ? (V[3] - V[2]) / (mo.ny + 1) : 99, mo.t, mo.tra || -9);
    // cortinas: la principal y, si la hay, una segunda capa delante o detrás
    const pr = { tipo: E.tipo, p: E.p, op: E.op, color: E.tipo === 'persiana' ? madM : telaM }, seg = E.capa && E.capaOp > .003 ? { tipo: E.capa.tipo, p: E.capa.p, op: E.capaOp, color: capaM } : null, lista = seg ? (E.capa.delante ? [seg, pr] : [pr, seg]) : [pr];
    for (const n in K) K[n].g.visible = false; const R = lista.map((c, i) => poner(c, i, !!seg, L, V)); if (!seg) U.uOp.value[1] = 0;
    const A = R[0], B = R[1], f = [1, 1, 1]; let ab = A.ab, area = A.area, pas = 1;
    if (B) { const cb = [B.color.x, B.color.y, B.color.z]; pas = B.area + (1 - B.area) * B.tr; if (B.ti === 1) { for (let i = 0; i < 3; i++) f[i] = B.area + (1 - B.area) * mez(1, cb[i], .5) * B.tr; area *= pas; } else { ab = [Math.max(ab[0], B.ab[0]), Math.min(ab[1], B.ab[1]), Math.max(ab[2], B.ab[2]), Math.min(ab[3], B.ab[3])]; if (ab[1] < ab[0]) ab[1] = ab[0]; if (ab[3] < ab[2]) ab[3] = ab[2]; area *= B.area; } }
    U.uFac.value.set(...f); U.uAb.value.set(...ab); U.uCu.value.set(...A.cu); const te = A.color, solE = Math.max(-L.z, 0), bri = (i, s, c) => (c * .42 + s * solE * .16) * [te.x, te.y, te.z][i] * A.tr * pas; U.uBrillo.value.set(bri(0, h.s[0], h.c[0]), bri(1, h.s[1], h.c[1]), bri(2, h.s[2], h.c[2])); U.uHalo.value = mez(.35, 1, 1 - area) * E.op * (A.ti === 0 || A.ti === 1 || A.ti === 3 ? 1 : .8) * mez(.4, 1, pas);
    // mancha de sol en el piso y luz que rebota; una pared clara devuelve más luz al cuarto
    const cx = (ab[0] + ab[1]) / 2, cy = (ab[2] + ab[3]) / 2, kk = cy / L.y, fl = area * 4.4 * solE * lim(1 - (kk - 4) / 6, .25, 1); U.uPat.value.set(cx - L.x * kk, 0, ZV - L.z * kk); const rb = (i, a) => (h.s[i] * fl * a + h.c[i] * area * .55 * a) * .34; U.uReb.value.set(rb(0, .40), rb(1, .29), rb(2, .20));
    const lp = brilla(paredM), l0 = brilla(pared0), pc = [paredM.x / lp / (pared0.x / l0), paredM.y / lp / (pared0.y / l0), paredM.z / lp / (pared0.z / l0)], am = i => (h.a[i] + (h.s[i] * fl * .0060 + h.c[i] * area * .020) * [1.05, 1, .95][i] + [.05, .028, .012][i] * lu) * Math.max(.75, 1 + 1.25 * (lp - l0)) * Math.pow(pc[i], .15); const cl = E.claro * brilla(U.uCielo.value) * .22 * mez(.62, 1, area); U.uBal.value = E.claro * .85; U.uAmb.value.set(am(0) + cl, am(1) + cl, am(2) + cl);
    // cámara con desplazamiento de lente, como en foto de arquitectura
    cam.fov = E.fov; cam.aspect = W / H; cam.position.set(E.x, E.y, E.z); cam.rotation.set(E.gx, E.gy, 0, 'YXZ'); cam.updateProjectionMatrix(); cam.projectionMatrix.elements[8] = -E.sx; cam.projectionMatrix.elements[9] = -E.sy; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateMatrixWorld(); U.uCam.value.copy(cam.position);
    mV.uniforms.uInv.value.copy(cam.matrixWorld).multiply(cam.projectionMatrixInverse); mF.uniforms.uOsc.value = E.oscuro; mF.uniforms.uExp.value = E.exp;
  }
  function dibujar(t, dt) {
    aplicar(t, dt); const sd = (t * 7.13) % 1; mV.uniforms.uSd.value = sd; mF.uniforms.uSd.value = sd; re.setRenderTarget(R0); re.render(es, cam);
    if (E.oscuro < .97) { pinta(mV, RV); const bl = (a, b, k) => { mB.uniforms.uA.value = a.texture; mB.uniforms.uD.value.set(k / a.width, 0); pinta(mB, b); mB.uniforms.uA.value = b.texture; mB.uniforms.uD.value.set(0, k / a.height); pinta(mB, a); }; bl(RV, RV2, 1.4); mU.uniforms.uA.value = R0.texture; mU.uniforms.uD.value.set(1 / R0.width, 1 / R0.height); pinta(mU, B1); bl(B1, B2, 1.2); mB.uniforms.uA.value = B1.texture; mB.uniforms.uD.value.set(2 / B1.width, 0); pinta(mB, B3); bl(B3, B4, 1.3); bl(B3, B4, 2.2); }
    pinta(mF, null);
  }
  // Prepara en segundo plano todas las cortinas, para que no haya tirones la primera vez que salen
  async function preparar() {
    const gs = Object.values(K).map(k => k.g), vi = gs.map(g => g.visible); gs.forEach(g => g.visible = true); const listo = re.compileAsync(es, cam); gs.forEach((g, i) => g.visible = vi[i]); await listo;
    const mini = rt({ depthBuffer: true, samples: 4 }); mini.setSize(64, 40);
    for (const t of TIPOS) { await new Promise(r => requestAnimationFrame(r)); const a = { tipo: E.tipo, p: E.p, op: E.op, capa: E.capa }; Object.assign(E, { tipo: t, p: .4, op: 1, capa: null }); aplicar(0, 0); re.setRenderTarget(mini); re.render(es, cam); Object.assign(E, a); }
    mini.dispose();
  }
  const pv = v3(); const enPantalla = (x, y, z) => { pv.set(x, y, z).project(cam); return [(pv.x * .5 + .5) * W, (.5 - pv.y * .5) * H]; };
  return { E, medir, dibujar, preparar, enPantalla, renderer: re, telaA: (c, ya) => { tela.copy(lin(c)); if (ya) telaM.copy(tela); }, maderaA: (c, ya) => { mad.copy(lin(c)); if (ya) madM.copy(mad); }, capaA: (c, ya) => { capaC.copy(lin(c)); if (ya) capaM.copy(capaC); }, marcoA: (c, madera, ya) => { marco.copy(lin(c)); veta = madera ? .85 : 0; if (ya) { marcoM.copy(marco); mar.uniforms.uVe.value = veta; } }, paredA: (c, ya) => { pared.copy(lin(c)); if (ya) paredM.copy(pared); }, volumen: v => mF.uniforms.uVol.value = v };
}
