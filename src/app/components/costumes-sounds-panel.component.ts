import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewChild,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import {DomSanitizer, SafeHtml} from '@angular/platform-browser';
import {MatIconModule} from '@angular/material/icon';
import {
  generateCustomWavBytes,
  getPresetSynthDefaults,
  svgToDataUrl,
} from '../engine/sprite-assets';
import {SoundAsset, SoundSynthConfig} from '../engine/types';
import {StudioService} from '../services/studio.service';

type ShapeKind = 'rect' | 'circle' | 'ellipse' | 'text' | 'polygon';

interface EditableShape {
  uid: number;
  tag: ShapeKind;
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rx: number;
  fill: string;
  stroke: string;
  strokeWidth: number;
  text: string;
  points: string;
}

@Component({
  selector: 'app-costumes-sounds-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatIconModule],
  template: `
    <div class="bg-white rounded-xl border border-[#D6E4FF] p-4 sm:p-5 h-full overflow-y-auto space-y-4">
      @if (target(); as t) {
        @if (mode() === 'costumes') {
          <!-- Costume Editor Header -->
          <div class="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFF6FF] pb-3">
            <div>
              <h2 class="font-display font-bold text-lg text-[#0F294D]">
                Costume Editor — {{ t.name }}
              </h2>
              <p class="text-xs text-[#47648E]">
                Add &amp; drag boxes, circles, stars, or text, or edit the raw SVG markup directly.
              </p>
            </div>

            <div class="flex flex-wrap items-center gap-2">
              <button
                type="button"
                (click)="addBlankCostume()"
                data-testid="add-costume-btn"
                class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold cursor-pointer"
              >
                <mat-icon class="text-[15px] !w-4 !h-4 leading-none">add</mat-icon>
                <span>New Costume</span>
              </button>

              <label
                data-testid="import-image-costume-btn"
                class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#BFDBFE] text-[#1D4ED8] text-xs font-semibold cursor-pointer"
              >
                <mat-icon class="text-[15px] !w-4 !h-4 leading-none">add_photo_alternate</mat-icon>
                <span>Import Image</span>
                <input
                  type="file"
                  accept=".png,.jpg,.jpeg,.webp,.gif,.bmp,.svg,image/*"
                  class="sr-only"
                  (change)="onUploadCostumeFile($event)"
                />
              </label>

              <button
                type="button"
                (click)="openAiCostumeModal()"
                data-testid="ai-generate-costume-btn"
                class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white text-xs font-bold cursor-pointer shadow-xs transition-all"
              >
                <mat-icon class="text-[15px] !w-4 !h-4 leading-none">auto_awesome</mat-icon>
                <span>AI Paint Costume</span>
              </button>
            </div>
          </div>

          <!-- Costume Strip -->
          <div class="flex items-center gap-2.5 overflow-x-auto pb-1">
            @for (c of t.costumes; track c.id; let idx = $index) {
              <div
                [class]="
                  'shrink-0 w-32 p-2 rounded-xl border text-left transition-colors ' +
                  (t.currentCostume === idx
                    ? 'bg-[#EFF6FF] border-[#2563EB] ring-1 ring-[#2563EB]'
                    : 'bg-white border-[#D6E4FF] hover:bg-[#F8FBFF]')
                "
              >
                <button
                  type="button"
                  (click)="selectCostume(idx)"
                  class="w-full flex flex-col items-center gap-1.5 cursor-pointer"
                >
                  <div class="w-full h-16 rounded-lg bg-[#F8FBFF] border border-[#EFF6FF] flex items-center justify-center p-1.5">
                    <img
                      [src]="c.dataUrl"
                      [alt]="c.name"
                      referrerpolicy="no-referrer"
                      class="max-h-full max-w-full object-contain"
                    />
                  </div>
                  <div class="w-full flex items-center justify-between text-[11px]">
                    <span class="font-bold text-[#0F294D] truncate">{{ idx + 1 }}. {{ c.name }}</span>
                    <span class="text-[#47648E] uppercase">{{ c.dataFormat }}</span>
                  </div>
                </button>
              </div>
            }
          </div>

          <!-- Active Costume Workspace -->
          @if (activeCostume(); as ac) {
            <div class="grid grid-cols-1 xl:grid-cols-12 gap-4">
              <!-- Visual SVG + Boxes Canvas -->
              <div class="xl:col-span-7 space-y-3">
                <div class="flex flex-wrap items-center justify-between gap-2 bg-[#F8FBFF] p-2.5 rounded-xl border border-[#D6E4FF]">
                  <div class="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      data-testid="add-box-shape-btn"
                      (click)="addShape('rect')"
                      class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white hover:bg-[#EFF6FF] border border-[#BFDBFE] text-xs font-bold text-[#0F294D] cursor-pointer"
                    >
                      <mat-icon class="text-[15px] !w-4 !h-4 leading-none text-[#2563EB]">crop_square</mat-icon>
                      <span>+ Box</span>
                    </button>
                    <button
                      type="button"
                      data-testid="add-circle-shape-btn"
                      (click)="addShape('circle')"
                      class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white hover:bg-[#EFF6FF] border border-[#BFDBFE] text-xs font-bold text-[#0F294D] cursor-pointer"
                    >
                      <mat-icon class="text-[15px] !w-4 !h-4 leading-none text-[#2563EB]">circle</mat-icon>
                      <span>+ Circle</span>
                    </button>
                    <button
                      type="button"
                      (click)="addShape('polygon')"
                      class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white hover:bg-[#EFF6FF] border border-[#BFDBFE] text-xs font-bold text-[#0F294D] cursor-pointer"
                    >
                      <mat-icon class="text-[15px] !w-4 !h-4 leading-none text-[#2563EB]">star</mat-icon>
                      <span>+ Star</span>
                    </button>
                    <button
                      type="button"
                      (click)="addShape('text')"
                      class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white hover:bg-[#EFF6FF] border border-[#BFDBFE] text-xs font-bold text-[#0F294D] cursor-pointer"
                    >
                      <mat-icon class="text-[15px] !w-4 !h-4 leading-none text-[#2563EB]">title</mat-icon>
                      <span>+ Text</span>
                    </button>
                  </div>

                  <div class="flex items-center gap-1.5">
                    <button
                      type="button"
                      [attr.aria-pressed]="costumeEditorTab() === 'boxes'"
                      (click)="costumeEditorTab.set('boxes')"
                      [class]="
                        'px-2.5 py-1 rounded-md text-xs font-bold cursor-pointer ' +
                        (costumeEditorTab() === 'boxes'
                          ? 'bg-[#2563EB] text-white'
                          : 'bg-white border border-[#BFDBFE] text-[#1D4ED8]')
                      "
                    >
                      Boxes &amp; Canvas
                    </button>
                    <button
                      type="button"
                      [attr.aria-pressed]="costumeEditorTab() === 'svg'"
                      (click)="costumeEditorTab.set('svg')"
                      [class]="
                        'px-2.5 py-1 rounded-md text-xs font-bold cursor-pointer ' +
                        (costumeEditorTab() === 'svg'
                          ? 'bg-[#2563EB] text-white'
                          : 'bg-white border border-[#BFDBFE] text-[#1D4ED8]')
                      "
                    >
                      Raw SVG Code
                    </button>
                  </div>
                </div>

                @if (costumeEditorTab() === 'boxes') {
                  <!-- Interactive SVG Artboard -->
                  <div class="rounded-xl border border-[#BFDBFE] bg-[#F8FBFF] p-3 flex flex-col items-center justify-center">
                    <div class="w-full flex items-center justify-between text-[11px] text-[#47648E] mb-2">
                      <span>Canvas: {{ viewBoxW() }} x {{ viewBoxH() }} px</span>
                      <span>Click a box/shape to select, drag to move</span>
                    </div>

                    <div
                      class="relative w-full max-w-[380px] aspect-square max-h-[300px] rounded-lg border border-[#D6E4FF] bg-white overflow-hidden select-none"
                      [style.background-image]="'radial-gradient(#DBEAFE 1px, transparent 1px)'"
                      [style.background-size]="'14px 14px'"
                    >
                      <svg
                        #editorSvg
                        [attr.viewBox]="'0 0 ' + viewBoxW() + ' ' + viewBoxH()"
                        class="w-full h-full touch-none"
                        (pointermove)="onCanvasPointerMove($event)"
                        (pointerup)="onCanvasPointerUp($event)"
                        (pointercancel)="onCanvasPointerUp($event)"
                      >
                        <!-- Underlying SVG inner markup -->
                        <g [innerHTML]="sanitizedInnerSvg()"></g>

                        <!-- Interactive Selection & Drag Overlay Boxes -->
                        @for (shape of shapes(); track shape.uid) {
                          <g
                            class="cursor-move"
                            (pointerdown)="onShapePointerDown($event, shape.uid)"
                          >
                            <rect
                              [attr.x]="shape.x"
                              [attr.y]="shape.y"
                              [attr.width]="Math.max(4, shape.width)"
                              [attr.height]="Math.max(4, shape.height)"
                              fill="transparent"
                              [attr.stroke]="selectedShapeUid() === shape.uid ? '#2563EB' : 'rgba(37,99,235,0.18)'"
                              [attr.stroke-width]="selectedShapeUid() === shape.uid ? Math.max(1.5, viewBoxW() / 90) : Math.max(0.75, viewBoxW() / 180)"
                              stroke-dasharray="3 2"
                            />
                            @if (selectedShapeUid() === shape.uid) {
                              <circle
                                [attr.cx]="shape.x + Math.max(4, shape.width)"
                                [attr.cy]="shape.y + Math.max(4, shape.height)"
                                [attr.r]="Math.max(3, viewBoxW() / 36)"
                                fill="#2563EB"
                                stroke="#FFFFFF"
                                stroke-width="1"
                                class="cursor-nwse-resize"
                                (pointerdown)="onResizePointerDown($event, shape.uid)"
                              />
                            }
                          </g>
                        }
                      </svg>
                    </div>
                  </div>
                } @else {
                  <!-- Raw SVG Code Editor -->
                  <div class="space-y-2">
                    <label for="raw-svg-textarea" class="block text-xs font-bold text-[#0F294D]">
                      Raw SVG Markup
                    </label>
                    <textarea
                      id="raw-svg-textarea"
                      data-testid="raw-svg-textarea"
                      rows="11"
                      [value]="rawSvgDraft()"
                      (input)="onRawSvgInput($event)"
                      class="w-full p-3 rounded-xl border border-[#BFDBFE] bg-[#F8FBFF] font-mono text-xs text-[#0F294D] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                      spellcheck="false"
                    ></textarea>
                  </div>
                }
              </div>

              <!-- Inspector & Save Column -->
              <div class="xl:col-span-5 space-y-3">
                <div class="p-3.5 rounded-xl border border-[#D6E4FF] bg-[#F8FBFF] space-y-3">
                  <div class="flex items-center justify-between gap-2">
                    <span class="text-xs font-bold text-[#0F294D]">Costume Settings</span>
                    @if (t.costumes.length > 1) {
                      <button
                        type="button"
                        (click)="deleteCurrentCostume()"
                        class="text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                      >
                        Delete Costume
                      </button>
                    }
                  </div>

                  <div>
                    <label for="costume-name-input" class="block text-[11px] font-semibold text-[#47648E] mb-1">
                      Costume Name
                    </label>
                    <input
                      id="costume-name-input"
                      type="text"
                      [value]="costumeNameDraft()"
                      (input)="costumeNameDraft.set(readInputValue($event))"
                      class="w-full px-2.5 py-1.5 rounded-lg border border-[#BFDBFE] bg-white text-xs font-semibold text-[#0F294D]"
                    />
                  </div>

                  <div class="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      data-testid="save-costume-btn"
                      (click)="saveCostume()"
                      class="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold cursor-pointer"
                    >
                      <mat-icon class="text-[16px] !w-4 !h-4 leading-none">save</mat-icon>
                      <span>Save Costume to Sprite</span>
                    </button>
                  </div>
                </div>

                <!-- Selected Box / Shape Properties -->
                <div class="p-3.5 rounded-xl border border-[#D6E4FF] bg-white space-y-3">
                  <div class="flex items-center justify-between">
                    <span class="text-xs font-bold text-[#0F294D]">
                      Boxes &amp; SVG Shapes ({{ shapes().length }})
                    </span>
                    @if (selectedShape(); as sel) {
                      <button
                        type="button"
                        (click)="removeShape(sel.uid)"
                        class="text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                      >
                        Remove Shape
                      </button>
                    }
                  </div>

                  <!-- Shape Layers Strip -->
                  @if (shapes().length > 0) {
                    <div class="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                      @for (s of shapes(); track s.uid) {
                        <button
                          type="button"
                          (click)="selectedShapeUid.set(s.uid)"
                          [class]="
                            'px-2 py-1 rounded-md text-[11px] font-semibold border cursor-pointer ' +
                            (selectedShapeUid() === s.uid
                              ? 'bg-[#DBEAFE] border-[#2563EB] text-[#0F294D]'
                              : 'bg-[#F8FBFF] border-[#D6E4FF] text-[#47648E]')
                          "
                        >
                          {{ s.label }}
                        </button>
                      }
                    </div>
                  }

                  @if (selectedShape(); as shape) {
                    <div class="grid grid-cols-2 gap-2 pt-1 border-t border-[#EFF6FF]">
                      <div>
                        <label for="shape-x-input" class="block text-[11px] font-semibold text-[#47648E]">X</label>
                        <input
                          id="shape-x-input"
                          type="number"
                          [value]="shape.x"
                          (input)="updateSelectedShape({x: readNumberValue($event, shape.x)})"
                          class="w-full px-2 py-1 rounded border border-[#BFDBFE] text-xs font-semibold text-[#0F294D]"
                        />
                      </div>
                      <div>
                        <label for="shape-y-input" class="block text-[11px] font-semibold text-[#47648E]">Y</label>
                        <input
                          id="shape-y-input"
                          type="number"
                          [value]="shape.y"
                          (input)="updateSelectedShape({y: readNumberValue($event, shape.y)})"
                          class="w-full px-2 py-1 rounded border border-[#BFDBFE] text-xs font-semibold text-[#0F294D]"
                        />
                      </div>
                      <div>
                        <label for="shape-w-input" class="block text-[11px] font-semibold text-[#47648E]">Width</label>
                        <input
                          id="shape-w-input"
                          type="number"
                          [value]="shape.width"
                          (input)="updateSelectedShape({width: Math.max(2, readNumberValue($event, shape.width))})"
                          class="w-full px-2 py-1 rounded border border-[#BFDBFE] text-xs font-semibold text-[#0F294D]"
                        />
                      </div>
                      <div>
                        <label for="shape-h-input" class="block text-[11px] font-semibold text-[#47648E]">Height</label>
                        <input
                          id="shape-h-input"
                          type="number"
                          [value]="shape.height"
                          (input)="updateSelectedShape({height: Math.max(2, readNumberValue($event, shape.height))})"
                          class="w-full px-2 py-1 rounded border border-[#BFDBFE] text-xs font-semibold text-[#0F294D]"
                        />
                      </div>
                      <div>
                        <label for="shape-fill-input" class="block text-[11px] font-semibold text-[#47648E]">Fill Color</label>
                        <div class="flex items-center gap-1.5">
                          <input
                            type="color"
                            aria-label="Fill color picker"
                            [value]="normalizeHexColor(shape.fill, '#2563EB')"
                            (input)="updateSelectedShape({fill: readInputValue($event)})"
                            class="w-7 h-7 rounded border border-[#BFDBFE] cursor-pointer"
                          />
                          <input
                            id="shape-fill-input"
                            type="text"
                            [value]="shape.fill"
                            (input)="updateSelectedShape({fill: readInputValue($event)})"
                            class="w-full px-2 py-1 rounded border border-[#BFDBFE] text-[11px] font-mono text-[#0F294D]"
                          />
                        </div>
                      </div>
                      <div>
                        <label for="shape-stroke-input" class="block text-[11px] font-semibold text-[#47648E]">Stroke Color</label>
                        <div class="flex items-center gap-1.5">
                          <input
                            type="color"
                            aria-label="Stroke color picker"
                            [value]="normalizeHexColor(shape.stroke, '#0F294D')"
                            (input)="updateSelectedShape({stroke: readInputValue($event)})"
                            class="w-7 h-7 rounded border border-[#BFDBFE] cursor-pointer"
                          />
                          <input
                            id="shape-stroke-input"
                            type="text"
                            [value]="shape.stroke"
                            (input)="updateSelectedShape({stroke: readInputValue($event)})"
                            class="w-full px-2 py-1 rounded border border-[#BFDBFE] text-[11px] font-mono text-[#0F294D]"
                          />
                        </div>
                      </div>

                      @if (shape.tag === 'rect') {
                        <div>
                          <label for="shape-rx-input" class="block text-[11px] font-semibold text-[#47648E]">Corner Radius</label>
                          <input
                            id="shape-rx-input"
                            type="number"
                            min="0"
                            [value]="shape.rx"
                            (input)="updateSelectedShape({rx: Math.max(0, readNumberValue($event, shape.rx))})"
                            class="w-full px-2 py-1 rounded border border-[#BFDBFE] text-xs font-semibold text-[#0F294D]"
                          />
                        </div>
                      }

                      <div>
                        <label for="shape-sw-input" class="block text-[11px] font-semibold text-[#47648E]">Stroke Width</label>
                        <input
                          id="shape-sw-input"
                          type="number"
                          min="0"
                          max="20"
                          [value]="shape.strokeWidth"
                          (input)="updateSelectedShape({strokeWidth: Math.max(0, readNumberValue($event, shape.strokeWidth))})"
                          class="w-full px-2 py-1 rounded border border-[#BFDBFE] text-xs font-semibold text-[#0F294D]"
                        />
                      </div>

                      @if (shape.tag === 'text') {
                        <div class="col-span-2">
                          <label for="shape-text-input" class="block text-[11px] font-semibold text-[#47648E]">Text Content</label>
                          <input
                            id="shape-text-input"
                            type="text"
                            [value]="shape.text"
                            (input)="updateSelectedShape({text: readInputValue($event)})"
                            class="w-full px-2 py-1 rounded border border-[#BFDBFE] text-xs font-semibold text-[#0F294D]"
                          />
                        </div>
                      }
                    </div>
                  } @else {
                    <p class="text-xs text-[#47648E]">
                      Click "+ Box", "+ Circle", "+ Star", or "+ Text" to add editable shapes to this costume.
                    </p>
                  }
                </div>
              </div>
            </div>
          }
        } @else {
          <!-- Sound Editor Mode -->
          <div class="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFF6FF] pb-3">
            <div>
              <h2 class="font-display font-bold text-lg text-[#0F294D]">
                Sound Synthesizer &amp; Waveform Editor — {{ t.name }}
              </h2>
              <p class="text-xs text-[#47648E]">
                Customize waveform, frequency sweep, duration, volume, and effects for your sprite sounds.
              </p>
            </div>

            <div class="flex flex-wrap items-center gap-1.5">
              <label
                data-testid="import-audio-sound-btn"
                class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold cursor-pointer"
              >
                <mat-icon class="text-[15px] !w-4 !h-4 leading-none">audio_file</mat-icon>
                <span>Import Audio</span>
                <input
                  type="file"
                  accept=".wav,.mp3,.ogg,.m4a,.aac,.flac,.webm,audio/*"
                  class="sr-only"
                  (change)="onImportAudioFile($event)"
                />
              </label>

              @for (p of soundPresets; track p.preset) {
                <button
                  type="button"
                  (click)="addSoundPreset(p.preset, p.label)"
                  class="px-2.5 py-1.5 rounded-lg bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#BFDBFE] text-[#1D4ED8] text-xs font-semibold cursor-pointer"
                >
                  + {{ p.label }}
                </button>
              }
            </div>
          </div>

          <!-- Sprite Sound Track Strip -->
          <div class="flex flex-wrap items-center gap-2">
            @for (snd of t.sounds; track snd.id; let idx = $index) {
              <button
                type="button"
                (click)="selectSound(idx)"
                [class]="
                  'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ' +
                  (selectedSoundIndex() === idx
                    ? 'bg-[#2563EB] border-[#1D4ED8] text-white'
                    : 'bg-white border-[#D6E4FF] text-[#0F294D] hover:bg-[#F8FBFF]')
                "
              >
                <mat-icon class="text-[15px] !w-4 !h-4 leading-none">graphic_eq</mat-icon>
                <span>{{ idx + 1 }}. {{ snd.name }}</span>
              </button>
            } @empty {
              <div class="text-xs text-[#47648E] bg-[#F8FBFF] border border-[#D6E4FF] rounded-lg px-3 py-2">
                No sounds on {{ t.name }} yet — click a "+ ..." preset button above to add one.
              </div>
            }
          </div>

          <!-- Active Sound Editor -->
          @if (activeSound(); as snd) {
            <div class="grid grid-cols-1 xl:grid-cols-12 gap-4">
              <!-- Waveform Visualizer & Quick Effects -->
              <div class="xl:col-span-7 space-y-3">
                <div class="p-4 rounded-xl border border-[#BFDBFE] bg-[#F8FBFF] space-y-3">
                  <div class="flex items-center justify-between gap-2">
                    <span class="text-xs font-bold text-[#0F294D]">
                      Waveform Preview ({{ synthDraft().durationSec.toFixed(2) }}s · {{ synthDraft().waveform }})
                    </span>
                    <button
                      type="button"
                      (click)="deleteCurrentSound()"
                      class="text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                    >
                      Remove Sound
                    </button>
                  </div>

                  <canvas
                    #waveformCanvas
                    width="560"
                    height="150"
                    class="w-full h-36 rounded-lg border border-[#D6E4FF] bg-white"
                  ></canvas>

                  <!-- Quick Effects Row -->
                  <div class="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      (click)="applySoundEffect('faster')"
                      class="px-2.5 py-1 rounded-md bg-white border border-[#BFDBFE] text-xs font-semibold text-[#1D4ED8] hover:bg-[#EFF6FF] cursor-pointer"
                    >
                      Faster
                    </button>
                    <button
                      type="button"
                      (click)="applySoundEffect('slower')"
                      class="px-2.5 py-1 rounded-md bg-white border border-[#BFDBFE] text-xs font-semibold text-[#1D4ED8] hover:bg-[#EFF6FF] cursor-pointer"
                    >
                      Slower
                    </button>
                    <button
                      type="button"
                      (click)="applySoundEffect('higher')"
                      class="px-2.5 py-1 rounded-md bg-white border border-[#BFDBFE] text-xs font-semibold text-[#1D4ED8] hover:bg-[#EFF6FF] cursor-pointer"
                    >
                      Higher Pitch
                    </button>
                    <button
                      type="button"
                      (click)="applySoundEffect('lower')"
                      class="px-2.5 py-1 rounded-md bg-white border border-[#BFDBFE] text-xs font-semibold text-[#1D4ED8] hover:bg-[#EFF6FF] cursor-pointer"
                    >
                      Lower Pitch
                    </button>
                    <button
                      type="button"
                      (click)="applySoundEffect('reverse')"
                      [class]="
                        'px-2.5 py-1 rounded-md border text-xs font-semibold cursor-pointer ' +
                        (synthDraft().reverse
                          ? 'bg-[#2563EB] border-[#1D4ED8] text-white'
                          : 'bg-white border-[#BFDBFE] text-[#1D4ED8] hover:bg-[#EFF6FF]')
                      "
                    >
                      {{ synthDraft().reverse ? '✓ Reversed' : 'Reverse' }}
                    </button>
                    <button
                      type="button"
                      (click)="applySoundEffect('robot')"
                      class="px-2.5 py-1 rounded-md bg-white border border-[#BFDBFE] text-xs font-semibold text-[#1D4ED8] hover:bg-[#EFF6FF] cursor-pointer"
                    >
                      Robotize
                    </button>
                  </div>

                  <div class="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      data-testid="play-edited-sound-btn"
                      (click)="playEditedSound()"
                      class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#93C5FD] text-[#1D4ED8] text-xs font-bold cursor-pointer"
                    >
                      <mat-icon class="text-[16px] !w-4 !h-4 leading-none">play_arrow</mat-icon>
                      <span>Play Sound</span>
                    </button>
                    <button
                      type="button"
                      data-testid="save-sound-btn"
                      (click)="saveCurrentSound()"
                      class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold cursor-pointer"
                    >
                      <mat-icon class="text-[16px] !w-4 !h-4 leading-none">save</mat-icon>
                      <span>Save Sound</span>
                    </button>
                  </div>
                </div>
              </div>

              <!-- Parameter Sliders -->
              <div class="xl:col-span-5 p-4 rounded-xl border border-[#D6E4FF] bg-white space-y-3">
                <div>
                  <label for="sound-name-input" class="block text-[11px] font-semibold text-[#47648E] mb-1">
                    Sound Name
                  </label>
                  <input
                    id="sound-name-input"
                    type="text"
                    [value]="soundNameDraft()"
                    (input)="soundNameDraft.set(readInputValue($event))"
                    class="w-full px-2.5 py-1.5 rounded-lg border border-[#BFDBFE] text-xs font-semibold text-[#0F294D]"
                  />
                </div>

                <div>
                  <span class="block text-[11px] font-semibold text-[#47648E] mb-1">Waveform</span>
                  <div class="grid grid-cols-4 gap-1.5">
                    @for (wf of waveforms; track wf) {
                      <button
                        type="button"
                        (click)="updateSynth({waveform: wf})"
                        [class]="
                          'py-1.5 rounded-md text-xs font-bold capitalize border cursor-pointer ' +
                          (synthDraft().waveform === wf
                            ? 'bg-[#2563EB] border-[#1D4ED8] text-white'
                            : 'bg-[#F8FBFF] border-[#D6E4FF] text-[#0F294D]')
                        "
                      >
                        {{ wf }}
                      </button>
                    }
                  </div>
                </div>

                <div>
                  <div class="flex justify-between text-[11px] font-semibold text-[#47648E]">
                    <span>Start Frequency</span>
                    <span class="tabular-nums text-[#0F294D]">{{ synthDraft().startFreq }} Hz</span>
                  </div>
                  <input
                    type="range"
                    min="80"
                    max="1800"
                    step="10"
                    [value]="synthDraft().startFreq"
                    (input)="updateSynth({startFreq: readNumberValue($event, synthDraft().startFreq)})"
                    class="w-full accent-[#2563EB]"
                  />
                </div>

                <div>
                  <div class="flex justify-between text-[11px] font-semibold text-[#47648E]">
                    <span>End Frequency</span>
                    <span class="tabular-nums text-[#0F294D]">{{ synthDraft().endFreq }} Hz</span>
                  </div>
                  <input
                    type="range"
                    min="80"
                    max="1800"
                    step="10"
                    [value]="synthDraft().endFreq"
                    (input)="updateSynth({endFreq: readNumberValue($event, synthDraft().endFreq)})"
                    class="w-full accent-[#2563EB]"
                  />
                </div>

                <div>
                  <div class="flex justify-between text-[11px] font-semibold text-[#47648E]">
                    <span>Duration</span>
                    <span class="tabular-nums text-[#0F294D]">{{ synthDraft().durationSec.toFixed(2) }} s</span>
                  </div>
                  <input
                    type="range"
                    min="0.06"
                    max="1.5"
                    step="0.02"
                    [value]="synthDraft().durationSec"
                    (input)="updateSynth({durationSec: readNumberValue($event, synthDraft().durationSec)})"
                    class="w-full accent-[#2563EB]"
                  />
                </div>

                <div>
                  <div class="flex justify-between text-[11px] font-semibold text-[#47648E]">
                    <span>Volume</span>
                    <span class="tabular-nums text-[#0F294D]">{{ Math.round(synthDraft().volume) }}%</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="100"
                    step="5"
                    [value]="synthDraft().volume"
                    (input)="updateSynth({volume: readNumberValue($event, synthDraft().volume)})"
                    class="w-full accent-[#2563EB]"
                  />
                </div>
              </div>
            </div>
          }

          <!-- Stage Variable Monitors -->
          <div class="pt-4 border-t border-[#D6E4FF] space-y-2">
            <h3 class="font-display font-bold text-sm text-[#0F294D]">Stage Variable Monitors</h3>
            <div class="flex flex-wrap gap-2">
              @for (v of studio.project().variables; track v.id) {
                <button
                  type="button"
                  (click)="studio.toggleVariableVisibility(v.id)"
                  [class]="
                    'px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ' +
                    (v.visible
                      ? 'bg-[#DBEAFE] border-[#2563EB] text-[#0F294D]'
                      : 'bg-white border-[#D6E4FF] text-[#47648E]')
                  "
                >
                  {{ v.visible ? '✓ ' : '' }}{{ v.name }}
                </button>
              }
            </div>
          </div>
          <!-- AI Paint Costume Modal Dialog -->
          @if (aiCostumeModalOpen()) {
            <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
              <div class="bg-white rounded-2xl shadow-2xl border border-indigo-100 max-w-md w-full overflow-hidden p-6 space-y-4">
                <div class="flex items-center justify-between pb-3 border-b border-indigo-100">
                  <div class="flex items-center gap-2">
                    <div class="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600">
                      <mat-icon class="text-lg">auto_awesome</mat-icon>
                    </div>
                    <div>
                      <h4 class="font-bold text-sm text-[#0F294D]">AI Costume Generator</h4>
                      <p class="text-[11px] text-indigo-600 font-medium">Zero-API-key via Puter.js & Pollinations CDN</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    (click)="closeAiCostumeModal()"
                    class="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    <mat-icon class="text-lg">close</mat-icon>
                  </button>
                </div>

                <div class="space-y-3">
                  <div>
                    <label for="ai-costume-prompt-input" class="block text-xs font-bold text-slate-700 mb-1">Costume Prompt</label>
                    <input
                      id="ai-costume-prompt-input"
                      type="text"
                      [value]="aiCostumePrompt()"
                      (input)="onAiCostumePromptInput($event)"
                      placeholder="e.g. glowing ocean jelly, robot captain, treasure chest..."
                      class="w-full px-3 py-2 text-xs border border-indigo-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50"
                      data-testid="ai-costume-prompt-input"
                    />
                  </div>

                  <div>
                    <span class="block text-xs font-bold text-slate-700 mb-1">Visual Art Style</span>
                    <div class="grid grid-cols-2 gap-2">
                      @for (s of styleOptions; track s.id) {
                        <button
                          type="button"
                          (click)="aiCostumeStyle.set(s.id)"
                          [class]="
                            'px-2.5 py-1.5 rounded-lg text-xs font-semibold border text-left flex items-center justify-between cursor-pointer ' +
                            (aiCostumeStyle() === s.id
                              ? 'bg-indigo-50 border-indigo-500 text-indigo-700 ring-1 ring-indigo-500'
                              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50')
                          "
                        >
                          <span>{{ s.label }}</span>
                          @if (aiCostumeStyle() === s.id) {
                            <span class="text-indigo-600 text-[10px] font-bold">✓</span>
                          }
                        </button>
                      }
                    </div>
                  </div>

                  <div class="p-2.5 rounded-xl bg-indigo-50/70 border border-indigo-100 flex items-center justify-between text-[11px] text-indigo-900">
                    <span class="font-medium">Free CDN Engine:</span>
                    <span class="font-bold text-indigo-700">Pollinations / Puter.js (Zero Keys)</span>
                  </div>

                  @if (aiCostumeLoading()) {
                    <div class="py-6 flex flex-col items-center justify-center gap-2">
                      <div class="w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                      <span class="text-xs text-indigo-700 font-semibold animate-pulse">Generating sprite with AI CDN...</span>
                    </div>
                  }
                </div>

                <div class="flex items-center justify-end gap-2 pt-3 border-t border-indigo-100">
                  <button
                    type="button"
                    (click)="closeAiCostumeModal()"
                    class="px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    (click)="generateAiCostumeNow()"
                    [disabled]="aiCostumeLoading()"
                    data-testid="ai-costume-submit-btn"
                    class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold shadow-md cursor-pointer"
                  >
                    <mat-icon class="text-sm">auto_awesome</mat-icon>
                    <span>{{ aiCostumeLoading() ? 'Painting...' : 'Generate Sprite' }}</span>
                  </button>
                </div>
              </div>
            </div>
          }
        }
      }
    </div>
  `,
})
export class CostumesSoundsPanelComponent {
  readonly mode = input<'costumes' | 'sounds'>('costumes');
  readonly studio = inject(StudioService);
  private readonly sanitizer = inject(DomSanitizer);

