// The look of things: stone, dry earth, the layers under the ground and the water, all worked out from where a point is, so nothing is ever one flat colour.
import { T } from '../shared/kit.js';
// the well in numbers: each level is H tall with a ledge L deep, N levels, W0 half the width at the top
export const H = 2.2,
  L = 1.05,
  N = 13,
  W0 = 18.5,
  Wn = (n) => W0 - n * L,
  R0 = 2.2,
  CX = 34,
  CZ = 27;
// shared dials. hole: half the width of the square cut in the ground, rnd: radius of the round well, cut: the ground in front has sunk, yw: water level
export const U = Object.fromEntries(
  Object.entries({
    t: 0,
    yw: -26.75,
    hole: 0,
    rnd: 0,
    cut: 0,
    wet: 0,
    pud: 0,
    crk: 1,
    tab: -11,
    damp: 0,
    drip: 0,
    dug: 0,
    lamp: 0,
    rain: 0,
    wr: 99,
    flr: 99,
    cool: 0,
  }).map(([k, v]) => [k, { value: v }]),
);
const DEC = Object.keys(U)
    .map((k) => `uniform float ${k === 't' ? 'uT' : 'u_' + k};`)
    .join(''),
  UU = Object.fromEntries(Object.keys(U).map((k) => [k === 't' ? 'uT' : 'u_' + k, U[k]]));
export const NOISE = `float z1(float n){return fract(sin(n*12.9898)*43758.5453);}float z2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}vec2 z22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float zn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(z2(i),z2(i+vec2(1,0)),f.x),mix(z2(i+vec2(0,1)),z2(i+vec2(1,1)),f.x),f.y);}
float zf(vec2 p){float a=.5,f=0.;for(int i=0;i<4;i++){f+=a*zn(p);p=mat2(.8,.6,-.6,.8)*p*2.03+7.3;a*=.5;}return f;}
vec2 vor(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.,id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=z22(i+g)*.86+.07,r=g+o-f;float d=length(r);if(d<a){b=a;a=d;id=z2(i+g+3.7);}else if(d<b)b=d;}return vec2(b-a,id);}
vec3 zb(vec3 N,vec2 d){vec3 p=-vViewPosition,sx=dFdx(p),sy=dFdy(p),a=cross(sy,N),b=cross(N,sx);float k=dot(sx,a);return normalize(abs(k)*N-sign(k)*(d.x*a+d.y*b));}`;
// the same noise, worked out once into a picture that repeats every 64 units: red is one layer, green is four. Reading it is far cheaper than working it out for every dot
const NT = (() => {
  const n = matchMedia('(pointer:coarse)').matches ? 512 : 1024,
    W = 64,
    d = new Uint16Array(n * n * 2),
    H16 = T.DataUtils.toHalfFloat,
    lat = [0, 1, 2, 3].map((o) => {
      const m = W << o,
        a = new Float32Array(m * m);
      let s = 77 + o * 131;
      for (let i = 0; i < a.length; i++) {
        s = (s * 16807) % 2147483647;
        a[i] = s / 2147483647;
      }
      return a;
    }),
    val = (o, x, y) => {
      const m = W << o,
        a = lat[o],
        X = (x * m) / n,
        Y = (y * m) / n,
        i = X | 0,
        j = Y | 0;
      let u = X - i,
        v = Y - j;
      u = u * u * (3 - 2 * u);
      v = v * v * (3 - 2 * v);
      const i1 = (i + 1) % m,
        j1 = ((j + 1) % m) * m,
        j0 = j * m,
        p = a[j0 + i],
        q = a[j0 + i1],
        r = a[j1 + i],
        t = a[j1 + i1];
      return p + (q - p) * u + (r - p + (p - q - r + t) * u) * v;
    };
  for (let y = 0, k = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const a = val(0, x, y);
      d[k++] = H16(a);
      d[k++] = H16(0.5 * a + 0.25 * val(1, x, y) + 0.125 * val(2, x, y) + 0.0625 * val(3, x, y));
    }
  const t = new T.DataTexture(d, n, n, T.RGFormat, T.HalfFloatType);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.minFilter = T.LinearMipmapLinearFilter;
  t.magFilter = T.LinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 2;
  t.needsUpdate = true;
  return t;
})();
const FAST =
  'uniform sampler2D u_nt;' +
  NOISE.slice(0, NOISE.indexOf('float zn(')) +
  'float zn(vec2 p){return texture2D(u_nt,p/64.).r;}float zf(vec2 p){return texture2D(u_nt,p/64.).g;}' +
  NOISE.slice(NOISE.indexOf('vec2 vor('));
