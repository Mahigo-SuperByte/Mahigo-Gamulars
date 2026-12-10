import {CodingLanguageId} from './types';

export interface BlockJsonNode {
  type: string;
  id?: string;
  x?: number;
  y?: number;
  fields?: Record<string, unknown>;
  inputs?: Record<string, {block?: BlockJsonNode; shadow?: BlockJsonNode}>;
  next?: {block?: BlockJsonNode};
}

export interface WorkflowNodeParam {
  key: string;
  label: string;
  type: 'number' | 'text' | 'select';
  options?: {label: string; value: string}[];
}

export type WorkflowNodeCategory = 'event' | 'control' | 'motion' | 'looks' | 'data' | 'fx';

export interface WorkflowNodeTemplate {
  kind: string;
  blockType: string;
  title: string;
  category: WorkflowNodeCategory;
  color: string;
  hasFlowIn: boolean;
  hasFlowOut: boolean;
  hasBodyOut?: boolean;
  hasElseOut?: boolean;
  defaults: Record<string, string | number>;
  params: WorkflowNodeParam[];
}

export interface WorkflowNodeData {
  id: string;
  kind: string;
  title: string;
  x: number;
  y: number;
  params: Record<string, string | number>;
  rawBlock?: BlockJsonNode;
}

export interface WorkflowEdgeData {
  id: string;
  sourceId: string;
  sourcePort: 'out' | 'body' | 'else';
  targetId: string;
  targetPort: 'in';
}

export interface MahigoWorkflowGraph {
  nodes: WorkflowNodeData[];
  edges: WorkflowEdgeData[];
}

export interface CodeParseResult {
  workspaceJson: {blocks: {languageVersion: number; blocks: BlockJsonNode[]}};
  diagnostics: string[];
  hatCount: number;
  statementCount: number;
}

const KEY_OPTIONS = [
  {label: 'space', value: 'space'},
  {label: 'up arrow', value: 'up arrow'},
  {label: 'down arrow', value: 'down arrow'},
  {label: 'right arrow', value: 'right arrow'},
  {label: 'left arrow', value: 'left arrow'},
  {label: 'w', value: 'w'},
  {label: 'a', value: 'a'},
  {label: 's', value: 's'},
  {label: 'd', value: 'd'},
  {label: 'any', value: 'any'},
];

const SOUND_OPTIONS = [
  {label: 'Bubble Pop', value: 'pop'},
  {label: 'Pearl Chime', value: 'coin'},
  {label: 'Beep Laser', value: 'laser'},
  {label: 'Bounce Jump', value: 'jump'},
  {label: 'Ocean Splash', value: 'splash'},
  {label: 'Victory Fanfare', value: 'victory'},
];

const COLOR_SELECT_OPTIONS = [
  {label: 'Cobalt Blue', value: '#2563EB'},
  {label: 'Sky Blue', value: '#38BDF8'},
  {label: 'Emerald', value: '#10B981'},
  {label: 'Amber', value: '#F59E0B'},
  {label: 'Coral Red', value: '#EF4444'},
];

const SHAPE_3D_OPTIONS = [
  {label: 'box', value: 'box'},
  {label: 'ball', value: 'ball'},
  {label: 'house', value: 'house'},
  {label: 'tree', value: 'tree'},
];

export const WORKFLOW_NODE_TEMPLATES: WorkflowNodeTemplate[] = [
  {
    kind: 'mahigo/blue_flag',
    blockType: 'event_whenflagclicked',
    title: 'When Blue Flag Clicked',
    category: 'event',
    color: '#2563EB',
    hasFlowIn: false,
    hasFlowOut: true,
    defaults: {},
    params: [],
  },
  {
    kind: 'mahigo/when_key',
    blockType: 'event_whenkeypressed',
    title: 'When Key Pressed',
    category: 'event',
    color: '#D97706',
    hasFlowIn: false,
    hasFlowOut: true,
    defaults: {key: 'space'},
    params: [{key: 'key', label: 'Key', type: 'select', options: KEY_OPTIONS}],
  },
  {
    kind: 'mahigo/when_clicked',
    blockType: 'event_whenthisspriteclicked',
    title: 'When Sprite Clicked',
    category: 'event',
    color: '#D97706',
    hasFlowIn: false,
    hasFlowOut: true,
    defaults: {},
    params: [],
  },
  {
    kind: 'mahigo/forever',
    blockType: 'control_forever',
    title: 'Forever Loop',
    category: 'control',
    color: '#EA580C',
    hasFlowIn: true,
    hasFlowOut: false,
    hasBodyOut: true,
    defaults: {},
    params: [],
  },
  {
    kind: 'mahigo/repeat',
    blockType: 'control_repeat',
    title: 'Repeat N Times',
    category: 'control',
    color: '#EA580C',
    hasFlowIn: true,
    hasFlowOut: true,
    hasBodyOut: true,
    defaults: {times: 10},
    params: [{key: 'times', label: 'Times', type: 'number'}],
  },
  {
    kind: 'mahigo/if_key',
    blockType: 'control_if',
    title: 'If Key / Touching',
    category: 'control',
    color: '#EA580C',
    hasFlowIn: true,
    hasFlowOut: true,
    hasBodyOut: true,
    defaults: {conditionKind: 'key_pressed', target: 'right arrow'},
    params: [
      {
        key: 'conditionKind',
        label: 'Check',
        type: 'select',
        options: [
          {label: 'Key Pressed', value: 'key_pressed'},
          {label: 'Mouse Down', value: 'mouse_down'},
          {label: 'Touching Edge/Sprite', value: 'touching'},
        ],
      },
      {key: 'target', label: 'Key / Target', type: 'text'},
    ],
  },
  {
    kind: 'mahigo/wait',
    blockType: 'control_wait',
    title: 'Wait Seconds',
    category: 'control',
    color: '#EA580C',
    hasFlowIn: true,
    hasFlowOut: true,
    defaults: {secs: 0.5},
    params: [{key: 'secs', label: 'Secs', type: 'number'}],
  },
  {
    kind: 'mahigo/move',
    blockType: 'motion_movesteps',
    title: 'Move Steps',
    category: 'motion',
    color: '#2563EB',
    hasFlowIn: true,
    hasFlowOut: true,
    defaults: {steps: 10},
    params: [{key: 'steps', label: 'Steps', type: 'number'}],
  },
  {
    kind: 'mahigo/turn_right',
    blockType: 'motion_turnright',
    title: 'Turn Right',
    category: 'motion',
    color: '#2563EB',
    hasFlowIn: true,
    hasFlowOut: true,
    defaults: {degrees: 15},
    params: [{key: 'degrees', label: 'Deg', type: 'number'}],
  },
  {
    kind: 'mahigo/turn_left',
    blockType: 'motion_turnleft',
    title: 'Turn Left',
    category: 'motion',
    color: '#2563EB',
    hasFlowIn: true,
    hasFlowOut: true,
    defaults: {degrees: 15},
    params: [{key: 'degrees', label: 'Deg', type: 'number'}],
  },
  {
    kind: 'mahigo/go_xy',
    blockType: 'motion_gotoxy',
    title: 'Go To X / Y',
    category: 'motion',
    color: '#2563EB',
    hasFlowIn: true,
    hasFlowOut: true,
    defaults: {x: 0, y: 0},
    params: [
      {key: 'x', label: 'X', type: 'number'},
      {key: 'y', label: 'Y', type: 'number'},
    ],
  },
  {
    kind: 'mahigo/change_x',
    blockType: 'motion_changexby',
    title: 'Change X By',
    category: 'motion',
    color: '#2563EB',
    hasFlowIn: true,
    hasFlowOut: true,
    defaults: {dx: 8},
    params: [{key: 'dx', label: 'dX', type: 'number'}],
  },
  {
    kind: 'mahigo/change_y',
    blockType: 'motion_changeyby',
    title: 'Change Y By',
    category: 'motion',
    color: '#2563EB',
    hasFlowIn: true,
    hasFlowOut: true,
    defaults: {dy: 8},
    params: [{key: 'dy', label: 'dY', type: 'number'}],
  },
  {
    kind: 'mahigo/bounce',
    blockType: 'motion_ifonedgebounce',
    title: 'If On Edge Bounce',
    category: 'motion',
    color: '#2563EB',
    hasFlowIn: true,
    hasFlowOut: true,
    defaults: {},
    params: [],
  },
  {
    kind: 'mahigo/say',
    blockType: 'looks_sayforsecs',
    title: 'Say Message',
    category: 'looks',
    color: '#7C3AED',
    hasFlowIn: true,
    hasFlowOut: true,
    defaults: {message: 'Hello Mahigo!', secs: 2},
    params: [
      {key: 'message', label: 'Message', type: 'text'},
      {key: 'secs', label: 'Secs', type: 'number'},
    ],
  },
  {
    kind: 'mahigo/next_costume',
    blockType: 'looks_nextcostume',
    title: 'Next Costume',
    category: 'looks',
    color: '#7C3AED',
    hasFlowIn: true,
    hasFlowOut: true,
    defaults: {},
    params: [],
  },
  {
    kind: 'mahigo/change_var',
    blockType: 'data_changevariableby',
    title: 'Change Variable',
    category: 'data',
    color: '#DC2626',
    hasFlowIn: true,
    hasFlowOut: true,
    defaults: {varName: 'score', value: 1},
    params: [
      {key: 'varName', label: 'Var', type: 'text'},
      {key: 'value', label: 'By', type: 'number'},
    ],
  },
  {
    kind: 'mahigo/set_var',
    blockType: 'data_setvariableto',
    title: 'Set Variable',
    category: 'data',
    color: '#DC2626',
    hasFlowIn: true,
    hasFlowOut: true,
    defaults: {varName: 'score', value: 0},
    params: [
      {key: 'varName', label: 'Var', type: 'text'},
      {key: 'value', label: 'To', type: 'number'},
    ],
  },
  {
    kind: 'mahigo/sound',
    blockType: 'sound_play',
    title: 'Play Sound',
    category: 'fx',
    color: '#C026D3',
    hasFlowIn: true,
    hasFlowOut: true,
    defaults: {sound: 'pop'},
    params: [{key: 'sound', label: 'Sound', type: 'select', options: SOUND_OPTIONS}],
  },
  {
    kind: 'mahigo/particles',
    blockType: 'particles_burst',
    title: 'Burst Particles',
    category: 'fx',
    color: '#0284C7',
    hasFlowIn: true,
    hasFlowOut: true,
    defaults: {count: 16, color: '#2563EB'},
    params: [
      {key: 'count', label: 'Count', type: 'number'},
      {key: 'color', label: 'Color', type: 'select', options: COLOR_SELECT_OPTIONS},
    ],
  },
  {
    kind: 'mahigo/draw_text',
    blockType: 'text_engine_draw',
    title: 'Draw Canvas Text',
    category: 'fx',
    color: '#1D4ED8',
    hasFlowIn: true,
    hasFlowOut: true,
    defaults: {text: 'MAHIGO', x: 0, y: 140},
    params: [
      {key: 'text', label: 'Text', type: 'text'},
      {key: 'x', label: 'X', type: 'number'},
      {key: 'y', label: 'Y', type: 'number'},
    ],
  },
  {
    kind: 'mahigo/add_3d',
    blockType: 'simple3d_add_thing',
    title: 'Add 3D Object',
    category: 'fx',
    color: '#0EA5E9',
    hasFlowIn: true,
    hasFlowOut: true,
    defaults: {shape: 'box', name: 'cube1', x: 0, y: 0, z: 0},
    params: [
      {key: 'shape', label: 'Shape', type: 'select', options: SHAPE_3D_OPTIONS},
      {key: 'name', label: 'Name', type: 'text'},
      {key: 'x', label: 'X', type: 'number'},
      {key: 'y', label: 'Y', type: 'number'},
      {key: 'z', label: 'Z', type: 'number'},
    ],
  },
  {
    kind: 'mahigo/impulse',
    blockType: 'physics_impulse',
    title: 'Physics Impulse',
    category: 'fx',
    color: '#1E40AF',
    hasFlowIn: true,
    hasFlowOut: true,
    defaults: {ix: 0, iy: 12},
    params: [
      {key: 'ix', label: 'iX', type: 'number'},
      {key: 'iy', label: 'iY', type: 'number'},
    ],
  },
  {
    kind: 'mahigo/tts',
    blockType: 'tts_speak',
    title: 'Speak Text (TTS)',
    category: 'fx',
    color: '#0369A1',
    hasFlowIn: true,
    hasFlowOut: true,
    defaults: {text: 'Blue flag started!'},
    params: [{key: 'text', label: 'Speech', type: 'text'}],
  },
];