  protected readonly Math = Math;

  @ViewChild('editorSvg') editorSvgRef?: ElementRef<SVGSVGElement>;
  @ViewChild('waveformCanvas') waveformCanvasRef?: ElementRef<HTMLCanvasElement>;

  readonly target = computed(() => this.studio.selectedTarget());

  // Costume editor state
  readonly costumeEditorTab = signal<'boxes' | 'svg'>('boxes');
  readonly costumeNameDraft = signal<string>('');
  readonly rawSvgDraft = signal<string>('');
  readonly viewBoxW = signal<number>(96);
  readonly viewBoxH = signal<number>(96);
  readonly shapes = signal<EditableShape[]>([]);
  readonly selectedShapeUid = signal<number | null>(null);

  private shapeUidSeq = 1;
  private dragState: {
    mode: 'move' | 'resize';
    uid: number;
    startClientX: number;
    startClientY: number;
    origX: number;
    origY: number;
    origW: number;
    origH: number;
  } | null = null;

  readonly activeCostume = computed(() => {
    const t = this.target();
    if (!t || t.costumes.length === 0) return null;
    const idx = Math.max(0, Math.min(t.currentCostume, t.costumes.length - 1));
    return t.costumes[idx] ?? null;
  });

  readonly selectedShape = computed(() => {
    const uid = this.selectedShapeUid();
    if (uid === null) return null;
    return this.shapes().find((s) => s.uid === uid) ?? null;
  });

