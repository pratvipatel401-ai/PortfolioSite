import React, { useEffect, useRef } from 'react';
import './GlowCursor.css';

const VERTEX = `#version 300 es
in vec2 aPosition;
uniform vec2 uTexel;
out vec2 vUv;
out vec2 vL;
out vec2 vR;
out vec2 vT;
out vec2 vB;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  vL = vUv - vec2(uTexel.x, 0.0);
  vR = vUv + vec2(uTexel.x, 0.0);
  vT = vUv + vec2(0.0, uTexel.y);
  vB = vUv - vec2(0.0, uTexel.y);
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

const HEADER = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv;
in vec2 vL;
in vec2 vR;
in vec2 vT;
in vec2 vB;
out vec4 outColor;
`;

const SPLAT = `${HEADER}
uniform sampler2D uTarget;
uniform float uAspect;
uniform vec2 uA;
uniform vec2 uB;
uniform float uRadius;
uniform float uWide;
uniform vec3 uValue;
uniform float uMode;
uniform float uStrength;
float erf(float x) {
  float x2 = x * x;
  float a = 0.147;
  return sign(x) * sqrt(1.0 - exp(-x2 * (1.2732395 + a * x2) / (1.0 + a * x2)));
}
float sweep(float along, float length, float across, float radius) {
  return exp(-across * across / (radius * radius)) * 0.5 * (erf(along / radius) - erf((along - length) / radius));
}
void main() {
  vec2 p = vec2(vUv.x * uAspect, vUv.y);
  vec2 a = vec2(uA.x * uAspect, uA.y);
  vec2 ab = vec2(uB.x * uAspect, uB.y) - a;
  float len = length(ab);
  vec2 dir = len > 1e-6 ? ab / len : vec2(1.0, 0.0);
  vec2 ap = p - a;
  vec3 base = texture(uTarget, vUv).xyz;
  if (uMode > 1.5) {
    float along = dot(ap, dir);
    float across = dot(ap, vec2(-dir.y, dir.x));
    if (uMode > 2.5) {
      outColor = vec4(mix(base, uValue, sweep(along, len, across, uRadius) * uStrength), 1.0);
      return;
    }
    vec3 add = vec3(uValue.xy * sweep(along, len, across, uRadius), uValue.z * sweep(along, len, across, uWide));
    outColor = vec4(base + add, 1.0);
    return;
  }
  float h = clamp(dot(ap, ab) / max(dot(ab, ab), 1e-9), 0.0, 1.0);
  vec2 d = ap - ab * h;
  float r2 = dot(d, d);
  float falloff = exp(-r2 / (uRadius * uRadius));
  float wide = exp(-r2 / (uWide * uWide));
  vec3 result = uMode > 0.5 ? mix(base, uValue, falloff * uStrength) : base + vec3(uValue.xy * falloff, uValue.z * wide);
  outColor = vec4(result, 1.0);
}`;

const ADVECT = `${HEADER}
uniform sampler2D uVelocity;
uniform sampler2D uSource;
uniform vec2 uVelocityTexel;
uniform float uDt;
uniform vec4 uDecay;
void main() {
  vec2 coord = vUv - uDt * texture(uVelocity, vUv).xy * uVelocityTexel;
  outColor = texture(uSource, coord) * uDecay;
}`;

const MACCORMACK = `${HEADER}
uniform sampler2D uVelocity;
uniform sampler2D uSource;
uniform sampler2D uForward;
uniform sampler2D uBack;
uniform vec2 uVelocityTexel;
uniform vec2 uSourceTexel;
uniform float uDt;
uniform vec4 uDecay;
void main() {
  vec2 coord = vUv - uDt * texture(uVelocity, vUv).xy * uVelocityTexel;
  vec4 forward = texture(uForward, vUv);
  vec4 corrected = forward + 0.5 * (texture(uSource, vUv) - texture(uBack, vUv));
  vec2 base = (floor(coord / uSourceTexel - 0.5) + 0.5) * uSourceTexel;
  vec4 a = texture(uSource, base);
  vec4 b = texture(uSource, base + vec2(uSourceTexel.x, 0.0));
  vec4 c = texture(uSource, base + vec2(0.0, uSourceTexel.y));
  vec4 d = texture(uSource, base + uSourceTexel);
  vec4 low = min(min(a, b), min(c, d));
  vec4 high = max(max(a, b), max(c, d));
  outColor = clamp(corrected, low, high) * uDecay;
}`;

const DIVERGENCE = `${HEADER}
uniform sampler2D uVelocity;
void main() {
  float left = texture(uVelocity, vL).x;
  float right = texture(uVelocity, vR).x;
  float top = texture(uVelocity, vT).y;
  float bottom = texture(uVelocity, vB).y;
  vec2 center = texture(uVelocity, vUv).xy;
  if (vL.x < 0.0) left = -center.x;
  if (vR.x > 1.0) right = -center.x;
  if (vT.y > 1.0) top = -center.y;
  if (vB.y < 0.0) bottom = -center.y;
  outColor = vec4(0.5 * (right - left + top - bottom), 0.0, 0.0, 1.0);
}`;

const SCALE = `${HEADER}
uniform sampler2D uSource;
uniform float uValue;
void main() {
  outColor = texture(uSource, vUv) * uValue;
}`;

const PRESSURE = `${HEADER}
uniform sampler2D uPressure;
uniform sampler2D uDivergence;
void main() {
  float left = texture(uPressure, vL).x;
  float right = texture(uPressure, vR).x;
  float top = texture(uPressure, vT).x;
  float bottom = texture(uPressure, vB).x;
  float divergence = texture(uDivergence, vUv).x;
  outColor = vec4((left + right + bottom + top - divergence) * 0.25, 0.0, 0.0, 1.0);
}`;

const GRADIENT = `${HEADER}
uniform sampler2D uPressure;
uniform sampler2D uVelocity;
void main() {
  float left = texture(uPressure, vL).x;
  float right = texture(uPressure, vR).x;
  float top = texture(uPressure, vT).x;
  float bottom = texture(uPressure, vB).x;
  vec2 velocity = texture(uVelocity, vUv).xy - vec2(right - left, top - bottom);
  outColor = vec4(velocity, 0.0, 1.0);
}`;

