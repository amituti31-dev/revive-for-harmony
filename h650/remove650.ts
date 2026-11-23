// HarmonyUSB: take a device or an activity off an existing Harmony 650 configuration, over harmony-explorations' readers,
// builders and dropModes (MIT), with every check compose-activity.ts prints kept as a refusal.
//   node remove650.mjs <in.bin> <request.json> <out.bin> [glyphs.json]
// request.json: { "device": <group> }  or  { "activity": <activity value> }
//
// An activity: its row leaves the activity menu (the menu rebuilt from its description, screenrecords.ts, with the
// copies-of-another-length patch) and every activity key that starts it is cleared (clearActivityKey). Its own
// screens, lists and key map stay in the file, reached by nothing: nothing can start it.
//
// A device, one no activity uses (the caller says to change those first): every list and every activity's Devices
// case that enters the device's mode is pointed at the idle device list (same length edits), the device's mode and
// every activity's own device list are dropped (dropModes), the idle list is rebuilt without its row, and every
// activity is given its device list again from the new idle list (composeActivityDeviceList). Its infrared, its
// state variables and the All Off writes stay, reached by nothing but All Off.
import { readFileSync, writeFileSync } from 'node:fs';

import { assertQueueFits, assertStateTableConsistent, deviceModeMaps, inventory, localTimestamp, parse, saveEdits } from '../packages/config/src/index.ts';
import { coverage, roundTrip, trailerAgrees } from '../packages/config/src/internal.ts';
import { type Container } from '../packages/config/src/container/gspm.ts';
import { applyEdits, type Edit } from '../packages/config/src/edit/edit.ts';
import { valueMaps } from '../packages/config/src/container/valuemap.ts';
import { HANDLER_TAG_ENTER, handlerSets, taggedList } from '../packages/config/src/container/sections.ts';
import { SELECT_BINDING_SET } from '../packages/config/src/inventory/instructions.ts';
import { STATE_WRITE_BASE } from '../packages/config/src/container/actions.ts';
import { deviceVariables } from '../packages/config/src/inventory/statevariables.ts';
import { infraredCodesPerList } from '../packages/config/src/inventory/devices.ts';
import { activityBindings, activityScreens, caseQueued, handlerSetRoles, activities as activitiesOf } from '../packages/config/src/inventory/activities.ts';
import { takeApart, layOutContainer } from '../packages/config/src/assembly/frame.ts';
import { describeWiring, wiringFrontIndex, checkWiring } from '../packages/config/src/families/harmony-600-650-700/wiring.ts';
import { instructionSites, listCallSites } from '../packages/config/src/assembly/assemble.ts';
import { deviceListMenus } from '../packages/config/src/shared/menus.ts';
import { type Instruction } from '../packages/config/src/container/gspm.ts';
import { dropModes } from '../packages/config/src/shared/dropmodes.ts';
import { modeProgramRoots, modeRecords } from '../packages/config/src/container/sections.ts';
import { reachablePrograms, screenProgram, screenProgramRoots, SCREEN_SELECT_FONT, SCREEN_TEXT_AT, SCREEN_TEXT_INLINE } from '../packages/config/src/screens/screen.ts';
import { pointers } from '../packages/config/src/edit/growth.ts';
import { relocate } from '../packages/config/src/edit/relocate.ts';
import { appendActionLists, restamped } from '../packages/config/src/shared/core.ts';
import {
  describeScreenRecords, buildScreenRecords, withScreenRecords,
} from '../packages/config/src/families/harmony-600-650-700/screenrecords.ts';
import { idleDeviceList } from '../packages/config/src/families/harmony-600-650-700/menus.ts';
import { activityKeyedRecords } from '../packages/config/src/families/harmony-600-650-700/activityscreen.ts';
import { ACTIVITY_KEYS, activityKeyEntry, activityKeys, placeholderMode } from '../packages/config/src/families/harmony-600-650-700/activitykeys.ts';
import { composeActivityDeviceList } from '../packages/config/src/families/harmony-600-650-700/devicelist.ts';
import { DEVICE_PAGE_LOOKS, deviceModeChrome } from '../packages/config/src/families/harmony-600-650-700/chrome.ts';
import { picturesByContent } from '../packages/config/src/drawing/pictures.ts';
import { contentKey } from '../packages/config/src/screens/screencategories.ts';
import '../packages/config/src/support/resources.node.ts';