  readonly sanitizedInnerSvg = computed<SafeHtml>(() => {
    const raw = this.rawSvgDraft();
    const inner = this.extractSvgInner(raw);
    return this.sanitizer.bypassSecurityTrustHtml(inner);
  });

  // Sound editor state
  readonly selectedSoundIndex = signal<number>(0);
  readonly soundNameDraft = signal<string>('Pop');
  readonly synthDraft = signal<SoundSynthConfig>(getPresetSynthDefaults('pop'));
  readonly waveforms: SoundSynthConfig['waveform'][] = ['sine', 'triangle', 'square', 'sawtooth'];

  readonly soundPresets: {label: string; preset: SoundAsset['preset']}[] = [
    {label: 'Pop', preset: 'pop'},
    {label: 'Chime', preset: 'coin'},
    {label: 'Laser', preset: 'laser'},
    {label: 'Jump', preset: 'jump'},
    {label: 'Splash', preset: 'splash'},
    {label: 'Victory', preset: 'victory'},
  ];

  readonly activeSound = computed(() => {
    const t = this.target();
    if (!t || t.sounds.length === 0) return null;
    const idx = Math.max(0, Math.min(this.selectedSoundIndex(), t.sounds.length - 1));
    return t.sounds[idx] ?? null;
  });

  private lastLoadedCostumeKey = '';
  private lastLoadedSoundKey = '';

