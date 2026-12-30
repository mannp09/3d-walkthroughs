// The look of the film: rough natural surfaces, lit windows, lamps that glow, pools of light, wires with gold pulses in them, and steam, fire and water.
import { T, sin, cos, PI, TAU, max, min, floor, cl, ease, sky, rng } from '../shared/kit.js';
export const U = { t: { value: 0 }, px: { value: 0.001 }, night: { value: 0 }, ph: { value: 0 }, fog: { value: new T.Color('#6d6a8c') }, far: { value: 1900 } };
const HQ =
  'float hq(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}float nq(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hq(i),hq(i+vec3(1,0,0)),f.x),mix(hq(i+vec3(0,1,0)),hq(i+vec3(1,1,0)),f.x),f.y),mix(mix(hq(i+vec3(0,0,1)),hq(i+vec3(1,0,1)),f.x),mix(hq(i+vec3(0,1,1)),hq(i+vec3(1,1,1)),f.x),f.y),f.z);}';
// one natural surface for nearly everything. noise: how uneven the colour is, scale: how fine, glow: how much it shines by itself, pane: 1 means dark glass that only shows its own light,
// hole: {value:Vector4} a round opening in the world, anything inside it is cut away
export const mat = (o = {}) => {
  const { noise = 0.16, scale = 1.2, glow = 0, pane = 0, hole = null, ...r } = o,
    m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, ...r });
  m.u = { uN: { value: noise }, uS: { value: scale }, uE: { value: glow }, uP: { value: pane } };
  if (hole) m.u.hole = hole;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, m.u);
    s.vertexShader =
      'varying vec3 op,wq;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvec4 oq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\noq=instanceMatrix*oq;\n#endif\nop=oq.xyz;wq=(modelMatrix*oq).xyz;',
      );
    s.fragmentShader =
      'varying vec3 op,wq;uniform float uN,uS,uE,uP;' +
      (hole ? 'uniform vec4 hole;' : '') +
      HQ +
      '\n' +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          (hole ? 'float hd=distance(wq,hole.xyz)-hole.w;if(hd<0.)discard;\n' : '') +
            '#include <color_fragment>\nvec3 own=diffuseColor.rgb;vec3 rq=mat3(.36,.48,-.8,-.8,.60,.0,.48,.64,.6)*op*uS;float fw=length(fwidth(op))*uS,nn=mix(nq(rq)*.6+nq(rq*4.3+7.)*.4,.5,smoothstep(.35,1.3,fw*3.));diffuseColor.rgb*=1.+uN*(nn-.5)*2.;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.012,.018,.035),uP);',
        )
        .replace(
          '#include <emissivemap_fragment>',
          '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=own*uE;' +
            (hole ? 'totalEmissiveRadiance+=vec3(1.,.62,.16)*1.6*(1.-smoothstep(0.,.012+hole.w*.012,hd))*step(.001,hole.w);' : ''),
        );
  };
  m.customProgramCacheKey = () => 'mat' + (hole ? 1 : 0);
  return m;
};
export const HOLE = { value: new T.Vector4(0, 0, 0, 0) };
// the ground: meadow, fields in patches, dry grass on the hills
export const ground = () => {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 });
  m.onBeforeCompile = (s) => {
    s.vertexShader = 'varying vec3 op;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nop=transformed;');
    s.fragmentShader =
      'varying vec3 op;' +
      HQ +
      '\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        '#include <color_fragment>\nfloat dc=length(op-cameraPosition),a=nq(vec3(op.xz*.021,1.))*.6+nq(vec3(op.xz*.09,2.))*.4,b=mix(nq(vec3(op.xz*1.7,3.)),.5,smoothstep(30.,140.,dc)),c=mix(nq(vec3(op.xz*9.,4.)),.5,smoothstep(8.,40.,dc));diffuseColor.rgb*=.72+.42*a+.2*(b-.5)+.3*(c-.5);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.25,1.08,.7),smoothstep(.5,.72,nq(vec3(op.xz*.013,9.))));',
      );
  };
  return m;
};
// city blocks: a grid of windows that come on one by one. on: how far the wave of light has reached
export const CITY = { on: { value: 0 }, day: { value: 0 }, sag: { value: 1 } };
export const tower = () => {
  const m = new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.7 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { on: CITY.on, day: CITY.day, sag: CITY.sag });
    s.vertexShader =
      'varying vec3 lp,ln,sc,ic;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nsc=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));lp=position*sc;ln=normal;ic=instanceMatrix[3].xyz;',
      );
    s.fragmentShader =
      'varying vec3 lp,ln,sc,ic;uniform float on,day,sag;' +
      HQ +
      'vec4 winv;\n' +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
 winv=vec4(0.);if(abs(ln.y)<.5){vec2 q=abs(ln.x)>.5?vec2(lp.z,lp.y+sc.y*.5):vec2(lp.x,lp.y+sc.y*.5);float sd=hq(vec3(ic.xz*.37,3.)),cw=mix(2.7,4.2,sd);vec2 cs=vec2(cw,3.5);vec2 g=q/cs,id=floor(g),f=fract(g);float w=max(fwidth(g.x),fwidth(g.y));vec2 a=abs(f-vec2(.5,.54)),hw=vec2(mix(.26,.44,hq(vec3(ic.xz,8.))),.30);vec2 e=smoothstep(hw+w*.6+.01,hw-w*.6-.01,a);float in1=e.x*e.y*step(4.2,q.y)*step(q.y,sc.y-1.4);
 float h1=hq(vec3(id*1.7+ic.xz*.13,ln.x*3.+ln.z*7.+20.)),h2=hq(vec3(id.yx*2.3+ic.xz*.21,5.+ln.x*3.+ln.z)),far=smoothstep(.45,1.1,w);float lit=smoothstep(h1*.88+.12,h1*.88+.14,on);
 float base=step(h1,.07);lit=max(lit*step(h2,.74),base);vec3 wc=mix(vec3(1.,.50,.16),mix(vec3(1.,.66,.32),vec3(.78,.88,1.),step(.86,h2*1.3)),h2);float k=mix(in1*lit,(.24*smoothstep(.12,1.,on)+.02),far);diffuseColor.rgb*=.86+.24*nq(vec3(q*.35,ic.x));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.05,.07,.10),mix(in1,.42,far)*.9);winv=vec4(wc*k*(.75+.7*h1),1.);
 float gf=smoothstep(.35,.0,abs(q.y-2.)-1.1)*step(hq(vec3(ic.xz,2.)),.8);winv.rgb+=vec3(1.,.66,.32)*gf*.55*on*(1.-far*.4);}else diffuseColor.rgb*=.55;`,
        )
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=winv.rgb*1.15*sag*(1.-day*.93);');
  };
  return m;
};
// lamps, headlights, far windows: soft round glows. list: {p,c,s: size in metres, m: smallest size on screen in points}
export function glows(L, k = 1) {
  const n = L.length,
    p = new Float32Array(n * 3),
    c = new Float32Array(n * 3),
    s = new Float32Array(n * 2),
    K = new T.Color();
  L.forEach((l, i) => {
    p.set(l.p, i * 3);
    K.set(l.c || '#ffc27a');
    const b = l.b ?? 1;
    c.set([K.r * b, K.g * b, K.b * b], i * 3);
    s.set([l.s || 1.4, l.m || 3], i * 2);
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(p, 3));
  g.setAttribute('color', new T.BufferAttribute(c, 3));
  g.setAttribute('sz', new T.BufferAttribute(s, 2));
  const m = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: { px: U.px, k: { value: k }, hi: { value: 1 } },
    vertexShader:
      'attribute vec3 color;attribute vec2 sz;varying vec3 vC;uniform float px,hi;void main(){vec4 v=modelViewMatrix*vec4(position,1.);float d=max(.1,-v.z),q=sz.x/(px*d);vC=color*min(1.,1.6/(1.+d*.0009));gl_PointSize=min(420.,max(q,sz.y))*hi;gl_Position=projectionMatrix*v;gl_Position.z-=.0002*gl_Position.w;}',
    fragmentShader:
      'varying vec3 vC;uniform float k;void main(){float d=length(gl_PointCoord-.5)*2.;float a=exp(-d*d*16.)*1.2+.34*pow(max(0.,1.-d),2.2);gl_FragColor=vec4(vC*a*k,1.);}',
  });
  const o = new T.Points(g, m);
  o.frustumCulled = false;
  o.renderOrder = 6;
  o.move = (i, x, y, z) => {
    p[i * 3] = x;
    p[i * 3 + 1] = y;
    p[i * 3 + 2] = z;
    g.attributes.position.needsUpdate = true;
  };
  return o;
}
// light lying on the ground: {p,r,c, a: angle, l: stretch}
export function pools(L, k = 0.5) {
  const p = [],
    u = [],
    c = [],
    K = new T.Color();
  L.forEach((l) => {
    K.set(l.c || '#ffb765');
    const b = l.b ?? 1,
      ca = cos(l.a || 0),
      sa = sin(l.a || 0),
      r = l.r,
      q = r * (l.l || 1);
    for (const [x, z] of [
      [-1, -1],
      [-1, 1],
      [1, 1],
      [-1, -1],
      [1, 1],
      [1, -1],
    ]) {
      const X = x * q,
        Z = z * r;
      p.push(l.p[0] + X * ca + Z * sa, l.p[1], l.p[2] - X * sa + Z * ca);
      u.push(x, z);
      c.push(K.r * b, K.g * b, K.b * b);
    }
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
  const m = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    polygonOffset: true,
    polygonOffsetFactor: -4,
    polygonOffsetUnits: -8,
    uniforms: { k: { value: k } },
    vertexShader:
      'attribute vec3 color;varying vec3 vC;varying vec2 q;void main(){q=uv;vC=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 vC;varying vec2 q;uniform float k;void main(){float d=length(q),a=pow(max(0.,1.-d),1.7);gl_FragColor=vec4(vC*a*k,1.);}',
  });
  const o = new T.Mesh(g, m);
  o.frustumCulled = false;
  o.renderOrder = 2;
  return o;
}
// wires. Each: {P: points along it, from the plant toward the house, r: thickness, hr: size of the glow, gap: metres between pulses, len: length of a pulse, b: brightness, c: colour of the metal, ph: its own timing}
// they always face the camera and never get thinner than a hair, so a far line still reads. heat turns the metal red
// (ends: 1 fades the glow where a tightly bent wire points straight at the camera, so it never makes a star)
// tight: 1 makes the glow narrower where the wire bends sharply, so it never folds over itself
const bend = (P, hr, r) => {
  const n = P.length,
    h = P.map((q, i) => {
      if (!i || i === n - 1) return hr;
      const a = q.clone().sub(P[i - 1]),
        b = P[i + 1].clone().sub(q),
        k = a.angleTo(b);
      return min(hr, max(r * 2.2, (0.55 * (a.length() + b.length())) / 2 / max(k, 1e-4)));
    });
  for (let j = 0; j < 2; j++) {
    for (let i = 1; i < n; i++) h[i] = min(h[i], h[i - 1] + 0.3 * P[i].distanceTo(P[i - 1]));
    for (let i = n - 2; i >= 0; i--) h[i] = min(h[i], h[i + 1] + 0.3 * P[i].distanceTo(P[i + 1]));
  }
  return h;
};
export function wires(L, { minpx = 1.1, hpx = 4.5 } = {}) {
  const p = [],
    tn = [],
    a = [],
    b = [],
    c = [],
    ix = [],
    K = new T.Color();
  for (const w of L) {
    const P = w.P.map((q) => (q.isVector3 ? q : new T.Vector3(...q)));
    let s = w.u0 || 0;
    K.set(w.c || '#2b2f38');
    const hr = w.tight ? bend(P, w.hr, w.r) : null;
    P.forEach((q, i) => {
      if (i) s += q.distanceTo(P[i - 1]);
      const d = P[min(P.length - 1, i + 1)]
          .clone()
          .sub(P[max(0, i - 1)])
          .normalize(),
        o = p.length / 3;
      for (const e of [-1, 1]) {
        p.push(q.x, q.y, q.z);
        tn.push(d.x, d.y, d.z);
        a.push(e, s, w.r, hr ? hr[i] : (w.hr ?? w.r * 9));
        b.push(w.gap || 8, w.len || 1, w.b ?? 1, w.ph || 0);
        c.push(K.r, K.g, K.b);
      }
      if (i < P.length - 1) ix.push(o, o + 1, o + 2, o + 1, o + 3, o + 2);
    });
  }
  const g = new T.BufferGeometry();
  for (const [k, v, n] of [
    ['position', p, 3],
    ['tn', tn, 3],
    ['aa', a, 4],
    ['ab', b, 4],
    ['color', c, 3],
  ])
    g.setAttribute(k, new T.Float32BufferAttribute(v, n));
  g.setIndex(ix);
  const u = {
    px: U.px,
    ph: { value: 0 },
    k: { value: 1 },
    heat: { value: 0 },
    minpx: { value: minpx },
    hpx: { value: hpx },
    fogc: U.fog,
    far: U.far,
    cut: { value: 1e9 },
    shift: { value: 0 },
    bare: { value: 0 },
    ends: { value: 0 },
  };
  const m = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    blending: T.CustomBlending,
    blendSrc: T.OneFactor,
    blendDst: T.OneMinusSrcAlphaFactor,
    uniforms: u,
    vertexShader: `attribute vec3 tn,color;attribute vec4 aa,ab;varying vec4 q,e;varying vec3 vC;varying float dd;uniform float px,minpx,hpx,shift,ends;
 void main(){vec4 v=modelViewMatrix*vec4(position,1.);vec3 tv=normalize((modelViewMatrix*vec4(tn,0.)).xyz);v.xyz-=normalize(v.xyz-tv*dot(v.xyz,tv))*shift;vec3 n=cross(tv,normalize(v.xyz));float l=length(n);n=l>1e-3?n/l:vec3(1,0,0);float d=max(.02,-v.z),ms=length(modelMatrix[0].xyz),r=max(aa.z*ms,minpx*.5*px*d),h=max(aa.w*ms,hpx*px*d);h=max(h,r*1.5);v.xyz+=n*h*aa.x;q=vec4(aa.x,aa.y,r/h,h/ms);e=ab;e.z*=mix(1.,smoothstep(.25,.75,l),ends);vC=color;dd=d;gl_Position=projectionMatrix*v;}`,
    fragmentShader: `varying vec4 q,e;varying vec3 vC;varying float dd;uniform float ph,k,heat,far,cut,px,bare;uniform vec3 fogc;void main(){float x=abs(q.x),aw=fwidth(q.x)*1.2,core=1.-smoothstep(q.z-aw,q.z+aw,x);float f=fract(q.y/e.x-ph-e.w);float du=(f-.5)*e.x;float ln=max(e.y,q.w*.45),hd=du-ln*.5,z=max(0.,hd)/max(q.w,1e-4),tl=hd<0.?exp(hd/ln*1.25):1.;float r2=(x*x/mix(.35,1.,tl)+z*z)*1.1;float hal=tl*(exp(-r2*8.)*.6+exp(-r2*50.)*.3);hal*=smoothstep(1.,.75,x);float hot=(1.-smoothstep(0.,q.w*q.z*1.4+1e-4,hd))*smoothstep(.08,.45,tl);
 float fg=1.-smoothstep(far*.55,far*1.15,dd);float sh=.75+.55*sqrt(max(0.,1.-min(1.,x*x/(q.z*q.z))))*(1.-.0*q.x);vec3 metal=vC*sh;metal=mix(metal,vec3(1.,.16,.03)*(.6+.8*sh),heat);vec3 gold=vec3(1.,.42,.055),wh=vec3(1.,.80,.36);vec3 col=mix(metal,mix(gold,wh,smoothstep(.95,.1,x/q.z)),hot*min(1.,e.z*k));col=mix(fogc,col,mix(.25,1.,fg));float on=step(q.y,cut);core*=mix(1.,hot*min(1.,e.z*k),bare);float cov=min(.62,hal*e.z*k*.75);gl_FragColor=vec4((col*core+gold*hal*e.z*k*mix(.35,1.,fg)*(1.-core*.6)+vec3(1.,.12,.02)*heat*.5*exp(-x*x*7.)*(1.-core))*on,max(core,cov*(1.-core))*on);
 #include <colorspace_fragment>
 }`,
  });
  const o = new T.Mesh(g, m);
  o.frustumCulled = false;
  o.renderOrder = 4;
  o.u = u;
  return o;
}
// a slack wire between two points
export const span = (a, b, sag = 1, n = 14) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const k = i / n;
    return new T.Vector3(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - sag * 4 * k * (1 - k), a[2] + (b[2] - a[2]) * k);
  });
// steam, smoke, fire and sparks: soft puffs that travel a bent way. Each source: {a,b,c: start, bend, end, n, s0,s1: size, r0,r1: scatter, v: speed, k: strength, col, col2, ring: 1 scatters on a circle round x}
export function puffs(L, { add = false, soft = 1 } = {}) {
  const g = new T.InstancedBufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  const A = [[], [], [], [], [], [], []],
    R = rng(97),
    K = new T.Color();
  let n = 0;
  for (const l of L)
    for (let i = 0; i < l.n; i++) {
      n++;
      A[0].push(...l.a, R());
      A[1].push(...l.b, R());
      A[2].push(...l.c, R());
      A[3].push(l.s0, l.s1, l.r0, l.r1);
      A[4].push(l.v, l.k ?? 1, (i + R() * 0.6) / l.n, l.id || 0);
      K.set(l.col || '#ffffff');
      A[5].push(K.r, K.g, K.b, l.ring || 0);
      K.set(l.col2 || l.col || '#ffffff');
      A[6].push(K.r, K.g, K.b);
    }
  ['pa', 'pb', 'pc', 'sz', 'mv', 'c1', 'c2'].forEach((k, i) => g.setAttribute(k, new T.InstancedBufferAttribute(new Float32Array(A[i]), i === 6 ? 3 : 4)));
  g.instanceCount = n;
  const u = { t: { value: 0 }, k: { value: new T.Vector4(1, 1, 1, 1) }, sf: { value: soft }, tint: { value: new T.Color('#ffffff') } };
  const m = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: add ? T.AdditiveBlending : T.NormalBlending,
    uniforms: u,
    vertexShader: `attribute vec4 pa,pb,pc,sz,mv,c1;attribute vec3 c2;uniform float t;uniform vec4 k;varying vec2 q;varying vec4 vC;varying float sd;void main(){float l=fract(mv.z+t*mv.x),o=1.-l;vec3 p=pa.xyz*o*o+pb.xyz*2.*o*l+pc.xyz*l*l;float a=pa.w*6.283+l*c1.w*2.,r=mix(sz.z,sz.w,l)*sqrt(pb.w);vec3 of=c1.w>.5?vec3((pc.w-.5)*.4,cos(a),sin(a))*mix(sz.z,sz.w,l)*(.72+.28*pb.w):vec3(cos(a),(pc.w-.5)*1.6,sin(a))*r;vec4 v=modelViewMatrix*vec4(p+of,1.);float s=mix(sz.x,sz.y,l)*(.7+.6*pc.w)*length(modelMatrix[0].xyz);float ro=pc.w*6.+l*(pb.w-.5)*3.;mat2 M=mat2(cos(ro),sin(ro),-sin(ro),cos(ro));v.xy+=M*position.xy*s;q=position.xy;sd=pc.w*17.;float kk=mv.w<.5?k.x:mv.w<1.5?k.y:mv.w<2.5?k.z:k.w;vC=vec4(mix(c1.rgb,c2,l),smoothstep(0.,.16,l)*smoothstep(1.,.55,l)*mv.y*kk);gl_Position=projectionMatrix*v;}`,
    fragmentShader: `varying vec2 q;varying vec4 vC;varying float sd;uniform float sf;uniform vec3 tint;${HQ}void main(){if(vC.a<.004)discard;float d=length(q),n=nq(vec3(q*1.7+sd,sd))*.65+nq(vec3(q*4.1,sd+3.))*.35;float a=smoothstep(1.,.1,d+(n-.5)*.75*sf);gl_FragColor=vec4(vC.rgb*tint*(.82+.36*n)${add ? '*a*vC.a' : ''},${add ? '1.' : 'a*vC.a'});
 #include <colorspace_fragment>
 }`,
  });
  const o = new T.Mesh(g, m);
  o.frustumCulled = false;
  o.renderOrder = 5;
  o.u = u;
  return o;
}
// river water: it moves along z and holds the colour of the sky
export const water = (o = {}) => {
  const m = new T.MeshStandardMaterial({ color: '#1d4a63', roughness: 0.12, metalness: 0.05, ...o });
  m.w = { fl: { value: 0 } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { tt: U.t, fl: m.w.fl });
    s.vertexShader =
      'varying vec3 op;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nop=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader =
      'varying vec3 op;uniform float tt,fl;' +
      HQ +
      '\n' +
      s.fragmentShader
        .replace(
          '#include <normal_fragment_maps>',
          'float dw=length(op-cameraPosition);vec3 w3=vec3(op.x*.55,op.z*.35-tt*(.8+fl),tt*.5);float wa=nq(w3)+.5*nq(w3*2.7),wb=nq(w3+9.)+.5*nq(w3*2.7+4.);normal=normalize(normal+(viewMatrix*vec4(wa-.75,0.,wb-.75,0.)).xyz*.15*(1.-smoothstep(40.,420.,dw)));',
        )
        .replace(
          '#include <color_fragment>',
          '#include <color_fragment>\nfloat fm=smoothstep(.62,.8,nq(vec3(op.x*.7,op.z*.22-tt*1.4,2.)));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.66,.72),fm*.35*fl*(1.-smoothstep(30.,110.,length(op-cameraPosition))));',
        );
  };
  return m;
};
// the sky of the evening: turned so the last light sits behind the plant, and able to go to deep night
export function dusk(st) {
  const K = st.SK,
    m = K.material;
  m.uniforms.night = U.night;
  const fix = (s) =>
    s
      .replace('uniform float t,dusk;', 'uniform float t,dusk,night;')
      .replace(
        'gl_FragColor=vec4(c,1.);',
        'float hz=1.-smoothstep(.0,.30,y);c*=mix(vec3(1.),mix(vec3(.24,.27,.42),mix(vec3(.20,.18,.34),vec3(.24,.19,.31),az),hz),night*dusk);c+=vec3(.8,.85,1.)*step(.9982,h(floor(v.xz/(y+.35)*170.)+7.))*night*dusk*smoothstep(.12,.4,y)*(1.-k)*.6;gl_FragColor=vec4(c,1.);',
      );
  m.fragmentShader = fix(m.fragmentShader);
  m.needsUpdate = true;
  const A = 1.9;
  K.rotation.y = -A;
  const P = new T.PMREMGenerator(st.ren),
    e = new T.Scene(),
    k = sky();
  k.material.uniforms.dusk.value = 1;
  k.rotation.y = -A;
  k.scale.setScalar(0.02);
  e.add(k);
  const f = new T.Mesh(new T.CircleGeometry(80, 24), new T.MeshBasicMaterial({ color: '#2c2f3a' }));
  f.rotation.x = -PI / 2;
  f.position.y = -4;
  e.add(f);
  st.S.environment = P.fromScene(e, 0.03, 0.1, 400).texture;
  P.dispose();
}
// smooth numbers over time that never overshoot: list of [second, value]
export const track = (K) => {
  const n = K.length,
    M = K.map((k, i) => {
      if (!i || i === n - 1) return 0;
      const h0 = k[0] - K[i - 1][0],
        h1 = K[i + 1][0] - k[0],
        a = (k[1] - K[i - 1][1]) / h0,
        b = (K[i + 1][1] - k[1]) / h1;
      return a * b <= 0 ? 0 : (3 * (h0 + h1)) / ((2 * h1 + h0) / a + (h1 + 2 * h0) / b);
    });
  return (t) => {
    let i = 0;
    while (i < n - 2 && t > K[i + 1][0]) i++;
    const a = K[i],
      b = K[i + 1],
      h = b[0] - a[0],
      x = cl((t - a[0]) / h),
      x2 = x * x,
      x3 = x2 * x;
    return (2 * x3 - 3 * x2 + 1) * a[1] + (x3 - 2 * x2 + x) * h * M[i] + (3 * x2 - 2 * x3) * b[1] + (x3 - x2) * h * M[i + 1];
  };
};
