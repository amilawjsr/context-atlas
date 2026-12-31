export const particleVert = /* glsl */ `
attribute vec4 a0; attribute vec4 a1; attribute vec4 b1;
attribute vec4 c0; attribute vec4 c1; attribute vec4 d1;
attribute vec3 f; attribute vec3 r;
uniform float uE, uS, uT, uArc, uPx, uL, uCalm, uDim;
uniform vec4 uBeam; uniform vec2 uDir;
varying vec4 vC; varying float vBig;

vec3 act(vec3 p, float k, out float al) {
  al = 1.0;
  float t = uT * uCalm;
  if (k < 0.5) {
    p += 0.022 * vec3(sin(t * .7 + r.x * 40.), cos(t * .6 + r.y * 40.), sin(t * .5 + r.z * 40.));
  } else if (k < 1.5) {
    p.y += .13 * sin(p.x * .9 + t * .9) + .1 * sin(p.z * 1.2 - t * .7 + p.x * .4) + .05 * sin(p.x * 2.7 + p.z * 2. + t * 1.6);
  } else if (k < 2.5) {
    p.x = mod(p.x + t * (.5 + r.x * .5) + uL, 2. * uL) - uL;
    p.y += .08 * sin(p.x * 1.4 + r.y * 6.3);
    al = smoothstep(uL, uL * .6, abs(p.x));
  } else if (k < 3.5) {
    float a = t * (.12 + r.x * .1); float c = cos(a), s = sin(a);
    p.xz = mat2(c, -s, s, c) * p.xz;
  } else if (k < 4.5) {
    al = .55 + .45 * sin(t * (.6 + r.x * 1.6) + r.y * 6.3);
    p.xy += .05 * vec2(sin(t * .2 + r.x * 9.), cos(t * .17 + r.y * 9.));
  } else if (k < 5.5) {
    float q = fract(t * .16 + r.x);
    p *= 1. - q * q; al = sin(q * 3.1416);
  } else {
    float q = fract(t * .11 + r.x);
    p.y += q * 1.6; al = sin(q * 3.1416);
  }
  return p;
}

void main() {
  float a, b, z;
  vec3 P0 = act(a0.xyz, f.x, z), P1 = act(a1.xyz, f.y, a), Q = act(b1.xyz, f.z, b);
  float s = smoothstep(r.y * .35, .65 + r.y * .35, uS);
  float e = smoothstep(r.x * .3, .7 + r.x * .3, uE);
  vec3 P = mix(P0, P1, s);
  float travel = sin(e * 3.1416);
  vec3 dir = normalize(r - .5);
  vec3 pos = mix(P, Q, e) + dir * travel * uArc + dir * sin(s * 3.1416) * .35;
  float sw = travel * uArc * .5; float cs = cos(sw), sn = sin(sw);
  pos.xz = mat2(cs, -sn, sn, cs) * pos.xz;
  vec4 col = mix(mix(c0 * vec4(1., 1., 1., z), c1 * vec4(1., 1., 1., a), s), d1 * vec4(1., 1., 1., b), e);
  float size = mix(mix(a0.w, a1.w, s), b1.w, e);
  if (uBeam.w > .001) {
    vec2 d = pos.xz - uBeam.xz; float l = length(d);
    float k = smoothstep(.93, .995, dot(d / max(l, .001), uDir)) * smoothstep(26., 2., l) * step(.6, l);
    k *= smoothstep(uBeam.y + .3, uBeam.y - 1.2, pos.y);
    col.rgb = mix(col.rgb, vec3(1., .86, .6), k * uBeam.w * .9);
    col.a = min(1., col.a * (1. + 1.6 * k * uBeam.w)); size *= 1. + .5 * k * uBeam.w;
  }
  vC = col;
  vec4 mv = modelViewMatrix * vec4(pos, 1.);
  gl_Position = projectionMatrix * mv;
  float px = size * uPx / max(.3, -mv.z);
  vBig = smoothstep(5., 16., px);
  vC.a *= min(1., px / 1.4) * smoothstep(.4, 2.2, -mv.z);
  vC.a *= 1. - uDim * smoothstep(-.22, -.5, gl_Position.y / gl_Position.w);
  gl_PointSize = clamp(px * 1.7, 1.5, 200.);
}`;