  constructor() {
    effect(() => {
      const t = this.target();
      const c = this.activeCostume();
      if (!t || !c) return;
      const key = `${t.id}:${c.id}:${c.rawSvg ?? c.dataUrl.slice(0, 48)}`;
      if (key === this.lastLoadedCostumeKey) return;
      this.lastLoadedCostumeKey = key;
      untracked(() => {
        this.loadCostumeIntoEditor(c.name, c.rawSvg, c.dataUrl, c.width || (t.isStage ? 480 : 96), c.height || (t.isStage ? 360 : 96));
      });
    });

    effect(() => {
      const t = this.target();
      if (!t) return;
      const idx = Math.max(0, Math.min(this.selectedSoundIndex(), Math.max(0, t.sounds.length - 1)));
      const snd = t.sounds[idx];
      if (!snd) return;
      const key = `${t.id}:${idx}:${snd.id}`;
      if (key === this.lastLoadedSoundKey) return;
      this.lastLoadedSoundKey = key;
      untracked(() => {
        this.soundNameDraft.set(snd.name);
        this.synthDraft.set(snd.synth ? {...snd.synth} : getPresetSynthDefaults(snd.preset));
        setTimeout(() => this.drawWaveform(), 20);
      });
    });

    effect(() => {
      // Redraw waveform whenever synthDraft, mode, or active theme changes
      const m = this.mode();
      this.synthDraft();
      this.studio.currentTheme();
      if (m === 'sounds') {
        setTimeout(() => this.drawWaveform(), 10);
      }
    });
  }

