import {ChangeDetectionStrategy, Component, inject, signal} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {CustomApiDef} from '../engine/types';
import {StudioService} from '../services/studio.service';

@Component({
  selector: 'app-custom-api-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule],
  template: `
    <div class="bg-white rounded-xl border border-[#D6E4FF] p-5 space-y-6 h-full overflow-y-auto">
      <!-- Custom API Builder Section -->
      <section class="space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#EFF6FF]">
          <div>
            <h2 class="font-display font-bold text-lg text-[#0F294D]">
              API &amp; Custom API Integrated Blocks
            </h2>
            <p class="text-xs text-[#47648E]">
              Register REST endpoints and insert live API blocks directly into your Scratch game.
            </p>
          </div>
          <div class="flex flex-wrap gap-2">
            <button
              type="button"
              (click)="applyPreset('trivia', 'GET', '/api/mahigo/trivia', '{}')"
              class="px-2.5 py-1 rounded-md bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1D4ED8] text-xs font-semibold cursor-pointer"
            >
              Preset: Trivia API
            </button>
            <button
              type="button"
              (click)="applyPreset('weather', 'GET', '/api/mahigo/weather?city=AzureBay', '{}')"
              class="px-2.5 py-1 rounded-md bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1D4ED8] text-xs font-semibold cursor-pointer"
            >
              Preset: Weather API
            </button>
            <button
              type="button"
              (click)="applyPreset('leaderboard', 'POST', '/api/mahigo/leaderboard', '{&quot;player&quot;:&quot;MahigoKid&quot;,&quot;score&quot;:250,&quot;game&quot;:&quot;Ocean Dasher&quot;}')"
              class="px-2.5 py-1 rounded-md bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1D4ED8] text-xs font-semibold cursor-pointer"
            >
              Preset: Post Score
            </button>
          </div>
        </div>

        <form (ngSubmit)="saveAndTest()" class="grid grid-cols-1 sm:grid-cols-12 gap-3 p-4 rounded-xl bg-[#F8FBFF] border border-[#D6E4FF] text-xs">
          <label class="sm:col-span-3 flex flex-col gap-1">
            <span class="font-semibold text-[#33517A]">API Block Name</span>
            <input
              type="text"
              [(ngModel)]="apiName"
              name="apiName"
              required
              placeholder="myApi"
              class="px-2.5 py-1.5 rounded-lg border border-[#BFDBFE] bg-white"
            />
          </label>

          <label class="sm:col-span-2 flex flex-col gap-1">
            <span class="font-semibold text-[#33517A]">Method</span>
            <select
              [(ngModel)]="apiMethod"
              name="apiMethod"
              class="px-2.5 py-1.5 rounded-lg border border-[#BFDBFE] bg-white"
            >
              <option value="GET">GET</option>
              <option value="POST">POST</option>
            </select>
          </label>

          <label class="sm:col-span-7 flex flex-col gap-1">
            <span class="font-semibold text-[#33517A]">Endpoint URL</span>
            <input
              type="text"
              [(ngModel)]="apiUrl"
              name="apiUrl"
              required
              placeholder="/api/mahigo/trivia"
              class="px-2.5 py-1.5 rounded-lg border border-[#BFDBFE] bg-white font-mono"
            />
          </label>

          @if (apiMethod === 'POST') {
            <label class="sm:col-span-12 flex flex-col gap-1">
              <span class="font-semibold text-[#33517A]">JSON Body</span>
              <input
                type="text"
                [(ngModel)]="apiBody"
                name="apiBody"
                class="px-2.5 py-1.5 rounded-lg border border-[#BFDBFE] bg-white font-mono"
              />
            </label>
          }

          <div class="sm:col-span-12 flex flex-wrap items-center justify-end gap-2 pt-1">
            <button
              type="submit"
              class="px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold cursor-pointer"
            >
              Save &amp; Test Endpoint
            </button>
          </div>
        </form>

        <!-- Saved Custom APIs List -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
          @for (api of studio.project().customApis; track api.id) {
            <div class="p-3.5 rounded-xl border border-[#D6E4FF] bg-white space-y-2.5">
              <div class="flex items-center justify-between gap-2">
                <div class="min-w-0">
                  <div class="font-display font-bold text-sm text-[#0F294D] truncate">
                    {{ api.name }} · {{ api.method }}
                  </div>
                  <div class="text-[11px] font-mono text-[#47648E] truncate">
                    {{ api.url }}
                  </div>
                </div>
                <div class="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    (click)="testExisting(api)"
                    class="px-2.5 py-1 rounded bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1D4ED8] text-[11px] font-bold cursor-pointer"
                  >
                    Test
                  </button>
                  <button
                    type="button"
                    (click)="insertApiBlock(api)"
                    class="px-2.5 py-1 rounded bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[11px] font-bold cursor-pointer"
                  >
                    Insert Block
                  </button>
                  <button
                    type="button"
                    (click)="studio.removeCustomApi(api.id)"
                    [attr.aria-label]="'Remove API ' + api.name"
                    class="px-2 py-1 rounded border border-[#D6E4FF] text-[#47648E] hover:bg-[#EFF6FF] text-[11px] cursor-pointer"
                  >
                    ×
                  </button>
                </div>
              </div>

              @if (api.lastResponse) {
                <pre class="p-2 rounded bg-[#F8FBFF] border border-[#EFF6FF] font-mono text-[11px] text-[#0F294D] overflow-x-auto max-h-24">{{ api.lastResponse }}</pre>
              }
            </div>
          }
        </div>

        @if (testOutput()) {
          <div class="p-3 rounded-xl bg-[#0F294D] text-[#EFF6FF] font-mono text-xs space-y-1">
            <div class="text-[#93C5FD]">Live Response (Status {{ studio.vmSnapshot().api.lastStatus }})</div>
            <pre class="overflow-x-auto max-h-32 whitespace-pre-wrap">{{ testOutput() }}</pre>
          </div>
        }
      </section>

      <!-- Network Room Simulator -->
      <section class="pt-4 border-t border-[#D6E4FF] space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="font-display font-bold text-base text-[#0F294D]">
              Network Room &amp; Cloud Sync ({{ studio.vmSnapshot().networkRoom }})
            </h3>
            <p class="text-xs text-[#47648E]">
              Open two browser tabs to test real-time BroadcastChannel messages and shared cloud keys.
            </p>
          </div>
          <span class="text-xs font-mono font-semibold text-[#1D4ED8]">
            {{ studio.vmSnapshot().networkConnected ? 'Connected · ' + studio.vmSnapshot().networkPingMs + ' ms' : 'Standby' }}
          </span>
        </div>

        <form (ngSubmit)="sendNetMessage()" class="flex flex-wrap gap-2 text-xs">
          <input
            type="text"
            [(ngModel)]="netChannel"
            name="netChannel"
            aria-label="Network channel"
            placeholder="channel (e.g. chat)"
            class="w-36 px-2.5 py-1.5 rounded-lg border border-[#BFDBFE] bg-white"
          />
          <input
            type="text"
            [(ngModel)]="netPayload"
            name="netPayload"
            aria-label="Network payload"
            placeholder="message payload..."
            class="flex-1 min-w-[160px] px-2.5 py-1.5 rounded-lg border border-[#BFDBFE] bg-white"
          />
          <button
            type="submit"
            class="px-3.5 py-1.5 rounded-lg bg-[#0369A1] hover:bg-[#075985] text-white font-bold cursor-pointer"
          >
            Broadcast Message
          </button>
        </form>

        @if (studio.vmSnapshot().networkMessages.length > 0) {
          <div class="max-h-32 overflow-y-auto space-y-1 text-xs">
            @for (m of studio.vmSnapshot().networkMessages.slice(0, 6); track m.id) {
              <div class="px-3 py-1.5 rounded-lg bg-[#F8FBFF] border border-[#D6E4FF] flex items-center justify-between gap-2">
                <span class="font-semibold text-[#1D4ED8]">#{{ m.channel }} · {{ m.sender }}</span>
                <span class="text-[#0F294D] truncate">{{ m.payload }}</span>
              </div>
            }
          </div>
        }
      </section>
    </div>
  `,
})
export class CustomApiPanelComponent {
  readonly studio = inject(StudioService);

