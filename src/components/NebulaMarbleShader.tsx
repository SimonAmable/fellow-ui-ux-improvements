import React, { useEffect, useRef } from 'react';

export type MarblePaletteKey =
  | 'fellow'
  | 'teal'
  | 'cobalt'
  | 'crimson'
  | 'amber'
  | 'emerald'
  | 'slate'
  | 'violet'
  | 'ocean';

export interface MarblePalette {
  /** Deepest shadow tone (RGB 0..1) */
  deep: [number, number, number];
  /** Rich mid-body nebula tone (RGB 0..1) */
  mid: [number, number, number];
  /** Luminous specular veining highlight (RGB 0..1) */
  glow: [number, number, number];
  /** CSS hex equivalents for Canvas2D fallback & ambient glow */
  hexDeep: string;
  hexMid: string;
  hexGlow: string;
}

/**
 * Curated tonal ("one-shade-ish") nebula marble palettes.
 * Each stays within a refined monochromatic / tonal family from deep obsidian base
 * through saturated velvet body to luminous mist highlights.
 */
export const MARBLE_PALETTES: Record<MarblePaletteKey, MarblePalette> = {
  fellow: {
    deep: [0.075, 0.055, 0.215],
    mid: [0.295, 0.225, 0.785],
    glow: [0.695, 0.745, 1.0],
    hexDeep: '#130e37',
    hexMid: '#4b39c8',
    hexGlow: '#b1beff',
  },
  teal: {
    deep: [0.025, 0.145, 0.175],
    mid: [0.055, 0.435, 0.465],
    glow: [0.415, 0.855, 0.805],
    hexDeep: '#06252d',
    hexMid: '#0e6f77',
    hexGlow: '#6adacd',
  },
  cobalt: {
    deep: [0.035, 0.115, 0.245],
    mid: [0.125, 0.355, 0.725],
    glow: [0.515, 0.715, 1.0],
    hexDeep: '#091d3f',
    hexMid: '#205bb9',
    hexGlow: '#83b6ff',
  },
  crimson: {
    deep: [0.215, 0.045, 0.095],
    mid: [0.575, 0.135, 0.245],
    glow: [0.935, 0.495, 0.595],
    hexDeep: '#370c18',
    hexMid: '#93223f',
    hexGlow: '#ef7e98',
  },
  amber: {
    deep: [0.215, 0.115, 0.025],
    mid: [0.635, 0.385, 0.065],
    glow: [0.955, 0.785, 0.425],
    hexDeep: '#371d06',
    hexMid: '#a26211',
    hexGlow: '#f4c86c',
  },
  emerald: {
    deep: [0.03, 0.165, 0.115],
    mid: [0.085, 0.475, 0.325],
    glow: [0.435, 0.865, 0.685],
    hexDeep: '#082a1d',
    hexMid: '#167953',
    hexGlow: '#6fddaf',
  },
  slate: {
    deep: [0.095, 0.135, 0.165],
    mid: [0.215, 0.295, 0.355],
    glow: [0.605, 0.705, 0.765],
    hexDeep: '#18222a',
    hexMid: '#374b5b',
    hexGlow: '#9ab4c3',
  },
  violet: {
    deep: [0.135, 0.055, 0.235],
    mid: [0.415, 0.195, 0.715],
    glow: [0.785, 0.635, 1.0],
    hexDeep: '#220e3c',
    hexMid: '#6a32b6',
    hexGlow: '#c8a2ff',
  },
  ocean: {
    deep: [0.03, 0.14, 0.23],
    mid: [0.09, 0.39, 0.57],
    glow: [0.45, 0.79, 0.94],
    hexDeep: '#08243b',
    hexMid: '#176391',
    hexGlow: '#73c9f0',
  },
};

