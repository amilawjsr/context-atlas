import * as THREE from 'three';
import { Paint, rgb, rng } from './paint';
import { beamFrag, beamVert, lineFrag, lineVert, particleFrag, particleVert, skyFrag, skyVert } from './shaders';
import type { Beat, Frame, Label, Line, Palette, Scene, V3 } from './types';

const DIST = 12;
const FOV = 35;
const HALF = DIST * Math.tan((FOV * Math.PI) / 360);
/** The stage sits above the caption, so the world is shifted up by this much of the screen. */
const LIFT = 0.115;

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (x: number) => x * x * (3 - 2 * x);

interface Built {
  scene: Scene;
  v: number;
  pos: THREE.BufferAttribute;
  col: THREE.BufferAttribute;
  fx: Float32Array;
  lines: THREE.Mesh | null;
}

interface LiveLabel {
  el: HTMLElement;
  at: THREE.Vector3;
  to: THREE.Vector3;
  o: number;
  born: number;
  delay: number;
  alive: boolean;
}

export class Engine {
  private gl: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private cam = new THREE.PerspectiveCamera(FOV, 1, 0.1, 80);
  private world = new THREE.Group();
  private geo = new THREE.BufferGeometry();
  private mat: THREE.ShaderMaterial;
  private sky: THREE.ShaderMaterial;
  private beam: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  private sparkGeo = new THREE.BufferGeometry();
  private sparkMat: THREE.ShaderMaterial;
  private n: number;
  private order: Uint32Array;
  private cache = new Map<number, Built>();
  private values = new Map<number, number>();
  private labels = new Map<string, LiveLabel>();
  private frame: Omit<Frame, 'c'> = { hx: 5, hy: 2.6, tall: false };
  private p = 0;
  private bound = '';
  private dom = -1;
  private domValue = -1;
  private lt = 0;
  private swap = 1;
  private prev: Built | null = null;
  private raf = 0;
  private last = 0;
  private time = 0;
  private slow = 0;
  private dpr: number;
  private w = 1;
  private h = 1;
  private pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  private spin = { yaw: 0, v: 0 };
  private spark = new THREE.Vector3(0, 0, 0);
  private sparkOn = 0;
  private trail: THREE.Vector3[] = [];
  private fading: { mesh: THREE.Mesh; o: number }[] = [];
  private lineTpl: THREE.BufferGeometry;
  /** Height kept clear for the caption. */
  private foot = 220;
  /** Left edge of the picture. Phones held sideways keep the words beside it. */
  private left = 0;
  private calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  private tmp = new THREE.Vector3();

  constructor(private canvas: HTMLCanvasElement, private root: HTMLElement, private beats: Beat[]) {
    this.gl = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    const phone = Math.min(innerWidth, innerHeight) < 600;
    this.n = phone ? 9000 : 16000;
    this.dpr = Math.min(devicePixelRatio || 1, phone ? 2 : 1.75);
    const rand = rng(3);
    this.order = Uint32Array.from({ length: this.n }, (_, i) => i);
    for (let i = this.n - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [this.order[i], this.order[j]] = [this.order[j], this.order[i]];
    }
    const blend = {
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      blendEquation: THREE.AddEquation,
    } as const;

    this.sky = new THREE.ShaderMaterial({
      vertexShader: skyVert, fragmentShader: skyFrag, depthTest: false, depthWrite: false,
      uniforms: { uTop: { value: new THREE.Vector3() }, uBot: { value: new THREE.Vector3() }, uGlow: { value: new THREE.Vector3() }, uAt: { value: new THREE.Vector3() }, uAsp: { value: 1 }, uT: { value: 0 } },
    });
    const skyMesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.sky);
    skyMesh.frustumCulled = false;
    skyMesh.renderOrder = -10;
    this.scene.add(skyMesh);