export function getWorkflowTemplateByKind(kind: string): WorkflowNodeTemplate | undefined {
  return WORKFLOW_NODE_TEMPLATES.find((t) => t.kind === kind);
}

function numShadow(val: number): {shadow: BlockJsonNode} {
  return {shadow: {type: 'math_number', fields: {NUM: Number.isFinite(val) ? val : 0}}};
}

function textShadow(val: string): {shadow: BlockJsonNode} {
  return {shadow: {type: 'text', fields: {TEXT: String(val ?? '')}}};
}

function readInputNum(block: BlockJsonNode | undefined, inputName: string, fallback: number): number {
  const slot = block?.inputs?.[inputName];
  const node = slot?.block ?? slot?.shadow;
  if (!node) return fallback;
  if (node.type === 'math_number' && node.fields?.['NUM'] !== undefined) {
    const parsed = Number(node.fields['NUM']);
    return Number.isFinite(parsed) ? parsed : fallback;
  }
  return fallback;
}

function readInputStr(block: BlockJsonNode | undefined, inputName: string, fallback: string): string {
  const slot = block?.inputs?.[inputName];
  const node = slot?.block ?? slot?.shadow;
  if (!node) return fallback;
  if (node.type === 'text' && node.fields?.['TEXT'] !== undefined) {
    return String(node.fields['TEXT']);
  }
  if (node.type === 'math_number' && node.fields?.['NUM'] !== undefined) {
    return String(node.fields['NUM']);
  }
  return fallback;
}

function readExprStr(
  node: BlockJsonNode | undefined,
  lang: CodingLanguageId,
  fallback: string,
): string {
  if (!node) return fallback;
  switch (node.type) {
    case 'math_number':
      return String(Number(node.fields?.['NUM'] ?? 0));
    case 'text':
      return JSON.stringify(String(node.fields?.['TEXT'] ?? ''));
    case 'data_variable':
      return sanitizeIdent(String(node.fields?.['VARIABLE'] ?? 'score'));
    case 'motion_xposition':
      return 'sprite.x';
    case 'motion_yposition':
      return 'sprite.y';
    case 'motion_direction':
      return 'sprite.direction';
    case 'sensing_answer':
      return 'sensing.answer()';
    case 'sensing_timer':
      return 'sensing.timer()';
    case 'sensing_mousex':
      return lang === 'python' ? 'sensing.mouse_x()' : 'sensing.mouseX()';
    case 'sensing_mousey':
      return lang === 'python' ? 'sensing.mouse_y()' : 'sensing.mouseY()';
    case 'kudwasm_call': {
      const fn = String(node.fields?.['FN'] ?? 'fib');
      const a = readExprStr(node.inputs?.['A']?.block ?? node.inputs?.['A']?.shadow, lang, '10');
      const b = readExprStr(node.inputs?.['B']?.block ?? node.inputs?.['B']?.shadow, lang, '0');
      return `kudwasm.call(${JSON.stringify(fn)}, ${a}, ${b})`;
    }
    case 'kudwasm_mem_read': {
      const addr = readExprStr(node.inputs?.['ADDR']?.block ?? node.inputs?.['ADDR']?.shadow, lang, '0');
      return lang === 'python' ? `kudwasm.read_i32(${addr})` : `kudwasm.readI32(${addr})`;
    }
    case 'operator_add': {
      const a = readExprStr(node.inputs?.['NUM1']?.block ?? node.inputs?.['NUM1']?.shadow, lang, '0');
      const b = readExprStr(node.inputs?.['NUM2']?.block ?? node.inputs?.['NUM2']?.shadow, lang, '0');
      return `(${a} + ${b})`;
    }
    case 'operator_subtract': {
      const a = readExprStr(node.inputs?.['NUM1']?.block ?? node.inputs?.['NUM1']?.shadow, lang, '0');
      const b = readExprStr(node.inputs?.['NUM2']?.block ?? node.inputs?.['NUM2']?.shadow, lang, '0');
      return `(${a} - ${b})`;
    }
    case 'operator_multiply': {
      const a = readExprStr(node.inputs?.['NUM1']?.block ?? node.inputs?.['NUM1']?.shadow, lang, '1');
      const b = readExprStr(node.inputs?.['NUM2']?.block ?? node.inputs?.['NUM2']?.shadow, lang, '1');
      return `(${a} * ${b})`;
    }
    case 'operator_divide': {
      const a = readExprStr(node.inputs?.['NUM1']?.block ?? node.inputs?.['NUM1']?.shadow, lang, '1');
      const b = readExprStr(node.inputs?.['NUM2']?.block ?? node.inputs?.['NUM2']?.shadow, lang, '1');
      return `(${a} / ${b})`;
    }
    case 'operator_random': {
      const a = readExprStr(node.inputs?.['FROM']?.block ?? node.inputs?.['FROM']?.shadow, lang, '1');
      const b = readExprStr(node.inputs?.['TO']?.block ?? node.inputs?.['TO']?.shadow, lang, '10');
      return lang === 'python' ? `random.randint(${a}, ${b})` : `Math.randomRange(${a}, ${b})`;
    }
    case 'operator_join': {
      const a = readExprStr(node.inputs?.['STRING1']?.block ?? node.inputs?.['STRING1']?.shadow, lang, '""');
      const b = readExprStr(node.inputs?.['STRING2']?.block ?? node.inputs?.['STRING2']?.shadow, lang, '""');
      return `(${a} + ${b})`;
    }
    default:
      return fallback;
  }
}