const ENTER_MODE = 0x7e;
(globalThis as { __HARMONY_FEWER_PAGES?: boolean }).__HARMONY_FEWER_PAGES = true;
const [, , inPath, requestPath, outPath, glyphsPath] = process.argv;
const fail = (message: string): never => {
  process.stderr.write(`${message}\n`);
  process.exit(1);
};
if (glyphsPath !== undefined) {
  const table = JSON.parse(readFileSync(glyphsPath, 'utf8')) as Record<string, string>;
  (globalThis as { __HARMONY_EXTRA_CODES?: Map<number, string> }).__HARMONY_EXTRA_CODES =
    new Map(Object.entries(table).map(([code, ch]) => [Number(code), ch]));
}
const asked = JSON.parse(readFileSync(requestPath!, 'utf8')) as { device?: number; mode?: number; activity?: number; donor?: string };
const donor = asked.donor === undefined ? undefined : parse(new Uint8Array(readFileSync(asked.donor)));
const before = parse(new Uint8Array(readFileSync(inPath!)));
if (before.architecture !== 14) fail(`arch ${before.architecture} is not the Harmony 600, 650 or 700`);

const u16 = (v: number): Uint8Array => new Uint8Array([v & 0xff, (v >> 8) & 0xff]);
const edited = (c: Container, edits: Edit[]): Container => (edits.length ? parse(applyEdits(c, edits).bytes) : c);

/** The three screen records rebuilt with one row of a menu left out, the dropped place's lists left as they are. */
function withoutRow(c: Container, kind: 'idle' | 'menu', index: number): Container {
  // Texts the menu draws inline now and will not draw once rebuilt, a row's label or a page counter's digit, are
  // given a copy of their own first wherever another screen still points at them.
  const undrawn = rowRebuild(c, kind, index).undrawn;
  if (undrawn.length > 0) c = movedTextHomes(c, [rowRebuild(c, kind, index).mode], undrawn);
  const { layout, built, d } = rowRebuild(c, kind, index);
  return parse(layOutContainer(withScreenRecords(layout, built, d.place)).bytes);
}

/** The menu's three screen records built with one row left out, and the inline texts its pages draw that those do not. */
function rowRebuild(c: Container, kind: 'idle' | 'menu', index: number) {
  const layout = takeApart(c);
  const d = describeScreenRecords(c, layout);
  const menu = d.spec[kind];
  if (index < 0 || index >= menu.rows.length) fail(`row ${index} is not on the ${menu.kind}`);
  menu.rows.splice(index, 1);
  // A page left with one place draws the look's one item picture, which a menu with no such page names nowhere.
  const perPage = kind === 'idle' ? 4 : 2;
  if (menu.rows.length % perPage === 1 && menu.pictures.one === undefined) {
    const look = DEVICE_PAGE_LOOKS.find((one) => one.name === deviceModeChrome(c).look);
    const key = kind === 'idle' ? look?.single : look?.activitiesSingle;
    const piece = layout.pictures.find((one) => contentKey(one.bytes) === key);
    if (piece === undefined) fail(`the ${menu.kind}'s page of one place has no picture in this configuration`);
    (menu.pictures as { one?: { to: unknown; offset: number } }).one = { to: piece, offset: 0 };
  }
  const [dropped] = menu.slots.splice(menu.slots.length - 1, 1);
  for (const list of [...dropped!.page, ...dropped!.copy]) d.place.rowLists.delete(list);
  const built = buildScreenRecords(d.spec, c);
  const drawn = new Set([...built.inline.keys(), ...built.homes.keys()]);
  const screen = (d.place.screens as unknown as Record<string, { programs: unknown[] }>)[menu.kind];
  const undrawn: number[][] = [];
  for (const program of screen?.programs ?? []) {
    for (const key of d.place.inline.get(program as never)?.values() ?? []) {
      if (!drawn.has(key)) undrawn.push(key.split(',').map(Number));
    }
  }
  return { layout, built, d, mode: menu.mode as number, undrawn };
}

