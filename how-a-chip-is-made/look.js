// The look every place shares: the studio reflections, the backdrop, the light rig, and the special surfaces (wafer, bevelled boxes, beams, glows, a hand).
import { T, sin, cos, PI, D, min, max, abs, hypot, floor, cl, mix, rng } from '../shared/kit.js';
const V3 = T.Vector3,
  Col = T.Color;
export const NO = `float h1(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
const END = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
// rooms made only of soft lights, for shiny things to reflect
export function envs(ren) {
  const P = new T.PMREMGenerator(ren),
    mk = (top, mid, low, L, sig = 0.012) => {
      const e = new T.Scene(),
        d = new T.Mesh(
          new T.SphereGeometry(60, 32, 20),
          new T.ShaderMaterial({
            side: T.BackSide,
            depthWrite: false,
            uniforms: { a: { value: new Col(top) }, b: { value: new Col(mid) }, c: { value: new Col(low) } },
            vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
            fragmentShader:
              'varying vec3 d;uniform vec3 a,b,c;void main(){float y=normalize(d).y;gl_FragColor=vec4(y>0.?mix(b,a,pow(y,.6)):mix(b,c,pow(-y,.5)),1.);}',
          }),
        );
      e.add(d);
      for (const [x, y, z, w, h, c, k] of L) {
        const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new Col(c).multiplyScalar(k), side: T.DoubleSide }));
        m.position.set(x, y, z);
        m.lookAt(0, 0, 0);
        e.add(m);
      }
      return P.fromScene(e, sig, 0.1, 200).texture;
    };
  return {
    studio: mk('#343c48', '#232932', '#12161c', [
      ...[-11, 0, 11].flatMap((x) => [
        [x, 5, 32, 9, 8, '#eef2f8', 2.6],
        [x, 15, 32, 9, 8, '#f4f6fa', 3.4],
        [x, -5, 32, 9, 8, '#dfe4ec', 1.3],
      ]),
      [0, 30, -10, 34, 7, '#f4f6fb', 9],
      [-28, 14, 10, 5, 30, '#e8eef8', 10],
      [28, 10, -14, 4, 34, '#a9c8ff', 8],
      [12, 22, 24, 20, 3, '#fff1dc', 7],
      [-10, 6, -34, 30, 2, '#7fb0ff', 5],
    ]),
    fire: mk('#232a34', '#1f2026', '#6a2608', [
      [0, -20, 0, 34, 34, '#ff7a22', 5],
      [-26, 18, 8, 4, 34, '#cfe2ff', 9],
      [24, 16, -16, 4, 30, '#8fb6ff', 7],
      [0, 30, 10, 20, 4, '#ffe3c4', 3],
    ]),
    warm: mk(
      '#6f8fb8',
      '#f0b27c',
      '#6b4a30',
      [
        [-34, 13, 14, 14, 14, '#ffd9a0', 26],
        [20, 26, -12, 26, 8, '#cfe0ff', 4],
        [30, 10, 20, 5, 26, '#ffe9cc', 5],
        [-6, 8, -38, 40, 5, '#ffc78a', 4],
      ],
      0.02,
    ),
    room: mk(
      '#aab4c0',
      '#7f8a97',
      '#616c78',
      [...[-24, -12, 0, 12, 24].map((x) => [x, 28, 0, 5, 50, '#ffffff', 3.4]), [-34, 4, 0, 8, 30, '#eef6ff', 2]],
      0.015,
    ),
  };
}
// the backdrop: a deep gradient with one soft pool of light in it
export function backdrop() {
  const u = {
      a: { value: new Col() },
      b: { value: new Col() },
      c: { value: new Col() },
      g: { value: new Col() },
      gd: { value: new V3(0, 0, -1) },
      gp: { value: 6 },
      gs: { value: 1 },
    },
    m = new T.Mesh(
      new T.SphereGeometry(1400, 40, 24),
      new T.ShaderMaterial({
        side: T.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: u,
        vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:
          'varying vec3 d;uniform vec3 a,b,c,g,gd;uniform float gp,gs;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}void main(){vec3 v=normalize(d);vec3 q=v.y>0.?mix(b,a,pow(min(1.,v.y*gs),.7)):mix(b,c,pow(-v.y,.6));q+=g*pow(max(dot(v,normalize(gd)),0.),gp);gl_FragColor=vec4(q,1.);' +
          END +
          'gl_FragColor.rgb+=(h(gl_FragCoord.xy)-.5)/170.;}',
      }),
    );
  m.frustumCulled = false;
  m.renderOrder = -9;
  m.u = u;
  return m;
}
// noise in the surface, so nothing big is one flat colour. n: [x,y,z size, strength]
export function noisy(m, n = [1, 1, 1, 0.12]) {
  const U = { uN: { value: new T.Vector4(...n) } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader =
      'varying vec3 vO;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n#ifdef USE_INSTANCING\nvO=(instanceMatrix*vec4(position,1.)).xyz;\n#else\nvO=position;\n#endif',
      );
    s.fragmentShader =
      'varying vec3 vO;uniform vec4 uN;' +
      NO +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          '#include <color_fragment>\nfloat nz=n3(vO*uN.xyz)*.6+n3(vO*uN.xyz*3.1)*.4;float nf=1.-smoothstep(.25,.9,length(fwidth(vO*uN.xyz))*1.6);diffuseColor.rgb*=1.+uN.w*2.*(nz-.5)*nf;',
        )
        .replace(
          '#include <roughnessmap_fragment>',
          '#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor*(1.+nf*uN.w*2.4*(n3(vO*uN.xyz*1.7+9.)-.5)),.03,1.);',
        );
  };
  m.customProgramCacheKey = () => 'noisy';
  return m;
}
export const metal = (c, r = 0.3, o = {}, n) => noisy(new T.MeshStandardMaterial({ color: c, roughness: r, metalness: 1, ...o }), n);
export const matte = (c, r = 0.6, o = {}, n) => noisy(new T.MeshStandardMaterial({ color: c, roughness: r, metalness: 0, ...o }), n);
export const glow = (c, k = 1, o = {}) => new T.MeshBasicMaterial({ color: new Col(c).multiplyScalar(k), fog: false, ...o });
// boxes in one draw call, each its own size and colour, with edges that catch the light as if rounded. list: {at,size,c,r}. b: how round
const BX = new T.BoxGeometry(1, 1, 1),
  O = new T.Object3D(),
  cc = new Col();
export function bevel(m, b = 0.05, n = [0.7, 0.7, 0.7, 0.1]) {
  const U = { uB: { value: b }, uN: { value: new T.Vector4(...n) } };
  m.uB = U.uB;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader =
      'varying vec3 vL,vH,vO;varying mat3 vR;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
 mat3 bM=mat3(instanceMatrix);vH=vec3(length(bM[0]),length(bM[1]),length(bM[2]));vL=position*vH;vH*=.5;mat3 bN=mat3(bM[0]/(vH.x*2.),bM[1]/(vH.y*2.),bM[2]/(vH.z*2.));vR=mat3(viewMatrix)*mat3(modelMatrix)*bN;vO=(instanceMatrix*vec4(position,1.)).xyz;`,
      );
    s.fragmentShader =
      'varying vec3 vL,vH,vO;varying mat3 vR;uniform float uB;uniform vec4 uN;' +
      NO +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          '#include <color_fragment>\nfloat nz=n3(vO*uN.xyz)*.6+n3(vO*uN.xyz*3.1)*.4;float nf=1.-smoothstep(.25,.9,length(fwidth(vO*uN.xyz))*1.6);diffuseColor.rgb*=1.+uN.w*2.*(nz-.5)*nf;',
        )
        .replace(
          '#include <roughnessmap_fragment>',
          '#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor*(1.+nf*uN.w*2.*(n3(vO*uN.xyz*1.7+9.)-.5)),.03,1.);',
        )
        .replace(
          '#include <normal_fragment_begin>',
          `#include <normal_fragment_begin>
 {vec3 d=vH-abs(vL);vec3 k=clamp(1.-d/min(vec3(uB),vH),0.,1.);k*=k;normal=normalize(vR*(sign(vL)*k+1e-5));}`,
        );
  };
  m.customProgramCacheKey = () => 'bevel';
  return m;
}
export function boxes(L, m, { cast = true, recv = true } = {}) {
  const I = new T.InstancedMesh(BX, m, L.length);
  I.castShadow = cast;
  I.receiveShadow = recv;
  I.frustumCulled = false;
  I.L = L;
  L.forEach((l, i) => {
    O.position.set(...l.at);
    O.rotation.set(...(l.r || [0, 0, 0]));
    O.scale.set(...l.size);
    O.updateMatrix();
    I.setMatrixAt(i, O.matrix);
    I.setColorAt(i, cc.set(l.c || '#ffffff'));
  });
  return I;
}
export const mat4 = (I, i, x, y, z, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) => {
  O.position.set(x, y, z);
  O.rotation.set(rx, ry, rz);
  O.scale.set(max(1e-5, sx), max(1e-5, sy), max(1e-5, sz));
  O.updateMatrix();
  I.setMatrixAt(i, O.matrix);
};
// a beam of light with soft edges. uv.y runs along it: only the part between lo and hi is drawn
export function beamMat(c, k = 1) {
  return new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    fog: false,
    side: T.DoubleSide,
    blending: T.AdditiveBlending,
    uniforms: { c: { value: new Col(c) }, k: { value: k }, lo: { value: 0 }, hi: { value: 1 }, t: { value: 0 }, flat_: { value: 0 } },
    vertexShader:
      'varying vec3 n,v;varying vec2 q;void main(){q=uv;n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
    fragmentShader:
      `varying vec3 n,v;varying vec2 q;uniform vec3 c;uniform float k,lo,hi,t,flat_;void main(){if(q.y<lo||q.y>hi)discard;float f=mix(pow(abs(dot(normalize(n),normalize(v))),1.7),.55,flat_);f*=.86+.14*sin(q.y*40.-t*9.);f*=1.+2.2*smoothstep(hi-.05,hi,q.y)*step(hi,.999);gl_FragColor=vec4(c*k*f,1.);` +
      END +
      '}',
  });
}
// a tapered tube between two points, uv.y from a to b
export function tube(a, b, r0, r1, m, n = 28, open = true) {
  const A = new V3(...a),
    d = new V3(...b).sub(A),
    L = d.length(),
    g = new T.CylinderGeometry(r1, r0, L, n, 1, open);
  const q = new T.Mesh(g, m);
  q.position.copy(A).addScaledVector(d, 0.5);
  q.quaternion.setFromUnitVectors(new V3(0, 1, 0), d.normalize());
  q.renderOrder = 5;
  return q;
}
// a soft round glow that always faces us
let GT;
export function flare(c, s = 1, k = 1, over = false) {
  if (!GT) {
    const q = document.createElement('canvas');
    q.width = q.height = 128;
    const x = q.getContext('2d'),
      g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (let i = 0; i <= 12; i++) {
      const u = i / 12;
      g.addColorStop(u, `rgba(255,255,255,${((1 - u) ** 2.6 * 0.98).toFixed(4)})`);
    }
    x.fillStyle = g;
    x.fillRect(0, 0, 128, 128);
    GT = new T.CanvasTexture(q);
  }
  const m = new T.Sprite(
    new T.SpriteMaterial({ map: GT, color: new Col(c), blending: T.AdditiveBlending, depthWrite: false, transparent: true, fog: false, depthTest: !over }),
  );
  m.c0 = new Col(c);
  m.scale.setScalar(s);
  m.set = (k, s) => {
    m.visible = k > 0.002;
    m.material.color.copy(m.c0).multiplyScalar(k);
    if (s) m.scale.setScalar(s);
  };
  m.set(k, s);
  m.renderOrder = 6;
  return m;
}
// the wafer. FLD: how wide one printed field is, in centimetres; the wafer is 30 across
export const FLD = 2.5,
  RW = 15;