function readCondStr(node: BlockJsonNode | undefined, lang: CodingLanguageId): string {
  if (!node) return lang === 'python' ? 'True' : 'true';
  switch (node.type) {
    case 'sensing_keypressed': {
      const key = JSON.stringify(String(node.fields?.['KEY_OPTION'] ?? 'space'));
      return lang === 'python' ? `sensing.key_pressed(${key})` : `sensing.keyPressed(${key})`;
    }
    case 'sensing_touchingobject': {
      const target = JSON.stringify(String(node.fields?.['TOUCHINGOBJECTMENU'] ?? '_edge_'));
      return `sprite.touching(${target})`;
    }
    case 'sensing_mousedown':
      return lang === 'python' ? 'sensing.mouse_down()' : 'sensing.mouseDown()';
    case 'operator_gt': {
      const a = readExprStr(node.inputs?.['OPERAND1']?.block ?? node.inputs?.['OPERAND1']?.shadow, lang, '0');
      const b = readExprStr(node.inputs?.['OPERAND2']?.block ?? node.inputs?.['OPERAND2']?.shadow, lang, '0');
      return `${a} > ${b}`;
    }
    case 'operator_lt': {
      const a = readExprStr(node.inputs?.['OPERAND1']?.block ?? node.inputs?.['OPERAND1']?.shadow, lang, '0');
      const b = readExprStr(node.inputs?.['OPERAND2']?.block ?? node.inputs?.['OPERAND2']?.shadow, lang, '0');
      return `${a} < ${b}`;
    }
    case 'operator_equals': {
      const a = readExprStr(node.inputs?.['OPERAND1']?.block ?? node.inputs?.['OPERAND1']?.shadow, lang, '0');
      const b = readExprStr(node.inputs?.['OPERAND2']?.block ?? node.inputs?.['OPERAND2']?.shadow, lang, '0');
      return `${a} == ${b}`;
    }
    case 'operator_not': {
      const inner = readCondStr(node.inputs?.['OPERAND']?.block, lang);
      return lang === 'python' ? `not (${inner})` : `!(${inner})`;
    }
    case 'operator_and': {
      const a = readCondStr(node.inputs?.['OPERAND1']?.block, lang);
      const b = readCondStr(node.inputs?.['OPERAND2']?.block, lang);
      return lang === 'python' ? `(${a}) and (${b})` : `(${a}) && (${b})`;
    }
    case 'operator_or': {
      const a = readCondStr(node.inputs?.['OPERAND1']?.block, lang);
      const b = readCondStr(node.inputs?.['OPERAND2']?.block, lang);
      return lang === 'python' ? `(${a}) or (${b})` : `(${a}) || (${b})`;
    }
    default:
      return lang === 'python' ? 'True' : 'true';
  }
}

function sanitizeIdent(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_]/g, '_');
  if (!cleaned) return 'score';
  if (/^[0-9]/.test(cleaned)) return `v_${cleaned}`;
  return cleaned;
}

function getTopBlocks(workspaceJson: Record<string, unknown> | undefined): BlockJsonNode[] {
  const blocksWrap = workspaceJson?.['blocks'] as {blocks?: BlockJsonNode[]} | undefined;
  return Array.isArray(blocksWrap?.blocks) ? blocksWrap.blocks : [];
}

function unwrapChain(first: BlockJsonNode | undefined): BlockJsonNode[] {
  const out: BlockJsonNode[] = [];
  let cur: BlockJsonNode | undefined = first;
  let guard = 0;
  while (cur && guard < 200) {
    out.push(cur);
    cur = cur.next?.block;
    guard++;
  }
  return out;
}

function emitStatementLine(
  block: BlockJsonNode,
  lang: CodingLanguageId,
  indent: string,
  out: string[],
): void {
  const f = block.fields ?? {};
  const inp = block.inputs ?? {};
  const expr = (name: string, fb: string) => readExprStr(inp[name]?.block ?? inp[name]?.shadow, lang, fb);
  const semi = lang === 'javascript' ? ';' : '';

  switch (block.type) {
    case 'motion_movesteps':
      out.push(`${indent}sprite.move(${expr('STEPS', '10')})${semi}`);
      return;
    case 'motion_turnright':
      out.push(
        `${indent}${lang === 'python' ? 'sprite.turn_right' : 'sprite.turnRight'}(${expr('DEGREES', '15')})${semi}`,
      );
      return;
    case 'motion_turnleft':
      out.push(
        `${indent}${lang === 'python' ? 'sprite.turn_left' : 'sprite.turnLeft'}(${expr('DEGREES', '15')})${semi}`,
      );
      return;
    case 'motion_gotoxy':
      out.push(
        `${indent}${lang === 'python' ? 'sprite.go_to' : 'sprite.goTo'}(${expr('X', '0')}, ${expr('Y', '0')})${semi}`,
      );
      return;
    case 'motion_changexby':
      out.push(
        `${indent}${lang === 'python' ? 'sprite.change_x' : 'sprite.changeX'}(${expr('DX', '10')})${semi}`,
      );
      return;
    case 'motion_changeyby':
      out.push(
        `${indent}${lang === 'python' ? 'sprite.change_y' : 'sprite.changeY'}(${expr('DY', '10')})${semi}`,
      );
      return;
    case 'motion_setx':
      out.push(`${indent}${lang === 'python' ? 'sprite.set_x' : 'sprite.setX'}(${expr('X', '0')})${semi}`);
      return;
    case 'motion_sety':
      out.push(`${indent}${lang === 'python' ? 'sprite.set_y' : 'sprite.setY'}(${expr('Y', '0')})${semi}`);
      return;
    case 'motion_pointindirection':
      out.push(
        `${indent}${lang === 'python' ? 'sprite.point_in_direction' : 'sprite.pointInDirection'}(${expr('DIRECTION', '90')})${semi}`,
      );
      return;
    case 'motion_ifonedgebounce':
      out.push(
        `${indent}${lang === 'python' ? 'sprite.if_on_edge_bounce' : 'sprite.ifOnEdgeBounce'}()${semi}`,
      );
      return;
    case 'motion_setrotationstyle':
      out.push(
        `${indent}${lang === 'python' ? 'sprite.set_rotation_style' : 'sprite.setRotationStyle'}(${JSON.stringify(String(f['STYLE'] ?? 'left-right'))})${semi}`,
      );
      return;
    case 'looks_sayforsecs':
      out.push(`${indent}sprite.say(${expr('MESSAGE', '"Hello!"')}, ${expr('SECS', '2')})${semi}`);
      return;
    case 'looks_say':
      out.push(`${indent}sprite.say(${expr('MESSAGE', '"Hello!"')})${semi}`);
      return;
    case 'looks_nextcostume':
      out.push(`${indent}${lang === 'python' ? 'sprite.next_costume' : 'sprite.nextCostume'}()${semi}`);
      return;
    case 'looks_nextbackdrop':
      out.push(`${indent}${lang === 'python' ? 'stage.next_backdrop' : 'stage.nextBackdrop'}()${semi}`);
      return;
    case 'looks_show':
      out.push(`${indent}sprite.show()${semi}`);
      return;
    case 'looks_hide':
      out.push(`${indent}sprite.hide()${semi}`);
      return;
    case 'looks_setsizeto':
      out.push(`${indent}${lang === 'python' ? 'sprite.set_size' : 'sprite.setSize'}(${expr('SIZE', '100')})${semi}`);
      return;
    case 'looks_changesizeby':
      out.push(
        `${indent}${lang === 'python' ? 'sprite.change_size' : 'sprite.changeSize'}(${expr('CHANGE', '10')})${semi}`,
      );
      return;
    case 'sound_play':
    case 'sound_playuntildone':
      out.push(`${indent}sound.play(${JSON.stringify(String(f['SOUND_MENU'] ?? 'pop'))})${semi}`);
      return;
    case 'sound_playnote':
      out.push(
        `${indent}${lang === 'python' ? 'sound.play_note' : 'sound.playNote'}(${expr('NOTE', '60')}, ${expr('BEATS', '0.5')})${semi}`,
      );
      return;
    case 'data_setvariableto': {
      const name = sanitizeIdent(String(f['VARIABLE'] ?? 'score'));
      out.push(`${indent}${name} = ${expr('VALUE', '0')}${semi}`);
      return;
    }
    case 'data_changevariableby': {
      const name = sanitizeIdent(String(f['VARIABLE'] ?? 'score'));
      out.push(`${indent}${name} += ${expr('VALUE', '1')}${semi}`);
      return;
    }
    case 'control_wait':
      out.push(`${indent}wait(${expr('DURATION', '0.5')})${semi}`);
      return;
    case 'control_forever': {
      const body = unwrapChain(inp['SUBSTACK']?.block);
      if (lang === 'python') {
        out.push(`${indent}while True:  # forever`);
        if (body.length === 0) out.push(`${indent}    pass`);
        else body.forEach((b) => emitStatementLine(b, lang, indent + '    ', out));
      } else {
        out.push(`${indent}forever(() => {`);
        body.forEach((b) => emitStatementLine(b, lang, indent + '  ', out));
        out.push(`${indent}});`);
      }
      return;
    }
    case 'control_repeat': {
      const times = expr('TIMES', '10');
      const body = unwrapChain(inp['SUBSTACK']?.block);
      if (lang === 'python') {
        out.push(`${indent}for _ in range(${times}):`);
        if (body.length === 0) out.push(`${indent}    pass`);
        else body.forEach((b) => emitStatementLine(b, lang, indent + '    ', out));
      } else {
        out.push(`${indent}repeat(${times}, () => {`);
        body.forEach((b) => emitStatementLine(b, lang, indent + '  ', out));
        out.push(`${indent}});`);
      }
      return;
    }
    case 'control_if': {
      const cond = readCondStr(inp['CONDITION']?.block, lang);
      const body = unwrapChain(inp['SUBSTACK']?.block);
      if (lang === 'python') {
        out.push(`${indent}if ${cond}:`);
        if (body.length === 0) out.push(`${indent}    pass`);
        else body.forEach((b) => emitStatementLine(b, lang, indent + '    ', out));
      } else {
        out.push(`${indent}if (${cond}) {`);
        body.forEach((b) => emitStatementLine(b, lang, indent + '  ', out));
        out.push(`${indent}}`);
      }
      return;
    }
    case 'control_if_else': {
      const cond = readCondStr(inp['CONDITION']?.block, lang);
      const body1 = unwrapChain(inp['SUBSTACK']?.block);
      const body2 = unwrapChain(inp['SUBSTACK2']?.block);
      if (lang === 'python') {
        out.push(`${indent}if ${cond}:`);
        if (body1.length === 0) out.push(`${indent}    pass`);
        else body1.forEach((b) => emitStatementLine(b, lang, indent + '    ', out));
        out.push(`${indent}else:`);
        if (body2.length === 0) out.push(`${indent}    pass`);
        else body2.forEach((b) => emitStatementLine(b, lang, indent + '    ', out));
      } else {
        out.push(`${indent}if (${cond}) {`);
        body1.forEach((b) => emitStatementLine(b, lang, indent + '  ', out));
        out.push(`${indent}} else {`);
        body2.forEach((b) => emitStatementLine(b, lang, indent + '  ', out));
        out.push(`${indent}}`);
      }
      return;
    }
    case 'pen_clear':
      out.push(`${indent}pen.clear()${semi}`);
      return;
    case 'pen_penDown':
      out.push(`${indent}pen.down()${semi}`);
      return;
    case 'pen_penUp':
      out.push(`${indent}pen.up()${semi}`);
      return;
    case 'pen_setPenColorToColor':
      out.push(`${indent}pen.color(${JSON.stringify(String(f['COLOR'] ?? '#2563EB'))})${semi}`);
      return;
    case 'particles_burst':
      out.push(
        `${indent}particles.burst(${expr('COUNT', '16')}, ${JSON.stringify(String(f['COLOR'] ?? '#2563EB'))})${semi}`,
      );
      return;
    case 'text_engine_draw':
      out.push(
        `${indent}text.draw(${expr('TEXT', '"MAHIGO"')}, ${expr('X', '0')}, ${expr('Y', '140')})${semi}`,
      );
      return;
    case 'simple3d_add_thing':
      out.push(
        `${indent}world3d.add(${JSON.stringify(String(f['SHAPE'] ?? 'box'))}, ${expr('NAME', '"cube1"')}, ${expr('X', '0')}, ${expr('Y', '0')}, ${expr('Z', '0')})${semi}`,
      );
      return;
    case 'simple3d_spin_thing':
      out.push(
        `${indent}world3d.spin(${expr('NAME', '"cube1"')}, ${expr('ANGLE', '15')})${semi}`,
      );
      return;
    case 'physics_enable_gravity':
      out.push(
        `${indent}${lang === 'python' ? 'physics.set_gravity' : 'physics.setGravity'}(${expr('G', '-0.6')})${semi}`,
      );
      return;
    case 'physics_impulse':
      out.push(`${indent}physics.impulse(${expr('IX', '0')}, ${expr('IY', '12')})${semi}`);
      return;
    case 'tts_speak':
      out.push(`${indent}tts.speak(${expr('TEXT', '"Hello!"')})${semi}`);
      return;
    case 'sensing_askandwait':
      out.push(`${indent}sensing.ask(${expr('QUESTION', '"What is your answer?"')})${semi}`);
      return;
    case 'event_broadcast':
      out.push(`${indent}events.broadcast(${expr('BROADCAST_INPUT', '"message1"')})${semi}`);
      return;
    case 'kudwasm_init':
      out.push(`${indent}kudwasm.init()${semi}`);
      return;
    case 'kudwasm_mem_write':
      out.push(
        `${indent}${lang === 'python' ? 'kudwasm.write_i32' : 'kudwasm.writeI32'}(${expr('ADDR', '0')}, ${expr('VAL', '1')})${semi}`,
      );
      return;
    default: {
      const comment = lang === 'python' ? '#' : '//';
      out.push(`${indent}${comment} block: ${block.type}`);
    }
  }
}

