import {ChangeDetectionStrategy, Component, input} from '@angular/core';

@Component({
  selector: 'app-esrb-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      data-testid="esrb-badge"
      aria-label="ESRB Rating: E for Everyone"
      [class]="
        'inline-flex items-stretch rounded-md border-2 border-[#0F172A] bg-white text-[#0F172A] overflow-hidden shadow-xs select-none shrink-0 ' +
        (compact() ? 'h-8' : 'h-12')
      "
    >
      <div
        [class]="
          'bg-[#0F172A] text-white font-display font-black flex flex-col items-center justify-center leading-none ' +
          (compact() ? 'px-2 text-base' : 'px-2.5 text-2xl')
        "
      >
        <span class="text-[7px] font-bold tracking-widest uppercase opacity-90">ESRB</span>
        <span>E</span>
      </div>
      <div
        [class]="
          'flex flex-col justify-center leading-tight ' +
          (compact() ? 'px-2 text-[10px]' : 'px-2.5 text-[11px]')
        "
      >
        <span class="font-display font-extrabold tracking-wide uppercase">EVERYONE</span>
        @if (!compact()) {
          <span class="text-[10px] font-medium text-[#475569] whitespace-nowrap">
            All Ages · Kid-Safe
          </span>
        }
      </div>
    </div>
  `,
})
export class EsrbBadgeComponent {
  readonly compact = input<boolean>(false);
}