const SHADE = `
uniform vec3 uColor;
uniform vec3 uSecondary;
uniform float uIntensity;
uniform float uHotspot;
vec3 shade(vec3 dye) {
  float energy = max(dye.x, 0.0);
  float heat = clamp(dye.y, 0.0, energy);
  float gas = max(dye.z, 0.0);
  float fresh = heat / max(energy, 0.0001);
  vec3 tint = mix(uSecondary, uColor, fresh);
  return (tint * energy + uSecondary * gas + vec3(heat * heat * 0.3 * uHotspot)) * uIntensity;
}
`;

const PREFILTER = `${HEADER}${SHADE}
uniform sampler2D uDye;
uniform vec2 uDyeTexel;
void main() {
  vec2 o = uDyeTexel * 0.5;
  vec3 light = shade(texture(uDye, vUv + vec2(-o.x, -o.y)).xyz);
  light += shade(texture(uDye, vUv + vec2(o.x, -o.y)).xyz);
  light += shade(texture(uDye, vUv + vec2(-o.x, o.y)).xyz);
  light += shade(texture(uDye, vUv + vec2(o.x, o.y)).xyz);
  outColor = vec4(light * 0.25, 1.0);
}`;

const DOWN = `${HEADER}
uniform sampler2D uSource;
uniform vec2 uSourceTexel;
void main() {
  vec2 o = uSourceTexel;
  vec3 color = texture(uSource, vUv).rgb * 4.0;
  color += texture(uSource, vUv + vec2(-o.x, -o.y)).rgb;
  color += texture(uSource, vUv + vec2(o.x, -o.y)).rgb;
  color += texture(uSource, vUv + vec2(-o.x, o.y)).rgb;
  color += texture(uSource, vUv + vec2(o.x, o.y)).rgb;
  outColor = vec4(color / 8.0, 1.0);
}`;

const UP = `${HEADER}
uniform sampler2D uSource;
uniform vec2 uSourceTexel;
void main() {
  vec2 o = uSourceTexel;
  vec3 color = texture(uSource, vUv + vec2(-o.x * 2.0, 0.0)).rgb;
  color += texture(uSource, vUv + vec2(o.x * 2.0, 0.0)).rgb;
  color += texture(uSource, vUv + vec2(0.0, -o.y * 2.0)).rgb;
  color += texture(uSource, vUv + vec2(0.0, o.y * 2.0)).rgb;
  color += texture(uSource, vUv + vec2(-o.x, -o.y)).rgb * 2.0;
  color += texture(uSource, vUv + vec2(o.x, -o.y)).rgb * 2.0;
  color += texture(uSource, vUv + vec2(-o.x, o.y)).rgb * 2.0;
  color += texture(uSource, vUv + vec2(o.x, o.y)).rgb * 2.0;
  outColor = vec4(color / 12.0, 1.0);
}`;

const DISPLAY = `${HEADER}${SHADE}
uniform sampler2D uDye;
uniform sampler2D uBloom;
uniform float uGlow;
uniform float uGrain;
uniform float uTime;
uniform float uLight;
float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
void main() {
  vec3 dye = texture(uDye, vUv).xyz;
  vec3 light = shade(dye);
  vec3 bloom = texture(uBloom, vUv).rgb * uGlow;
  float edge = smoothstep(0.0, 0.02, min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y)));
  float grain = 1.0 + (hash(gl_FragCoord.xy + fract(uTime * 13.7) * 97.0) - 0.5) * uGrain * 2.0;
  if (uLight > 0.5) {
    float energy = max(dye.x, 0.0);
    float heat = clamp(dye.y, 0.0, energy);
    float gas = max(dye.z, 0.0);
    float fresh = heat / max(energy, 0.0001);
    vec3 tint = mix(uSecondary, uColor, fresh);
    float halo = dot(bloom, vec3(0.2126, 0.7152, 0.0722));
    float density = 1.0 - exp(-((energy * 1.1 + gas * 0.8) * uIntensity + halo * 0.25));
    float tone = dot(tint, vec3(0.2126, 0.7152, 0.0722));
    vec3 ink = tint * min(1.0, 0.5 / max(tone, 0.001)) * mix(0.95, 0.72, smoothstep(0.5, 3.0, energy));
    ink = mix(ink, vec3(1.0), clamp(heat * heat * 0.05 * uHotspot, 0.0, 0.45));
    density = clamp(density * grain, 0.0, 1.0) * edge;
    outColor = vec4(ink * density, density);
  } else {
    vec3 color = 1.0 - exp(-(light + bloom) * grain);
    color *= edge;
    outColor = vec4(color, max(color.r, max(color.g, color.b)));
  }
}`;

const QUALITY = {
  low: { sim: 96, dye: 384 },
  medium: { sim: 128, dye: 576 },
  high: { sim: 160, dye: 768 },
} as const;

type QualityKey = keyof typeof QUALITY;

interface GlowCursorProps extends React.HTMLAttributes<HTMLDivElement> {
  color?: string;
  secondaryColor?: string;
  intensity?: number;
  trailWidth?: number;
  linger?: number;
  glow?: number;
  hotspot?: number;
  followSpeed?: number;
  grain?: number;
  clickBurst?: boolean;
  quality?: QualityKey;
  theme?: 'dark' | 'light';
  blendMode?: React.CSSProperties['mixBlendMode'];
  maxDevicePixelRatio?: number;
  enabled?: boolean;
  children?: React.ReactNode;
}

interface Pass {
  program: WebGLProgram;
  uniforms: Record<string, WebGLUniformLocation | null>;
}

interface Target {
  texture: WebGLTexture | null;
  fbo: WebGLFramebuffer | null;
  width: number;
  height: number;
  texel: [number, number];
}

interface Pair {
  readonly read: Target;
  readonly write: Target;
  swap: () => void;
  targets: () => Target[];
}

interface Targets {
  velocity: Pair;
  dye: Pair;
  forward: Target;
  back: Target;
  pressure: Pair;
  divergence: Target;
  bloom: Target[];
}

interface Settings {
  color: string;
  secondaryColor: string;
  intensity: number;
  trailWidth: number;
  linger: number;
  glow: number;
  hotspot: number;
  followSpeed: number;
  grain: number;
  clickBurst: boolean;
  quality: QualityKey;
  theme: 'dark' | 'light';
  maxDevicePixelRatio: number;
  enabled: boolean;
}

