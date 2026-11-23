// HarmonyUSB: add an activity to an existing Harmony 650 config, through harmony-explorations' composers (MIT),
// following packages/config/bin/compose-activity.ts with every check it prints kept as a refusal.
//   node activity650.mjs <in.bin> <request.json> <out.bin>
// request.json: { "label": "Watch TV",
//                 "devices": [ { "group": 0, "roles": ["Display"], "input": 3 }, { "group": 5, "roles": ["Volume"] } ],
//                 "commands": [ { "group": 0, "label": "Netflix" } ]? }
// `input` is a value of that device's own Input variable. Roles are Logitech's words: Display, Volume,
// ChannelChanging, PlayMovie, PlayMedia, PlayGame; a device with none is passed through (power and input only).
// One JSON line on stdout reports the result; a refusal is one line on stderr and exit 1.
import { readFileSync, writeFileSync } from 'node:fs';

import { activityBindings, assertQueueFits, assertStateTableConsistent, localTimestamp, parse, saveEdits } from '../packages/config/src/index.ts';
import {
  ACTION_LIST_INDEX_OPCODE, HANDLER_TAG_ENTER, STATE_WRITE_BASE, caseQueued, coverage, deviceVariables, devices,
  handlerSetRoles, handlerSets, stateVariables, taggedList, roundTrip, trailerAgrees, valueMaps,
} from '../packages/config/src/internal.ts';
import {
  ComposeError, activityFromRoles, activityKeysFromRoles, activityScreenRows, composeActivity, composeActivityMenuRow,
  composeActivityScreen, nextActivityValue, type ActivityDevice,
} from '../packages/config/src/build.ts';
import { characterMap } from '../packages/config/src/screens/text.ts';
import { fontSets, glyphOf } from '../packages/config/src/screens/font.ts';
import { composeActivityDeviceList } from '../packages/config/src/families/harmony-600-650-700/devicelist.ts';
import '../packages/config/src/support/resources.node.ts';

const [, , inPath, requestPath, outPath, glyphsPath] = process.argv;
// The visually read glyph table (classic_config.GLYPHS), so the composer's checks can respell the Hebrew labels
// already on the remote exactly as they are drawn; the same table bridge650 takes.
// `node activity650.mjs <in.bin> --info <glyphs.json>` takes the table third.
const tablePath = requestPath === '--info' ? outPath : glyphsPath;
if (tablePath !== undefined) {
  const table = JSON.parse(readFileSync(tablePath, 'utf8')) as Record<string, string>;
  (globalThis as { __HARMONY_EXTRA_CODES?: Map<number, string> }).__HARMONY_EXTRA_CODES =
    new Map(Object.entries(table).map(([code, ch]) => [Number(code), ch]));
}
const fail = (message: string): never => {
  process.stderr.write(`${message}\n`);
  process.exit(1);
};

