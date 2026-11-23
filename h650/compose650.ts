// HarmonyUSB: add a device from Logitech's catalogue to a Harmony 650 config, through harmony-explorations'
// `composeCatalogueDevices` (MIT), adapted from packages/codec/bin/compose-device.ts without the lab.
//   node compose650.mjs <in.bin> <request.json> <archive root> <out.bin>
// request.json: { "manufacturer": "<slug>", "model": "<file stem>", "label": "<name>", "inputs": true? }
// The archive root holds manifest.json and protocols/ (shipped with the app) and the device's own
// devices/<slug>/<file>.json and codesets/... (downloaded when chosen). The whole device is composed
// (`full`), every check compose-device prints is enforced, and one JSON line reports the result.
import { readFileSync, writeFileSync } from 'node:fs';
import { modelForSkin } from '../packages/usb/src/models.ts';
import '../packages/config/src/support/resources.node.ts';
import { assertQueueFits, assertStateTableConsistent, localTimestamp, parse, saveEdits } from '../packages/config/src/index.ts';
import { coverage, inventory, roundTrip, trailerAgrees } from '../packages/config/src/internal.ts';
import { type CatalogueDeviceRequest, ComposeError, composeCatalogueDevices } from '../packages/config/src/build.ts';
import { archiveAt } from '../packages/config/src/catalogue/catalogue.node.ts';
import { characterMap } from '../packages/config/src/screens/text.ts';
import { fontSets, glyphOf } from '../packages/config/src/screens/font.ts';

const [, , inPath, requestPath, archive, outPath, glyphsPath] = process.argv;
// HarmonyUSB: the visually read glyph table (classic_config.GLYPHS), so the composer's checks can respell the
// Hebrew labels already on the remote; the same table bridge650 and activity650 take.
if (glyphsPath !== undefined) {
  const table = JSON.parse(readFileSync(glyphsPath, 'utf8')) as Record<string, string>;
  (globalThis as { __HARMONY_EXTRA_CODES?: Map<number, string> }).__HARMONY_EXTRA_CODES =
    new Map(Object.entries(table).map(([code, ch]) => [Number(code), ch]));
}
const fail = (message: string): never => {
  process.stderr.write(`${message}\n`);
  process.exit(1);
};

const asked = JSON.parse(readFileSync(requestPath!, 'utf8')) as {
  manufacturer: string; model: string; label: string; inputs?: boolean;
  /** HarmonyUSB: past Logitech's eight, an experiment (their service's MaxDevicesPerAccount, not a known firmware limit). */
  maxDevices?: number;
};
const request: CatalogueDeviceRequest = {
  manufacturer: asked.manufacturer, model: asked.model, label: asked.label, full: true,
  ...(asked.inputs ? { inputs: true } : {}),
};

const before = parse(new Uint8Array(readFileSync(inPath!)));
const was = inventory(before).devices;
const skin = before.versionWord === undefined ? undefined : before.versionWord & 0xff;
const model = modelForSkin(skin);

// A device that sends nothing can show up twice in `inventory`: once as its empty infrared group, with
// no name, and once as its device list row, with the name and no group, when the reader cannot pair
// the two (the user's 650: group 3 and "Lenovo Laptop"). The limit is on devices, so each such pair
// counts once; nothing else is loosened.
const emptyGroups = was.filter((d) => d.group !== undefined && d.codes === 0 && d.name === undefined).length;
const listOnly = was.filter((d) => d.group === undefined && d.codes === 0 && d.source === 'list').length;
// A device taken off by remove650 keeps its infrared group, read as a device with codes and no device mode: the
// remote offers it nowhere, so it is not one of the devices the limit counts.
const removed = was.filter((d) => d.group !== undefined && d.codes > 0 && d.mode === undefined).length;
const counted = Math.min(emptyGroups, listOnly) + removed;