// add our own maths to a standard material
export function patch(m, key, { color = '', rough = '', bump = '', ao = '', glow = '', end = '', vert = '', head = '' } = {}) {
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, UU, m.own || {}, { u_nt: { value: NT } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + DEC + 'varying vec3 vW,vM;').replace(
      '#include <project_vertex>',
      `${vert}
 vec4 zw=vec4(transformed,1.);vec3 zm=objectNormal;
 #ifdef USE_INSTANCING
 zw=instanceMatrix*zw;zm=mat3(instanceMatrix)*zm;
 #endif
 zw=modelMatrix*zw;vW=zw.xyz;vM=mat3(modelMatrix)*zm;
 #include <project_vertex>`,
    );
    const f = (a, b) => {
      if (b) s.fragmentShader = s.fragmentShader.replace(`#include <${a}>`, `#include <${a}>\n` + b);
    };
    f('bumpmap_pars_fragment', DEC + 'varying vec3 vW,vM;\n' + FAST + head);
    f('color_fragment', color);
    f('roughnessmap_fragment', rough);
    f('normal_fragment_maps', bump);
    f('aomap_fragment', ao);
    f('emissivemap_fragment', glow);
    if (end) s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', end + '\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => key;
  return m;
}
// golden stone in courses. It darkens with depth, near the water and in the corners; little lamps warm it at the end
const STONE = {
  color: `vec3 aN=abs(normalize(vM));float flat_=step(.6,aN.y);vec2 p=flat_>.5?vW.xz:(aN.x>aN.z?vW.zy:vW.xy);float fw=length(fwidth(p)),far_=1.-smoothstep(.03,.2,fw);
 float ch=flat_>.5?.72:.55,rw=floor(p.y/ch+.002),ln=mix(.7,1.35,z1(rw+3.)),ux=p.x/ln+z1(rw*1.7)*9.,id=z2(vec2(floor(ux),rw));vec2 f=vec2(fract(ux)*ln,fract(p.y/ch+.002)*ch);float ed=min(min(f.x,ln-f.x),min(f.y,ch-f.y));
 float jo=(1.-smoothstep(.004,.02+fw*.8,ed))*far_,ns=zf(p*.9+vec2(vW.y*.3,aN.x*9.)),fi=zn(p*17.)*.6+zn(p*41.)*.4;fi=mix(.5,fi,far_);
 vec3 c=diffuseColor.rgb;c*=mix(1.,.80+.36*id,mix(.45,.9,far_));c=mix(c,c*vec3(.70,.66,.62),smoothstep(.42,.74,ns)*.8);c=mix(c,c*vec3(1.12,1.07,1.0),smoothstep(.45,.2,ns)*.6);c=mix(c,c*vec3(.95,1.,1.06),step(.72,id)*.6);c*=.88+.24*fi;c*=1.-.55*jo;
 float st=flat_>.5?0.:smoothstep(.5,.78,zf(vec2(p.x*1.9,p.y*.22)));c*=1.-.3*st;
 float m_=max(abs(vW.x),abs(vW.z)),inw=step(m_,18.7)*step(vW.y,.02),dw=vW.y-u_yw;
 if(inw>.5){c*=mix(.5,1.,smoothstep(-.05,.35+.5*ns,dw));c=mix(c,c*vec3(.66,.81,.68),(1.-smoothstep(.2,4.5+3.*ns,dw))*.75);}
 float so=flat_*(1.-smoothstep(.05,1.1,abs(vW.y-u_flr)));if(so>.001){vec3 e=mix(vec3(.60,.42,.26),vec3(.74,.55,.35),smoothstep(.3,.7,zf(p*.35)));e*=.84+.3*zn(p*3.);c=mix(c,e,so);jo*=1.-so;}
 if(u_cool>.001)c=mix(c,vec3(dot(c,vec3(.35,.5,.15)))*vec3(.80,1.05,1.04)*1.18,u_cool*.42*smoothstep(-6.,-19.,vW.y));
 diffuseColor.rgb=c;`,
  rough: `roughnessFactor=mix(roughnessFactor,.45,inw*(1.-smoothstep(0.,.4,dw)));`,
  bump: `if(far_>.02){float hh=(-.012*(1.-so)*(1.-smoothstep(0.,.03,ed))+.006*fi+.012*ns)*far_;normal=zb(normal,vec2(dFdx(hh),dFdy(hh)));}`,
  ao: `float ao=1.;if(inw>.5){float d=clamp(-vW.y/28.6,0.,1.),lv=-vW.y/2.2,g=fract(lv+.0005);ao=mix(1.,.56,d);if(flat_<.5)ao*=mix(1.,.7,smoothstep(.6,1.,g));else{float wd=fract((18.5-m_)/1.05);ao*=mix(.7,1.,smoothstep(0.,.5,wd));}}
 reflectedLight.indirectDiffuse*=ao;reflectedLight.indirectSpecular*=ao;`,
  glow: `if(u_lamp>.001&&inw>.5&&!(vW.z<0.&&-vW.z>abs(vW.x))){float lv=floor(-vW.y/2.2+.01),al=(abs(vW.x)>abs(vW.z)?vW.z:vW.x)/2.1,m2=mod(al+lv,2.),tr=min(m2,2.-m2),dy=(vW.y+(lv+tr)*2.2)*.69;float on=smoothstep(0.,1.,u_lamp*17.-(12.-lv));totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.52,.18)*(1.12*exp(-dy*dy*10.)+.26*exp(-dy*dy*.9))*on;}else if(u_lamp>.001&&vW.z<-4.&&abs(vW.x)<11.){float y=vW.y,ht=y>.1?y-.1:y>-8.85?y+8.85:y>-19.85?y+19.85:y+26.45;totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.55,.22)*(.62*exp(-max(ht,0.)*.75)+.10)*smoothstep(.25,.9,u_lamp)*step(-26.6,y);}`,
};
export const stone = (c = '#c89a63', o = {}, x = {}) =>
  patch(new T.MeshStandardMaterial({ color: c, roughness: 0.92, ...o }), 'stone' + (x.key || ''), { ...STONE, ...x });