const PRESSURE_STEPS = 20;
const FLOW = 0.75;
const BLOOM_LEVELS = 5;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const parseHexRgb = (hex: string, fallback: [number, number, number]): [number, number, number] => {
  const clean = hex.trim().replace(/^#/, '');
  if (/^[0-9a-f]{3}$/i.test(clean)) {
    return [
      parseInt(clean[0] + clean[0], 16),
      parseInt(clean[1] + clean[1], 16),
      parseInt(clean[2] + clean[2], 16),
    ];
  }
  if (/^[0-9a-f]{6}$/i.test(clean)) {
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16),
    ];
  }
  return fallback;
};

const compile = (gl: WebGL2RenderingContext, type: number, source: string) => {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  gl.deleteShader(shader);
  return null;
};

const toHsv = ([r, g, b]: [number, number, number]): [number, number, number] => {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  let hue = 0;
  if (delta > 0) {
    if (max === r) hue = ((g - b) / delta) % 6;
    else if (max === g) hue = (b - r) / delta + 2;
    else hue = (r - g) / delta + 4;
  }
  return [(hue * 60 + 360) % 360, max > 0 ? delta / max : 0, max];
};

const fromHsv = (hue: number, saturation: number, value: number): [number, number, number] => {
  const h = (((hue % 360) + 360) % 360) / 60;
  const c = value * saturation;
  const x = c * (1 - Math.abs((h % 2) - 1));
  const m = value - c;
  const [r, g, b] =
    h < 1
      ? [c, x, 0]
      : h < 2
        ? [x, c, 0]
        : h < 3
          ? [0, c, x]
          : h < 4
            ? [0, x, c]
            : h < 5
              ? [x, 0, c]
              : [c, 0, x];
  return [r + m, g + m, b + m];
};

