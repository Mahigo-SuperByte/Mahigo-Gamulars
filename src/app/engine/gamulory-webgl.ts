import {Projected3DTriangle} from './simple-3d';
import {getThemeDefinition} from './themes';
import {CameraState, Particle, RuntimeSprite, ScratchAddonsConfig} from './types';

export interface PenSegmentLike {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  size: number;
}

export interface PenCircleLike {
  x: number;
  y: number;
  radius: number;
  color: string;
  size: number;
}

export interface PenStampLike {
  dataUrl: string;
  x: number;
  y: number;
  direction: number;
  size: number;
}

export interface SpriteRenderTransform {
  x: number;
  y: number;
  rotationRad: number;
  scaleX: number;
  scaleY: number;
  opacity: number;
  colorEffect: number;
  brightnessEffect: number;
  pixelateEffect: number;
  mosaicEffect: number;
}

export interface WebGLFrameData {
  stage: RuntimeSprite | undefined;
  sprites: RuntimeSprite[];
  camera: CameraState;
  penSegments: PenSegmentLike[];
  penCircles: PenCircleLike[];
  penStamps: PenStampLike[];
  particles: Particle[];
  simple3dTris?: Projected3DTriangle[];
  addons: ScratchAddonsConfig;
  interpAlpha: number;
  running: boolean;
  videoElement: HTMLVideoElement | null;
}

export function hitTestStageSprites(
  sprites: RuntimeSprite[],
  stageX: number,
  stageY: number,
): RuntimeSprite | null {
  const candidates = sprites
    .filter((s) => !s.isStage && !s.isClone && s.visible)
    .sort((a, b) => b.layerOrder - a.layerOrder);

  for (const sp of candidates) {
    const costume = sp.costumes[sp.currentCostume] ?? sp.costumes[0];
    const baseW = costume?.width || 64;
    const baseH = costume?.height || 64;
    const scale = Math.max(0.2, sp.size / 100);
    const halfW = Math.max(22, (baseW * scale) / 2);
    const halfH = Math.max(22, (baseH * scale) / 2);
    if (Math.abs(stageX - sp.x) <= halfW && Math.abs(stageY - sp.y) <= halfH) {
      return sp;
    }
  }
  return null;
}

export function computeScratchToClipCoords(
  x: number,
  y: number,
  stageW = 480,
  stageH = 360,
): {cx: number; cy: number} {
  return {
    cx: (x / (stageW / 2)),
    cy: (y / (stageH / 2)),
  };
}

export function parseHexColorRgba(color: string, alpha = 1): [number, number, number, number] {
  const clean = color.trim();
  const hexMatch = /^#?([0-9a-f]{6})$/i.exec(clean);
  if (hexMatch) {
    const hex = hexMatch[1];
    const r = parseInt(hex.slice(0, 2), 16) / 255;
    const g = parseInt(hex.slice(2, 4), 16) / 255;
    const b = parseInt(hex.slice(4, 6), 16) / 255;
    return [r, g, b, alpha];
  }
  const shortMatch = /^#?([0-9a-f]{3})$/i.exec(clean);
  if (shortMatch) {
    const h = shortMatch[1];
    const r = parseInt(h[0] + h[0], 16) / 255;
    const g = parseInt(h[1] + h[1], 16) / 255;
    const b = parseInt(h[2] + h[2], 16) / 255;
    return [r, g, b, alpha];
  }
  return [0.145, 0.388, 0.922, alpha]; // #2563EB fallback
}

export function computeSpriteModelTransform(
  sp: RuntimeSprite,
  interpAlpha: number,
  useInterp: boolean,
): SpriteRenderTransform {
  const px = sp.prevX ?? sp.x;
  const py = sp.prevY ?? sp.y;
  const teleported = Math.hypot(sp.x - px, sp.y - py) > 160;
  const alphaT = useInterp && !teleported ? Math.max(0, Math.min(1, interpAlpha)) : 1;

  const drawX = useInterp && !teleported ? px + (sp.x - px) * alphaT : sp.x;
  const drawY = useInterp && !teleported ? py + (sp.y - py) * alphaT : sp.y;
  const prevDir = sp.prevDirection ?? sp.direction;
  const drawDir = useInterp ? prevDir + (sp.direction - prevDir) * alphaT : sp.direction;
  const prevSize = sp.prevSize ?? sp.size;
  const drawSize = useInterp ? prevSize + (sp.size - prevSize) * alphaT : sp.size;

  const baseScale = Math.max(0.01, drawSize / 100);
  let rotationRad = 0;
  let scaleX = baseScale;
  const scaleY = baseScale;

  if (sp.rotationStyle === 'all around') {
    const rawRad = -((drawDir - 90) * Math.PI) / 180;
    rotationRad = rawRad === 0 ? 0 : rawRad;
  } else if (sp.rotationStyle === 'left-right' && drawDir < 0) {
    scaleX = -baseScale;
  }

  return {
    x: drawX,
    y: drawY,
    rotationRad,
    scaleX,
    scaleY,
    opacity: Math.max(0, Math.min(1, 1 - sp.effects.ghost / 100)),
    colorEffect: sp.effects.color,
    brightnessEffect: sp.effects.brightness,
    pixelateEffect: sp.effects.pixelate,
    mosaicEffect: sp.effects.mosaic,
  };
}