export function waferMat(o = {}) {
  const U = {
      uPol: { value: 1 },
      uFilm: { value: 0 },
      uA: { value: -1 },
      uB: { value: -1 },
      uPat: { value: 0 },
      uHot: { value: new T.Vector2(99, 99) },
      uFl: { value: 0 },
      uRain: { value: 1 },
      uT: { value: 0 },
      uCut: { value: new T.Vector4(99, 0, 99, 1) },
      uL: { value: [new V3(-0.5, 0.7, 0.5).normalize(), new V3(0.7, 0.55, -0.35).normalize(), new V3(0.05, 0.8, 0.6).normalize()] },
    },
    m = new T.MeshStandardMaterial({ color: '#c3ccd8', roughness: 0.05, metalness: 1, ...o });
  m.U = U;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader =
      'varying vec2 vW;varying vec3 vP,vX,vZ,vN;\n#ifdef USE_INSTANCING\nattribute vec2 aO;\n#endif\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
 vW=position.xz;vec4 pp=vec4(position,1.);
 #ifdef USE_INSTANCING
 vW+=aO;pp=instanceMatrix*pp;
 #endif
 mat3 mm=mat3(modelMatrix);vP=(modelMatrix*pp).xyz;vX=normalize(mm*vec3(1,0,0));vZ=normalize(mm*vec3(0,0,1));vN=normalize(mm*vec3(0,1,0));`,
      );
    s.fragmentShader =
      `varying vec2 vW;varying vec3 vP,vX,vZ,vN;uniform float uPol,uFilm,uA,uB,uPat,uFl,uRain,uT;uniform vec4 uCut;uniform vec2 uHot;uniform vec3 uL[3];
 ${NO}
 vec3 spc(float x){vec3 y=1.-pow(abs(3.4*(x-vec3(.76,.47,.18))),vec3(2.));return max(y,0.);}
 vec3 dif(vec3 h,vec3 a,vec3 b,float d){float u=abs(dot(h,a))*d;vec3 c=vec3(0.);for(int n=1;n<6;n++)c+=spc((u/float(n)-.38)/.34)/(.6+.4*float(n));float w=dot(h,b);return c*exp(-w*w*2.6);}
 float hs(vec2 p){return h1(vec3(p,3.7));}
` +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
 float R=length(vW);if(R>15.01||length(vW-vec2(0.,15.05))<.3)discard;
 float top=smoothstep(.6,.9,abs(dot(normalize(cross(dFdx(vP),dFdy(vP))),vN)));
 vec2 g=vW/2.5+.5,ce=floor(g),f=fract(g);float row=ce.y+6.,col=ce.x+6.,id=row*13.+(mod(row,2.)>.5?12.-col:col);
 float pr=max(uPat,step(uA,id)*step(id,uB))*top;float ed=min(min(f.x,1.-f.x),min(f.y,1.-f.y)),w=fwidth(g.x)+fwidth(g.y),st=1.-smoothstep(.022,.022+w,ed);
 // the floor plan of one chip: a few big blocks, each with its own fine pitch
 vec2 q=f;float big=step(q.x,.46)*step(q.y,.62),mid=step(.52,q.x)*step(q.y,.36);vec2 bk=big>.5?floor(q*vec2(6.5,4.8)):mid>.5?floor(q*vec2(12.,5.))+20.:floor(q*vec2(5.,7.))+50.;float hh=hs(bk),h2=hs(bk+7.);
 vec2 bf=big>.5?fract(q*vec2(6.5,4.8)):mid>.5?fract(q*vec2(12.,5.)):fract(q*vec2(5.,7.));float be=min(min(bf.x,1.-bf.x),min(bf.y,1.-bf.y)),bl=1.-smoothstep(.04,.04+w*6.,be);
 float mt=n3(vec3(vW*3.1,1.))*.5+n3(vec3(vW*vec2(26.,5.),2.))*.5;float pf=smoothstep(0.,.16,uPol*1.3-(vW.x+15.)/30.+.06*sin(vW.y*.7)-.03);
 diffuseColor.rgb*=mix(.5+.22*mt,1.,mix(1.,pf,top));
 diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*mix(vec3(.36,.38,.44),vec3(.58,.57,.62),hh)*(1.-.35*bl),pr*.85);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.66,.74),st*pr*.55);
 {vec2 lx=(floor(vW/2.5)+.5)*2.5;vec2 dl=abs(vW-lx);float cx=lx.x>uCut.x+.1?1.:abs(lx.x-uCut.x)<.1?step(0.,(vW.y-uCut.y)*uCut.w):0.,cz=lx.y>uCut.z+.1?1.:0.;float cw=fwidth(vW.x)+fwidth(vW.y);float dk=max(cx*(1.-smoothstep(.07,.07+cw,dl.x)),cz*(1.-smoothstep(.07,.07+cw,dl.y)));diffuseColor.rgb*=1.-dk*.93;pr*=1.-dk;}
 float fr=uFilm*16.5,ang=atan(vW.y,vW.x),lob=fr*(1.+.10*sin(ang*7.+R*.35)*(1.-uFilm)+.05*sin(ang*13.-R*.6)*(1.-uFilm)),fi=smoothstep(lob+.05,lob-.12,R)*top*step(.001,uFilm);
 float th=mix(2.6,1.25,uFilm)+.34*(R*R/225.)+.55*smoothstep(lob-2.4,lob,R)*(1.-uFilm*.8)+.12*sin(R*1.6-uT*3.)*(1.-uFilm);vec3 thin=.5+.5*cos(6.2832*(th*vec3(1.,1.22,1.5)+vec3(.1,.35,.62)));
 diffuseColor.rgb=mix(diffuseColor.rgb,mix(diffuseColor.rgb,vec3(.8),.4*(1.-pr))*mix(vec3(1.,.42,.26),thin*1.2+.15,.10+.3*(1.-uFilm)),fi);`,
        )
        .replace(
          '#include <roughnessmap_fragment>',
          `#include <roughnessmap_fragment>
 roughnessFactor=mix(mix(.72,roughnessFactor,pf),.16+.16*hh,pr*.8);roughnessFactor=mix(roughnessFactor,.5,(1.-top)*.6);roughnessFactor=mix(roughnessFactor,.045,fi*.9);`,
        )
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
 vec3 E=normalize(cameraPosition-vP),rb=vec3(0.);float dd=mix(2.35,2.50,h2);vec3 a=hh>.10?vX:vZ,b=hh>.10?vZ:vX;for(int i=0;i<3;i++){vec3 h=E+uL[i];rb+=dif(h,a,b,dd)+.3*dif(h,b,a,dd*1.35);}
 totalEmissiveRadiance+=rb*uRain*pr*(1.-st*.9)*(1.-.45*bl)*(.40+.55*hh);totalEmissiveRadiance+=mix(vec3(.36,.10,.03),vec3(.27,.035,.13),smoothstep(3.,15.,R+.3*sin(ang*2.+1.)))*fi*(1.-pr)*(.9+.10*sin(R*1.1+ang));
 vec2 hc=abs(vW-uHot*2.5)/1.25;float ho=step(max(hc.x,hc.y),1.);float hg=exp(-max(max(hc.x,hc.y)-1.,0.)*1.7);
 totalEmissiveRadiance+=top*uFl*(ho*vec3(1.6,1.05,3.2)*(.55+.45*step(.25,hh)-.4*bl)+(1.-ho)*hg*vec3(.35,.16,.95));
 totalEmissiveRadiance+=vec3(1.,.5,.75)*.25*fi*smoothstep(.5,.0,abs(R-lob+.2))*(1.-uFilm);`,
        );
  };
  m.customProgramCacheKey = () => 'wafer';
  return m;
}
export const waferGeo = (h = 0.14) => {
  const g = new T.CylinderGeometry(RW, RW, h, 128, 1);
  g.translate(0, h / 2, 0);
  return g;
};
// fields in the order they are printed: along a row, then back along the next
export const ORDER = (() => {
  const L = [];
  for (let r = 0; r < 13; r++)
    for (let k = 0; k < 13; k++) {
      const c = r % 2 ? 12 - k : k,
        x = c - 6,
        z = r - 6;
      if (hypot((abs(x) + 0.5) * FLD, (abs(z) + 0.5) * FLD) < RW + 0.35) L.push({ id: r * 13 + k, x, z });
    }
  return L;
})();
// a smooth skin around rounded sticks: used for the hand. f(x,y,z) is below 0 inside
export function skin(f, lo, hi, h, soft = 0) {
  const n = [0, 1, 2].map((i) => Math.ceil((hi[i] - lo[i]) / h) + 1),
    [X, Y, Z] = n,
    F = new Float32Array(X * Y * Z),
    id = (i, j, k) => i + X * (j + Y * k),
    P = [],
    N = [],
    ix = [],
    vi = new Int32Array(X * Y * Z).fill(-1);
  // work in blocks of 4: where the middle of a block is far from the skin, the whole block is
  for (let K = 0; K < Z; K += 4)
    for (let J = 0; J < Y; J += 4)
      for (let I = 0; I < X; I += 4) {
        f.all?.();
        const c = f(lo[0] + (I + 1.5) * h, lo[1] + (J + 1.5) * h, lo[2] + (K + 1.5) * h),
          far = abs(c) > h * 4.6 + soft,
          k1 = min(Z, K + 4),
          j1 = min(Y, J + 4),
          i1 = min(X, I + 4);
        if (!far && f.near) f.near(lo[0] + (I + 1.5) * h, lo[1] + (J + 1.5) * h, lo[2] + (K + 1.5) * h, h * 5);
        for (let k = K; k < k1; k++)
          for (let j = J; j < j1; j++) for (let i = I; i < i1; i++) F[i + X * (j + Y * k)] = far ? c : f(lo[0] + i * h, lo[1] + j * h, lo[2] + k * h);
      }
  const near = (I, J, K) => f.near && f.near(lo[0] + (I + 1.5) * h, lo[1] + (J + 1.5) * h, lo[2] + (K + 1.5) * h, h * 5);
  let bk = -1;
  const E = [
    [0, 1],
    [2, 3],
    [4, 5],
    [6, 7],
    [0, 2],
    [1, 3],
    [4, 6],
    [5, 7],
    [0, 4],
    [1, 5],
    [2, 6],
    [3, 7],
  ];
  for (let k = 0; k < Z - 1; k++)
    for (let j = 0; j < Y - 1; j++)
      for (let i = 0; i < X - 1; i++) {
        const v = [];
        for (let q = 0; q < 8; q++) v.push(F[id(i + (q & 1), j + ((q >> 1) & 1), k + (q >> 2))]);
        let c = 0,
          x = 0,
          y = 0,
          z = 0;
        for (const [a, b] of E)
          if (v[a] < 0 !== v[b] < 0) {
            const u = v[a] / (v[a] - v[b]);
            x += mix(a & 1, b & 1, u);
            y += mix((a >> 1) & 1, (b >> 1) & 1, u);
            z += mix(a >> 2, b >> 2, u);
            c++;
          }
        if (!c) continue;
        vi[id(i, j, k)] = P.length / 3;
        const px = lo[0] + (i + x / c) * h,
          py = lo[1] + (j + y / c) * h,
          pz = lo[2] + (k + z / c) * h,
          e = h * 0.6,
          b = (i >> 2) + 4096 * ((j >> 2) + 4096 * (k >> 2));
        if (b !== bk) {
          bk = b;
          near(i & ~3, j & ~3, k & ~3);
        }
        const gx = f(px + e, py, pz) - f(px - e, py, pz),
          gy = f(px, py + e, pz) - f(px, py - e, pz),
          gz = f(px, py, pz + e) - f(px, py, pz - e),
          L = hypot(gx, gy, gz) || 1;
        P.push(px, py, pz);
        N.push(gx / L, gy / L, gz / L);
      }
  const quad = (a, b, c, d, s) => {
    if (min(a, b, c, d) < 0) return;
    s ? ix.push(a, b, c, a, c, d) : ix.push(a, c, b, a, d, c);
  };
  for (let k = 1; k < Z - 1; k++)
    for (let j = 1; j < Y - 1; j++)
      for (let i = 1; i < X - 1; i++) {
        const a = F[id(i, j, k)] < 0;
        if (a !== F[id(i + 1, j, k)] < 0) quad(vi[id(i, j - 1, k - 1)], vi[id(i, j, k - 1)], vi[id(i, j, k)], vi[id(i, j - 1, k)], a);
        if (a !== F[id(i, j + 1, k)] < 0) quad(vi[id(i - 1, j, k - 1)], vi[id(i - 1, j, k)], vi[id(i, j, k)], vi[id(i, j, k - 1)], a);
        if (a !== F[id(i, j, k + 1)] < 0) quad(vi[id(i - 1, j - 1, k)], vi[id(i, j - 1, k)], vi[id(i, j, k)], vi[id(i - 1, j, k)], a);
      }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
  g.setIndex(ix);
  return g;
}
// chains: [[x,y,z,r],...]; k: how softly they melt together
export function limbs(chains, { k = 0.7, h = 0.3, pad = 1 } = {}) {
  const S = [];
  let lo = [1e9, 1e9, 1e9],
    hi = [-1e9, -1e9, -1e9];
  for (const c of chains)
    for (let i = 0; i < c.length - 1; i++) {
      const a = c[i],
        b = c[i + 1],
        d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      S.push([a, b, d, d[0] ** 2 + d[1] ** 2 + d[2] ** 2 || 1e-6]);
    }
  for (const c of chains)
    for (const p of c)
      for (let i = 0; i < 3; i++) {
        lo[i] = min(lo[i], p[i] - p[3] - pad);
        hi[i] = max(hi[i], p[i] + p[3] + pad);
      }
  const n = S.length,
    A = new Float64Array(n * 9);
  S.forEach(([a, b, d, L], i) => A.set([a[0], a[1], a[2], d[0], d[1], d[2], 1 / L, a[3], b[3] - a[3]], i * 9));
  let act = new Int32Array(n).map((_, i) => i * 9),
    na = n;
  const all = act.slice(),
    one = (x, y, z, i) => {
      const X = x - A[i],
        Y = y - A[i + 1],
        Z = z - A[i + 2],
        p = A[i + 3],
        q = A[i + 4],
        r = A[i + 5],
        u = cl((X * p + Y * q + Z * r) * A[i + 6]);
      return hypot(X - p * u, Y - q * u, Z - r * u) - A[i + 7] - A[i + 8] * u;
    };
  const f = (x, y, z) => {
    let m = 999;
    for (let s = 0; s < na; s++) {
      const i = act[s],
        X = x - A[i],
        Y = y - A[i + 1],
        Z = z - A[i + 2],
        p = A[i + 3],
        q = A[i + 4],
        r = A[i + 5];
      let u = (X * p + Y * q + Z * r) * A[i + 6];
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const a = X - p * u,
        b = Y - q * u,
        c = Z - r * u,
        g = Math.sqrt(a * a + b * b + c * c) - A[i + 7] - A[i + 8] * u,
        w = g - m;
      if (w > k) continue;
      if (w < -k) m = g;
      else {
        const e = (k - (w < 0 ? -w : w)) / k;
        m = (w < 0 ? g : m) - e * e * k * 0.25;
      }
    }
    return m;
  };
  f.all = () => {
    act.set(all);
    na = n;
  };
  f.near = (x, y, z, R) => {
    let m = 1e9;
    const d = [];
    for (let i = 0; i < n; i++) m = min(m, (d[i] = one(x, y, z, i * 9)));
    na = 0;
    for (let i = 0; i < n; i++) if (d[i] < m + k * 1.5 + R * 2) act[na++] = i * 9;
  };
  return skin(f, lo, hi, h, k);
}
// before the first frame: plain surfaces take the shared shader (with its noise at zero), and copies all carry a colour, so the graphics card builds far fewer different shaders
export function tidy(S) {
  S.traverse((o) => {
    for (const m of [].concat(o.material || [])) {
      if (m.isMeshStandardMaterial && !Object.hasOwn(m, 'onBeforeCompile') && !m.map && !m.flatShading && !m.transparent) noisy(m, [1, 1, 1, 0]);
    }
    if (
      o.isInstancedMesh &&
      !o.instanceColor &&
      (o.material.isMeshBasicMaterial ||
        (Object.hasOwn(o.material, 'customProgramCacheKey') && o.material.customProgramCacheKey() === 'noisy') ||
        o.material.flatShading)
    ) {
      for (let i = 0; i < o.count; i++) o.setColorAt(i, cc.set('#fff'));
    }
  });
}