  readInputValue(ev: Event): string {
    return (ev.target as HTMLInputElement | HTMLTextAreaElement).value;
  }

  readNumberValue(ev: Event, fallback: number): number {
    const num = Number((ev.target as HTMLInputElement).value);
    return Number.isFinite(num) ? num : fallback;
  }

  normalizeHexColor(color: string, fallback: string): string {
    return /^#[0-9a-fA-F]{6}$/.test(color.trim()) ? color.trim() : fallback;
  }

  selectCostume(idx: number): void {
    this.studio.updateSelectedSpriteProps({currentCostume: idx});
  }

  addBlankCostume(): void {
    const idx = this.studio.addBlankCostumeToSelectedTarget();
    this.studio.updateSelectedSpriteProps({currentCostume: idx});
    this.studio.showNotice('Added new blank SVG costume');
  }

  deleteCurrentCostume(): void {
    const t = this.target();
    if (!t || t.costumes.length <= 1) return;
    this.studio.deleteCostumeFromSelectedTarget(t.currentCostume);
    this.studio.showNotice('Deleted costume');
  }

  onUploadCostumeFile(ev: Event): void {
    const inputEl = ev.target as HTMLInputElement;
    const file = inputEl.files?.[0];
    if (!file) return;
    const t = this.target();
    if (!t) return;

    const cleanName = file.name.replace(/\.[^.]+$/, '') || 'Imported Image';
    if (file.name.toLowerCase().endsWith('.svg') || file.type === 'image/svg+xml') {
      void file.text().then((svgText) => {
        const w = t.isStage ? 480 : 96;
        const h = t.isStage ? 360 : 96;
        this.studio.addCostumeAssetToSelectedTarget({
          id: `costume-${Date.now()}`,
          name: cleanName,
          dataFormat: 'svg',
          rawSvg: svgText,
          dataUrl: svgToDataUrl(svgText),
          width: w,
          height: h,
          rotationCenterX: Math.round(w / 2),
          rotationCenterY: Math.round(h / 2),
        });
        this.lastLoadedCostumeKey = '';
        this.studio.showNotice(`Imported SVG costume "${cleanName}" onto ${t.name}`);
      });
    } else {
      const reader = new FileReader();
      reader.onload = () => {
        const result = typeof reader.result === 'string' ? reader.result : '';
        if (!result) return;
        const finishAdd = (w: number, h: number) => {
          this.studio.addCostumeAssetToSelectedTarget({
            id: `costume-${Date.now()}`,
            name: cleanName,
            dataFormat: 'png',
            dataUrl: result,
            width: w,
            height: h,
            rotationCenterX: Math.round(w / 2),
            rotationCenterY: Math.round(h / 2),
          });
          this.lastLoadedCostumeKey = '';
          this.studio.showNotice(`Imported image costume "${cleanName}" (${w}x${h})`);
        };

        if (typeof Image !== 'undefined') {
          const probe = new Image();
          probe.onload = () => {
            const maxW = t.isStage ? 480 : 160;
            const maxH = t.isStage ? 360 : 160;
            const nw = probe.naturalWidth || (t.isStage ? 480 : 96);
            const nh = probe.naturalHeight || (t.isStage ? 360 : 96);
            const ratio = Math.min(1, maxW / nw, maxH / nh);
            finishAdd(Math.max(16, Math.round(nw * ratio)), Math.max(16, Math.round(nh * ratio)));
          };
          probe.onerror = () => finishAdd(t.isStage ? 480 : 96, t.isStage ? 360 : 96);
          probe.src = result;
        } else {
          finishAdd(t.isStage ? 480 : 96, t.isStage ? 360 : 96);
        }
      };
      reader.readAsDataURL(file);
    }
    inputEl.value = '';
  }

  private loadCostumeIntoEditor(
    name: string,
    rawSvg: string | undefined,
    dataUrl: string,
    w: number,
    h: number,
  ): void {
    this.costumeNameDraft.set(name);
    let svg = rawSvg ?? '';
    if (!svg && dataUrl.startsWith('data:image/svg+xml')) {
      const comma = dataUrl.indexOf(',');
      if (comma >= 0) {
        try {
          svg = decodeURIComponent(dataUrl.slice(comma + 1));
        } catch {
          svg = '';
        }
      }
    }
    if (!svg && dataUrl.startsWith('data:image/')) {
      svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><image href="${dataUrl}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet"/></svg>`;
    }
    if (!svg) {
      svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect x="16" y="16" width="${Math.max(24, w - 32)}" height="${Math.max(24, h - 32)}" rx="10" fill="#2563EB" stroke="#0F294D" stroke-width="3"/></svg>`;
    }
    this.rawSvgDraft.set(svg);
    this.parseShapesFromSvg(svg, w, h);
  }

  onRawSvgInput(ev: Event): void {
    const val = this.readInputValue(ev);
    this.rawSvgDraft.set(val);
    this.parseShapesFromSvg(val, this.viewBoxW(), this.viewBoxH());
  }

  private extractSvgInner(rawSvg: string): string {
    const match = rawSvg.match(/<svg[^>]*>([\s\S]*?)<\/svg>/i);
    return match ? match[1] : rawSvg;
  }

