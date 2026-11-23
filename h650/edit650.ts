// HarmonyUSB: same length edits to a Harmony 650 config, through harmony-explorations' `applyEdits`
// (which refuses a run outside every structure a reader claims and recomputes the trailer checksum).
//   node edit650.mjs <in.bin> <edits.json> <out.bin>
// edits.json: [{ "list": <tagged list address>, "entry": <index>, "target": <action list index> }]
// Rebinds a key: the entry's action list instruction keeps its tag and opcode and gets a new operand,
// the index of an action list that sends the chosen command.
import { readFileSync, writeFileSync } from 'node:fs';
import { parse, applyEdits, taggedList, infraredCodesPerList } from '../packages/codec/src/index.ts';

const [, , inPath, editsPath, outPath] = process.argv;
const c = parse(new Uint8Array(readFileSync(inPath)));
const lists = infraredCodesPerList(c);
const wanted = JSON.parse(readFileSync(editsPath, 'utf8')) as { list: number; entry: number; target: number }[];

const edits = wanted.map(({ list, entry, target }) => {
  const tagged = taggedList(c, list);
  if (tagged === undefined) throw new Error(`no tagged list at 0x${list.toString(16)}`);
  const one = tagged.entries[entry];
  if (one === undefined) throw new Error(`list 0x${list.toString(16)} has no entry ${entry}`);
  if (one.opcode !== 0x7f) throw new Error(`entry ${entry} of 0x${list.toString(16)} does not run an action list`);
  if (!lists.has(target)) throw new Error(`action list ${target} sends no infrared code`);
  const stride = tagged.wide ? 5 : 4;
  const at = tagged.start + (tagged.wide ? 2 : 1) + stride * entry + stride - 3;
  // The operand read back from the bytes must be the one the reader saw, or `at` is wrong.
  if ((c.blob[at]! | (c.blob[at + 1]! << 8)) !== one.operand) throw new Error(`entry ${entry}: operand offset mismatch`);
  return { start: at, bytes: new Uint8Array([target & 0xff, target >> 8]), owner: `key ${one.tag} of 0x${list.toString(16)}` };
});

const result = applyEdits(c, edits);
writeFileSync(outPath, result.bytes);
console.log(`OK: ${edits.length} edit(s), ${result.changed.length} changed run(s) -> ${outPath}`);
