import {Simple3DCamera, Simple3DObject, Simple3DShape} from './types';

export interface Projected3DTriangle {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  x3: number;
  y3: number;
  depth: number;
  rgba: [number, number, number, number];
  cssRgba: string;
}

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface RawTri {
  a: Vec3;
  b: Vec3;
  c: Vec3;
  color: string;
  alpha?: number;
}

function parseHexRgb(color: string): [number, number, number] {
  const clean = color.trim();
  const full = /^#?([0-9a-f]{6})$/i.exec(clean);
  if (full) {
    const h = full[1];
    return [
      parseInt(h.slice(0, 2), 16) / 255,
      parseInt(h.slice(2, 4), 16) / 255,
      parseInt(h.slice(4, 6), 16) / 255,
    ];
  }
  const short = /^#?([0-9a-f]{3})$/i.exec(clean);
  if (short) {
    const h = short[1];
    return [
      parseInt(h[0] + h[0], 16) / 255,
      parseInt(h[1] + h[1], 16) / 255,
      parseInt(h[2] + h[2], 16) / 255,
    ];
  }
  return [0.145, 0.388, 0.922];
}

function addQuad(out: RawTri[], p0: Vec3, p1: Vec3, p2: Vec3, p3: Vec3, color: string, alpha = 1): void {
  out.push({a: p0, b: p1, c: p2, color, alpha});
  out.push({a: p0, b: p2, c: p3, color, alpha});
}

function buildBoxTris(cx: number, cy: number, cz: number, hw: number, hh: number, hd: number, color: string): RawTri[] {
  const out: RawTri[] = [];
  const p000 = {x: cx - hw, y: cy - hh, z: cz - hd};
  const p001 = {x: cx - hw, y: cy - hh, z: cz + hd};
  const p010 = {x: cx - hw, y: cy + hh, z: cz - hd};
  const p011 = {x: cx - hw, y: cy + hh, z: cz + hd};
  const p100 = {x: cx + hw, y: cy - hh, z: cz - hd};
  const p101 = {x: cx + hw, y: cy - hh, z: cz + hd};
  const p110 = {x: cx + hw, y: cy + hh, z: cz - hd};
  const p111 = {x: cx + hw, y: cy + hh, z: cz + hd};

  addQuad(out, p001, p101, p111, p011, color); // Front
  addQuad(out, p100, p000, p010, p110, color); // Back
  addQuad(out, p011, p111, p110, p010, color); // Top
  addQuad(out, p000, p100, p101, p001, color); // Bottom
  addQuad(out, p101, p100, p110, p111, color); // Right
  addQuad(out, p000, p001, p011, p010, color); // Left
  return out;
}

function buildConeOrPyramidTris(
  cx: number,
  cy: number,
  cz: number,
  radius: number,
  height: number,
  sides: number,
  color: string,
): RawTri[] {
  const out: RawTri[] = [];
  const apex: Vec3 = {x: cx, y: cy + height / 2, z: cz};
  const baseCenter: Vec3 = {x: cx, y: cy - height / 2, z: cz};
  const ring: Vec3[] = [];
  for (let i = 0; i < sides; i++) {
    const a = (i / sides) * Math.PI * 2 + Math.PI / 4;
    ring.push({x: cx + Math.cos(a) * radius, y: cy - height / 2, z: cz + Math.sin(a) * radius});
  }
  for (let i = 0; i < sides; i++) {
    const p1 = ring[i];
    const p2 = ring[(i + 1) % sides];
    out.push({a: p1, b: p2, c: apex, color});
    out.push({a: baseCenter, b: p2, c: p1, color});
  }
  return out;
}

function buildBallTris(radius: number, color: string): RawTri[] {
  const out: RawTri[] = [];
  const latSteps = 6;
  const lonSteps = 10;
  const pt = (latIdx: number, lonIdx: number): Vec3 => {
    const theta = (latIdx / latSteps) * Math.PI;
    const phi = (lonIdx / lonSteps) * Math.PI * 2;
    return {
      x: radius * Math.sin(theta) * Math.cos(phi),
      y: radius * Math.cos(theta),
      z: radius * Math.sin(theta) * Math.sin(phi),
    };
  };
  for (let i = 0; i < latSteps; i++) {
    for (let j = 0; j < lonSteps; j++) {
      const p00 = pt(i, j);
      const p10 = pt(i + 1, j);
      const p11 = pt(i + 1, j + 1);
      const p01 = pt(i, j + 1);
      if (i > 0) out.push({a: p00, b: p10, c: p01, color});
      if (i < latSteps - 1) out.push({a: p01, b: p10, c: p11, color});
    }
  }
  return out;
}