interface TextureEntry {
  texture: WebGLTexture;
  width: number;
  height: number;
  loaded: boolean;
}

const TEX_VERT_SRC = `
  attribute vec2 aPos;
  attribute vec2 aUv;
  uniform vec2 uStageSize;
  uniform vec2 uCenter;
  uniform vec2 uSize;
  uniform vec2 uPivotOffset;
  uniform float uRotation;
  uniform vec2 uScale;
  uniform vec2 uCameraPos;
  uniform float uCameraZoom;
  uniform vec2 uCameraShake;
  varying vec2 vUv;

  void main() {
    vec2 local = (aPos * uSize + uPivotOffset) * uScale;
    float c = cos(uRotation);
    float s = sin(uRotation);
    vec2 rotated = vec2(local.x * c - local.y * s, local.x * s + local.y * c);
    vec2 world = rotated + uCenter;
    vec2 camWorld = (world - uCameraPos) * uCameraZoom + uCameraShake;
    vec2 clip = camWorld / (uStageSize * 0.5);
    gl_Position = vec4(clip, 0.0, 1.0);
    vUv = aUv;
  }
`;

const TEX_FRAG_SRC = `
  precision mediump float;
  uniform sampler2D uSampler;
  uniform float uOpacity;
  uniform float uColorShift;
  uniform float uBrightness;
  uniform float uPixelate;
  uniform float uMosaic;
  varying vec2 vUv;

  vec3 rgb2hsv(vec3 c) {
    vec4 K = vec4(0.0, -1.0 / 3.0, 2.0 / 3.0, -1.0);
    vec4 p = mix(vec4(c.bg, K.wz), vec4(c.gb, K.xy), step(c.b, c.g));
    vec4 q = mix(vec4(p.xyw, c.r), vec4(c.r, p.yzx), step(p.x, c.r));
    float d = q.x - min(q.w, q.y);
    float e = 1.0e-10;
    return vec3(abs(q.z + (q.w - q.y) / (6.0 * d + e)), d / (q.x + e), q.x);
  }

  vec3 hsv2rgb(vec3 c) {
    vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
    vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
    return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
  }

  void main() {
    vec2 uv = vUv;
    if (uMosaic > 1.0) {
      float tiles = floor(max(1.0, uMosaic));
      uv = fract(uv * tiles);
    }
    if (uPixelate > 0.5) {
      float blocks = max(2.0, 96.0 / (1.0 + uPixelate * 0.4));
      uv = (floor(uv * blocks) + 0.5) / blocks;
    }
    vec4 texColor = texture2D(uSampler, uv);
    if (texColor.a <= 0.002) discard;

    vec3 rgb = texColor.rgb;
    if (abs(uColorShift) > 0.001) {
      vec3 hsv = rgb2hsv(rgb);
      hsv.x = fract(hsv.x + uColorShift);
      rgb = hsv2rgb(hsv);
    }
    if (abs(uBrightness) > 0.001) {
      rgb = clamp(rgb + vec3(uBrightness), 0.0, 1.0);
    }

    gl_FragColor = vec4(rgb, texColor.a * uOpacity);
  }
`;

const SOLID_VERT_SRC = `
  attribute vec2 aPos;
  uniform vec2 uStageSize;
  uniform vec2 uCameraPos;
  uniform float uCameraZoom;
  uniform vec2 uCameraShake;
  uniform float uIgnoreCamera;

  void main() {
    vec2 p = aPos;
    if (uIgnoreCamera < 0.5) {
      p = (p - uCameraPos) * uCameraZoom + uCameraShake;
    }
    vec2 clip = p / (uStageSize * 0.5);
    gl_Position = vec4(clip, 0.0, 1.0);
  }
`;

