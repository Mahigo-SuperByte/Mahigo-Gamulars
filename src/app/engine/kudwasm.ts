import {KudWasmLogEntry, KudWasmSnapshot} from './types';

/**
 * Hand-assembled valid WebAssembly binary (MVP 1.0) containing:
 * - Memory (1 page = 64 KiB, exported as "memory")
 * - add(i32, i32) -> i32
 * - sub(i32, i32) -> i32
 * - mul(i32, i32) -> i32
 * - distSq(i32, i32) -> i32  (dx*dx + dy*dy)
 * - clamp(i32, i32, i32) -> i32 (val, min, max)
 * - fib(i32) -> i32 (iterative Fibonacci for deterministic benchmark)
 */
export function buildKudWasmBinary(): Uint8Array {
  // Helper to encode unsigned LEB128
  const uleb = (n: number): number[] => {
    const out: number[] = [];
    let val = n >>> 0;
    do {
      let b = val & 0x7f;
      val >>>= 7;
      if (val !== 0) b |= 0x80;
      out.push(b);
    } while (val !== 0);
    return out;
  };

  const strBytes = (s: string): number[] => {
    const bytes = Array.from(new TextEncoder().encode(s));
    return [...uleb(bytes.length), ...bytes];
  };

  const section = (id: number, body: number[]): number[] => [
    id,
    ...uleb(body.length),
    ...body,
  ];

  // Type section (id 1):
  // 0: (i32, i32) -> i32
  // 1: (i32, i32, i32) -> i32
  // 2: (i32) -> i32
  const typeSection = section(1, [
    3,
    0x60, 2, 0x7f, 0x7f, 1, 0x7f,
    0x60, 3, 0x7f, 0x7f, 0x7f, 1, 0x7f,
    0x60, 1, 0x7f, 1, 0x7f,
  ]);

  // Function section (id 3): 6 functions -> [0, 0, 0, 0, 1, 2]
  const funcSection = section(3, [6, 0, 0, 0, 0, 1, 2]);

  // Memory section (id 5): 1 memory, min 1 page (64 KiB)
  const memSection = section(5, [1, 0x00, 1]);

  // Export section (id 7): memory + 6 functions
  const exportSection = section(7, [
    7,
    ...strBytes('memory'), 0x02, 0,
    ...strBytes('add'), 0x00, 0,
    ...strBytes('sub'), 0x00, 1,
    ...strBytes('mul'), 0x00, 2,
    ...strBytes('distSq'), 0x00, 3,
    ...strBytes('clamp'), 0x00, 4,
    ...strBytes('fib'), 0x00, 5,
  ]);

  const codeBody = (locals: number[], instrs: number[]): number[] => {
    const body = [...locals, ...instrs, 0x0b];
    return [...uleb(body.length), ...body];
  };

  // fn 0: add(a, b) = local.get 0, local.get 1, i32.add
  const fnAdd = codeBody([0], [0x20, 0, 0x20, 1, 0x6a]);
  // fn 1: sub(a, b) = local.get 0, local.get 1, i32.sub
  const fnSub = codeBody([0], [0x20, 0, 0x20, 1, 0x6b]);
  // fn 2: mul(a, b) = local.get 0, local.get 1, i32.mul
  const fnMul = codeBody([0], [0x20, 0, 0x20, 1, 0x6c]);
  // fn 3: distSq(dx, dy) = dx*dx + dy*dy
  const fnDistSq = codeBody(
    [0],
    [
      0x20, 0, 0x20, 0, 0x6c,
      0x20, 1, 0x20, 1, 0x6c,
      0x6a,
    ],
  );
  // fn 4: clamp(val, min, max):
  // if val < min -> min; else if val > max -> max; else val
  const fnClamp = codeBody(
    [0],
    [
      0x20, 0, 0x20, 1, 0x48, // i32.lt_s(val, min)
      0x04, 0x7f,             // if (result i32)
      0x20, 1,                //   min
      0x05,                   // else
      0x20, 0, 0x20, 2, 0x4a, //   i32.gt_s(val, max)
      0x04, 0x7f,             //   if (result i32)
      0x20, 2,                //     max
      0x05,                   //   else
      0x20, 0,                //     val
      0x0b,                   //   end
      0x0b,                   // end
    ],
  );
  // fn 5: fib(n): iterative with 3 i32 locals (a=1, b=2, t=3), param n=0
  // if n <= 0 -> 0
  // a = 0, b = 1, i = n
  // loop while i > 0: t = a + b; a = b; b = t; i = i - 1
  // return a
  const fnFib = codeBody(
    [1, 3, 0x7f], // 1 group of 3 i32 locals: local 1 (a), local 2 (b), local 3 (t)
    [
      0x20, 0, 0x41, 0, 0x4c, // n <= 0
      0x04, 0x7f,
      0x41, 0,
      0x05,
      0x41, 0, 0x21, 1,       // a = 0
      0x41, 1, 0x21, 2,       // b = 1
      0x03, 0x40,             // loop
      0x20, 0, 0x41, 0, 0x4a, // n > 0
      0x04, 0x40,
      0x20, 1, 0x20, 2, 0x6a, 0x21, 3, // t = a + b
      0x20, 2, 0x21, 1,                // a = b
      0x20, 3, 0x21, 2,                // b = t
      0x20, 0, 0x41, 1, 0x6b, 0x21, 0, // n = n - 1
      0x0c, 1,                         // br 1 (loop)
      0x0b,
      0x0b,
      0x20, 1,                // return a
      0x0b,
    ],
  );

  const codeSection = section(10, [
    6,
    ...fnAdd,
    ...fnSub,
    ...fnMul,
    ...fnDistSq,
    ...fnClamp,
    ...fnFib,
  ]);

  return new Uint8Array([
    0x00, 0x61, 0x73, 0x6d, // \0asm
    0x01, 0x00, 0x00, 0x00, // version 1
    ...typeSection,
    ...funcSection,
    ...memSection,
    ...exportSection,
    ...codeSection,
  ]);
}