function buildDonutTris(majorR: number, minorR: number, color: string): RawTri[] {
  const out: RawTri[] = [];
  const uSegs = 12;
  const vSegs = 8;
  const pt = (u: number, v: number): Vec3 => {
    const ua = (u / uSegs) * Math.PI * 2;
    const va = (v / vSegs) * Math.PI * 2;
    const r = majorR + minorR * Math.cos(va);
    return {
      x: r * Math.cos(ua),
      y: minorR * Math.sin(va),
      z: r * Math.sin(ua),
    };
  };
  for (let u = 0; u < uSegs; u++) {
    for (let v = 0; v < vSegs; v++) {
      addQuad(out, pt(u, v), pt(u + 1, v), pt(u + 1, v + 1), pt(u, v + 1), color);
    }
  }
  return out;
}

export function buildShapeLocalMesh(shape: Simple3DShape, color: string): RawTri[] {
  switch (shape) {
    case 'ball':
      return buildBallTris(28, color);
    case 'cone':
      return buildConeOrPyramidTris(0, 0, 0, 26, 54, 12, color);
    case 'pyramid':
      return buildConeOrPyramidTris(0, 0, 0, 28, 52, 4, color);
    case 'donut':
      return buildDonutTris(22, 10, color);
    case 'house':
      return [
        ...buildBoxTris(0, -10, 0, 24, 18, 22, color),
        ...buildConeOrPyramidTris(0, 21, 0, 32, 28, 4, '#EF4444'),
        ...buildBoxTris(0, -17, 22.5, 6, 11, 2, '#0F294D'),
      ];
    case 'tree':
      return [
        ...buildBoxTris(0, -18, 0, 7, 14, 7, '#92400E'),
        ...buildConeOrPyramidTris(0, 6, 0, 24, 34, 8, color),
        ...buildConeOrPyramidTris(0, 24, 0, 17, 26, 8, color),
      ];
    case 'box':
    default:
      return buildBoxTris(0, 0, 0, 24, 24, 24, color);
  }
}

function rotatePoint(p: Vec3, rotXDeg: number, rotYDeg: number): Vec3 {
  const ry = (rotYDeg * Math.PI) / 180;
  const rx = (rotXDeg * Math.PI) / 180;
  const cosY = Math.cos(ry);
  const sinY = Math.sin(ry);
  const x1 = p.x * cosY + p.z * sinY;
  const z1 = -p.x * sinY + p.z * cosY;

  const cosX = Math.cos(rx);
  const sinX = Math.sin(rx);
  const y2 = p.y * cosX - z1 * sinX;
  const z2 = p.y * sinX + z1 * cosX;
  return {x: x1, y: y2, z: z2};
}

/**
 * Projects a Simple3D scene into shaded screen-space / Scratch-stage-space triangles
 * ready for both GamuloryWebGLRenderer and Canvas2D fallback.
 */
