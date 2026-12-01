import {ChangeDetectionStrategy, Component, inject} from '@angular/core';
import {EXTENSION_CATALOG} from '../engine/blocks-catalog';
import {ExtensionId} from '../engine/types';
import {StudioService} from '../services/studio.service';

@Component({
  selector: 'app-extension-modal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="extensions-dialog-title"
      class="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
    >
      <div class="w-full max-w-4xl max-h-[88vh] bg-white rounded-2xl border border-[var(--m-border-strong)] shadow-xl flex flex-col overflow-hidden">
        <!-- Header -->
        <div class="px-6 py-4 bg-[var(--m-soft)] border-b border-[var(--m-border)] flex items-center justify-between gap-4">
          <div>
            <h2 id="extensions-dialog-title" class="font-display font-bold text-xl text-[var(--m-ink)]">
              Mahigo Extension Library
            </h2>
            <p class="text-xs text-[var(--m-muted)]">
              Add or remove Scratch extension blocks anytime. Active extensions appear in your Blockly toolbox.
            </p>
          </div>
          <button
            type="button"
            (click)="studio.extensionsModalOpen.set(false)"
            class="px-3.5 py-2 rounded-lg bg-white border border-[var(--m-border-strong)] text-xs font-bold text-[var(--m-primary-hover)] hover:bg-[var(--m-tint)] cursor-pointer whitespace-nowrap"
          >
            Done
          </button>
        </div>

        <!-- Grid -->
        <div class="p-6 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          @for (ext of catalog; track ext.id) {
            @let active = isActive(ext.id);
            <div
              [class]="
                'rounded-xl border p-4 flex flex-col justify-between gap-4 transition-colors ' +
                (active
                  ? 'bg-[var(--m-tint)] border-[var(--m-primary)]'
                  : 'bg-white border-[var(--m-border)]')
              "
            >
              <div class="space-y-2">
                <div class="flex items-center justify-between gap-2">
                  <span class="font-display font-bold text-base text-[var(--m-ink)]">
                    {{ ext.name }}
                  </span>
                  <span
                    class="w-3.5 h-3.5 rounded-full shrink-0 border border-black/15"
                    [style.background-color]="ext.color"
                    aria-hidden="true"
                  ></span>
                </div>
                <p class="text-xs leading-relaxed text-[var(--m-muted)]">
                  {{ ext.description }}
                </p>
                <div class="text-[11px] font-medium text-[var(--m-primary-hover)]">
                  {{ ext.blockCount }} functional blocks · {{ active ? 'Enabled' : 'Available' }}
                </div>
              </div>

              <button
                type="button"
                [attr.data-testid]="'ext-toggle-' + ext.id"
                (click)="studio.toggleExtension(ext.id)"
                [class]="
                  'w-full py-2 px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ' +
                  (active
                    ? 'bg-white border border-[var(--m-border-strong)] text-[var(--m-primary-hover)] hover:bg-[var(--m-tint-strong)]'
                    : 'bg-[var(--m-primary)] hover:bg-[var(--m-primary-hover)] text-white')
                "
              >
                {{ active ? 'Remove Extension' : 'Add Extension' }}
              </button>
            </div>
          }
        </div>
      </div>
    </div>
  `,
})
export class ExtensionModalComponent {
  readonly studio = inject(StudioService);
  readonly catalog = EXTENSION_CATALOG;

  isActive(id: ExtensionId): boolean {
    return this.studio.activeExtensions().includes(id);
  }
}