// A command whose name a font cannot spell gets a drawn label of the letters some font holds, and the composition
// is tried again; the code it sends is unchanged. Each refusal names one text, so this repeats at most once per command.
const spellable = new Set<string>();
{
  const map = characterMap(before);
  for (const set of fontSets(before) ?? []) {
    for (const [code, ch] of map?.codes ?? []) if (glyphOf(before, set, code) !== undefined) spellable.add(ch);
  }
}
const relabel: Record<string, string> = {};
const relabelled: string[] = [];
let composed: ReturnType<typeof composeCatalogueDevices> | undefined;
for (let attempt = 0; composed === undefined; attempt += 1) {
  try {
    composed = composeOnce({ ...request, ...(attempt > 0 ? { relabel } : {}) });
  } catch (error) {
    // A font that cannot spell the label: the fonts are read off the first device page, and after a device is taken
    // off that can be a page drawn in a font of Hebrew letters alone. Its fonts are skipped and the next page's used.
    const font = error instanceof ComposeError ? /^font (\d+) has no glyph for/.exec(error.message)?.[1] : undefined;
    const skip = ((globalThis as { __HARMONY_SKIP_FONTS?: Set<number> }).__HARMONY_SKIP_FONTS ??= new Set<number>());
    if (font !== undefined && !skip.has(Number(font)) && attempt <= 60) {
      skip.add(Number(font));
      continue;
    }
    const text = error instanceof ComposeError ? /spells '(.+)'$/.exec(error.message)?.[1] : undefined;
    if (text === undefined || attempt > 60) {
      if (process.env.HU_DEBUG) process.stderr.write(`${(error as Error).stack}\n`);
      if (error instanceof ComposeError) fail(error.message);
      throw error;
    }
    const original = Object.entries(relabel).find(([, shown]) => shown === text)?.[0] ?? text;
    if (relabel[original] !== undefined && relabel[original] !== text) fail((error as Error).message);
    const shown = [...original].map((ch) => (spellable.has(ch) ? ch : ' ')).join('').replace(/ +/g, ' ').trim();
    if (shown === '' || shown === relabel[original]) fail((error as Error).message);
    relabel[original] = shown;
    relabelled.push(`${original} -> ${shown}`);
  }
}

function composeOnce(asking: CatalogueDeviceRequest): ReturnType<typeof composeCatalogueDevices> {
  return composeCatalogueDevices(before, archiveAt(archive!), [asking],
    asked.maxDevices !== undefined ? { maxDevices: asked.maxDevices + counted }
      : model === undefined ? {} : { maxDevices: model.maxDevices + counted });
}


const after = parse(saveEdits(parse(composed!.bytes), [], localTimestamp(new Date())).bytes);
const now = inventory(after).devices;
if (now.length !== was.length + 1) fail('the device did not arrive');
const cover = coverage(after);
if (cover.accounted !== cover.total) fail(`${cover.total - cover.accounted} byte(s) of the result are claimed by no reader`);
if (cover.overlaps.length > 0) fail(`${cover.overlaps.length} byte range(s) are claimed twice`);
if (!trailerAgrees(after)) fail('the result does not state its own checksum');
if (!roundTrip(after).equal) fail('the emitter does not reproduce the result');
assertQueueFits(after);
assertStateTableConsistent(after);

writeFileSync(outPath!, after.blob);
const one = composed!.devices[0]!;
process.stdout.write(`${JSON.stringify({
  ok: true,
  label: request.label,
  catalogueCommands: one.catalogue.commands,
  onScreen: one.onScreen,
  leftOut: one.leftOut,
  relabelled,
  power: one.power === undefined ? null : { type: one.power.type, on: one.power.onCommands, off: one.power.offCommands },
  devicesBefore: was.length,
  devicesAfter: now.length,
  maxDevices: model?.maxDevices ?? null,
  bytesBefore: before.blob.length,
  bytesAfter: after.blob.length,
})}\n`);