const SOLID_FRAG_SRC = `
  precision mediump float;
  uniform vec4 uColor;
  void main() {
    gl_FragColor = uColor;
  }
`;

function compileShader(gl: WebGLRenderingContext, type: number, src: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function linkProgram(gl: WebGLRenderingContext, vertSrc: string, fragSrc: string): WebGLProgram | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vertSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragSrc);
  if (!vs || !fs) return null;
  const prog = gl.createProgram();
  if (!prog) return null;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.deleteProgram(prog);
    return null;
  }
  return prog;
}

export class GamuloryWebGLRenderer {
  readonly gl: WebGLRenderingContext;
  readonly isWebGL2: boolean;

  private readonly texProg: WebGLProgram;
  private readonly solidProg: WebGLProgram;
  private readonly quadPosBuf: WebGLBuffer;
  private readonly quadUvBuf: WebGLBuffer;
  private readonly dynBuf: WebGLBuffer;
  private readonly textures = new Map<string, TextureEntry>();
  private readonly videoTex: WebGLTexture | null;

  private readonly texLoc: Record<string, WebGLUniformLocation | null>;
  private readonly texAttrPos: number;
  private readonly texAttrUv: number;

  private readonly solidLoc: Record<string, WebGLUniformLocation | null>;
  private readonly solidAttrPos: number;

  private disposed = false;