// dry ground. kind 'top' is the wide land with the holes cut out of it, 'slab' the piece that sinks away for the cutaway
const EARTH = (slab) => ({
  color: `vec2 p=vW.xz;float r_=length(p),mx=max(abs(p.x),abs(p.y));${slab ? 'if(u_rnd>.01&&r_<u_rnd)discard;' : 'if(u_hole>.01&&mx<u_hole)discard;if(u_rnd>.01&&r_<u_rnd)discard;if(u_cut>.001&&abs(p.x)<34.&&p.y>0.&&p.y<27.)discard;'}
 float fw=length(fwidth(p)),nr=1.-smoothstep(.05,.3,fw),ns=zf(p*.05),nm=zf(p*.33+4.),fi=mix(.5,zn(p*9.)*.5+zn(p*27.)*.5,nr);vec3 c=mix(vec3(.60,.42,.25),vec3(.76,.59,.38),smoothstep(.3,.68,ns));c=mix(c,vec3(.52,.36,.22),smoothstep(.5,.75,nm)*.5);
 c=mix(c,vec3(.60,.55,.30),smoothstep(.52,.7,zf(p*.021+9.))*.45*smoothstep(26.,60.,r_));
 vec2 fp=mat2(.94,.34,-.34,.94)*p/vec2(46.,34.),fi_=floor(fp+vec2(z1(floor(fp.y))*.6,0.)),ff=fract(fp+vec2(z1(floor(fp.y))*.6,0.));float fe=min(min(ff.x,1.-ff.x)*46.,min(ff.y,1.-ff.y)*34.),fk=z2(fi_+2.),fz=smoothstep(64.,90.,r_)*step(.34,fk);vec3 fc=mix(vec3(.62,.50,.27),mix(vec3(.45,.46,.22),vec3(.70,.54,.32),step(.55,fk)),step(.45,fk));fc*=.9+.16*sin((fk>.7?ff.x*46.:ff.y*34.)*2.4)*(1.-smoothstep(.3,1.4,fw));c=mix(c,fc,fz*.62*smoothstep(.6,1.6,fe));c=mix(c,vec3(.50,.40,.24),fz*(1.-smoothstep(.5,1.5,fe))*.6);
 float pa=min(abs(p.x+3.*sin(p.y*.05)+p.y*.10)+step(0.,p.y)*0.,abs(p.y+24.+6.*sin(p.x*.04)));c=mix(c,vec3(.80,.65,.45),(1.-smoothstep(.7,2.0,pa+nm))*.55*smoothstep(5.,12.,r_));
 c*=.86+.28*fi;
 float cm=u_crk*nr*smoothstep(.30,.52,zf(p*.09+2.)+.35*(1.-smoothstep(4.,26.,r_))),ck=0.,cd=1.;vec2 v=vec2(1.,.5);if(cm>.01){vec2 q=p*1.15+vec2(zn(p*1.6),zn(p*1.6+9.))*.38;v=vor(q);vec2 v2=vor(q*2.7+3.);ck=(1.-smoothstep(.025,.075+fw,v.x))*cm;float c2=(1.-smoothstep(.02,.07+fw*2.,v2.x))*cm*.55;c*=1.+(v.y-.5)*.30*cm;c=mix(c,c*vec3(1.10,1.08,1.04),smoothstep(.05,.22,v.x)*(1.-smoothstep(.22,.5,v.x))*cm);c=mix(c,vec3(.17,.10,.06),ck*.92);c=mix(c,vec3(.27,.17,.10),c2);}
 float wt=clamp(u_wet*1.25-.25*nm,0.,1.),pm=zf(p*.17+21.)+.10*(1.-smoothstep(2.,15.,abs(r_-7.))),pd=smoothstep(.60-.13*u_pud,.63-.13*u_pud,pm)*step(.02,u_pud);c*=mix(vec3(1.),vec3(.50,.45,.43),wt);c=mix(c,vec3(.17,.14,.11),pd*.85);
 diffuseColor.rgb=c;`,
  rough: `roughnessFactor=mix(mix(roughnessFactor,.55,wt),.045,pd);`,
  bump: `if(nr>.02){float hh=(cm>.01?-.05*ck+.03*smoothstep(0.,.3,v.x)*cm:0.)+.012*fi+.03*nm;hh*=nr*(1.-pd);if(pd>.01&&u_rain>.01){vec2 g=p*2.6;vec2 ic=floor(g),fc=fract(g)-.5;float ph=fract(uT*1.7+z2(ic)),rr=length(fc);hh+=.006*sin((rr-ph*.6)*52.)*(1.-ph)*smoothstep(.16,0.,abs(rr-ph*.5))*pd*u_rain;}normal=zb(normal,vec2(dFdx(hh),dFdy(hh)));}`,
  ao: `if(vW.y<-.2)reflectedLight.indirectDiffuse*=.7;`,
});
export const earth = (slab) => patch(new T.MeshStandardMaterial({ roughness: 0.97 }), 'earth' + (slab ? 1 : 0), EARTH(slab));
// the cut face: soil, sand, pebbles, clay, tired rock. Rain creeps down from the top, and below the wet line every gap is full of water
export const soil = () =>
  patch(new T.MeshStandardMaterial({ roughness: 0.95 }), 'soil', {
    color: `vec2 p=vec2(vW.x+vW.z,vW.y);if(u_dug>.01&&abs(vW.x)<u_rnd&&vW.z<.5&&vW.y>-u_dug)discard;
 float d=-p.y+.9*(zf(vec2(p.x*.11,3.))-.5)+.35*(zn(vec2(p.x*.6,1.))-.5),nz=zf(p*1.4),fi=zn(p*15.)*.55+zn(p*38.)*.45;
 vec3 top=vec3(.42,.27,.16),sand=mix(vec3(.80,.60,.36),vec3(.72,.50,.29),smoothstep(.35,.65,zf(vec2(p.x*.25,p.y*2.6))));vec2 g=vor(p*vec2(1.5,2.1)+zn(p)*.4);vec3 peb=mix(vec3(.50,.36,.24),mix(vec3(.62,.52,.42),vec3(.74,.60,.44),g.y),smoothstep(.05,.16,g.x));vec3 clay=mix(vec3(.60,.33,.20),vec3(.50,.27,.17),smoothstep(.3,.7,zf(vec2(p.x*.3,p.y*1.5+8.))));vec2 k=vor(p*vec2(.42,.62)+zf(p*.7)*.8);vec3 rock=mix(vec3(.27,.21,.17),mix(vec3(.47,.38,.30),vec3(.56,.45,.34),k.y),smoothstep(.0,.05,k.x));
 vec3 c=mix(top,sand,smoothstep(.55,.75,d));c=mix(c,peb,smoothstep(4.3,4.55,d));c=mix(c,clay,smoothstep(6.6,6.85,d));c=mix(c,rock,smoothstep(10.2,10.5,d));
 float rt=smoothstep(.93,1.,1.-abs(zn(vec2(p.x*3.+sin(p.y*3.)*.4,p.y*.5))-.5)*2.)*smoothstep(1.9,.2,d);c=mix(c,vec3(.74,.60,.42),rt*.5);c*=.80+.40*fi;c*=.84+.32*nz;
 float fr=u_damp*(.80+.40*zf(vec2(p.x*.55,2.)))-(-p.y),dm=smoothstep(-.12,.5,fr);c*=mix(vec3(1.),vec3(.52,.47,.45),dm*step(.01,u_damp)*(1.-smoothstep(5.,16.,u_damp)*.55));
 float cl_=p.x*2.6,ci=floor(cl_),sp=.55+.5*z1(ci+5.),yy=p.y*.55+uT*sp+z1(ci)*7.,fy=fract(yy),dx=abs(fract(cl_)-.5+.16*sin(p.y*2.+ci))/2.6,dr=smoothstep(.032,.008,dx)*smoothstep(.0,.03,fy)*smoothstep(.34,.03,fy)*step(.5,z2(vec2(ci,floor(yy))))*step(0.,fr+.5)*u_drip*step(u_tab,p.y);
 float tb=u_tab+.35*(zf(vec2(p.x*.16,6.))-.5)-p.y,ws=smoothstep(-.10,.18,tb);c=mix(c,c*vec3(.36,.50,.55)+vec3(.012,.055,.075),ws);float gl=ws*smoothstep(.35,.8,zn(p*vec2(1.1,2.3)+vec2(uT*.35,uT*.13))*zn(p*vec2(2.7,5.)-uT*.3)*1.5);c=mix(c,vec3(.30,.52,.57),gl*.20+smoothstep(.10,.0,abs(tb-.05))*.35);c=mix(c,vec3(.70,.88,.95),dr*.9);
 diffuseColor.rgb=c;`,
    rough: `roughnessFactor=mix(roughnessFactor,.35,ws);`,
    bump: `{float hh=.03*fi+.05*nz+.05*smoothstep(.0,.25,g.x)*smoothstep(4.2,4.6,d)*(1.-smoothstep(6.6,6.9,d));normal=zb(normal,vec2(dFdx(hh),dFdy(hh))*.7);}`,
  });