/**
 * A list put in at `index` of base slot 10, every list from `index` on one later: appended, its pointer moved to
 * `index` in the table, and every instruction naming a list (`listCallSites`, the census `dropLists` renumbers by)
 * at or past `index` moved up one. Same length everywhere but the list itself.
 */
function insertActionList(c: Container, index: number, body: [number, number][]): Container {
  const appended = parse(restamped(appendActionLists(c, [body]).bytes));
  const last = appended.actionLists()!.length - 1;
  const bytes = appended.blob.slice();
  for (const site of listCallSites(appended)) {
    if (site.list < index || site.list === last) continue;
    if (site.list + 1 > 0xffff) fail('a list index past 65535');
    bytes[site.at] = (site.list + 1) & 0xff;
    bytes[site.at + 1] = (site.list + 1) >> 8;
  }
  const layout = takeApart(parse(restamped(bytes)));
  const table = layout.sections[10]?.head?.[0];
  if (table === undefined || layout.sections[10]!.head.length !== 1) fail("base slot 10's table is not one piece");
  const refs = [...table!.refs].sort((a, b) => a.at - b.at);
  const width = table!.bytes.length - 3 * refs.length;
  const moved = [...refs.slice(0, index), refs[refs.length - 1]!, ...refs.slice(index, -1)];
  table!.refs = moved.map((ref, k) => ({ ...ref, at: width + 3 * k }));
  const out = parse(restamped(layOutContainer(layout).bytes));
  // The lists as they were, the new one at `index`, each naming its lists by their new numbers.
  const was = c.actionLists()!;
  const now = out.actionLists()!;
  const renumber = (n: number): number => (n >= index ? n + 1 : n);
  const same = (a: Instruction[], b: Instruction[]): boolean => a.length === b.length && a.every((ins, k) =>
    ins.opcode === b[k]!.opcode && (ins.opcode === 0x7f ? renumber(ins.operand) : ins.operand) === b[k]!.operand);
  if (now.length !== was.length + 1 || !was.every((list, k) => same(list, now[renumber(k)]!))) fail('the lists did not survive the insertion');
  // Every instruction naming a list, in file order, names the renumbered list.
  const before = listCallSites(c).sort((x, y) => x.at - y.at);
  const after = listCallSites(out).sort((x, y) => x.at - y.at);
  if (process.env.HU_DEBUG) {
    const tally = (xs: typeof before) => xs.reduce((m, x) => m.set(x.holder, (m.get(x.holder) ?? 0) + 1), new Map<string, number>());
    process.stderr.write(`sites ${before.length} -> ${after.length} ${JSON.stringify([...tally(before)])} ${JSON.stringify([...tally(after)])}\n`);
  }
  if (after.length !== before.length || after.some((site, k) => site.list !== renumber(before[k]!.list) || site.holder !== before[k]!.holder)) {
    const k = after.findIndex((site, k) => site.list !== renumber(before[k]?.list ?? -1) || site.holder !== before[k]?.holder);
    fail(`a list reference did not follow the insertion (${before[k]?.holder} ${before[k]?.list} -> ${after[k]?.holder} ${after[k]?.list})`);
  }
  return out;
}

/**
 * Texts a kept screen draws by reference into a screen that is about to be dropped, moved out first: the lowest kept
 * reference to a run is turned into the run's inline copy (`relocate` opens the room right after it), and every other
 * reference to the run is pointed at that copy. The configuration's own form, one copy and references, is kept.
 */
