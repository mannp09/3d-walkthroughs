// The stone itself: one noise picture, one carved-pattern picture, and the shader that every rock face, wall and carving shares.
import { T, sin, cos, PI, min, max, abs, floor, cl, mix, rng } from '../shared/kit.js';
// the pit, in metres. Court floor is y 0, the front of the cliff looks to -x
export const Z = 23,
  X0 = -41,
  X1 = 41,
  ZB = 16.5,
  XB = 33,
  XF = -5,
  XO = -66,
  GY = 15.6;
// how high the rock still stands in each part: A = main block, front block, gate, back trench. B = right trench, left trench. F = how far along each trench the diggers have got: right, left, back. dim: how dark the stone goes when we look through it
export const U = {
  A: { value: new T.Vector4(99, 99, 99, 99) },
  B: { value: new T.Vector2(99, 99) },
  F: { value: new T.Vector3(999, 999, 999) },
  dim: { value: 0 },
  open: { value: new T.Vector2(0, 0) },
  nar: { value: 0 },
  gold: { value: 0 },
  t: { value: 0 },
  tN: { value: null },
  tR: { value: null },
};
export const lev = (x, z) => {
  if (abs(z) > Z || x > X1 || x < XO) return 999;
  const a = U.A.value,
    b = U.B.value;
  if (x < X0) return a.z;
  const f = U.F.value,
    s = abs(z) > ZB ? (z > 0 ? b.x + max(0, x - f.x) * 2.6 : b.y + max(0, x - f.y) * 2.6) : 999;
  if (x > XB) return min(a.w + max(0, z - f.z) * 2.6, s);
  if (s < 999) return s;
  return x < XF ? a.y : a.x;
};
export const LEV = `uniform vec4 uA;uniform vec2 uB;uniform vec3 uF;float lev(vec2 p){if(abs(p.y)>${Z}.||p.x>${X1}.||p.x<${XO}.)return 999.;if(p.x<${X0}.)return uA.z;float s=abs(p.y)>${ZB}?(p.y>0.?uB.x+max(0.,p.x-uF.x)*2.6:uB.y+max(0.,p.x-uF.y)*2.6):999.;if(p.x>${XB}.)return min(uA.w+max(0.,p.y-uF.z)*2.6,s);if(s<999.)return s;return p.x<${XF}.?uA.y:uA.x;}`;
// value noise, plain and as cracked chunks
const h2 = (i, j, s) => {
  let n = (i * 374761393 + j * 668265263 + s * 974711) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
};
export const vn = (x, y = 0, s = 1) => {
  const i = floor(x),
    j = floor(y);
  let f = x - i,
    g = y - j;
  f = f * f * (3 - 2 * f);
  g = g * g * (3 - 2 * g);
  return mix(mix(h2(i, j, s), h2(i + 1, j, s), f), mix(h2(i, j + 1, s), h2(i + 1, j + 1, s), f), g);
};
export const chunk = (x, y, s = 5) => {
  const i = floor(x),
    j = floor(y);
  let b = 9,
    v = 0;
  for (let a = -1; a < 2; a++)
    for (let c = -1; c < 2; c++) {
      const u = i + a,
        w = j + c,
        dx = u + h2(u, w, s) - x,
        dy = w + h2(u, w, s + 1) - y,
        d = dx * dx + dy * dy;
      if (d < b) {
        b = d;
        v = h2(u, w, s + 2);
      }
    }
  return v;
};
// one noise picture that tiles: height, its two slopes, and a second noise for colour
{
  const N = 512,
    H = new Float32Array(N * N),
    K = new Float32Array(N * N),
    tn = (x, y, p, s) => {
      const i = floor(x),
        j = floor(y);
      let f = x - i,
        g = y - j;
      f = f * f * (3 - 2 * f);
      g = g * g * (3 - 2 * g);
      const m = (v) => ((v % p) + p) % p;
      return mix(mix(h2(m(i), m(j), s), h2(m(i + 1), m(j), s), f), mix(h2(m(i), m(j + 1), s), h2(m(i + 1), m(j + 1), s), f), g);
    };
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      let a = 0.5,
        p = 8,
        h = 0,
        k = 0;
      for (let o = 0; o < 5; o++) {
        const v = tn((x / N) * p, (y / N) * p, p, o + 3);
        h += a * (o < 3 ? 1 - abs(v * 2 - 1) : v);
        k += a * tn((x / N) * p * 0.5, (y / N) * p * 0.5, p / 2, o + 40);
        a *= 0.52;
        p *= 2;
      }
      H[y * N + x] = h;
      K[y * N + x] = k;
    }
  const D = new Uint8Array(N * N * 4),
    g = (x, y) => H[((y + N) % N) * N + ((x + N) % N)];
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const o = (y * N + x) * 4;
      D[o] = cl(H[y * N + x]) * 255;
      D[o + 1] = cl(0.5 + (g(x + 1, y) - g(x - 1, y)) * 3) * 255;
      D[o + 2] = cl(0.5 + (g(x, y + 1) - g(x, y - 1)) * 3) * 255;
      D[o + 3] = cl((K[y * N + x] - 0.2) * 1.6) * 255;
    }
  const t = new T.DataTexture(D, N, N);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.magFilter = T.LinearFilter;
  t.minFilter = T.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 8;
  t.needsUpdate = true;
  U.tN.value = t;
}
// carved bands, eight rows, drawn as heights (white stands out). 1 lotus petals, 2 flower rounds, 3 diamonds and beads, 4 standing figures, 5 stone lattice, 6 pillar face, 7 round arches, 8 little pillars with seated figures
{
  const W = 2048,
    H = 1024,
    R = H / 8,
    c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const x = c.getContext('2d');
  x.fillStyle = '#000';
  x.fillRect(0, 0, W, H);
  const g = (v) => `rgb(${v},${v},${v})`,
    soft = (n, f) => {
      for (let i = 0; i < n; i++) f(1 - (i / n) * 0.5, g((110 + (145 * (i + 1)) / n) | 0));
    };
  const ell = (X, Y, a, b, r = 0) => {
    x.beginPath();
    x.ellipse(X, Y, max(0.5, a), max(0.5, b), r, 0, 7);
    x.fill();
  };
  for (let r = 0; r < 8; r++) {
    x.save();
    x.beginPath();
    x.rect(0, r * R, W, R);
    x.clip();
    x.translate(0, (7 - r) * 0 + r * R);
    x.fillStyle = g(46);
    x.fillRect(0, 0, W, R);
    if (r === 0)
      for (let i = 0; i <= 32; i++)
        for (const d of [1, 0])
          soft(6, (k, q) => {
            x.fillStyle = d ? g((90 + k * 40) | 0) : q;
            const X = (i + (d ? 0.5 : 0)) * 64;
            x.beginPath();
            x.moveTo(X - 30 * k, 14);
            x.quadraticCurveTo(X - 32 * k, 80, X, 112 * k + 8);
            x.quadraticCurveTo(X + 32 * k, 80, X + 30 * k, 14);
            x.fill();
          });
    if (r === 1)
      for (let i = 0; i < 20; i++) {
        const X = ((i + 0.5) * W) / 20;
        for (let p = 0; p < 4; p++) {
          x.lineWidth = 12 - p * 2.6;
          x.strokeStyle = g(110 + p * 30);
          x.beginPath();
          x.arc(X, 64, 46, 0, 7);
          x.stroke();
        }
        for (let k = 0; k < 8; k++) {
          const a = (k * PI) / 4;
          soft(4, (q, c) => {
            x.fillStyle = c;
            ell(X + cos(a) * 24, 64 + sin(a) * 24, 14 * q, 7 * q, a);
          });
        }
        soft(4, (q, c) => {
          x.fillStyle = c;
          ell(X, 64, 10 * q, 10 * q);
        });
        for (const Y of [22, 106])
          soft(4, (q, c) => {
            x.fillStyle = c;
            ell(X + W / 40, Y, 12 * q, 14 * q);
          });
      }
    if (r === 2) {
      for (let i = 0; i < 32; i++) {
        const X = (i + 0.5) * 64;
        soft(6, (k, q) => {
          x.fillStyle = q;
          x.beginPath();
          x.moveTo(X - 29 * k, 64);
          x.lineTo(X, 64 - 32 * k);
          x.lineTo(X + 29 * k, 64);
          x.lineTo(X, 64 + 32 * k);
          x.fill();
        });
        x.fillStyle = g(70);
        ell(X, 64, 9, 9);
        soft(3, (k, q) => {
          x.fillStyle = q;
          ell(X, 64, 6 * k, 6 * k);
        });
      }
      for (let i = 0; i < 128; i++)
        for (const Y of [14, 114])
          soft(3, (k, q) => {
            x.fillStyle = q;
            ell(i * 16 + 8, Y, 7 * k, 7 * k);
          });
    }
    if (r === 3)
      for (let i = 0; i < 40; i++) {
        const X = ((i + 0.5) * W) / 40,
          v = h2(i, 2, 9),
          w = (h2(i, 3, 9) - 0.5) * 10,
          a = h2(i, 4, 9);
        soft(5, (k, q) => {
          x.fillStyle = q;
          x.strokeStyle = q;
          x.lineCap = 'round';
          ell(X + w * 0.6, 26, 8 * k, 10 * k);
          ell(X + w * 0.6, 15, 6 * k, 7 * k);
          ell(X + w * 0.3, 52, 11 * k, 17 * k);
          ell(X - w * 0.3, 72, 11 * k, 9 * k);
          x.lineWidth = 9 * k;
          x.beginPath();
          x.moveTo(X - w * 0.3 - 5, 74);
          x.lineTo(X - 7 - w * 0.4, 96);
          x.lineTo(X - 8, 120);
          x.moveTo(X - w * 0.3 + 5, 74);
          x.lineTo(X + 9, 94);
          x.lineTo(X + 7 + w * 0.3, 120);
          x.stroke();
          x.lineWidth = 6 * k;
          x.beginPath();
          x.moveTo(X - 10, 42);
          x.lineTo(X - 20, 56 + v * 6);
          x.lineTo(X - 14 + v * 4, v > 0.5 ? 36 : 72);
          x.moveTo(X + 10, 42);
          x.lineTo(X + 20, 54);
          x.lineTo(X + 15, a > 0.5 ? 34 : 74);
          x.stroke();
        });
      }
    if (r === 4) {
      x.fillStyle = g(215);
      x.fillRect(0, 0, W, R);
      for (let i = 0; i < 64; i++)
        for (let j = 0; j < 4; j++) {
          x.fillStyle = g(20);
          x.fillRect(i * 32 + 6, j * 32 + 6, 20, 20);
        }
    }
    if (r === 5) {
      x.fillStyle = g(150);
      x.fillRect(0, 0, W, R);
      for (let i = 0; i < 32; i++) {
        x.fillStyle = g(70);
        x.fillRect(i * 64 + 4, 8, 56, 112);
        x.fillStyle = g(190);
        x.fillRect(i * 64 + 10, 14, 44, 100);
        soft(5, (k, q) => {
          x.fillStyle = q;
          ell(i * 64 + 32, 64, 18 * k, 26 * k);
        });
        x.fillStyle = g(120);
        x.fillRect(i * 64 + 12, 20, 40, 5);
        x.fillRect(i * 64 + 12, 103, 40, 5);
      }
    }
    if (r === 6)
      for (let i = 0; i < 20; i++) {
        const X = ((i + 0.5) * W) / 20;
        for (let p = 0; p < 5; p++) {
          x.lineWidth = 20 - p * 4;
          x.strokeStyle = g(120 + p * 32);
          x.beginPath();
          x.arc(X, 74, 34, 2.5, PI * 2 + 0.64);
          x.stroke();
        }
        soft(5, (k, q) => {
          x.fillStyle = q;
          ell(X, 76, 13 * k, 17 * k);
          ell(X, 56, 7 * k, 8 * k);
          x.beginPath();
          x.moveTo(X - 9 * k, 34);
          x.lineTo(X, 6);
          x.lineTo(X + 9 * k, 34);
          x.fill();
        });
        x.fillStyle = g(150);
        x.fillRect(X - 50, 108, 100, 12);
      }
    if (r === 7)
      for (let i = 0; i < 16; i++) {
        const X = (i + 0.5) * 128;
        x.fillStyle = g(26);
        x.fillRect(X - 40, 18, 80, 100);
        for (const s of [-1, 1])
          for (let p = 0; p < 5; p++) {
            x.fillStyle = g(110 + p * 32);
            x.fillRect(X + s * 54 - (12 - p * 2), 10 + p, 24 - p * 4, 112);
            x.fillRect(X + s * 54 - (16 - p * 2), 24, 32 - p * 4, 9);
            x.fillRect(X + s * 54 - (16 - p * 2), 100, 32 - p * 4, 9);
          }
        soft(6, (k, q) => {
          x.fillStyle = q;
          ell(X, 106, 34 * k, 11 * k);
          ell(X, 78, 15 * k, 24 * k);
          ell(X, 44, 10 * k, 12 * k);
          ell(X, 31, 8 * k, 9 * k);
          ell(X - 20, 84, 7 * k, 17 * k, 0.5);
          ell(X + 20, 84, 7 * k, 17 * k, -0.5);
        });
      }
    x.restore();
  }
  const t = new T.CanvasTexture(c);
  t.wrapS = T.RepeatWrapping;
  t.wrapT = T.ClampToEdgeWrapping;
  t.flipY = false;
  t.anisotropy = 8;
  t.colorSpace = T.NoColorSpace;
  U.tR.value = t;
}
const hx = (c) => {
  const k = new T.Color(c);
  return `vec3(${k.r.toFixed(4)},${k.g.toFixed(4)},${k.b.toFixed(4)})`;
};
const wire = (s) => {
  s.uniforms.uA = U.A;
  s.uniforms.uB = U.B;
  s.uniforms.uF = U.F;
  s.uniforms.dim = U.dim;
  s.uniforms.uO = U.open;
  s.uniforms.nar = U.nar;
  s.uniforms.gold = U.gold;
  s.uniforms.tN = U.tN;
  s.uniforms.tR = U.tR;
  s.uniforms.uT = U.t;
};
// how much open sky a point can see: the pit is darker low down, the trenches and the rooms darker still
const OCC = `uniform vec2 uO;uniform float nar;float occ(vec3 p){float az=abs(p.z),in1=step(az,${Z}.8)*step(${X0}.,p.x)*step(p.x,${X1}.8);float o=1.-.16*in1*smoothstep(34.,2.,p.y);float side=max(smoothstep(${ZB - 0.3},${ZB + 0.2},az),smoothstep(${XB - 0.3},${XB + 0.2},p.x));o*=1.-.5*nar*in1*side*smoothstep(0.,16.,min(uA.x,27.6+(p.x+41.)*.148)-p.y);
 float d=max(az-${Z}.6,p.x-${X1}.6)*step(${X0}.,p.x);o*=mix(1.,.30+.70*exp(-max(d,0.)*.34),step(p.y,${GY})*step(0.,d));
 float hall=step(-.2,p.x)*step(p.x,17.)*step(az,8.8)*step(7.4,p.y)*step(p.y,14.2);o*=1.-.72*hall*(1.-uO.x);float nan=step(-22.2,p.x)*step(p.x,-13.4)*step(az,4.5)*step(7.4,p.y)*step(p.y,13.6);o*=1.-.6*nan*(1.-uO.y);return o;}`;