  private constructor(
    readonly canvas: HTMLCanvasElement,
    gl: WebGLRenderingContext,
    isWebGL2: boolean,
    texProg: WebGLProgram,
    solidProg: WebGLProgram,
  ) {
    this.gl = gl;
    this.isWebGL2 = isWebGL2;
    this.texProg = texProg;
    this.solidProg = solidProg;

    const quadPos = new Float32Array([
      -0.5, 0.5,
      0.5, 0.5,
      -0.5, -0.5,
      0.5, -0.5,
    ]);
    const quadUv = new Float32Array([
      0, 0,
      1, 0,
      0, 1,
      1, 1,
    ]);

    const pb = gl.createBuffer();
    const ub = gl.createBuffer();
    const db = gl.createBuffer();
    if (!pb || !ub || !db) {
      throw new Error('Failed to allocate Gamulory WebGL buffers');
    }
    this.quadPosBuf = pb;
    this.quadUvBuf = ub;
    this.dynBuf = db;

    gl.bindBuffer(gl.ARRAY_BUFFER, this.quadPosBuf);
    gl.bufferData(gl.ARRAY_BUFFER, quadPos, gl.STATIC_DRAW);

    gl.bindBuffer(gl.ARRAY_BUFFER, this.quadUvBuf);
    gl.bufferData(gl.ARRAY_BUFFER, quadUv, gl.STATIC_DRAW);

    this.texAttrPos = gl.getAttribLocation(texProg, 'aPos');
    this.texAttrUv = gl.getAttribLocation(texProg, 'aUv');
    this.texLoc = {
      uStageSize: gl.getUniformLocation(texProg, 'uStageSize'),
      uCenter: gl.getUniformLocation(texProg, 'uCenter'),
      uSize: gl.getUniformLocation(texProg, 'uSize'),
      uPivotOffset: gl.getUniformLocation(texProg, 'uPivotOffset'),
      uRotation: gl.getUniformLocation(texProg, 'uRotation'),
      uScale: gl.getUniformLocation(texProg, 'uScale'),
      uCameraPos: gl.getUniformLocation(texProg, 'uCameraPos'),
      uCameraZoom: gl.getUniformLocation(texProg, 'uCameraZoom'),
      uCameraShake: gl.getUniformLocation(texProg, 'uCameraShake'),
      uSampler: gl.getUniformLocation(texProg, 'uSampler'),
      uOpacity: gl.getUniformLocation(texProg, 'uOpacity'),
      uColorShift: gl.getUniformLocation(texProg, 'uColorShift'),
      uBrightness: gl.getUniformLocation(texProg, 'uBrightness'),
      uPixelate: gl.getUniformLocation(texProg, 'uPixelate'),
      uMosaic: gl.getUniformLocation(texProg, 'uMosaic'),
    };

    this.solidAttrPos = gl.getAttribLocation(solidProg, 'aPos');
    this.solidLoc = {
      uStageSize: gl.getUniformLocation(solidProg, 'uStageSize'),
      uCameraPos: gl.getUniformLocation(solidProg, 'uCameraPos'),
      uCameraZoom: gl.getUniformLocation(solidProg, 'uCameraZoom'),
      uCameraShake: gl.getUniformLocation(solidProg, 'uCameraShake'),
      uIgnoreCamera: gl.getUniformLocation(solidProg, 'uIgnoreCamera'),
      uColor: gl.getUniformLocation(solidProg, 'uColor'),
    };

    this.videoTex = gl.createTexture();
    if (this.videoTex) {
      gl.bindTexture(gl.TEXTURE_2D, this.videoTex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    }
  }

  static create(canvas: HTMLCanvasElement): GamuloryWebGLRenderer | null {
    const opts: WebGLContextAttributes = {
      alpha: true,
      antialias: true,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: true,
    };
    const gl2 = canvas.getContext('webgl2', opts) as WebGLRenderingContext | null;
    const gl1 = gl2 ? null : (canvas.getContext('webgl', opts) as WebGLRenderingContext | null);
    const gl = gl2 ?? gl1;
    if (!gl) return null;

    const texProg = linkProgram(gl, TEX_VERT_SRC, TEX_FRAG_SRC);
    const solidProg = linkProgram(gl, SOLID_VERT_SRC, SOLID_FRAG_SRC);
    if (!texProg || !solidProg) return null;

    try {
      return new GamuloryWebGLRenderer(canvas, gl, Boolean(gl2), texProg, solidProg);
    } catch {
      return null;
    }
  }

  render(frame: WebGLFrameData, onTextureReady?: () => void): void {
    if (this.disposed) return;
    const gl = this.gl;
    const W = 480;
    const H = 360;

    if (this.canvas.width !== W) this.canvas.width = W;
    if (this.canvas.height !== H) this.canvas.height = H;

    gl.viewport(0, 0, W, H);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    const themeDef = getThemeDefinition(frame.addons.theme);
    const [cr, cg, cb, ca] = themeDef.stageClearRgba;
    gl.clearColor(cr, cg, cb, ca);
    gl.clear(gl.COLOR_BUFFER_BIT);

    const shakeX = frame.camera.shakeIntensity > 0 ? (Math.random() - 0.5) * frame.camera.shakeIntensity * 2 : 0;
    const shakeY = frame.camera.shakeIntensity > 0 ? (Math.random() - 0.5) * frame.camera.shakeIntensity * 2 : 0;
    const zoomScale = Math.max(0.05, frame.camera.zoom / 100);

    // 1. Backdrop Texture (stage space, no camera transform)
    const backdrop = frame.stage?.costumes[frame.stage.currentCostume] ?? frame.stage?.costumes[0];
    if (backdrop) {
      const entry = this.getOrLoadTexture(backdrop.dataUrl, onTextureReady);
      if (entry?.loaded) {
        this.drawTexturedQuad(
          entry.texture,
          0,
          0,
          W,
          H,
          0,
          0,
          0,
          1,
          1,
          1,
          0,
          0,
          0,
          0,
          0,
          0,
          1,
          0,
          0,
        );
      }
    }

    // Optional Addon: Stage Coordinate Grid (screen space)
    if (frame.addons.stageGrid) {
      this.drawStageGrid(W, H, themeDef.gridMinorRgba, themeDef.gridMajorRgba);
    }

    // 2. Camera Feed Overlay
    if (frame.camera.videoEnabled) {
      const vidAlpha = Math.max(0.05, 1 - frame.camera.videoTransparency / 100);
      if (frame.videoElement && frame.videoElement.readyState >= 2 && this.videoTex) {
        gl.bindTexture(gl.TEXTURE_2D, this.videoTex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, frame.videoElement);
        this.drawTexturedQuad(
          this.videoTex,
          0,
          0,
          W,
          H,
          0,
          0,
          0,
          frame.camera.videoFlipped ? -1 : 1,
          1,
          vidAlpha,
          0,
          0,
          0,
          0,
          0,
          0,
          1,
          0,
          0,
        );
      } else {
        this.drawSolidRect(0, 0, W, H, [0.145, 0.388, 0.922, 0.14 * vidAlpha], true, frame.camera, zoomScale, shakeX, shakeY);
      }
    }

    // 2.5 Simple 3D World Triangles (sorted back-to-front)
    if (frame.simple3dTris && frame.simple3dTris.length > 0) {
      for (const tri of frame.simple3dTris) {
        const verts = new Float32Array([tri.x1, tri.y1, tri.x2, tri.y2, tri.x3, tri.y3]);
        this.drawSolidVertices(gl.TRIANGLES, verts, tri.rgba, false, frame.camera, zoomScale, shakeX, shakeY);
      }
    }

    // 3. Pen Stamps & Segments & Circles (world space)
    for (const stamp of frame.penStamps) {
      const entry = this.getOrLoadTexture(stamp.dataUrl);
      if (!entry?.loaded) continue;
      const sc = Math.max(0.01, stamp.size / 100);
      const rotRad = -((stamp.direction - 90) * Math.PI) / 180;
      this.drawTexturedQuad(
        entry.texture,
        stamp.x,
        stamp.y,
        entry.width || 64,
        entry.height || 64,
        0,
        0,
        rotRad,
        sc,
        sc,
        1,
        0,
        0,
        0,
        0,
        frame.camera.x,
        frame.camera.y,
        zoomScale,
        shakeX,
        shakeY,
      );
    }

    for (const seg of frame.penSegments) {
      const rgba = parseHexColorRgba(seg.color, 1);
      this.drawSolidSegment(seg.x1, seg.y1, seg.x2, seg.y2, seg.size, rgba, frame.camera, zoomScale, shakeX, shakeY);
    }

    for (const circ of frame.penCircles) {
      const rgba = parseHexColorRgba(circ.color, 1);
      this.drawSolidCircleRing(circ.x, circ.y, circ.radius, circ.size, rgba, frame.camera, zoomScale, shakeX, shakeY);
    }

    // 4. Sprites & Clones (world space with GPU HSV/brightness/pixelate/mosaic effects!)
    const useInterp = frame.addons.interpolation && frame.running && frame.interpAlpha < 1 && frame.interpAlpha >= 0;
    for (const sp of frame.sprites) {
      if (sp.isStage || !sp.visible) continue;
      const costume = sp.costumes[sp.currentCostume] ?? sp.costumes[0];
      if (!costume) continue;

      const xform = computeSpriteModelTransform(sp, frame.interpAlpha, useInterp);
      const entry = this.getOrLoadTexture(costume.dataUrl, onTextureReady);
      const w = costume.width || entry?.width || 64;
      const h = costume.height || entry?.height || 64;
      const pivotX = w / 2 - (costume.rotationCenterX ?? w / 2);
      const pivotY = (costume.rotationCenterY ?? h / 2) - h / 2;

      if (entry?.loaded) {
        this.drawTexturedQuad(
          entry.texture,
          xform.x,
          xform.y,
          w,
          h,
          pivotX,
          pivotY,
          xform.rotationRad,
          xform.scaleX,
          xform.scaleY,
          xform.opacity,
          (xform.colorEffect * 1.8) / 360,
          xform.brightnessEffect / 100,
          xform.pixelateEffect,
          xform.mosaicEffect > 0 ? 1 + Math.floor(xform.mosaicEffect / 10) : 0,
          frame.camera.x,
          frame.camera.y,
          zoomScale,
          shakeX,
          shakeY,
        );
      } else {
        this.drawSolidDisc(xform.x, xform.y, 20 * Math.abs(xform.scaleX), [0.145, 0.388, 0.922, xform.opacity], frame.camera, zoomScale, shakeX, shakeY);
      }
    }

    // 5. Particles (non-label discs rendered via WebGL)
    for (const p of frame.particles) {
      if (p.label) continue;
      const alpha = Math.max(0, p.life / p.maxLife);
      const rgba = parseHexColorRgba(p.color, alpha);
      this.drawSolidDisc(p.x, p.y, p.size, rgba, frame.camera, zoomScale, shakeX, shakeY);
    }
  }

  private getOrLoadTexture(dataUrl: string, onTextureReady?: () => void): TextureEntry | null {
    if (!dataUrl || typeof Image === 'undefined') return null;
    const existing = this.textures.get(dataUrl);
    if (existing) return existing;

    const gl = this.gl;
    const tex = gl.createTexture();
    if (!tex) return null;

    const entry: TextureEntry = {texture: tex, width: 64, height: 64, loaded: false};
    this.textures.set(dataUrl, entry);

    const img = new Image();
    img.onload = () => {
      if (this.disposed) return;
      const w = Math.max(1, img.naturalWidth || 64);
      const h = Math.max(1, img.naturalHeight || 64);
      entry.width = w;
      entry.height = h;

      let uploadSource: TexImageSource = img;
      if (typeof document !== 'undefined') {
        const scratch = document.createElement('canvas');
        scratch.width = w;
        scratch.height = h;
        const sctx = scratch.getContext('2d');
        if (sctx) {
          sctx.clearRect(0, 0, w, h);
          sctx.drawImage(img, 0, 0, w, h);
          uploadSource = scratch;
        }
      }

      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, uploadSource);
      entry.loaded = true;
      onTextureReady?.();
    };
    img.src = dataUrl;
    return entry;
  }