type Asked = {
  label: string;
  devices: { group: number; roles: ActivityDevice['roles']; input?: number }[];
  commands?: { group: number; label: string }[];
};
if (requestPath === '--info') {
  // What the app's dialog needs: each device's power and how many values its Input takes, and which input value
  // every existing activity's start writes, read from its enter list (nested lists followed a few levels).
  const c = parse(new Uint8Array(readFileSync(inPath!)));
  const vars = deviceVariables(c);
  const records = new Map(stateVariables(c).map((one) => [one.index, one.record]));
  const inputOf = new Map<number, number>();
  // A device remove650 took off keeps its codes and has no device mode: the remote offers it nowhere, so neither does this.
  const out = devices(c).filter((d) => d.group !== undefined && !(d.codes > 0 && d.mode === undefined)).map((d) => {
    const own = vars.filter((v) => d.variables.includes(v.index));
    const input = own.find((v) => v.property === 'Input');
    if (input !== undefined) inputOf.set(input.index, d.group!);
    return { group: d.group, power: own.some((v) => v.property === 'Power'),
             inputs: input === undefined ? 0 : (records.get(input.index)?.second ?? -1) + 1 };
  });
  const lists = c.actionLists() ?? [];
  const sets = handlerSets(c);
  const writes = (index: number, depth: number, acc: Map<number, number>): void => {
    for (const one of lists[index] ?? []) {
      if (one.opcode >= STATE_WRITE_BASE && inputOf.has(one.opcode - STATE_WRITE_BASE)) acc.set(inputOf.get(one.opcode - STATE_WRITE_BASE)!, one.operand);
      else if (one.opcode === ACTION_LIST_INDEX_OPCODE && depth < 4) writes(one.operand, depth + 1, acc);
    }
  };
  const activities = [...new Map(activityBindings(c).map((b) => [b.activity, b.set])).entries()].map(([activity, set]) => {
    const entries = taggedList(c, sets?.addresses[set] ?? -1)?.entries ?? [];
    const enter = entries.find((one) => one.tag === HANDLER_TAG_ENTER && one.opcode === ACTION_LIST_INDEX_OPCODE);
    const acc = new Map<number, number>();
    if (enter !== undefined) writes(enter.operand, 0, acc);
    return { activity, inputs: Object.fromEntries(acc) };
  });
  // The letters a label may use: those of every font a composition spells the label in. Which fonts those are is read
  // off a trial composition with a one letter label every font draws, its spellings recorded by the speller's hook.
  const map = characterMap(c);
  const fonts = fontSets(c) ?? [];
  const charsOf = (font: number): Set<string> => new Set(map === undefined || fonts[font] === undefined ? []
    : [...map.codes].filter(([code]) => glyphOf(c, fonts[font]!, code) !== undefined).map(([, ch]) => ch));
  let letters = '';
  const everywhere = fonts.map((_, i) => charsOf(i)).reduce((a, b) => new Set([...a].filter((ch) => b.has(ch))));
  const probe = [...everywhere].find((ch) => /[A-Za-z]/.test(ch));
  let fontsUsed: number[] = [];
  if (probe !== undefined) {
    // Only the spellings of the label itself count: the checks also respell the screens already there, in other fonts.
    const probeLabel = `${probe}${probe}${probe}`;
    const used = new Set<number>();
    (globalThis as { __HARMONY_SPELLED?: (font: number, text: string) => void }).__HARMONY_SPELLED = (font, text) => {
      if (text === probeLabel || text.endsWith(` ${probeLabel}`)) used.add(font);
    };
    try {
      const screen = composeActivityScreen(c, nextActivityValue(c), probeLabel, [], {});
      const built = composeActivity(parse(screen.bytes), { label: probeLabel, targets: [], keys: [], screen: {
        startupMode: screen.startupMode, workingMode: screen.mode, activeList: screen.activeList,
        startVariable: screen.startVariable, flagVariable: screen.flagVariable, set: screen.set, activity: screen.activity } });
      composeActivityMenuRow(parse(built.bytes), built.label, built.set, {});
      fontsUsed = [...used].sort((a, b) => a - b);
      const allowed = [...used].map(charsOf).reduce((a, b) => new Set([...a].filter((ch) => b.has(ch))));
      letters = [...allowed].filter((ch) => /[A-Za-z0-9\u05d0-\u05ea .\-']/.test(ch)).sort().join('');
    } catch (error) {
      if (!(error instanceof ComposeError)) throw error;
    }
    delete (globalThis as { __HARMONY_SPELLED?: unknown }).__HARMONY_SPELLED;
  }
  process.stdout.write(`${JSON.stringify({ ok: true, devices: out, activities, letters, fontsUsed })}\n`);
  process.exit(0);
}
const asked = JSON.parse(readFileSync(requestPath!, 'utf8')) as Asked;
if (!/^[\x20-\x7e\u05d0-\u05ea]{1,20}$/.test(asked.label ?? '')) fail('the label is printable ASCII or Hebrew letters, 1 to 20 characters');
// A 650 draws a string's glyphs left to right, so Hebrew is stored in visual order: each run of Hebrew letters and the
// spaces between them is reversed, the inverse of bridge650's reading (text.ts.patch).
const drawn = asked.label.replace(/[\u05d0-\u05ea]+(?: +[\u05d0-\u05ea]+)*/g, (run) => [...run].reverse().join(''));

const before = parse(new Uint8Array(readFileSync(inPath!)));
if (before.architecture !== 14) fail(`arch ${before.architecture} is not the Harmony 600, 650 or 700`);

try {
  const listed: ActivityDevice[] = asked.devices.map((one) => (one.input === undefined
    ? { group: one.group, roles: one.roles }
    : { group: one.group, roles: one.roles, input: { variable: inputVariableOf(one.group), value: one.input } }));
  const { targets, roles } = activityFromRoles(before, listed);
  const keys = activityKeysFromRoles(before, roles);
  const pads = activityScreenRows(before, asked.commands ?? []);

  const wasBindings = activityBindings(before);
  const screen = composeActivityScreen(before, nextActivityValue(before), drawn, pads, {});
  const built = composeActivity(parse(screen.bytes), {
    label: drawn, targets: [...targets], keys,
    screen: {
      startupMode: screen.startupMode, workingMode: screen.mode, activeList: screen.activeList,
      startVariable: screen.startVariable, flagVariable: screen.flagVariable, set: screen.set, activity: screen.activity,
    },
  });
  const shown = composeActivityMenuRow(parse(built.bytes), built.label, built.set, {});
  const listedScreen = composeActivityDeviceList(parse(shown.bytes), built.activity);
  const after = parse(saveEdits(parse(listedScreen.bytes), [], localTimestamp(new Date())).bytes);

  // Read back with the same readers, as compose-activity.ts does.
  const nowBindings = activityBindings(after);
  const added = nowBindings.filter((one) => one.set === built.set);
  if (added.length === 0) fail('the new keypad map is bound to nothing');
  if (nowBindings.length !== wasBindings.length + shown.scans.length) {
    fail(`${nowBindings.length - wasBindings.length} bindings arrived for a row on ${shown.scans.length} scans`);
  }
  if (handlerSetRoles(after)[built.set] !== 'activity') fail('the new entry does not read as an activity');
  const composedLists = new Set(Array.from({ length: shown.rowLists }, (_, k) => shown.rowList + k));
  if (added.map((one) => one.scan).sort((a, b) => a - b).join() !== [...shown.scans].sort((a, b) => a - b).join()
      || !added.every((one) => composedLists.has(one.list))) {
    fail('the menu row the reader finds is not the one that was composed');
  }
  const maps = valueMaps(after) ?? [];
  const caseOf = (map: number): number | undefined => maps[map]?.entries.find(([key]) => key === built.activity)?.[1];
  for (const map of screen.maps ?? []) {
    if (caseOf(map) === undefined) fail(`base slot 14 record ${map} has no case for activity ${built.activity}`);
  }
  const entered = caseOf(screen.map);
  if (entered === undefined || caseQueued(after, entered)?.operand !== screen.mode) {
    fail('the working screen record does not name the composed working screen');
  }
  for (const map of listedScreen.maps ?? []) {
    const opened = caseOf(map);
    if (opened === undefined || caseQueued(after, opened)?.operand !== listedScreen.mode) {
      fail(`base slot 14 record ${map} does not open the activity's own device list`);
    }
  }
  const report = coverage(after);
  if (report.accounted !== report.total) fail(`${report.total - report.accounted} byte(s) of the result are claimed by no reader`);
  if (report.overlaps.length > 0) fail(`${report.overlaps.length} byte range(s) are claimed twice`);
  if (!trailerAgrees(after)) fail('the result does not state its own checksum');
  if (!roundTrip(after).equal) fail('the emitter does not reproduce the result');
  assertQueueFits(after);
  assertStateTableConsistent(after);

  writeFileSync(outPath!, after.blob);
  process.stdout.write(`${JSON.stringify({
    ok: true, label: asked.label, activity: built.activity, keys: keys.length, pads: pads.length,
    targets: targets.map((t) => ({ variable: t.variable, value: t.value })),
    volume: roles.volume ?? null, control: roles.control ?? null,
    bytesBefore: before.blob.length, bytesAfter: after.blob.length,
  })}\n`);
} catch (error) {
  if (process.env.HU_DEBUG) process.stderr.write(`${(error as Error).stack}\n`);
  if (error instanceof ComposeError) fail(error.message);
  throw error;
}

function inputVariableOf(group: number): number {
  const device = devices(before).find((d) => d.group === group);
  if (device === undefined) return fail(`device ${group} is not in this configuration`);
  const own = deviceVariables(before).filter((v) => device.variables.includes(v.index) && v.property === 'Input');
  if (own.length !== 1) fail(`device ${group} has ${own.length === 0 ? 'no input to choose' : 'more than one input variable'}`);
  return own[0]!.index;
}
