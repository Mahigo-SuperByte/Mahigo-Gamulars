export type ExtensionId =
  | 'pen'
  | 'network'
  | 'camera'
  | 'speech'
  | 'tts'
  | 'simple3d'
  | 'api'
  | 'text_engine'
  | 'physics'
  | 'particles'
  | 'ai';

export type MahigoThemeId = 'azure' | 'pink' | 'red' | 'green' | 'yellow';

export type ProgrammingViewMode = 'blocks' | 'workflow' | 'coding';
export type BlocklyStyleId = 'scratch' | 'pxt' | 'blockly';
export type WorkflowEngineId = 'litegraph' | 'rete';
export type CodingEditorId = 'monaco' | 'codemirror';
export type CodingLanguageId = 'python' | 'javascript';

export type TtsEngineId = 'google' | 'webspeech' | 'bing';

export type Simple3DShape = 'box' | 'ball' | 'cone' | 'pyramid' | 'donut' | 'house' | 'tree';

export interface Simple3DObject {
  name: string;
  shape: Simple3DShape;
  x: number;
  y: number;
  z: number;
  rotY: number;
  rotX: number;
  size: number;
  color: string;
}

export interface Simple3DCamera {
  enabled: boolean;
  far: number;
  height: number;
  spin: number;
}

export interface TtsState {
  activeEngine: TtsEngineId;
  language: string;
  pitch: number;
  rate: number;
  speaking: boolean;
  lastSpoken: string;
  lastBackendMode: string;
}

export interface ExtensionMeta {
  id: ExtensionId;
  name: string;
  shortName: string;
  description: string;
  color: string;
  colorSecondary: string;
  colorTertiary: string;
  blockCount: number;
  categoryLabel: string;
}

export interface CustomProcedureDef {
  id: string;
  name: string;
  params: string[];
}

export interface CustomApiDef {
  id: string;
  name: string;
  method: 'GET' | 'POST';
  url: string;
  headers: Record<string, string>;
  sampleBody: string;
  lastStatus: number | null;
  lastResponse: string;
}

export interface CostumeAsset {
  id: string;
  name: string;
  dataFormat: 'svg' | 'png';
  dataUrl: string;
  rawSvg?: string;
  rotationCenterX: number;
  rotationCenterY: number;
  width: number;
  height: number;
}

export interface SoundSynthConfig {
  waveform: 'sine' | 'triangle' | 'square' | 'sawtooth';
  startFreq: number;
  endFreq: number;
  durationSec: number;
  volume: number;
  reverse?: boolean;
}

export interface SoundAsset {
  id: string;
  name: string;
  dataFormat: 'wav' | 'mp3' | 'ogg';
  preset: 'pop' | 'coin' | 'laser' | 'jump' | 'splash' | 'victory' | 'custom';
  rate: number;
  sampleCount: number;
  dataUrl?: string;
  durationSec?: number;
  waveformPeaks?: number[];
  synth?: SoundSynthConfig;
}

export interface ScratchAddonsConfig {
  fps60: boolean;
  interpolation: boolean;
  infiniteClones: boolean;
  removeFencing: boolean;
  stageGrid: boolean;
  crispPen: boolean;
  wasdToArrows: boolean;
  webglRenderer: boolean;
  theme: MahigoThemeId;
  blocklyStyle: BlocklyStyleId;
  workflowEngine: WorkflowEngineId;
  codingEditor: CodingEditorId;
  codingLanguage: CodingLanguageId;
}

export const DEFAULT_SCRATCH_ADDONS: ScratchAddonsConfig = {
  fps60: false,
  interpolation: false,
  infiniteClones: false,
  removeFencing: false,
  stageGrid: false,
  crispPen: true,
  wasdToArrows: false,
  webglRenderer: true,
  theme: 'azure',
  blocklyStyle: 'scratch',
  workflowEngine: 'litegraph',
  codingEditor: 'monaco',
  codingLanguage: 'python',
};

export type RotationStyle = 'all around' | 'left-right' | "don't rotate";

export interface SpriteEffects {
  color: number;
  brightness: number;
  ghost: number;
  pixelate: number;
  mosaic: number;
}

export interface ProjectTarget {
  id: string;
  name: string;
  isStage: boolean;
  x: number;
  y: number;
  direction: number;
  size: number;
  visible: boolean;
  draggable: boolean;
  rotationStyle: RotationStyle;
  currentCostume: number;
  costumes: CostumeAsset[];
  sounds: SoundAsset[];
  volume: number;
  layerOrder: number;
  workspaceJson: Record<string, unknown>;
}

export interface VariableDef {
  id: string;
  name: string;
  value: string | number;
  visible: boolean;
}

export interface ListDef {
  id: string;
  name: string;
  items: (string | number)[];
  visible: boolean;
}

export interface MahigoProject {
  id: string;
  title: string;
  author: string;
  publisher: 'Mahigo Gamulars';
  description: string;
  activeExtensions: ExtensionId[];
  variables: VariableDef[];
  lists: ListDef[];
  customProcedures: CustomProcedureDef[];
  customApis: CustomApiDef[];
  targets: ProjectTarget[];
  addons?: Partial<ScratchAddonsConfig>;
}

export interface GloryArchiveManifest {
  format: 'GloryFile';
  extension: '.glory';
  publisher: 'Mahigo Gamulars';
  schemaVersion: '1.1.0';
  exportedAt: string;
  projectTitle: string;
  activeExtensions: ExtensionId[];
  customApis: CustomApiDef[];
  customProcedures: CustomProcedureDef[];
  kudwasmWatchVars: string[];
  addons?: ScratchAddonsConfig;
}