  private parseShapesFromSvg(svg: string, fallbackW: number, fallbackH: number): void {
    if (typeof DOMParser === 'undefined') {
      this.viewBoxW.set(fallbackW);
      this.viewBoxH.set(fallbackH);
      this.shapes.set([]);
      return;
    }
    const parser = new DOMParser();
    const doc = parser.parseFromString(svg, 'image/svg+xml');
    const svgEl = doc.querySelector('svg');
    if (!svgEl) {
      this.viewBoxW.set(fallbackW);
      this.viewBoxH.set(fallbackH);
      this.shapes.set([]);
      return;
    }

    const vb = svgEl.getAttribute('viewBox')?.trim().split(/[\s,]+/).map(Number);
    const w = vb && vb.length === 4 && vb[2] > 0 ? vb[2] : Number(svgEl.getAttribute('width')) || fallbackW;
    const h = vb && vb.length === 4 && vb[3] > 0 ? vb[3] : Number(svgEl.getAttribute('height')) || fallbackH;
    this.viewBoxW.set(w);
    this.viewBoxH.set(h);

    const parsed: EditableShape[] = [];
    const elems = Array.from(svgEl.querySelectorAll('rect, circle, ellipse, polygon, text'));
    elems.forEach((el, idx) => {
      const tag = el.tagName.toLowerCase() as ShapeKind;
      const fill = el.getAttribute('fill') ?? '#2563EB';
      const stroke = el.getAttribute('stroke') ?? '#0F294D';
      const strokeWidth = Number(el.getAttribute('stroke-width') ?? 2) || 0;

      if (tag === 'rect') {
        parsed.push({
          uid: idx + 1,
          tag,
          label: `Box ${idx + 1}`,
          x: Number(el.getAttribute('x') ?? 0),
          y: Number(el.getAttribute('y') ?? 0),
          width: Number(el.getAttribute('width') ?? 24),
          height: Number(el.getAttribute('height') ?? 24),
          rx: Number(el.getAttribute('rx') ?? 0),
          fill,
          stroke,
          strokeWidth,
          text: '',
          points: '',
        });
      } else if (tag === 'circle') {
        const cx = Number(el.getAttribute('cx') ?? w / 2);
        const cy = Number(el.getAttribute('cy') ?? h / 2);
        const r = Number(el.getAttribute('r') ?? 16);
        parsed.push({
          uid: idx + 1,
          tag,
          label: `Circle ${idx + 1}`,
          x: Math.round(cx - r),
          y: Math.round(cy - r),
          width: Math.round(r * 2),
          height: Math.round(r * 2),
          rx: 0,
          fill,
          stroke,
          strokeWidth,
          text: '',
          points: '',
        });
      } else if (tag === 'ellipse') {
        const cx = Number(el.getAttribute('cx') ?? w / 2);
        const cy = Number(el.getAttribute('cy') ?? h / 2);
        const rx = Number(el.getAttribute('rx') ?? 20);
        const ry = Number(el.getAttribute('ry') ?? 14);
        parsed.push({
          uid: idx + 1,
          tag,
          label: `Oval ${idx + 1}`,
          x: Math.round(cx - rx),
          y: Math.round(cy - ry),
          width: Math.round(rx * 2),
          height: Math.round(ry * 2),
          rx: 0,
          fill,
          stroke,
          strokeWidth,
          text: '',
          points: '',
        });
      } else if (tag === 'text') {
        const tx = Number(el.getAttribute('x') ?? w / 2);
        const ty = Number(el.getAttribute('y') ?? h / 2);
        const fontSize = Number(el.getAttribute('font-size') ?? 14) || 14;
        const txt = el.textContent ?? 'Text';
        parsed.push({
          uid: idx + 1,
          tag,
          label: `Text ${idx + 1}`,
          x: Math.round(tx - 24),
          y: Math.round(ty - fontSize),
          width: Math.max(36, Math.round(txt.length * fontSize * 0.65)),
          height: Math.round(fontSize * 1.4),
          rx: 0,
          fill,
          stroke,
          strokeWidth,
          text: txt,
          points: '',
        });
      } else if (tag === 'polygon') {
        const ptsRaw = (el.getAttribute('points') ?? '').trim();
        const nums = ptsRaw.split(/[\s,]+/).map(Number).filter((n) => !Number.isNaN(n));
        let minX = 0;
        let minY = 0;
        let maxX = 24;
        let maxY = 24;
        if (nums.length >= 4) {
          minX = Infinity;
          minY = Infinity;
          maxX = -Infinity;
          maxY = -Infinity;
          for (let i = 0; i < nums.length - 1; i += 2) {
            minX = Math.min(minX, nums[i]);
            maxX = Math.max(maxX, nums[i]);
            minY = Math.min(minY, nums[i + 1]);
            maxY = Math.max(maxY, nums[i + 1]);
          }
        }
        parsed.push({
          uid: idx + 1,
          tag,
          label: `Polygon ${idx + 1}`,
          x: Math.round(minX),
          y: Math.round(minY),
          width: Math.max(8, Math.round(maxX - minX)),
          height: Math.max(8, Math.round(maxY - minY)),
          rx: 0,
          fill,
          stroke,
          strokeWidth,
          text: '',
          points: ptsRaw,
        });
      }
    });

    this.shapeUidSeq = parsed.length + 1;
    this.shapes.set(parsed);
    const currentSel = this.selectedShapeUid();
    if (currentSel === null || !parsed.some((s) => s.uid === currentSel)) {
      this.selectedShapeUid.set(parsed[parsed.length - 1]?.uid ?? null);
    }
  }

  addShape(kind: 'rect' | 'circle' | 'polygon' | 'text'): void {
    const w = this.viewBoxW();
    const h = this.viewBoxH();
    const boxSize = Math.round(Math.min(w, h) * 0.34);
    const x = Math.round((w - boxSize) / 2);
    const y = Math.round((h - boxSize) / 2);

    let snippet = '';
    if (kind === 'rect') {
      snippet = `<rect x="${x}" y="${y}" width="${boxSize}" height="${boxSize}" rx="6" fill="#3B82F6" stroke="#0F294D" stroke-width="2" />`;
    } else if (kind === 'circle') {
      const r = Math.round(boxSize / 2);
      snippet = `<circle cx="${Math.round(w / 2)}" cy="${Math.round(h / 2)}" r="${r}" fill="#60A5FA" stroke="#0F294D" stroke-width="2" />`;
    } else if (kind === 'polygon') {
      const cx = w / 2;
      const cy = h / 2;
      const rOut = boxSize / 2;
      const rIn = rOut * 0.45;
      const pts: string[] = [];
      for (let i = 0; i < 10; i++) {
        const ang = (i * Math.PI) / 5 - Math.PI / 2;
        const rad = i % 2 === 0 ? rOut : rIn;
        pts.push(`${Math.round(cx + Math.cos(ang) * rad)},${Math.round(cy + Math.sin(ang) * rad)}`);
      }
      snippet = `<polygon points="${pts.join(' ')}" fill="#93C5FD" stroke="#1D4ED8" stroke-width="2" />`;
    } else {
      const fontSize = Math.max(12, Math.round(h * 0.16));
      snippet = `<text x="${Math.round(w / 2)}" y="${Math.round(h / 2)}" text-anchor="middle" font-size="${fontSize}" font-weight="700" fill="#0F294D">HERO</text>`;
    }

    const updated = this.appendSnippetToSvg(this.rawSvgDraft(), snippet);
    this.rawSvgDraft.set(updated);
    this.parseShapesFromSvg(updated, w, h);
    const latest = this.shapes();
    if (latest.length > 0) {
      this.selectedShapeUid.set(latest[latest.length - 1].uid);
    }
  }

