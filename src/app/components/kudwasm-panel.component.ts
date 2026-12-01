import {ChangeDetectionStrategy, Component, inject} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {StudioService} from '../services/studio.service';

@Component({
  selector: 'app-kudwasm-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule],
  template: `
    <div class="bg-white rounded-xl border border-[#D6E4FF] p-5 space-y-5 h-full overflow-y-auto">
      <!-- Header & Controls -->
      <div class="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#EFF6FF]">
        <div>
          <h2 class="font-display font-bold text-lg text-[#0F294D]">
            Kusum Debug (KudWasm — WebAssembly Debugger)
          </h2>
          <p class="text-xs text-[#47648E]">
            Live 64 KiB WebAssembly linear memory inspector, breakpoints, watch variables, and opcode profiler.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <button
            type="button"
            (click)="initModule()"
            class="px-3 py-1.5 rounded-lg bg-[#1E3A8A] hover:bg-[#1E40AF] text-white text-xs font-bold cursor-pointer whitespace-nowrap"
          >
            Init WASM
          </button>
          <button
            type="button"
            (click)="runBench()"
            class="px-3 py-1.5 rounded-lg bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#BFDBFE] text-[#1D4ED8] text-xs font-bold cursor-pointer whitespace-nowrap"
          >
            Run 10k Benchmark
          </button>
          @if (snap().pausedAtBreakpoint) {
            <button
              type="button"
              (click)="resume()"
              class="px-3 py-1.5 rounded-lg bg-[#2563EB] text-white text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              Resume
            </button>
            <button
              type="button"
              (click)="step()"
              class="px-3 py-1.5 rounded-lg bg-white border border-[#BFDBFE] text-[#1D4ED8] text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              Step Block
            </button>
          }
        </div>
      </div>

      <!-- Breakpoint Banner -->
      @if (snap().pausedAtBreakpoint; as bp) {
        <div class="p-3 rounded-lg bg-[#DBEAFE] border border-[#2563EB] flex items-center justify-between gap-3 text-xs font-semibold text-[#0F294D]">
          <span>Paused at breakpoint: {{ bp }}</span>
          <button
            type="button"
            (click)="resume()"
            class="px-3 py-1 rounded-md bg-[#2563EB] text-white font-bold cursor-pointer"
          >
            Continue
          </button>
        </div>
      }

      <!-- Metrics Strip -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div class="p-3 rounded-lg bg-[#F8FBFF] border border-[#D6E4FF]">
          <div class="text-[11px] font-semibold text-[#47648E]">Linear Memory</div>
          <div class="font-mono font-bold text-base text-[#0F294D] tabular-nums">
            {{ snap().memoryBytes }} B
          </div>
        </div>
        <div class="p-3 rounded-lg bg-[#F8FBFF] border border-[#D6E4FF]">
          <div class="text-[11px] font-semibold text-[#47648E]">Opcodes / Frame</div>
          <div class="font-mono font-bold text-base text-[#1D4ED8] tabular-nums">
            {{ snap().opcodesExecuted }}
          </div>
        </div>
        <div class="p-3 rounded-lg bg-[#F8FBFF] border border-[#D6E4FF]">
          <div class="text-[11px] font-semibold text-[#47648E]">Frame Time</div>
          <div class="font-mono font-bold text-base text-[#0F294D] tabular-nums">
            {{ snap().frameTimeMs }} ms
          </div>
        </div>
        <div class="p-3 rounded-lg bg-[#F8FBFF] border border-[#D6E4FF]">
          <div class="text-[11px] font-semibold text-[#47648E]">Last WASM Call</div>
          <div class="font-mono font-bold text-sm text-[#1E3A8A] truncate tabular-nums">
            {{ snap().lastCall }} = {{ snap().lastResult }}
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <!-- Linear Memory Hex Inspector + Writer -->
        <div class="rounded-xl border border-[#D6E4FF] p-4 space-y-3 bg-[#F8FBFF]">
          <div class="flex items-center justify-between">
            <h3 class="font-display font-bold text-sm text-[#0F294D]">
              WASM Linear Memory (0x0000 – 0x003F)
            </h3>
          </div>

          <form (ngSubmit)="writeMemory()" class="flex flex-wrap items-center gap-2 text-xs">
            <label class="flex items-center gap-1">
              <span class="text-[#47648E] font-medium">Addr:</span>
              <input
                type="number"
                [(ngModel)]="writeAddr"
                name="writeAddr"
                step="4"
                min="0"
                max="65532"
                class="w-16 px-2 py-1 rounded border border-[#BFDBFE] bg-white font-mono tabular-nums"
              />
            </label>
            <label class="flex items-center gap-1">
              <span class="text-[#47648E] font-medium">i32:</span>
              <input
                type="number"
                [(ngModel)]="writeVal"
                name="writeVal"
                class="w-20 px-2 py-1 rounded border border-[#BFDBFE] bg-white font-mono tabular-nums"
              />
            </label>
            <button
              type="submit"
              class="px-3 py-1 rounded bg-[#2563EB] text-white font-bold cursor-pointer"
            >
              Write Memory
            </button>
          </form>

          <div class="bg-[#0F294D] text-[#EFF6FF] rounded-lg p-3 font-mono text-[11px] leading-relaxed overflow-x-auto">
            @for (row of snap().memoryHex; track row.offset) {
              <div class="flex gap-4 whitespace-nowrap tabular-nums">
                <span class="text-[#93C5FD]">{{ row.offset }}</span>
                <span class="flex-1">{{ row.hex }}</span>
                <span class="text-[#BFDBFE]">{{ row.ascii }}</span>
              </div>
            }
          </div>
        </div>

        <!-- Watch Variables & Debug Log -->
        <div class="space-y-4">
          <div class="rounded-xl border border-[#D6E4FF] p-4 space-y-2 bg-[#F8FBFF]">
            <div class="flex items-center justify-between gap-2">
              <h3 class="font-display font-bold text-sm text-[#0F294D]">Watch Variables</h3>
              <form (ngSubmit)="addWatch()" class="flex items-center gap-1.5">
                <input
                  type="text"
                  [(ngModel)]="watchInput"
                  name="watchInput"
                  placeholder="var name"
                  aria-label="Add watch variable"
                  class="w-24 px-2 py-1 text-xs rounded border border-[#BFDBFE] bg-white"
                />
                <button
                  type="submit"
                  class="px-2.5 py-1 text-xs font-bold rounded bg-[#2563EB] text-white cursor-pointer"
                >
                  Watch
                </button>
              </form>
            </div>

            <div class="divide-y divide-[#D6E4FF] text-xs">
              @for (entry of watchEntries(); track entry[0]) {
                <div class="py-1.5 flex items-center justify-between font-mono">
                  <span class="text-[#33517A] font-semibold">{{ entry[0] }}</span>
                  <span class="text-[#1D4ED8] font-bold tabular-nums">{{ entry[1] }}</span>
                </div>
              }
            </div>
          </div>

          <div class="rounded-xl border border-[#D6E4FF] p-4 space-y-2 bg-[#F8FBFF]">
            <div class="flex items-center justify-between">
              <h3 class="font-display font-bold text-sm text-[#0F294D]">KudWasm Console</h3>
              <button
                type="button"
                (click)="clearLogs()"
                class="text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
              >
                Clear
              </button>
            </div>
            <div class="max-h-40 overflow-y-auto space-y-1 font-mono text-[11px]">
              @if (snap().logs.length === 0) {
                <p class="text-[#47648E]">No KudWasm logs yet. Run a script or click Init WASM.</p>
              } @else {
                @for (log of snap().logs; track log.id) {
                  <div class="p-1.5 rounded bg-white border border-[#D6E4FF] flex items-start gap-2">
                    <span class="text-[#47648E] shrink-0 tabular-nums">{{ log.timestamp }}</span>
                    <span class="font-bold text-[#1E3A8A] uppercase shrink-0">{{ log.level }}</span>
                    <span class="text-[#0F294D] break-words">{{ log.message }}</span>
                  </div>
                }
              }
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class KudWasmPanelComponent {
  readonly studio = inject(StudioService);
  readonly snap = this.studio.kudwasmSnapshot;

  writeAddr = 0;
  writeVal = 42;
  watchInput = '';

  watchEntries(): [string, string | number][] {
    return Object.entries(this.snap().watchValues);
  }

  async initModule(): Promise<void> {
    await this.studio.vm.kudwasm.init();
    this.studio.refreshSnapshots();
  }

  runBench(): void {
    this.studio.vm.kudwasm.runBenchmark(10000);
    this.studio.refreshSnapshots();
  }

  writeMemory(): void {
    this.studio.vm.kudwasm.writeI32(this.writeAddr, this.writeVal);
    this.studio.refreshSnapshots();
  }

  addWatch(): void {
    if (!this.watchInput.trim()) return;
    this.studio.vm.kudwasm.watchVariable(this.watchInput.trim());
    this.watchInput = '';
    this.studio.refreshSnapshots();
  }

  resume(): void {
    this.studio.vm.resumeFromBreakpoint();
    this.studio.refreshSnapshots();
  }

  step(): void {
    this.studio.vm.stepOneCycle();
    this.studio.refreshSnapshots();
  }

  clearLogs(): void {
    this.studio.vm.kudwasm.clearLogs();
    this.studio.refreshSnapshots();
  }
}