export const particleFrag = /* glsl */ `
precision mediump float;
uniform float uNight; varying vec4 vC; varying float vBig;
void main() {
  float d = length(gl_PointCoord - .5) * 2.;
  if (d > 1.) discard;
  float core = smoothstep(.62, .46, d);
  float soft = exp(-d * d * 5.);
  float halo = pow(1. - d, 2.4) * .55;
  float a = mix(soft, max(core, halo * uNight), vBig) * vC.a;
  float lit = 1. + .3 * core * vBig * uNight * (1. - d);
  gl_FragColor = vec4(vC.rgb * a * lit, a * (1. - uNight * .42));
}`;

export const lineVert = /* glsl */ `
attribute vec3 iA; attribute vec3 iB; attribute vec4 iC; attribute vec4 iP; attribute vec2 iS;
uniform vec2 uRes; varying vec4 vC; varying vec4 vP; varying float vU; varying float vV;
void main() {
  vec4 a = projectionMatrix * modelViewMatrix * vec4(iA, 1.);
  vec4 b = projectionMatrix * modelViewMatrix * vec4(iB, 1.);
  vec2 d = (b.xy / b.w - a.xy / a.w) * uRes; float l = length(d);
  vec2 n = l > .0001 ? vec2(-d.y, d.x) / l : vec2(0.);
  vec4 p = mix(a, b, position.x);
  p.xy += n * position.y * iP.x * 2.2 / uRes * p.w * 2.;
  gl_Position = p;
  vC = iC; vP = iP; vU = mix(iS.x, iS.y, position.x); vV = position.y * 2.;
}`;

export const lineFrag = /* glsl */ `
precision mediump float;
uniform float uLt, uO, uT, uNight; varying vec4 vC; varying vec4 vP; varying float vU; varying float vV;
void main() {
  float q = clamp((uLt - vP.y) / max(vP.z, .001), 0., 1.);
  if (vU > q || q <= 0.) discard;
  float body = smoothstep(.55, .3, abs(vV));
  float glow = pow(max(0., 1. - abs(vV)), 2.) * .3 * uNight;
  float a = (body + glow) * vC.a;
  float tip = smoothstep(.1, 0., q - vU) * step(q, .999);
  float pulse = 0.;
  if (vP.w > 0.) { float g = fract(vU - uT * vP.w); pulse = smoothstep(.86, 1., g); }
  float hot = max(tip, pulse);
  vec3 c = mix(vC.rgb, mix(vC.rgb * .55, vec3(1.), uNight), hot * .75);
  a = min(1., a * (1. + hot * 1.8)) * uO;
  gl_FragColor = vec4(c * a, a * (1. - uNight * .7));
}`;

export const skyVert = /* glsl */ `varying vec2 v; void main() { v = position.xy * .5 + .5; gl_Position = vec4(position.xy, 1., 1.); }`;

export const skyFrag = /* glsl */ `
precision highp float;
uniform vec3 uTop, uBot, uGlow; uniform vec3 uAt; uniform float uAsp, uT; varying vec2 v;
float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + vec2(1., 1.)), f.x), f.y); }
void main() {
  float y = smoothstep(0., 1., v.y);
  vec3 c = mix(uBot, uTop, y);
  vec2 q = (v - uAt.xy) * vec2(uAsp, 1.);
  float g = exp(-dot(q, q) * 5.) * uAt.z;
  float mist = n(vec2(v.x * 3. * uAsp + uT * .02, v.y * 5.)) * .6 + n(vec2(v.x * 7. * uAsp - uT * .03, v.y * 9.)) * .4;
  c = mix(c, uGlow, clamp(g * (.75 + .5 * mist), 0., .9));
  c += (mist - .5) * .045;
  c += (h(gl_FragCoord.xy + fract(uT)) - .5) * .018;
  gl_FragColor = vec4(c, 1.);
}`;

export const beamVert = /* glsl */ `varying vec2 v; void main() { v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;
export const beamFrag = /* glsl */ `
precision mediump float; uniform float uO; varying vec2 v;
void main() { float a = pow(1. - v.x, 1.7) * pow(max(0., 1. - abs(v.y - .5) * 2.), 1.6) * uO; gl_FragColor = vec4(vec3(1., .84, .56) * a, a * .15); }`;