    this.mat = new THREE.ShaderMaterial({
      ...blend, vertexShader: particleVert, fragmentShader: particleFrag,
      uniforms: {
        uE: { value: 0 }, uS: { value: 1 }, uT: { value: 0 }, uArc: { value: 0.8 }, uPx: { value: 1 }, uL: { value: 8 }, uCalm: { value: this.calm ? 0.12 : 1 },
        uBeam: { value: new THREE.Vector4() }, uDir: { value: new THREE.Vector2(1, 0) }, uDim: { value: 0.7 }, uNight: { value: 1 },
      },
    });
    const r = new Float32Array(this.n * 3);
    for (let i = 0; i < r.length; i++) r[i] = rand();
    this.geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.n * 3), 3));
    this.geo.setAttribute('r', new THREE.BufferAttribute(r, 3));
    const f = new THREE.BufferAttribute(new Float32Array(this.n * 3), 3);
    f.setUsage(THREE.DynamicDrawUsage);
    this.geo.setAttribute('f', f);
    const pts = new THREE.Points(this.geo, this.mat);
    pts.frustumCulled = false;
    pts.renderOrder = 1;
    this.world.add(pts);

    this.lineTpl = new THREE.BufferGeometry();
    this.lineTpl.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, -0.5, 0, 1, -0.5, 0, 1, 0.5, 0, 0, 0.5, 0]), 3));
    this.lineTpl.setIndex([0, 1, 2, 0, 2, 3]);

    const fan = new THREE.PlaneGeometry(1, 1, 24, 1);
    const fp = fan.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < fp.count; i++) {
      const u = fp.getX(i) + 0.5;
      fp.setXYZ(i, u * 20, -u * 2.4 + fp.getY(i) * (0.1 + u * 4.6), 0);
    }
    this.beam = new THREE.Mesh(fan, new THREE.ShaderMaterial({ ...blend, side: THREE.DoubleSide, vertexShader: beamVert, fragmentShader: beamFrag, uniforms: { uO: { value: 0 } } }));
    this.beam.frustumCulled = false;
    this.beam.renderOrder = 0;
    this.world.add(this.beam);

    const T = 44;
    for (let i = 0; i < T; i++) this.trail.push(new THREE.Vector3());
    this.sparkMat = this.mat.clone();
    const zero = (k: number, v = 0) => new THREE.BufferAttribute(new Float32Array(T * k).fill(v), k);
    for (const [name, k] of [['a0', 4], ['a1', 4], ['b1', 4], ['c0', 4], ['c1', 4], ['d1', 4], ['f', 3], ['r', 3], ['position', 3]] as const) this.sparkGeo.setAttribute(name, zero(k));
    const sp = new THREE.Points(this.sparkGeo, this.sparkMat);
    sp.frustumCulled = false;
    sp.renderOrder = 5;
    this.world.add(sp);
    this.scene.add(this.world);

    this.resize();
    addEventListener('resize', this.resize);
    addEventListener('pointermove', this.onPointer, { passive: true });
  }

  private onPointer = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    this.pointer.x = (e.clientX / this.w) * 2 - 1;
    this.pointer.y = (e.clientY / this.h) * 2 - 1;
    if (e.buttons === 1 && !(e.target as HTMLElement).closest('button,a,input')) this.spin.v += e.movementX * 0.0009;
  };

  resize = () => {
    this.w = this.canvas.clientWidth || innerWidth;
    this.h = this.canvas.clientHeight || innerHeight;
    const asp = this.w / this.h;
    const side = this.h <= 500 && asp > 1.2;
    this.left = side ? this.w * 0.38 : 0;
    this.foot = side ? 14 : this.w <= 720 ? 262 : this.h <= 620 ? 180 : 232;
    const hx = clamp(HALF * ((this.w - this.left) / this.h) * 0.88, 1.35, 5.4);
    const tall = asp < 0.9;
    const changed = tall !== this.frame.tall || Math.abs(hx - this.frame.hx) > 0.06;
    this.frame = { hx, hy: tall ? 2.2 : 2.45, tall };
    this.gl.setPixelRatio(this.dpr);
    this.gl.setSize(this.w, this.h, false);
    this.cam.aspect = asp;
    this.cam.setViewOffset(this.w, this.h, -this.left / 2, this.h * (side ? -0.05 : LIFT), this.w, this.h);
    this.cam.updateProjectionMatrix();
    this.sky.uniforms.uAsp.value = asp;
    const px = (this.h * this.dpr) / (2 * Math.tan((FOV * Math.PI) / 360)) * 0.0215;
    this.mat.uniforms.uPx.value = px;
    this.sparkMat.uniforms.uPx.value = px;
    this.mat.uniforms.uL.value = Math.max(3, hx * 1.5);
    if (changed) {
      this.cache.forEach((b) => this.drop(b));
      this.cache.clear();
      this.prev = null;
      this.bound = '';
      this.dom = -1;
    }
  };

  private drop(b: Built) {
    if (b.lines) {
      this.world.remove(b.lines);
      b.lines.geometry.dispose();
      (b.lines.material as THREE.Material).dispose();
      b.lines = null;
    }
  }

  private build(i: number, v: number): Built {
    const beat = this.beats[i];
    const scene = beat.scene({ ...this.frame, c: beat.palette }, v);
    const paint = new Paint(this.n, this.order);
    scene.paint(paint);
    paint.dust(beat.palette.quiet, beat.palette.night ? 0.55 : 0.3);
    return {
      scene, v,
      pos: new THREE.BufferAttribute(paint.pos, 4),
      col: new THREE.BufferAttribute(paint.col, 4, true),
      fx: paint.fx,
      lines: scene.lines?.length ? this.lineMesh(scene.lines) : null,
    };
  }

  private get(i: number): Built {
    let b = this.cache.get(i);
    if (!b) {
      b = this.build(i, this.values.get(i) ?? 0);
      this.cache.set(i, b);
    }
    return b;
  }

  private lineMesh(lines: Line[]) {
    const A: number[] = [], B: number[] = [], C: number[] = [], P: number[] = [], S: number[] = [];
    for (const l of lines) {
      const n = l.bend ? 14 : 1;
      const at = (u: number): V3 => {
        const k = l.bend ? Math.sin(u * Math.PI) * l.bend : 0;
        return [l.a[0] + (l.b[0] - l.a[0]) * u, l.a[1] + (l.b[1] - l.a[1]) * u + k, l.a[2] + (l.b[2] - l.a[2]) * u];
      };
      const c = rgb(l.c);
      for (let i = 0; i < n; i++) {
        A.push(...at(i / n)); B.push(...at((i + 1) / n));
        C.push(c[0] / 255, c[1] / 255, c[2] / 255, l.alpha ?? 0.9);
        P.push(l.w ?? 1.6, l.t ?? 0, l.d ?? 0.7, l.pulse ?? 0);
        S.push(i / n, (i + 1) / n);
      }
    }
    const g = new THREE.InstancedBufferGeometry();
    g.index = this.lineTpl.index;
    g.setAttribute('position', this.lineTpl.attributes.position);
    const add = (name: string, arr: number[], k: number) => g.setAttribute(name, new THREE.InstancedBufferAttribute(new Float32Array(arr), k));
    add('iA', A, 3); add('iB', B, 3); add('iC', C, 4); add('iP', P, 4); add('iS', S, 2);
    g.instanceCount = A.length / 3;
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
      vertexShader: lineVert, fragmentShader: lineFrag, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide,
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      uniforms: { uRes: { value: new THREE.Vector2() }, uLt: { value: 0 }, uO: { value: 0 }, uT: { value: 0 }, uNight: { value: 1 } },
    }));
    m.frustumCulled = false;
    m.renderOrder = 0.5;
    m.visible = false;
    this.world.add(m);
    return m;
  }

  /** Scroll position, in beats. */
  setProgress(p: number) {
    this.p = clamp(p, 0, this.beats.length - 1);
  }

  /** The visitor changed a choice inside a beat. */
  setValue(i: number, v: number) {
    if ((this.values.get(i) ?? 0) === v) return;
    this.values.set(i, v);
    const old = this.cache.get(i);
    this.cache.set(i, this.build(i, v));
    if (old) {
      if (old.lines) {
        this.fading.push({ mesh: old.lines, o: old.lines.visible ? 1 : 0 });
        old.lines = null;
      }
      if (i === this.dom) {
        this.prev = old;
        this.swap = 0;
      }
    }
    this.bound = '';
  }

  /** Replay the timeline of the current scene. */
  replay() {
    this.lt = 0;
  }

  start() {
    if (this.raf) return;
    this.last = performance.now();
    const loop = (t: number) => {
      this.raf = requestAnimationFrame(loop);
      const dt = (t - this.last) / 1000;
      this.last = t;
      this.adapt(dt);
      this.tick(Math.min(dt, 0.05));
    };
    this.raf = requestAnimationFrame(loop);
  }

  stop() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  /** Trade sharpness for smoothness when a device cannot keep up. */
  private adapt(dt: number) {
    if (dt > 0.2) return;
    this.slow = this.slow * 0.97 + (dt > 0.0225 ? 1 : 0) * 0.03;
    if (this.slow > 0.6 && this.dpr > 1) {
      this.dpr = Math.max(1, this.dpr - 0.25);
      this.slow = 0;
      this.resize();
    }
  }

  private mixPal(a: Palette, b: Palette, e: number) {
    const u = this.sky.uniforms;
    const m = (x: string, y: string, out: THREE.Vector3) => {
      const p = rgb(x), q = rgb(y);
      out.set((p[0] + (q[0] - p[0]) * e) / 255, (p[1] + (q[1] - p[1]) * e) / 255, (p[2] + (q[2] - p[2]) * e) / 255);
    };
    m(a.top, b.top, u.uTop.value); m(a.bottom, b.bottom, u.uBot.value); m(a.glow, b.glow, u.uGlow.value);
    u.uAt.value.set(...a.glowAt).lerp(this.tmp.set(...b.glowAt), e);
    return a.night + (b.night - a.night) * e;
  }

  private tick(dt: number) {
    this.time += dt;
    const N = this.beats.length;
    const i = Math.min(Math.floor(this.p), Math.max(0, N - 2));
    const j = Math.min(i + 1, N - 1);
    const raw = N > 1 ? this.p - i : 0;
    const e = clamp((raw - 0.12) / 0.76);
    const A = this.get(i), B = this.get(j);
    const dom = Math.round(this.p);
    const D = this.get(dom);

    // Bind particle buffers only when the pair of scenes changes.
    const swapping = this.swap < 1 && this.prev && dom === i;
    const swappingB = this.swap < 1 && this.prev && dom === j && j !== i;
    const key = `${i}:${A.v}:${B.v}:${swapping ? 's' : swappingB ? 't' : ''}`;
    if (key !== this.bound) {
      this.bound = key;
      const from = swapping ? this.prev! : swappingB ? this.prev! : A;
      const base = swappingB ? B : A;
      const g = this.geo;
      g.setAttribute('a0', from.pos); g.setAttribute('c0', from.col);
      g.setAttribute('a1', base.pos); g.setAttribute('c1', base.col);
      g.setAttribute('b1', B.pos); g.setAttribute('d1', B.col);
      const f = g.attributes.f as THREE.BufferAttribute;
      const arr = f.array as Float32Array;
      for (let k = 0; k < this.n; k++) {
        arr[k * 3] = from.fx[k]; arr[k * 3 + 1] = base.fx[k]; arr[k * 3 + 2] = B.fx[k];
      }
      f.needsUpdate = true;
    }
    if (this.swap < 1) {
      this.swap = Math.min(1, this.swap + dt / 1.1);
      if (this.swap >= 1) { this.prev = null; this.bound = ''; }
    }
    const PA = this.beats[i].palette, PB = this.beats[j].palette;
    const night = this.mixPal(PA, PB, smooth(e));

    const u = this.mat.uniforms;
    u.uE.value = swappingB ? 0 : e;
    u.uS.value = this.swap;
    u.uT.value = this.time;
    u.uNight.value = night;
    u.uArc.value = this.calm ? 0.05 : B.scene.arc ?? (PA === PB ? 0.7 : 2.4);
    this.sky.uniforms.uT.value = this.time;
    u.uDim.value += ((this.beats[dom].id === 'hero' ? 0 : 0.72) - u.uDim.value) * Math.min(1, dt * 3);

    // Local clock of the scene that is on stage.
    if (dom !== this.dom || D.v !== this.domValue) {
      const old = this.cache.get(this.dom);
      if (old?.lines?.visible && old !== D) this.fading.push({ mesh: old.lines, o: 1 });
      const swapped = dom === this.dom;
      this.dom = dom;
      this.domValue = D.v;
      this.lt = swapped ? 0 : -(this.beats[dom].hold ?? 0);
      this.stage(D.scene.labels ?? []);
      const near = [dom + 1, dom + 2, dom - 1].filter((k) => k >= 0 && k < N && !this.cache.has(k));
      if (near.length) setTimeout(() => near.forEach((k) => this.get(k)), 60);
    }
    const settled = Math.abs(this.p - dom);
    if (settled < 0.3) this.lt += dt;

    // Lines.
    const res = this.gl.getDrawingBufferSize(new THREE.Vector2()).divideScalar(this.dpr);
    const setLine = (m: THREE.Mesh, o: number, lt?: number) => {
      const lu = (m.material as THREE.ShaderMaterial).uniforms;
      m.visible = o > 0.01;
      lu.uO.value = o; lu.uT.value = this.time; lu.uNight.value = night; lu.uRes.value.copy(res);
      if (lt !== undefined) lu.uLt.value = lt;
    };
    if (D.lines) {
      this.fading = this.fading.filter((x) => x.mesh !== D.lines);
      setLine(D.lines, clamp(1 - (settled - 0.12) * 4), this.lt - 0.15);
    }
    this.fading = this.fading.filter((x) => {
      x.o -= dt * 3.2;
      setLine(x.mesh, Math.max(0, x.o));
      if (x.o > 0) return true;
      if (![...this.cache.values()].some((b) => b.lines === x.mesh)) {
        this.world.remove(x.mesh);
        x.mesh.geometry.dispose();
        (x.mesh.material as THREE.Material).dispose();
      }
      return false;
    });

    // Lighthouse beam.
    const ba = A.scene.beam, bb = B.scene.beam;
    const bm = ba && bb ? (e < 0.5 ? ba : bb) : ba ?? bb;
    const on = (ba?.on ?? 0) * (1 - e) + (bb?.on ?? 0) * e;
    if (bm && on > 0.01) {
      const ang = bm.angle + Math.sin(this.time * 0.35) * bm.sweep;
      u.uBeam.value.set(bm.at[0], bm.at[1], bm.at[2], on);
      u.uDir.value.set(Math.cos(ang), Math.sin(ang));
      this.beam.position.set(...bm.at);
      this.beam.rotation.set(0, -ang, Math.atan(bm.slope ?? -0.12) + 0.12, 'YXZ');
    } else u.uBeam.value.w = 0;
    this.beam.visible = on > 0.01;
    this.beam.material.uniforms.uO.value = on * 0.62 * night;

    // Camera.
    const ca = A.scene.cam ?? {}, cb = B.scene.cam ?? {};
    const lerp = (x: number | undefined, y: number | undefined, d: number) => (x ?? d) + ((y ?? d) - (x ?? d)) * smooth(e);
    const k = 1 - Math.exp(-dt * 4);
    this.pointer.sx += (this.pointer.x - this.pointer.sx) * k;
    this.pointer.sy += (this.pointer.y - this.pointer.sy) * k;
    this.spin.yaw += this.spin.v;
    this.spin.v *= 0.92;
    this.spin.yaw *= settled < 0.2 ? 0.999 : 0.95;
    const sway = lerp(ca.sway, cb.sway, 0.05) * (this.calm ? 0.1 : 1);
    const yaw = lerp(ca.yaw, cb.yaw, 0) + Math.sin(this.time * 0.22) * sway + this.pointer.sx * 0.07 + this.spin.yaw;
    const pitch = lerp(ca.pitch, cb.pitch, 0) + Math.cos(this.time * 0.17) * sway * 0.35 + this.pointer.sy * 0.035;
    const dist = DIST * lerp(ca.dist, cb.dist, 1) * (1 + (this.calm ? 0 : 0.1 * Math.sin(e * Math.PI) * (PA === PB ? 0.4 : 1.6)));
    const cy = lerp(ca.y, cb.y, 0);
    this.cam.position.set(Math.sin(yaw) * Math.cos(pitch) * dist, cy + Math.sin(pitch) * dist, Math.cos(yaw) * Math.cos(pitch) * dist);
    this.cam.lookAt(0, cy, 0);
    this.cam.updateMatrixWorld();

    this.moveSpark(D, dt, settled, night, this.beats[dom].palette);
    this.moveLabels(dt, settled, dist);
    this.gl.render(this.scene, this.cam);
  }

  private moveSpark(D: Built, dt: number, settled: number, night: number, pal: Palette) {
    const to = D.scene.spark?.(Math.max(0, this.lt - 0.2)) ?? null;
    this.sparkOn += ((to ? 1 : 0) - this.sparkOn) * (1 - Math.exp(-dt * 5));
    if (to) {
      this.tmp.set(...to);
      if (this.sparkOn < 0.03) { this.spark.copy(this.tmp); this.trail.forEach((v) => v.copy(this.tmp)); }
      this.spark.lerp(this.tmp, 1 - Math.exp(-dt * (settled < 0.3 ? 7 : 3)));
    }
    let lead = this.spark;
    for (const v of this.trail) {
      v.lerp(lead, 1 - Math.exp(-dt * 34));
      lead = v;
    }
    const g = this.sparkGeo.attributes;
    const c = rgb(pal.ember);
    const T = this.trail.length;
    const beat = 1 + 0.12 * Math.sin(this.time * 3.2);
    const put = (n: number, v: THREE.Vector3, s: number, hot: number, al: number) => {
      for (const a of ['a0', 'a1', 'b1']) (g[a] as THREE.BufferAttribute).setXYZW(n, v.x, v.y, v.z + 0.05, s);
      for (const a of ['c0', 'c1', 'd1']) (g[a] as THREE.BufferAttribute).setXYZW(n, c[0] / 255 + (1 - c[0] / 255) * hot, c[1] / 255 + (1 - c[1] / 255) * hot, c[2] / 255 + (1 - c[2] / 255) * hot, al * this.sparkOn);
    };
    for (let n = 0; n < T - 2; n++) {
      const q = 1 - n / T;
      put(n, this.trail[n], 6.5 * q * q + 0.6, 0, 0.45 * q);
    }
    put(T - 2, this.spark, 30 * beat, 0, night > 0.5 ? 0.42 : 0.16);
    put(T - 1, this.spark, 9.5 * beat, night > 0.5 ? 0.65 : 0.1, 1);
    for (const a of ['a0', 'a1', 'b1', 'c0', 'c1', 'd1']) (g[a] as THREE.BufferAttribute).needsUpdate = true;
    const su = this.sparkMat.uniforms;
    su.uNight.value = night; su.uDim.value = 0; su.uE.value = 0; su.uS.value = 1; su.uArc.value = 0; su.uCalm.value = 0;
  }

  private stage(next: Label[]) {
    this.labels.forEach((l) => (l.alive = false));
    for (const l of next) {
      let live = this.labels.get(l.id);
      if (!live) {
        const el = document.createElement('div');
        this.root.appendChild(el);
        live = { el, at: new THREE.Vector3(...l.at), to: new THREE.Vector3(), o: 0, born: 0, delay: 0, alive: true };
        this.labels.set(l.id, live);
      }
      live.el.className = `lb lb-${l.kind}`;
      if (live.el.textContent !== l.text) live.el.textContent = l.text;
      live.to.set(...l.at);
      live.alive = true;
      live.born = 0;
      live.delay = live.o > 0.5 ? 0 : l.delay ?? 0.1;
    }
  }

  private moveLabels(dt: number, settled: number, dist: number) {
    const k = 1 - Math.exp(-dt * 5.5), wide = this.w - this.left;
    this.labels.forEach((l, id) => {
      const show = l.alive && this.lt >= l.delay && settled < 0.42;
      l.o += ((show ? 1 : 0) - l.o) * (1 - Math.exp(-dt * (show ? 6 : 10)));
      if (!l.alive && l.o < 0.02) {
        l.el.remove();
        this.labels.delete(id);
        return;
      }
      l.at.lerp(l.to, k);
      this.tmp.copy(l.at).project(this.cam);
      const depth = this.cam.position.distanceTo(l.at);
      const s = clamp(dist / depth, 0.8, 1.2) * (0.9 + 0.1 * l.o);
      const half = Math.min(l.el.offsetWidth * s, wide - 16) / 2 + 8;
      const x = clamp((this.tmp.x * 0.5 + 0.5) * this.w, this.left + half, this.w - half);
      const tallHalf = (l.el.offsetHeight * s) / 2;
      const y = clamp((0.5 - this.tmp.y * 0.5) * this.h, 68 + tallHalf, this.h - this.foot - tallHalf);
      l.el.style.opacity = l.o.toFixed(3);
      l.el.style.transform = `translate(${x.toFixed(1)}px,${(y + (1 - l.o) * 8).toFixed(1)}px) translate(-50%,-50%) scale(${s.toFixed(3)})`;
      l.el.style.zIndex = String(Math.round(100 - depth));
    });
  }

  destroy() {
    this.stop();
    removeEventListener('resize', this.resize);
    removeEventListener('pointermove', this.onPointer);
    this.cache.forEach((b) => this.drop(b));
    this.root.replaceChildren();
    this.gl.dispose();
  }
}