  private appendSnippetToSvg(svg: string, snippet: string): string {
    const closeIdx = svg.lastIndexOf('</svg>');
    if (closeIdx >= 0) {
      return `${svg.slice(0, closeIdx)}${snippet}</svg>`;
    }
    const w = this.viewBoxW();
    const h = this.viewBoxH();
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${snippet}</svg>`;
  }

  updateSelectedShape(patch: Partial<EditableShape>): void {
    const uid = this.selectedShapeUid();
    if (uid === null) return;
    const list = this.shapes();
    const idx = list.findIndex((s) => s.uid === uid);
    if (idx < 0) return;

    const prev = list[idx];
    const next: EditableShape = {...prev, ...patch};

    // Scale polygon points if moved/resized
    if (next.tag === 'polygon' && (patch.x !== undefined || patch.y !== undefined || patch.width !== undefined || patch.height !== undefined)) {
      next.points = this.transformPolygonPoints(prev, next);
    }

    const nextList = list.map((s, i) => (i === idx ? next : s));
    this.shapes.set(nextList);
    this.writeShapeBackToSvg(idx, next);
  }

  private transformPolygonPoints(prev: EditableShape, next: EditableShape): string {
    const nums = prev.points.trim().split(/[\s,]+/).map(Number).filter((n) => !Number.isNaN(n));
    if (nums.length < 4) return prev.points;
    const sx = prev.width > 0 ? next.width / prev.width : 1;
    const sy = prev.height > 0 ? next.height / prev.height : 1;
    const out: string[] = [];
    for (let i = 0; i < nums.length - 1; i += 2) {
      const px = next.x + (nums[i] - prev.x) * sx;
      const py = next.y + (nums[i + 1] - prev.y) * sy;
      out.push(`${Math.round(px)},${Math.round(py)}`);
    }
    return out.join(' ');
  }

  private writeShapeBackToSvg(shapeIndex: number, shape: EditableShape): void {
    if (typeof DOMParser === 'undefined') return;
    const parser = new DOMParser();
    const doc = parser.parseFromString(this.rawSvgDraft(), 'image/svg+xml');
    const svgEl = doc.querySelector('svg');
    if (!svgEl) return;
    const elems = Array.from(svgEl.querySelectorAll('rect, circle, ellipse, polygon, text'));
    const el = elems[shapeIndex];
    if (!el) return;

    el.setAttribute('fill', shape.fill);
    if (shape.strokeWidth > 0) {
      el.setAttribute('stroke', shape.stroke);
      el.setAttribute('stroke-width', String(shape.strokeWidth));
    } else {
      el.removeAttribute('stroke');
      el.setAttribute('stroke-width', '0');
    }

    if (shape.tag === 'rect') {
      el.setAttribute('x', String(Math.round(shape.x)));
      el.setAttribute('y', String(Math.round(shape.y)));
      el.setAttribute('width', String(Math.round(shape.width)));
      el.setAttribute('height', String(Math.round(shape.height)));
      if (shape.rx > 0) {
        el.setAttribute('rx', String(Math.round(shape.rx)));
      } else {
        el.removeAttribute('rx');
      }
    } else if (shape.tag === 'circle') {
      const r = Math.max(2, Math.round(Math.min(shape.width, shape.height) / 2));
      el.setAttribute('cx', String(Math.round(shape.x + shape.width / 2)));
      el.setAttribute('cy', String(Math.round(shape.y + shape.height / 2)));
      el.setAttribute('r', String(r));
    } else if (shape.tag === 'ellipse') {
      el.setAttribute('cx', String(Math.round(shape.x + shape.width / 2)));
      el.setAttribute('cy', String(Math.round(shape.y + shape.height / 2)));
      el.setAttribute('rx', String(Math.max(2, Math.round(shape.width / 2))));
      el.setAttribute('ry', String(Math.max(2, Math.round(shape.height / 2))));
    } else if (shape.tag === 'text') {
      const fontSize = Math.max(8, Math.round(shape.height / 1.4));
      el.setAttribute('x', String(Math.round(shape.x + shape.width / 2)));
      el.setAttribute('y', String(Math.round(shape.y + fontSize)));
      el.setAttribute('text-anchor', 'middle');
      el.setAttribute('font-size', String(fontSize));
      el.textContent = shape.text;
    } else if (shape.tag === 'polygon') {
      el.setAttribute('points', shape.points);
    }

    const serialized = new XMLSerializer().serializeToString(svgEl);
    this.rawSvgDraft.set(serialized);
  }

  removeShape(uid: number): void {
    const list = this.shapes();
    const idx = list.findIndex((s) => s.uid === uid);
    if (idx < 0 || typeof DOMParser === 'undefined') return;
    const parser = new DOMParser();
    const doc = parser.parseFromString(this.rawSvgDraft(), 'image/svg+xml');
    const svgEl = doc.querySelector('svg');
    if (!svgEl) return;
    const elems = Array.from(svgEl.querySelectorAll('rect, circle, ellipse, polygon, text'));
    elems[idx]?.remove();
    const serialized = new XMLSerializer().serializeToString(svgEl);
    this.rawSvgDraft.set(serialized);
    this.parseShapesFromSvg(serialized, this.viewBoxW(), this.viewBoxH());
  }

  onShapePointerDown(ev: PointerEvent, uid: number): void {
    ev.stopPropagation();
    ev.preventDefault();
    this.selectedShapeUid.set(uid);
    const shape = this.shapes().find((s) => s.uid === uid);
    if (!shape) return;
    const svg = this.editorSvgRef?.nativeElement;
    svg?.setPointerCapture(ev.pointerId);
    this.dragState = {
      mode: 'move',
      uid,
      startClientX: ev.clientX,
      startClientY: ev.clientY,
      origX: shape.x,
      origY: shape.y,
      origW: shape.width,
      origH: shape.height,
    };
  }

  onResizePointerDown(ev: PointerEvent, uid: number): void {
    ev.stopPropagation();
    ev.preventDefault();
    this.selectedShapeUid.set(uid);
    const shape = this.shapes().find((s) => s.uid === uid);
    if (!shape) return;
    const svg = this.editorSvgRef?.nativeElement;
    svg?.setPointerCapture(ev.pointerId);
    this.dragState = {
      mode: 'resize',
      uid,
      startClientX: ev.clientX,
      startClientY: ev.clientY,
      origX: shape.x,
      origY: shape.y,
      origW: shape.width,
      origH: shape.height,
    };
  }

  onCanvasPointerMove(ev: PointerEvent): void {
    if (!this.dragState) return;
    const svg = this.editorSvgRef?.nativeElement;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const dx = ((ev.clientX - this.dragState.startClientX) / rect.width) * this.viewBoxW();
    const dy = ((ev.clientY - this.dragState.startClientY) / rect.height) * this.viewBoxH();

    if (this.dragState.mode === 'move') {
      this.updateSelectedShape({
        x: Math.round(this.dragState.origX + dx),
        y: Math.round(this.dragState.origY + dy),
      });
    } else {
      this.updateSelectedShape({
        width: Math.max(6, Math.round(this.dragState.origW + dx)),
        height: Math.max(6, Math.round(this.dragState.origH + dy)),
      });
    }
  }

  onCanvasPointerUp(ev: PointerEvent): void {
    if (!this.dragState) return;
    const svg = this.editorSvgRef?.nativeElement;
    try {
      if (svg?.hasPointerCapture(ev.pointerId)) {
        svg.releasePointerCapture(ev.pointerId);
      }
    } catch {
      // Ignore if pointer capture already released
    }
    this.dragState = null;
  }

  saveCostume(): void {
    const t = this.target();
    if (!t) return;
    const svg = this.rawSvgDraft();
    const cleanName = this.costumeNameDraft().trim() || `Costume ${t.currentCostume + 1}`;
    this.studio.saveSelectedTargetCostume(t.currentCostume, {
      name: cleanName,
      dataFormat: 'svg',
      rawSvg: svg,
      dataUrl: svgToDataUrl(svg),
      width: this.viewBoxW(),
      height: this.viewBoxH(),
      rotationCenterX: Math.round(this.viewBoxW() / 2),
      rotationCenterY: Math.round(this.viewBoxH() / 2),
    });
    this.studio.showNotice(`Saved SVG costume "${cleanName}" onto ${t.name}`);
  }

  // ---- Sound Editor methods ----
  selectSound(idx: number): void {
    this.selectedSoundIndex.set(idx);
    this.lastLoadedSoundKey = '';
  }

  addSoundPreset(preset: SoundAsset['preset'], label: string): void {
    const newIdx = this.studio.addSoundToSelectedTarget(preset, label);
    this.selectedSoundIndex.set(newIdx);
    this.lastLoadedSoundKey = '';
    this.studio.showNotice(`Added "${label}" sound`);
  }

  deleteCurrentSound(): void {
    const t = this.target();
    if (!t || t.sounds.length === 0) return;
    const idx = Math.max(0, Math.min(this.selectedSoundIndex(), t.sounds.length - 1));
    this.studio.deleteSoundFromSelectedTarget(idx);
    this.selectedSoundIndex.set(Math.max(0, idx - 1));
    this.lastLoadedSoundKey = '';
    this.studio.showNotice('Deleted sound');
  }

  updateSynth(patch: Partial<SoundSynthConfig>): void {
    this.synthDraft.update((prev) => ({...prev, ...patch}));
  }

  applySoundEffect(effectType: 'faster' | 'slower' | 'higher' | 'lower' | 'reverse' | 'robot'): void {
    this.synthDraft.update((s) => {
      switch (effectType) {
        case 'faster':
          return {...s, durationSec: Math.max(0.06, Number((s.durationSec * 0.8).toFixed(2)))};
        case 'slower':
          return {...s, durationSec: Math.min(1.5, Number((s.durationSec * 1.25).toFixed(2)))};
        case 'higher':
          return {
            ...s,
            startFreq: Math.min(1800, Math.round(s.startFreq * 1.2)),
            endFreq: Math.min(1800, Math.round(s.endFreq * 1.2)),
          };
        case 'lower':
          return {
            ...s,
            startFreq: Math.max(80, Math.round(s.startFreq * 0.82)),
            endFreq: Math.max(80, Math.round(s.endFreq * 0.82)),
          };
        case 'reverse':
          return {...s, reverse: !s.reverse};
        case 'robot':
          return {...s, waveform: s.waveform === 'square' ? 'sawtooth' : 'square'};
      }
    });
  }

  onImportAudioFile(ev: Event): void {
    const inputEl = ev.target as HTMLInputElement;
    const file = inputEl.files?.[0];
    if (!file) return;
    const t = this.target();
    if (!t) return;

    const cleanName = file.name.replace(/\.[^.]+$/, '') || 'Imported Audio';
    const lower = file.name.toLowerCase();
    const dataFormat: SoundAsset['dataFormat'] = lower.endsWith('.mp3')
      ? 'mp3'
      : lower.endsWith('.ogg')
        ? 'ogg'
        : 'wav';

    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;

      let durationSec = 0.5;
      let rate = 22050;
      let sampleCount = 11025;
      let peaks: number[] = [];

      try {
        const arrBuf = await file.arrayBuffer();
        const Ctx =
          typeof window !== 'undefined'
            ? window.AudioContext ||
              ((window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext ?? null)
            : null;
        if (Ctx) {
          const audioCtx = new Ctx();
          try {
            const decoded = await audioCtx.decodeAudioData(arrBuf.slice(0));
            durationSec = Math.max(0.05, Number(decoded.duration.toFixed(2)));
            rate = decoded.sampleRate || 22050;
            sampleCount = decoded.length || Math.floor(rate * durationSec);
            const ch = decoded.getChannelData(0);
            const bars = 112;
            peaks = [];
            for (let i = 0; i < bars; i++) {
              const sIdx = Math.floor((i / bars) * ch.length);
              const eIdx = Math.max(sIdx + 1, Math.floor(((i + 1) / bars) * ch.length));
              let peak = 0;
              for (let j = sIdx; j < eIdx && j < ch.length; j++) {
                const abs = Math.abs(ch[j]);
                if (abs > peak) peak = abs;
              }
              peaks.push(peak);
            }
          } finally {
            void audioCtx.close().catch(() => undefined);
          }
        }
      } catch {
        // Fallback waveform peaks from raw byte amplitude when codec cannot decode in headless Chromium
        peaks = [];
      }

      if (peaks.length === 0) {
        const bytes = new Uint8Array(await file.arrayBuffer());
        const bars = 112;
        const start = bytes.length > 44 ? 44 : 0;
        const span = Math.max(1, bytes.length - start);
        for (let i = 0; i < bars; i++) {
          const b = bytes[start + Math.floor((i / bars) * span)] ?? 128;
          peaks.push(Math.max(0.08, Math.abs(b - 128) / 128));
        }
        durationSec = Math.max(0.12, Math.min(1.5, Number((span / 44100).toFixed(2))));
        sampleCount = Math.floor(22050 * durationSec);
      }

      const newIdx = this.studio.addImportedAudioToSelectedTarget({
        id: `snd-${Date.now()}`,
        name: cleanName,
        dataFormat,
        preset: 'custom',
        rate,
        sampleCount,
        dataUrl,
        durationSec,
        waveformPeaks: peaks,
        synth: {
          waveform: 'sine',
          startFreq: 440,
          endFreq: 440,
          durationSec: Math.min(1.5, Math.max(0.06, durationSec)),
          volume: 85,
        },
      });
      this.selectedSoundIndex.set(newIdx);
      this.lastLoadedSoundKey = '';
      this.studio.showNotice(`Imported audio "${cleanName}" (${dataFormat.toUpperCase()})`);
    };
    reader.readAsDataURL(file);
    inputEl.value = '';
  }

  playEditedSound(): void {
    const snd = this.activeSound();
    const synth = this.synthDraft();
    if (snd?.dataUrl) {
      this.studio.vm.playAudioDataUrl(snd.dataUrl, {...snd, synth});
      return;
    }
    this.studio.vm.playCustomSynth(synth);
  }

  saveCurrentSound(): void {
    const t = this.target();
    if (!t || t.sounds.length === 0) return;
    const idx = Math.max(0, Math.min(this.selectedSoundIndex(), t.sounds.length - 1));
    const synth = this.synthDraft();
    const cleanName = this.soundNameDraft().trim() || `Sound ${idx + 1}`;
    this.studio.saveSelectedTargetSound(idx, {
      name: cleanName,
      synth: {...synth},
      sampleCount: Math.max(1000, Math.floor(22050 * synth.durationSec)),
    });
    this.studio.showNotice(`Saved sound "${cleanName}" (${synth.waveform})`);
  }

  private drawWaveform(): void {
    const canvas = this.waveformCanvasRef?.nativeElement;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, w, h);

    const th = this.studio.currentTheme();

    // Subtle center baseline & grid
    ctx.strokeStyle = th.cssVars['--m-tint-strong'] ?? '#DBEAFE';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.stroke();

    const snd = this.activeSound();
    const synth = this.synthDraft();
    const bars = 112;
    const barW = w / bars;
    ctx.fillStyle = th.swatchHex;

    if (snd?.waveformPeaks && snd.waveformPeaks.length > 0) {
      const peaks = synth.reverse ? [...snd.waveformPeaks].reverse() : snd.waveformPeaks;
      const volScale = Math.max(0.1, Math.min(1, (synth.volume ?? 85) / 100));
      for (let i = 0; i < bars; i++) {
        const peak = (peaks[Math.floor((i / bars) * peaks.length)] ?? 0.1) * volScale;
        const barH = Math.max(2, peak * (h - 20));
        ctx.fillRect(i * barW + 1, (h - barH) / 2, Math.max(1.5, barW - 2), barH);
      }
      return;
    }

    const wavBytes = generateCustomWavBytes(synth);
    const dataView = new DataView(wavBytes.buffer, wavBytes.byteOffset, wavBytes.byteLength);
    const headerOffset = 44;
    const sampleCount = Math.floor((wavBytes.byteLength - headerOffset) / 2);
    if (sampleCount <= 0) return;

    for (let i = 0; i < bars; i++) {
      const startIdx = Math.floor((i / bars) * sampleCount);
      const endIdx = Math.max(startIdx + 1, Math.floor(((i + 1) / bars) * sampleCount));
      let peak = 0;
      for (let j = startIdx; j < endIdx && j < sampleCount; j++) {
        const sample = Math.abs(dataView.getInt16(headerOffset + j * 2, true) / 32768);
        if (sample > peak) peak = sample;
      }
      const barH = Math.max(2, peak * (h - 20));
      ctx.fillRect(i * barW + 1, (h - barH) / 2, Math.max(1.5, barW - 2), barH);
    }
  }

  // === AI COSTUME GENERATOR STATE & METHODS ===
  readonly aiCostumeModalOpen = signal<boolean>(false);
  readonly aiCostumePrompt = signal<string>('cute robot explorer');
  readonly aiCostumeStyle = signal<string>('pixel-art');
  readonly aiCostumeLoading = signal<boolean>(false);

  readonly styleOptions = [
    {id: 'pixel-art', label: '👾 Pixel Art'},
    {id: 'cartoon', label: '🎨 Cartoon Sprite'},
    {id: 'vector', label: '📐 Vector Mascot'},
    {id: 'fantasy', label: '⚔️ Fantasy RPG'},
  ];

  openAiCostumeModal(): void {
    this.aiCostumeModalOpen.set(true);
  }

  closeAiCostumeModal(): void {
    this.aiCostumeModalOpen.set(false);
  }

  onAiCostumePromptInput(event: Event): void {
    const val = (event.target as HTMLInputElement).value;
    this.aiCostumePrompt.set(val);
  }

  async generateAiCostumeNow(): Promise<void> {
    const prompt = this.aiCostumePrompt().trim() || 'submarine creature';
    const style = this.aiCostumeStyle();
    this.aiCostumeLoading.set(true);
    try {
      await this.studio.generateAiCostumeForSelected(prompt, style);
      this.closeAiCostumeModal();
    } catch {
      // Fallback handled in generator
    } finally {
      this.aiCostumeLoading.set(false);
    }
  }
}
