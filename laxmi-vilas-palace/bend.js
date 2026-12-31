// The bend: one piece of shader that every material in this film carries, so ground, walls, trees, people and their shadows all fold together.
import { T, sin, cos, PI, abs, min, max, hypot, cl } from '../shared/kit.js';
// the world is a ribbon laid along a line. Each hinge starts so many metres out, takes so many metres to turn, and turns by an angle. P: hinges ahead, N: hinges behind
export const V4 = () => new T.Vector4(1e6, 1, 0, 0),
  U = {
    uP: { value: [V4(), V4(), V4()] },
    uN: { value: [V4(), V4(), V4()] },
    uAx: { value: new T.Vector4(0, 0, 1, 0) },
    uRad: { value: 0 },
    uG: { value: new T.Matrix4() },
    uRise: { value: 999 },
    uTow: { value: 999 },
    uLit: { value: 0 },
    uPlan: { value: 0 },
    uWorld: { value: 0 },
    uT: { value: 0 },
    uGlass: { value: 0 },
    uSunV: { value: new T.Vector3(0, 1, 0) },
    uCut: { value: 0 },
    uNz: { value: null },
  };
// soft noise, made once as a small cube of random values. Reading it is far cheaper than working it out for every dot on the screen
{
  const n = 64,
    a = new Uint16Array(n * n * n);
  let s = 20260;
  for (let i = 0; i < a.length; i++) {
    s = (s * 16807) % 2147483647;
    a[i] = T.DataUtils.toHalfFloat(s / 2147483647);
  }
  const t = new T.Data3DTexture(a, n, n, n);
  t.format = T.RedFormat;
  t.type = T.HalfFloatType;
  t.minFilter = t.magFilter = T.LinearFilter;
  t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping;
  t.unpackAlignment = 2;
  t.needsUpdate = true;
  U.uNz.value = t;
}
const HEAD = `uniform vec4 uP[3],uN[3],uAx;uniform float uRad,uRise,uTow;uniform mat4 uG;
float RZ(vec2 p){return abs(p.x+28.2)<6.7&&abs(p.y+10.7)<6.7?min(uRise,uTow):uRise;}
float sincB(float x){return abs(x)<.02?1.-x*x/6.:sin(x)/x;}
vec3 bend(vec3 p,out mat3 R){vec2 q=p.xz-uAx.xy,d=uAx.zw;float l=0.,s;if(uRad>.5){s=length(q);d=s>1e-4?q/s:vec2(1.,0.);}else{s=dot(q,d);l=dot(q,vec2(-d.y,d.x));}
 float g=s<0.?-1.:1.,a=abs(s),X=0.,Y=0.,at=0.,h=0.;for(int i=0;i<3;i++){vec4 H=g>0.?uP[i]:uN[i];float r=min(a,H.x)-at;if(r>0.){X+=r*cos(h);Y+=r*sin(h);at+=r;}float c=clamp(a-H.x,0.,H.y);if(c>0.){float e=c/H.y*H.z,k=c*sincB(e*.5);X+=k*cos(h+e*.5);Y+=k*sin(h+e*.5);h+=e;at+=c;}}
 float r=a-at;X+=r*cos(h);Y+=r*sin(h);float S=sin(h),C=cos(h);X-=S*p.y;Y+=C*p.y;vec2 D=d*g,P=uRad>.5?vec2(0.):vec2(-d.y,d.x)*l,o=uAx.xy+D*X+P;
 vec3 a0=vec3(D.x,0.,D.y),a1=vec3(0.,1.,0.),a2=vec3(-D.y,0.,D.x);mat3 F=mat3(a0,a1,a2);R=mat3(uG)*F*mat3(C,S,0.,-S,C,0.,0.,0.,1.)*transpose(F);return(uG*vec4(o.x,Y,o.y,1.)).xyz;}
varying vec3 vL,vO,vW,vP,vN0;varying float vR;
`,
  POS = (rise, depth) => `vec4 lp=vec4(transformed,1.);vec3 oN=vec3(0.,1.,0.);vR=0.;
#ifdef USE_INSTANCING
lp=instanceMatrix*lp;vR=fract(sin(dot(instanceMatrix[3].xyz,vec3(12.9898,78.233,37.719)))*43758.547);
#endif
vP=transformed;vN0=vec3(0.,1.,0.);vL=lp.xyz;${rise ? 'lp.y=min(lp.y,RZ(lp.xz));' : ''}lp=modelMatrix*lp;vW=lp.xyz;mat3 bR;lp.xyz=bend(lp.xyz,bR);vec4 mvPosition=viewMatrix*lp;gl_Position=projectionMatrix*mvPosition;
${
  depth
    ? 'vO=oN;'
    : `#ifdef USE_INSTANCING