/** The font a program has selected when it reaches the instruction at blob offset `at`, from the programs of the modes. */
function selectedFontAt(c: Container, at: number): number | undefined {
  for (const record of modeRecords(c) ?? []) {
    for (const page of record.pages) {
      const program = screenProgram(c, page.program) ?? [];
      const k = program.findIndex((ins) => ins.start === at);
      if (k < 0) continue;
      const select = program.slice(0, k).reverse().find((ins) => ins.opcode === SCREEN_SELECT_FONT);
      return select?.operands[0];
    }
  }
  return undefined;
}

function movedTextHomes(c: Container, modes: readonly number[], runs?: readonly (readonly number[])[]): Container {
  // Every program the dropped modes take with them, as dropModes finds them: the programs their pages and their own
  // mode program roots reach and nothing kept does, shared tails included. Read again after every move, since a move
  // lengthens the file and shifts every offset after it.
  const goingRanges = (c: Container): [number, number][] => {
    const records = modeRecords(c) ?? [];
    if (runs !== undefined) {
      // A screen rebuilt rather than dropped: its pages' own programs, whatever else reaches them.
      return modes.flatMap((m) => (records[m]?.pages ?? []).flatMap((page): [number, number][] => {
        const program = screenProgram(c, page.program);
        const from = c.blobOffsetOf(page.program);
        const last = program?.[program.length - 1];
        return from === undefined || last === undefined ? [] : [[from, last.start + last.length]];
      }));
    }
    const roots = modeProgramRoots(c);
    const going = new Set<number>();
    for (const m of modes) {
      for (const page of records[m]?.pages ?? []) going.add(page.program);
      if (roots[m] !== undefined) going.add(roots[m] as number);
    }
    const kept = reachablePrograms(c, screenProgramRoots(c).filter((one) => !going.has(one)));
    const out: [number, number][] = [];
    for (const [address, program] of reachablePrograms(c, [...going])) {
      if (kept.has(address)) continue;
      const from = c.blobOffsetOf(address);
      const last = program[program.length - 1];
      if (from === undefined || last === undefined) continue;
      out.push([from, last.start + last.length]);
    }
    return out;
  };
  for (let moved = 0; ; moved += 1) {
    const ranges = goingRanges(c);
    const inside = (off: number): boolean => ranges.some(([a, b]) => off >= a && off < b);
    // With `runs`, only those texts: the ones the rebuilt screens no longer draw.
    const wanted = (off: number): boolean => runs === undefined || runs.some((run) =>
      run.every((g, k) => c.blob[off + k] === g) && c.blob[off + run.length] === 0);
    const refs = pointers(c).filter((p) => p.holder === 'slot-11-program' && p.lands !== undefined && inside(p.lands) && !inside(p.at) && wanted(p.lands));
    if (refs.length === 0) return c;
    const target = refs[0]!.target;
    const group = refs.filter((p) => p.target === target).sort((a, b) => a.at - b.at);
    const first = group[0]!;
    const s = first.at - 3;
    if (c.blob[s] !== SCREEN_TEXT_AT) fail(`a ${first.holder} at ${first.at} names a dropped screen and is not a text`);
    const run: number[] = [];
    for (let k = first.lands!; c.blob[k] !== 0; k += 1) {
      if (k >= c.blob.length) fail('a text run has no end');
      run.push(c.blob[k]!);
    }
    const inline = [SCREEN_TEXT_INLINE, c.blob[s + 1]!, c.blob[s + 2]!, ...run, 0];
    if (inline.length < 6) {
      // One glyph is a byte shorter than the reference and arch 14 has no one byte instruction: the copy is followed by
      // selecting again the font already selected there, which draws nothing and changes nothing after it.
      const font = selectedFontAt(c, s);
      if (font === undefined) fail(`a one glyph text at ${s} has no font selected before it to select again`);
      inline.push(SCREEN_SELECT_FONT, font!);
    }
    const delta = inline.length - 6;
    const grown = delta === 0 ? c : parse(relocate(c, s + 6, delta).bytes);
    const bytes = grown.blob.slice();
    bytes.set(inline, s);
    const home = grown.flashBase + s + 3;
    const oldHome = pointers(grown).find((p) => p.at === (first.at < s + 6 ? first.at : first.at + delta))?.target;
    if (oldHome === undefined) fail('the moved reference is not in the census');
    for (const p of pointers(grown)) {
      if (p.target !== oldHome || p.at === first.at) continue;
      bytes.set([home & 0xff, (home >> 8) & 0xff, home >> 16], p.at);
    }
    c = parse(restamped(bytes));
    if (moved > 64) fail('too many texts to move');
  }
}