interface WasmExports {
  memory: WebAssembly.Memory;
  add: (a: number, b: number) => number;
  sub: (a: number, b: number) => number;
  mul: (a: number, b: number) => number;
  distSq: (dx: number, dy: number) => number;
  clamp: (val: number, min: number, max: number) => number;
  fib: (n: number) => number;
}

export class KudWasmEngine {
  private instance: WebAssembly.Instance | null = null;
  private exports: WasmExports | null = null;
  private fallbackMem = new ArrayBuffer(65536);
  private initialized = false;
  private pausedAtBreakpoint: string | null = null;
  private lastCall = 'none';
  private lastResult = 0;
  private opcodesExecuted = 0;
  private frameTimeMs = 0;
  private watchVars = new Set<string>(['score']);
  private logs: KudWasmLogEntry[] = [];
  private nextLogId = 1;

  async init(): Promise<boolean> {
    if (this.initialized && this.exports) return true;
    try {
      const bytes = buildKudWasmBinary();
      const buffer = new ArrayBuffer(bytes.byteLength);
      new Uint8Array(buffer).set(bytes);
      const instantiated = await WebAssembly.instantiate(buffer, {});
      this.instance = instantiated.instance;
      this.exports = instantiated.instance.exports as unknown as WasmExports;
      this.initialized = true;
      this.addLog('wasm', 'KudWasm WebAssembly module compiled (64 KiB linear memory, 6 exports)');
      return true;
    } catch (err) {
      this.initialized = true;
      this.addLog('error', `WebAssembly fallback active: ${err instanceof Error ? err.message : String(err)}`);
      return false;
    }
  }

  initSync(): void {
    if (this.initialized && this.exports) return;
    try {
      const bytes = buildKudWasmBinary();
      const buffer = new ArrayBuffer(bytes.byteLength);
      new Uint8Array(buffer).set(bytes);
      const mod = new WebAssembly.Module(buffer);
      this.instance = new WebAssembly.Instance(mod, {});
      this.exports = this.instance.exports as unknown as WasmExports;
      this.initialized = true;
      this.addLog('wasm', 'KudWasm WebAssembly module compiled synchronously');
    } catch {
      this.initialized = true;
    }
  }

  private getBuffer(): ArrayBuffer {
    if (this.exports?.memory) {
      return this.exports.memory.buffer;
    }
    return this.fallbackMem;
  }

  writeI32(byteOffset: number, value: number): void {
    this.ensureReady();
    const aligned = Math.max(0, Math.min(65532, (Math.floor(byteOffset) >> 2) << 2));
    const view = new DataView(this.getBuffer());
    view.setInt32(aligned, value | 0, true);
    this.lastCall = `mem.i32[${aligned}] = ${value | 0}`;
    this.lastResult = value | 0;
  }

  readI32(byteOffset: number): number {
    this.ensureReady();
    const aligned = Math.max(0, Math.min(65532, (Math.floor(byteOffset) >> 2) << 2));
    const view = new DataView(this.getBuffer());
    const val = view.getInt32(aligned, true);
    this.lastCall = `mem.i32[${aligned}]`;
    this.lastResult = val;
    return val;
  }

  call(op: 'add' | 'sub' | 'mul' | 'distSq' | 'fib' | 'clamp', a: number, b = 0, c = 100): number {
    this.ensureReady();
    const ia = Math.trunc(a);
    const ib = Math.trunc(b);
    const ic = Math.trunc(c);
    let result = 0;

    if (this.exports) {
      switch (op) {
        case 'add':
          result = this.exports.add(ia, ib);
          break;
        case 'sub':
          result = this.exports.sub(ia, ib);
          break;
        case 'mul':
          result = this.exports.mul(ia, ib);
          break;
        case 'distSq':
          result = this.exports.distSq(ia, ib);
          break;
        case 'clamp':
          result = this.exports.clamp(ia, ib, ic);
          break;
        case 'fib':
          result = this.exports.fib(Math.max(0, Math.min(45, ia)));
          break;
      }
    } else {
      switch (op) {
        case 'add':
          result = (ia + ib) | 0;
          break;
        case 'sub':
          result = (ia - ib) | 0;
          break;
        case 'mul':
          result = Math.imul(ia, ib);
          break;
        case 'distSq':
          result = (Math.imul(ia, ia) + Math.imul(ib, ib)) | 0;
          break;
        case 'clamp':
          result = Math.min(ic, Math.max(ib, ia));
          break;
        case 'fib': {
          let x = 0;
          let y = 1;
          for (let i = 0; i < Math.max(0, Math.min(45, ia)); i++) {
            const t = (x + y) | 0;
            x = y;
            y = t;
          }
          result = x;
          break;
        }
      }
    }

    this.lastCall = `${op}(${ia}${op === 'fib' ? '' : `, ${ib}`})`;
    this.lastResult = result;
    return result;
  }