export interface RuntimeSprite {
  id: string;
  templateId: string;
  name: string;
  isStage: boolean;
  isClone: boolean;
  x: number;
  y: number;
  direction: number;
  size: number;
  prevX?: number;
  prevY?: number;
  prevDirection?: number;
  prevSize?: number;
  visible: boolean;
  draggable: boolean;
  rotationStyle: RotationStyle;
  currentCostume: number;
  costumes: CostumeAsset[];
  sounds: SoundAsset[];
  volume: number;
  pitchEffect: number;
  panEffect: number;
  layerOrder: number;
  effects: SpriteEffects;
  sayText: string;
  sayMode: 'say' | 'think' | null;
  sayClearAtMs?: number;
  penDown: boolean;
  penColor: string;
  penSize: number;
  vx: number;
  vy: number;
  gravity: number;
  onFloor: boolean;
}

export interface TextStamp {
  id: string;
  text: string;
  visibleChars: number;
  targetChars: number;
  speedMs: number;
  lastStepTime: number;
  x: number;
  y: number;
  font: string;
  size: number;
  color: string;
  align: 'left' | 'center' | 'right';
  isBox: boolean;
  boxWidth: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  label?: string;
}

export interface KudWasmLogEntry {
  id: number;
  timestamp: string;
  level: 'info' | 'assert' | 'breakpoint' | 'wasm' | 'error';
  message: string;
  spriteName?: string;
}

export interface KudWasmSnapshot {
  initialized: boolean;
  pausedAtBreakpoint: string | null;
  lastCall: string;
  lastResult: number;
  memoryBytes: number;
  opcodesExecuted: number;
  frameTimeMs: number;
  memoryHex: {offset: string; hex: string; ascii: string}[];
  watchValues: Record<string, string | number>;
  logs: KudWasmLogEntry[];
}

export interface NetworkMessage {
  id: number;
  channel: string;
  sender: string;
  payload: string;
  timestamp: number;
}

export interface CameraState {
  x: number;
  y: number;
  zoom: number;
  followTarget: string | null;
  shakeIntensity: number;
  videoEnabled: boolean;
  videoFlipped: boolean;
  videoTransparency: number;
  motionLevel: number;
}

export interface SpeechState {
  listening: boolean;
  lastText: string;
  pitch: number;
  rate: number;
  supported: boolean;
}

export interface ApiRuntimeState {
  loading: boolean;
  lastStatus: number;
  lastResponse: string;
  headers: Record<string, string>;
}

export type AiProviderId = 'puter' | 'pollinations' | 'mahigo_cloud';

export interface AiRuntimeState {
  busy: boolean;
  lastPrompt: string;
  lastResponse: string;
  lastImageUrl: string;
  activeProvider: AiProviderId;
  history: {prompt: string; response: string; provider: AiProviderId; timestamp: number}[];
}

export interface UserAccount {
  id: string;
  username: string;
  email: string;
  avatar: string;
  bio?: string;
  createdAt: number;
}

export interface SavedProjectSummary {
  id: string;
  userId: string;
  title: string;
  description: string;
  author: string;
  targetsCount: number;
  updatedAt: number;
  createdAt: number;
  thumbnailSvg?: string;
  savedToAccount?: boolean;
  savedToIndexedDb?: boolean;
  sizeBytes?: number;
}

export type TemplateCategoryId =
  | 'arcade'
  | 'simple3d'
  | 'pen_art'
  | 'physics'
  | 'tts_stories'
  | 'ai_npcs'
  | 'kudwasm'
  | 'music'
  | 'quiz'
  | 'space';

export type TemplateDifficulty = 'Beginner' | 'Intermediate' | 'Creator';

export interface TemplateCatalogEntry {
  id: string;
  index: number;
  title: string;
  category: TemplateCategoryId;
  categoryLabel: string;
  description: string;
  extensions: ExtensionId[];
  theme: MahigoThemeId;
  difficulty: TemplateDifficulty;
  spriteKey: string;
  secondarySpriteKey: string;
  backdropIndex: number;
}

export interface PublishedProjectSummary {
  id: string;
  userId: string;
  title: string;
  description: string;
  author: string;
  authorAvatar?: string;
  targetsCount: number;
  publishedAt: number;
  updatedAt: number;
  thumbnailSvg?: string;
  likes: number;
  views: number;
  tags: string[];
  sizeBytes?: number;
}

export interface WsClientMessage {
  id?: string;
  type:
    | 'auth'
    | 'ping'
    | 'list_projects'
    | 'list_published'
    | 'save_project'
    | 'publish_project'
    | 'get_project'
    | 'like_project'
    | 'delete_project';
  token?: string;
  username?: string;
  projectId?: string;
  published?: boolean;
  search?: string;
  tag?: string;
  payload?: Record<string, unknown>;
}

export interface WsServerMessage {
  replyTo?: string;
  type:
    | 'connected'
    | 'pong'
    | 'auth_success'
    | 'projects_list'
    | 'published_list'
    | 'project_saved'
    | 'project_published'
    | 'project_data'
    | 'project_liked'
    | 'project_deleted'
    | 'online_stats'
    | 'error';
  ok?: boolean;
  error?: string;
  user?: UserAccount;
  onlineCount?: number;
  projects?: SavedProjectSummary[];
  publishedProjects?: PublishedProjectSummary[];
  project?: SavedProjectSummary | PublishedProjectSummary;
  projectJson?: MahigoProject;
  likes?: number;
}