export function projectSimple3DScene(
  camera: Simple3DCamera,
  objects: Simple3DObject[],
): Projected3DTriangle[] {
  if (!camera.enabled) return [];

  const allTris: RawTri[] = [];

  // Ground reference tiles when 3D world is turned on so depth & motion feel tangible to kids
  const tileSize = 40;
  for (let gx = -2; gx < 2; gx++) {
    for (let gz = -2; gz < 2; gz++) {
      const x0 = gx * tileSize;
      const x1 = x0 + tileSize;
      const z0 = gz * tileSize;
      const z1 = z0 + tileSize;
      const isEven = (gx + gz) % 2 === 0;
      const tileColor = isEven ? '#BFDBFE' : '#DBEAFE';
      addQuad(
        allTris,
        {x: x0, y: -38, z: z0},
        {x: x1, y: -38, z: z0},
        {x: x1, y: -38, z: z1},
        {x: x0, y: -38, z: z1},
        tileColor,
        0.55,
      );
    }
  }

  for (const obj of objects) {
    const scale = Math.max(0.1, obj.size / 100);
    const localTris = buildShapeLocalMesh(obj.shape, obj.color);
    for (const tri of localTris) {
      const ta = rotatePoint(tri.a, obj.rotX, obj.rotY);
      const tb = rotatePoint(tri.b, obj.rotX, obj.rotY);
      const tc = rotatePoint(tri.c, obj.rotX, obj.rotY);
      allTris.push({
        a: {x: ta.x * scale + obj.x, y: ta.y * scale + obj.y, z: ta.z * scale + obj.z},
        b: {x: tb.x * scale + obj.x, y: tb.y * scale + obj.y, z: tb.z * scale + obj.z},
        c: {x: tc.x * scale + obj.x, y: tc.y * scale + obj.y, z: tc.z * scale + obj.z},
        color: tri.color,
        alpha: tri.alpha ?? 1,
      });
    }
  }

  // Camera orbital transform
  const camYaw = (camera.spin * Math.PI) / 180;
  const cosYaw = Math.cos(camYaw);
  const sinYaw = Math.sin(camYaw);
  const camFar = Math.max(80, camera.far);
  const pitch = Math.atan2(camera.height, camFar);
  const cosPitch = Math.cos(pitch);
  const sinPitch = Math.sin(pitch);

  const toCamSpace = (p: Vec3): Vec3 => {
    const rx = p.x * cosYaw - p.z * sinYaw;
    const rz = p.x * sinYaw + p.z * cosYaw;
    const ry = p.y - camera.height * 0.35;
    const py = ry * cosPitch + rz * sinPitch;
    const pz = -ry * sinPitch + rz * cosPitch + camFar;
    return {x: rx, y: py, z: pz};
  };

  const lightDir = {x: 0.42, y: 0.78, z: -0.46};
  const lightLen = Math.hypot(lightDir.x, lightDir.y, lightDir.z);
  const lx = lightDir.x / lightLen;
  const ly = lightDir.y / lightLen;
  const lz = lightDir.z / lightLen;

  const focal = 340;
  const projected: Projected3DTriangle[] = [];

  for (const tri of allTris) {
    const ca = toCamSpace(tri.a);
    const cb = toCamSpace(tri.b);
    const cc = toCamSpace(tri.c);
    if (ca.z <= 20 || cb.z <= 20 || cc.z <= 20) continue;

    // Face normal in world space for directional shading
    const u = {x: tri.b.x - tri.a.x, y: tri.b.y - tri.a.y, z: tri.b.z - tri.a.z};
    const v = {x: tri.c.x - tri.a.x, y: tri.c.y - tri.a.y, z: tri.c.z - tri.a.z};
    const nx = u.y * v.z - u.z * v.y;
    const ny = u.z * v.x - u.x * v.z;
    const nz = u.x * v.y - u.y * v.x;
    const nLen = Math.hypot(nx, ny, nz) || 1;
    const dot = Math.max(0, (nx / nLen) * lx + (ny / nLen) * ly + (nz / nLen) * lz);
    const shade = 0.56 + dot * 0.44;

    const sx1 = (ca.x * focal) / ca.z;
    const sy1 = (ca.y * focal) / ca.z;
    const sx2 = (cb.x * focal) / cb.z;
    const sy2 = (cb.y * focal) / cb.z;
    const sx3 = (cc.x * focal) / cc.z;
    const sy3 = (cc.y * focal) / cc.z;

    const [r, g, b] = parseHexRgb(tri.color);
    const sr = Math.min(1, r * shade);
    const sg = Math.min(1, g * shade);
    const sb = Math.min(1, b * shade);
    const alpha = tri.alpha ?? 1;

    projected.push({
      x1: sx1,
      y1: sy1,
      x2: sx2,
      y2: sy2,
      x3: sx3,
      y3: sy3,
      depth: (ca.z + cb.z + cc.z) / 3,
      rgba: [sr, sg, sb, alpha],
      cssRgba: `rgba(${Math.round(sr * 255)}, ${Math.round(sg * 255)}, ${Math.round(sb * 255)}, ${alpha})`,
    });
  }

  projected.sort((a, b) => b.depth - a.depth);
  return projected;
}
