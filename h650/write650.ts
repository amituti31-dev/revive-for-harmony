// HarmonyUSB: write a configuration to a Harmony 650, built on harmony-explorations' own write path
// (packages/usb blockwrite + rails, MIT). Adapted from packages/corpus/bin/write-config.ts without the
// lab: the compare base and the unit's identity are files the app read off this remote beforehand.
//
//   node write650.mjs identify
//       -> one JSON line: firmware, architecture, skin, identity (the unit's 64 byte identity block)
//   node write650.mjs write --config new.bin --base region.bin --unit <identity> [--as-is] [--commit]
//       dry run unless --commit; --commit also needs HARMONY_ENABLE_WRITES=1 and HARMONY_FIRST_WRITE=1
//
// Differences from write-config.ts, each deliberate:
// * The restart is sent only on firmware 0.2, the build harmony-explorations read it in. On any other
//   build (the user's 650 reports 0.4) the person restarts it by taking the batteries out.
// * The cache drop is sent on 0.2 and 0.4, both read (reference/architectures/harmony-600-650-700/firmware.md).
// * The unit check compares the identity block read now with the one recorded when the base was read.
import { readFileSync, writeFileSync } from 'node:fs';

import {
  ERASE_BLOCK_SIZE, HarmonyRemote, RailError, RemoteError, WRITABLE_CEILING, architectureFromVersion,
  listHarmony, openHarmony, readVersion, unitIdentityFromText, unitIdentityText,
} from '../packages/usb/src/index.ts';
import {
  CONFIG_REGION_BASE, MAX_TRANSFER, NOMINAL_FLASH_SIZE, assertFirstWriteAllowed, assertUnitIsPermitted,
  blocksDiffering, failureLine, firstDifference, neighbourBlocks, reportCount, transfersFor, writeBlock,
} from '../packages/usb/src/write.ts';
import {
  QueueError, StateTableError, assertQueueFits, assertStateTableConsistent, parse, trailerChecksum,
} from '../packages/codec/src/index.ts';
import { StampError, stampForWrite } from '../packages/corpus/src/stamp.ts';

const RESTART_READ_ON = ['0.2'];
const DROP_READ_ON = ['0.2', '0.4'];

class Refusal extends Error {}
let pastTheErase = false;
let resetSent = false;

const arg = (name: string): string | undefined => {
  const at = process.argv.indexOf(`--${name}`);
  return at < 0 ? undefined : process.argv[at + 1];
};
const say = (line: string): void => { process.stdout.write(`${line}\n`); };

async function open(): Promise<HarmonyRemote> {
  const attached = await listHarmony();
  if (attached.length === 0) throw new Refusal('no remote is attached');
  if (attached.length > 1) throw new Refusal(`${attached.length} remotes are attached; refusing to guess`);
  const remote = new HarmonyRemote(await openHarmony({ productId: (attached[0] as { productId: number }).productId }));
  await remote.drainLeftovers();
  return remote;
}

async function identify(): Promise<void> {
  const remote = await open();
  try {
    const versionBytes = await remote.getVersion();
    const v = readVersion(versionBytes);
    const identity = unitIdentityText(await remote.readUnitIdentity());
    say(JSON.stringify({ firmware: v.firmware, architecture: architectureFromVersion(versionBytes), skin: v.skin, identity }));
  } finally {
    await remote.close();
  }
}