function setupCanvas2DFallback(
  container: HTMLDivElement,
  canvas: HTMLCanvasElement,
  settingsRef: React.MutableRefObject<Settings>
): () => void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  interface TrailNode {
    x: number;
    y: number;
    age: number;
    life: number;
    width: number;
  }
  interface BurstParticle {
    x: number;
    y: number;
    vx: number;
    vy: number;
    age: number;
    life: number;
    size: number;
  }

  let width = 1;
  let height = 1;
  let ratio = 1;
  let raf = 0;
  let last = 0;
  let alive = true;
  let ready = false;
  const pointer = { x: 0, y: 0 };
  const emitter = { x: 0, y: 0, vx: 0, vy: 0, px: 0, py: 0 };
  const trail: TrailNode[] = [];
  const particles: BurstParticle[] = [];

  const applyResize = () => {
    const s = settingsRef.current;
    width = Math.max(1, container.clientWidth);
    height = Math.max(1, container.clientHeight);
    ratio = Math.min(window.devicePixelRatio || 1, Math.max(0.5, s.maxDevicePixelRatio || 2));
    canvas.width = Math.max(1, Math.round(width * ratio));
    canvas.height = Math.max(1, Math.round(height * ratio));
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  };

  const wake = () => {
    if (!raf && alive && !document.hidden) raf = requestAnimationFrame(frame);
  };

  const spawnBurst = (x: number, y: number) => {
    const count = 14;
    const base = Math.random() * Math.PI * 2;
    for (let i = 0; i < count; i++) {
      const angle = base + (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
      const speed = 75 + Math.random() * 145;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        age: 0,
        life: 0.45 + Math.random() * 0.45,
        size: 16 + Math.random() * 20,
      });
    }
    particles.push({ x, y, vx: 0, vy: 0, age: 0, life: 0.42, size: 60 });
  };

  const frame = (now: number) => {
    raf = 0;
    if (!alive || document.hidden) return;
    const s = settingsRef.current;
    const dt = last ? Math.min(1 / 30, (now - last) / 1000) : 1 / 60;
    last = now;

    if (ready && s.enabled) {
      emitter.px = emitter.x;
      emitter.py = emitter.y;
      const omega = 10 + s.followSpeed * 50;
      const steps = Math.max(1, Math.ceil(dt / 0.004));
      const h = dt / steps;
      for (let k = 0; k < steps; k++) {
        emitter.vx += (omega * omega * (pointer.x - emitter.x) - 2 * omega * emitter.vx) * h;
        emitter.vy += (omega * omega * (pointer.y - emitter.y) - 2 * omega * emitter.vy) * h;
        emitter.x += emitter.vx * h;
        emitter.y += emitter.vy * h;
      }
      const dist = Math.hypot(emitter.x - emitter.px, emitter.y - emitter.py);
      if (dist > 0.6) {
        const segs = Math.min(6, Math.max(1, Math.ceil(dist / 6)));
        for (let i = 1; i <= segs; i++) {
          const t = i / segs;
          trail.push({
            x: emitter.px + (emitter.x - emitter.px) * t,
            y: emitter.py + (emitter.y - emitter.py) * t,
            age: 0,
            life: Math.max(0.25, s.linger * 0.9),
            width: Math.max(2, s.trailWidth),
          });
        }
      }
    }

    const isLight = s.theme === 'light';
    const c1 = parseHexRgb(s.color, isLight ? [37, 99, 235] : [168, 85, 247]);
    const c2 = s.secondaryColor
      ? parseHexRgb(s.secondaryColor, isLight ? [30, 58, 138] : [109, 40, 217])
      : isLight
        ? [30, 58, 138]
        : [109, 40, 217];

    ctx.clearRect(0, 0, width, height);
    ctx.globalCompositeOperation = isLight ? 'source-over' : 'lighter';

    for (let i = trail.length - 1; i >= 0; i--) {
      trail[i].age += dt;
      if (trail[i].age >= trail[i].life) {
        trail.splice(i, 1);
      }
    }

    for (let i = 1; i < trail.length; i++) {
      const a = trail[i - 1];
      const b = trail[i];
      if (Math.hypot(b.x - a.x, b.y - a.y) > 90) continue;
      const t = 1 - b.age / b.life;
      if (t <= 0) continue;
      const r = Math.round(c2[0] + (c1[0] - c2[0]) * t);
      const g = Math.round(c2[1] + (c1[1] - c2[1]) * t);
      const bl = Math.round(c2[2] + (c1[2] - c2[2]) * t);
      const alpha = Math.pow(t, 1.5) * Math.min(1, s.intensity * (isLight ? 0.22 : 0.52));

      // Soft outer bloom / ink wash
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.strokeStyle = `rgba(${r},${g},${bl},${alpha * (isLight ? 0.2 : 0.28) * s.glow})`;
      ctx.lineWidth = (b.width * 7 + 16) * (0.4 + 0.6 * t);
      ctx.lineCap = 'round';
      ctx.stroke();

      // Core purple ribbon
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.strokeStyle = `rgba(${r},${g},${bl},${alpha * (isLight ? 0.65 : 0.8)})`;
      ctx.lineWidth = (b.width * 2.1 + 3) * (0.35 + 0.65 * t);
      ctx.lineCap = 'round';
      ctx.stroke();

      // Hotspot near cursor
      if (t > 0.55 && s.hotspot > 0) {
        const hot = ((t - 0.55) / 0.45) * (isLight ? 0.35 : 0.65) * s.hotspot;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = isLight ? `rgba(37,99,235,${hot})` : `rgba(245,232,255,${hot})`;
        ctx.lineWidth = Math.max(1.2, b.width * t);
        ctx.lineCap = 'round';
        ctx.stroke();
      }
    }

    // Soft ambient cursor orb
    if (ready && s.enabled) {
      const orb = ctx.createRadialGradient(emitter.x, emitter.y, 0, emitter.x, emitter.y, 58 * Math.max(0.7, s.glow));
      orb.addColorStop(0, `rgba(${c1[0]},${c1[1]},${c1[2]},${isLight ? 0.16 : 0.36})`);
      orb.addColorStop(0.45, `rgba(${c2[0]},${c2[1]},${c2[2]},${isLight ? 0.06 : 0.14})`);
      orb.addColorStop(1, `rgba(${c2[0]},${c2[1]},${c2[2]},0)`);
      ctx.fillStyle = orb;
      ctx.beginPath();
      ctx.arc(emitter.x, emitter.y, 58 * Math.max(0.7, s.glow), 0, Math.PI * 2);
      ctx.fill();
    }

    // Click burst particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.age += dt;
      if (p.age >= p.life) {
        particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= Math.exp(-3.2 * dt);
      p.vy *= Math.exp(-3.2 * dt);
      const t = 1 - p.age / p.life;
      const rad = p.size * (0.45 + 0.55 * (1 - t));
      const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rad);
      grad.addColorStop(0, isLight ? `rgba(30,58,138,${t * 0.45})` : `rgba(245,232,255,${t * 0.72})`);
      grad.addColorStop(0.35, `rgba(${c1[0]},${c1[1]},${c1[2]},${t * (isLight ? 0.25 : 0.5)})`);
      grad.addColorStop(1, `rgba(${c2[0]},${c2[1]},${c2[2]},0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalCompositeOperation = 'source-over';

    if (trail.length > 0 || particles.length > 0 || Math.hypot(emitter.vx, emitter.vy) > 0.5 || ready) {
      raf = requestAnimationFrame(frame);
    } else {
      last = 0;
    }
  };

  const onPointerMove = (e: PointerEvent) => {
    const rect = container.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (x < 0 || y < 0 || x > rect.width || y > rect.height) {
      ready = false;
      wake();
      return;
    }
    if (!ready) {
      emitter.x = x;
      emitter.y = y;
      emitter.px = x;
      emitter.py = y;
      emitter.vx = 0;
      emitter.vy = 0;
      ready = true;
    }
    pointer.x = x;
    pointer.y = y;
    wake();
  };

  const onPointerDown = (e: PointerEvent) => {
    const s = settingsRef.current;
    if (!s.clickBurst || !s.enabled) return;
    const rect = container.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;
    spawnBurst(x, y);
    wake();
  };

  const onPointerLeave = () => {
    ready = false;
    wake();
  };

  const resizeObserver = new ResizeObserver(() => {
    applyResize();
    wake();
  });
  resizeObserver.observe(container);
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerdown', onPointerDown, { passive: true });
  document.documentElement.addEventListener('pointerleave', onPointerLeave);
  applyResize();

  return () => {
    alive = false;
    cancelAnimationFrame(raf);
    resizeObserver.disconnect();
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerdown', onPointerDown);
    document.documentElement.removeEventListener('pointerleave', onPointerLeave);
  };
}

export const GlowCursor: React.FC<GlowCursorProps> = ({
  color = '#a855f7',
  secondaryColor,
  intensity = 1.3,
  trailWidth = 3,
  linger = 1.4,
  glow = 1.2,
  hotspot = 0.8,
  followSpeed = 0.6,
  grain = 0,
  clickBurst = true,
  quality = 'high',
  theme = 'dark',
  blendMode,
  maxDevicePixelRatio = 2,
  enabled = true,
  children,
  className = '',
  style,
  ...rest
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const settingsRef = useRef<Settings>({
    color: String(color),
    secondaryColor: secondaryColor ? String(secondaryColor) : '',
    intensity: Math.max(0, intensity),
    trailWidth: clamp(trailWidth, 0.5, 40),
    linger: clamp(linger, 0.1, 10),
    glow: Math.max(0, glow),
    hotspot: Math.max(0, hotspot),
    followSpeed: clamp(followSpeed, 0, 1),
    grain: Math.max(0, grain),
    clickBurst,
    quality: QUALITY[quality] ? quality : 'high',
    theme,
    maxDevicePixelRatio,
    enabled,
  });

  settingsRef.current = {
    color: String(color),
    secondaryColor: secondaryColor ? String(secondaryColor) : '',
    intensity: Math.max(0, intensity),
    trailWidth: clamp(trailWidth, 0.5, 40),
    linger: clamp(linger, 0.1, 10),
    glow: Math.max(0, glow),
    hotspot: Math.max(0, hotspot),
    followSpeed: clamp(followSpeed, 0, 1),
    grain: Math.max(0, grain),
    clickBurst,
    quality: QUALITY[quality] ? quality : 'high',
    theme,
    maxDevicePixelRatio,
    enabled,
  };

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return undefined;

    // Try WebGL2 fluid simulation first; fall back cleanly to universal Canvas 2D glow
    let gl: WebGL2RenderingContext | null = null;
    try {
      gl = canvas.getContext('webgl2', {
        alpha: true,
        premultipliedAlpha: true,
        antialias: false,
        depth: false,
        stencil: false,
      });
    } catch {
      gl = null;
    }

    const hasFloat =
      gl &&
      (gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));

    if (!gl || !hasFloat) {
      return setupCanvas2DFallback(container, canvas, settingsRef);
    }

    // Verify half-float FBO is actually renderable on this browser/GPU
    const probeTex = gl.createTexture();
    const probeFbo = gl.createFramebuffer();
    let fboOk = false;
    if (probeTex && probeFbo) {
      gl.bindTexture(gl.TEXTURE_2D, probeTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, 2, 2, 0, gl.RGBA, gl.HALF_FLOAT, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, probeFbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, probeTex, 0);
      fboOk = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.deleteTexture(probeTex);
      gl.deleteFramebuffer(probeFbo);
    }

    if (!fboOk) {
      return setupCanvas2DFallback(container, canvas, settingsRef);
    }

    const vertexShader = compile(gl, gl.VERTEX_SHADER, VERTEX);
    if (!vertexShader) {
      return setupCanvas2DFallback(container, canvas, settingsRef);
    }

    const build = (source: string): Pass | null => {
      if (!gl) return null;
      const fragment = compile(gl, gl.FRAGMENT_SHADER, source);
      const program = gl.createProgram();
      if (!fragment || !program) return null;
      gl.attachShader(program, vertexShader);
      gl.attachShader(program, fragment);
      gl.bindAttribLocation(program, 0, 'aPosition');
      gl.linkProgram(program);
      gl.deleteShader(fragment);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        gl.deleteProgram(program);
        return null;
      }
      const uniforms: Record<string, WebGLUniformLocation | null> = {};
      const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) as number;
      for (let i = 0; i < count; i++) {
        const info = gl.getActiveUniform(program, i);
        if (info) uniforms[info.name] = gl.getUniformLocation(program, info.name);
      }
      return { program, uniforms };
    };

    const rawPasses = {
      splat: build(SPLAT),
      advect: build(ADVECT),
      maccormack: build(MACCORMACK),
      divergence: build(DIVERGENCE),
      scale: build(SCALE),
      pressure: build(PRESSURE),
      gradient: build(GRADIENT),
      prefilter: build(PREFILTER),
      down: build(DOWN),
      up: build(UP),
      display: build(DISPLAY),
    };
    if (Object.values(rawPasses).some((pass) => !pass)) {
      return setupCanvas2DFallback(container, canvas, settingsRef);
    }
    const passes = rawPasses as Record<keyof typeof rawPasses, Pass>;
    const webgl = gl;

    const vao = webgl.createVertexArray();
    const buffer = webgl.createBuffer();
    webgl.bindVertexArray(vao);
    webgl.bindBuffer(webgl.ARRAY_BUFFER, buffer);
    webgl.bufferData(webgl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), webgl.STATIC_DRAW);
    webgl.enableVertexAttribArray(0);
    webgl.vertexAttribPointer(0, 2, webgl.FLOAT, false, 0, 0);

    const probe = document.createElement('canvas');
    probe.width = 1;
    probe.height = 1;
    const probeContext = probe.getContext('2d', { willReadFrequently: true });

    const state: {
      width: number;
      height: number;
      ratio: number;
      colorKey: string;
      color: [number, number, number];
      secondary: [number, number, number];
      pointer: { x: number; y: number; inside: boolean };
      emitter: { x: number; y: number; vx: number; vy: number; px: number; py: number };
      ready: boolean;
      bursts: [number, number][];
      active: number;
      time: number;
      allocated: string;
      targets: Targets | null;
    } = {
      width: 1,
      height: 1,
      ratio: 1,
      colorKey: '',
      color: [0.66, 0.33, 0.97],
      secondary: [0.43, 0.16, 0.85],
      pointer: { x: 0, y: 0, inside: false },
      emitter: { x: 0, y: 0, vx: 0, vy: 0, px: 0, py: 0 },
      ready: false,
      bursts: [],
      active: -Infinity,
      time: 0,
      allocated: '',
      targets: null,
    };

    let raf = 0;
    let last = 0;
    let alive = true;
    let visible = true;

    const toRgb = (value: string, fallback: [number, number, number]): [number, number, number] => {
      if (!probeContext || !value) return fallback;
      const css = /^[0-9a-f]{3,8}$/i.test(value) ? `#${value}` : value;
      probeContext.clearRect(0, 0, 1, 1);
      probeContext.fillStyle = '#000000';
      probeContext.fillStyle = css;
      probeContext.fillRect(0, 0, 1, 1);
      const [r, g, b] = probeContext.getImageData(0, 0, 1, 1).data;
      return [r / 255, g / 255, b / 255];
    };

    const resolveColors = (s: Settings) => {
      const key = `${s.color}|${s.secondaryColor}`;
      if (key === state.colorKey) return;
      state.colorKey = key;
      state.color = toRgb(s.color, [0.66, 0.33, 0.97]);
      if (s.secondaryColor) {
        state.secondary = toRgb(s.secondaryColor, state.color);
      } else {
        const [hue, saturation, value] = toHsv(state.color);
        state.secondary = fromHsv(hue + 8, Math.min(1, saturation * 1.1 + 0.05), value);
      }
    };

    const createTarget = (
      width: number,
      height: number,
      internalFormat: number,
      format: number,
      filter: number
    ): Target => {
      const texture = webgl.createTexture();
      webgl.bindTexture(webgl.TEXTURE_2D, texture);
      webgl.texParameteri(webgl.TEXTURE_2D, webgl.TEXTURE_MIN_FILTER, filter);
      webgl.texParameteri(webgl.TEXTURE_2D, webgl.TEXTURE_MAG_FILTER, filter);
      webgl.texParameteri(webgl.TEXTURE_2D, webgl.TEXTURE_WRAP_S, webgl.CLAMP_TO_EDGE);
      webgl.texParameteri(webgl.TEXTURE_2D, webgl.TEXTURE_WRAP_T, webgl.CLAMP_TO_EDGE);
      webgl.texImage2D(webgl.TEXTURE_2D, 0, internalFormat, width, height, 0, format, webgl.HALF_FLOAT, null);
      const fbo = webgl.createFramebuffer();
      webgl.bindFramebuffer(webgl.FRAMEBUFFER, fbo);
      webgl.framebufferTexture2D(webgl.FRAMEBUFFER, webgl.COLOR_ATTACHMENT0, webgl.TEXTURE_2D, texture, 0);
      webgl.viewport(0, 0, width, height);
      webgl.clearColor(0, 0, 0, 0);
      webgl.clear(webgl.COLOR_BUFFER_BIT);
      return { texture, fbo, width, height, texel: [1 / width, 1 / height] };
    };

    const createPair = (
      width: number,
      height: number,
      internalFormat: number,
      format: number,
      filter: number
    ): Pair => {
      let read = createTarget(width, height, internalFormat, format, filter);
      let write = createTarget(width, height, internalFormat, format, filter);
      return {
        get read() {
          return read;
        },
        get write() {
          return write;
        },
        swap() {
          const next = read;
          read = write;
          write = next;
        },
        targets() {
          return [read, write];
        },
      };
    };

    const destroyTarget = (target: Target) => {
      webgl.deleteTexture(target.texture);
      webgl.deleteFramebuffer(target.fbo);
    };

    const release = () => {
      const t = state.targets;
      if (!t) return;
      [
        ...t.velocity.targets(),
        ...t.dye.targets(),
        ...t.pressure.targets(),
        t.divergence,
        t.forward,
        t.back,
        ...t.bloom,
      ].forEach(destroyTarget);
      state.targets = null;
    };

    const clearTargets = () => {
      const t = state.targets;
      if (!t) return;
      webgl.clearColor(0, 0, 0, 0);
      [...t.velocity.targets(), ...t.dye.targets(), ...t.pressure.targets()].forEach((target) => {
        webgl.bindFramebuffer(webgl.FRAMEBUFFER, target.fbo);
        webgl.clear(webgl.COLOR_BUFFER_BIT);
      });
    };

    const allocate = () => {
      const s = settingsRef.current;
      const key = `${s.quality}|${state.width}|${state.height}|${canvas.width}|${canvas.height}`;
      if (key === state.allocated && state.targets) return;
      release();
      state.allocated = key;
      const preset = QUALITY[s.quality];
      const aspect = state.width / state.height;
      const dims = (base: number): [number, number] =>
        aspect >= 1 ? [Math.round(base * aspect), base] : [base, Math.round(base / aspect)];
      const [simW, simH] = dims(preset.sim);
      let [dyeW, dyeH] = dims(preset.dye);
      const shrink = Math.min(1, canvas.width / dyeW, canvas.height / dyeH);
      dyeW = Math.max(2, Math.round(dyeW * shrink));
      dyeH = Math.max(2, Math.round(dyeH * shrink));
      const bloom: Target[] = [];
      let bloomW = dyeW >> 1;
      let bloomH = dyeH >> 1;
      for (let i = 0; i < BLOOM_LEVELS; i++) {
        bloom.push(createTarget(Math.max(1, bloomW), Math.max(1, bloomH), webgl.RGBA16F, webgl.RGBA, webgl.LINEAR));
        bloomW >>= 1;
        bloomH >>= 1;
      }
      state.targets = {
        velocity: createPair(simW, simH, webgl.RG16F, webgl.RG, webgl.LINEAR),
        dye: createPair(dyeW, dyeH, webgl.RGBA16F, webgl.RGBA, webgl.LINEAR),
        forward: createTarget(dyeW, dyeH, webgl.RGBA16F, webgl.RGBA, webgl.LINEAR),
        back: createTarget(dyeW, dyeH, webgl.RGBA16F, webgl.RGBA, webgl.LINEAR),
        pressure: createPair(simW, simH, webgl.R16F, webgl.RED, webgl.NEAREST),
        divergence: createTarget(simW, simH, webgl.R16F, webgl.RED, webgl.NEAREST),
        bloom,
      };
    };

    let resizePending = false;
    const applyResize = () => {
      const s = settingsRef.current;
      const width = Math.max(1, container.clientWidth);
      const height = Math.max(1, container.clientHeight);
      const ratio = Math.min(window.devicePixelRatio || 1, Math.max(0.5, s.maxDevicePixelRatio || 2));
      const pixelWidth = Math.max(1, Math.round(width * ratio));
      const pixelHeight = Math.max(1, Math.round(height * ratio));
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }
      state.width = width;
      state.height = height;
      state.ratio = ratio;
      allocate();
    };

    const wake = () => {
      if (!raf && alive && visible && !document.hidden) raf = requestAnimationFrame(frame);
    };

    const resize = () => {
      resizePending = true;
      wake();
    };

    const draw = (target: Target | null) => {
      if (target) {
        webgl.bindFramebuffer(webgl.FRAMEBUFFER, target.fbo);
        webgl.viewport(0, 0, target.width, target.height);
      } else {
        webgl.bindFramebuffer(webgl.FRAMEBUFFER, null);
        webgl.viewport(0, 0, canvas.width, canvas.height);
      }
      webgl.drawArrays(webgl.TRIANGLES, 0, 3);
    };

    const use = (pass: Pass, texel: [number, number]) => {
      webgl.useProgram(pass.program);
      if (pass.uniforms.uTexel) webgl.uniform2f(pass.uniforms.uTexel, texel[0], texel[1]);
      return pass.uniforms;
    };

    const bind = (unit: number, target: Target) => {
      webgl.activeTexture(webgl.TEXTURE0 + unit);
      webgl.bindTexture(webgl.TEXTURE_2D, target.texture);
      return unit;
    };

    const splat = (
      pair: Pair,
      ax: number,
      ay: number,
      bx: number,
      by: number,
      radius: number,
      value: [number, number, number],
      mode: number,
      strength: number,
      wide = radius
    ) => {
      const u = use(passes.splat, pair.read.texel);
      webgl.uniform1i(u.uTarget, bind(0, pair.read));
      webgl.uniform1f(u.uAspect, state.width / state.height);
      webgl.uniform2f(u.uA, ax / state.width, 1 - ay / state.height);
      webgl.uniform2f(u.uB, bx / state.width, 1 - by / state.height);
      webgl.uniform1f(u.uRadius, radius / state.height);
      webgl.uniform1f(u.uWide, wide / state.height);
      webgl.uniform3f(u.uValue, value[0], value[1], value[2]);
      webgl.uniform1f(u.uMode, mode);
      webgl.uniform1f(u.uStrength, strength);
      draw(pair.write);
      pair.swap();
    };

    const toGrid = (vx: number, vy: number): [number, number] => {
      const { velocity } = state.targets!;
      return [(vx * velocity.read.width) / state.width, (-vy * velocity.read.height) / state.height];
    };

    const lightRadius = (s: Settings) =>
      Math.max(s.trailWidth * 0.5, (state.height / state.targets!.dye.read.height) * 0.9);

    const emit = (s: Settings, dt: number, now: number) => {
      const { emitter, pointer } = state;
      const { velocity, dye } = state.targets!;
      emitter.px = emitter.x;
      emitter.py = emitter.y;
      if (s.followSpeed >= 1) {
        emitter.x = pointer.x;
        emitter.y = pointer.y;
      } else {
        const omega = 10 + s.followSpeed * 50;
        const steps = Math.max(1, Math.ceil(dt / 0.004));
        const h = dt / steps;
        for (let k = 0; k < steps; k++) {
          emitter.vx += (omega * omega * (pointer.x - emitter.x) - 2 * omega * emitter.vx) * h;
          emitter.vy += (omega * omega * (pointer.y - emitter.y) - 2 * omega * emitter.vy) * h;
          emitter.x += emitter.vx * h;
          emitter.y += emitter.vy * h;
        }
      }
      const dx = emitter.x - emitter.px;
      const dy = emitter.y - emitter.py;
      const length = Math.hypot(dx, dy);
      if (length < 0.05 || !s.enabled) return;
      const radius = lightRadius(s);
      const target = toGrid(dx / Math.max(dt, 1e-3), dy / Math.max(dt, 1e-3));
      splat(
        velocity,
        emitter.px,
        emitter.py,
        emitter.x,
        emitter.y,
        radius * 4 + 18,
        [target[0], target[1], 0],
        3,
        FLOW * 0.6
      );
      splat(dye, emitter.px, emitter.py, emitter.x, emitter.y, radius, [5.6, 5.6, 0.7], 2, 1, radius * 5 + 6);
      state.active = now;
    };

    const burst = (s: Settings, x: number, y: number, now: number) => {
      const { velocity, dye } = state.targets!;
      const radius = lightRadius(s);
      const jets = 6;
      const base = Math.random() * Math.PI * 2;
      for (let k = 0; k < jets; k++) {
        const angle = base + (k / jets) * Math.PI * 2 + (Math.random() - 0.5) * 0.5;
        const cx = Math.cos(angle);
        const cy = Math.sin(angle);
        const reach = 20 + Math.random() * 14;
        const ax = x + cx * 3;
        const ay = y + cy * 3;
        const bx = x + cx * reach;
        const by = y + cy * reach;
        const target = toGrid(Math.cos(angle + 0.6) * 760, Math.sin(angle + 0.6) * 760);
        splat(velocity, ax, ay, bx, by, 18, [target[0], target[1], 0], 1, 0.9);
        splat(dye, ax, ay, bx, by, radius * 1.1, [2.4, 2.4, 0.3], 0, 1, radius * 5 + 6);
      }
      splat(dye, x, y, x + 0.01, y, radius * 2.2, [1.8, 1.8, 0.4], 0, 1, radius * 7 + 10);
      state.active = now;
    };

    const step = (s: Settings, dt: number) => {
      const { velocity, dye, pressure, divergence, forward, back } = state.targets!;
      let u = use(passes.divergence, velocity.read.texel);
      webgl.uniform1i(u.uVelocity, bind(0, velocity.read));
      draw(divergence);

      u = use(passes.scale, pressure.read.texel);
      webgl.uniform1i(u.uSource, bind(0, pressure.read));
      webgl.uniform1f(u.uValue, 0.8);
      draw(pressure.write);
      pressure.swap();

      u = use(passes.pressure, pressure.read.texel);
      webgl.uniform1i(u.uDivergence, bind(1, divergence));
      for (let i = 0; i < PRESSURE_STEPS; i++) {
        webgl.uniform1i(u.uPressure, bind(0, pressure.read));
        draw(pressure.write);
        pressure.swap();
      }

      u = use(passes.gradient, velocity.read.texel);
      webgl.uniform1i(u.uPressure, bind(0, pressure.read));
      webgl.uniform1i(u.uVelocity, bind(1, velocity.read));
      draw(velocity.write);
      velocity.swap();

      u = use(passes.advect, velocity.read.texel);
      webgl.uniform2f(u.uVelocityTexel, velocity.read.texel[0], velocity.read.texel[1]);
      webgl.uniform1i(u.uVelocity, bind(0, velocity.read));
      webgl.uniform1i(u.uSource, bind(0, velocity.read));
      webgl.uniform1f(u.uDt, dt);
      const calm = Math.exp(-dt * 1.2);
      webgl.uniform4f(u.uDecay, calm, calm, 1, 1);
      draw(velocity.write);
      velocity.swap();

      const decay = [
        Math.exp((-dt * 4.6) / (s.linger * 0.8)),
        Math.exp((-dt * 4.6) / (s.linger * 0.2)),
        Math.exp((-dt * 4.6) / (s.linger * 1.2)),
        1,
      ];
      u = use(passes.advect, dye.read.texel);
      webgl.uniform2f(u.uVelocityTexel, velocity.read.texel[0], velocity.read.texel[1]);
      webgl.uniform1i(u.uVelocity, bind(0, velocity.read));
      webgl.uniform1i(u.uSource, bind(1, dye.read));
      webgl.uniform1f(u.uDt, dt);
      webgl.uniform4f(u.uDecay, 1, 1, 1, 1);
      draw(forward);
      webgl.uniform1i(u.uSource, bind(1, forward));
      webgl.uniform1f(u.uDt, -dt);
      draw(back);
      u = use(passes.maccormack, dye.read.texel);
      webgl.uniform2f(u.uVelocityTexel, velocity.read.texel[0], velocity.read.texel[1]);
      webgl.uniform2f(u.uSourceTexel, dye.read.texel[0], dye.read.texel[1]);
      webgl.uniform1i(u.uVelocity, bind(0, velocity.read));
      webgl.uniform1i(u.uSource, bind(1, dye.read));
      webgl.uniform1i(u.uForward, bind(2, forward));
      webgl.uniform1i(u.uBack, bind(3, back));
      webgl.uniform1f(u.uDt, dt);
      webgl.uniform4f(u.uDecay, decay[0], decay[1], decay[2], decay[3]);
      draw(dye.write);
      dye.swap();
    };

    const setShade = (u: Record<string, WebGLUniformLocation | null>, s: Settings) => {
      webgl.uniform3f(u.uColor, state.color[0], state.color[1], state.color[2]);
      webgl.uniform3f(u.uSecondary, state.secondary[0], state.secondary[1], state.secondary[2]);
      webgl.uniform1f(u.uIntensity, s.intensity);
      webgl.uniform1f(u.uHotspot, s.hotspot);
    };

    const render = (s: Settings) => {
      const { dye, bloom } = state.targets!;
      if (s.glow > 0) {
        let u = use(passes.prefilter, bloom[0].texel);
        webgl.uniform1i(u.uDye, bind(0, dye.read));
        webgl.uniform2f(u.uDyeTexel, dye.read.texel[0], dye.read.texel[1]);
        setShade(u, s);
        draw(bloom[0]);
        u = use(passes.down, bloom[0].texel);
        for (let i = 1; i < bloom.length; i++) {
          webgl.uniform1i(u.uSource, bind(0, bloom[i - 1]));
          webgl.uniform2f(u.uSourceTexel, bloom[i - 1].texel[0], bloom[i - 1].texel[1]);
          draw(bloom[i]);
        }
        webgl.enable(webgl.BLEND);
        webgl.blendFunc(webgl.ONE, webgl.ONE);
        u = use(passes.up, bloom[0].texel);
        for (let i = bloom.length - 1; i > 0; i--) {
          webgl.uniform1i(u.uSource, bind(0, bloom[i]));
          webgl.uniform2f(u.uSourceTexel, bloom[i].texel[0], bloom[i].texel[1]);
          draw(bloom[i - 1]);
        }
        webgl.disable(webgl.BLEND);
      }
      const u = use(passes.display, [1 / canvas.width, 1 / canvas.height]);
      webgl.uniform1i(u.uDye, bind(0, dye.read));
      webgl.uniform1i(u.uBloom, bind(1, bloom[0]));
      setShade(u, s);
      webgl.uniform1f(u.uGlow, s.glow > 0 ? (s.glow * 1.4) / BLOOM_LEVELS : 0);
      webgl.uniform1f(u.uGrain, s.grain);
      webgl.uniform1f(u.uTime, state.time);
      webgl.uniform1f(u.uLight, s.theme === 'light' ? 1 : 0);
      draw(null);
    };

    const blank = () => {
      webgl.bindFramebuffer(webgl.FRAMEBUFFER, null);
      webgl.viewport(0, 0, canvas.width, canvas.height);
      webgl.clearColor(0, 0, 0, 0);
      webgl.clear(webgl.COLOR_BUFFER_BIT);
    };

    const frame = (now: number) => {
      raf = 0;
      if (resizePending) {
        resizePending = false;
        applyResize();
      }
      if (!alive || !visible || document.hidden) return;
      const s = settingsRef.current;
      const dt = last ? Math.min(1 / 30, (now - last) / 1000) : 1 / 60;
      last = now;
      state.time += dt;
      const wanted = Math.min(window.devicePixelRatio || 1, Math.max(0.5, s.maxDevicePixelRatio || 2));
      if (Math.abs(wanted - state.ratio) > 0.01) applyResize();
      allocate();
      resolveColors(s);
      webgl.bindVertexArray(vao);
      webgl.disable(webgl.BLEND);

      if (state.ready) emit(s, dt, now);
      while (state.bursts.length) {
        const next = state.bursts.shift();
        if (next) burst(s, next[0], next[1], now);
      }
      step(s, dt);
      render(s);

      const quiet = now - state.active > s.linger * 1200 + 900;
      const resting = Math.hypot(state.emitter.vx, state.emitter.vy) < 1;
      if (quiet && resting) {
        clearTargets();
        blank();
        last = 0;
        return;
      }
      raf = requestAnimationFrame(frame);
    };

    const onPointerMove = (event: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const inside = x >= 0 && y >= 0 && x <= rect.width && y <= rect.height;
      if (!inside) {
        if (state.pointer.inside) {
          state.pointer.inside = false;
          state.ready = false;
          wake();
        }
        return;
      }
      if (!state.ready) {
        state.emitter.x = x;
        state.emitter.y = y;
        state.emitter.px = x;
        state.emitter.py = y;
        state.emitter.vx = 0;
        state.emitter.vy = 0;
        state.ready = true;
      }
      state.pointer.x = x;
      state.pointer.y = y;
      state.pointer.inside = true;
      wake();
    };

    const onPointerDown = (event: PointerEvent) => {
      const s = settingsRef.current;
      if (!s.clickBurst || !s.enabled) return;
      const rect = container.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;
      state.bursts.push([x, y]);
      wake();
    };

    const onPointerLeave = () => {
      state.pointer.inside = false;
      state.ready = false;
      wake();
    };

    const onVisibility = () => {
      last = 0;
      wake();
    };

    const resizeObserver = new ResizeObserver(() => {
      resize();
      wake();
    });
    resizeObserver.observe(container);
    const intersection = new IntersectionObserver((entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
      if (visible) {
        last = 0;
        wake();
      }
    });
    intersection.observe(container);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.documentElement.addEventListener('pointerleave', onPointerLeave);
    document.addEventListener('visibilitychange', onVisibility);
    resize();
    blank();

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      intersection.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      document.documentElement.removeEventListener('pointerleave', onPointerLeave);
      document.removeEventListener('visibilitychange', onVisibility);
      release();
      Object.values(passes).forEach((pass) => webgl.deleteProgram(pass.program));
      webgl.deleteShader(vertexShader);
      webgl.deleteBuffer(buffer);
      webgl.deleteVertexArray(vao);
    };
  }, []);

  const mode = blendMode ?? 'normal';

  return (
    <div ref={containerRef} className={`glow-cursor${className ? ` ${className}` : ''}`} style={style} {...rest}>
      <canvas ref={canvasRef} className="glow-cursor__canvas" style={{ mixBlendMode: mode }} aria-hidden="true" />
      {children && <div className="glow-cursor__content">{children}</div>}
    </div>
  );
};

export default GlowCursor;