  apiName = 'trivia';
  apiMethod: 'GET' | 'POST' = 'GET';
  apiUrl = '/api/mahigo/trivia';
  apiBody = '{}';
  readonly testOutput = signal<string>('');

  netChannel = 'chat';
  netPayload = 'Hello Mahigo Players!';

  applyPreset(name: string, method: 'GET' | 'POST', url: string, body: string): void {
    this.apiName = name;
    this.apiMethod = method;
    this.apiUrl = url;
    this.apiBody = body;
  }

  async saveAndTest(): Promise<void> {
    const def: CustomApiDef = {
      id: `api_${this.apiName.trim()}_${Date.now()}`,
      name: this.apiName.trim() || 'customApi',
      method: this.apiMethod,
      url: this.apiUrl.trim(),
      headers: {},
      sampleBody: this.apiBody,
      lastStatus: null,
      lastResponse: '',
    };
    const res = await this.studio.vm.executeHttpCall(
      def.method,
      def.url,
      def.method === 'POST' ? def.sampleBody : undefined,
      undefined,
      def,
    );
    def.lastStatus = res.status;
    def.lastResponse = res.response;
    this.studio.saveCustomApi(def);
    this.testOutput.set(res.response);
    if (!this.studio.activeExtensions().includes('api')) {
      this.studio.toggleExtension('api');
    }
  }

  async testExisting(api: CustomApiDef): Promise<void> {
    const res = await this.studio.vm.executeHttpCall(
      api.method,
      api.url,
      api.method === 'POST' ? api.sampleBody : undefined,
      undefined,
      api,
    );
    this.studio.saveCustomApi({...api, lastStatus: res.status, lastResponse: res.response});
    this.testOutput.set(res.response);
  }

  insertApiBlock(api: CustomApiDef): void {
    if (!this.studio.activeExtensions().includes('api')) {
      this.studio.toggleExtension('api');
    }
    this.studio.activeCategoryId.set('ext_api');
    this.studio.insertBlockIntoWorkspace('api_call_custom', {NAME: api.name});
  }

  sendNetMessage(): void {
    this.studio.vm.connectNetworkRoom('mahigo-lobby');
    this.studio.vm.sendNetworkMessage(this.netChannel, this.netPayload, 'StudioConsole');
  }
}