async function write(): Promise<void> {
  const configPath = arg('config') ?? '';
  const basePath = arg('base') ?? '';
  const unitText = arg('unit') ?? '';
  if (!configPath || !basePath || !unitText) throw new Refusal('--config, --base and --unit are required');
  const commit = process.argv.includes('--commit');
  const asIs = process.argv.includes('--as-is');

  const dump = new Uint8Array(readFileSync(basePath));
  let wanted: Uint8Array = new Uint8Array(readFileSync(configPath));
  if (asIs) {
    say('as-is: the file keeps its own stamp');
  } else {
    try {
      const result = stampForWrite(wanted, new Date());
      wanted = result.bytes;
      say(`stamped ${result.at}`);
    } catch (error) {
      if (error instanceof StampError) throw new Refusal(`the file is damaged: ${error.message}`);
      throw error;
    }
  }
  const container = parse(wanted);
  const computed = trailerChecksum(wanted);
  if (container.trailerChecksum !== computed) throw new Refusal('the file\'s checksum does not match its bytes');
  try {
    assertQueueFits(container);
    assertStateTableConsistent(container);
  } catch (error) {
    if (error instanceof QueueError || error instanceof StateTableError) throw new Refusal(error.message);
    throw error;
  }
  if (wanted.length > dump.length) throw new Refusal('the base region is shorter than the configuration');
  say(`config ${wanted.length} bytes, checksum 0x${computed.toString(16)} recomputes`);

  const remote = await open();
  try {
    const versionBytes = await remote.getVersion();
    const architecture = architectureFromVersion(versionBytes);
    const identity = readVersion(versionBytes);
    if (architecture !== 14) throw new Refusal(`architecture ${architecture} is not a Harmony 650`);
    say(`firmware ${identity.firmware}, architecture ${architecture}, skin ${identity.skin}`);
    if (commit && !DROP_READ_ON.includes(identity.firmware)) {
      throw new Refusal(`firmware ${identity.firmware}: the cache drop has not been read on this build`);
    }
    const identityBlock = await remote.readUnitIdentity();
    const permittedUnit = unitIdentityFromText(unitText);
    assertUnitIsPermitted({ identityBlock, permittedUnit });
    say('unit identity matches the remote the base was read from');

    const base = CONFIG_REGION_BASE[architecture]!;
    const blockSize = ERASE_BLOCK_SIZE[architecture]!;
    const ceiling = WRITABLE_CEILING[architecture]!;
    const readBlock = async (address: number): Promise<Uint8Array> => {
      const out = new Uint8Array(blockSize);
      for (let done = 0; done < blockSize; done += MAX_TRANSFER) {
        const length = Math.min(MAX_TRANSFER, blockSize - done);
        out.set(await remote.readFlash(address + done, length), done);
      }
      return out;
    };

    const target = Uint8Array.from(dump);
    target.set(wanted, 0);
    const blocks = blocksDiffering(dump, target, base, blockSize);
    if (blocks.length === 0) {
      say('RESULT nothing: the configuration is byte identical to what the remote holds');
      return;
    }
    const changed = [...dump].reduce((n, b, at) => (b === target[at] ? n : n + 1), 0);
    say(`${changed} byte(s) differ, in ${blocks.length} block(s): ${blocks.map((b) => `0x${b.toString(16)}`).join(', ')}`);
    for (const block of blocks) {
      if (block % blockSize !== 0 || block < base || block + blockSize > ceiling
        || block - base + blockSize > dump.length) {
        throw new Refusal(`block 0x${block.toString(16)} is outside what may be written or what the base covers`);
      }
    }
    const flashSize = NOMINAL_FLASH_SIZE[architecture];
    const plans = blocks.map((block) => {
      const offset = block - base;
      const transfers = transfersFor(block, blockSize);
      return {
        block, offset, transfers, packets: reportCount(transfers),
        intended: dump.subarray(offset, offset + blockSize),
        content: target.slice(offset, offset + blockSize),
        neighbours: flashSize === undefined ? [] : neighbourBlocks(block, blockSize, flashSize),
      };
    });

    // Every block about to be erased has to hold exactly what the base says, or what an erase would
    // destroy is unknown. An interrupted earlier write of this same file is recognised and allowed.
    for (const plan of plans) {
      const live = await readBlock(plan.block);
      const differs = firstDifference(live, plan.intended);
      if (differs !== undefined && !live.every((byte, k) => byte === plan.content[k] || byte === 0xff)) {
        throw new Refusal(`the remote differs from the base at 0x${(plan.block + differs).toString(16)}: `
          + 'the base is not this remote\'s current content. Read it again.');
      }
    }
    say(`every block matches the base; plan: ${plans.length} erase(s), ${plans.reduce((n, p) => n + p.packets, 0)} reports`);

    if (!commit) {
      say('RESULT dry-run: nothing was written');
      return;
    }

    assertFirstWriteAllowed();
    writeFileSync(`${configPath}.written`, wanted);
    const permission = {
      architecture, configLength: dump.length, originalDumpVerified: true, intendedVersion: {},
      versionBlock: versionBytes, identityBlock, permittedUnit,
    };
    say('cache drop');
    await remote.invalidateCachedRegions(permission);
    for (const plan of plans) {
      await writeBlock({
        remote, permission, block: plan.block, blockSize, content: plan.content, neighbours: plan.neighbours,
        readBlock, log: (line) => say(line), onPastTheErase: (value) => { pastTheErase = value; },
        coversBlock: (address) => address >= base && address - base + blockSize <= dump.length,
        sourceName: basePath,
      });
    }
    // The whole configuration read back and compared, which no per block check can replace.
    say('reading the configuration back');
    const back = new Uint8Array(wanted.length);
    for (let done = 0; done < wanted.length; done += MAX_TRANSFER) {
      const length = Math.min(MAX_TRANSFER, wanted.length - done);
      back.set(await remote.readFlash(base + done, length), done);
    }
    const wrong = firstDifference(back, wanted);
    if (wrong !== undefined) throw new Refusal(`the read back differs from the file at offset 0x${wrong.toString(16)}`);
    pastTheErase = false;
    say('the whole configuration reads back byte for byte identical to the file');
    if (RESTART_READ_ON.includes(identity.firmware)) {
      await remote.resetDevice(permission);
      resetSent = true;
      say('RESULT written: restart sent');
    } else {
      say('RESULT written: restart by hand (batteries out and in)');
    }
  } finally {
    try {
      await remote.close();
    } catch (error) {
      if (!resetSent) process.stderr.write(`(close: ${String(error)})\n`);
    }
  }
}

const command = process.argv[2];
(command === 'identify' ? identify() : command === 'write' ? write() : Promise.reject(new Refusal(`unknown command ${command}`)))
  .catch((error: unknown) => {
    const known = error instanceof Refusal || error instanceof RailError || error instanceof RemoteError;
    process.stderr.write(`${failureLine(known ? (error as Error).message : String(error), pastTheErase)}\n`);
    process.exit(1);
  });
