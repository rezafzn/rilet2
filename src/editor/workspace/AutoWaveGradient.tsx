import { useEffect, useRef } from "react";
import styles from "./SourcesWorkspace.module.css";

const VERT_SRC = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAG_SRC = `
precision mediump float;

uniform vec2 u_res;
uniform float u_time;

float filmGrain(vec2 fragCoord) {
  vec2 q = mod(fragCoord, 128.0);
  vec3 p3 = fract(vec3(q.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + vec3(19.19));
  return fract((p3.x + p3.y) * p3.z);
}

vec2 waveBand(float x, float y, float baseY, float f1, float a1, float s1, float f2, float a2, float s2, float phase, float side, float t) {
  float w = baseY + a1 * sin(x * f1 - t * s1 + phase) + a2 * cos(x * f2 + t * s2 - phase * 0.6);
  float d = (y - w) * side;
  float edge = smoothstep(-0.04, 0.06, d);
  float dist = max(d, 0.0);
  float crest = exp(-dist * 4.4);
  float glow = exp(-dist * 1.9);
  float env = 0.72 + 0.28 * sin(x * 4.2 - t * s1 * 0.7 + phase);
  return vec2(clamp(edge * glow * env, 0.0, 1.0), crest);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  float x = uv.x;
  float y = uv.y;
  float t = u_time;

  vec3 bgDeep = vec3(0.055, 0.088, 0.440);
  vec3 bgRoyal = vec3(0.114, 0.157, 0.847);
  vec3 col = mix(bgDeep, bgRoyal, clamp(0.28 + 0.56 * x + 0.24 * y, 0.0, 1.0));

  vec2 w3 = waveBand(x, y, 0.44, 5.4, 0.17, 0.48, 9.6, 0.065, 0.34, 0.4, -1.0, t);
  vec2 w2 = waveBand(x, y, 0.36, 4.6, 0.19, -0.56, 8.8, 0.07, 0.38, 1.9, 1.0, t);
  vec2 w1 = waveBand(x, y, 0.24, 3.8, 0.16, 0.64, 7.6, 0.055, 0.44, 3.1, 1.0, t);

  vec3 brandBlue = vec3(0.114, 0.157, 0.847);
  vec3 w3Crest = vec3(0.265, 0.360, 0.985);
  vec3 w2Trail = vec3(0.135, 0.192, 0.900);
  vec3 w2Crest = vec3(0.415, 0.525, 1.000);
  vec3 w1Trail = vec3(0.180, 0.255, 0.950);
  vec3 w1Crest = vec3(0.585, 0.700, 1.000);

  col = mix(col, mix(brandBlue, w3Crest, w3.y), w3.x * 0.70);
  col = mix(col, mix(w2Trail, w2Crest, w2.y), w2.x * 0.84);
  col = mix(col, mix(w1Trail, w1Crest, w1.y), w1.x * 0.92);

  float topSheen = smoothstep(0.55, 1.0, y) * 0.10;
  col += vec3(0.32, 0.42, 1.0) * topSheen;

  float grain = filmGrain(gl_FragCoord.xy) - 0.5;
  float sheenMask = clamp(w1.x * w1.y + w2.x * w2.y, 0.0, 1.0);
  col += grain * mix(0.024, 0.046, sheenMask);

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

interface AutoWaveGradientProps {
  clipPathId?: string | undefined;
  visible: boolean;
  onExited?: (() => void) | undefined;
}

export function AutoWaveGradient({ clipPathId, visible, onExited }: AutoWaveGradientProps) {
  const layerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const visibleRef = useRef(visible);
  const updateLoopRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    visibleRef.current = visible;
    updateLoopRef.current?.();
  }, [visible]);

  useEffect(() => {
    const container = layerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) {
      return;
    }

    const gl = canvas.getContext("webgl", {
      alpha: false,
      depth: false,
      stencil: false,
      antialias: false,
      preserveDrawingBuffer: false,
      powerPreference: "low-power"
    });

    if (!gl) {
      return;
    }

    const compile = (type: number, source: string): WebGLShader | null => {
      const shader = gl.createShader(type);
      if (!shader) {
        return null;
      }
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vShader = compile(gl.VERTEX_SHADER, VERT_SRC);
    const fShader = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vShader || !fShader) {
      if (vShader) gl.deleteShader(vShader);
      if (fShader) gl.deleteShader(fShader);
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      gl.deleteShader(vShader);
      gl.deleteShader(fShader);
      return;
    }
    gl.attachShader(program, vShader);
    gl.attachShader(program, fShader);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      gl.deleteShader(vShader);
      gl.deleteShader(fShader);
      return;
    }
    gl.useProgram(program);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);

    const posLoc = gl.getAttribLocation(program, "a_pos");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const resLoc = gl.getUniformLocation(program, "u_res");
    const timeLoc = gl.getUniformLocation(program, "u_time");

    let width = 0;
    let height = 0;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const baseScale = rect.width > 900 ? 0.75 : 1.0;
      const dpr = Math.min(window.devicePixelRatio || 1, baseScale);
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (w === width && h === height) {
        return;
      }
      width = w;
      height = h;
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
      gl.uniform2f(resLoc, w, h);
    };

    resize();
    const resizeObserver = "ResizeObserver" in window ? new ResizeObserver(resize) : null;
    if (resizeObserver) {
      resizeObserver.observe(container);
    } else {
      window.addEventListener("resize", resize, { passive: true });
    }

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const frameIntervalMs = 1000 / 30;
    let rafId = 0;
    let isVisible = true;
    let elapsed = 0;
    let lastTs = 0;

    const draw = (timeSeconds: number) => {
      gl.uniform1f(timeLoc, timeSeconds);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const tick = (ts: number) => {
      if (!lastTs) {
        lastTs = ts;
      }
      const deltaMs = ts - lastTs;
      if (deltaMs >= frameIntervalMs) {
        const dt = Math.min(deltaMs * 0.001, 0.1);
        lastTs = ts;
        elapsed += dt;
        draw(elapsed);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const updateLoopState = () => {
      const shouldRun = visibleRef.current && isVisible && !document.hidden && !reducedMotion.matches;
      if (shouldRun && !rafId) {
        lastTs = 0;
        rafId = window.requestAnimationFrame(tick);
      } else if (!shouldRun && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };
    updateLoopRef.current = updateLoopState;

    const intersectionObserver =
      "IntersectionObserver" in window
        ? new IntersectionObserver(
            (entries) => {
              const first = entries[0];
              isVisible = first ? first.isIntersecting : true;
              updateLoopState();
            },
            { threshold: 0.01 }
          )
        : null;
    if (intersectionObserver) {
      intersectionObserver.observe(container);
    }

    document.addEventListener("visibilitychange", updateLoopState);
    reducedMotion.addEventListener?.("change", updateLoopState);

    draw(0);
    updateLoopState();

    return () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
      resizeObserver?.disconnect();
      if (!resizeObserver) {
        window.removeEventListener("resize", resize);
      }
      intersectionObserver?.disconnect();
      document.removeEventListener("visibilitychange", updateLoopState);
      reducedMotion.removeEventListener?.("change", updateLoopState);
      updateLoopRef.current = null;
      if (buf) gl.deleteBuffer(buf);
      gl.deleteProgram(program);
      gl.deleteShader(vShader);
      gl.deleteShader(fShader);
    };
  }, []);

  return (
    <div
      ref={layerRef}
      className={`${styles.autoWaveLayer} ${visible ? styles.autoWaveLayerVisible : ""}`}
      style={clipPathId ? { clipPath: "url(#" + clipPathId + ")" } : undefined}
      onTransitionEnd={(event) => {
        if (event.target === event.currentTarget && event.propertyName === "opacity" && !visible) {
          onExited?.();
        }
      }}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className={styles.autoWaveCanvas} />
    </div>
  );
}
