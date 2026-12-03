import JSZip from 'jszip';
import {
  CostumeAsset,
  DEFAULT_SCRATCH_ADDONS,
  ExtensionId,
  GloryArchiveManifest,
  ListDef,
  MahigoProject,
  ProjectTarget,
  ScratchAddonsConfig,
  SoundAsset,
  VariableDef,
} from './types';
import {
  BUILTIN_BACKDROPS,
  generateCustomWavBytes,
  generateMinimalWavBytes,
  makeSvgCostume,
  svgToDataUrl,
} from './sprite-assets';

interface BlocklyNode {
  id?: string;
  type: string;
  x?: number;
  y?: number;
  fields?: Record<string, unknown>;
  inputs?: Record<string, {block?: BlocklyNode; shadow?: BlocklyNode}>;
  next?: {block?: BlocklyNode};
}

interface Sb3RawBlock {
  opcode: string;
  next: string | null;
  parent: string | null;
  inputs: Record<string, unknown>;
  fields: Record<string, unknown>;
  shadow: boolean;
  topLevel: boolean;
  x?: number;
  y?: number;
  mutation?: Record<string, unknown>;
}

function deterministicHex32(seed: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < seed.length; i++) {
    const ch = seed.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  const part = (n: number) => (n >>> 0).toString(16).padStart(8, '0');
  return part(h1) + part(h2) + part(h1 ^ h2) + part((h1 + h2) | 0);
}

function uint8ToBase64(bytes: Uint8Array): string {
  let bin = '';
  for (const byte of bytes) {
    bin += String.fromCharCode(byte);
  }
  if (typeof btoa === 'function') {
    return btoa(bin);
  }
  return Buffer.from(bytes).toString('base64');
}

function dataUrlToUint8Array(dataUrl: string): Uint8Array | null {
  const comma = dataUrl.indexOf(',');
  if (comma < 0) return null;
  const meta = dataUrl.slice(0, comma);
  const body = dataUrl.slice(comma + 1);
  if (meta.includes(';base64')) {
    if (typeof atob === 'function') {
      const bin = atob(body);
      const out = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
      return out;
    }
    return new Uint8Array(Buffer.from(body, 'base64'));
  }
  return new TextEncoder().encode(decodeURIComponent(body));
}