export function workspaceToCode(
  workspaceJson: Record<string, unknown> | undefined,
  language: CodingLanguageId,
  spriteName = 'Sprite',
): string {
  const topBlocks = getTopBlocks(workspaceJson);
  const lines: string[] = [];

  if (language === 'python') {
    lines.push(`# Sprite: ${spriteName} — Mahigo Gamulars Python`);
    lines.push('');
  } else {
    lines.push(`// Sprite: ${spriteName} — Mahigo Gamulars JavaScript`);
    lines.push('');
  }

  if (topBlocks.length === 0) {
    if (language === 'python') {
      lines.push('@when_blue_flag_clicked');
      lines.push('def on_blue_flag():');
      lines.push('    sprite.go_to(0, 0)');
      lines.push('    sprite.say("Blue flag ready!", 2)');
    } else {
      lines.push('onBlueFlag(() => {');
      lines.push('  sprite.goTo(0, 0);');
      lines.push('  sprite.say("Blue flag ready!", 2);');
      lines.push('});');
    }
    return lines.join('\n');
  }

  let fnCounter = 1;
  for (const hat of topBlocks) {
    const chain = unwrapChain(hat.next?.block);
    if (hat.type === 'event_whenflagclicked') {
      if (language === 'python') {
        lines.push('@when_blue_flag_clicked');
        lines.push(`def on_blue_flag_${fnCounter++}():`);
        if (chain.length === 0) lines.push('    pass');
        else chain.forEach((b) => emitStatementLine(b, language, '    ', lines));
      } else {
        lines.push('onBlueFlag(() => {');
        chain.forEach((b) => emitStatementLine(b, language, '  ', lines));
        lines.push('});');
      }
      lines.push('');
    } else if (hat.type === 'event_whenkeypressed') {
      const key = String(hat.fields?.['KEY_OPTION'] ?? 'space');
      if (language === 'python') {
        lines.push(`@on_key(${JSON.stringify(key)})`);
        lines.push(`def on_key_${sanitizeIdent(key)}_${fnCounter++}():`);
        if (chain.length === 0) lines.push('    pass');
        else chain.forEach((b) => emitStatementLine(b, language, '    ', lines));
      } else {
        lines.push(`onKey(${JSON.stringify(key)}, () => {`);
        chain.forEach((b) => emitStatementLine(b, language, '  ', lines));
        lines.push('});');
      }
      lines.push('');
    } else if (hat.type === 'event_whenthisspriteclicked') {
      if (language === 'python') {
        lines.push('@on_sprite_clicked');
        lines.push(`def on_clicked_${fnCounter++}():`);
        if (chain.length === 0) lines.push('    pass');
        else chain.forEach((b) => emitStatementLine(b, language, '    ', lines));
      } else {
        lines.push('onSpriteClicked(() => {');
        chain.forEach((b) => emitStatementLine(b, language, '  ', lines));
        lines.push('});');
      }
      lines.push('');
    } else if (hat.type === 'event_whenbroadcastreceived') {
      const msg = String(hat.fields?.['BROADCAST_OPTION'] ?? 'message1');
      if (language === 'python') {
        lines.push(`@on_broadcast(${JSON.stringify(msg)})`);
        lines.push(`def on_msg_${fnCounter++}():`);
        if (chain.length === 0) lines.push('    pass');
        else chain.forEach((b) => emitStatementLine(b, language, '    ', lines));
      } else {
        lines.push(`onBroadcast(${JSON.stringify(msg)}, () => {`);
        chain.forEach((b) => emitStatementLine(b, language, '  ', lines));
        lines.push('});');
      }
      lines.push('');
    } else {
      if (language === 'python') {
        lines.push('@when_blue_flag_clicked');
        lines.push(`def script_${fnCounter++}():`);
        [hat, ...chain].forEach((b) => emitStatementLine(b, language, '    ', lines));
      } else {
        lines.push('onBlueFlag(() => {');
        [hat, ...chain].forEach((b) => emitStatementLine(b, language, '  ', lines));
        lines.push('});');
      }
      lines.push('');
    }
  }

  return lines.join('\n').trimEnd() + '\n';
}

export function workspaceToPython(
  workspaceJson: Record<string, unknown> | undefined,
  spriteName = 'Sprite',
): string {
  return workspaceToCode(workspaceJson, 'python', spriteName);
}

export function workspaceToJavaScript(
  workspaceJson: Record<string, unknown> | undefined,
  spriteName = 'Sprite',
): string {
  return workspaceToCode(workspaceJson, 'javascript', spriteName);
}

function splitArgs(raw: string): string[] {
  const args: string[] = [];
  let cur = '';
  let quote: string | null = null;
  let depth = 0;
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (quote) {
      cur += ch;
      if (ch === quote && raw[i - 1] !== '\\') quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      cur += ch;
      continue;
    }
    if (ch === '(' || ch === '[' || ch === '{') depth++;
    if (ch === ')' || ch === ']' || ch === '}') depth = Math.max(0, depth - 1);
    if (ch === ',' && depth === 0) {
      args.push(cur.trim());
      cur = '';
      continue;
    }
    cur += ch;
  }
  if (cur.trim()) args.push(cur.trim());
  return args;
}