  private drawTexturedQuad(
    tex: WebGLTexture,
    cx: number,
    cy: number,
    w: number,
    h: number,
    pivotX: number,
    pivotY: number,
    rotRad: number,
    sx: number,
    sy: number,
    opacity: number,
    colorShift: number,
    brightness: number,
    pixelate: number,
    mosaic: number,
    camX: number,
    camY: number,
    camZoom: number,
    shakeX: number,
    shakeY: number,
  ): void {
    const gl = this.gl;
    gl.useProgram(this.texProg);

    gl.bindBuffer(gl.ARRAY_BUFFER, this.quadPosBuf);
    gl.enableVertexAttribArray(this.texAttrPos);
    gl.vertexAttribPointer(this.texAttrPos, 2, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, this.quadUvBuf);
    gl.enableVertexAttribArray(this.texAttrUv);
    gl.vertexAttribPointer(this.texAttrUv, 2, gl.FLOAT, false, 0, 0);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.uniform1i(this.texLoc['uSampler'], 0);

    gl.uniform2f(this.texLoc['uStageSize'], 480, 360);
    gl.uniform2f(this.texLoc['uCenter'], cx, cy);
    gl.uniform2f(this.texLoc['uSize'], w, h);
    gl.uniform2f(this.texLoc['uPivotOffset'], pivotX, pivotY);
    gl.uniform1f(this.texLoc['uRotation'], rotRad);
    gl.uniform2f(this.texLoc['uScale'], sx, sy);
    gl.uniform2f(this.texLoc['uCameraPos'], camX, camY);
    gl.uniform1f(this.texLoc['uCameraZoom'], camZoom);
    gl.uniform2f(this.texLoc['uCameraShake'], shakeX, -shakeY);
    gl.uniform1f(this.texLoc['uOpacity'], opacity);
    gl.uniform1f(this.texLoc['uColorShift'], colorShift);
    gl.uniform1f(this.texLoc['uBrightness'], brightness);
    gl.uniform1f(this.texLoc['uPixelate'], pixelate);
    gl.uniform1f(this.texLoc['uMosaic'], mosaic);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  private drawSolidVertices(
    mode: number,
    verts: Float32Array,
    rgba: [number, number, number, number],
    ignoreCam: boolean,
    cam: CameraState,
    camZoom: number,
    shakeX: number,
    shakeY: number,
  ): void {
    const gl = this.gl;
    gl.useProgram(this.solidProg);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.dynBuf);
    gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STREAM_DRAW);
    gl.enableVertexAttribArray(this.solidAttrPos);
    gl.vertexAttribPointer(this.solidAttrPos, 2, gl.FLOAT, false, 0, 0);