const VERTEX_SHADER_SOURCE = `
  attribute vec2 a_position;
  void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

/**
 * Single reusable Nebula Marble Fragment Shader.
 * Swap this GLSL string when plugging in a custom shader later — all uniforms
 * (u_time, u_resolution, u_colorDeep, u_colorMid, u_colorGlow, u_seed, u_scale, u_orbMode)
 * are wired cleanly through the shared WebGL renderer below.
 */
export const NEBULA_MARBLE_FRAGMENT_SHADER = `
  precision mediump float;

  uniform float u_time;
  uniform vec2 u_resolution;
  uniform vec3 u_colorDeep;
  uniform vec3 u_colorMid;
  uniform vec3 u_colorGlow;
  uniform float u_seed;
  uniform float u_scale;
  uniform float u_orbMode;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  mat2 rot2(float a) {
    float c = cos(a);
    float s = sin(a);
    return mat2(c, -s, s, c);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float amp = 0.52;
    mat2 m = rot2(0.58);
    for (int i = 0; i < 4; i++) {
      v += amp * vnoise(p);
      p = m * p * 2.04 + vec2(1.7, 9.2);
      amp *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 res = max(u_resolution, vec2(1.0));
    vec2 uv = (gl_FragCoord.xy - 0.5 * res) / min(res.x, res.y);
    float dist = length(uv);

    // Subtle spherical lens refraction when rendered as a marble orb
    vec2 p = uv;
    if (u_orbMode > 0.5) {
      float r2 = clamp(dot(uv, uv) * 3.2, 0.0, 0.92);
      float z = sqrt(max(0.08, 1.0 - r2));
      p = uv / (0.55 + 0.55 * z);
    }

    float t = u_time * 0.22;
    vec2 seedVec = vec2(u_seed * 3.17, u_seed * 1.93);
    vec2 sp = p * u_scale + seedVec;

    // Two-stage domain warping for silky nebula-marble veining
    vec2 q = vec2(
      fbm(sp + vec2(t * 0.45, -t * 0.30)),
      fbm(sp + vec2(-t * 0.35 + 4.1, t * 0.40 + 2.3))
    );

    vec2 r = vec2(
      fbm(sp + 2.6 * q + vec2(1.7, 9.2) + 0.38 * t),
      fbm(sp + 2.6 * q + vec2(8.3, 2.8) - 0.32 * t)
    );

    float nebula = fbm(sp + 2.2 * r);

    // Sharp marble silk filaments carved from domain warp folds
    float ridge = 1.0 - abs(2.0 * nebula - 1.0);
    float veins = pow(clamp(ridge, 0.0, 1.0), 2.3);
    float wisps = smoothstep(0.32, 0.88, length(r - 0.45));

    // Tonal color ramp (deep shadow -> rich mid body -> luminous marble vein glow)
    vec3 col = mix(u_colorDeep, u_colorMid, smoothstep(0.14, 0.78, nebula + 0.16 * wisps));
    col = mix(col, u_colorGlow, smoothstep(0.38, 0.96, veins * 0.82 + wisps * 0.26));

    // Subtle pearlescent shimmer ridge
    float filament = pow(clamp(1.0 - abs(sin((p.x + p.y + r.x * 2.2) * 3.2 + t * 0.7)), 0.0, 1.0), 6.0);
    col += u_colorGlow * filament * 0.18;

    if (u_orbMode > 0.5) {
      // Spherical depth shading, internal core luminance, and glass Fresnel rim
      float sphereR = clamp(dist * 2.0, 0.0, 1.0);
      float z = sqrt(max(0.0, 1.0 - sphereR * sphereR));

      // Top-left key light + deep opposite shadow for physical marble roundness
      vec3 normal = normalize(vec3(uv * 2.0, z));
      vec3 lightDir = normalize(vec3(-0.42, 0.56, 0.71));
      float diffuse = clamp(dot(normal, lightDir) * 0.5 + 0.5, 0.0, 1.0);
      float spec = pow(clamp(dot(reflect(-lightDir, normal), vec3(0.0, 0.0, 1.0)), 0.0, 1.0), 18.0);
      float fresnel = pow(1.0 - z, 2.4);

      col *= 0.62 + 0.52 * diffuse;
      col += u_colorGlow * fresnel * 0.48;
      col += vec3(1.0) * spec * 0.24;

      // Subtle inner rim darken right at outer edge for crisp glass separation
      col *= smoothstep(1.02, 0.86, sphereR) * 0.25 + 0.75;
    } else {
      // Gentle tonal vignette so icons and text stay crisp on flat tiles & buttons
      float vig = smoothstep(1.35, 0.15, dist);
      col *= 0.86 + 0.18 * vig;
    }

    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
  }
`;

interface ShaderSubscriber {
  canvas: HTMLCanvasElement;
  ctx2d: CanvasRenderingContext2D;
  palette: MarblePaletteKey;
  seed: number;
  speed: number;
  scale: number;
  orbMode: boolean;
}

/**
 * Single shared offscreen WebGL renderer for all NebulaMarbleCanvas instances.
 * Prevents WebGL context limit exhaustion (only 1 GL context for the entire app)
 * and gracefully falls back to Canvas2D if WebGL is unavailable.
 */
class SharedMarbleRenderer {
  private subscribers = new Set<ShaderSubscriber>();
  private rafId: number | null = null;
  private startTime = performance.now();
  private reducedMotion = false;
  private initialized = false;

  private offscreen: HTMLCanvasElement | null = null;
  private gl: WebGLRenderingContext | null = null;
  private program: WebGLProgram | null = null;
  private uniforms: {
    time: WebGLUniformLocation | null;
    resolution: WebGLUniformLocation | null;
    colorDeep: WebGLUniformLocation | null;
    colorMid: WebGLUniformLocation | null;
    colorGlow: WebGLUniformLocation | null;
    seed: WebGLUniformLocation | null;
    scale: WebGLUniformLocation | null;
    orbMode: WebGLUniformLocation | null;
  } | null = null;

  private init() {
    if (this.initialized) return;
    this.initialized = true;

    if (typeof window !== 'undefined' && window.matchMedia) {
      const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      this.reducedMotion = mq.matches;
      mq.addEventListener?.('change', (e) => {
        this.reducedMotion = e.matches;
        if (!this.reducedMotion && this.subscribers.size > 0) {
          this.startLoop();
        }
      });
    }

    if (typeof document === 'undefined') return;

    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: true,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: true,
      powerPreference: 'default',
    });

    if (!gl) return;

    const vs = this.compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SOURCE);
    const fs = this.compileShader(gl, gl.FRAGMENT_SHADER, NEBULA_MARBLE_FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return;
    }

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );

    const posLoc = gl.getAttribLocation(program, 'a_position');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    gl.useProgram(program);

    this.offscreen = canvas;
    this.gl = gl;
    this.program = program;
    this.uniforms = {
      time: gl.getUniformLocation(program, 'u_time'),
      resolution: gl.getUniformLocation(program, 'u_resolution'),
      colorDeep: gl.getUniformLocation(program, 'u_colorDeep'),
      colorMid: gl.getUniformLocation(program, 'u_colorMid'),
      colorGlow: gl.getUniformLocation(program, 'u_colorGlow'),
      seed: gl.getUniformLocation(program, 'u_seed'),
      scale: gl.getUniformLocation(program, 'u_scale'),
      orbMode: gl.getUniformLocation(program, 'u_orbMode'),
    };
  }

  private compileShader(
    gl: WebGLRenderingContext,
    type: number,
    source: string,
  ): WebGLShader | null {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  subscribe(sub: ShaderSubscriber) {
    this.init();
    this.subscribers.add(sub);
    this.renderSingle(sub, (performance.now() - this.startTime) / 1000);
    if (!this.reducedMotion) {
      this.startLoop();
    }
  }

  unsubscribe(sub: ShaderSubscriber) {
    this.subscribers.delete(sub);
    if (this.subscribers.size === 0 && this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private startLoop() {
    if (this.rafId !== null) return;
    const tick = (now: number) => {
      if (this.subscribers.size === 0 || this.reducedMotion) {
        this.rafId = null;
        return;
      }
      if (!document.hidden) {
        const elapsed = (now - this.startTime) / 1000;
        this.subscribers.forEach((sub) => this.renderSingle(sub, elapsed));
      }
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private renderSingle(sub: ShaderSubscriber, elapsedSeconds: number) {
    const { canvas, ctx2d } = sub;
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.min(256, Math.max(24, Math.round(rect.width * dpr)));
    const targetH = Math.min(256, Math.max(24, Math.round(rect.height * dpr)));

    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const palette = MARBLE_PALETTES[sub.palette];
    const t = this.reducedMotion ? 1.8 : elapsedSeconds * sub.speed;

    if (this.gl && this.offscreen && this.program && this.uniforms) {
      const gl = this.gl;
      if (this.offscreen.width !== targetW || this.offscreen.height !== targetH) {
        this.offscreen.width = targetW;
        this.offscreen.height = targetH;
      }

      gl.viewport(0, 0, targetW, targetH);
      gl.useProgram(this.program);

      gl.uniform1f(this.uniforms.time, t);
      gl.uniform2f(this.uniforms.resolution, targetW, targetH);
      gl.uniform3fv(this.uniforms.colorDeep, palette.deep);
      gl.uniform3fv(this.uniforms.colorMid, palette.mid);
      gl.uniform3fv(this.uniforms.colorGlow, palette.glow);
      gl.uniform1f(this.uniforms.seed, sub.seed);
      gl.uniform1f(this.uniforms.scale, sub.scale);
      gl.uniform1f(this.uniforms.orbMode, sub.orbMode ? 1.0 : 0.0);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
      ctx2d.drawImage(this.offscreen, 0, 0, targetW, targetH);
    } else {
      // Canvas2D tonal marble fallback if WebGL is unavailable
      this.renderCanvasFallback(ctx2d, targetW, targetH, palette, sub.seed, t, sub.orbMode);
    }
  }

  private renderCanvasFallback(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    palette: MarblePalette,
    seed: number,
    t: number,
    orbMode: boolean,
  ) {
    ctx.fillStyle = palette.hexDeep;
    ctx.fillRect(0, 0, w, h);

    const cx1 = w * (0.35 + 0.2 * Math.sin(t * 0.4 + seed));
    const cy1 = h * (0.35 + 0.2 * Math.cos(t * 0.35 + seed * 1.4));
    const g1 = ctx.createRadialGradient(cx1, cy1, 0, cx1, cy1, Math.max(w, h) * 0.85);
    g1.addColorStop(0, palette.hexGlow);
    g1.addColorStop(0.45, palette.hexMid);
    g1.addColorStop(1, palette.hexDeep);
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, w, h);

    const cx2 = w * (0.68 + 0.16 * Math.cos(t * 0.3 + seed * 2.1));
    const cy2 = h * (0.65 + 0.18 * Math.sin(t * 0.42 + seed));
    const g2 = ctx.createRadialGradient(cx2, cy2, 0, cx2, cy2, Math.max(w, h) * 0.7);
    g2.addColorStop(0, `${palette.hexGlow}99`);
    g2.addColorStop(0.6, `${palette.hexMid}55`);
    g2.addColorStop(1, 'transparent');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, w, h);

    if (orbMode) {
      const spec = ctx.createRadialGradient(w * 0.3, h * 0.25, 0, w * 0.3, h * 0.25, w * 0.55);
      spec.addColorStop(0, 'rgba(255,255,255,0.38)');
      spec.addColorStop(0.4, 'rgba(255,255,255,0.08)');
      spec.addColorStop(1, 'transparent');
      ctx.fillStyle = spec;
      ctx.fillRect(0, 0, w, h);
    }
  }
}

const sharedMarbleRenderer = new SharedMarbleRenderer();

interface NebulaMarbleCanvasProps {
  palette?: MarblePaletteKey;
  seed?: number;
  speed?: number;
  scale?: number;
  orbMode?: boolean;
  className?: string;
}

/**
 * Live WebGL nebula marble surface powered by the single shared shader context.
 */
export function NebulaMarbleCanvas({
  palette = 'fellow',
  seed = 1.0,
  speed = 0.85,
  scale = 1.9,
  orbMode = false,
  className = '',
}: NebulaMarbleCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx2d = canvas.getContext('2d');
    if (!ctx2d) return;

    const sub: ShaderSubscriber = {
      canvas,
      ctx2d,
      palette,
      seed,
      speed,
      scale,
      orbMode,
    };

    sharedMarbleRenderer.subscribe(sub);
    return () => {
      sharedMarbleRenderer.unsubscribe(sub);
    };
  }, [palette, seed, speed, scale, orbMode]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`block pointer-events-none ${className}`}
    />
  );
}

/**
 * Fellow's crisp 4-point star emblem used inside the nebula marble orb and button.
 */
export function FellowStarMark({
  size = 14,
  className = '',
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      fill="none"
      width={size}
      height={size}
      className={className}
    >
      <path
        fill="currentColor"
        d="M12 2.4c.42 0 .79.25.96.64l2.38 5.2 5.2 2.38c.39.17.64.54.64.96s-.25.79-.64.96l-5.2 2.38-2.38 5.2a1.05 1.05 0 0 1-.96.64c-.42 0-.79-.25-.96-.64l-2.38-5.2-5.2-2.38a1.05 1.05 0 0 1-.64-.96c0-.42.25-.79.64-.96l5.2-2.38 2.38-5.2c.17-.39.54-.64.96-.64Z"
      />
    </svg>
  );
}

interface FellowMarbleIconProps {
  size?: number;
  palette?: MarblePaletteKey;
  seed?: number;
  glow?: boolean;
  className?: string;
}

/**
 * Replaces the legacy gradient Fellow AI icon with a live nebula marble orb
 * combined with Fellow's crisp 4-point star emblem.
 */
export function FellowMarbleIcon({
  size = 22,
  palette = 'fellow',
  seed = 2.4,
  glow = false,
  className = '',
}: FellowMarbleIconProps) {
  const starSize = Math.max(9, Math.round(size * 0.56));
  const paletteInfo = MARBLE_PALETTES[palette];

  return (
    <span
      className={`relative inline-flex items-center justify-center rounded-full overflow-hidden shrink-0 ${className}`}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        boxShadow: glow
          ? `0 0 ${Math.round(size * 0.55)}px ${paletteInfo.hexMid}55, 0 8px 24px rgba(0, 0, 0, 0.45), inset 0 1px 1px rgba(255, 255, 255, 0.35)`
          : `0 2px 8px rgba(0, 0, 0, 0.35), inset 0 0.75px 0.75px rgba(255, 255, 255, 0.32)`,
      }}
    >
      <NebulaMarbleCanvas
        palette={palette}
        seed={seed}
        speed={0.9}
        scale={1.85}
        orbMode
        className="absolute inset-0 w-full h-full"
      />
      {/* Crisp subtle specular glass rim */}
      <span
        aria-hidden="true"
        className="absolute inset-0 rounded-full ring-1 ring-inset ring-white/25 pointer-events-none"
      />
      <FellowStarMark
        size={starSize}
        className="relative z-10 text-white drop-shadow-[0_1px_3px_rgba(12,10,36,0.65)]"
      />
    </span>
  );
}