/**
 * The look's picture `role` held again where the configuration no longer holds it, copied from `donor`, a configuration
 * of the same remote that does: a configuration keeps a picture only while a program draws it, so one whose menus never
 * had a page of one item, or lost it when a row was added, has none for the page a removal leaves with one.
 */
function withLookPicture(c: Container, role: 'single' | 'activitiesSingle', donor: Container | undefined): Container {
  const name = deviceModeChrome(c).look;
  const look = DEVICE_PAGE_LOOKS.find((one) => one.name === name);
  if (look === undefined) fail(`the device pages are in ${name}, no look of Logitech's`);
  const key = look![role];
  if ((picturesByContent(c).get(key)?.length ?? 0) > 0) return c;
  if (donor === undefined) fail(`the page this leaves needs ${name}'s ${role} picture, which this configuration no longer holds; give a donor`);
  if (((donor!.versionWord ?? -1) & 0xff) !== ((c.versionWord ?? -2) & 0xff)) fail('the donor is not of this skin');
  const piece = takeApart(donor!).pictures.find((one) => contentKey(one.bytes) === key);
  if (piece === undefined) fail(`the donor does not hold ${name}'s ${role} picture either`);
  const layout = takeApart(c);
  layout.pictures.push({ ...piece!, bytes: piece!.bytes.slice(), refs: [] });
  return parse(restamped(layOutContainer(layout).bytes));
}

/**
 * Per activity, the infrared groups it sends to: through its key map (the handler set's list calls), its start sequence
 * (`activityStartSteps`) and its working screen, the keys of its mode and of every page. `inventory`'s own count also
 * takes an entry that is no list call as a list number, and names devices an activity never sends to.
 */
function deviceUses(c: Container): Map<number, Set<number>> {
  const codes = infraredCodesPerList(c);
  const sets = handlerSets(c);
  const records = modeRecords(c) ?? [];
  const screens = activityScreens(c)?.screens;
  const lists = c.actionLists() ?? [];
  const props = new Map(deviceVariables(c).map((v) => [v.index, v.property]));
  const varOf = new Map<number, { group: number; property: string | undefined }>();
  for (const d of inventory(c).devices) {
    if (d.group === undefined) continue;
    for (const index of d.variables ?? []) varOf.set(index, { group: d.group, property: props.get(index) });
  }
  const out = new Map<number, Set<number>>();
  for (const b of activityBindings(c)) {
    const groups = out.get(b.activity) ?? new Set<number>();
    const keyMaps = [sets?.addresses[b.set] as number];
    const mode = screens?.get(b.activity);
    if (mode !== undefined && records[mode] !== undefined) keyMaps.push(records[mode]!.start, ...records[mode]!.pages.map((p) => p.list));
    for (const address of keyMaps) {
      for (const e of taggedList(c, address)?.entries ?? []) {
        if (e.opcode === 0x7f) for (const sent of codes.get(e.operand) ?? []) groups.add(sent.group);
      }
    }
    // Its start: every device whose power it switches on or whose input it chooses. The start also switches every other
    // device off, which is no use of it.
    const enter = (taggedList(c, sets?.addresses[b.set] as number)?.entries ?? [])
      .find((one) => one.tag === HANDLER_TAG_ENTER && one.opcode === 0x7f);
    const walk = (index: number, depth: number): void => {
      for (const one of lists[index] ?? []) {
        const v = varOf.get(one.opcode - STATE_WRITE_BASE);
        if (one.opcode >= STATE_WRITE_BASE && v !== undefined && (v.property === 'Input' || (v.property === 'Power' && one.operand !== 0))) groups.add(v.group);
        else if (one.opcode === 0x7f && depth < 4) walk(one.operand, depth + 1);
      }
    };
    if (enter !== undefined) walk(enter.operand, 0);
    out.set(b.activity, groups);
  }
  return out;
}