const FR = `varying vec3 vP;uniform vec2 uS;uniform sampler2D tN,tR;uniform float dim,gold,uT;${LEV}${OCC}
vec3 tw(vec3 n){vec3 w=pow(abs(n),vec3(4.));return w/(w.x+w.y+w.z);}
vec4 tri(vec3 p,vec3 w,float s){return texture2D(tN,p.zy*s)*w.x+texture2D(tN,p.xz*s)*w.y+texture2D(tN,p.xy*s)*w.z;}
vec3 trg(vec3 p,vec3 w,float s){vec2 a=texture2D(tN,p.zy*s).yz-.5,b=texture2D(tN,p.xz*s).yz-.5,c=texture2D(tN,p.xy*s).yz-.5;return vec3(0.,a.y,a.x)*w.x+vec3(b.x,0.,b.y)*w.y+vec3(c.x,c.y,0.)*w.z;}
float rel(vec2 q,float k){return texture2D(tR,vec2(q.x/8.,(k-1.+clamp(1.-q.y,.03,.97))/8.)).r;}
float ocK;
`;
const AO = (s) => s.replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse*=ocK;reflectedLight.indirectSpecular*=ocK*ocK;');
const NO = { value: new T.Vector2(0, 0) };
// shell: walls and a roof that can melt away from the top down, to show what is inside
// kind: 'hill' the ground and the rock being cut away, 'wall' cut cliff faces, 'temple' carved stone
export function rock(kind, o = {}, shell) {
  const m = new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.93, metalness: 0, ...o });
  m.customProgramCacheKey = () => 'rock' + kind;
  m.onBeforeCompile = (s) => {
    wire(s);
    s.uniforms.uS = shell ? U.open : NO;
    const hill = kind === 'hill',
      tem = kind === 'temple';
    s.vertexShader =
      (hill ? `attribute float aN;varying float vCut;${LEV}${TOP}` : tem ? 'attribute vec3 aR;varying vec3 vR;' : '') +
      'varying vec3 vP;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
 ${hill ? 'vCut=0.;transformed.y=top(position,aN,vCut);' : ''}${tem ? 'vR=aR;' : ''}
 #ifdef USE_INSTANCING
 vP=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
 #else
 vP=(modelMatrix*vec4(transformed,1.)).xyz;
 #endif
 `,
      );
    s.fragmentShader =
      (hill ? 'varying float vCut;' : tem ? 'varying vec3 vR;' : '') +
      FR +
      s.fragmentShader.replace(
        '#include <normal_fragment_maps>',
        `
 ${hill ? 'vec3 dn=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));if(vCut>.004)normal=dn;' : ''}
 vec3 wn=inverseTransformDirection(normal,viewMatrix),w=tw(wn);float up=wn.y,steep=smoothstep(.75,.45,abs(up));ocK=occ(vP);${tem ? `float eg=0.;{float k=vP.x>-6.?uS.x:uS.y;if(k>.001){float keep=vP.x>-6.?0.:step(vP.y,12.3)*max(step(vP.z,-3.7),step(vP.x,-21.4));float f=mix(20.,6.2,k),e=vP.y-f+(texture2D(tN,vP.xz*.11+vP.y*.13).r-.5)*1.6;if(e>0.&&keep<.5)discard;eg=smoothstep(-.7,0.,e)*(1.-keep)*step(k,.995);}}` : ''}
 vec4 n1=tri(vP,w,.035),n2=tri(vP+7.3,w,.19);float cut=${hill ? 'smoothstep(.0,.35,vCut)' : '1.'};
 // long dark stains run down the steep faces
 float wz=w.z/(w.x+w.z+1e-5);wz=smoothstep(.3,.7,wz);
#define SD(a,b,c,d,e) mix(texture2D(tN,vec2(vP.z*a+vP.y*b+e,vP.y*c+vP.z*d)),texture2D(tN,vec2(vP.x*a+vP.y*b+e,vP.y*c+vP.x*d)),wz)
 float st=SD(.021,0.,.0021,0.,0.).a,s2=SD(.09,0.,.006,0.,.3).a;
 vec3 base=mix(${hx('#47443f')},${hx('#6a665f')},smoothstep(.25,.8,n1.a));base=mix(base,${hx('#77654f')},smoothstep(.55,.9,n2.a)*.4);
 ${
   tem
     ? `float rl=.0;vec3 col=mix(${hx('#9d8568')},${hx('#cbb28c')},smoothstep(.2,.85,n1.a*.6+n2.a*.4));col=mix(col,${hx('#6b5c4d')},smoothstep(.48,.74,s2)*.55*steep);
 // rooms in the cliff keep the colour of the cliff; what is left of old white plaster clings to the upper parts of the temple
 float gal=step(${X0}.,vP.x)*step(vP.y,${GY}+.2)*max(step(${Z}.-.1,abs(vP.z)),step(${X1}.-.1,vP.x));vec3 gc=mix(${hx('#77736c')},${hx('#a19b90')},smoothstep(.2,.8,n1.a*.5+n2.a*.5));gc=mix(gc,${hx('#45433f')},smoothstep(.5,.72,s2)*.6*steep);
 float pla=smoothstep(.50,.62,texture2D(tN,vP.xy*.045+vP.z*.031).a*.55+n2.a*.45)*smoothstep(10.5,14.,vP.y)*smoothstep(-.55,.1,up)*(1.-.8*smoothstep(.3,.8,up));col=mix(col,${hx('#efe8d8')},pla*.62);col=mix(col,gc,gal);if(vR.z<-.5)col=mix(${hx('#4b4540')},${hx('#6a6058')},n2.a);float room=step(-.2,vP.x)*step(vP.x,16.6)*step(abs(vP.z),8.9)*step(vP.y,7.9)*step(7.4,vP.y);col*=1.-.80*room*uO.x;`
     : `vec3 col=base;float stain=smoothstep(.46,.68,st*.65+s2*.35);col=mix(col,${hx('#1e1f20')},stain*.86*steep);col=mix(col,${hx('#9a9a96')},smoothstep(.62,.78,s2)*(1.-stain)*.3*steep);`
 }
 ${
   kind === 'wall'
     ? `// newly cut rooms and the waste hill are paler than the old weathered cliff
 float nw=max(step(vP.x,-55.),step(vP.y,${GY}-.1)*max(smoothstep(${Z}.6,${Z + 1}.4,abs(vP.z)),smoothstep(${X1}.6,${X1 + 1}.4,vP.x)));col=mix(col,mix(${hx('#6e6a63')},${hx('#a19a8d')},smoothstep(.25,.8,n2.a)),nw*.85);`
     : ''
 }
 ${
   hill
     ? `// ground nobody has cut: dry grass, red soil, bare ledges
 float g1=n1.a,g2=texture2D(tN,vP.xz*.009).a;vec3 gr=mix(${hx('#b7a567')},${hx('#989457')},smoothstep(.3,.7,g1));gr=mix(gr,${hx('#77864e')},smoothstep(.45,.75,g2)*.7);gr=mix(gr,${hx('#8d6848')},smoothstep(.57,.74,n2.a*.5+g1*.5)*.6);gr*=(.80+.36*n2.r)*mix(.74,1.06,smoothstep(.2,.75,texture2D(tN,vP.xz*.0047+.37).a));gr=mix(gr,vec3(dot(gr,vec3(.33))),.12);float ru=smoothstep(.80,.93,up+(n2.r-.5)*.22);col=mix(col,gr,ru*(1.-cut));
 // fresh cuts are paler, dusty on top, with pick marks down the sides
 vec3 fr=mix(${hx('#77756f')},${hx('#a09a8e')},smoothstep(.25,.8,n2.a));col=mix(col,mix(fr*.80,fr*1.04,smoothstep(.3,.9,up)),cut*.86);
 float court=smoothstep(2.5,.2,vP.y)*cut,yard=smoothstep(-60.,-50.,vP.x+(n1.a-.5)*14.);court*=yard;col=mix(mix(col,gr,cut*step(.5,up)*step(vP.x,-41.)*(1.-yard)),col,smoothstep(.4,2.5,vP.y));col=mix(col,mix(${hx('#8b8478')},${hx('#ada493')},n1.a)*(.86+.2*n2.r),court*step(.5,up));`
     : ''
 }
 float lv=lev(vP.xz+wn.xz*-.3);${tem ? `float fre=lv>.6&&lv<90.?smoothstep(4.5,.2,vP.y-lv):0.;col=mix(col,${hx('#e6cfa4')},fre*.4*(1.-gal));` : ''}
 vec3 g=trg(vP,w,.19)*${tem ? '.8' : '1.5'}+trg(vP+3.1,w,.05)*${tem ? '.25' : '1.7'}+trg(vP,w,.83)*${tem ? '.6' : '.55'};
 ${hill ? 'g*=mix(.55,1.,max(steep,cut*.7));' : ''}
 // the marks of the pick: short slanting grooves
 ${tem ? '' : `float pk=SD(.55,.42,.11,-.05,0.).r;col*=1.-${hill ? '.2' : '.10'}*steep*cut*smoothstep(.5,.75,pk);float be=abs(fract(vP.y/2.1+n1.r*.5)-.5);col*=1.-.22*steep*cut*smoothstep(.06,.0,be);`}
 col*=.80+.42*n2.r;
 vec3 pn=normalize(wn-(g-dot(g,wn)*wn));normal=normalize((viewMatrix*vec4(pn,0.)).xyz);
 ${tem ? `if(vR.z>.5){vec2 q=vR.xy;float h0=rel(q,vR.z);vec2 dx=dFdx(q),dy=dFdy(q);float fl=max(length(dx),length(dy)),am=.16*smoothstep(.16,.03,fl);vec2 dB=vec2(rel(q+dx,vR.z)-h0,rel(q+dy,vR.z)-h0)*am;vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float de=dot(sx,r1);normal=normalize(abs(de)*normal-sign(de)*(dB.x*r1+dB.y*r2));float cav=mix(.72,smoothstep(.05,.75,h0),smoothstep(.3,.05,fl));col*=.60+.46*cav;ocK*=.62+.4*cav;}` : ''}
 col=mix(col,col*vec3(1.06,.99,.88),gold*.5);diffuseColor.rgb=mix(col,vec3(.020,.030,.044)+col*.10,dim);ocK*=1.-dim*.45;`,
      );
    s.fragmentShader = AO(s.fragmentShader);
    if (tem) s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=vec3(1.,.55,.18)*eg*1.6;');
  };
  if (kind === 'hill')
    m.userData.depth = (() => {
      const d = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking });
      d.customProgramCacheKey = () => 'rockdepth';
      d.onBeforeCompile = (s) => {
        wire(s);
        s.vertexShader =
          `attribute float aN;${LEV}${TOP}
` + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat vc=0.;transformed.y=top(position,aN,vc);');
      };
      return d;
    })();
  return m;
}
// the falling rock surface. It drops one ledge at a time, chunk by chunk, so it looks quarried and not melted
const TOP = `float top(vec3 p,float n,inout float cut){float L=lev(p.xz);if(L>90.)return p.y;float a=clamp((L-.2)/5.,0.,1.),y=L+a*n;float f=y/.55;y=mix(max(L,0.),.55*(floor(f)+smoothstep(0.,.4,fract(f))),step(.01,a));y=max(y,0.);cut=step(y,p.y-.02);return min(p.y,y);}`;
export const topAt = (natural, x, z) => {
  const L = lev(x, z);
  if (L > 90) return natural;
  const a = cl((L - 0.2) / 5);
  let y = L + a * lump(x, z);
  const f = y / 0.55,
    r = f - floor(f),
    k = cl(r / 0.4);
  if (a >= 0.01) y = 0.55 * (floor(f) + k * k * (3 - 2 * k));
  else y = max(L, 0);
  return min(natural, max(0, y));
};
export const lump = (x, z) => (chunk(x / 2.7, z / 2.7) - 0.5) * 1.3 + (vn(x / 8, z / 8, 8) - 0.5) * 1.5;