function unquote(s: string | undefined, fallback: string): string {
  if (!s) return fallback;
  const trimmed = s.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function parseValueInput(raw: string | undefined, fallbackNum = 0): {block?: BlockJsonNode; shadow?: BlockJsonNode} {
  if (!raw) return numShadow(fallbackNum);
  const t = raw.trim();
  if (/^-?\d+(\.\d+)?$/.test(t)) {
    return numShadow(Number(t));
  }
  if ((t.startsWith('"') && t.endsWith('"')) || (t.startsWith("'") && t.endsWith("'"))) {
    return textShadow(unquote(t, ''));
  }
  if (t === 'sprite.x') return {block: {type: 'motion_xposition'}};
  if (t === 'sprite.y') return {block: {type: 'motion_yposition'}};
  if (t === 'sprite.direction') return {block: {type: 'motion_direction'}};
  if (/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(t)) {
    return {block: {type: 'data_variable', fields: {VARIABLE: t}}};
  }
  return textShadow(t);
}

function parseConditionExpr(rawCond: string): BlockJsonNode {
  const c = rawCond.trim();
  const keyMatch = c.match(/^sensing\.(?:key_pressed|keyPressed)\((.+)\)$/);
  if (keyMatch) {
    return {
      type: 'sensing_keypressed',
      fields: {KEY_OPTION: unquote(keyMatch[1], 'space')},
    };
  }
  const touchMatch = c.match(/^sprite\.touching\((.+)\)$/);
  if (touchMatch) {
    return {
      type: 'sensing_touchingobject',
      fields: {TOUCHINGOBJECTMENU: unquote(touchMatch[1], '_edge_')},
    };
  }
  if (/^sensing\.(?:mouse_down|mouseDown)\(\)$/.test(c)) {
    return {type: 'sensing_mousedown'};
  }
  const cmpMatch = c.match(/^(.+?)\s*(>|>=|<|<=|===|==)\s*(.+)$/);
  if (cmpMatch) {
    const op = cmpMatch[2];
    const type = op.startsWith('>') ? 'operator_gt' : op.startsWith('<') ? 'operator_lt' : 'operator_equals';
    return {
      type,
      inputs: {
        OPERAND1: parseValueInput(cmpMatch[1]),
        OPERAND2: parseValueInput(cmpMatch[3]),
      },
    };
  }
  return {type: 'sensing_keypressed', fields: {KEY_OPTION: 'space'}};
}

function linkBlockChain(list: BlockJsonNode[]): BlockJsonNode | undefined {
  if (list.length === 0) return undefined;
  for (let i = 0; i < list.length - 1; i++) {
    list[i].next = {block: list[i + 1]};
  }
  return list[0];
}

function parseSimpleStatement(line: string): BlockJsonNode | null {
  const s = line.replace(/;\s*$/, '').trim();
  if (!s || s === 'pass') return null;

  const callMatch = s.match(/^([a-zA-Z0-9_.]+)\((.*)\)$/);
  if (callMatch) {
    const fn = callMatch[1];
    const args = splitArgs(callMatch[2]);
    switch (fn) {
      case 'sprite.move':
        return {type: 'motion_movesteps', inputs: {STEPS: parseValueInput(args[0], 10)}};
      case 'sprite.turn_right':
      case 'sprite.turnRight':
        return {type: 'motion_turnright', inputs: {DEGREES: parseValueInput(args[0], 15)}};
      case 'sprite.turn_left':
      case 'sprite.turnLeft':
        return {type: 'motion_turnleft', inputs: {DEGREES: parseValueInput(args[0], 15)}};
      case 'sprite.go_to':
      case 'sprite.goTo':
        return {
          type: 'motion_gotoxy',
          inputs: {
            X: parseValueInput(args[0], 0),
            Y: parseValueInput(args[1], 0),
          },
        };
      case 'sprite.change_x':
      case 'sprite.changeX':
        return {type: 'motion_changexby', inputs: {DX: parseValueInput(args[0], 10)}};
      case 'sprite.change_y':
      case 'sprite.changeY':
        return {type: 'motion_changeyby', inputs: {DY: parseValueInput(args[0], 10)}};
      case 'sprite.set_x':
      case 'sprite.setX':
        return {type: 'motion_setx', inputs: {X: parseValueInput(args[0], 0)}};
      case 'sprite.set_y':
      case 'sprite.setY':
        return {type: 'motion_sety', inputs: {Y: parseValueInput(args[0], 0)}};
      case 'sprite.point_in_direction':
      case 'sprite.pointInDirection':
        return {type: 'motion_pointindirection', inputs: {DIRECTION: parseValueInput(args[0], 90)}};
      case 'sprite.if_on_edge_bounce':
      case 'sprite.ifOnEdgeBounce':
        return {type: 'motion_ifonedgebounce'};
      case 'sprite.say':
        if (args.length >= 2) {
          return {
            type: 'looks_sayforsecs',
            inputs: {
              MESSAGE: textShadow(unquote(args[0], 'Hello!')),
              SECS: parseValueInput(args[1], 2),
            },
          };
        }
        return {type: 'looks_say', inputs: {MESSAGE: textShadow(unquote(args[0], 'Hello!'))}};
      case 'sprite.next_costume':
      case 'sprite.nextCostume':
        return {type: 'looks_nextcostume'};
      case 'stage.next_backdrop':
      case 'stage.nextBackdrop':
        return {type: 'looks_nextbackdrop'};
      case 'sprite.show':
        return {type: 'looks_show'};
      case 'sprite.hide':
        return {type: 'looks_hide'};
      case 'sprite.set_size':
      case 'sprite.setSize':
        return {type: 'looks_setsizeto', inputs: {SIZE: parseValueInput(args[0], 100)}};
      case 'sprite.change_size':
      case 'sprite.changeSize':
        return {type: 'looks_changesizeby', inputs: {CHANGE: parseValueInput(args[0], 10)}};
      case 'sound.play':
        return {type: 'sound_play', fields: {SOUND_MENU: unquote(args[0], 'pop')}};
      case 'sound.play_note':
      case 'sound.playNote':
        return {
          type: 'sound_playnote',
          inputs: {NOTE: parseValueInput(args[0], 60), BEATS: parseValueInput(args[1], 0.5)},
        };
      case 'wait':
        return {type: 'control_wait', inputs: {DURATION: parseValueInput(args[0], 0.5)}};
      case 'pen.clear':
        return {type: 'pen_clear'};
      case 'pen.down':
        return {type: 'pen_penDown'};
      case 'pen.up':
        return {type: 'pen_penUp'};
      case 'pen.color':
        return {type: 'pen_setPenColorToColor', fields: {COLOR: unquote(args[0], '#2563EB')}};
      case 'particles.burst':
        return {
          type: 'particles_burst',
          fields: {COLOR: unquote(args[1], '#2563EB')},
          inputs: {COUNT: parseValueInput(args[0], 16)},
        };
      case 'text.draw':
        return {
          type: 'text_engine_draw',
          inputs: {
            TEXT: textShadow(unquote(args[0], 'MAHIGO')),
            X: parseValueInput(args[1], 0),
            Y: parseValueInput(args[2], 140),
          },
        };
      case 'world3d.add':
        return {
          type: 'simple3d_add_thing',
          fields: {SHAPE: unquote(args[0], 'box')},
          inputs: {
            NAME: textShadow(unquote(args[1], 'cube1')),
            X: parseValueInput(args[2], 0),
            Y: parseValueInput(args[3], 0),
            Z: parseValueInput(args[4], 0),
          },
        };
      case 'world3d.spin':
        return {
          type: 'simple3d_spin_thing',
          inputs: {
            NAME: textShadow(unquote(args[0], 'cube1')),
            ANGLE: parseValueInput(args[1], 15),
          },
        };
      case 'physics.set_gravity':
      case 'physics.setGravity':
        return {type: 'physics_enable_gravity', inputs: {G: parseValueInput(args[0], -0.6)}};
      case 'physics.impulse':
        return {
          type: 'physics_impulse',
          inputs: {IX: parseValueInput(args[0], 0), IY: parseValueInput(args[1], 12)},
        };
      case 'tts.speak':
        return {type: 'tts_speak', inputs: {TEXT: textShadow(unquote(args[0], 'Hello!'))}};
      case 'sensing.ask':
        return {type: 'sensing_askandwait', inputs: {QUESTION: textShadow(unquote(args[0], 'Your answer?'))}};
      case 'events.broadcast':
        return {type: 'event_broadcast', inputs: {BROADCAST_INPUT: textShadow(unquote(args[0], 'message1'))}};
      case 'kudwasm.init':
        return {type: 'kudwasm_init'};
      case 'kudwasm.write_i32':
      case 'kudwasm.writeI32':
        return {
          type: 'kudwasm_mem_write',
          inputs: {ADDR: parseValueInput(args[0], 0), VAL: parseValueInput(args[1], 1)},
        };
    }
  }

  const incMatch = s.match(/^(?:let|const|var)?\s*([a-zA-Z_][a-zA-Z0-9_]*)\s*\+=\s*(.+)$/);
  if (incMatch) {
    return {
      type: 'data_changevariableby',
      fields: {VARIABLE: incMatch[1]},
      inputs: {VALUE: parseValueInput(incMatch[2], 1)},
    };
  }

  const decMatch = s.match(/^(?:let|const|var)?\s*([a-zA-Z_][a-zA-Z0-9_]*)\s*-=\s*(.+)$/);
  if (decMatch) {
    const val = Number(decMatch[2].trim());
    return {
      type: 'data_changevariableby',
      fields: {VARIABLE: decMatch[1]},
      inputs: {VALUE: numShadow(Number.isFinite(val) ? -val : -1)},
    };
  }

  const setMatch = s.match(/^(?:let|const|var)?\s*([a-zA-Z_][a-zA-Z0-9_]*)\s*=\s*(.+)$/);
  if (setMatch) {
    return {
      type: 'data_setvariableto',
      fields: {VARIABLE: setMatch[1]},
      inputs: {VALUE: parseValueInput(setMatch[2], 0)},
    };
  }

  return null;
}

interface PyLine {
  indent: number;
  text: string;
  lineNo: number;
}

function parsePythonLines(lines: PyLine[], diagnostics: string[]): BlockJsonNode[] {
  const hats: BlockJsonNode[] = [];
  const looseTopLevel: BlockJsonNode[] = [];
  let i = 0;

  const parsePyBlock = (minIndent: number): BlockJsonNode[] => {
    const stmts: BlockJsonNode[] = [];
    while (i < lines.length) {
      const cur = lines[i];
      if (cur.indent < minIndent) break;

      const text = cur.text;
      if (text.startsWith('while True:')) {
        i++;
        const subIndent = i < lines.length && lines[i].indent > cur.indent ? lines[i].indent : cur.indent + 4;
        const body = parsePyBlock(subIndent);
        const chained = linkBlockChain(body);
        stmts.push({
          type: 'control_forever',
          inputs: chained ? {SUBSTACK: {block: chained}} : {},
        });
        continue;
      }

      const repeatMatch = text.match(/^for\s+\w+\s+in\s+range\((.+)\):$/);
      if (repeatMatch) {
        i++;
        const subIndent = i < lines.length && lines[i].indent > cur.indent ? lines[i].indent : cur.indent + 4;
        const body = parsePyBlock(subIndent);
        const chained = linkBlockChain(body);
        stmts.push({
          type: 'control_repeat',
          inputs: {
            TIMES: parseValueInput(repeatMatch[1], 10),
            ...(chained ? {SUBSTACK: {block: chained}} : {}),
          },
        });
        continue;
      }

      const ifMatch = text.match(/^if\s+(.+):$/);
      if (ifMatch) {
        i++;
        const subIndent = i < lines.length && lines[i].indent > cur.indent ? lines[i].indent : cur.indent + 4;
        const body = parsePyBlock(subIndent);
        const chained = linkBlockChain(body);
        if (i < lines.length && lines[i].indent === cur.indent && lines[i].text === 'else:') {
          i++;
          const elseIndent = i < lines.length && lines[i].indent > cur.indent ? lines[i].indent : cur.indent + 4;
          const elseBody = parsePyBlock(elseIndent);
          const chainedElse = linkBlockChain(elseBody);
          stmts.push({
            type: 'control_if_else',
            inputs: {
              CONDITION: {block: parseConditionExpr(ifMatch[1])},
              ...(chained ? {SUBSTACK: {block: chained}} : {}),
              ...(chainedElse ? {SUBSTACK2: {block: chainedElse}} : {}),
            },
          });
        } else {
          stmts.push({
            type: 'control_if',
            inputs: {
              CONDITION: {block: parseConditionExpr(ifMatch[1])},
              ...(chained ? {SUBSTACK: {block: chained}} : {}),
            },
          });
        }
        continue;
      }

      const node = parseSimpleStatement(text);
      if (node) {
        stmts.push(node);
      } else if (text !== 'pass' && !text.startsWith('#')) {
        diagnostics.push(`Line ${cur.lineNo}: unrecognized Python statement "${text}"`);
      }
      i++;
    }
    return stmts;
  };

  while (i < lines.length) {
    const cur = lines[i];
    if (cur.text.startsWith('@')) {
      const dec = cur.text;
      i++;
      if (i < lines.length && lines[i].text.startsWith('def ')) {
        i++;
      }
      const bodyIndent = i < lines.length ? Math.max(cur.indent + 1, lines[i].indent) : 4;
      const body = parsePyBlock(bodyIndent);
      const first = linkBlockChain(body);
      const yPos = 30 + hats.length * 190;
      let hat: BlockJsonNode = {type: 'event_whenflagclicked', x: 32, y: yPos};
      const keyMatch = dec.match(/^@on_key\((.+)\)/);
      const bcMatch = dec.match(/^@on_broadcast\((.+)\)/);
      if (keyMatch) {
        hat = {type: 'event_whenkeypressed', x: 32, y: yPos, fields: {KEY_OPTION: unquote(keyMatch[1], 'space')}};
      } else if (dec.startsWith('@on_sprite_clicked')) {
        hat = {type: 'event_whenthisspriteclicked', x: 32, y: yPos};
      } else if (bcMatch) {
        hat = {type: 'event_whenbroadcastreceived', x: 32, y: yPos, fields: {BROADCAST_OPTION: unquote(bcMatch[1], 'message1')}};
      }
      if (first) hat.next = {block: first};
      hats.push(hat);
      continue;
    }

    if (cur.text.startsWith('def ')) {
      i++;
      const bodyIndent = i < lines.length ? Math.max(cur.indent + 1, lines[i].indent) : 4;
      const body = parsePyBlock(bodyIndent);
      const first = linkBlockChain(body);
      const hat: BlockJsonNode = {type: 'event_whenflagclicked', x: 32, y: 30 + hats.length * 190};
      if (first) hat.next = {block: first};
      hats.push(hat);
      continue;
    }

    const body = parsePyBlock(cur.indent);
    looseTopLevel.push(...body);
  }

  if (looseTopLevel.length > 0) {
    const first = linkBlockChain(looseTopLevel);
    const hat: BlockJsonNode = {type: 'event_whenflagclicked', x: 32, y: 30 + hats.length * 190};
    if (first) hat.next = {block: first};
    hats.push(hat);
  }

  return hats;
}

function stripInlineComment(line: string, lang: CodingLanguageId): string {
  let quote: string | null = null;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quote) {
      if (ch === quote && line[i - 1] !== '\\') quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (lang === 'python' && ch === '#') {
      return line.slice(0, i);
    }
    if (lang === 'javascript' && ch === '/' && line[i + 1] === '/') {
      return line.slice(0, i);
    }
  }
  return line;
}