    gl.uniform2f(this.solidLoc['uStageSize'], 480, 360);
    gl.uniform2f(this.solidLoc['uCameraPos'], cam.x, cam.y);
    gl.uniform1f(this.solidLoc['uCameraZoom'], camZoom);
    gl.uniform2f(this.solidLoc['uCameraShake'], shakeX, -shakeY);
    gl.uniform1f(this.solidLoc['uIgnoreCamera'], ignoreCam ? 1 : 0);
    gl.uniform4f(this.solidLoc['uColor'], rgba[0], rgba[1], rgba[2], rgba[3]);

    gl.drawArrays(mode, 0, verts.length / 2);
  }

  private drawSolidRect(
    cx: number,
    cy: number,
    w: number,
    h: number,
    rgba: [number, number, number, number],
    ignoreCam: boolean,
    cam: CameraState,
    camZoom: number,
    shakeX: number,
    shakeY: number,
  ): void {
    const hw = w / 2;
    const hh = h / 2;
    const verts = new Float32Array([
      cx - hw, cy + hh,
      cx + hw, cy + hh,
      cx - hw, cy - hh,
      cx + hw, cy - hh,
    ]);
    this.drawSolidVertices(this.gl.TRIANGLE_STRIP, verts, rgba, ignoreCam, cam, camZoom, shakeX, shakeY);
  }

  private drawSolidSegment(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    size: number,
    rgba: [number, number, number, number],
    cam: CameraState,
    camZoom: number,
    shakeX: number,
    shakeY: number,
  ): void {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    const halfW = Math.max(0.5, size / 2);
    if (len < 0.01) {
      this.drawSolidDisc(x1, y1, halfW, rgba, cam, camZoom, shakeX, shakeY);
      return;
    }
    const nx = (-dy / len) * halfW;
    const ny = (dx / len) * halfW;
    const verts = new Float32Array([
      x1 + nx, y1 + ny,
      x1 - nx, y1 - ny,
      x2 + nx, y2 + ny,
      x2 - nx, y2 - ny,
    ]);
    this.drawSolidVertices(this.gl.TRIANGLE_STRIP, verts, rgba, false, cam, camZoom, shakeX, shakeY);
  }

  private drawSolidDisc(
    cx: number,
    cy: number,
    radius: number,
    rgba: [number, number, number, number],
    cam: CameraState,
    camZoom: number,
    shakeX: number,
    shakeY: number,
  ): void {
    const segs = 16;
    const verts = new Float32Array((segs + 2) * 2);
    verts[0] = cx;
    verts[1] = cy;
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      verts[(i + 1) * 2] = cx + Math.cos(a) * radius;
      verts[(i + 1) * 2 + 1] = cy + Math.sin(a) * radius;
    }
    this.drawSolidVertices(this.gl.TRIANGLE_FAN, verts, rgba, false, cam, camZoom, shakeX, shakeY);
  }

  private drawSolidCircleRing(
    cx: number,
    cy: number,
    radius: number,
    thickness: number,
    rgba: [number, number, number, number],
    cam: CameraState,
    camZoom: number,
    shakeX: number,
    shakeY: number,
  ): void {
    const segs = 32;
    const rIn = Math.max(0.5, radius - thickness / 2);
    const rOut = radius + thickness / 2;
    const verts = new Float32Array((segs + 1) * 4);
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const cosA = Math.cos(a);
      const sinA = Math.sin(a);
      verts[i * 4] = cx + cosA * rOut;
      verts[i * 4 + 1] = cy + sinA * rOut;
      verts[i * 4 + 2] = cx + cosA * rIn;
      verts[i * 4 + 3] = cy + sinA * rIn;
    }
    this.drawSolidVertices(this.gl.TRIANGLE_STRIP, verts, rgba, false, cam, camZoom, shakeX, shakeY);
  }

  private drawStageGrid(
    W: number,
    H: number,
    minorRgba: [number, number, number, number],
    majorRgba: [number, number, number, number],
  ): void {
    const dummyCam: CameraState = {
      x: 0,
      y: 0,
      zoom: 100,
      followTarget: null,
      shakeIntensity: 0,
      videoEnabled: false,
      videoFlipped: false,
      videoTransparency: 50,
      motionLevel: 0,
    };
    const lines: number[] = [];
    for (let gx = -180; gx <= 180; gx += 60) {
      if (gx === 0) continue;
      lines.push(gx, -H / 2, gx, H / 2);
    }
    for (let gy = -120; gy <= 120; gy += 60) {
      if (gy === 0) continue;
      lines.push(-W / 2, gy, W / 2, gy);
    }
    this.drawSolidVertices(this.gl.LINES, new Float32Array(lines), minorRgba, true, dummyCam, 1, 0, 0);
    const axes = new Float32Array([0, -H / 2, 0, H / 2, -W / 2, 0, W / 2, 0]);
    this.drawSolidVertices(this.gl.LINES, axes, majorRgba, true, dummyCam, 1, 0, 0);
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    const gl = this.gl;
    for (const entry of this.textures.values()) {
      gl.deleteTexture(entry.texture);
    }
    this.textures.clear();
    if (this.videoTex) gl.deleteTexture(this.videoTex);
    gl.deleteBuffer(this.quadPosBuf);
    gl.deleteBuffer(this.quadUvBuf);
    gl.deleteBuffer(this.dynBuf);
    gl.deleteProgram(this.texProg);
    gl.deleteProgram(this.solidProg);
  }
}