  runBenchmark(iterations: number): number {
    this.ensureReady();
    const count = Math.max(1, Math.min(200000, Math.trunc(iterations)));
    const start = performance.now();
    let acc = 0;
    for (let i = 0; i < count; i++) {
      acc = this.exports ? this.exports.add(acc, i & 15) : (acc + (i & 15)) | 0;
    }
    const elapsed = Math.round((performance.now() - start) * 1000) / 1000;
    this.writeI32(0, acc);
    this.addLog('wasm', `Benchmark ${count} WASM calls completed in ${elapsed} ms (sum=${acc})`);
    return elapsed;
  }

  memorySizeBytes(): number {
    return this.getBuffer().byteLength;
  }

  triggerBreakpoint(label: string, spriteName?: string): void {
    this.pausedAtBreakpoint = label || 'breakpoint';
    this.addLog('breakpoint', `Breakpoint hit: ${this.pausedAtBreakpoint}`, spriteName);
  }

  clearBreakpoint(): void {
    if (this.pausedAtBreakpoint) {
      this.addLog('info', `Resumed from breakpoint: ${this.pausedAtBreakpoint}`);
    }
    this.pausedAtBreakpoint = null;
  }

  isPaused(): boolean {
    return this.pausedAtBreakpoint !== null;
  }

  watchVariable(name: string): void {
    if (name.trim()) {
      this.watchVars.add(name.trim());
    }
  }

  getWatchNames(): string[] {
    return Array.from(this.watchVars);
  }

  assertCondition(cond: boolean, message: string, spriteName?: string): void {
    if (!cond) {
      this.addLog('assert', `ASSERT FAILED: ${message}`, spriteName);
    }
  }

  addLog(level: KudWasmLogEntry['level'], message: string, spriteName?: string): void {
    const now = new Date();
    const timestamp = now.toTimeString().slice(0, 8);
    this.logs.unshift({
      id: this.nextLogId++,
      timestamp,
      level,
      message,
      spriteName,
    });
    if (this.logs.length > 80) {
      this.logs.length = 80;
    }
  }

  clearLogs(): void {
    this.logs = [];
  }

  recordTelemetry(opcodes: number, frameTimeMs: number): void {
    this.opcodesExecuted = opcodes;
    this.frameTimeMs = Math.round(frameTimeMs * 100) / 100;
  }

  resetRuntimeState(): void {
    this.pausedAtBreakpoint = null;
    this.opcodesExecuted = 0;
    this.frameTimeMs = 0;
  }

  inspectMemoryHex(startByte = 0, byteCount = 64): {offset: string; hex: string; ascii: string}[] {
    const bytes = new Uint8Array(this.getBuffer());
    const rows: {offset: string; hex: string; ascii: string}[] = [];
    const safeStart = Math.max(0, Math.min(bytes.length - 16, startByte));
    for (let off = safeStart; off < safeStart + byteCount && off < bytes.length; off += 8) {
      const slice = bytes.slice(off, off + 8);
      const hex = Array.from(slice)
        .map((b) => b.toString(16).padStart(2, '0'))
        .join(' ');
      const ascii = Array.from(slice)
        .map((b) => (b >= 32 && b <= 126 ? String.fromCharCode(b) : '.'))
        .join('');
      rows.push({
        offset: '0x' + off.toString(16).padStart(4, '0'),
        hex,
        ascii,
      });
    }
    return rows;
  }

  getSnapshot(variableMap: Record<string, string | number>): KudWasmSnapshot {
    const watchValues: Record<string, string | number> = {};
    for (const key of this.watchVars) {
      watchValues[key] = variableMap[key] ?? '(unset)';
    }
    return {
      initialized: this.initialized,
      pausedAtBreakpoint: this.pausedAtBreakpoint,
      lastCall: this.lastCall,
      lastResult: this.lastResult,
      memoryBytes: this.memorySizeBytes(),
      opcodesExecuted: this.opcodesExecuted,
      frameTimeMs: this.frameTimeMs,
      memoryHex: this.inspectMemoryHex(0, 64),
      watchValues,
      logs: [...this.logs],
    };
  }

  private ensureReady(): void {
    if (!this.initialized) {
      this.initSync();
    }
  }
}
