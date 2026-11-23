// HarmonyUSB bridge, read-only: a Harmony 650 config -> one JSON our Python app reads.
//   node bridge650.mjs <config.bin> <out.json> [glyphs.json]
// glyphs.json: {"<code>": "<char>"} for codes the shape alphabets cannot read (Hebrew), read visually.
//
// Every key binding carries where it lives (`list`, the tagged list's address, and `entry`, its index),
// which is what edit650.mjs takes to rebind it. `commands` lists, per infrared code, an action list that
// sends that code and nothing else: the only kind of target a same length rebind can point a key at.
import { readFileSync, writeFileSync } from 'node:fs';
import {
  parse, inventory, deviceModeMaps, keyLabels, modeRecords, handlerSets, taggedList, infraredCodesPerList,
} from '../packages/codec/src/index.ts';

const [, , configPath, outPath, glyphsPath] = process.argv;
if (glyphsPath) {
  const table = JSON.parse(readFileSync(glyphsPath, 'utf8')) as Record<string, string>;
  (globalThis as { __HARMONY_EXTRA_CODES?: Map<number, string> }).__HARMONY_EXTRA_CODES = new Map(
    Object.entries(table).map(([code, ch]) => [Number(code), ch]),
  );
}

const ACTION_LIST = 0x7f;
const c = parse(new Uint8Array(readFileSync(configPath)));
const inv = inventory(c);
const labels = keyLabels(c);
const codes = infraredCodesPerList(c);

/** Every key-sending entry of the tagged list at `address`, with its place in that list. */
function bindings(address: number, where: string, page?: number) {
  const list = taggedList(c, address);
  if (list === undefined) return [];
  return list.entries.flatMap((entry, k) => {
    if (entry.opcode !== ACTION_LIST) return [];
    const sent = codes.get(entry.operand);
    if (sent === undefined || entry.tag >> 6 === 0) return [];
    const scan = entry.tag & 0x3f;
    return [{
      list: address, entry: k, where, page, scan, event: entry.tag >> 6, codes: sent,
      label: where === 'page' && page !== undefined ? labels.get(`${page}:${scan}`)?.text : undefined,
    }];
  });
}

const records = modeRecords(c) ?? [];
const pageIndex: number[] = [];
let n = 0;
for (const record of records) { pageIndex.push(n); n += record.pages.length; }

const deviceMaps = deviceModeMaps(c).map((m) => {
  const record = records[m.mode]!;
  return {
    group: m.group, mode: m.mode, pages: m.pages,
    keypad: bindings(record.start, 'keypad'),
    screen: record.pages.flatMap((page, k) => bindings(page.list, 'page', pageIndex[m.mode]! + k)),
  };
});

const sets = handlerSets(c);
const activities = inv.activities.map((a) => ({
  ...a,
  keypad: sets?.addresses[a.set] === undefined ? [] : bindings(sets.addresses[a.set]!, 'set'),
}));

// One target list per code: the first action list that sends exactly that code once.
const commands = new Map<string, { group: number; code: number; list: number }>();
for (const [list, sent] of codes) {
  if (sent.length !== 1) continue;
  const key = `${sent[0]!.group}:${sent[0]!.code}`;
  if (!commands.has(key)) commands.set(key, { group: sent[0]!.group, code: sent[0]!.code, list });
}

const out = {
  architecture: inv.architecture, builtAt: inv.builtAt, idle: inv.idle,
  devices: inv.devices, activities, deviceMaps, commands: [...commands.values()],
};
writeFileSync(outPath, JSON.stringify(out, null, 1), 'utf8');
console.log(`OK: ${out.devices.length} devices, ${out.activities.length} activities, ${out.commands.length} commands -> ${outPath}`);