/**
 * Retired activities, ones remove650 took off, keep their start lists, reached by nothing, and those still select the
 * activity's key map, so `handlerSetRoles` reads every such map as one more idle map and `allOffList`, which walks from
 * the idle maps, finds the switch off list twice and refuses. Each of those selects is pointed at the idle map itself
 * (same length): nothing runs them, and the map is then unselected, as in a configuration built without the activity.
 */
function retiredSelects(c: Container): Container {
  const maps = valueMaps(c) ?? [];
  const record = (activityKeyedRecords(c) as { select?: number }).select;
  if (record === undefined) return c;
  const held = new Set(activityBindings(c).map((b) => b.set));
  const activitySets = new Set<number>();
  for (const [, target] of maps[record]?.entries ?? []) {
    const q = caseQueued(c, target);
    if (q?.opcode === SELECT_BINDING_SET) activitySets.add(q.operand & 0xff);
  }
  const retired = [...activitySets].filter((set) => !held.has(set));
  if (retired.length === 0) return c;
  const roles = handlerSetRoles(c);
  const idle = roles.map((role, k) => [role, k] as const).filter(([role, k]) => role === 'idle' && !activitySets.has(k)).map(([, k]) => k);
  if (idle.length !== 1) fail(`the idle key map is not one: ${idle.join(', ') || 'none'}`);
  const table = c.pointerArray(10) ?? [];
  const edits: Edit[] = [];
  (c.actionLists() ?? []).forEach((list, i) => list.forEach((ins, k) => {
    if (ins.opcode !== SELECT_BINDING_SET || !retired.includes(ins.operand & 0xff) || (ins.operand & 0xff00) !== 0xff00) return;
    const site = c.actionListSites(table[i] as number)?.[k];
    if (site === undefined) fail(`list ${i} has no site for instruction ${k}`);
    edits.push({ start: site!.operandAt, bytes: u16(0xff00 | idle[0]!), owner: `list ${i}` });
  }));
  return edited(c, edits);
}

function checked(c: Container): void {
  const report = coverage(c);
  if (report.accounted !== report.total) fail(`${report.total - report.accounted} byte(s) of the result are claimed by no reader`);
  if (report.overlaps.length > 0) fail(`${report.overlaps.length} byte range(s) are claimed twice`);
  if (!trailerAgrees(c)) fail('the result does not state its own checksum');
  if (!roundTrip(c).equal) fail('the emitter does not reproduce the result');
  assertQueueFits(c);
  assertStateTableConsistent(c);
}