function extractSvgFromCostume(costume: CostumeAsset): string {
  if (costume.rawSvg) return costume.rawSvg;
  const prefix = 'data:image/svg+xml;charset=utf-8,';
  if (costume.dataUrl.startsWith(prefix)) {
    return decodeURIComponent(costume.dataUrl.slice(prefix.length));
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${costume.width || 64}" height="${costume.height || 64}"><rect width="100%" height="100%" rx="12" fill="#2563EB"/></svg>`;
}

/**
 * Convert Blockly serialization JSON (`blocks.blocks[]`) into Scratch 3.0 flat `blocks` dictionary.
 */
export function blocklyWorkspaceToSb3Blocks(
  workspaceJson: Record<string, unknown>,
  varIdByName: Map<string, string>,
  listIdByName: Map<string, string>,
): Record<string, Sb3RawBlock> {
  const result: Record<string, Sb3RawBlock> = {};
  const blocksWrapper = workspaceJson['blocks'] as {blocks?: BlocklyNode[]} | undefined;
  const topBlocks = blocksWrapper?.blocks ?? [];
  let seq = 1;
  const nextId = () => `blk_${seq++}`;

  const serializeNode = (
    node: BlocklyNode,
    parentId: string | null,
    isTopLevel: boolean,
    isShadow: boolean,
  ): string => {
    const id = node.id && !result[node.id] ? node.id : nextId();
    const fields: Record<string, unknown> = {};
    if (node.fields) {
      for (const [k, v] of Object.entries(node.fields)) {
        if (k === 'VARIABLE') {
          const vName = String(v);
          fields[k] = [vName, varIdByName.get(vName) ?? `var_${vName}`];
        } else if (k === 'LIST') {
          const lName = String(v);
          fields[k] = [lName, listIdByName.get(lName) ?? `list_${lName}`];
        } else {
          fields[k] = [v, null];
        }
      }
    }

    const inputs: Record<string, unknown> = {};
    const sb3Block: Sb3RawBlock = {
      opcode: node.type,
      next: null,
      parent: parentId,
      inputs,
      fields,
      shadow: isShadow,
      topLevel: isTopLevel,
      ...(isTopLevel ? {x: Math.round(node.x ?? 40), y: Math.round(node.y ?? 40)} : {}),
    };
    result[id] = sb3Block;

    if (node.inputs) {
      for (const [inputName, inputVal] of Object.entries(node.inputs)) {
        if (!inputVal) continue;
        if (inputVal.block && inputVal.shadow) {
          const bId = serializeNode(inputVal.block, id, false, false);
          const sId = serializeNode(inputVal.shadow, id, false, true);
          inputs[inputName] = [3, bId, sId];
        } else if (inputVal.block) {
          const bId = serializeNode(inputVal.block, id, false, false);
          inputs[inputName] = [2, bId];
        } else if (inputVal.shadow) {
          const sId = serializeNode(inputVal.shadow, id, false, true);
          inputs[inputName] = [1, sId];
        }
      }
    }

    if (node.next?.block) {
      sb3Block.next = serializeNode(node.next.block, id, false, false);
    }

    return id;
  };

  for (const top of topBlocks) {
    serializeNode(top, null, true, false);
  }

  return result;
}

/**
 * Convert Scratch 3.0 flat `blocks` dictionary back into Blockly JSON serialization format.
 */
export function sb3BlocksToBlocklyWorkspace(
  sb3Blocks: Record<string, Sb3RawBlock | unknown[]>,
): Record<string, unknown> {
  const topBlocks: BlocklyNode[] = [];

  const isRawBlock = (entry: unknown): entry is Sb3RawBlock =>
    Boolean(entry && typeof entry === 'object' && !Array.isArray(entry) && 'opcode' in entry);

  const buildNode = (id: string, visited: Set<string>): BlocklyNode | null => {
    if (visited.has(id)) return null;
    const raw = sb3Blocks[id];
    if (!isRawBlock(raw)) return null;
    visited.add(id);

    const fields: Record<string, unknown> = {};
    if (raw.fields) {
      for (const [k, v] of Object.entries(raw.fields)) {
        fields[k] = Array.isArray(v) ? v[0] : v;
      }
    }

    // Handle Scratch special procedure mutation
    if (raw.opcode === 'procedures_prototype' && raw.mutation && typeof raw.mutation['proccode'] === 'string') {
      fields['PROC_NAME'] = String(raw.mutation['proccode']).split(' ')[0];
    }

    const inputs: Record<string, {block?: BlocklyNode; shadow?: BlocklyNode}> = {};
    if (raw.inputs) {
      for (const [inputName, arr] of Object.entries(raw.inputs)) {
        if (!Array.isArray(arr) || arr.length < 2) continue;
        const slot: {block?: BlocklyNode; shadow?: BlocklyNode} = {};

        const resolveRef = (ref: unknown, asShadow: boolean): BlocklyNode | undefined => {
          if (typeof ref === 'string') {
            return buildNode(ref, visited) ?? undefined;
          }
          if (Array.isArray(ref) && ref.length >= 2) {
            const primType = Number(ref[0]);
            const val = ref[1];
            if (primType >= 4 && primType <= 8) {
              return {
                type: 'math_number',
                fields: {NUM: Number(val) || 0},
              };
            }
            if (primType === 10) {
              return {
                type: 'text',
                fields: {TEXT: String(val ?? '')},
              };
            }
            if (primType === 12) {
              return {
                type: 'data_variable',
                fields: {VARIABLE: String(val ?? 'score')},
              };
            }
            if (primType === 13) {
              return {
                type: 'data_listcontents',
                fields: {LIST: String(val ?? 'inventory')},
              };
            }
            if (asShadow) {
              return {type: 'text', fields: {TEXT: String(val ?? '')}};
            }
          }
          return undefined;
        };

        const shadowStatus = Number(arr[0]);
        if (shadowStatus === 1) {
          const s = resolveRef(arr[1], true);
          if (s) slot.shadow = s;
        } else if (shadowStatus === 2) {
          const b = resolveRef(arr[1], false);
          if (b) slot.block = b;
        } else if (shadowStatus === 3) {
          const b = resolveRef(arr[1], false);
          const s = resolveRef(arr[2], true);
          if (b) slot.block = b;
          if (s) slot.shadow = s;
        }

        if (slot.block || slot.shadow) {
          inputs[inputName] = slot;
        }
      }
    }

    const node: BlocklyNode = {
      id,
      type: normalizeImportedOpcode(raw.opcode),
      ...(raw.topLevel ? {x: Math.round(raw.x ?? 40), y: Math.round(raw.y ?? 40)} : {}),
      ...(Object.keys(fields).length > 0 ? {fields} : {}),
      ...(Object.keys(inputs).length > 0 ? {inputs} : {}),
    };

    if (raw.next) {
      const nextNode = buildNode(raw.next, visited);
      if (nextNode) {
        node.next = {block: nextNode};
      }
    }

    return node;
  };

  for (const [id, entry] of Object.entries(sb3Blocks)) {
    if (isRawBlock(entry) && entry.topLevel && !entry.shadow) {
      const node = buildNode(id, new Set());
      if (node) topBlocks.push(node);
    }
  }

  return {
    blocks: {
      languageVersion: 0,
      blocks: topBlocks,
    },
  };
}

function normalizeImportedOpcode(opcode: string): string {
  const map: Record<string, string> = {
    looks_costume: 'math_number',
    looks_backdrops: 'text',
    sound_sounds_menu: 'text',
    event_broadcast_menu: 'text',
    motion_goto_menu: 'text',
    sensing_touchingobjectmenu: 'text',
    sensing_distancetomenu: 'text',
    control_create_clone_of_menu: 'text',
  };
  return map[opcode] ?? opcode;
}

export function buildStandardSb3ProjectJson(project: MahigoProject): {
  projectJson: Record<string, unknown>;
  assets: {filename: string; data: string | Uint8Array}[];
} {
  const assets: {filename: string; data: string | Uint8Array}[] = [];
  const addedFiles = new Set<string>();

  const varIdByName = new Map<string, string>();
  const stageVariables: Record<string, [string, string | number]> = {};
  for (const v of project.variables) {
    varIdByName.set(v.name, v.id);
    stageVariables[v.id] = [v.name, v.value];
  }

  const listIdByName = new Map<string, string>();
  const stageLists: Record<string, [string, (string | number)[]]> = {};
  for (const l of project.lists) {
    listIdByName.set(l.name, l.id);
    stageLists[l.id] = [l.name, [...l.items]];
  }

  const targets = project.targets.map((t) => {
    const costumes = t.costumes.map((c) => {
      if (c.dataFormat === 'png' && !c.rawSvg && c.dataUrl.startsWith('data:image/')) {
        const bytes = dataUrlToUint8Array(c.dataUrl);
        if (bytes) {
          const assetId = deterministicHex32(c.id + c.name + c.dataUrl.slice(0, 80));
          const md5ext = `${assetId}.png`;
          if (!addedFiles.has(md5ext)) {
            addedFiles.add(md5ext);
            assets.push({filename: md5ext, data: bytes});
          }
          return {
            name: c.name,
            bitmapResolution: 1,
            dataFormat: 'png',
            assetId,
            md5ext,
            rotationCenterX: c.rotationCenterX,
            rotationCenterY: c.rotationCenterY,
          };
        }
      }

      const rawSvg = extractSvgFromCostume(c);
      const assetId = deterministicHex32(c.id + c.name + rawSvg.slice(0, 64));
      const md5ext = `${assetId}.svg`;
      if (!addedFiles.has(md5ext)) {
        addedFiles.add(md5ext);
        assets.push({filename: md5ext, data: rawSvg});
      }
      return {
        name: c.name,
        bitmapResolution: 1,
        dataFormat: 'svg',
        assetId,
        md5ext,
        rotationCenterX: c.rotationCenterX,
        rotationCenterY: c.rotationCenterY,
      };
    });

    const sounds = t.sounds.map((s) => {
      const customBytes = s.dataUrl ? dataUrlToUint8Array(s.dataUrl) : null;
      const wavBytes = customBytes ?? (s.synth ? generateCustomWavBytes(s.synth) : generateMinimalWavBytes(s.preset));
      const ext = s.dataFormat === 'mp3' ? 'mp3' : s.dataFormat === 'ogg' ? 'ogg' : 'wav';
      const assetId = deterministicHex32(s.id + s.name + s.preset + JSON.stringify(s.synth ?? {}) + (s.dataUrl?.slice(0, 48) ?? ''));
      const md5ext = `${assetId}.${ext}`;
      if (!addedFiles.has(md5ext)) {
        addedFiles.add(md5ext);
        assets.push({filename: md5ext, data: wavBytes});
      }
      return {
        name: s.name,
        dataFormat: ext,
        assetId,
        md5ext,
        rate: s.rate,
        sampleCount: s.sampleCount,
      };
    });

    return {
      isStage: t.isStage,
      name: t.name,
      variables: t.isStage ? stageVariables : {},
      lists: t.isStage ? stageLists : {},
      broadcasts: {},
      blocks: blocklyWorkspaceToSb3Blocks(t.workspaceJson, varIdByName, listIdByName),
      comments: {},
      currentCostume: t.currentCostume,
      costumes,
      sounds,
      volume: t.volume,
      layerOrder: t.layerOrder,
      ...(t.isStage
        ? {
            tempo: 60,
            videoTransparency: 50,
            videoState: 'off',
            textToSpeechLanguage: null,
          }
        : {
            visible: t.visible,
            x: t.x,
            y: t.y,
            size: t.size,
            direction: t.direction,
            draggable: t.draggable,
            rotationStyle: t.rotationStyle,
          }),
    };
  });

  const monitors = [
    ...project.variables.map((v, idx) => ({
      id: v.id,
      mode: 'default',
      opcode: 'data_variable',
      params: {VARIABLE: v.name},
      spriteName: null,
      value: v.value,
      width: 0,
      height: 0,
      x: 10,
      y: 10 + idx * 28,
      visible: v.visible,
    })),
    ...project.lists.map((l, idx) => ({
      id: l.id,
      mode: 'list',
      opcode: 'data_listcontents',
      params: {LIST: l.name},
      spriteName: null,
      value: l.items,
      width: 120,
      height: 160,
      x: 10,
      y: 80 + idx * 170,
      visible: l.visible,
    })),
  ];

  return {
    projectJson: {
      targets,
      monitors,
      extensions: [...project.activeExtensions, 'kudwasm'],
      meta: {
        semver: '3.0.0',
        vm: '1.0.0',
        agent: 'Mahigo Gamulars Glory Studio',
      },
    },
    assets,
  };
}

export async function exportSb3Blob(project: MahigoProject): Promise<Blob> {
  const zip = new JSZip();
  const {projectJson, assets} = buildStandardSb3ProjectJson(project);
  zip.file('project.json', JSON.stringify(projectJson, null, 2));
  for (const a of assets) {
    zip.file(a.filename, a.data);
  }
  return zip.generateAsync({type: 'blob'});
}

export async function exportGloryBlob(
  project: MahigoProject,
  kudwasmWatchVars: string[],
  addons?: ScratchAddonsConfig,
): Promise<Blob> {
  const zip = new JSZip();
  const resolvedAddons: ScratchAddonsConfig = {
    ...DEFAULT_SCRATCH_ADDONS,
    ...(project.addons ?? {}),
    ...(addons ?? {}),
  };
  const projectWithAddons: MahigoProject = {
    ...project,
    addons: resolvedAddons,
  };
  const {projectJson, assets} = buildStandardSb3ProjectJson(projectWithAddons);

  const manifest: GloryArchiveManifest = {
    format: 'GloryFile',
    extension: '.glory',
    publisher: 'Mahigo Gamulars',
    schemaVersion: '1.1.0',
    exportedAt: new Date().toISOString(),
    projectTitle: project.title,
    activeExtensions: [...project.activeExtensions],
    customApis: project.customApis,
    customProcedures: project.customProcedures,
    kudwasmWatchVars,
    addons: resolvedAddons,
  };

  zip.file('glory.manifest.json', JSON.stringify(manifest, null, 2));
  zip.file('mahigo-workspace.json', JSON.stringify(projectWithAddons, null, 2));
  zip.file('project.json', JSON.stringify(projectJson, null, 2));
  for (const a of assets) {
    zip.file(a.filename, a.data);
  }
  return zip.generateAsync({type: 'blob'});
}

function findZipFileByName(zip: JSZip, targetName: string): JSZip.JSZipObject | null {
  const direct = zip.file(targetName);
  if (direct) return direct;
  const lower = targetName.toLowerCase();
  let matched: JSZip.JSZipObject | null = null;
  zip.forEach((relPath, file) => {
    if (!matched && !file.dir && relPath.toLowerCase().endsWith(`/${lower}`)) {
      matched = file;
    } else if (!matched && !file.dir && relPath.toLowerCase() === lower) {
      matched = file;
    }
  });
  return matched;
}

function normalizeImportedGloryProject(
  rawProject: MahigoProject,
  manifest: Partial<GloryArchiveManifest> | null,
  fileName: string,
): MahigoProject {
  const fallbackTitle = fileName.replace(/\.(sb3|glory|json)$/i, '') || 'Imported Glory Game';
  const targets: ProjectTarget[] = (rawProject.targets ?? []).map((t, idx) => ({
    ...t,
    id: t.id || `target-${idx}-${t.name || 'sprite'}`,
    name: t.name || (t.isStage ? 'Stage' : `Sprite ${idx}`),
    isStage: Boolean(t.isStage),
    x: Number(t.x ?? 0),
    y: Number(t.y ?? 0),
    direction: Number(t.direction ?? 90),
    size: Number(t.size ?? 100),
    visible: t.visible !== undefined ? Boolean(t.visible) : true,
    draggable: Boolean(t.draggable),
    rotationStyle: t.rotationStyle || 'all around',
    currentCostume: Number(t.currentCostume ?? 0),
    costumes: (t.costumes && t.costumes.length > 0 ? t.costumes : [BUILTIN_BACKDROPS[0]]).map((c, cIdx) => {
      const rawSvg = c.rawSvg;
      const dataUrl =
        c.dataUrl && c.dataUrl.startsWith('data:')
          ? c.dataUrl
          : rawSvg
            ? svgToDataUrl(rawSvg)
            : BUILTIN_BACKDROPS[0].dataUrl;
      return {
        ...c,
        id: c.id || `costume-${idx}-${cIdx}`,
        name: c.name || `costume${cIdx + 1}`,
        dataFormat: c.dataFormat === 'png' ? 'png' : 'svg',
        dataUrl,
        rawSvg,
        width: Number(c.width ?? (t.isStage ? 480 : 64)),
        height: Number(c.height ?? (t.isStage ? 360 : 64)),
        rotationCenterX: Number(c.rotationCenterX ?? (t.isStage ? 240 : 32)),
        rotationCenterY: Number(c.rotationCenterY ?? (t.isStage ? 180 : 32)),
      };
    }),
    sounds: (t.sounds ?? []).map((s, sIdx) => ({
      ...s,
      id: s.id || `snd-${idx}-${sIdx}`,
      name: s.name || 'pop',
      dataFormat: s.dataFormat === 'mp3' ? 'mp3' : 'wav',
      preset: s.preset || 'pop',
      rate: Number(s.rate ?? 22050),
      sampleCount: Number(s.sampleCount ?? 4410),
    })),
    volume: Number(t.volume ?? 100),
    layerOrder: Number(t.layerOrder ?? idx),
    workspaceJson: t.workspaceJson ?? {blocks: {languageVersion: 0, blocks: []}},
  }));

  return {
    id: rawProject.id || `proj-${Date.now()}`,
    title: rawProject.title || manifest?.projectTitle || fallbackTitle,
    author: rawProject.author || 'Mahigo Creator',
    publisher: 'Mahigo Gamulars',
    description: rawProject.description || `Imported from ${fileName}`,
    activeExtensions: manifest?.activeExtensions ?? rawProject.activeExtensions ?? [],
    variables: rawProject.variables ?? [],
    lists: rawProject.lists ?? [],
    customProcedures: manifest?.customProcedures ?? rawProject.customProcedures ?? [],
    customApis: manifest?.customApis ?? rawProject.customApis ?? [],
    addons: {
      ...DEFAULT_SCRATCH_ADDONS,
      ...(rawProject.addons ?? {}),
      ...(manifest?.addons ?? {}),
    },
    targets,
  };
}

export async function importArchiveBuffer(
  buffer: ArrayBuffer | Uint8Array,
  fileName: string,
): Promise<{project: MahigoProject; format: 'sb3' | 'glory'; kudwasmWatchVars?: string[]}> {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);

  // Support raw uncompressed JSON .glory files if provided directly
  const looksLikeJson = bytes.length > 0 && (bytes[0] === 0x7b || bytes[0] === 0x20 || bytes[0] === 0x0a);
  if (looksLikeJson) {
    const text = new TextDecoder().decode(bytes).trim();
    if (text.startsWith('{')) {
      const parsed = JSON.parse(text) as Record<string, unknown>;
      if (parsed['targets'] && Array.isArray(parsed['targets'])) {
        return {
          format: 'glory',
          project: normalizeImportedGloryProject(parsed as unknown as MahigoProject, null, fileName),
        };
      }
      if (parsed['project'] && typeof parsed['project'] === 'object') {
        const man = (parsed['manifest'] as Partial<GloryArchiveManifest> | undefined) ?? null;
        return {
          format: 'glory',
          kudwasmWatchVars: man?.kudwasmWatchVars,
          project: normalizeImportedGloryProject(parsed['project'] as MahigoProject, man, fileName),
        };
      }
    }
  }

  const zip = await JSZip.loadAsync(bytes);

  const manifestEntry = findZipFileByName(zip, 'glory.manifest.json');
  const workspaceEntry = findZipFileByName(zip, 'mahigo-workspace.json');
  const manifest = manifestEntry
    ? (JSON.parse(await manifestEntry.async('string')) as Partial<GloryArchiveManifest>)
    : null;

  // 1. Native GloryFile archive (mahigo-workspace.json + optional glory.manifest.json)
  if (workspaceEntry) {
    const rawProject = JSON.parse(await workspaceEntry.async('string')) as MahigoProject;
    return {
      format: 'glory',
      kudwasmWatchVars: manifest?.kudwasmWatchVars,
      project: normalizeImportedGloryProject(rawProject, manifest, fileName),
    };
  }

  // 2. Standard Scratch 3.0 .sb3 project.json (or .glory wrapping project.json + glory.manifest.json)
  const projectEntry = findZipFileByName(zip, 'project.json');
  if (!projectEntry) {
    throw new Error('Archive does not contain a valid project.json or mahigo-workspace.json');
  }

  const sb3 = JSON.parse(await projectEntry.async('string')) as {
    targets?: Record<string, unknown>[];
    monitors?: Record<string, unknown>[];
    extensions?: string[];
  };

  const variables: VariableDef[] = [];
  const lists: ListDef[] = [];
  const visibleMonitorNames = new Set<string>();

  for (const mon of sb3.monitors ?? []) {
    if (mon['visible']) {
      const params = mon['params'] as Record<string, string> | undefined;
      if (params?.['VARIABLE']) visibleMonitorNames.add(params['VARIABLE']);
      if (params?.['LIST']) visibleMonitorNames.add(params['LIST']);
    }
  }

  const targets: ProjectTarget[] = [];
  let idx = 0;
  for (const rawTarget of sb3.targets ?? []) {
    const isStage = Boolean(rawTarget['isStage']);

    // Extract variables & lists
    const rawVars = (rawTarget['variables'] as Record<string, [string, string | number]>) ?? {};
    for (const [id, pair] of Object.entries(rawVars)) {
      if (Array.isArray(pair)) {
        variables.push({
          id,
          name: String(pair[0]),
          value: pair[1] ?? 0,
          visible: visibleMonitorNames.has(String(pair[0])) || variables.length < 2,
        });
      }
    }

    const rawLists = (rawTarget['lists'] as Record<string, [string, (string | number)[]]>) ?? {};
    for (const [id, pair] of Object.entries(rawLists)) {
      if (Array.isArray(pair)) {
        lists.push({
          id,
          name: String(pair[0]),
          items: Array.isArray(pair[1]) ? [...pair[1]] : [],
          visible: visibleMonitorNames.has(String(pair[0])),
        });
      }
    }

    // Load costumes from zip
    const rawCostumes = (rawTarget['costumes'] as Record<string, unknown>[]) ?? [];
    const costumes: CostumeAsset[] = [];
    for (const c of rawCostumes) {
      const md5ext = String(c['md5ext'] || `${c['assetId']}.${c['dataFormat'] || 'svg'}`);
      const file = zip.file(md5ext);
      const dataFormat = String(c['dataFormat'] || 'svg') === 'png' ? 'png' : 'svg';
      let dataUrl = '';
      let rawSvg: string | undefined;

      if (file) {
        if (dataFormat === 'svg') {
          rawSvg = await file.async('string');
          const encoded = encodeURIComponent(rawSvg).replace(/'/g, '%27').replace(/"/g, '%22');
          dataUrl = `data:image/svg+xml;charset=utf-8,${encoded}`;
        } else {
          const bytes = await file.async('uint8array');
          dataUrl = `data:image/png;base64,${uint8ToBase64(bytes)}`;
        }
      } else {
        const fallback = BUILTIN_BACKDROPS[0];
        dataUrl = fallback.dataUrl;
        rawSvg = fallback.rawSvg;
      }

      costumes.push(
        rawSvg
          ? makeSvgCostume(
              String(c['assetId'] || `costume-${costumes.length}`),
              String(c['name'] || 'costume1'),
              rawSvg,
              isStage ? 480 : 64,
              isStage ? 360 : 64,
              Number(c['rotationCenterX'] ?? (isStage ? 240 : 32)),
              Number(c['rotationCenterY'] ?? (isStage ? 180 : 32)),
            )
          : {
              id: String(c['assetId'] || `costume-${costumes.length}`),
              name: String(c['name'] || 'costume1'),
              dataFormat: 'png',
              dataUrl,
              width: isStage ? 480 : 80,
              height: isStage ? 360 : 80,
              rotationCenterX: Number(c['rotationCenterX'] ?? 40),
              rotationCenterY: Number(c['rotationCenterY'] ?? 40),
            },
      );
    }

    const rawSounds = (rawTarget['sounds'] as Record<string, unknown>[]) ?? [];
    const sounds: SoundAsset[] = [];
    for (let sIdx = 0; sIdx < rawSounds.length; sIdx++) {
      const s = rawSounds[sIdx];
      const fmtRaw = String(s['dataFormat'] || 'wav').toLowerCase();
      const dataFormat: SoundAsset['dataFormat'] = fmtRaw === 'mp3' ? 'mp3' : fmtRaw === 'ogg' ? 'ogg' : 'wav';
      const md5ext = String(s['md5ext'] || `${s['assetId']}.${dataFormat}`);
      const sndFile = findZipFileByName(zip, md5ext);
      let dataUrl: string | undefined;
      if (sndFile) {
        const bytes = await sndFile.async('uint8array');
        const mime = dataFormat === 'mp3' ? 'audio/mpeg' : dataFormat === 'ogg' ? 'audio/ogg' : 'audio/wav';
        dataUrl = `data:${mime};base64,${uint8ToBase64(bytes)}`;
      }
      sounds.push({
        id: String(s['assetId'] || `snd-${sIdx}`),
        name: String(s['name'] || 'pop'),
        dataFormat,
        preset: 'pop',
        rate: Number(s['rate'] ?? 22050),
        sampleCount: Number(s['sampleCount'] ?? 4410),
        ...(dataUrl ? {dataUrl} : {}),
      });
    }

    const rawBlocks = (rawTarget['blocks'] as Record<string, Sb3RawBlock | unknown[]>) ?? {};
    targets.push({
      id: `target-${idx++}-${String(rawTarget['name'] || 'sprite')}`,
      name: String(rawTarget['name'] || (isStage ? 'Stage' : 'Sprite')),
      isStage,
      x: Number(rawTarget['x'] ?? 0),
      y: Number(rawTarget['y'] ?? 0),
      direction: Number(rawTarget['direction'] ?? 90),
      size: Number(rawTarget['size'] ?? 100),
      visible: rawTarget['visible'] !== undefined ? Boolean(rawTarget['visible']) : true,
      draggable: Boolean(rawTarget['draggable']),
      rotationStyle: (rawTarget['rotationStyle'] as ProjectTarget['rotationStyle']) || 'all around',
      currentCostume: Number(rawTarget['currentCostume'] ?? 0),
      costumes: costumes.length > 0 ? costumes : [BUILTIN_BACKDROPS[0]],
      sounds,
      volume: Number(rawTarget['volume'] ?? 100),
      layerOrder: Number(rawTarget['layerOrder'] ?? idx),
      workspaceJson: sb3BlocksToBlocklyWorkspace(rawBlocks),
    });
  }

  const extMap: Record<string, ExtensionId> = {
    pen: 'pen',
    network: 'network',
    camera: 'camera',
    videoSensing: 'camera',
    speech: 'speech',
    tts: 'tts',
    text2speech: 'tts',
    simple3d: 'simple3d',
    api: 'api',
    text_engine: 'text_engine',
    physics: 'physics',
    particles: 'particles',
    ai: 'ai',
    puter: 'ai',
    pollinations: 'ai',
  };

  const activeExtensions = Array.from(
    new Set(
      (sb3.extensions ?? [])
        .map((e) => extMap[e])
        .filter((e): e is ExtensionId => Boolean(e)),
    ),
  );

  const isGlory = Boolean(manifest) || fileName.toLowerCase().endsWith('.glory');
  const cleanTitle = manifest?.projectTitle || fileName.replace(/\.(sb3|glory)$/i, '') || 'Imported Scratch Project';

  return {
    format: isGlory ? 'glory' : 'sb3',
    kudwasmWatchVars: manifest?.kudwasmWatchVars,
    project: {
      id: `proj-${Date.now()}`,
      title: cleanTitle,
      author: 'Mahigo Creator',
      publisher: 'Mahigo Gamulars',
      description: `Imported from ${fileName}`,
      activeExtensions: manifest?.activeExtensions ?? activeExtensions,
      variables,
      lists,
      customProcedures: manifest?.customProcedures ?? [],
      customApis: manifest?.customApis ?? [],
      addons: {
        ...DEFAULT_SCRATCH_ADDONS,
        ...(manifest?.addons ?? {}),
      },
      targets,
    },
  };
}