function parseJavaScriptCode(raw: string, diagnostics: string[]): BlockJsonNode[] {
  const cleanedLines = raw
    .split(/\r?\n/)
    .map((line, idx) => ({
      lineNo: idx + 1,
      text: stripInlineComment(line, 'javascript').trim(),
    }))
    .filter((l) => l.text.length > 0);

  const hats: BlockJsonNode[] = [];
  const loose: BlockJsonNode[] = [];
  let idx = 0;

  const parseJsBlock = (stopOnCloseBrace: boolean): BlockJsonNode[] => {
    const list: BlockJsonNode[] = [];
    while (idx < cleanedLines.length) {
      const cur = cleanedLines[idx];
      const text = cur.text;

      if (stopOnCloseBrace && (text === '}' || text === '});' || text.startsWith('} else'))) {
        break;
      }

      if (/^forever\s*\(/.test(text)) {
        idx++;
        const body = parseJsBlock(true);
        if (idx < cleanedLines.length && (cleanedLines[idx].text === '}' || cleanedLines[idx].text === '});')) {
          idx++;
        }
        const first = linkBlockChain(body);
        list.push({
          type: 'control_forever',
          inputs: first ? {SUBSTACK: {block: first}} : {},
        });
        continue;
      }

      const repMatch = text.match(/^repeat\s*\(([^,]+),/);
      if (repMatch) {
        idx++;
        const body = parseJsBlock(true);
        if (idx < cleanedLines.length && (cleanedLines[idx].text === '}' || cleanedLines[idx].text === '});')) {
          idx++;
        }
        const first = linkBlockChain(body);
        list.push({
          type: 'control_repeat',
          inputs: {
            TIMES: parseValueInput(repMatch[1], 10),
            ...(first ? {SUBSTACK: {block: first}} : {}),
          },
        });
        continue;
      }

      const ifMatch = text.match(/^if\s*\((.+)\)\s*\{$/);
      if (ifMatch) {
        idx++;
        const body = parseJsBlock(true);
        const first = linkBlockChain(body);
        let elseBody: BlockJsonNode[] = [];
        if (idx < cleanedLines.length && cleanedLines[idx].text.startsWith('} else')) {
          idx++;
          elseBody = parseJsBlock(true);
          if (idx < cleanedLines.length && cleanedLines[idx].text === '}') idx++;
          const firstElse = linkBlockChain(elseBody);
          list.push({
            type: 'control_if_else',
            inputs: {
              CONDITION: {block: parseConditionExpr(ifMatch[1])},
              ...(first ? {SUBSTACK: {block: first}} : {}),
              ...(firstElse ? {SUBSTACK2: {block: firstElse}} : {}),
            },
          });
        } else {
          if (idx < cleanedLines.length && cleanedLines[idx].text === '}') idx++;
          list.push({
            type: 'control_if',
            inputs: {
              CONDITION: {block: parseConditionExpr(ifMatch[1])},
              ...(first ? {SUBSTACK: {block: first}} : {}),
            },
          });
        }
        continue;
      }

      const node = parseSimpleStatement(text);
      if (node) {
        list.push(node);
      } else if (text !== '{' && text !== '}' && text !== '});') {
        diagnostics.push(`Line ${cur.lineNo}: unrecognized JS statement "${text}"`);
      }
      idx++;
    }
    return list;
  };

  while (idx < cleanedLines.length) {
    const cur = cleanedLines[idx];
    const t = cur.text;
    const blueMatch = t.match(/^onBlueFlag\s*\(/);
    const keyMatch = t.match(/^onKey\s*\(([^,]+),/);
    const clickMatch = t.match(/^onSpriteClicked\s*\(/);
    const bcMatch = t.match(/^onBroadcast\s*\(([^,]+),/);

    if (blueMatch || keyMatch || clickMatch || bcMatch) {
      idx++;
      const body = parseJsBlock(true);
      if (idx < cleanedLines.length && (cleanedLines[idx].text === '}' || cleanedLines[idx].text === '});')) {
        idx++;
      }
      const first = linkBlockChain(body);
      const yPos = 30 + hats.length * 190;
      let hat: BlockJsonNode = {type: 'event_whenflagclicked', x: 32, y: yPos};
      if (keyMatch) {
        hat = {type: 'event_whenkeypressed', x: 32, y: yPos, fields: {KEY_OPTION: unquote(keyMatch[1], 'space')}};
      } else if (clickMatch) {
        hat = {type: 'event_whenthisspriteclicked', x: 32, y: yPos};
      } else if (bcMatch) {
        hat = {type: 'event_whenbroadcastreceived', x: 32, y: yPos, fields: {BROADCAST_OPTION: unquote(bcMatch[1], 'message1')}};
      }
      if (first) hat.next = {block: first};
      hats.push(hat);
      continue;
    }

    const stmts = parseJsBlock(false);
    loose.push(...stmts);
  }

  if (loose.length > 0) {
    const first = linkBlockChain(loose);
    const hat: BlockJsonNode = {type: 'event_whenflagclicked', x: 32, y: 30 + hats.length * 190};
    if (first) hat.next = {block: first};
    hats.push(hat);
  }

  return hats;
}

export function parseCodeToWorkspace(code: string, language: CodingLanguageId): CodeParseResult {
  const diagnostics: string[] = [];
  let hats: BlockJsonNode[] = [];

  if (language === 'python') {
    const pyLines: PyLine[] = [];
    const rawLines = code.split(/\r?\n/);
    rawLines.forEach((rawLine, idx) => {
      const noComment = stripInlineComment(rawLine, 'python');
      const trimmed = noComment.trim();
      if (!trimmed) return;
      const indent = rawLine.length - rawLine.trimStart().length;
      pyLines.push({indent, text: trimmed, lineNo: idx + 1});
    });
    hats = parsePythonLines(pyLines, diagnostics);
  } else {
    hats = parseJavaScriptCode(code, diagnostics);
  }

  let statementCount = 0;
  const countChain = (b: BlockJsonNode | undefined) => {
    let cur = b;
    while (cur) {
      statementCount++;
      if (cur.inputs?.['SUBSTACK']?.block) countChain(cur.inputs['SUBSTACK'].block);
      if (cur.inputs?.['SUBSTACK2']?.block) countChain(cur.inputs['SUBSTACK2'].block);
      cur = cur.next?.block;
    }
  };
  hats.forEach((h) => countChain(h));

  return {
    workspaceJson: {blocks: {languageVersion: 0, blocks: hats}},
    diagnostics,
    hatCount: hats.length,
    statementCount,
  };
}

function blockToWorkflowNode(
  block: BlockJsonNode,
  id: string,
  x: number,
  y: number,
): WorkflowNodeData {
  const f = block.fields ?? {};
  switch (block.type) {
    case 'event_whenflagclicked':
      return {id, kind: 'mahigo/blue_flag', title: 'When Blue Flag Clicked', x, y, params: {}};
    case 'event_whenkeypressed':
      return {
        id,
        kind: 'mahigo/when_key',
        title: 'When Key Pressed',
        x,
        y,
        params: {key: String(f['KEY_OPTION'] ?? 'space')},
      };
    case 'event_whenthisspriteclicked':
      return {id, kind: 'mahigo/when_clicked', title: 'When Sprite Clicked', x, y, params: {}};
    case 'control_forever':
      return {id, kind: 'mahigo/forever', title: 'Forever Loop', x, y, params: {}};
    case 'control_repeat':
      return {
        id,
        kind: 'mahigo/repeat',
        title: 'Repeat N Times',
        x,
        y,
        params: {times: readInputNum(block, 'TIMES', 10)},
      };
    case 'control_wait':
      return {
        id,
        kind: 'mahigo/wait',
        title: 'Wait Seconds',
        x,
        y,
        params: {secs: readInputNum(block, 'DURATION', 0.5)},
      };
    case 'control_if': {
      const cond = block.inputs?.['CONDITION']?.block;
      let conditionKind = 'key_pressed';
      let target = 'space';
      if (cond?.type === 'sensing_mousedown') {
        conditionKind = 'mouse_down';
        target = 'pointer';
      } else if (cond?.type === 'sensing_touchingobject') {
        conditionKind = 'touching';
        target = String(cond.fields?.['TOUCHINGOBJECTMENU'] ?? '_edge_');
      } else if (cond?.type === 'sensing_keypressed') {
        conditionKind = 'key_pressed';
        target = String(cond.fields?.['KEY_OPTION'] ?? 'space');
      }
      return {
        id,
        kind: 'mahigo/if_key',
        title: 'If Key / Touching',
        x,
        y,
        params: {conditionKind, target},
        rawBlock:
          cond && !['sensing_mousedown', 'sensing_touchingobject', 'sensing_keypressed'].includes(cond.type)
            ? block
            : undefined,
      };
    }
    case 'motion_movesteps':
      return {id, kind: 'mahigo/move', title: 'Move Steps', x, y, params: {steps: readInputNum(block, 'STEPS', 10)}};
    case 'motion_turnright':
      return {
        id,
        kind: 'mahigo/turn_right',
        title: 'Turn Right',
        x,
        y,
        params: {degrees: readInputNum(block, 'DEGREES', 15)},
      };
    case 'motion_turnleft':
      return {
        id,
        kind: 'mahigo/turn_left',
        title: 'Turn Left',
        x,
        y,
        params: {degrees: readInputNum(block, 'DEGREES', 15)},
      };
    case 'motion_gotoxy':
      return {
        id,
        kind: 'mahigo/go_xy',
        title: 'Go To X / Y',
        x,
        y,
        params: {x: readInputNum(block, 'X', 0), y: readInputNum(block, 'Y', 0)},
      };
    case 'motion_changexby':
      return {id, kind: 'mahigo/change_x', title: 'Change X By', x, y, params: {dx: readInputNum(block, 'DX', 8)}};
    case 'motion_changeyby':
      return {id, kind: 'mahigo/change_y', title: 'Change Y By', x, y, params: {dy: readInputNum(block, 'DY', 8)}};
    case 'motion_ifonedgebounce':
      return {id, kind: 'mahigo/bounce', title: 'If On Edge Bounce', x, y, params: {}};
    case 'looks_sayforsecs':
      return {
        id,
        kind: 'mahigo/say',
        title: 'Say Message',
        x,
        y,
        params: {
          message: readInputStr(block, 'MESSAGE', 'Hello Mahigo!'),
          secs: readInputNum(block, 'SECS', 2),
        },
      };
    case 'looks_nextcostume':
      return {id, kind: 'mahigo/next_costume', title: 'Next Costume', x, y, params: {}};
    case 'data_changevariableby':
      return {
        id,
        kind: 'mahigo/change_var',
        title: 'Change Variable',
        x,
        y,
        params: {
          varName: String(f['VARIABLE'] ?? 'score'),
          value: readInputNum(block, 'VALUE', 1),
        },
      };
    case 'data_setvariableto':
      return {
        id,
        kind: 'mahigo/set_var',
        title: 'Set Variable',
        x,
        y,
        params: {
          varName: String(f['VARIABLE'] ?? 'score'),
          value: readInputNum(block, 'VALUE', 0),
        },
      };
    case 'sound_play':
    case 'sound_playuntildone':
      return {
        id,
        kind: 'mahigo/sound',
        title: 'Play Sound',
        x,
        y,
        params: {sound: String(f['SOUND_MENU'] ?? 'pop')},
      };
    case 'particles_burst':
      return {
        id,
        kind: 'mahigo/particles',
        title: 'Burst Particles',
        x,
        y,
        params: {
          count: readInputNum(block, 'COUNT', 16),
          color: String(f['COLOR'] ?? '#2563EB'),
        },
      };
    case 'text_engine_draw':
      return {
        id,
        kind: 'mahigo/draw_text',
        title: 'Draw Canvas Text',
        x,
        y,
        params: {
          text: readInputStr(block, 'TEXT', 'MAHIGO'),
          x: readInputNum(block, 'X', 0),
          y: readInputNum(block, 'Y', 140),
        },
      };
    case 'simple3d_add_thing':
      return {
        id,
        kind: 'mahigo/add_3d',
        title: 'Add 3D Object',
        x,
        y,
        params: {
          shape: String(f['SHAPE'] ?? 'box'),
          name: readInputStr(block, 'NAME', 'cube1'),
          x: readInputNum(block, 'X', 0),
          y: readInputNum(block, 'Y', 0),
          z: readInputNum(block, 'Z', 0),
        },
      };
    case 'physics_impulse':
      return {
        id,
        kind: 'mahigo/impulse',
        title: 'Physics Impulse',
        x,
        y,
        params: {
          ix: readInputNum(block, 'IX', 0),
          iy: readInputNum(block, 'IY', 12),
        },
      };
    case 'tts_speak':
      return {
        id,
        kind: 'mahigo/tts',
        title: 'Speak Text (TTS)',
        x,
        y,
        params: {text: readInputStr(block, 'TEXT', 'Hello!')},
      };
    default: {
      const cloned: BlockJsonNode = JSON.parse(JSON.stringify(block));
      delete cloned.next;
      if (cloned.inputs) {
        const cleanInputs: typeof cloned.inputs = {};
        for (const [k, v] of Object.entries(cloned.inputs)) {
          if (k !== 'SUBSTACK' && k !== 'SUBSTACK2') cleanInputs[k] = v;
        }
        cloned.inputs = cleanInputs;
      }
      return {
        id,
        kind: 'mahigo/raw_block',
        title: block.type.replaceAll('_', ' '),
        x,
        y,
        params: {blockType: block.type},
        rawBlock: cloned,
      };
    }
  }
}

export function workspaceToWorkflowGraph(
  workspaceJson: Record<string, unknown> | undefined,
): MahigoWorkflowGraph {
  const nodes: WorkflowNodeData[] = [];
  const edges: WorkflowEdgeData[] = [];
  const topBlocks = getTopBlocks(workspaceJson);
  let seq = 1;
  let edgeSeq = 1;

  const walkChain = (
    firstBlock: BlockJsonNode | undefined,
    startX: number,
    startY: number,
    parentId?: string,
    parentPort: 'out' | 'body' | 'else' = 'out',
  ): {maxY: number} => {
    let cur = firstBlock;
    let x = startX;
    let y = startY;
    let prevId = parentId;
    let prevPort = parentPort;
    let maxY = startY;

    while (cur) {
      const nodeId = `wf_n_${seq++}`;
      const wfNode = blockToWorkflowNode(cur, nodeId, x, y);
      nodes.push(wfNode);

      if (prevId) {
        edges.push({
          id: `wf_e_${edgeSeq++}`,
          sourceId: prevId,
          sourcePort: prevPort,
          targetId: nodeId,
          targetPort: 'in',
        });
      }

      const sub1 = cur.inputs?.['SUBSTACK']?.block;
      if (sub1) {
        const subRes = walkChain(sub1, x + 40, y + 145, nodeId, 'body');
        maxY = Math.max(maxY, subRes.maxY + 25);
        y = subRes.maxY + 25;
      }

      const sub2 = cur.inputs?.['SUBSTACK2']?.block;
      if (sub2) {
        const subRes2 = walkChain(sub2, x + 280, y + 145, nodeId, 'else');
        maxY = Math.max(maxY, subRes2.maxY + 25);
      }

      prevId = nodeId;
      prevPort = 'out';
      x += 270;
      maxY = Math.max(maxY, y + 125);
      cur = cur.next?.block;
    }

    return {maxY};
  };

  let rowY = 40;
  for (const hat of topBlocks) {
    const res = walkChain(hat, 40, rowY);
    rowY = Math.max(rowY + 185, res.maxY + 55);
  }

  return {nodes, edges};
}

function workflowNodeToBlock(node: WorkflowNodeData, xOffset = 32, yOffset = 32): BlockJsonNode {
  const p = node.params ?? {};
  switch (node.kind) {
    case 'mahigo/blue_flag':
      return {type: 'event_whenflagclicked', x: xOffset, y: yOffset};
    case 'mahigo/when_key':
      return {
        type: 'event_whenkeypressed',
        x: xOffset,
        y: yOffset,
        fields: {KEY_OPTION: String(p['key'] ?? 'space')},
      };
    case 'mahigo/when_clicked':
      return {type: 'event_whenthisspriteclicked', x: xOffset, y: yOffset};
    case 'mahigo/forever':
      return {type: 'control_forever', inputs: {}};
    case 'mahigo/repeat':
      return {type: 'control_repeat', inputs: {TIMES: numShadow(Number(p['times'] ?? 10))}};
    case 'mahigo/wait':
      return {type: 'control_wait', inputs: {DURATION: numShadow(Number(p['secs'] ?? 0.5))}};
    case 'mahigo/if_key': {
      if (node.rawBlock) {
        const clone: BlockJsonNode = JSON.parse(JSON.stringify(node.rawBlock));
        delete clone.next;
        return clone;
      }
      const cKind = String(p['conditionKind'] ?? 'key_pressed');
      const target = String(p['target'] ?? 'space');
      const condBlock: BlockJsonNode =
        cKind === 'mouse_down'
          ? {type: 'sensing_mousedown'}
          : cKind === 'touching'
            ? {type: 'sensing_touchingobject', fields: {TOUCHINGOBJECTMENU: target || '_edge_'}}
            : {type: 'sensing_keypressed', fields: {KEY_OPTION: target || 'space'}};
      return {type: 'control_if', inputs: {CONDITION: {block: condBlock}}};
    }
    case 'mahigo/move':
      return {type: 'motion_movesteps', inputs: {STEPS: numShadow(Number(p['steps'] ?? 10))}};
    case 'mahigo/turn_right':
      return {type: 'motion_turnright', inputs: {DEGREES: numShadow(Number(p['degrees'] ?? 15))}};
    case 'mahigo/turn_left':
      return {type: 'motion_turnleft', inputs: {DEGREES: numShadow(Number(p['degrees'] ?? 15))}};
    case 'mahigo/go_xy':
      return {
        type: 'motion_gotoxy',
        inputs: {X: numShadow(Number(p['x'] ?? 0)), Y: numShadow(Number(p['y'] ?? 0))},
      };
    case 'mahigo/change_x':
      return {type: 'motion_changexby', inputs: {DX: numShadow(Number(p['dx'] ?? 8))}};
    case 'mahigo/change_y':
      return {type: 'motion_changeyby', inputs: {DY: numShadow(Number(p['dy'] ?? 8))}};
    case 'mahigo/bounce':
      return {type: 'motion_ifonedgebounce'};
    case 'mahigo/say':
      return {
        type: 'looks_sayforsecs',
        inputs: {
          MESSAGE: textShadow(String(p['message'] ?? 'Hello Mahigo!')),
          SECS: numShadow(Number(p['secs'] ?? 2)),
        },
      };
    case 'mahigo/next_costume':
      return {type: 'looks_nextcostume'};
    case 'mahigo/change_var':
      return {
        type: 'data_changevariableby',
        fields: {VARIABLE: String(p['varName'] ?? 'score')},
        inputs: {VALUE: numShadow(Number(p['value'] ?? 1))},
      };
    case 'mahigo/set_var':
      return {
        type: 'data_setvariableto',
        fields: {VARIABLE: String(p['varName'] ?? 'score')},
        inputs: {VALUE: numShadow(Number(p['value'] ?? 0))},
      };
    case 'mahigo/sound':
      return {type: 'sound_play', fields: {SOUND_MENU: String(p['sound'] ?? 'pop')}};
    case 'mahigo/particles':
      return {
        type: 'particles_burst',
        fields: {COLOR: String(p['color'] ?? '#2563EB')},
        inputs: {COUNT: numShadow(Number(p['count'] ?? 16))},
      };
    case 'mahigo/draw_text':
      return {
        type: 'text_engine_draw',
        inputs: {
          TEXT: textShadow(String(p['text'] ?? 'MAHIGO')),
          X: numShadow(Number(p['x'] ?? 0)),
          Y: numShadow(Number(p['y'] ?? 140)),
        },
      };
    case 'mahigo/add_3d':
      return {
        type: 'simple3d_add_thing',
        fields: {SHAPE: String(p['shape'] ?? 'box')},
        inputs: {
          NAME: textShadow(String(p['name'] ?? 'cube1')),
          X: numShadow(Number(p['x'] ?? 0)),
          Y: numShadow(Number(p['y'] ?? 0)),
          Z: numShadow(Number(p['z'] ?? 0)),
        },
      };
    case 'mahigo/impulse':
      return {
        type: 'physics_impulse',
        inputs: {
          IX: numShadow(Number(p['ix'] ?? 0)),
          IY: numShadow(Number(p['iy'] ?? 12)),
        },
      };
    case 'mahigo/tts':
      return {
        type: 'tts_speak',
        inputs: {TEXT: textShadow(String(p['text'] ?? 'Hello!'))},
      };
    case 'mahigo/raw_block':
      if (node.rawBlock) {
        return JSON.parse(JSON.stringify(node.rawBlock));
      }
      return {type: 'motion_ifonedgebounce'};
    default:
      return {type: 'motion_ifonedgebounce'};
  }
}

export function workflowGraphToWorkspace(
  graph: MahigoWorkflowGraph,
): {blocks: {languageVersion: number; blocks: BlockJsonNode[]}} {
  const nodeMap = new Map<string, WorkflowNodeData>();
  for (const n of graph.nodes) nodeMap.set(n.id, n);

  const incomingTargets = new Set(graph.edges.map((e) => e.targetId));
  const outEdgeBySourcePort = new Map<string, WorkflowEdgeData>();
  for (const e of graph.edges) {
    outEdgeBySourcePort.set(`${e.sourceId}:${e.sourcePort}`, e);
  }

  const visited = new Set<string>();
  const buildFromNode = (nodeId: string, yHint: number): BlockJsonNode | undefined => {
    if (visited.has(nodeId)) return undefined;
    const node = nodeMap.get(nodeId);
    if (!node) return undefined;
    visited.add(nodeId);

    const blk = workflowNodeToBlock(node, Math.max(24, Math.round(node.x / 2)), yHint);
    const bodyEdge = outEdgeBySourcePort.get(`${nodeId}:body`);
    if (bodyEdge) {
      const subBlock = buildFromNode(bodyEdge.targetId, yHint);
      if (subBlock) {
        blk.inputs = {...(blk.inputs ?? {}), SUBSTACK: {block: subBlock}};
      }
    }
    const elseEdge = outEdgeBySourcePort.get(`${nodeId}:else`);
    if (elseEdge) {
      const subBlock2 = buildFromNode(elseEdge.targetId, yHint);
      if (subBlock2) {
        blk.inputs = {...(blk.inputs ?? {}), SUBSTACK2: {block: subBlock2}};
      }
    }
    const nextEdge = outEdgeBySourcePort.get(`${nodeId}:out`);
    if (nextEdge) {
      const nextBlock = buildFromNode(nextEdge.targetId, yHint);
      if (nextBlock) {
        blk.next = {block: nextBlock};
      }
    }
    return blk;
  };

  const roots = graph.nodes.filter((n) => !incomingTargets.has(n.id));
  const orderedRoots = [
    ...roots.filter((n) => n.kind === 'mahigo/blue_flag' || n.kind === 'mahigo/when_key' || n.kind === 'mahigo/when_clicked'),
    ...roots.filter((n) => n.kind !== 'mahigo/blue_flag' && n.kind !== 'mahigo/when_key' && n.kind !== 'mahigo/when_clicked'),
  ];

  const blocks: BlockJsonNode[] = [];
  let y = 32;
  for (const root of orderedRoots) {
    const built = buildFromNode(root.id, y);
    if (built) {
      const tpl = getWorkflowTemplateByKind(root.kind);
      const isHat =
        tpl?.category === 'event' ||
        built.type.startsWith('event_') ||
        built.type === 'control_start_as_clone' ||
        built.type === 'procedures_definition';
      if (isHat) {
        built.x = 32;
        built.y = y;
        blocks.push(built);
      } else {
        blocks.push({
          type: 'event_whenflagclicked',
          x: 32,
          y,
          next: {block: built},
        });
      }
      y += 190;
    }
  }

  return {blocks: {languageVersion: 0, blocks}};
}