if ((asked as { uses?: boolean }).uses) {
  process.stdout.write(`${JSON.stringify({ ok: true, uses: Object.fromEntries([...deviceUses(before)].map(([a, g]) => [a, [...g].sort((x, y) => x - y)])) })}\n`);
  process.exit(0);
}
let c = before;
const summary: Record<string, unknown> = {};
try {
  if (asked.activity !== undefined) {
    const activity = asked.activity;
    const set = activitiesOf(c).find((a: { activity?: number; set: number }) => a.activity === activity)?.set;
    if (set === undefined) fail(`activity ${activity} is not in this configuration`);
    // The last one stays: a new activity takes its start up screen's font from the ones there are, so with none left
    // nothing could be added again.
    if (new Set(activityBindings(c).map((b) => b.activity)).size <= 1) fail('the last activity stays: add another before taking this one off');
    // Every activity key that starts it emptied, the way Logitech compiles an empty key: a front list of its own,
    // [07 FFFD, 7E "add an Activity"], at the index the wiring's front gives it, every list from there on one later.
    const keys = activityKeys(c).filter((k) => k.kind === 'activity' && k.set === set);
    const placeholder = placeholderMode(c);
    if (keys.length > 0 && placeholder === undefined) fail('this configuration has no "add an Activity" screen to put on the key');
    for (const key of keys) {
      const spec = describeWiring(takeApart(c));
      const scan = ACTIVITY_KEYS[key.key as keyof typeof ACTIVITY_KEYS];
      const index = wiringFrontIndex({ ...spec, activityKeys: { ...spec.activityKeys, [scan]: null } }, `emptyKey${scan}`);
      c = insertActionList(c, index, [[0xfffd, 0x07], [placeholder!, ENTER_MODE]]);
      const { at } = activityKeyEntry(c, key.key as Parameters<typeof activityKeyEntry>[1]);
      c = edited(c, [{ start: at, bytes: new Uint8Array([index & 0xff, index >> 8, 0x7f]), owner: `activity key ${key.key}` }]);
      checkWiring(c);
    }
    // Its row off the activity menu.
    const rows = describeScreenRecords(c, takeApart(c)).spec.menu.rows;
    if ((rows.length - 1) % 2 === 1) c = withLookPicture(c, 'activitiesSingle', donor);
    c = withoutRow(c, 'menu', rows.findIndex((r) => r.target === set));
    summary.keysCleared = keys.map((k) => k.key);
    summary.activity = activity;
  } else if (asked.device !== undefined || asked.mode !== undefined) {
    const group = asked.device;
    // By its infrared group, or by its device mode for a device with no codes, which no group names.
    const found = group === undefined ? undefined : (deviceModeMaps(c) ?? []).find((m: { group: number }) => m.group === group);
    // A device whose group no device mode map names (one whose page binds no code of its own) is found by its mode.
    if (group !== undefined && found === undefined && asked.mode === undefined) fail(`device ${group} has no device mode in this configuration`);
    const mode = (found?.mode ?? asked.mode) as number;
    // An activity uses a device when its key map calls a list sending the device's codes; `inventory`'s count also
    // takes an entry that is no call as a list number, which names devices the activity never sends to.
    const names = new Map(activitiesOf(c).map((a: { activity: number; name?: string }) => [a.activity, a.name]));
    // A device with no codes is sent to by no activity.
    const using = [...deviceUses(c)].filter(([, groups]) => group !== undefined && groups.has(group)).map(([a]) => a);
    if (using.length > 0) fail(`activities use this device: ${using.map((a) => names.get(a) ?? a).join(', ')}`);
    const idle = idleDeviceList(c);
    const rowIndex = describeScreenRecords(c, takeApart(c)).spec.idle.rows.findIndex((r) => r.target === mode);
    if (rowIndex < 0) fail(`the idle device list has no row for mode ${mode}`);

    // 1. Every list that enters the device's mode enters another device's for now, so every row of every device list
    // still enters a device mode, which reading the device pages' chrome assumes, and the row is taken off last; every
    // activity's Devices case enters the idle list.
    const rows = describeScreenRecords(c, takeApart(c)).spec.idle.rows;
    // A row of another page: two rows of one page entering the same mode would read as one item, menuLayout.
    const perPage = 4;
    // With one page there is no other page to borrow from: the row comes off first, while the device's mode still
    // stands, and the rest that enters it then enters any other device's.
    const onePage = rows.length <= perPage;
    const stand = (onePage ? rows.find((r, k) => k !== rowIndex && r.target !== mode)
      : rows.find((r, k) => Math.floor(k / perPage) !== Math.floor(rowIndex / perPage)))?.target;
    if (stand === undefined) fail('the last device stays');
    if (onePage) {
      if ((rows.length - 1) % perPage === 1) c = withLookPicture(c, 'single', donor);
      c = withoutRow(c, 'idle', rowIndex);
    }
    // 1b. Everything that enters the device's mode, and every activity's Devices case, pointed at the idle list.
    const edits: Edit[] = [];
    const table = c.pointerArray(10) ?? [];
    (c.actionLists() ?? []).forEach((list, i) => list.forEach((ins, k) => {
      if (ins.opcode !== ENTER_MODE || ins.operand !== mode) return;
      const site = c.actionListSites(table[i] as number)?.[k];
      if (site === undefined) fail(`list ${i} has no site for instruction ${k}`);
      edits.push({ start: site!.operandAt, bytes: u16(stand!), owner: `list ${i}` });
    }));
    const maps = valueMaps(c) ?? [];
    const listModes = new Set<number>();
    const keyed = activityKeyedRecords(c) as { devices: number[] };
    for (const record of keyed.devices) {
      for (const [, address] of maps[record]?.entries ?? []) {
        const queued = caseQueued(c, address);
        if (queued?.opcode !== ENTER_MODE) continue;
        if (queued.operand !== idle) listModes.add(queued.operand);
        const at = c.blobOffsetOf(address);
        if (at === undefined) fail('a Devices case has no place in the file');
        edits.push({ start: at! + 1, bytes: u16(idle), owner: `value map ${record}` });
      }
    }
    c = edited(c, edits);
    // 3. The device's mode and every activity's own device list, dropped.
    // A device list nothing enters, such as a two row list Logitech's compile left behind, goes too rather than being
    // kept in step: its rows would enter a stand in for every device taken off.
    const entered = new Set(instructionSites(c, ENTER_MODE).map((site) => site.operand));
    for (const map of valueMaps(c) ?? []) for (const [, target] of [...map.entries, ...map.ranges.map(([, , t]) => [0, t] as const)]) {
      const q = caseQueued(c, target as number);
      if (q?.opcode === ENTER_MODE) entered.add(q.operand);
    }
    const unreached = deviceListMenus(c).menus.filter((m: number) => m !== idle && !listModes.has(m) && !entered.has(m));
    // Texts the kept screens borrow from the dropped ones, given a copy of their own first.
    const drop = [mode, ...listModes, ...unreached];
    c = movedTextHomes(c, drop);
    if (process.env.HU_DUMP) writeFileSync(process.env.HU_DUMP, c.blob);
    const dropped = dropModes(c, drop);
    c = dropped.container;
    const shift = (m: number): number => m - dropped.dropped.filter((d) => d < m).length;
    // 4. The idle list without the device's row: it is the same row, now entering the stand in.
    if (!onePage) {
      if ((rows.length - 1) % perPage === 1) c = withLookPicture(c, 'single', donor);
      c = withoutRow(c, 'idle', rowIndex);
    }
    // 5. Every activity's own device list again, from the new idle list.
    const values = [...new Set(activitiesOf(c).map((a: { activity?: number }) => a.activity).filter((v): v is number => v !== undefined))];
    for (const activity of values) c = parse(composeActivityDeviceList(c, activity).bytes);
    summary.device = group ?? null;
    summary.mode = mode;
    summary.dropped = dropped.dropped;
    summary.stale = dropped.stale.length;
    summary.unreachedLists = unreached;
    summary.idle = shift(idle);
    summary.lists = values.length;
  } else {
    fail('ask for a device or an activity');
  }
  c = retiredSelects(c);
  c = parse(saveEdits(c, [], localTimestamp(new Date())).bytes);
  checked(c);
} catch (error) {
  if (process.env.HU_DEBUG) process.stderr.write(`${(error as Error).stack}\n`);
  fail((error as Error).message);
}
writeFileSync(outPath!, c.blob);
process.stdout.write(`${JSON.stringify({ ok: true, ...summary, bytesBefore: before.blob.length, bytesAfter: c.blob.length })}\n`);