oN=mat3(instanceMatrix)*normal;
#else
oN=normal;
#endif
vO=oN;vN0=normal;mat3 vm=mat3(viewMatrix);transformedNormal=vm*(bR*(transpose(vm)*transformedNormal));
#ifndef FLAT_SHADED
vNormal=normalize(transformedNormal);
#endif`
}`;
// noise every surface can use, so no big face is ever one flat colour
export const NOISE = `uniform highp sampler3D uNz;uniform float uRise,uTow,uLit,uPlan,uWorld,uT,uGlass,uCut;uniform vec3 uSunV;varying vec3 vL,vO,vW,vP,vN0;varying float vR;
vec3 rgb(float r,float g,float b){return pow(vec3(r,g,b),vec3(2.2));}
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return textureLod(uNz,(i+f+.5)/64.,0.).r;}
float fb(vec3 p){return n3(p)*.55+n3(p*2.1+7.)*.3+n3(p*4.3+3.)*.15;}float RZ(vec2 p){return abs(p.x+28.2)<6.7&&abs(p.y+10.7)<6.7?min(uRise,uTow):uRise;}
float ln(float x,float w){float d=abs(fract(x-.5)-.5),f=fwidth(x);return(1.-smoothstep(w,w+f*1.2,d))*(1.-smoothstep(.25,.7,f));}
`;
let id = 0;
// give a material the bend. frag: colour work, glow: light it gives off, rise: grows out of the ground with uRise
export function bendy(m, { frag = '', glow = '', head = '', rise = false, uni = {}, key } = {}) {
  if (m.userData.b) return m;
  m.userData.b = 1;
  if (m.transparent) m.forceSinglePass = true;
  else m.side = T.DoubleSide;
  const K = (m.isMeshBasicMaterial ? 'q' : 'b') + (key || (frag || glow || head ? ++id : '0')) + (rise === 'open' ? 'o' : rise ? 'r' : '');
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, uni);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\n' + HEAD)
      .replace('#include <project_vertex>', POS(rise, m.isMeshBasicMaterial))
      .replace('#include <worldpos_vertex>', 'vec4 worldPosition=lp;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\n' + NOISE + head)
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>\n${rise === 'open' ? 'if(vL.y>RZ(vL.xz))discard;' : ''}${frag || 'diffuseColor.rgb*=.9+.2*fb(vL*1.7);'}${rise === true ? 'if(vL.y>RZ(vL.xz))diffuseColor.rgb=rgb(.90,.78,.58)*(.92+.16*fb(vW*.8));' : ''}`,
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>\n${rise === true ? 'if(vL.y>RZ(vL.xz))normal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);' : ''}`,
      )
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${glow}`);
  };
  m.customProgramCacheKey = () => K;
  return m;
}
const deep = (rise) => {
    const d = new T.MeshDepthMaterial({ side: T.DoubleSide });
    d.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, U);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + HEAD).replace('#include <project_vertex>', POS(rise, true));
      if (rise === 'open')
        s.fragmentShader = s.fragmentShader.replace(
          'void main() {',
          'uniform float uRise,uTow;varying vec3 vL;float RZ(vec2 p){return abs(p.x+28.2)<6.7&&abs(p.y+10.7)<6.7?min(uRise,uTow):uRise;}void main() {if(vL.y>RZ(vL.xz))discard;',
        );
    };
    d.customProgramCacheKey = () => 'd' + rise;
    return d;
  },
  DM = deep(false),
  DR = deep(true),
  DO = deep('open');
// hand the bend to everything in a group
// and let single things be drawn the way crowds are, as a crowd of one, so both share the same shaders and there are half as many to prepare
const ONE = () => new T.InstancedBufferAttribute(new Float32Array(new T.Matrix4().elements), 16),
  WH = (n) => new T.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3);
export const bent = (g) => {
  g.traverse((o) => {
    if (!o.isMesh) return;
    o.frustumCulled = false;
    if (!o.isInstancedMesh) {
      o.isInstancedMesh = true;
      o.instanceMatrix = ONE();
      o.count = 1;
      o.morphTexture = null;
    }
    o.instanceColor = o.instanceColor || WH(o.count);
    for (const m of [].concat(o.material)) if (m.isMeshStandardMaterial || m.isMeshBasicMaterial) bendy(m);
    const r = o.userData.rise;
    o.customDepthMaterial = r === 'open' ? DO : r ? DR : DM;
  });
  return g;
};
// lay the world flat again
export function flat() {
  for (const v of [...U.uP.value, ...U.uN.value]) v.set(1e6, 1, 0, 0);
  U.uAx.value.set(0, 0, 1, 0);
  U.uRad.value = 0;
  U.uG.value.identity();
}
export const hinge = (side, i, start, len, ang) => (side > 0 ? U.uP : U.uN).value[i].set(start, len, ang, 0);
// the same sum in plain code, for the camera and the dust: where a flat place has gone, and which way is up there
const sc = (x) => (abs(x) < 0.02 ? 1 - (x * x) / 6 : sin(x) / x);
export function where(x, y, z) {
  const A = U.uAx.value;
  let qx = x - A.x,
    qz = z - A.y,
    dx = A.z,
    dz = A.w,
    l = 0,
    s;
  if (U.uRad.value > 0.5) {
    s = hypot(qx, qz);
    if (s > 1e-4) {
      dx = qx / s;
      dz = qz / s;
    } else {
      dx = 1;
      dz = 0;
    }
  } else {
    s = qx * dx + qz * dz;
    l = -qx * dz + qz * dx;
  }
  const g = s < 0 ? -1 : 1,
    a = abs(s);
  let X = 0,
    Y = 0,
    at = 0,
    h = 0;
  for (const H of (g > 0 ? U.uP : U.uN).value) {
    const r = min(a, H.x) - at;
    if (r > 0) {
      X += r * cos(h);
      Y += r * sin(h);
      at += r;
    }
    const c = cl(a - H.x, 0, H.y);
    if (c > 0) {
      const e = (c / H.y) * H.z,
        k = c * sc(e / 2);
      X += k * cos(h + e / 2);
      Y += k * sin(h + e / 2);
      h += e;
      at += c;
    }
  }
  const r = a - at,
    S = sin(h),
    C = cos(h);
  X += r * C - S * y;
  Y += r * S + C * y;
  const rad = U.uRad.value > 0.5,
    p = new T.Vector3(A.x + dx * g * X + (rad ? 0 : -dz * l), Y, A.y + dz * g * X + (rad ? 0 : dx * l)).applyMatrix4(U.uG.value),
    up = new T.Vector3(-S * dx * g, C, -S * dz * g).transformDirection(U.uG.value);
  return { p, up, h };
}