// mud walls and thatch: a little uneven, darker near the ground
export const mud = (o = {}) =>
  patch(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, ...o }), 'mud', {
    color: `{vec2 p=vec2(vW.x+vW.z,vW.y);float a=zf(p*.8),b=zn(p*7.);diffuseColor.rgb*=(.80+.34*a)*(.92+.16*b);diffuseColor.rgb*=mix(.68,1.,smoothstep(0.,.9,vW.y+a*.4));}`,
  });
// the water: deep green, clear at the edges so the drowned steps show, ripples, and the picture from below laid on top
export function pool() {
  const m = new T.MeshStandardMaterial({ color: '#0e2a1e', roughness: 0.06, transparent: true, envMapIntensity: 0.55 });
  m.own = { mir: { value: null }, mm: { value: new T.Matrix4() }, on: { value: 0 } };
  return patch(m, 'pool', {
    head: `uniform sampler2D mir;uniform mat4 mm;uniform float on;float wv(vec2 p){return zn(p*.55+uT*.22)*.62+zn(p*1.3-uT*.31)*.30+zn(p*3.1+vec2(uT*.7,-uT*.5))*.05;}`,
    color: `vec2 p=vW.xz;float r_=length(p),m_=max(abs(p.x),abs(p.y));if(u_wr<20.&&r_>u_wr)discard;if(u_cut>.001&&p.y>0.)discard;float n_=floor((18.5-m_)/1.05),fl=-n_*2.2,dp=u_wr<20.?6.:max(0.,vW.y-fl);if(p.y<0.&&abs(p.x)<9.5&&u_wr>=20.)dp=max(dp,1.4+.25*(-p.y));float am=mix(.42,.965,1.-exp(-dp*.85));vec3 c=mix(vec3(.10,.24,.14),vec3(.018,.085,.052),1.-exp(-dp*.7));float al=smoothstep(.52,.8,zf(p*.5+vec2(uT*.02,3.)))*step(20.,u_wr);c=mix(c,vec3(.10,.20,.06),al*.35);diffuseColor=vec4(c,am);float eg=1.-smoothstep(0.,.10,dp);`,
    bump: `float wh=wv(p)*.05;float wf=1.-smoothstep(.05,.5,length(fwidth(p)));vec2 wd=vec2(dFdx(wh),dFdy(wh))*wf*.55;normal=zb(normal,wd);`,
    end: `{vec4 mp=mm*vec4(vW,1.);vec2 uv=mp.xy/mp.w+(vec2(wv(p),wv(p+31.))-.49)*.020;float fr=.05+.95*pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),4.);vec3 rf=texture2D(mir,clamp(uv,.002,.998)).rgb;outgoingLight=mix(outgoingLight,rf,on*clamp(fr*1.15+.10,0.,.86));diffuseColor.a=max(diffuseColor.a,on*fr);outgoingLight+=vec3(.35,.42,.34)*eg*.25*(.4+.6*zn(p*3.+uT*.6));}`,
  });
}
