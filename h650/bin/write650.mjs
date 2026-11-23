// mine/write650.ts
import { readFileSync, writeFileSync } from "node:fs";

// packages/usb/src/protocol.ts
var ProtocolError = class extends Error {
};
var GET_VERSION = 16;
var WRITE_FLASH = 48;
var WRITE_FLASH_DATA = 64;
var READ_FLASH = 80;
var START_IRCAP = 112;
var STOP_IRCAP = 128;
var WRITE_MISC = 160;
var READ_MISC = 176;
var ERASE_FLASH = 208;
var ESCAPE = 224;
var READ_ONLY_COMMANDS = /* @__PURE__ */ new Set([
  GET_VERSION,
  READ_FLASH,
  READ_MISC
]);
var SETTINGS_READ = 178;
var SETTING_MAX = 254;
function settingsReadRequest(setting) {
  if (!Number.isInteger(setting) || setting < 0 || setting > SETTING_MAX) {
    throw new ProtocolError(`setting ${setting} is outside 0 to 0x${SETTING_MAX.toString(16)}`);
  }
  return encodeRequest(GET_VERSION, [SETTINGS_READ, 0, setting]);
}
var SETTINGS_REPLY_FRAME = [240, 17, SETTINGS_READ];
var SETTINGS_READ_STATUS = 1;
function decodeSettingsReply(report) {
  const head = [...report.subarray(0, 7)];
  const shown = head.map((b) => b.toString(16).padStart(2, "0")).join(" ");
  const framed = SETTINGS_REPLY_FRAME.every((b, i) => report[i] === b) && report[4] === 1 && report[5] === 1;
  if (!framed) throw new ProtocolError(`not a settings read reply: ${shown}`);
  if (report[3] !== SETTINGS_READ_STATUS) {
    throw new ProtocolError(`the settings read answers ${report[3]} where every read answers 1: ${shown}`);
  }
  return report[6];
}
var SETTINGS_WRITE = 179;
var SETTINGS_WRITE_CODES = {
  0: "written, or already holding the value",
  4: "the store has no free record, even after the firmware copied it and then erased and formatted both blocks",
  5: "the setting is 0xFF or more",
  6: "neither block of the store is active",
  7: "the bytes read back differ from the bytes written"
};
function decodeSettingsWriteReply(report) {
  const shown = [...report.subarray(0, 7)].map((b) => b.toString(16).padStart(2, "0")).join(" ");
  const framed = report[0] === 240 && report[1] === 17 && report[2] === SETTINGS_WRITE && report[4] === 1 && report[5] === 1;
  if (!framed) throw new ProtocolError(`not a settings write reply: ${shown}`);
  const code = report[6];
  if (report[3] === SETTINGS_READ_STATUS && code === 0) return;
  throw new ProtocolError(
    `the settings write answered code ${code}, ${SETTINGS_WRITE_CODES[code] ?? "which is unread"}: ${shown}`
  );
}
function isReadOnlyReport(report) {
  const first = report[0] ?? 0;
  const command2 = first & 240;
  if (!READ_ONLY_COMMANDS.has(command2)) return false;
  if (command2 !== GET_VERSION) return true;
  const length = first & 15;
  return length === 0 || length === 3 && report[1] === SETTINGS_READ;
}
var COMMAND_NAMES = {
  [GET_VERSION]: "GET_VERSION",
  [WRITE_FLASH]: "WRITE_FLASH",
  [WRITE_FLASH_DATA]: "WRITE_FLASH_DATA",
  [READ_FLASH]: "READ_FLASH",
  [START_IRCAP]: "START_IRCAP",
  [STOP_IRCAP]: "STOP_IRCAP",
  [WRITE_MISC]: "WRITE_MISC",
  [READ_MISC]: "READ_MISC",
  [ERASE_FLASH]: "ERASE_FLASH",
  [ESCAPE]: "ESCAPE"
};
var COMMAND_STATES = {
  [GET_VERSION]: 1,
  [WRITE_FLASH]: 2,
  [READ_FLASH]: 4,
  [START_IRCAP]: 5,
  [ERASE_FLASH]: 8,
  [WRITE_MISC]: 9,
  [READ_MISC]: 10
};
var REPORT_SIZE = 64;
var MAX_PAYLOAD = REPORT_SIZE - 1;
function payloadLengthForNibble(nibble) {
  if (nibble < 0 || nibble > 15) throw new ProtocolError(`not a nibble: ${nibble}`);
  if (nibble === 8) return 15;
  if (nibble === 9) return 31;
  if (nibble === 10) return 63;
  return nibble;
}
function nibbleForPayloadLength(length) {
  for (let nibble = 0; nibble <= 10; nibble += 1) {
    if (payloadLengthForNibble(nibble) === length) return nibble;
  }
  throw new ProtocolError(
    `no length nibble encodes ${length} payload bytes (0 to 7, 15, 31 and 63 are encodable)`
  );
}
function encodeRequest(command2, payload = []) {
  if ((command2 & 15) !== 0) {
    throw new ProtocolError(
      `command 0x${command2.toString(16)} has bits in its low nibble, which is the length field`
    );
  }
  if (payload.length > MAX_PAYLOAD) {
    throw new ProtocolError(`payload of ${payload.length} bytes exceeds ${MAX_PAYLOAD}`);
  }
  for (const byte of payload) {
    if (!Number.isInteger(byte) || byte < 0 || byte > 255) {
      throw new ProtocolError(`payload byte ${byte} is not a byte`);
    }
  }
  const report = new Uint8Array(REPORT_SIZE);
  report[0] = command2 | nibbleForPayloadLength(payload.length);
  report.set(payload, 1);
  return report;
}
function address24(address) {
  if (!Number.isInteger(address) || address < 0 || address > 16777215) {
    throw new ProtocolError(`address 0x${address.toString(16)} does not fit in 24 bits`);
  }
  return [address >>> 16 & 255, address >>> 8 & 255, address & 255];
}
function count16(count2) {
  if (!Number.isInteger(count2) || count2 < 0 || count2 > 65535) {
    throw new ProtocolError(`count ${count2} does not fit in 16 bits`);
  }
  return [count2 >>> 8 & 255, count2 & 255];
}
function getVersionRequest() {
  return encodeRequest(GET_VERSION);
}
function readFlashRequest(address, count2) {
  return encodeRequest(READ_FLASH, [...address24(address), ...count16(count2)]);
}
function readMiscRequest(selector, parameter) {
  if (!Number.isInteger(selector) || selector < 0 || selector > 255) {
    throw new ProtocolError(`selector ${selector} is not a byte`);
  }
  return encodeRequest(READ_MISC, [selector, ...count16(parameter)]);
}
var MISC_RAM = 7;
var MISC_UPDATE_STATUS = 6;
var UPDATE_STATUS_NONE = 0;
var UPDATE_STATUS_NEW = 2;
function updateStatusReadRequest() {
  return encodeRequest(READ_MISC, [MISC_UPDATE_STATUS, 0]);
}
var MISC_INVALIDATE = 2;
var MISC_HARDWARE_FEATURE = 12;
var HARDWARE_FEATURE_FLAG = 0;
var HARDWARE_FEATURE_BATTERY = 1;
var HARDWARE_FEATURE_DETAILS = [
  HARDWARE_FEATURE_FLAG,
  HARDWARE_FEATURE_BATTERY
];
function hardwareFeatureRequest(detail) {
  if (!HARDWARE_FEATURE_DETAILS.includes(detail)) {
    throw new ProtocolError(`hardware feature detail ${detail} has no arm and would answer stale bytes`);
  }
  return readMiscRequest(MISC_HARDWARE_FEATURE, detail);
}
var ESCAPE_END_SESSION = 1;
var ESCAPE_RESET = 2;
var ESCAPE_RESET_ALT = 3;
var ESCAPE_SUB_COMMANDS = {
  12: [ESCAPE_END_SESSION, ESCAPE_RESET, ESCAPE_RESET_ALT],
  14: [ESCAPE_END_SESSION, ESCAPE_RESET, ESCAPE_RESET_ALT, 5]
};
function readRamRequest(dataAddress) {
  return readMiscRequest(MISC_RAM, dataAddress);
}
var DEFAULT_REGION_ARCHITECTURE = 12;
var ARCH8_FLASH_TOP = 32;
var FLASH_TOP_BYTE_BOUND = {
  8: ARCH8_FLASH_TOP,
  // 2 MiB, the PIC18's program memory space, and no validator
  12: 64,
  // 4 MiB, an Atmel AT49BV322A
  14: 32
  // 2 MiB, an EON F16
};
var ARCH_WITHOUT_A_RAM_READ = 9;
var ARCH9_FLASH_TOP_MIN = 128;
var ARCH9_FLASH_TOP_MAX = 135;
var ARCH9_WINDOWS = {
  0: { region: "internal-program-memory", bound: 32768 },
  32: { region: "eeprom", bound: 256 },
  48: { region: "arch9-tag-30", bound: 8 },
  64: { region: "data-memory", bound: 2048 }
};
var ADDRESSABLE_ARCHITECTURES = [
  ARCH_WITHOUT_A_RAM_READ,
  ...Object.keys(FLASH_TOP_BYTE_BOUND).map(Number)
];
function validateRegionByte(topByte, architecture = DEFAULT_REGION_ARCHITECTURE, offset) {
  if (architecture === 9) {
    const window = ARCH9_WINDOWS[topByte];
    if (window) {
      if (offset !== void 0 && offset >= window.bound) {
        throw new ProtocolError(
          `arch 9 window 0x${topByte.toString(16)} ends at 0x${window.bound.toString(16)}, and 0x${offset.toString(16)} is past it`
        );
      }
      return window.region;
    }
    if (topByte >= ARCH9_FLASH_TOP_MIN && topByte <= ARCH9_FLASH_TOP_MAX) return "config-flash";
    throw new ProtocolError(
      `arch 9 rejects 0x${topByte.toString(16)} as a top address byte; its flash is at 0x80 to 0x87 and its other windows are 0x00, 0x20, 0x30 and 0x40`
    );
  }
  if (architecture === 8) {
    if (topByte < ARCH8_FLASH_TOP) return "config-flash";
    throw new ProtocolError(
      `architecture 8 has one program memory space below 0x${(ARCH8_FLASH_TOP << 16).toString(16)} and no internal window, so 0x${topByte.toString(16)} is not an address on it`
    );
  }
  if (topByte === 254 || topByte === 255) return "internal-program-memory";
  const bound = FLASH_TOP_BYTE_BOUND[architecture];
  if (bound === void 0) {
    throw new ProtocolError(
      `no flash address bound recorded for architecture ${architecture}: refusing to guess one`
    );
  }
  if (topByte < bound) return "config-flash";
  throw new ProtocolError(
    `architecture ${architecture} rejects 0x${topByte.toString(16)} as a top address byte; its flash ends below 0x${(bound << 16).toString(16)}`
  );
}
function regionOf(address, architecture) {
  return validateRegionByte(address >>> 16 & 255, architecture, address & 65535);
}
var ACK = 240;
var FLASH_DATA = 96;
var FLASH_SEQUENCE_STEP = 17;
function nextFlashSequence(previous) {
  return previous + FLASH_SEQUENCE_STEP & 255;
}
var MISC_REPLY = 194;
var MISC_REPLY_CODE = MISC_REPLY & 240;
var VERSION_REPLY_CODE = 32;
var VERSION_FIELD_COUNT = 12;
var VERSION_NIBBLE_LONG = 8;
var VERSION_FIELD_COUNT_MIN = 7;
var VERSION_FIELD_ARCH_AND_TYPE = 4;
var SOFTWARE_TYPE_SAFE_MODE = 4;
function architectureFromVersion(fields) {
  const byte = fields[VERSION_FIELD_ARCH_AND_TYPE];
  return byte === void 0 ? void 0 : byte >> 4;
}
function softwareTypeFromVersion(fields) {
  const byte = fields[VERSION_FIELD_ARCH_AND_TYPE];
  return byte === void 0 ? void 0 : byte & 15;
}
var SOFTWARE_TYPE_NAMES = {
  0: "application",
  1: "test mode",
  2: "minimal",
  3: "bootloader",
  4: "safe mode"
};
function twoNibbles(byte) {
  return `${byte >> 4}.${byte & 15}`;
}
function hex(byte) {
  return byte.toString(16).toUpperCase().padStart(2, "0");
}
function readVersion(fields) {
  if (fields.length < VERSION_FIELD_COUNT_MIN) {
    throw new Error(
      `a version block of ${fields.length} bytes carries no architecture and no skin, so it is not an identity; ${VERSION_FIELD_COUNT_MIN} is the minimum`
    );
  }
  const at2 = (index) => fields[index];
  const softwareType = at2(VERSION_FIELD_ARCH_AND_TYPE) & 15;
  return {
    fields,
    firmware: twoNibbles(at2(0)),
    hardware: twoNibbles(at2(1)),
    flash: `${hex(at2(3))}:${hex(at2(2))}`,
    architecture: at2(VERSION_FIELD_ARCH_AND_TYPE) >> 4,
    softwareType,
    softwareTypeName: SOFTWARE_TYPE_NAMES[softwareType],
    skin: at2(5),
    platform: at2(6)
  };
}
function decodeReply(report) {
  const first = report[0];
  if (first === void 0) throw new ProtocolError("empty report");
  const code = first & 240;
  const payload = report.subarray(1, 1 + payloadLengthForNibble(first & 15));
  if (code === ACK) {
    const command2 = report[1];
    if (command2 === void 0) throw new ProtocolError("acknowledgement with no command byte");
    return { kind: "ack", command: command2, commandName: COMMAND_NAMES[command2] };
  }
  if (code === FLASH_DATA) {
    const sequence = payload[0];
    if (sequence === void 0) throw new ProtocolError("flash data chunk with no sequence byte");
    return { kind: "flash-data", sequence, data: payload.subarray(1) };
  }
  if (code === MISC_REPLY_CODE) {
    const selector = payload[0];
    const value2 = payload[1];
    if (selector === void 0 || value2 === void 0) {
      throw new ProtocolError("READ_MISC reply is short");
    }
    const low = report[3] ?? 0;
    return {
      kind: "misc",
      selector,
      value: value2,
      bytes: Uint8Array.of(value2, low),
      word: value2 << 8 | low
    };
  }
  if (code === VERSION_REPLY_CODE) {
    const stated2 = first & 15;
    const count2 = stated2 >= VERSION_NIBBLE_LONG ? VERSION_FIELD_COUNT : stated2;
    if (report.length < 1 + count2) throw new ProtocolError("version reply is short");
    return { kind: "version", fields: report.subarray(1, 1 + count2) };
  }
  return { kind: "data", code, payload };
}

// packages/usb/src/compatible.ts
var CompatibilityError = class extends Error {
};
function threeComponents(text2) {
  const parts = text2.split(".").map((p) => p.trim());
  while (parts.length < 3) parts.push("0");
  return parts.slice(0, 3).map((p) => String(Number.parseInt(p, 10) || 0)).join(".");
}
function value(text2) {
  return Number.parseInt(text2.trim(), text2.trim().toLowerCase().startsWith("0x") ? 16 : 10);
}
function flashHalf(text2) {
  const trimmed = text2.trim().replace(/^0[xX]/, "");
  return /^[0-9a-fA-F]+$/.test(trimmed) ? Number.parseInt(trimmed, 16) : Number.NaN;
}
var COMPARATORS = {
  PROTOCOL: (r) => ({
    reported: String(r.architecture),
    same: (s) => value(s) === r.architecture
  }),
  SKIN: (r) => ({ reported: String(r.skin), same: (s) => value(s) === r.skin }),
  FLASH: (r) => ({
    reported: `0x${r.flash.replace(":", ":0x")}`,
    same: (s) => {
      const stated2 = s.split(":");
      const reported = r.flash.split(":");
      if (stated2.length !== 2 || reported.length !== 2) return false;
      return stated2.every((half3, i) => {
        const a = flashHalf(half3);
        const b = flashHalf(reported[i]);
        return Number.isNaN(a) || Number.isNaN(b) ? false : a === b;
      });
    }
  }),
  BOARD: (r) => ({
    reported: threeComponents(r.hardware),
    same: (s) => threeComponents(s) === threeComponents(r.hardware)
  }),
  SOFTWARETYPE: (r) => ({
    reported: String(r.softwareType),
    same: (s) => value(s) === r.softwareType
  }),
  ARCHITECTURE: (r) => ({
    reported: String(r.architecture),
    same: (s) => value(s) === r.architecture
  })
};
var COMPARABLE_FIELDS = Object.keys(COMPARATORS);
function compareIntendedVersion(stated2, reading) {
  for (const field of Object.keys(stated2)) {
    if (COMPARATORS[field] === void 0) {
      throw new CompatibilityError(
        `${field} is not a field this comparison knows, so a match would mean nothing: the six it compares are ${COMPARABLE_FIELDS.join(", ")}`
      );
    }
  }
  const fields = [];
  const mismatched = [];
  let compared = 0;
  for (const field of COMPARABLE_FIELDS) {
    const how = COMPARATORS[field](reading);
    const raw = stated2[field];
    if (raw === void 0 || raw.trim() === "") {
      fields.push({ field, stated: raw, reported: how.reported, verdict: "not-stated" });
      continue;
    }
    compared += 1;
    const same = how.same(raw);
    if (!same) mismatched.push(field);
    fields.push({
      field,
      stated: raw,
      reported: how.reported,
      verdict: same ? "match" : "mismatch"
    });
  }
  return { fields, compared, mismatched, compatible: mismatched.length === 0 };
}

// packages/usb/src/identity.ts
var IDENTITY_PAGE = 255;
var IDENTITY_OFFSET = 62464;
var IDENTITY_ADDRESS = {
  // Harmony 880 and 885, in the bootloader's 64 KiB of the one flash part: concordance's ArchList,
  // and both published bootloader images carry the block's shape there, sixteen 0xEE bytes and then
  // two fields that differ between the two units they were read off
  8: 272,
  9: 2097168,
  // Harmony 525, the on chip EEPROM at offset 0x10
  12: IDENTITY_PAGE << 16 | IDENTITY_OFFSET,
  // Harmony One, internal program memory
  14: IDENTITY_PAGE << 16 | IDENTITY_OFFSET
  // Harmony 600 and 700, the same place
};
function identityAddress(architecture) {
  if (architecture === void 0) {
    throw new UnitIdentityError(
      "the architecture is unknown, and the identity block is in a different kind of memory on each one; call getVersion() first, or pass architecture to the constructor"
    );
  }
  const address = IDENTITY_ADDRESS[architecture];
  if (address === void 0) {
    throw new UnitIdentityError(
      `no identity block address is known for architecture ${architecture}, so nothing here can say which unit is on the cable. Adding one means reading it out of the remote or out of concordance's ArchList, never guessing a page`
    );
  }
  return address;
}
var IDENTITY_BYTES = 64;
var IDENTITY_FIELDS = {
  /** All `0xEE` on every unit read here. Present, and useless for telling units apart. */
  serial: 0,
  guidA: 16,
  guidB: 32,
  /** Sixteen zero bytes on every unit read here. */
  trailer: 48
};
var UnitIdentityError = class extends Error {
};
var DISCRIMINATOR_BYTES = IDENTITY_FIELDS.trailer - IDENTITY_FIELDS.guidA;
function unitDiscriminator(blockOrDiscriminator) {
  const bytes = blockOrDiscriminator;
  if (bytes.length === DISCRIMINATOR_BYTES) return bytes;
  if (bytes.length === IDENTITY_BYTES) {
    return bytes.subarray(IDENTITY_FIELDS.guidA, IDENTITY_FIELDS.trailer);
  }
  throw new UnitIdentityError(
    `a unit identity is ${IDENTITY_BYTES} bytes as read or ${DISCRIMINATOR_BYTES} as stored, and this is ${bytes.length}`
  );
}
function uniform(bytes) {
  const first = bytes[0];
  return bytes.every((b) => b === first);
}
function identifiesAUnit(blockOrDiscriminator) {
  const discriminator = unitDiscriminator(blockOrDiscriminator);
  if (uniform(discriminator)) return false;
  const a = discriminator.subarray(0, 16);
  const b = discriminator.subarray(16);
  return !uniform(a) && !uniform(b);
}
function unitIdentityText(block) {
  return [...unitDiscriminator(block)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function unitIdentityFromText(text2) {
  const cleaned = text2.trim().toLowerCase();
  const expected = DISCRIMINATOR_BYTES * 2;
  if (!new RegExp(`^[0-9a-f]{${expected}}$`).test(cleaned)) {
    throw new UnitIdentityError(
      `a stored unit identity is ${expected} hex characters and this is ${cleaned.length}${/^[0-9a-f]*$/.test(cleaned) ? "" : " and not all hex"}`
    );
  }
  const out = new Uint8Array(expected / 2);
  for (let i = 0; i < out.length; i += 1) {
    out[i] = Number.parseInt(cleaned.slice(2 * i, 2 * i + 2), 16);
  }
  return out;
}
function sameUnit(a, b) {
  for (const [name, block] of [["read", a], ["expected", b]]) {
    if (!identifiesAUnit(block)) {
      throw new UnitIdentityError(
        `the ${name} identity block carries no per unit value: its GUID fields are uniform filler, so it cannot say which remote this is. The field named the serial is 0xEE on every unit here and is not an identifier.`
      );
    }
  }
  const left = unitDiscriminator(a);
  const right = unitDiscriminator(b);
  return left.length === right.length && left.every((byte, i) => byte === right[i]);
}

// packages/usb/src/firmware.ts
var SEED_EVEN = 33;
var SEED_ODD = 67;
var CHECKSUM_START = 4;
var HEADER_BYTES = 10;
function firmwareImageChecksum(image) {
  let even = SEED_EVEN;
  let odd = SEED_ODD;
  for (let i = CHECKSUM_START; i + 1 < image.length; i += 2) {
    even ^= image[i];
    odd ^= image[i + 1];
  }
  return even | odd << 8;
}
function checkFirmwareImage(buffer) {
  if (buffer.length < HEADER_BYTES) {
    throw new RangeError(`${buffer.length} bytes cannot hold a firmware header`);
  }
  const at2 = (i) => buffer[i];
  const storedChecksum = at2(0) | at2(1) << 8;
  const stated2 = (at2(4) | at2(5) << 8 | at2(6) << 16) + 8;
  const versionByte = at2(7);
  const version = `${versionByte >> 4}.${versionByte & 15}`;
  const hasMagic = at2(8) === 72 && at2(9) === 71;
  const fits = stated2 <= buffer.length;
  const computedChecksum = firmwareImageChecksum(buffer.subarray(0, fits ? stated2 : buffer.length));
  return {
    hasMagic,
    version,
    size: stated2,
    storedChecksum,
    computedChecksum,
    verifies: hasMagic && fits && computedChecksum === storedChecksum
  };
}

// packages/usb/src/settings.ts
var STORE_OFFSET_IN_PAGE = 60416;
var STORE_BLOCK_BYTES = 1024;
var ERASED = 255;
var POWER_ON_SLOTS = 0;
var INTER_DEVICE_SLOTS = 24;
var SLOTS_PER_TABLE = 5;
var DELAY_SETTINGS = [
  ...Array.from({ length: SLOTS_PER_TABLE * 4 }, (_, i) => POWER_ON_SLOTS + i),
  ...Array.from({ length: SLOTS_PER_TABLE * 4 }, (_, i) => INTER_DEVICE_SLOTS + i)
];
function latestSettings(page) {
  const base = page.length === 2 * STORE_BLOCK_BYTES ? 0 : STORE_OFFSET_IN_PAGE;
  const blocks = [0, 1].map((n2) => page.subarray(base + n2 * STORE_BLOCK_BYTES, base + (n2 + 1) * STORE_BLOCK_BYTES));
  if (blocks.some((block2) => block2.length !== STORE_BLOCK_BYTES)) {
    throw new Error(`a dump of ${page.length} bytes does not hold the store`);
  }
  const live = blocks.filter((block2) => block2.subarray(0, 4).some((b) => b !== ERASED));
  if (live.length !== 1) throw new Error(`${live.length} of the store's two blocks carry a header`);
  const block = live[0];
  const latest = /* @__PURE__ */ new Map();
  for (let at2 = 4; at2 < block.length; at2 += 2) {
    const setting = block[at2];
    const value2 = block[at2 + 1];
    if (setting === ERASED && value2 === ERASED) continue;
    latest.set(setting, value2);
  }
  return latest;
}
var ACTIVE_BLOCK_HEADER = [252, 255, 0, 0];
function predictStoreAfter(store, writes) {
  if (store.length !== 2 * STORE_BLOCK_BYTES) {
    throw new Error(`the store is two blocks of ${STORE_BLOCK_BYTES} bytes, and this is ${store.length}`);
  }
  const header = [...store.subarray(0, 4)];
  if (header.some((b, i) => b !== ACTIVE_BLOCK_HEADER[i])) {
    throw new Error(`block 0's header is ${header.map((b) => b.toString(16)).join(" ")}, not the active header`);
  }
  if (store.subarray(STORE_BLOCK_BYTES).some((b) => b !== ERASED)) {
    throw new Error("block 1 is not erased, so the store is not in the shape every unit here is in");
  }
  let free = 4;
  while (free < STORE_BLOCK_BYTES && store[free] !== ERASED) free += 2;
  if (store.subarray(free, STORE_BLOCK_BYTES).some((b) => b !== ERASED)) {
    throw new Error(`the store holds bytes after its first free record at 0x${free.toString(16)}`);
  }
  const freeBefore = (STORE_BLOCK_BYTES - free) / 2;
  const after = Uint8Array.from(store);
  const latest = latestSettings(store);
  let appended = 0;
  for (const { setting, value: value2 } of writes) {
    if ((latest.get(setting) ?? ERASED) === value2) continue;
    if (free + 2 >= STORE_BLOCK_BYTES) {
      throw new Error("the write would fill the block, and the firmware then copies the store and erases");
    }
    after[free] = setting;
    after[free + 1] = value2;
    latest.set(setting, value2);
    free += 2;
    appended += 1;
  }
  return { after, appended, freeBefore };
}

// packages/usb/src/trailer.ts
var TRAILER_CHECKSUM_SEED = 17185;
var TRAILER_CHECKSUM_OFFSET = 6;
function trailerChecksum(blob) {
  let accumulator = TRAILER_CHECKSUM_SEED;
  const end = blob.length - TRAILER_CHECKSUM_OFFSET;
  for (let offset = 0; offset + 1 < end; offset += 2) {
    accumulator ^= blob[offset] | blob[offset + 1] << 8;
  }
  return accumulator;
}

// packages/usb/src/rails.ts
var RailError = class extends Error {
};
var CONFIG_REGION_BASE = {
  9: 8519680,
  // Harmony 525
  12: 262144,
  // Harmony One
  14: 196608
  // Harmony 600 and 700
  // **The arch 9 row landed on 5 September 2026, section 267.** This carried no entry and said the
  // erase block size "is the other half and is unmeasured. Both land together or neither does."<!--superseded-->
  // The block size is read now, out of the 525's own application image: its external flash driver
  // sends the SPI opcode `0xD8`, a 64 KiB block erase, and nothing masks the address, so the
  // granularity is the part's. All three tables gained a row in the same commit, which is what that
  // sentence asked for.
  //
  // **A Harmony 525 keeps its configuration at `0x820000`** with the application firmware at
  // `0x810000` and the safe mode image at `0x800000` directly below it, `reference/architectures/harmony-5xx/memory.md`.
  // Those neighbours are the reason the arch 9 rail matters more than arch 12's rather than the
  // same: section 267 read the erase and write handlers and **the firmware bounds them to the flash
  // part and nowhere finer**, so every one of the eight blocks is reachable, including both firmware
  // images. Arch 12 (Harmony One) has section 192's classifier ceiling and section 175's bit doing
  // some of this work in the remote; arch 9 (Harmony 525) has nothing there, and this table is the
  // only thing in the way.
  //
  // **Three constants were still not a write target**, and that held for exactly one day. This said
  // `ARCHITECTURES_WITH_A_WRITE_TARGET` "is `[12]` and this commit does not change
  // it"<!--superseded-->, on the ground that what these rows buy is a refusal naming the missing
  // demonstration rather than a missing number. Section 269 performed the demonstration on 6
  // September 2026 and the list was `[9, 12]`, and `[9, 12, 14]` since section 281. The distinction the wording was drawing is still the
  // right one and is easier to see now that both halves have happened: the rows say where a write
  // would be bounded, the list says whether anything may write, and the rows did not move when the
  // permission did.
  //
  // **The erase granularity is measured on the part since that run**, which is what the rows above
  // could only predict: the blocks either side of `0x820000` were read before the erase and again
  // after it and are byte identical, so a 64 KiB request is a 64 KiB erase on this chip.
};
var ARCHITECTURES_WITH_A_WRITE_TARGET = [9, 12, 14];
var ARCHITECTURES_WITH_A_RESET_TARGET = [12, 14];
var ARCHITECTURES_WITH_AN_INVALIDATE_TARGET = [9, 12, 14];
var ARCHITECTURES_WITH_A_RAM_WRITE_TARGET = [12];
var WRITABLE_CEILING = {
  // **The log area is the ceiling on arch 9 (Harmony 525)**, not the top of the part. The
  // configuration starts at `0x820000` and `reference/architectures/harmony-5xx/memory.md` puts the log area at
  // `0x870000`, so this stops one block below it. The part itself ends at `0x880000` and the
  // contributor's own "384 KiB" figure counts that whole span; taking the larger number would put
  // the log inside the writable range for no gain, since no configuration here comes near it.
  9: 8847360,
  12: 3997696,
  // **The top of the part on arch 14 (Harmony 600, 650 and 700)**, added on 27 September 2026 for
  // the Harmony 650, section 281. The external flash is 2 MiB and the firmware's own address
  // classifier refuses a top byte of `0x20` or more, section 192, asserted on four arch 14 images:
  // the Harmony 600's, the Harmony 700's and both of the Harmony 650's. Nothing is known to live above the
  // configuration on this architecture, where the log area's writer does not exist, so the ceiling
  // is the part's end rather than something below it. Below the region sit the safe mode
  // configuration at `0x020000` and, on the Harmony 600, the stored application at `0x000000`, which
  // `CONFIG_REGION_BASE` keeps out of reach.
  14: 2097152
};
var ERASE_BLOCK_SIZE = {
  // **Arch 9 (Harmony 525) has two independent sources**, section 267. The firmware is the first:
  // the external flash driver at `0x07576` sends `0xD8`, which is a 64 KiB block
  // erase. **Nothing rounds the address down to a boundary**: the classifier has already taken the
  // window tag off it and `0x03500` copies the three bytes that remain straight into the address
  // the part is handed, so the block is whatever the part does with that opcode and an unaligned
  // erase is the part's business rather than the firmware's. The closure is that the command's
  // accepted window tags, `0x80` to `0x87`, are exactly eight of these blocks and the part is
  // 512 KiB.
  //
  // concordance is the second and it never reads that opcode: it looks the sector table up from the
  // JEDEC identity the remote reports, and `0xFF:0x12` gives a 25F040 of 512 KiB whose boundaries
  // run `0x010000` to `0x080000` a block apart. Eight uniform 64 KiB sectors, stated rather than
  // derived. So this row is better supported than the client's word and still weaker than arch 12's
  // below, which was measured by erasing a block on a remote and reading its neighbours.
  //
  // **An erase block belongs to a part and not to an architecture**, which concordance's shape makes
  // plain and this table's shape hides. Each architecture here happens to have one part; section 221
  // is the case where that stopped being true, three parts against arch 12 (Harmony One).
  9: 65536,
  12: 65536,
  // **Arch 14 (Harmony 600, 650 and 700) reads off its own firmware, four images**, section 281.
  // The eraser sends `0xD8`, the 64 KiB block erase of the EON F16 part these remotes report as
  // `15:1C`. The routine starts at `0x1745C` in both the Harmony 600's and the Harmony 650's 0.2,
  // which are two builds of one program and carry it at the same address, and loads the opcode at
  // `0x17462`; in the Harmony 650's 0.4 package the load is at `0x18B9E` and in the Harmony 700's 2.8
  // at `0x18DC6`, whose routine starts at `0x18DC0`. The part also has a 4 KiB sector erase, `0x20`,
  // which none of the four sends. **Measured on the part since the first write on the Harmony 650**,
  // section 281: the blocks either side of `0x030000` were identical before and after the erase.
  14: 65536
};
var WRITES_ENABLED = process.env["HARMONY_ENABLE_WRITES"] === "1";
function assertPermissionIsUsable(p) {
  if (!WRITES_ENABLED) {
    throw new RailError(
      "writing is disabled: this build is read only (set HARMONY_ENABLE_WRITES=1 knowing why)"
    );
  }
  if (!ARCHITECTURES_WITH_A_WRITE_TARGET.includes(p.architecture)) {
    throw new RailError(
      `architecture ${p.architecture} has no write target on the bench, so writing to it is refused`
    );
  }
  assertUnitIsPermitted(p);
  if (!p.originalDumpVerified) {
    throw new RailError("no verified original dump of this unit: refusing to write");
  }
  assertConfigIsForThisRemote(p);
}
function assertConfigIsForThisRemote(p) {
  let reading;
  try {
    reading = readVersion(p.versionBlock);
  } catch (error) {
    throw new RailError(
      `the remote's version block is not an identity, so nothing can be compared against it: ${error instanceof Error ? error.message : String(error)}`
    );
  }
  if (reading.architecture !== p.architecture) {
    throw new RailError(
      `the version block says architecture ${reading.architecture} and the permission says ${p.architecture}: refusing to write on two readings of the same remote that disagree`
    );
  }
  let comparison;
  try {
    comparison = compareIntendedVersion(p.intendedVersion, reading);
  } catch (error) {
    throw new RailError(
      `the config states a version field this library cannot compare, so a match would mean nothing: ${error instanceof Error ? error.message : String(error)}`
    );
  }
  if (!comparison.compatible) {
    const detail = comparison.fields.filter((f) => f.verdict === "mismatch").map((f) => `${f.field}: config says ${f.stated}, remote says ${f.reported}`).join("; ");
    throw new RailError(
      `the config's INTENDEDVERSION does not match the connected remote (${detail})`
    );
  }
  return comparison;
}
function assertUnitIsPermitted(p) {
  let same;
  try {
    same = sameUnit(p.identityBlock, p.permittedUnit);
  } catch (error) {
    throw new RailError(
      `the connected unit cannot be identified, so it is not a permitted write target: ${error instanceof Error ? error.message : String(error)}`
    );
  }
  if (!same) {
    throw new RailError(
      "the remote on the cable is not the unit this write is permitted for: its identity block differs from the recorded one. Two Harmony Ones enumerate identically, which is why this is checked against the unit and not against the model"
    );
  }
}
function writableRange(p) {
  return writableRangeFrom(
    p.architecture,
    CONFIG_REGION_BASE[p.architecture],
    WRITABLE_CEILING[p.architecture],
    p.configLength
  );
}
function writableRangeFrom(architecture, start, ceiling, configLength) {
  const p = { architecture, configLength };
  if (start === void 0) {
    throw new RailError(`no config region recorded for architecture ${p.architecture}`);
  }
  if (!Number.isInteger(p.configLength) || p.configLength <= 0) {
    throw new RailError(`implausible config length ${p.configLength}`);
  }
  const end = start + p.configLength;
  if (ceiling === void 0) {
    throw new RailError(
      `no writable ceiling recorded for architecture ${p.architecture}: refusing to write`
    );
  }
  if (end > ceiling) {
    throw new RailError(
      `a config of ${p.configLength} bytes at 0x${start.toString(16)} ends at 0x${end.toString(16)}, past the writable ceiling 0x${ceiling.toString(16)}`
    );
  }
  return { start, end };
}
function assertFlashWriteAllowed(p, address, count2) {
  assertPermissionIsUsable(p);
  const { start, end } = writableRange(p);
  if (count2 <= 0) throw new RailError(`a write of ${count2} bytes is not a write`);
  if (address < start || address + count2 > end) {
    throw new RailError(
      `write of ${count2} bytes at 0x${address.toString(16)} leaves the config region 0x${start.toString(16)}..0x${end.toString(16)}`
    );
  }
}
function eraseBoundsFor(architecture) {
  const block = ERASE_BLOCK_SIZE[architecture];
  const ceiling = WRITABLE_CEILING[architecture];
  if (block === void 0 || ceiling === void 0) {
    throw new RailError(
      `no erase block size recorded for architecture ${architecture}: refusing to erase`
    );
  }
  return { block, ceiling };
}
function assertEraseAllowed(p, address) {
  assertPermissionIsUsable(p);
  const { start } = writableRange(p);
  const { block, ceiling } = eraseBoundsFor(p.architecture);
  if (address % block !== 0) {
    throw new RailError(
      `erase at 0x${address.toString(16)} is not on a 0x${block.toString(16)} block boundary`
    );
  }
  if (address < start || address + block > ceiling) {
    throw new RailError(
      `erasing 0x${block.toString(16)} bytes at 0x${address.toString(16)} leaves the writable region 0x${start.toString(16)}..0x${ceiling.toString(16)}`
    );
  }
}
function assertRamWriteAllowed(p, dataAddress) {
  if (!WRITES_ENABLED) {
    throw new RailError("writing is disabled: this build is read only");
  }
  assertUnitIsPermitted(p);
  if (p.architecture === void 0 || !ARCHITECTURES_WITH_A_RAM_WRITE_TARGET.includes(p.architecture)) {
    throw new RailError(
      `architecture ${p.architecture ?? "unknown"} has no RAM write target; only ${ARCHITECTURES_WITH_A_RAM_WRITE_TARGET.join(", ")} has one, and being allowed to write flash there is a different question with different evidence behind it`
    );
  }
  if (!Number.isInteger(dataAddress) || dataAddress < 0 || dataAddress >= SFR_PAGE_START) {
    throw new RailError(
      `data address 0x${Number(dataAddress).toString(16)} is not below the SFR page at 0x${SFR_PAGE_START.toString(16)}: bank 15 holds EECON1, EECON2, TABLAT and TBLPTR, which are the self programming path, so a write there is not volatile`
    );
  }
}
var SFR_PAGE_START = 3904;
function assertSessionEndAllowed(p, subCommand) {
  if (!WRITES_ENABLED) {
    throw new RailError(
      "writing is disabled: this build is read only (set HARMONY_ENABLE_WRITES=1 knowing why)"
    );
  }
  if (subCommand !== ESCAPE_END_SESSION) {
    throw new RailError(
      `escape sub-command 0x${subCommand.toString(16)} is not the session end: 0x02 and 0x03 reboot the remote, and 0x02 goes through assertResetAllowed rather than this rail`
    );
  }
  const known = ESCAPE_SUB_COMMANDS[p.architecture];
  if (known === void 0) {
    throw new RailError(
      `architecture ${p.architecture} has no escape read from its firmware, so sending one is refused`
    );
  }
  if (!known.includes(subCommand)) {
    throw new RailError(
      `architecture ${p.architecture} does not dispatch escape sub-command 0x${subCommand.toString(16)}`
    );
  }
  assertUnitIsPermitted(p);
}
function assertInvalidateAllowed(p) {
  assertPermissionIsUsable(p);
  if (!ARCHITECTURES_WITH_AN_INVALIDATE_TARGET.includes(p.architecture)) {
    throw new RailError(
      `architecture ${p.architecture} may be written a block and not sent the invalidate: its \`WRITE_MISC\` selector 2 executor is unread, and a flash demonstration buys no other path. Section 281.`
    );
  }
}
function assertResetAllowed(p) {
  assertPermissionIsUsable(p);
  const dispatched = ESCAPE_SUB_COMMANDS[p.architecture];
  if (dispatched === void 0 || !dispatched.includes(ESCAPE_RESET)) {
    throw new RailError(
      `architecture ${p.architecture} has no reset escape read from its firmware, so restarting it is refused: the reboot would be a command nobody here has traced. Section 97 is what was read for arch 12, and the equivalent for this architecture is unread.`
    );
  }
  if (!ARCHITECTURES_WITH_A_RESET_TARGET.includes(p.architecture)) {
    throw new RailError(
      `architecture ${p.architecture} may be written a block and not restarted over USB: its escape is traced but nothing here has sent it the reboot, and a flash demonstration buys no other path. Section 281.`
    );
  }
}
var ARCHITECTURES_WITH_A_REINSTALL_TARGET = [14];
var REINSTALL_MAX_IMAGE = 89088;
var FIRMWARE_REINSTALL = process.env["HARMONY_FIRMWARE_REINSTALL"] === "1";
function assertReinstallAllowed(p, remote) {
  if (!WRITES_ENABLED) {
    throw new RailError(
      "writing is disabled: this build is read only (set HARMONY_ENABLE_WRITES=1 knowing why)"
    );
  }
  if (!FIRMWARE_REINSTALL) {
    throw new RailError(
      "a firmware reinstall needs HARMONY_FIRMWARE_REINSTALL=1 as well as HARMONY_ENABLE_WRITES=1: the remote erases its application before it copies the staged image over it"
    );
  }
  assertUnitIsPermitted(p);
  if (!ARCHITECTURES_WITH_A_REINSTALL_TARGET.includes(p.architecture)) {
    throw new RailError(
      `architecture ${p.architecture} has no reinstall target: the install routine was read on architecture ${ARCHITECTURES_WITH_A_REINSTALL_TARGET.join(", ")} only`
    );
  }
  const dispatched = ESCAPE_SUB_COMMANDS[p.architecture];
  if (dispatched === void 0 || !dispatched.includes(ESCAPE_RESET)) {
    throw new RailError(`architecture ${p.architecture} has no reset escape read from its firmware`);
  }
  assertStatusByteReadOn(p.architecture, remote);
  const staged = checkFirmwareImage(remote.staged);
  if (!staged.verifies) {
    throw new RailError(
      "the image staged in external flash does not verify, so the remote would erase its application and copy in an image its own start up check then refuses"
    );
  }
  if (staged.size > REINSTALL_MAX_IMAGE) {
    throw new RailError(
      `the staged image is ${staged.size} bytes and the safe mode image copies at most ${REINSTALL_MAX_IMAGE}, so it would install a truncated application`
    );
  }
}
var STATUS_BYTE_READ_ON_APPLICATION = {
  14: ["2.5", "2.8"]
};
function assertStatusByteReadOn(architecture, remote) {
  if (remote.softwareType === SOFTWARE_TYPE_SAFE_MODE) return;
  const builds = STATUS_BYTE_READ_ON_APPLICATION[architecture] ?? [];
  if (remote.softwareType === 0 && remote.firmware !== void 0 && builds.includes(remote.firmware)) return;
  throw new RailError(
    `the remote reports software type ${remote.softwareType} and firmware ${remote.firmware ?? "unknown"}: the status byte handler was read in the safe mode image and in the application builds ${builds.join(", ") || "none"} only`
  );
}
var STAGING_REGION = {
  14: { start: 0, end: 131072 }
};
var FIRMWARE_STAGE = process.env["HARMONY_FIRMWARE_STAGE"] === "1";
function assertStagingAllowed(p, remote, image) {
  if (!WRITES_ENABLED) {
    throw new RailError(
      "writing is disabled: this build is read only (set HARMONY_ENABLE_WRITES=1 knowing why)"
    );
  }
  if (!FIRMWARE_STAGE) {
    throw new RailError(
      "staging a firmware image needs HARMONY_FIRMWARE_STAGE=1 as well as HARMONY_ENABLE_WRITES=1: it erases the staged copy the reinstall repairs a remote from"
    );
  }
  assertUnitIsPermitted(p);
  const region = STAGING_REGION[p.architecture];
  if (region === void 0) {
    throw new RailError(`architecture ${p.architecture} has no staging region read from its firmware`);
  }
  assertStatusByteReadOn(p.architecture, remote);
  const check = checkFirmwareImage(image);
  if (!check.verifies || check.size !== image.length) {
    throw new RailError(
      "the image to stage does not verify at its own stated length, so the remote would refuse it after copying it in"
    );
  }
  if (check.size > REINSTALL_MAX_IMAGE || check.size > region.end - region.start) {
    throw new RailError(
      `the image is ${check.size} bytes and the safe mode image copies at most ${REINSTALL_MAX_IMAGE}`
    );
  }
}
var ODD_READ_EXPERIMENT = process.env["HARMONY_ODD_READ_EXPERIMENT"] === "1";
function assertDeliberateHangAllowed(count2) {
  if (!ODD_READ_EXPERIMENT) {
    throw new RailError(
      "a deliberate hang needs HARMONY_ODD_READ_EXPERIMENT=1: this read never terminates and writes flash content over the remote's data memory, sections 94 and 96"
    );
  }
  if (count2 % 2 === 0) {
    throw new RailError(
      `a count of ${count2} is even, so it terminates: this entry point is for the hang itself, and an even count belongs on the ordinary read path`
    );
  }
}
var FIRST_WRITE = process.env["HARMONY_FIRST_WRITE"] === "1";
function assertFirstWriteAllowed() {
  if (!WRITES_ENABLED) {
    throw new RailError(
      "writing is disabled: this build is read only (set HARMONY_ENABLE_WRITES=1 knowing why)"
    );
  }
  if (!FIRST_WRITE) {
    throw new RailError(
      "the write rehearsal needs HARMONY_FIRST_WRITE=1 as well as HARMONY_ENABLE_WRITES=1: this is the first write this project has performed, on an irreplaceable unit, and the restore route it relies on has never been exercised"
    );
  }
}
var ARCHITECTURES_WITH_A_SETTINGS_WRITE_TARGET = [14];
var SETTINGS_WRITE_READ_ON = {
  14: ["0.2"]
};
var SETTINGS_WRITE_DOOR = process.env["HARMONY_SETTINGS_WRITE"] === "1";
function assertSettingsWriteAllowed(p, remote, writes) {
  if (!WRITES_ENABLED) {
    throw new RailError(
      "writing is disabled: this build is read only (set HARMONY_ENABLE_WRITES=1 knowing why)"
    );
  }
  if (!SETTINGS_WRITE_DOOR) {
    throw new RailError(
      "a settings write needs HARMONY_SETTINGS_WRITE=1 as well as HARMONY_ENABLE_WRITES=1: it programs the remote's own internal program memory, which no other rail covers"
    );
  }
  assertUnitIsPermitted(p);
  if (!ARCHITECTURES_WITH_A_SETTINGS_WRITE_TARGET.includes(p.architecture)) {
    throw new RailError(`architecture ${p.architecture} has no settings store this may write`);
  }
  const builds = SETTINGS_WRITE_READ_ON[p.architecture] ?? [];
  if (remote.firmware === void 0 || !builds.includes(remote.firmware)) {
    throw new RailError(
      `the remote runs firmware ${remote.firmware ?? "unknown"}, and the settings write is read on ${builds.join(", ") || "no build"} only`
    );
  }
  if (writes.length === 0 || writes.length > 8) {
    throw new RailError(`a settings write takes one to eight records, and this is ${writes.length}`);
  }
  for (const { setting, value: value2 } of writes) {
    if (!DELAY_SETTINGS.includes(setting)) {
      throw new RailError(`setting 0x${setting.toString(16)} is not a delay setting, and the others are unread`);
    }
    if (!Number.isInteger(value2) || value2 < 0 || value2 > 255) {
      throw new RailError(`a setting holds one byte, and ${value2} is not one`);
    }
  }
  try {
    predictStoreAfter(remote.store, writes);
  } catch (error) {
    throw new RailError(`refusing the settings write: ${error instanceof Error ? error.message : String(error)}`);
  }
}
var FILE_WRITE_DOOR = process.env["HARMONY_FILE_WRITE"] === "1";

// packages/usb/src/authorise.ts
var pending = /* @__PURE__ */ new WeakMap();
function authoriseReport(transport, report) {
  pending.set(transport, Uint8Array.from(report));
}
function takeAuthorisation(transport) {
  const was = pending.get(transport);
  pending.delete(transport);
  return was;
}

// packages/usb/src/transport.ts
var TransportError = class extends Error {
};
function sameBytes(a, b) {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) if (a[i] !== b[i]) return false;
  return true;
}
function guardMutations(inner) {
  const guarded = {
    async write(report) {
      const command2 = (report[0] ?? 0) & 240;
      const pending2 = takeAuthorisation(guarded);
      if (!isReadOnlyReport(report)) {
        if (pending2 === void 0 || !sameBytes(pending2, report)) {
          throw new TransportError(
            `refusing to send command 0x${command2.toString(16)} to a remote: it only reads on the allow list, and this report was not authorised by a write rail. Mutating commands go through HarmonyRemote, which asks rails.ts first.`
          );
        }
      }
      await inner.write(report);
    },
    read(timeoutMs) {
      return inner.read(timeoutMs);
    },
    close() {
      return inner.close();
    }
  };
  return guarded;
}
var LOGITECH_VENDOR = 1133;
var HARMONY_PRODUCT_FIRST = 49424;
var HARMONY_PRODUCT_LAST = 49487;
var FILE_BASED_PRODUCTS = [
  49444,
  // Harmony 300, and measured here on a Harmony 350
  49445,
  // Harmony 200
  49446,
  // Harmony Link
  49449,
  // Harmony Hub
  49451
  // Harmony Touch, and the Harmony Ultimate
];
function isFileBasedRemote(vendorId, productId) {
  return vendorId === LOGITECH_VENDOR && FILE_BASED_PRODUCTS.includes(productId);
}
var TUNNELLED_PRODUCTS = [
  49426,
  // Cappuccino, the Harmony 890 family
  49427,
  // Sugar
  49428,
  // Whisky
  49429,
  // inside concordance's range and named by neither source
  49439
  // Cognac, the Harmony 1000 family, on a third transport again
];
function isTunnelledRemote(vendorId, productId) {
  return vendorId === LOGITECH_VENDOR && TUNNELLED_PRODUCTS.includes(productId);
}
function isHarmony(vendorId, productId) {
  return vendorId === LOGITECH_VENDOR && productId >= HARMONY_PRODUCT_FIRST && productId <= HARMONY_PRODUCT_LAST && !isFileBasedRemote(vendorId, productId) && !isTunnelledRemote(vendorId, productId);
}
function transportOver(device) {
  return {
    async write(report) {
      const prefixed = process.platform !== "darwin";
      const written = device.write(prefixed ? [0, ...report] : Array.from(report));
      if (written !== report.length + (prefixed ? 1 : 0)) {
        throw new TransportError(`wrote ${written} of ${report.length} bytes`);
      }
    },
    async read(timeoutMs) {
      const data = device.readTimeout(timeoutMs);
      return data === void 0 || data.length === 0 ? void 0 : new Uint8Array(data);
    },
    async close() {
      device.close();
    }
  };
}
async function listHarmony() {
  return listMatching(isHarmony);
}
async function nodeHid() {
  const hid = await import("node-hid");
  if (process.platform === "linux") hid.setDriverType("libusb");
  return hid;
}
async function listMatching(matches) {
  const hid = await nodeHid();
  return hid.devices().filter((d) => matches(d.vendorId, d.productId)).map((d) => ({
    vendorId: d.vendorId,
    productId: d.productId,
    path: d.path,
    product: d.product,
    manufacturer: d.manufacturer,
    release: d.release
    // `node-hid` also reports `serialNumber`, and it is deliberately not carried through. It
    // identifies a unit rather than a model, and `@harmony/probe` builds a publishable report
    // out of this structure: the cheapest way to keep a serial out of a published file is for
    // nothing upstream of it to have one.
  }));
}
async function openHarmony(select = {}) {
  const all = await listHarmony();
  const candidates = all.filter(
    (d) => (select.productId === void 0 || d.productId === select.productId) && (select.path === void 0 || d.path === select.path)
  );
  if (candidates.length === 0) {
    throw new TransportError(
      all.length === 0 ? "no Harmony remote found on the USB bus" : `no attached remote matches the selector; attached: ${all.map((d) => `0x${d.productId.toString(16)}`).join(", ")}`
    );
  }
  if (candidates.length > 1) {
    throw new TransportError(
      `${candidates.length} remotes match; pass a path to say which. Attached: ${all.map((d) => `0x${d.productId.toString(16)} at ${d.path ?? "no path"}`).join(", ")}`
    );
  }
  const found = candidates[0];
  if (found.path === void 0) throw new TransportError("the remote reported no device path");
  const hid = await nodeHid();
  return guardMutations(transportOver(new hid.HID(found.path)));
}

// packages/usb/src/writes.ts
function writeFlashRequest(address, count2) {
  return encodeRequest(WRITE_FLASH, [...address24(address), ...count16(count2)]);
}
function eraseFlashRequest(address) {
  return encodeRequest(ERASE_FLASH, address24(address));
}
function invalidateRequest() {
  return encodeRequest(WRITE_MISC, [MISC_INVALIDATE]);
}
function updateStatusWriteRequest(value2) {
  if (!Number.isInteger(value2) || value2 < 0 || value2 > 255) {
    throw new ProtocolError(`update status ${value2} is not a byte`);
  }
  return encodeRequest(WRITE_MISC, [MISC_UPDATE_STATUS, 0, value2]);
}
function writeMiscRequest(selector, address, value2) {
  return encodeRequest(WRITE_MISC, [selector, ...count16(address), ...count16(value2)]);
}
function escapeRequest(subCommand) {
  if (!Number.isInteger(subCommand) || subCommand < 0 || subCommand > 255) {
    throw new ProtocolError(`escape sub-command ${subCommand} is not a byte`);
  }
  return encodeRequest(ESCAPE, [subCommand]);
}
function writeFlashDataRequest(chunk) {
  return encodeRequest(WRITE_FLASH_DATA, [...chunk]);
}
function doneRequest(subject) {
  if (!Number.isInteger(subject) || subject < 0 || subject > 255) {
    throw new ProtocolError(`done subject ${subject} is not a byte`);
  }
  return encodeRequest(ACK, [subject]);
}
function writeChunkLengths(total) {
  if (!Number.isInteger(total) || total <= 0) {
    throw new ProtocolError(`a write of ${total} bytes is not a write`);
  }
  const out = [];
  let left = total;
  for (const step of [MAX_PAYLOAD, 31, 15]) {
    while (left >= step) {
      out.push(step);
      left -= step;
    }
  }
  if (left > 0) {
    while (left > 7) {
      out.push(7);
      left -= 7;
    }
    out.push(left);
  }
  return out;
}
function writeFlashRequests(address, data) {
  const out = [writeFlashRequest(address, data.length)];
  let offset = 0;
  for (const length of writeChunkLengths(data.length)) {
    out.push(writeFlashDataRequest(data.subarray(offset, offset + length)));
    offset += length;
  }
  if (offset !== data.length) {
    throw new ProtocolError(`chunking covered ${offset} of ${data.length} bytes`);
  }
  out.push(doneRequest(WRITE_FLASH));
  return out;
}
function settingsWriteRequest(setting, value2) {
  if (!Number.isInteger(setting) || setting < 0 || setting > SETTING_MAX) {
    throw new ProtocolError(`setting ${setting} is outside 0 to 0x${SETTING_MAX.toString(16)}`);
  }
  if (!Number.isInteger(value2) || value2 < 0 || value2 > 255) {
    throw new ProtocolError(`a setting holds one byte, and ${value2} is not one`);
  }
  return encodeRequest(GET_VERSION, [SETTINGS_WRITE, 0, setting, value2]);
}

// packages/usb/src/remote.ts
function refusableInternalCount(count2) {
  return !Number.isInteger(count2) || count2 < 0 || count2 % 2 !== 0;
}
var RemoteError = class extends Error {
};
var INTERNAL_PAGE_SIZE = 65536;
var INTERNAL_OFFSET_MAX = 65472;
var DEFAULT_TIMEOUT_MS = 2e3;
var DEFAULT_IDLE_POLLS = 3;
var HarmonyRemote = class {
  transport;
  timeoutMs;
  idlePolls;
  architecture;
  constructor(transport, options = {}) {
    this.transport = transport;
    this.timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
    this.idlePolls = options.idlePolls ?? DEFAULT_IDLE_POLLS;
    this.architecture = options.architecture;
  }
  /**
   * Adopt the architecture the remote itself stated, once its version block has been read.
   *
   * Narrows rather than overrides: it refuses to change an architecture the caller supplied, so a
   * script that pinned one keeps it and a caller that pinned the wrong one still gets the refusal
   * it asked for. It exists because the address rule has to come from somewhere and the remote's
   * own answer is the best source available, section 118.
   *
   * **This does not touch the write rails.** `ARCHITECTURES_WITH_A_WRITE_TARGET` is consulted
   * separately, so learning a remote's architecture cannot make it writable: arch 14 is on that list
   * and a Harmony 600 is still refused, by the unit check.
   */
  useArchitecture(architecture) {
    if (this.architecture === void 0) this.architecture = architecture;
  }
  async close() {
    await this.transport.close();
  }
  /** Send one request and wait for the first report that comes back. */
  /**
   * Send one report, authorising it first.
   *
   * Every report this class sends goes through here, which is what makes the guard's rule true:
   * a mutating report reaching a real remote came through a method that asked `rails.ts` first.
   *
   * **The authorisation is recorded against the transport rather than on it**, section 224. It used
   * to be a method the transport carried, which meant `openHarmony`'s caller carried it too and
   * could authorise anything at all; `authorise.ts` holds it now and the barrel does not export that
   * file. An unguarded transport, which is what the tests use, ignores the record entirely, so they
   * keep their raw access with no branch here to get wrong.
   */
  async send(report) {
    authoriseReport(this.transport, report);
    await this.transport.write(report);
  }
  async exchange(request) {
    return decodeReply(await this.exchangeRaw(request));
  }
  /** Send a request and return the first report that comes back, undecoded. */
  async exchangeRaw(request) {
    await this.send(request);
    for (let poll = 0; poll < this.idlePolls; poll += 1) {
      const report = await this.transport.read(this.timeoutMs);
      if (report !== void 0) {
        this.answeredOnce = true;
        return report;
      }
    }
    throw new RemoteError(
      `no reply to command 0x${request[0].toString(16)} within ${this.idlePolls} polls of ${this.timeoutMs} ms`
    );
  }
  /**
   * True once any command has been answered on this handle, which is what bounds the retry below.
   *
   * Not a counter: the only thing anything needs to know is whether this remote has spoken at all.
   */
  answeredOnce = false;
  /**
   * Send `GET_VERSION` and, if the remote says nothing at all, send it exactly once more.
   *
   * **Measured on 23 August 2026 and this is the whole of the evidence.** A Harmony One that had sat
   * idle in USB mode for about forty minutes after a sync by Logitech's own software did not answer
   * its first `GET_VERSION`: three polls of two seconds, nothing. Its screen said "USB Connected",
   * this session had sent it no commands at all, the cable was not touched and the remote was not
   * reconnected, and the next attempt a few minutes later answered and a whole 1.6 MB config read
   * off it with both integrity checks passing. Its clock proved no reboot happened in between, since
   * uptime was continuous with the boot that followed the sync. Section 155.
   *
   * So the first command of a long idle session can be dropped, and without this a person plugging a
   * remote in would be shown a hard failure that a second attempt clears.
   *
   * **Bounded to this command and to a remote that has never spoken**, deliberately. `GET_VERSION`
   * is the session opener on every path here, it is a pure read, and resending it cannot do anything
   * to a remote. A general retry inside `exchange` would resend whatever it was given, which for a
   * write is the one thing this package must never do, and the evidence covers this command and no
   * other.
   */
  async exchangeVersion() {
    try {
      return await this.exchange(getVersionRequest());
    } catch (error) {
      if (this.answeredOnce || !(error instanceof RemoteError)) throw error;
      return this.exchange(getVersionRequest());
    }
  }
  /**
   * The version block, twelve bytes on arch 12 and arch 14 and **seven on a Harmony 525**.
   *
   * Twelve because two independent counts agree there: the firmware stores through its output
   * pointer at exactly twelve sites, and the executor copies twelve bytes. A read of a Harmony 600
   * compared against `concordance -i` on the same unit identified six of them first, and eleven have a
   * reading now; `reference/usb-protocol/version-block.md` has the mapping and its caveats.
   *
   * **The length is stated by the reply and is not a constant.** This used to insist on twelve, so
   * an arch 9 remote answering `0x27` and seven good fields was refused twice over: once because
   * the decoder matched the whole byte and once because of this check. Measured on the bench on
   * 8 August 2026; `docs/findings.md` section 76.
   *
   * Raw bytes, not a labelled object, and that stays true until a second remote agrees. Ten labels
   * on bytes nobody has identified would be worse than none, because they would be believed.
   */
  async getVersion() {
    const reply = await this.exchangeVersion();
    if (reply.kind !== "version") {
      throw new RemoteError(`GET_VERSION answered with a ${reply.kind} reply`);
    }
    if (reply.fields.length < VERSION_FIELD_COUNT_MIN) {
      throw new RemoteError(
        `version block is ${reply.fields.length} bytes, fewer than ${VERSION_FIELD_COUNT_MIN}`
      );
    }
    const stated2 = architectureFromVersion(reply.fields);
    if (stated2 !== void 0) this.useArchitecture(stated2);
    return reply.fields;
  }
  /**
   * One byte of the data memory of a running remote, over `READ_MISC` selector `0x07`.
   *
   * This is the capability that stands in for the deferred emulator: poll a variable while
   * operating the remote by hand, and watch what the firmware does. The button mapping experiment
   * is the first use, by watching the keypad scanner's index while every key is pressed.
   *
   * **It refuses on arch 9 (Harmony 525), and that refusal is a finding rather than caution.** Only
   * selector `0x01` has a body in that firmware's `READ_MISC` executor, section 90, so every other
   * selector emits two bytes it has just cleared: this call would return a plausible **zero** for
   * every address on the device. `decodeReply` says as much in the comment on `value`, that on arch 9
   * the byte after the selector is the high half of a sixteen bit word, and section 137 is what that
   * cost: selector 1 was read as answering zero **for a year** because the decoder took the byte
   * before the one carrying the value. Returning a zero nobody can distinguish from a real zero is
   * the failure this whole section is about, so the honest answer is an error naming the reason.
   * Arch 9 has no route to its data memory at all, section 137: `READ_FLASH`'s window at top byte
   * `0x40` answers zero for the bank 2 bytes holding the offset of the read that is answering.
   */
  async readRam(dataAddress) {
    if (this.architecture === void 0) {
      throw new RemoteError(
        "the architecture is unknown, and which byte of a misc reply carries the value depends on it; call getVersion() first, or pass architecture to the constructor"
      );
    }
    if (this.architecture === ARCH_WITHOUT_A_RAM_READ) {
      throw new RemoteError(
        `a Harmony 525 has no READ_MISC body for selector 0x${MISC_RAM.toString(16)}, so this would return a cleared zero for every address; docs/findings.md sections 90 and 137`
      );
    }
    const reply = await this.exchange(readRamRequest(dataAddress));
    if (reply.kind !== "misc") {
      throw new RemoteError(`a RAM read answered with a ${reply.kind} reply`);
    }
    if (reply.selector !== MISC_RAM) {
      throw new RemoteError(`the remote echoed selector 0x${reply.selector.toString(16)}`);
    }
    return reply.value;
  }
  /**
   * The hardware feature read, `READ_MISC` selector `0x0C`, section 212: detail 0 is one byte of data
   * memory, which Logitech's client masks to a hardware flag, and detail 1 a sixteen bit value a
   * routine computes, which the client calls the battery level. Returns the two bytes after the
   * selector as the firmware sends them, **high byte first**: on the Harmony 650's 0.2 build the arm
   * at `0x0CB44` fills `0xD64` and `0xD63`, high and low, detail 0 clearing the high byte and copying
   * data memory `0x3FF` into the low one, detail 1 taking `PRODH` and `PRODL` from `0x11184`, and the
   * sender at `0x0CB68` emits `0xD64` and then `0xD63`. So the reply's `word` is the value. Refused on
   * arch 9 (Harmony 525) for the reason `readRam` gives: only selector `0x01` has a body there.
   */
  async readHardwareFeature(detail) {
    if (this.architecture === void 0) {
      throw new RemoteError("the architecture is unknown; call getVersion() first");
    }
    if (this.architecture === ARCH_WITHOUT_A_RAM_READ) {
      throw new RemoteError("a Harmony 525 has no READ_MISC body for selector 0x0c; docs/findings.md section 90");
    }
    const reply = await this.exchange(hardwareFeatureRequest(detail));
    if (reply.kind !== "misc") throw new RemoteError(`a hardware feature read answered with a ${reply.kind} reply`);
    if (reply.selector !== MISC_HARDWARE_FEATURE) {
      throw new RemoteError(`the remote echoed selector 0x${reply.selector.toString(16)}`);
    }
    return reply.bytes;
  }
  /**
   * Read `count` bytes of flash from `address`.
   *
   * Measured against a Harmony 600, and verified the only way worth verifying a read: 256 bytes off
   * the remote came back byte-identical to the lab dump of that same unit, which is an answer
   * obtained without this code.
   *
   * The reply is a series of `0x6A` chunks, each 62 bytes of data behind a sequence byte, then
   * `0xF0 0x50` to say the command is finished. The sequence is checked, because a dropped report
   * over HID is the failure this transfer actually has, and unchecked it would be silent corruption
   * in the middle of a config rather than an error.
   *
   * One thing that was open is now closed by arithmetic rather than by proximity: the firmware
   * compares the remaining count against 63, 63 is the payload the largest length nibble can
   * describe, and one of those 63 bytes is the sequence, so a full chunk carries 62. The device
   * sent exactly the number of bytes asked for, so the count on the wire is not biased by one.
   */
  async readFlash(address, count2) {
    const region = regionOf(address, this.architecture);
    if (region === "internal-program-memory" && refusableInternalCount(count2)) {
      throw new RemoteError(
        `an internal memory read of ${count2} bytes is an odd count, and the firmware's fetch loop decrements by two and exits on zero, so an odd count never terminates; ask for an even one`
      );
    }
    return this.readFlashUnchecked(address, count2);
  }
  /**
   * `readFlash`'s body with the odd count refusal already decided by the caller.
   *
   * Private, and the only other caller is `readInternalMemoryExpectingAHang`, which has its own
   * gate. Factored out rather than duplicated so that a fix to the transfer loop cannot apply to one
   * path and not the other.
   */
  async readFlashUnchecked(address, count2) {
    try {
      return await this.readFlashStream(address, count2);
    } catch (error) {
      await this.drainFlashRead();
      throw error;
    }
  }
  /**
   * Read whatever is still queued until the transfer's acknowledgement, or until it goes quiet.
   *
   * Bounded by the same idle poll count as a read, so a remote that has stopped talking costs the
   * same wait as any other silence rather than hanging.
   */
  /**
   * Read whatever a previous session left queued, before asking the remote anything.
   *
   * The drain on a failed read, below, cleans a pipe this session dirtied. It cannot clean one a
   * **previous** session left: on 3 September 2026 the remote re-enumerated in the middle of a flash
   * read, section 242, the handle that read died with it, and the next session's `GET_VERSION` was
   * answered with the rest of that read. So a session that has to be right, the writer's, drains
   * first. Reads only, bounded like the drain below, and quiet when there is nothing to take.
   */
  async drainLeftovers() {
    await this.drainFlashRead();
  }
  async drainFlashRead() {
    let idle = 0;
    while (idle < this.idlePolls) {
      let report;
      try {
        report = await this.transport.read(this.timeoutMs);
      } catch {
        return;
      }
      if (report === void 0) {
        idle += 1;
        continue;
      }
      idle = 0;
      try {
        const reply = decodeReply(report);
        if (reply.kind === "ack" && reply.command === READ_FLASH) return;
      } catch {
      }
    }
  }
  async readFlashStream(address, count2) {
    await this.send(readFlashRequest(address, count2));
    const out = new Uint8Array(count2);
    let filled = 0;
    let idle = 0;
    let sequence;
    let finished = false;
    while (!finished && idle < this.idlePolls) {
      const report = await this.transport.read(this.timeoutMs);
      if (report === void 0) {
        idle += 1;
        continue;
      }
      idle = 0;
      const reply = decodeReply(report);
      if (reply.kind === "ack" && reply.command === READ_FLASH) {
        finished = true;
        break;
      }
      if (reply.kind !== "flash-data") {
        throw new RemoteError(`a flash read answered with a ${reply.kind} reply`);
      }
      const expected = sequence === void 0 ? 1 : nextFlashSequence(sequence);
      if (reply.sequence !== expected) {
        throw new RemoteError(
          `flash chunk out of sequence: expected 0x${expected.toString(16)}, got 0x${reply.sequence.toString(16)} after ${filled} bytes`
        );
      }
      sequence = reply.sequence;
      if (reply.data.length > count2 - filled) {
        throw new RemoteError(
          `flash chunk carries ${reply.data.length} bytes with ${count2 - filled} still wanted, so the request and the reply disagree about the length`
        );
      }
      out.set(reply.data, filled);
      filled += reply.data.length;
    }
    if (filled !== count2) {
      throw new RemoteError(`flash read returned ${filled} of ${count2} bytes`);
    }
    if (!finished) {
      throw new RemoteError(`flash read got ${count2} bytes but no completion, so the pipe is dirty`);
    }
    return out;
  }
  /**
   * The MCU's own program memory, which is where a PIC18 J-series part keeps its device id.
   *
   * A `READ_FLASH` whose top address byte is `0xFE` or `0xFF` reads internal memory by table read
   * instead of the external config flash. **The two are separate 64 KiB pages and both read**,
   * measured at six offsets: `0xFE` maps from program address zero, where the three PIC18 vectors
   * are, and `0xFF` is a different page whose top holds the remote's identity block. An earlier
   * measurement here had that backwards and recorded `0xFE` as returning nothing, which came from a
   * single probe rather than from the device. `docs/findings.md` section 22.
   */
  /**
   * The unit's own 64 byte identity block, which is what says **which** remote this is.
   *
   * One `READ_FLASH`, so no new protocol and no write. **Where it reads is per architecture**, and
   * that was found on hardware on 6 September 2026: this method sent internal page `0xFF` offset
   * `0xF400` for every remote, which is right for arch 12 (Harmony One) and arch 14 and is an
   * address arch 9 (Harmony 525) does not have. A 525 threw from the address validator rather than
   * answering, so the rail caught it; `IDENTITY_ADDRESS` in `identity.ts` carries the location per
   * architecture and where each one came from, and on a 525 the block is in the on chip EEPROM.
   *
   * The arch 12 address was predicted before it was read and confirmed on three remotes across two
   * architectures, `docs/findings.md` section 22, and the closure is that all three GUIDs `concordance -i`
   * prints for one exact unit appear in it in the same order.
   *
   * **What it is for**: two Harmony Ones enumerate identically, so `targetIsTheSpareRemote` was a
   * boolean a caller asserted. This is the reading that replaces it. `identity.ts` holds the
   * comparison and, importantly, the refusal of a block that cannot identify anything, since the
   * field named the serial is `0xEE` on every unit here.
   *
   * It returns the bytes and nothing else: no table of units, no name, no file. Where a caller keeps
   * the expected value is the caller's decision, the lab on the bench and the user's own data in
   * FreeHarmony.
   */
  async readUnitIdentity() {
    const address = identityAddress(this.architecture);
    if (address >>> 16 === IDENTITY_PAGE) {
      return this.readInternalMemory(IDENTITY_PAGE, address & 65535, IDENTITY_BYTES);
    }
    return this.readFlash(address, IDENTITY_BYTES);
  }
  async readInternalMemory(subSelector, offset, count2) {
    if (refusableInternalCount(count2)) {
      throw new RemoteError(
        `an internal memory read of ${count2} bytes is an odd count, and the firmware's fetch loop decrements by two and exits on zero, so an odd count never terminates; ask for an even one`
      );
    }
    if (offset < 0 || offset > INTERNAL_OFFSET_MAX) {
      throw new RemoteError(`offset 0x${offset.toString(16)} is outside the 0x0000..0xFFC0 window`);
    }
    if (count2 < 0 || offset + count2 > INTERNAL_PAGE_SIZE) {
      throw new RemoteError(
        `${count2} bytes from offset 0x${offset.toString(16)} runs past the end of the 0x${INTERNAL_PAGE_SIZE.toString(16)} byte internal page`
      );
    }
    return this.readFlash(subSelector << 16 | offset, count2);
  }
  // Everything below is a write. It exists so that it is written once, reviewed, and refused by
  // the rails rather than improvised later under time pressure. `rails.ts` decides; these methods
  // only ask, and they ask before touching the transport.
  /**
   * Send one flash write: the announce, the data packets, and the done that is acknowledged.
   *
   * Section 175 derived every packet, `writes.ts` builds them, and `rails.ts` decides whether they
   * may be sent. This method's own contribution is small and worth stating, because all three of
   * these have already been the shape of a defect in the read path.
   *
   * **It waits for the acknowledgement and demands it names WRITE_FLASH.** A write that returns as
   * soon as the last packet is out leaves `0xF0 0x30` in the pipe, and the next command reads it
   * first and concludes its own transfer is over. `readFlashUnchecked`'s comment records that exact
   * failure costing a run of reads that looked like a device with a size limit.
   *
   * **It does not verify what was written**, deliberately. The caller reads the range back and
   * compares, because a method that verified itself would be verifying with the same assumptions it
   * wrote with, and because the compare belongs to the rehearsal that owns the erase too.
   *
   * **The firmware asks for no pacing, so the default is derived rather than hopeful**, section 175:
   * the command dispatcher returns whether work is pending as its value and its caller drains the
   * staging buffer in the same service call, on all three images, so a packet is programmed before the
   * dispatcher can be entered again and the done cannot overtake the last packet.
   *
   * **What is not derived is the silicon**, and the distinction is why `betweenPacketsMs` stays.
   * whether the USB peripheral can accept a second report before the firmware has serviced the first
   * depends on the endpoint's buffer descriptor, which nobody here has read; the usual arrangement
   * makes it refuse rather than overwrite. So zero is right on the evidence and a delay is the first
   * thing to reach for if a write ever does drop bytes, which should not need adding under pressure.
   */
  async writeFlash(p, address, data, betweenPacketsMs = 0) {
    assertFlashWriteAllowed(p, address, data.length);
    await this.#writeFlashUnchecked(address, data, betweenPacketsMs);
  }
  /**
   * The transfer behind `writeFlash`, with no rail of its own: every caller has passed one first.
   * `stageFirmware` is the other caller, behind `assertStagingAllowed`, which is why this is split out
   * rather than `writeFlash` growing a second permission.
   *
   * **Runtime private, `#`, and not TypeScript's `private`**, which is a compile time label: a cast
   * reaches a `private` method on the prototype, and this one writes anywhere it is pointed.
   * Section 297's reviewer found that, the shape of section 224. The class's older helpers are
   * `private` still, `send` and `exchange` among them, which is the same hole and is open.
   */
  async #writeFlashUnchecked(address, data, betweenPacketsMs = 0) {
    const requests = writeFlashRequests(address, data);
    for (const [index, request] of requests.entries()) {
      await this.send(request);
      if (betweenPacketsMs > 0 && index > 0 && index < requests.length - 2) {
        await new Promise((resolve) => setTimeout(resolve, betweenPacketsMs));
      }
    }
    let idle = 0;
    while (idle < this.idlePolls) {
      const report = await this.transport.read(this.timeoutMs);
      if (report === void 0) {
        idle += 1;
        continue;
      }
      const reply = decodeReply(report);
      if (reply.kind === "ack" && reply.command === WRITE_FLASH) return;
      throw new RemoteError(
        `a flash write answered with a ${reply.kind} reply` + (reply.kind === "ack" ? ` naming command 0x${reply.command.toString(16)}` : "")
      );
    }
    throw new RemoteError(
      "a flash write sent every packet and was never acknowledged, so what reached the device is unknown: read the range back before doing anything else"
    );
  }
  async eraseFlash(p, address) {
    assertEraseAllowed(p, address);
    await this.#eraseFlashUnchecked(address);
  }
  /** The erase behind `eraseFlash`, with no rail of its own, runtime private for the write's reason. */
  async #eraseFlashUnchecked(address) {
    const reply = await this.exchange(eraseFlashRequest(address));
    if (reply.kind !== "ack") throw new RemoteError("erase was not acknowledged");
    if (reply.command !== ERASE_FLASH) {
      throw new RemoteError(
        `the remote acknowledged command 0x${reply.command.toString(16)}, not ERASE_FLASH`
      );
    }
  }
  /**
   * Write one byte into the data memory of a running remote.
   *
   * **This said "volatile, and still gated" and the first half was an assumption**, section 139: the
   * request carries a sixteen bit data address and bank 15 from `0xF40` up is the special function
   * registers, `EECON1`, `EECON2`, `TABLAT` and `TBLPTR` among them, which are what a PIC18 self
   * programming sequence is made of. Whether the firmware bounds the address is unread, so
   * `assertRamWriteAllowed` bounds it here and the refusal says why. Below the SFR page the write is
   * volatile and a hang resets the device, section 100.
   */
  async writeRam(p, dataAddress, value2) {
    assertRamWriteAllowed(p, dataAddress);
    const reply = await this.exchange(writeMiscRequest(MISC_RAM, dataAddress, value2));
    if (reply.kind !== "ack") throw new RemoteError("the RAM write was not acknowledged");
    if (reply.command !== WRITE_MISC) {
      throw new RemoteError(
        `the remote acknowledged command 0x${reply.command.toString(16)}, not WRITE_MISC`
      );
    }
  }
  /**
   * Read internal memory with a count that will not terminate, on purpose.
   *
   * The only caller is an experiment whose subject is the hang. `assertDeliberateHangAllowed`
   * refuses unless `HARMONY_ODD_READ_EXPERIMENT=1`, and refuses an even count too, so this cannot
   * quietly become a second ordinary read path. The ordinary refusal in `readInternalMemory` is
   * untouched.
   *
   * It throws when the remote stops answering, which is the expected outcome rather than a failure,
   * so a caller catches it and carries on.
   */
  async readInternalMemoryExpectingAHang(subSelector, offset, count2) {
    assertDeliberateHangAllowed(count2);
    return this.readFlashUnchecked(subSelector << 16 | offset, count2);
  }
  /**
   * End the command session: `0xE0 0x01`, which clears the command state variable and nothing else.
   *
   * `docs/findings.md` sections 97 and 99. This is the one thing that lets a remote take the
   * unconditional path out of USB mode when its cable goes, instead of sitting in USB mode until its
   * batteries come out. It writes no storage of any kind.
   *
   * **It sends no reply**, so this does not wait for one: the arch 12 handler returns before the
   * shared exit that appends an acknowledgement. A method that waited would time out on success,
   * which is the sort of thing that gets "fixed" by removing the check rather than the wait.
   *
   * Gated all the same, by `assertSessionEndAllowed`, because it changes a device's state. Whether a
   * read only product may send it is not decided by this method existing.
   */
  async endSession(p) {
    assertSessionEndAllowed(p, ESCAPE_END_SESSION);
    await this.send(escapeRequest(ESCAPE_END_SESSION));
  }
  /**
   * Drop the remote's cached region descriptors: `0xA1 0x02`, step 2 of a config write.
   *
   * **Why a write needs it**, section 245: concordance's own comment is that it exists "so that
   * nothing will attempt to reference it while we're working", and arch 12 executes its
   * configuration in place out of the flash a write is about to erase. Ours did not send it, and two
   * writes on 3 September 2026 broke off part way through a block.
   *
   * **What it actually does was read before it was ever sent**, section 246: three five byte records
   * in data memory and a two byte entry each in a second table, no flash gate reached, nothing
   * persistent. So the name upstream gives it, invalidate flash, is misleading, and `MISC_INVALIDATE`
   * carries the correction.
   *
   * It **is** acknowledged, unlike the escape, and the acknowledgement's command byte is checked for
   * the reason `writeRam`'s comment gives: a reply to some other command satisfies a bare `kind`
   * test.
   */
  async invalidateCachedRegions(p) {
    assertInvalidateAllowed(p);
    const reply = await this.exchange(invalidateRequest());
    if (reply.kind !== "ack") throw new RemoteError("the invalidate was not acknowledged");
    if (reply.command !== WRITE_MISC) {
      throw new RemoteError(
        `the remote acknowledged command 0x${reply.command.toString(16)}, not WRITE_MISC`
      );
    }
  }
  /**
   * Restart the remote: the escape with sub-command `0x02`, the last step of a config write.
   *
   * `0x02` sets a flag whose single reader drives the top level mode to 3, and mode 3 waits and then
   * executes the PIC18 `RESET` instruction, section 97. concordance sends this and then waits for the
   * remote to reappear on the bus, which is the battery pull this bench has been doing by hand after
   * every write, section 245.
   *
   * **No reply is waited for and the handle is finished afterwards.** Nothing acknowledges a command
   * that ends in a reset, and the device leaves the bus, so a caller closes the handle and, if it
   * needs the remote again, enumerates afresh. concordance ignores the transport error its own write
   * of this report can return for the same reason.
   */
  async resetDevice(p) {
    assertResetAllowed(p);
    await this.send(escapeRequest(ESCAPE_RESET));
  }
  /**
   * One setting of the arch 14 settings store, `0x13 0xB2 0x00 setting`, which is a read. Section 304.
   *
   * A saved delay is four of these, section 303: `latestSettings` and `delaySlots` in `settings.ts`
   * read the same thing out of a lab dump, so the two can be compared. Refused on any other
   * architecture, since on the Harmony One the same report is a version request with stray bytes and
   * elsewhere it is unread.
   */
  async readSetting(setting) {
    if (this.architecture !== 14) {
      throw new RemoteError(
        `the settings store is read on arch 14 only, and this remote is ${this.architecture ?? "unpinned"}`
      );
    }
    const report = await this.exchangeRaw(settingsReadRequest(setting));
    try {
      return decodeSettingsReply(report);
    } catch (error) {
      throw new RemoteError(`setting 0x${setting.toString(16)}: ${error.message}`);
    }
  }
  /** The settings store's two blocks, internal program memory `0x01EC00` to `0x01F400`, read. */
  async readSettingsStore() {
    return this.readInternalMemory(255, STORE_OFFSET_IN_PAGE, 2 * STORE_BLOCK_BYTES);
  }
  /**
   * Append `writes` to an arch 14 remote's settings store, one `0x14 0xB3` each, and return the store
   * as it was before and as it is after. Section 304.
   *
   * **Everything the rail judges is read here, off the remote**: the architecture and the firmware build
   * off the version block, the unit off its identity block, and the store itself, whose shape decides
   * whether the firmware's append does what `predictStoreAfter` says. The caller supplies the recorded
   * identity of the unit it means and the writes.
   *
   * **It stops at the first reply that is not a success** and still reads the store back, so a caller
   * sees what landed. It does not compare the result with the prediction: that is the caller's, as the
   * compare after a flash write is, so that the check is made by whoever states what was meant.
   */
  async writeSettings(p, writes) {
    const version = await this.getVersion();
    const architecture = architectureFromVersion(version);
    if (architecture === void 0) {
      throw new RemoteError("the version block does not say which architecture the remote is");
    }
    const identityBlock = await this.readUnitIdentity();
    const before = await this.readSettingsStore();
    assertSettingsWriteAllowed(
      { architecture, identityBlock, permittedUnit: p.permittedUnit },
      { firmware: readVersion(version).firmware, store: before },
      writes
    );
    const replies = [];
    let error;
    for (const { setting, value: value2 } of writes) {
      const report = await this.exchangeRaw(settingsWriteRequest(setting, value2));
      replies.push(report.slice(0, 7));
      try {
        decodeSettingsWriteReply(report);
      } catch (failure) {
        error = `setting 0x${setting.toString(16)}: ${failure.message}`;
        break;
      }
    }
    const after = await this.readSettingsStore();
    return error === void 0 ? { before, after, replies } : { before, after, replies, error };
  }
  /**
   * The arch 14 firmware update status byte, `B2 06 00`, which is a read. Section 295.
   *
   * 0 at rest, 2 while an image staged in external flash is waiting to be installed. Refused on any
   * other architecture, since selector 6 is a different accessor elsewhere and a plausible byte from
   * the wrong one is the failure `readRam` documents.
   */
  async readUpdateStatus() {
    if (this.architecture !== 14) {
      throw new RemoteError(
        `the update status byte is read on arch 14 only, and this remote is ${this.architecture ?? "unpinned"}`
      );
    }
    const reply = await this.exchange(updateStatusReadRequest());
    if (reply.kind !== "misc" || reply.selector !== MISC_UPDATE_STATUS) {
      throw new RemoteError(`the update status read answered with a ${reply.kind} reply`);
    }
    return reply.value;
  }
  /**
   * Ask a remote to **reinstall the application image already staged in its external flash**, and
   * restart it so that it does. Section 295. It has to be in safe mode or running an application
   * build whose status byte handler is read, section 297, which `assertReinstallAllowed` judges.
   * The restart goes to whichever is running; the 0.2, 2.5 and 2.8 applications' escape handlers are
   * read, sections 282, 298 and 97, and no safe mode image's.
   *
   * This writes no flash. On arch 14 a firmware install is two halves: the host writes the new image
   * into external flash at `0x000000`, and the remote's safe mode image copies it into internal flash
   * at start up when the update status byte says 2. This sends only the second half, exactly as
   * Logitech's template for skin 66 ends: `A3 06 00 02`, `B2 06 00` expecting 2 back, then the reset
   * escape.
   *
   * **Everything the rail judges is read here, off the remote**, rather than handed in by a caller:
   * the architecture and the software type off the version block, the unit off its identity block,
   * and the staged image, so what the rail approves is what the remote holds. The caller supplies
   * only the recorded identity of the unit it means. The staged copy is capped at
   * `REINSTALL_MAX_IMAGE`, which is also the length read here, so all of what can be copied is checked.
   * This took the architecture and the identity block from the caller until reviewer 2 of section
   * 295 found that a caller's wrong architecture reached the status write before anything refused.
   *
   * No reply is waited for after the reset and the handle is finished, as with `resetDevice`.
   */
  async requestFirmwareReinstall(p) {
    const version = await this.getVersion();
    const softwareType = softwareTypeFromVersion(version);
    const architecture = architectureFromVersion(version);
    if (architecture === void 0) {
      throw new RemoteError("the version block does not say which architecture the remote is");
    }
    const identityBlock = await this.readUnitIdentity();
    const staged = new Uint8Array(REINSTALL_MAX_IMAGE);
    for (let at2 = 0; at2 < REINSTALL_MAX_IMAGE; at2 += 32768) {
      staged.set(await this.readFlash(at2, Math.min(32768, REINSTALL_MAX_IMAGE - at2)), at2);
    }
    assertReinstallAllowed(
      { architecture, identityBlock, permittedUnit: p.permittedUnit },
      { softwareType: softwareType ?? -1, firmware: readVersion(version).firmware, staged }
    );
    const reply = await this.exchange(updateStatusWriteRequest(UPDATE_STATUS_NEW));
    if (reply.kind !== "ack" || reply.command !== WRITE_MISC) {
      throw new RemoteError("the update status write was not acknowledged as WRITE_MISC");
    }
    const status = await this.readUpdateStatus();
    if (status !== UPDATE_STATUS_NEW) {
      throw new RemoteError(
        `the update status reads back ${status}, not ${UPDATE_STATUS_NEW}: not restarting`
      );
    }
    await this.send(escapeRequest(ESCAPE_RESET));
  }
  /** Set the update status byte and read it back, refusing to go on unless it holds `value`. */
  async #setUpdateStatus(value2) {
    const reply = await this.exchange(updateStatusWriteRequest(value2));
    if (reply.kind !== "ack" || reply.command !== WRITE_MISC) {
      throw new RemoteError("the update status write was not acknowledged as WRITE_MISC");
    }
    const status = await this.readUpdateStatus();
    if (status !== value2) {
      throw new RemoteError(`the update status reads back ${status}, not ${value2}`);
    }
  }
  /**
   * Write a firmware image into the staging region of an arch 14 remote, for its safe mode image to
   * install at the next start when the update status byte says 2. Section 297, decision 18.
   *
   * This is Logitech's own sequence for skin 66 up to, and not including, the part that makes the
   * remote act on it: the status byte set to 0 and read back, so that a restart in the middle installs
   * nothing; the region's 64 KiB blocks erased; the image written; and the whole region read back and
   * compared, padding included, before this returns. `requestFirmwareReinstall` is the rest.
   *
   * **Everything the rail judges is read here, off the remote**, as in `requestFirmwareReinstall`:
   * the architecture, the software type and the firmware build off the version block, and the unit off
   * its identity block. The caller supplies the image and the recorded identity of the unit it means.
   *
   * **The block above is read before and after**, since `ERASE_FLASH` carries no count: the embedded
   * configuration at the region's end must come through byte for byte, or this throws. That detects a
   * wider sector and does not prevent one.
   *
   * **It takes no backup and checks none**: the rule that the region must match a lab read before
   * anything is erased is `reinstall-firmware.ts`'s, so another caller of this method does not get it.
   * The transfers are 32 KiB, which is not Logitech's 25200 nor the configuration writer's 3150;
   * it worked once, section 297.
   */
  async stageFirmware(p, image) {
    const version = await this.getVersion();
    const architecture = architectureFromVersion(version);
    if (architecture === void 0) {
      throw new RemoteError("the version block does not say which architecture the remote is");
    }
    const identityBlock = await this.readUnitIdentity();
    assertStagingAllowed(
      { architecture, identityBlock, permittedUnit: p.permittedUnit },
      { softwareType: softwareTypeFromVersion(version) ?? -1, firmware: readVersion(version).firmware },
      image
    );
    const region = STAGING_REGION[architecture];
    const length = region.end - region.start;
    const neighbour = async () => {
      const out = new Uint8Array(65536);
      for (let at2 = 0; at2 < out.length; at2 += 32768) out.set(await this.readFlash(region.end + at2, 32768), at2);
      return out;
    };
    const before = await neighbour();
    await this.#setUpdateStatus(UPDATE_STATUS_NONE);
    for (let block = region.start; block < region.end; block += 65536) {
      await this.#eraseFlashUnchecked(block);
    }
    for (let at2 = 0; at2 < image.length; at2 += 32768) {
      await this.#writeFlashUnchecked(region.start + at2, image.subarray(at2, Math.min(image.length, at2 + 32768)));
    }
    const after = await neighbour();
    if (after.some((byte, i) => byte !== before[i])) {
      throw new RemoteError("the block above the staging region changed during the erase");
    }
    const expected = new Uint8Array(length).fill(255);
    expected.set(image, 0);
    const back = new Uint8Array(length);
    for (let at2 = 0; at2 < length; at2 += 32768) back.set(await this.readFlash(region.start + at2, 32768), at2);
    const first = back.findIndex((byte, i) => byte !== expected[i]);
    if (first >= 0) {
      throw new RemoteError(
        `the staged region reads back different from the image at 0x${first.toString(16)}: the status byte is 0, so nothing will install; stage again or restore the backup`
      );
    }
  }
};

// packages/usb/src/filepipe.ts
var FILE_REPORT_BYTES = 64;
var PATH_EXPERIMENT_ALLOWED = process.env["HARMONY_FILE_PATH_EXPERIMENT"] === "1";
var DONE_PACKET = 126;
var DATA_PACKET_PAYLOAD = FILE_REPORT_BYTES - 2;

// packages/usb/src/blockwrite.ts
var MAX_TRANSFER = 3150;
var BlockWriteError = class extends Error {
};
function firstDifference(a, b) {
  if (a.length !== b.length) {
    throw new BlockWriteError(`comparing ${a.length} bytes with ${b.length}, which is a bug`);
  }
  for (let i = 0; i < a.length; i += 1) if (a[i] !== b[i]) return i;
  return void 0;
}
function transfersFor(block, blockSize) {
  const out = [];
  for (let done = 0; done < blockSize; done += MAX_TRANSFER) {
    out.push({ address: block + done, length: Math.min(MAX_TRANSFER, blockSize - done) });
  }
  return out;
}
function reportCount(transfers2) {
  return transfers2.reduce((n2, t) => n2 + writeChunkLengths(t.length).length + 2, 0);
}
async function writeBlock(w) {
  if (w.content.length !== w.blockSize) {
    throw new BlockWriteError(
      `content is ${w.content.length} bytes and the block is ${w.blockSize}`
    );
  }
  if (w.neighbours.length === 0) {
    throw new BlockWriteError("no neighbouring block can be read, so nothing would measure how far the erase reached, and how far it reaches is the one thing about it this project has never confirmed. Refusing to erase.");
  }
  const before = /* @__PURE__ */ new Map();
  for (const neighbour of w.neighbours) {
    w.log(`reading neighbour 0x${neighbour.toString(16)} as a baseline`);
    before.set(neighbour, await w.readBlock(neighbour));
  }
  w.log(`erasing 0x${w.block.toString(16)}`);
  w.onPastTheErase(true);
  await w.remote.eraseFlash(w.permission, w.block);
  const erased = await w.readBlock(w.block);
  const notErased = erased.findIndex((b) => b !== 255);
  if (notErased >= 0) {
    throw new BlockWriteError(`the erase left 0x${erased[notErased].toString(16)} at 0x${(w.block + notErased).toString(16)}, so it did not take. The block is in an unknown state.`);
  }
  w.log("erased, and the block reads back as all ones");
  for (const neighbour of w.neighbours) {
    const was = before.get(neighbour);
    if (was === void 0) {
      throw new BlockWriteError(`no baseline for 0x${neighbour.toString(16)}, which is a bug here`);
    }
    const moved = firstDifference(await w.readBlock(neighbour), was);
    if (moved !== void 0) {
      const at2 = neighbour + moved;
      throw new BlockWriteError(`the erase changed 0x${at2.toString(16)}, which is in the neighbouring block 0x${neighbour.toString(16)} and outside the block it was told to erase. So the erase sector on this chip is larger than the 0x${w.blockSize.toString(16)} bytes this project has assumed, which was Logitech's client's word and has never been measured. ` + (w.coversBlock(neighbour) ? `${w.sourceName} covers that block, so its content is recoverable, but not by this run: it writes one block and this needs a plan for two.` : "The known good content does not cover that block, so what was there is not recoverable from it. Stop and read docs/adding-a-device.md phase 8 before touching this unit again."));
    }
  }
  if (w.neighbours.length === 2) {
    w.log("the erase stayed inside its own block, measured on both sides");
  }
  for (const transfer of transfersFor(w.block, w.blockSize)) {
    const from = transfer.address - w.block;
    w.log(`writing ${transfer.length} bytes at 0x${transfer.address.toString(16)}`);
    await w.remote.writeFlash(
      w.permission,
      transfer.address,
      w.content.subarray(from, from + transfer.length)
    );
  }
  const back = await w.readBlock(w.block);
  const wrong = firstDifference(back, w.content);
  if (wrong !== void 0) {
    throw new BlockWriteError(`the read back differs at 0x${(w.block + wrong).toString(16)}: 0x${back[wrong].toString(16)} on the device, 0x${w.content[wrong].toString(16)} intended. The write did not land.`);
  }
  const above = w.neighbours.find((n2) => n2 > w.block);
  const wasAbove = above === void 0 ? void 0 : before.get(above);
  if (above !== void 0 && wasAbove !== void 0) {
    const spilled = firstDifference(await w.readBlock(above), wasAbove);
    if (spilled !== void 0) {
      throw new BlockWriteError(`the write changed 0x${(above + spilled).toString(16)}, past the end of the range it announced. The block it was asked to write is correct, and something above it is not.`);
    }
  }
  w.onPastTheErase(false);
}

// packages/usb/src/filewrite.ts
var CHUNK_REPLY_FLAG = 128;
var DONE_REPLY = CHUNK_REPLY_FLAG | DONE_PACKET;
var FILE_FAMILY_END_MARKER = new Uint8Array([80, 84, 89, 89]);

// packages/usb/src/rehearsal.ts
var NOMINAL_FLASH_SIZE = {
  // **Arch 9 (Harmony 525)'s address space does not start at zero**, which matters for how
  // `neighbourBlocks` reads this number. Its flash is addressed `0x800000` to `0x880000`, eight
  // 64 KiB blocks, section 267 and concordance's own chip table. So the bottom of the part is
  // `0x800000` and not `0`, and the `block - blockSize >= 0` floor below is therefore not the real
  // floor for this architecture. It is never binding, because the configuration starts at
  // `0x820000`, two blocks above the bottom, and `rehearse-block.ts` refuses a block below that. If
  // an architecture ever appears whose region begins at the very bottom of its part, this needs a
  // floor rather than a size.
  9: 8912896,
  12: 4194304,
  // Arch 14 (Harmony 600, 650 and 700): 2 MiB from zero, the EON F16, section 88's four routes. The
  // block below the configuration, `0x020000`, holds the safe mode configuration, so the neighbour
  // check on a first write at `0x030000` is what shows an erase of 64 KiB left it alone. Section 281.
  14: 2097152
};
function neighbourBlocks(block, blockSize, flashSize) {
  const out = [];
  if (block - blockSize >= 0) out.push(block - blockSize);
  if (block + 2 * blockSize <= flashSize) out.push(block + blockSize);
  return out;
}
function failureLine(message, pastTheErase2) {
  if (!pastTheErase2) return message;
  return `${message}
The block was erased and may not have been written. Do not unplug the remote and do not take its batteries out: rerun this script with the same arguments, which erases and writes the block again. If it cannot be rerun, the unit needs its configuration restored from the lab dump, which is the route docs/adding-a-device.md phase 8 has never exercised.`;
}
function blocksDiffering(dump, target, base, blockSize) {
  if (dump.length !== target.length) {
    throw new Error(`comparing ${dump.length} bytes with ${target.length}`);
  }
  if (blockSize <= 0) throw new Error(`a block is ${blockSize} bytes`);
  const out = [];
  for (let at2 = 0; at2 < dump.length; at2 += 1) {
    if (dump[at2] === target[at2]) continue;
    const block = base + Math.floor(at2 / blockSize) * blockSize;
    out.push(block);
    at2 = block - base + blockSize - 1;
  }
  return out;
}

// packages/codec/src/bytes.ts
var BytesError = class extends RangeError {
};
function at(data, offset) {
  const byte = data[offset];
  if (byte === void 0) {
    throw new BytesError(`read at offset ${offset} is outside a ${data.length} byte buffer`);
  }
  return byte;
}
function u8(data, offset) {
  return at(data, offset);
}
function u16(data, offset) {
  return at(data, offset) | at(data, offset + 1) << 8;
}
function u24(data, offset) {
  return at(data, offset) | at(data, offset + 1) << 8 | at(data, offset + 2) << 16;
}
function u32(data, offset) {
  return u24(data, offset) + at(data, offset + 3) * 16777216;
}
function uint(data, offset, width) {
  switch (width) {
    case 1:
      return u8(data, offset);
    case 2:
      return u16(data, offset);
    case 3:
      return u24(data, offset);
    case 4:
      return u32(data, offset);
    default:
      throw new BytesError(`no ${width} byte integer reader`);
  }
}
function ascii(data, offset, length) {
  let out = "";
  for (let i = 0; i < length; i += 1) out += String.fromCharCode(at(data, offset + i));
  return out;
}
function matchesAt(data, offset, needle) {
  if (offset < 0 || offset + needle.length > data.length) return false;
  for (let i = 0; i < needle.length; i += 1) {
    if (data[offset + i] !== needle[i]) return false;
  }
  return true;
}
function indexOf(data, needle, from = 0) {
  if (needle.length === 0) return from;
  const last = data.length - needle.length;
  const first = needle[0];
  for (let off = data.indexOf(first, Math.max(0, from)); off >= 0 && off <= last; off = data.indexOf(first, off + 1)) {
    if (matchesAt(data, off, needle)) return off;
  }
  return -1;
}
function bytesOf(text2) {
  const out = new Uint8Array(text2.length);
  for (let i = 0; i < text2.length; i += 1) out[i] = text2.charCodeAt(i) & 255;
  return out;
}

// packages/codec/src/gspm.ts
var GspmError = class extends Error {
};
var FAMILIES = [
  {
    magic: "GSPM",
    endMarker: "PTYY",
    architectures: "12 (One), 14 (600, 700)",
    headerMarker: "LWJL",
    keyTableAtMarker: true
  },
  {
    magic: "TPTP",
    endMarker: "DKDK",
    architectures: "8 (720, 785, 88x)",
    headerMarker: "WLWL",
    keyTableAtMarker: true
  },
  {
    magic: "AHCM",
    endMarker: "MCHA",
    architectures: "9 (36x, 51x, 52x, 55x)",
    headerMarker: "CMAH",
    keyTableAtMarker: false
  }
];
var SECTION_TABLE_OFFSET = 11;
var SECTION_ITEM_SIZE = 4;
var HEADER_PTR_OFFSET = SECTION_TABLE_OFFSET + 1;
var MARKER_SEARCH_LIMIT = 512;
function statedPointerCount(formatRaw) {
  return formatRaw >>> 8 & 255;
}
var LONGEST_POINTER_TABLE = 23;
var MINIMUM_HEADER_LENGTH = SECTION_TABLE_OFFSET + SECTION_ITEM_SIZE * LONGEST_POINTER_TABLE + 5;
var FRAME_COOKIE = new Uint8Array([237, 254]);
var FRAME_END = new Uint8Array([239, 190]);
var FRAME_END_LENGTH = 2;
var END_MARKER_LENGTH = 4;
var EMPTY_FRAME_LENGTH = 5;
var ARCH_RECORD_SLOT = 1;
var ARCH_RECORD_FALLBACK_SLOT = 0;
var ARCH_RECORD_CONSTANT = 13;
var ARCH_RECORD_LENGTH = 7;
var ARCH_VERSION_WORD_END = 4;
function archRecordExtent(room) {
  return room === void 0 ? ARCH_RECORD_LENGTH : Math.min(ARCH_RECORD_LENGTH, room);
}
var CLOCK_RECORD_SLOT = 3;
var CLOCK_COOKIE = new Uint8Array([223, 173]);
var CLOCK_END = new Uint8Array([191, 239]);
var CLOCK_RECORD_LENGTH = 11;
var CLOCK_SECTION_LENGTH = 14;
var CLOCK_FIELDS_OFFSET = 2;
var CLOCK_FIELD_COUNT = 7;
var CLOCK_FIRST_YEAR = 2e3;
var CLOCK_LAST_YEAR = CLOCK_FIRST_YEAR + 255;
function clockLastDayIndex(month, yearOffset) {
  if (month === 1) return (yearOffset & 3) === 0 ? 28 : 27;
  return [3, 5, 8, 10].includes(month) ? 29 : 30;
}
var INSERTED_SLOTS = {
  9: [],
  14: [],
  8: [8],
  12: [8, 18]
};
var BASE_SLOT_COUNT = 20;
var ARCH10_SLOT_MAP = [
  void 0,
  // 0, absent: no 0xFEED word occurs anywhere in either payload
  0,
  // 1, the architecture record, which is why arch 10 looked like it stated none
  void 0,
  // 2, absent: the log area closure holds on no candidate
  4,
  // 3, the 0xADDF clock frame. Raw slot 3 itself is the metadata archive, section 260, which is
  //    one of the eight raw slots this map places nothing on
  5,
  // 4, the event map: 125 bytes holding 30 entries, the same on arch 8 and on both arch 10 configs
  6,
  // 5, four infrared groups holding all 300 records
  9,
  // 6, the mode table: every record carries a screen program that decodes, 137/137 and 169/169
  10,
  // 7, all eight font set addresses
  void 0,
  // 8, absent: nowhere to go once base 9 takes raw 11
  11,
  // 9, twelve tagged lists and 323 bindings against the Harmony 880's twelve and 322
  12,
  // 10, the packing closure, four breaks, arch 8's exact signature
  14,
  // 11, a u16 array all resolving, 39 against the Harmony 880's 38
  15,
  // 12, a u8 count of 17 in 52 bytes, identical to the Harmony 880's
  // 13, absent: section 130's closure is that the first seven records hold the build timestamp's own
  // fields, and searching both payloads for a run of pointers whose targets carry those seven values
  // finds nothing, at every field offset 0 to 8 and at both one and two bytes wide, where the arch 8
  // control hits exactly once. Raw slot 16, which section 183 put this on, is a fixed table of about
  // 1024 bytes in which no three byte value resolves to an address at all.
  void 0,
  // 14, absent: base slot 14's section count is one byte on every architecture and raw slot 17's is
  // two, and no slot in either container satisfies the record shape, whose signature is a leading
  // byte of 2 and targets that decode as screen programs. Raw 17's own targets are neither: 11 of 41
  // decode as a program on the Harmony 890 and 2 of 32 on the Harmony 895.
  void 0,
  18,
  // 15, a u8 count, 14 against the Harmony 880's 9, per architecture by section 44
  19,
  // 16, an empty array, as on arch 8
  20,
  // 17, two bytes before the picture bank
  21,
  // 18, NULL
  22
  // 19, NULL
];
var ARCH16_SLOT_MAP = [
  0,
  // 0, the 0xFEED name tree, 131 bytes under Root, State and Radio
  1,
  // 1, seven bytes: architecture 16 twice, skin 104, then the constant 0x0d
  // 2, the log area, section 260. Eight bytes, and they are byte for byte what the Harmony 525's base
  //    slot 2 holds, `00 20 00 00 07 00 00 08`, on a different architecture. The archive in raw slot
  //    13 of the same container states the log's own record layout, an infrared event carrying a
  //    device and a command and a device selected event, which is a second source with nothing in
  //    common with the byte match. The firmware never seeks it, exactly as arch 14 never seeks base
  //    slot 2.
  2,
  3,
  // 3, the 0xADDF framed clock record, which the container check already verified
  void 0,
  // 4, unread
  4,
  // 5, the infrared database. Eight groups, each `u8 spare; u16 count; u24 record[]`, and a record
  //    is the base layout exactly: the pointer bias of 7, a group count byte, then three block
  //    pointers per group. Its once blocks open with the 50 ms lead in silence section 174 measured
  //    and its held blocks do not, so once and held are in their base positions.
  void 0,
  // 6, unread
  void 0,
  // 7, unread
  void 0,
  // 8, unread
  void 0,
  // 9, unread
  7,
  // 10, the action list table. 171 lists, each `u8 length` then three byte instructions, and the
  //    idiom `xx 00 7f` is section 26's call to another list, which is what the key table holds too.
  void 0,
  // 11, unread
  void 0,
  // 12, unread
  void 0,
  // 13, unread
  void 0,
  // 14, unread
  10,
  // 15, the parameter block. Five groups, each `u8 length` then that many bytes, which is base
  //     slot 15's shape and per architecture by section 44.
  // 16, the number sender, section 262, and the **differential** is what names it rather than a
  //     shape: raw slot 11 is a count of zero in the factory configuration and a count of one in the
  //     programmed one, whose owner put five favourite channels on exactly one device. Its record is
  //     base slot 16's layout byte for byte, fourteen bytes of header then three digit table
  //     pointers, and each table's ten entries call a list that sends a code from the group the same
  //     device's own digits belong to. So the mechanism section 154 measured on arch 12 is unchanged
  //     here, which is not true of every slot on this architecture.
  11,
  void 0,
  // 17, unread
  void 0,
  // 18, unread
  void 0
  // 19, unread
];
var SLOT_MAPS = {
  ...Object.fromEntries(Object.entries(INSERTED_SLOTS).map(([architecture, inserted]) => {
    const sorted = [...inserted].sort((a, b) => a - b);
    return [architecture, Array.from({ length: BASE_SLOT_COUNT }, (_unused, base) => {
      let slot = base;
      for (const at2 of sorted) if (at2 <= slot) slot += 1;
      return slot;
    })];
  })),
  10: ARCH10_SLOT_MAP,
  16: ARCH16_SLOT_MAP
};
function slotMap(architecture) {
  const map = SLOT_MAPS[architecture];
  if (map === void 0) {
    throw new GspmError(`slot alignment not established for architecture ${architecture}`);
  }
  return map;
}
function archSlot(architecture, base) {
  const slot = slotMap(architecture)[base];
  if (slot === void 0) {
    throw new GspmError(`architecture ${architecture} has no base slot ${base}`);
  }
  return slot;
}
var EVENT_MASK = 192;
var SCAN_MASK = 63;
var EVENT_NONE = 0;
var EVENT_RELEASE = 64;
var EVENT_PRESS = 128;
var EVENT_REPEAT = 192;
var EVENT_NAMES = {
  [EVENT_NONE]: "none",
  [EVENT_RELEASE]: "release",
  [EVENT_PRESS]: "press",
  [EVENT_REPEAT]: "repeat"
};
var KeyRecord = class {
  indexInTable;
  eventCode;
  index;
  flags;
  constructor(indexInTable, eventCode, index, flags) {
    this.indexInTable = indexInTable;
    this.eventCode = eventCode;
    this.index = index;
    this.flags = flags;
  }
  /** `EVENT_PRESS`, `EVENT_RELEASE`, `EVENT_REPEAT`, or `EVENT_NONE`. */
  get eventType() {
    return this.eventCode & EVENT_MASK;
  }
  get eventName() {
    return EVENT_NAMES[this.eventType];
  }
  /**
   * The keypad scanner's own linear index, or a virtual event's number. On arch 14 these run 1
   * to 54 within the scanner's range of 1 to 56, one of the three agreements that established
   * this reading.
   */
  get scanCode() {
    return this.eventCode & SCAN_MASK;
  }
  /** False for the handful of codes that carry no event bits at all. */
  get isKeypad() {
    return this.eventType !== EVENT_NONE;
  }
};
var ACTION_LIST_TABLE_SLOT = 10;
var BINDING_SLOT = 8;
var INSTRUCTION_LENGTH = 3;
var Section = class {
  slot;
  address;
  /**
   * The item's leading byte, the one the three byte pointer does not use. Zero in every section
   * of every sample, so its meaning is unestablished rather than known to be padding. Parsed and
   * checked rather than skipped, because reading the item as a four byte pointer instead would
   * turn a nonzero value here into a silently wrong address.
   */
  spare;
  constructor(slot, address, spare = 0) {
    this.slot = slot;
    this.address = address;
    this.spare = spare;
  }
  get isNull() {
    return this.address === 0;
  }
};
var Container = class {
  /** Offset of the cookie within whatever was parsed: an EZHex file, or a flash dump. */
  blobOffset;
  length;
  flashBase;
  endAddr;
  formatRaw;
  pointerCount;
  markerOffset;
  marker;
  family;
  trailerChecksum;
  /** The container itself, cookie through end marker. */
  blob;
  sections;
  /** Which raw slot the architecture record was found in, 1 normally and 0 on arch 10. */
  architectureSlot;
  /** Stated by section slot 1, see `ARCH_RECORD_SLOT`. */
  architecture = void 0;
  /** The u16 beside it, meaning not established. */
  versionWord = void 0;
  /** Slot 0's 0xFEED frame, undefined when absent. */
  frameLength = void 0;
  /** Slot 3's timestamp as `YYYY-MM-DDTHH:MM:SS`, see `CLOCK_RECORD_SLOT`. */
  builtAt = void 0;
  keys = [];
  checks = {};
  constructor(fields) {
    this.blobOffset = fields.blobOffset;
    this.length = fields.length;
    this.flashBase = fields.flashBase;
    this.endAddr = fields.endAddr;
    this.formatRaw = fields.formatRaw;
    this.pointerCount = fields.pointerCount;
    this.markerOffset = fields.markerOffset;
    this.marker = fields.marker;
    this.family = fields.family;
    this.trailerChecksum = fields.trailerChecksum;
    this.blob = fields.blob;
    this.sections = fields.sections;
  }
  get hasKeyTable() {
    return this.family.keyTableAtMarker;
  }
  /**
   * How many bytes slot 0's frame occupies, terminator included.
   *
   * `frameLength` is the field, and for an empty frame the field is **zero**, which is a sentinel
   * meaning `EMPTY_FRAME_LENGTH` and nothing in the type says so. Three call sites decoded it
   * separately and a fourth writing `frameLength + FRAME_END_LENGTH` would get 2 where the answer
   * is 7. Measured before this existed: the frame tiles to the next section on 24 of the 26
   * containers that have one, and the two misses are exactly the two empty frames, so the sentinel
   * was already producing a wrong extent in a probe written to check something else.
   */
  get frameExtent() {
    if (this.frameLength === void 0) return void 0;
    const stated2 = this.frameLength === 0 ? EMPTY_FRAME_LENGTH : this.frameLength;
    return stated2 + FRAME_END_LENGTH;
  }
  /** The pointer count the header states. Section 194, and independent of `pointerCount`. */
  get statedPointerCount() {
    return statedPointerCount(this.formatRaw);
  }
  /**
   * The **legacy label**, kept because every document and sample table here uses it.
   *
   * It splits one byte into nibbles and prints them as major.minor, which reads as a plausible
   * version for `0x14` to `0x17` and as nonsense otherwise: an arch 16 (Harmony 350) container comes
   * out `0.15`, a lower version than a remote five years older. Section 194 read the byte instead and
   * it is the pointer count. Prefer `statedPointerCount`.
   */
  get formatVersion() {
    return `${this.formatRaw >>> 12}.${this.formatRaw >>> 8 & 15}`;
  }
  get allChecksPass() {
    return Object.values(this.checks).every((ok) => ok);
  }
  /**
   * Convert an absolute flash address to an offset within the container blob.
   *
   * Undefined for a NULL pointer and for an address outside the blob. It used to test only
   * `address === 0`, so it was a NULL test wearing a range test's signature: it answered 16515071
   * for a 1.6 MB blob and -16 for an address below the base. Every caller guarded the upper bound
   * and none guarded the lower, so a pointer below the base reached `u8` and `u24` and threw a
   * `BytesError` out of functions typed `| undefined`, which is a crash where the type says
   * "no answer". Nothing in the corpus carries such a pointer; a container whose base came from
   * the marker fallback can.
   */
  blobOffsetOf(address) {
    if (address === 0) return void 0;
    const off = address - this.flashBase;
    if (off < 0 || off >= this.blob.length) return void 0;
    return off;
  }
  /**
   * Convert an absolute flash address to an offset within the file that was parsed.
   *
   * Distinct from `blobOffsetOf` by `blobOffset`, which is non zero whenever the container sits
   * inside something larger: an EZHex file with its XML header, or a flash dump. Conflating the
   * two silently shifts every section by the header length and produces a plausible looking
   * wrong answer rather than an error, which has already cost time here.
   */
  fileOffset(address) {
    const off = this.blobOffsetOf(address);
    return off === void 0 ? void 0 : this.blobOffset + off;
  }
  /**
   * Bytes from this section's start to the next non NULL one, or to the end marker.
   *
   * The header does not state section lengths, so they come from the layout: the non NULL
   * pointers ascend with the slot number in every sample, which the `sections_ascend` check now
   * verifies rather than this comment asserting it. NULL slots have no length.
   *
   * The **last** section's end is the end marker's own position and not the header's `endAddr`,
   * which is the same correction the base got in section 117 and for the same reason: `endAddr` is
   * a declared field, and where a container actually ends is data. They agree on 31 of the 33
   * parseable containers here; on the two that disagree, both damaged reads of one Harmony 890,
   * this used to report the last section 864 and 324 bytes short with nothing saying so. The
   * marker's position is where `end_addr_points_at_end_marker` looks, so the file that fails that
   * check is exactly the file where the two answers differ.
   */
  sectionLength(slot) {
    const section = this.sections[slot];
    if (section === void 0 || section.isNull) return void 0;
    const following = this.sections.slice(slot + 1).filter((s) => !s.isNull);
    const next = following[0];
    const end = this.flashBase + this.blob.length - END_MARKER_LENGTH;
    return (next === void 0 ? end : next.address) - section.address;
  }
  /**
   * Read a section as a count followed by that many three byte flash pointers.
   *
   * Six sections per architecture are arrays of this shape, and they are recognised rather than
   * tabulated: the count is a `u8` or a `u16` and is accepted only when `width + 3 * count`
   * accounts for the section exactly. That test is strict enough to pick out the same six slots
   * in the same six slots per architecture across the corpus and in no others.
   *
   * Returns undefined when the section is not this shape, or when there is no blob to read.
   */
  pointerArray(slot) {
    return this.pointerArrayAt(slot)?.values;
  }
  /**
   * The same read, with the bytes it occupies.
   *
   * `pointerArray` is this with the extent dropped. One implementation rather than two, because
   * the byte accounting of `coverage` needs exactly the width this loop settles on, and a second
   * copy of the width rule would be free to disagree with the first. The same reason there is one
   * opcode table.
   */
  pointerArrayAt(slot, empty = false) {
    const length = this.sectionLength(slot);
    const section = this.sections[slot];
    if (length === void 0 || section === void 0 || this.blob.length === 0) return void 0;
    const off = this.blobOffsetOf(section.address);
    if (off === void 0) return void 0;
    if (empty && (length === 1 || length === 2) && uint(this.blob, off, length) === 0) {
      return { values: [], start: off, length, width: length };
    }
    for (const width of [1, 2]) {
      if (off + width > this.blob.length) continue;
      const count2 = uint(this.blob, off, width);
      if (count2 !== 0 && width + 3 * count2 === length) {
        const base = off + width;
        if (base + 3 * count2 > this.blob.length) continue;
        const values = [];
        for (let k2 = 0; k2 < count2; k2 += 1) values.push(u24(this.blob, base + 3 * k2));
        return { values, start: off, length: width + 3 * count2, width };
      }
    }
    return void 0;
  }
  /** Which slots read as pointer arrays. A per architecture fingerprint in practice. */
  get pointerArraySlots() {
    const out = [];
    for (let i = 0; i < this.sections.length; i += 1) {
      if (this.pointerArray(i) !== void 0) out.push(i);
    }
    return out;
  }
  /**
   * The action list at an absolute flash address: a count, then that many instructions.
   *
   * ```
   * +0x00  u8   count
   *        { u16 operand; u8 opcode }[count]
   * ```
   *
   * Returns undefined when the address is outside the container. Nothing else is validated,
   * because there is nothing to validate against: what makes this reading believable is that
   * consecutive entries of the table sit `1 + 3 * count` apart, which `actionListPacking` checks
   * in aggregate rather than per list.
   */
  actionList(address) {
    const off = this.blobOffsetOf(address);
    if (off === void 0 || this.blob.length === 0 || off < 0 || off >= this.blob.length) {
      return void 0;
    }
    const count2 = u8(this.blob, off);
    const end = off + 1 + INSTRUCTION_LENGTH * count2;
    if (end > this.blob.length) return void 0;
    const out = [];
    for (let k2 = 0; k2 < count2; k2 += 1) {
      out.push({
        operand: u16(this.blob, off + 1 + 3 * k2),
        opcode: u8(this.blob, off + 3 + 3 * k2)
      });
    }
    return out;
  }
  /**
   * Where each instruction of one action list sits in the blob, for a rewriter that pokes a field.
   *
   * **Deliberately immediately below `actionList`, because the two share one rule** and the layout
   * is stated once per method rather than derived twice in different files: a list is a `u8` count
   * then `count` instructions of an operand `u16` and an opcode `u8`. If that rule ever changes,
   * both bodies are on the same screen. `compose.ts` uses this to renumber a state variable, whose
   * index sits either in an opcode byte or in an operand's low byte, section 277.
   *
   * Returns undefined on exactly the conditions `actionList` does, so a caller that has a parsed
   * list has an offset list of the same length.
   */
  actionListSites(address) {
    const off = this.blobOffsetOf(address);
    if (off === void 0 || this.blob.length === 0 || off < 0 || off >= this.blob.length) {
      return void 0;
    }
    const count2 = u8(this.blob, off);
    const end = off + 1 + INSTRUCTION_LENGTH * count2;
    if (end > this.blob.length) return void 0;
    const out = [];
    for (let k2 = 0; k2 < count2; k2 += 1) {
      out.push({ operandAt: off + 1 + INSTRUCTION_LENGTH * k2, opcodeAt: off + 3 + INSTRUCTION_LENGTH * k2 });
    }
    return out;
  }
  /** Every action list the table at base slot 10 addresses, in table order. */
  actionLists() {
    if (this.architecture === void 0) return void 0;
    let slot;
    try {
      slot = archSlot(this.architecture, ACTION_LIST_TABLE_SLOT);
    } catch (error) {
      if (error instanceof GspmError) return void 0;
      throw error;
    }
    const table = slot < this.sections.length ? this.pointerArray(slot) : void 0;
    if (table === void 0) return void 0;
    const lists = table.map((a) => this.actionList(a));
    if (lists.some((l) => l === void 0)) return void 0;
    return lists;
  }
  /**
   * How many consecutive table entries sit exactly `1 + 3 * count` apart, and of how many.
   *
   * This is the check that carries the whole reading: the addresses come from the pointer table
   * and the counts come from the lists themselves, so agreement between them is two unrelated
   * parts of the file telling the same story. Across the corpus it holds for all but exactly four
   * pairs per config, and those four are the boundaries between the runs the lists are packed
   * into.
   */
  actionListPacking() {
    if (this.architecture === void 0) throw new GspmError("architecture not stated");
    const table = this.pointerArray(archSlot(this.architecture, ACTION_LIST_TABLE_SLOT));
    if (table === void 0) throw new GspmError("no action list table to measure");
    let fit = 0;
    for (let k2 = 0; k2 < table.length - 1; k2 += 1) {
      const off = this.blobOffsetOf(table[k2]);
      if (off === void 0) continue;
      const count2 = u8(this.blob, off);
      if (table[k2 + 1] - table[k2] === 1 + INSTRUCTION_LENGTH * count2) {
        fit += 1;
      }
    }
    return [fit, Math.max(0, table.length - 1)];
  }
};
function findMagic(data) {
  let best;
  for (const family of FAMILIES) {
    const off = indexOf(data, bytesOf(family.magic));
    if (off < 0) continue;
    if (best === void 0 || off < best.offset) best = { family, offset: off };
  }
  if (best === void 0) {
    throw new GspmError(
      `no known container magic found (looked for ${FAMILIES.map((f) => f.magic).join(", ")})`
    );
  }
  return best;
}
function findMarker(blob) {
  const limit = Math.min(blob.length - 4, MARKER_SEARCH_LIMIT);
  for (let off = HEADER_PTR_OFFSET + 4; off < limit; off += 1) {
    if (blob[off - 3] !== 0 || blob[off - 2] !== 0 || blob[off - 1] !== 0) continue;
    let allUpper = true;
    for (let i = 0; i < 4; i += 1) {
      const c = blob[off + i];
      if (c < 65 || c > 90) {
        allUpper = false;
        break;
      }
    }
    if (allUpper) return off;
  }
  throw new GspmError("no four letter marker found after the pointer table");
}
function frameLength(blob, off) {
  if (!matchesAt(blob, off, FRAME_COOKIE)) return void 0;
  const length = u24(blob, off + 2);
  if (length === 0) {
    return matchesAt(blob, off + EMPTY_FRAME_LENGTH, FRAME_END) ? 0 : void 0;
  }
  if (!matchesAt(blob, off + length, FRAME_END)) return void 0;
  return length;
}
function clockRecord(blob, off) {
  if (!matchesAt(blob, off, CLOCK_COOKIE)) return void 0;
  if (!matchesAt(blob, off + 9, CLOCK_END)) return void 0;
  const second = u8(blob, off + 2);
  const minute = u8(blob, off + 3);
  const hour = u8(blob, off + 4);
  const stored = u8(blob, off + 5);
  const dow = u8(blob, off + 6);
  const month = u8(blob, off + 7);
  const yearOffset = u8(blob, off + 8);
  const year = CLOCK_FIRST_YEAR + yearOffset;
  if (month > 11 || hour > 23 || minute > 59 || second > 59) return void 0;
  if (stored > clockLastDayIndex(month, yearOffset)) return void 0;
  const day = stored + 1;
  const date = new Date(Date.UTC(year, month, day));
  if (date.getUTCMonth() !== month || date.getUTCDate() !== day) return void 0;
  if (date.getUTCDay() !== dow) return void 0;
  return timestampOf(year, month + 1, day, hour, minute, second);
}
function timestampOf(year, month, day, hour, minute, second) {
  const p = (n2, w = 2) => String(n2).padStart(w, "0");
  return `${p(year, 4)}-${p(month)}-${p(day)}T${p(hour)}:${p(minute)}:${p(second)}`;
}
function findClockRecords(blob) {
  const out = [];
  for (let off = indexOf(blob, CLOCK_COOKIE); off >= 0 && off + 11 <= blob.length; off = indexOf(blob, CLOCK_COOKIE, off + 1)) {
    if (clockRecord(blob, off) !== void 0) out.push(off);
  }
  return out;
}
var FLASH_BASE_ALIGNMENT = 4096;
function recoverFlashBase(blob, addresses) {
  const clocks = findClockRecords(blob);
  if (clocks.length !== 1) return void 0;
  const clockOff = clocks[0];
  const candidates = /* @__PURE__ */ new Set();
  for (const address of addresses) {
    if (!address) continue;
    const base = address - clockOff;
    if (base < 0 || base % FLASH_BASE_ALIGNMENT !== 0) continue;
    if (addresses.every((a) => !a || a - base >= 0 && a - base < blob.length)) {
      candidates.add(base);
    }
  }
  return candidates.size === 1 ? [...candidates][0] : void 0;
}
var TIMESTAMP = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})$/;
function clockRecordFields(builtAt) {
  const parts = TIMESTAMP.exec(builtAt);
  if (parts === null) return void 0;
  const [year, month, day, hour, minute, second] = parts.slice(1).map(Number);
  if (year < CLOCK_FIRST_YEAR || year > CLOCK_LAST_YEAR) return void 0;
  if (month < 1 || month > 12 || day < 1) return void 0;
  if (hour > 23 || minute > 59 || second > 59) return void 0;
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return void 0;
  if (day - 1 > clockLastDayIndex(month - 1, year - CLOCK_FIRST_YEAR)) return void 0;
  return new Uint8Array([
    second,
    minute,
    hour,
    day - 1,
    date.getUTCDay(),
    month - 1,
    year - CLOCK_FIRST_YEAR
  ]);
}
function containerExtent(data) {
  const { family, offset: start } = findMagic(data);
  const endMarker = indexOf(data, bytesOf(family.endMarker), start);
  if (endMarker < 0) {
    throw new GspmError(`no ${family.endMarker} end marker found after ${family.magic}`);
  }
  return { family, start, blob: new Uint8Array(data.buffer, data.byteOffset + start, endMarker + 4 - start) };
}
function parse(data) {
  const { family, start, blob } = containerExtent(data);
  if (blob.length < MINIMUM_HEADER_LENGTH) {
    throw new GspmError(`blob too short to hold a header: ${blob.length} bytes`);
  }
  const endAddr = u32(blob, 4);
  const formatRaw = u32(blob, 8);
  const markerOffset = findMarker(blob);
  const pointerCount = Math.floor((markerOffset - SECTION_TABLE_OFFSET) / SECTION_ITEM_SIZE);
  if (pointerCount < 1) throw new GspmError(`implausible pointer count ${pointerCount}`);
  const sections = [];
  for (let i = 0; i < pointerCount; i += 1) {
    const item = SECTION_TABLE_OFFSET + SECTION_ITEM_SIZE * i;
    sections.push(new Section(i, u24(blob, item + 1), u8(blob, item)));
  }
  const flashBase = recoverFlashBase(blob, sections.map((s) => s.address)) ?? // `blob` ends four bytes past the end marker, so the marker's own offset is that less four.
  endAddr - (blob.length - END_MARKER_LENGTH);
  const container = new Container({
    blobOffset: start,
    length: blob.length,
    flashBase,
    endAddr,
    formatRaw,
    pointerCount,
    markerOffset,
    marker: ascii(blob, markerOffset, 4),
    family,
    trailerChecksum: u16(blob, blob.length - TRAILER_CHECKSUM_OFFSET),
    blob,
    sections
  });
  const slot0 = sections[0]?.address ?? 0;
  if (slot0 !== 0) {
    const off = slot0 - flashBase;
    if (off >= 0 && off < blob.length) container.frameLength = frameLength(blob, off);
  }
  for (const slot of [ARCH_RECORD_SLOT, ARCH_RECORD_FALLBACK_SLOT]) {
    if (container.architecture !== void 0) break;
    const archSection = sections[slot];
    if (archSection === void 0) continue;
    const o = archSection.address !== 0 ? archSection.address - flashBase : -1;
    const room = container.sectionLength(slot) ?? 0;
    if (o < 0 || o + archRecordExtent(room) > blob.length) continue;
    const doubled = room >= 2 && u8(blob, o) === u8(blob, o + 1);
    if (slot === ARCH_RECORD_FALLBACK_SLOT) {
      if (!doubled || room !== ARCH_RECORD_LENGTH) continue;
      if (u8(blob, o + 3) !== ARCH_RECORD_CONSTANT) continue;
      container.architecture = u8(blob, o);
      container.versionWord = u16(blob, o + 2);
      container.architectureSlot = slot;
      continue;
    }
    if (doubled) {
      container.architecture = u8(blob, o);
      container.architectureSlot = slot;
    }
    if (room >= ARCH_VERSION_WORD_END) container.versionWord = u16(blob, o + 2);
  }
  const clockSlot = container.architecture === void 0 ? CLOCK_RECORD_SLOT : SLOT_MAPS[container.architecture]?.[CLOCK_RECORD_SLOT] ?? CLOCK_RECORD_SLOT;
  const clockSection = sections[clockSlot];
  if (clockSection !== void 0) {
    const o = clockSection.address !== 0 ? clockSection.address - flashBase : -1;
    if (o >= 0 && o + CLOCK_RECORD_LENGTH <= blob.length) {
      container.builtAt = clockRecord(blob, o);
    }
  }
  const endOff = endAddr - flashBase;
  container.checks = {
    // A real check since the base stopped coming out of the marker's position. It asks whether the
    // end the header declares is where the end marker actually is, and it fails on
    // `H890-Bedroom-2`, whose header describes a container 864 bytes shorter than the body behind
    // it. Under the old circular reading it could not fail on any input at all.
    end_addr_points_at_end_marker: matchesAt(blob, endOff, bytesOf(family.endMarker)),
    // The one thing about a **fallback** base that can fail, and the reason it is a check rather
    // than an assumption: when the clock anchor refuses, the base comes from the marker's own
    // position, and then the check above passes by construction. Three Harmony 890 reads take that
    // path and every one of them lands off a block boundary. A container is written at the start
    // of a flash block, so an unaligned base is not a base. `recoverFlashBase`, section 122.
    flash_base_is_block_aligned: flashBase % FLASH_BASE_ALIGNMENT === 0,
    // Both halves of the format word are read, because the version only uses the top two nibbles
    // and nothing said the rest is zero. It is, in all 33 parseable containers, and without this
    // a `formatRaw` of 0x00011600 would render as "17.6" rather than being refused.
    format_high_half_is_zero: formatRaw >>> 16 === 0,
    // The table has to end exactly where the marker begins, which fails if the marker offset is
    // not congruent to the table start. This is the check that would have caught the off by one
    // had it existed: under the old derivation the table stopped three bytes short.
    section_table_ends_at_the_marker: SECTION_TABLE_OFFSET + SECTION_ITEM_SIZE * pointerCount === markerOffset,
    last_section_is_null: sections[sections.length - 1]?.isNull === true,
    section_spare_bytes_are_zero: sections.every((s) => s.spare === 0),
    marker_as_expected_for_family: container.marker === family.headerMarker,
    // Two independent fields: the count comes from where the marker sits, the stated count from the
    // header word. Nothing derives one from the other, which is what makes this a check.
    format_states_the_pointer_count: statedPointerCount(formatRaw) === pointerCount,
    sections_within_blob: sections.every(
      (s) => s.isNull || s.address - flashBase >= 0 && s.address - flashBase < blob.length
    ),
    // `sectionLength` is the distance to the next non NULL pointer, so it silently returns a
    // negative if they ever stop ascending, and `pointerArrayAt` then reports "not a pointer
    // array" rather than refusing. The ascent was stated as a precondition in a comment and
    // checked by nothing; it holds on all 33 parseable containers.
    sections_ascend: (() => {
      let previous = 0;
      for (const s of sections) {
        if (s.isNull) continue;
        if (s.address < previous) return false;
        previous = s.address;
      }
      return true;
    })(),
    slot0_is_a_feed_frame: container.frameLength !== void 0,
    slot1_states_the_architecture: container.architecture !== void 0,
    // Passing this means the stored day of week agrees with the date, so it is a closure and not
    // just a shape match. **Both records are located through the slot mapping now**: this comment
    // used to say slots 1 and 3 sit below the first insertion at 8 so a base slot number indexes
    // them directly, which was true of the four architectures established at the time and is false
    // on arch 10, where they are raw slots 0 and 4. Section 183.
    slot3_is_a_timestamp: container.builtAt !== void 0,
    // The one check a writer cannot skip: the remote refuses a config whose trailer checksum does
    // not recompute, so this is the boot validator's own test run here.
    trailer_checksum_recomputes: trailerChecksum(blob) === container.trailerChecksum
  };
  if (family.keyTableAtMarker) {
    const count2 = u8(blob, markerOffset + 4);
    for (let k2 = 0; k2 < count2; k2 += 1) {
      const o = markerOffset + 5 + 4 * k2;
      if (o + 4 > blob.length) break;
      container.keys.push(new KeyRecord(k2, u8(blob, o), u16(blob, o + 1), u8(blob, o + 3)));
    }
    container.checks["key_table_is_complete"] = container.keys.length === count2;
  }
  return container;
}

// packages/codec/src/valuemap.ts
var VALUE_MAP_SLOT = 14;
var VALUE_MAP_COUNT_WIDTH = { 8: 1, 9: 1, 12: 1, 14: 2 };
var VALUE_MAP_SECTION_COUNT_WIDTH = 1;
var VALUE_MAP_KEY_WIDTH = 2;
var VALUE_MAP_RANGE_BYTES = 7;
function countedPointers(c, slot, width) {
  const section = c.sections[slot];
  if (section === void 0 || section.isNull || c.blob.length === 0) return void 0;
  const off = c.blobOffsetOf(section.address);
  if (off === void 0 || off + width > c.blob.length) return void 0;
  const count2 = uint(c.blob, off, width);
  const end = off + width + 3 * count2;
  if (end > c.blob.length) return void 0;
  const values = [];
  for (let k2 = 0; k2 < count2; k2 += 1) values.push(u24(c.blob, off + width + 3 * k2));
  return { values, start: off, length: width + 3 * count2 };
}
function valueMaps(c) {
  if (c.architecture === void 0) return void 0;
  const counter = VALUE_MAP_COUNT_WIDTH[c.architecture];
  if (counter === void 0) return void 0;
  let slot;
  try {
    slot = archSlot(c.architecture, VALUE_MAP_SLOT);
  } catch (error) {
    if (error instanceof GspmError) return void 0;
    throw error;
  }
  if (slot >= c.sections.length) return void 0;
  const header = countedPointers(c, slot, VALUE_MAP_SECTION_COUNT_WIDTH);
  if (header === void 0) return void 0;
  const stride = VALUE_MAP_KEY_WIDTH + 3;
  const out = [];
  for (const address of header.values) {
    const off = c.blobOffsetOf(address);
    if (off === void 0 || off + 1 + counter > c.blob.length) return void 0;
    const count2 = uint(c.blob, off + 1, counter);
    const base = off + 1 + counter;
    if (base + stride * count2 >= c.blob.length) return void 0;
    const entries = [];
    for (let k2 = 0; k2 < count2; k2 += 1) {
      const p = base + stride * k2;
      entries.push([u16(c.blob, p), u24(c.blob, p + 2)]);
    }
    const spans = base + stride * count2;
    const spanCount = u8(c.blob, spans);
    if (spans + 1 + VALUE_MAP_RANGE_BYTES * spanCount > c.blob.length) return void 0;
    const ranges = [];
    for (let k2 = 0; k2 < spanCount; k2 += 1) {
      const p = spans + 1 + VALUE_MAP_RANGE_BYTES * k2;
      ranges.push([u16(c.blob, p), u16(c.blob, p + 2), u24(c.blob, p + 4)]);
    }
    out.push({
      address,
      entries,
      ranges,
      length: 2 + counter + stride * count2 + VALUE_MAP_RANGE_BYTES * spanCount
    });
  }
  return out;
}

// packages/codec/src/sections.ts
var EVENT_MAP_SLOT = 4;
var MODE_TABLE_SLOT = 6;
var HANDLER_TABLE_SLOT = 9;
var STATE_TABLE_SLOT = 13;
var MODE_PROGRAM_ARCHITECTURES = /* @__PURE__ */ new Set([8, 9, 10, 12, 14]);
var MODE_PAGE_LEAD_ARCHITECTURES = /* @__PURE__ */ new Set([12]);
var MODE_PAGE_POINTERS = 6;
var MODE_ENTRY_HEADER = 6;
function sectionStart(c, base) {
  if (c.architecture === void 0) return void 0;
  let slot;
  try {
    slot = archSlot(c.architecture, base);
  } catch (error) {
    if (error instanceof GspmError) return void 0;
    throw error;
  }
  const section = c.sections[slot];
  if (section === void 0 || section.isNull) return void 0;
  return c.blobOffsetOf(section.address);
}
function eventMap(c) {
  const off = sectionStart(c, EVENT_MAP_SLOT);
  if (off === void 0 || off + 5 > c.blob.length) return void 0;
  const count2 = u16(c.blob, off + 3);
  const length = 5 + 4 * count2;
  if (off + length > c.blob.length) return void 0;
  const entries = /* @__PURE__ */ new Map();
  for (let k2 = 0; k2 < count2; k2 += 1) {
    const p = off + 5 + 4 * k2;
    entries.set(u8(c.blob, p), u24(c.blob, p + 1));
  }
  return { fallback: u24(c.blob, off), entries, length, start: off };
}
var LOG_AREA_SLOT = 2;
var LOG_AREA_WIDE_ARCHITECTURES = /* @__PURE__ */ new Set([12]);
function logArea(c) {
  const off = sectionStart(c, LOG_AREA_SLOT);
  if (off === void 0 || c.architecture === void 0) return void 0;
  const wide = LOG_AREA_WIDE_ARCHITECTURES.has(c.architecture);
  const width = wide ? 3 : 2;
  const length = width + 6;
  if (off + length > c.blob.length) return void 0;
  return {
    capacity: wide ? u24(c.blob, off) : u16(c.blob, off),
    start: u24(c.blob, off + width),
    limit: u24(c.blob, off + width + 3),
    length
  };
}
function modeTable(c) {
  const off = sectionStart(c, MODE_TABLE_SLOT);
  if (off === void 0 || off + 3 > c.blob.length) return void 0;
  const count2 = u24(c.blob, off);
  const length = 3 + 3 * count2;
  if (off + length > c.blob.length) return void 0;
  const addresses = [];
  for (let p = off + 3; p < off + length; p += 3) addresses.push(u24(c.blob, p));
  return { addresses, start: off, length };
}
function handlerSets(c) {
  const off = sectionStart(c, HANDLER_TABLE_SLOT);
  if (off === void 0 || off + 1 > c.blob.length) return void 0;
  const count2 = u8(c.blob, off);
  const length = 1 + 3 * count2;
  if (off + length > c.blob.length) return void 0;
  const addresses = [];
  for (let p = off + 1; p < off + length; p += 3) addresses.push(u24(c.blob, p));
  return { addresses, start: off, length };
}
var StateTableError = class extends Error {
};
function assertStateTableConsistent(c) {
  const t = stateTable(c);
  if (t === void 0) return;
  if (t.narrow + t.wide !== t.count) {
    throw new StateTableError(
      `base slot 13 says ${t.count} state variables and splits them ${t.narrow} narrow and ${t.wide} wide, which is ${t.narrow + t.wide}: the firmware sizes the storage from the split, so variables ${t.narrow + t.wide} to ${t.count - 1} are seeded and then overwritten with 0xFE at every boot`
    );
  }
  if (t.narrowAgain !== t.narrow) {
    throw new StateTableError(
      `base slot 13 states its narrow count twice and the two disagree, ${t.narrow} and ${t.narrowAgain}; what reads the second is unestablished, so they are kept equal`
    );
  }
}
var STATE_TABLE_HEADER = 8;
function stateTable(c) {
  const off = sectionStart(c, STATE_TABLE_SLOT);
  if (off === void 0 || off + STATE_TABLE_HEADER > c.blob.length) return void 0;
  const count2 = u16(c.blob, off);
  const length = STATE_TABLE_HEADER + 3 * count2;
  if (off + length > c.blob.length) return void 0;
  const entries = [];
  for (let p = off + STATE_TABLE_HEADER; p < off + length; p += 3) entries.push(u24(c.blob, p));
  return {
    count: count2,
    narrow: u16(c.blob, off + 2),
    wide: u16(c.blob, off + 4),
    narrowAgain: u16(c.blob, off + 6),
    entries,
    start: off,
    length
  };
}
var STATE_RECORD_HEADER = 7;
var STATE_VALUE_LENGTH = 8;
var CLOCK_STATE_MAXIMA = [59, 59, 23, 30, 6, 11];
var CLOCK_DAY_INDEX = 3;
function stateRecords(c) {
  const table = stateTable(c);
  if (table === void 0) return void 0;
  const records = [];
  for (const address of table.entries) {
    const off = c.blobOffsetOf(address);
    if (off === void 0 || off + STATE_RECORD_HEADER > c.blob.length) continue;
    const count2 = u16(c.blob, off + 4);
    const length = STATE_RECORD_HEADER + STATE_VALUE_LENGTH * count2;
    const values = [];
    if (off + length <= c.blob.length) {
      for (let k2 = 0; k2 < count2; k2 += 1) {
        const at2 = off + STATE_RECORD_HEADER + STATE_VALUE_LENGTH * k2;
        values.push({
          start: at2,
          from: u16(c.blob, at2 + 1) << 16 >> 16,
          to: u16(c.blob, at2 + 3) << 16 >> 16,
          operand: u16(c.blob, at2 + 5),
          opcode: u8(c.blob, at2 + 7)
        });
      }
    }
    records.push({
      address,
      count: count2,
      second: u16(c.blob, off + 2),
      first: u16(c.blob, off),
      values,
      length
    });
  }
  return records;
}
function modeRecords(c) {
  const table = modeTable(c);
  if (table === void 0) return void 0;
  const lead = c.architecture !== void 0 && MODE_PAGE_LEAD_ARCHITECTURES.has(c.architecture);
  const pageLength = MODE_PAGE_POINTERS + (lead ? 1 : 0);
  const out = [];
  for (const address of table.addresses) {
    const off = c.blobOffsetOf(address);
    if (off === void 0 || off + MODE_ENTRY_HEADER > c.blob.length) return void 0;
    const start = u24(c.blob, off + 1);
    const startOff = c.blobOffsetOf(start);
    if (startOff === void 0 || startOff >= off) return void 0;
    const list = taggedList(c, start);
    if (list === void 0) return void 0;
    const pageCount = u16(c.blob, off + 4);
    const entryLength = MODE_ENTRY_HEADER + 3 * pageCount;
    if (off + entryLength > c.blob.length) return void 0;
    const pages = [];
    for (let k2 = 0; k2 < pageCount; k2 += 1) {
      const page = u24(c.blob, off + MODE_ENTRY_HEADER + 3 * k2);
      const pageOff = c.blobOffsetOf(page);
      if (pageOff === void 0 || pageOff + pageLength > c.blob.length) return void 0;
      pages.push({
        address: page,
        lead: lead ? u8(c.blob, pageOff) : void 0,
        list: u24(c.blob, pageOff + (lead ? 1 : 0)),
        program: u24(c.blob, pageOff + (lead ? 1 : 0) + 3),
        length: pageLength
      });
    }
    out.push({
      address,
      start,
      kind: u8(c.blob, off),
      entries: list.entries,
      length: list.length,
      pageCount,
      pages,
      entryLength
    });
  }
  return out;
}
function modePages(c) {
  return (modeRecords(c) ?? []).flatMap((record) => record.pages);
}
function taggedListPools(c) {
  const records = modeRecords(c);
  if (records === void 0) return [];
  const offsetOf = (address) => c.blobOffsetOf(address);
  const inside = (offset) => offset !== void 0 && offset >= 0 && offset < c.blob.length;
  const bounds = /* @__PURE__ */ new Set();
  const note = (offset) => {
    if (inside(offset)) bounds.add(offset);
  };
  for (const record of records) {
    note(offsetOf(record.start));
    note(offsetOf(record.address));
    for (const page of record.pages) {
      note(offsetOf(page.address));
      note(offsetOf(page.list));
      note(offsetOf(page.program));
    }
  }
  for (const address of modeTable(c)?.addresses ?? []) note(offsetOf(address));
  for (const base of [10, 11]) {
    if (c.architecture === void 0) break;
    let slot;
    try {
      slot = archSlot(c.architecture, base);
    } catch (error) {
      if (error instanceof GspmError) continue;
      throw error;
    }
    for (const address of c.pointerArray(slot) ?? []) note(offsetOf(address));
  }
  const ordered = [...bounds].sort((a, b) => a - b);
  const sets = (handlerSets(c)?.addresses ?? []).map(offsetOf).filter((offset) => offset !== void 0);
  const pools = [];
  for (const record of records) {
    const entry = offsetOf(record.address);
    if (entry === void 0) continue;
    const start = entry + record.entryLength;
    const end = ordered.find((offset) => offset > start);
    if (end === void 0) continue;
    const lists = [];
    const starts = /* @__PURE__ */ new Set();
    let at2 = start;
    while (at2 < end) {
      const extent = taggedListExtent(c.blob, at2);
      if (extent === void 0) break;
      const { length } = extent;
      if (length <= 0 || at2 + length > end) break;
      lists.push({ start: at2, length });
      starts.add(at2);
      at2 += length;
    }
    if (at2 !== end) continue;
    const held = sets.filter((offset) => offset >= start && offset < end);
    if (held.length === 0 || !held.every((offset) => starts.has(offset))) continue;
    pools.push({ start, end, lists });
  }
  return pools;
}
var ACTION_LIST_INDEX_OPCODE = 127;
function modeProgramRoots(c) {
  if (c.architecture === void 0 || !MODE_PROGRAM_ARCHITECTURES.has(c.architecture)) return [];
  return (modeRecords(c) ?? []).map((record) => record.start + record.length);
}
function taggedListExtent(blob, at2) {
  if (at2 < 0 || at2 >= blob.length) return void 0;
  const first = u8(blob, at2);
  const wide = first === 0;
  if (wide && at2 + 2 > blob.length) return void 0;
  const count2 = wide ? u8(blob, at2 + 1) : first;
  const length = (wide ? 2 : 1) + (wide ? 5 : 4) * count2;
  return { wide, count: count2, length };
}
function taggedList(c, address) {
  const off = c.blobOffsetOf(address);
  if (off === void 0) return void 0;
  const extent = taggedListExtent(c.blob, off);
  if (extent === void 0) return void 0;
  const { wide, count: count2, length } = extent;
  const base = wide ? off + 2 : off + 1;
  const stride = wide ? 5 : 4;
  if (off + length > c.blob.length) return void 0;
  const entries = [];
  for (let k2 = 0; k2 < count2; k2 += 1) {
    const p = base + stride * k2;
    const at2 = p + stride - 3;
    entries.push({
      flags: wide ? u8(c.blob, p) : void 0,
      tag: wide ? u8(c.blob, p + 1) : u8(c.blob, p),
      operand: u16(c.blob, at2),
      opcode: u8(c.blob, at2 + 2)
    });
  }
  return { entries, start: off, length, wide };
}

// packages/codec/src/tables.ts
var TIMER_SLOT = 12;
var TIMER_RECORD_LENGTH = 7;
var PARAMETER_SLOT = 15;
var TOUCH_MAP_SLOT = 17;
var TOUCH_MAP_ARCHITECTURE = 12;
var TOUCH_AREA_LENGTH = 12;
var TOUCH_AREA_SELF_AT = 9;
var NUMBER_SENDER_SLOT = 16;
var NUMBER_SENDER_DIGIT_TABLES = [14, 17, 20];
var NUMBER_SENDER_DIGITS = 10;
var NUMBER_SENDER_RECORD_LENGTH = 23;
var NUMBER_SENDER_TABLE_LENGTH = 3 * NUMBER_SENDER_DIGITS;
function slotOf(c, base) {
  if (c.architecture === void 0) return void 0;
  try {
    return archSlot(c.architecture, base);
  } catch (error) {
    if (error instanceof GspmError) return void 0;
    throw error;
  }
}
function timers(c) {
  const slot = slotOf(c, TIMER_SLOT);
  if (slot === void 0) return void 0;
  const table = countedPointers(c, slot, 1);
  if (table === void 0) return void 0;
  const records = [];
  for (const address of table.values) {
    const off = c.blobOffsetOf(address);
    if (off === void 0 || off + TIMER_RECORD_LENGTH > c.blob.length) return void 0;
    records.push({
      address,
      kind: u8(c.blob, off),
      duration: u24(c.blob, off + 1),
      instruction: { operand: u16(c.blob, off + 4), opcode: u8(c.blob, off + 6) }
    });
  }
  return { records, start: table.start, length: table.length };
}
function numberSenders(c) {
  const slot = slotOf(c, NUMBER_SENDER_SLOT);
  if (slot === void 0) return void 0;
  const table = countedPointers(c, slot, 1);
  if (table === void 0) return void 0;
  const records = [];
  for (const address of table.values) {
    const off = c.blobOffsetOf(address);
    if (off === void 0 || off + NUMBER_SENDER_RECORD_LENGTH > c.blob.length) return void 0;
    const tables = [];
    for (const at2 of NUMBER_SENDER_DIGIT_TABLES) {
      const target = c.blobOffsetOf(u24(c.blob, off + at2));
      if (target === void 0 || target + NUMBER_SENDER_TABLE_LENGTH > c.blob.length) return void 0;
      const instructions = [];
      for (let d = 0; d < NUMBER_SENDER_DIGITS; d += 1) {
        instructions.push({
          operand: u16(c.blob, target + 3 * d),
          opcode: u8(c.blob, target + 3 * d + 2)
        });
      }
      tables.push({ address: u24(c.blob, off + at2), instructions });
    }
    records.push({
      address,
      flags: u8(c.blob, off),
      base: u24(c.blob, off + 1),
      digits: u8(c.blob, off + 4),
      prologue: { operand: u16(c.blob, off + 5), opcode: u8(c.blob, off + 7) },
      epilogue: { operand: u16(c.blob, off + 8), opcode: u8(c.blob, off + 10) },
      prefix: { operand: u16(c.blob, off + 11), opcode: u8(c.blob, off + 13) },
      tables
    });
  }
  return { records, start: table.start, length: table.length };
}
var PARAMETER_BODY_ARCHITECTURES = /* @__PURE__ */ new Set([8, 9, 12, 14]);
function parameterGroups(c) {
  if (c.architecture === void 0) return void 0;
  if (!PARAMETER_BODY_ARCHITECTURES.has(c.architecture)) return void 0;
  const slot = slotOf(c, PARAMETER_SLOT);
  if (slot === void 0 || slot >= c.sections.length) return void 0;
  const section = c.sections[slot];
  if (section === void 0 || section.isNull) return void 0;
  const addresses = c.pointerArray(slot);
  if (addresses === void 0) return void 0;
  const out = [];
  for (const address of addresses) {
    const off = c.blobOffsetOf(address);
    if (off === void 0 || off >= c.blob.length) return void 0;
    const entries = u8(c.blob, off);
    if (off + 1 + 2 * entries > c.blob.length) return void 0;
    const values = [];
    for (let i = 0; i < entries; i += 1) values.push(u16(c.blob, off + 1 + 2 * i));
    out.push({ address, values, length: 1 + 2 * entries });
  }
  return out;
}
var LIGHT_BAND_GROUP = 9;
var LIGHT_BAND_PAIR_AT = 12;
var LIGHT_BAND_PAIR_LENGTH = 4;
var LIGHT_BAND_FIELDS_AT = 16;
var LIGHT_BAND_FIELDS_LENGTH = 8;
var LIGHT_BAND_ARCHITECTURES = /* @__PURE__ */ new Set([12]);
function lightBandExtras(c) {
  if (c.architecture === void 0 || !LIGHT_BAND_ARCHITECTURES.has(c.architecture)) return void 0;
  const groups = parameterGroups(c);
  const group = groups?.[LIGHT_BAND_GROUP];
  if (group === void 0) return void 0;
  const body2 = c.blobOffsetOf(group.address);
  if (body2 === void 0) return void 0;
  const cursor = body2 + 1;
  const end = cursor + LIGHT_BAND_FIELDS_AT + LIGHT_BAND_FIELDS_LENGTH;
  if (end > c.blob.length) return void 0;
  const pairAt = cursor + LIGHT_BAND_PAIR_AT;
  const fieldsAt = cursor + LIGHT_BAND_FIELDS_AT;
  return {
    pair: {
      address: group.address + 1 + LIGHT_BAND_PAIR_AT,
      length: LIGHT_BAND_PAIR_LENGTH,
      values: [u16(c.blob, pairAt), u16(c.blob, pairAt + 2)]
    },
    fields: {
      address: group.address + 1 + LIGHT_BAND_FIELDS_AT,
      length: LIGHT_BAND_FIELDS_LENGTH,
      bytes: [...c.blob.slice(fieldsAt, fieldsAt + LIGHT_BAND_FIELDS_LENGTH)]
    }
  };
}
function touchMapStart(c) {
  const slot = slotOf(c, TOUCH_MAP_SLOT);
  if (slot === void 0) return void 0;
  const section = c.sections[slot];
  if (section === void 0 || section.address === 0) return void 0;
  return c.blobOffsetOf(section.address);
}
function touchPages(c) {
  if (c.architecture !== TOUCH_MAP_ARCHITECTURE) return void 0;
  const slot = slotOf(c, TOUCH_MAP_SLOT);
  if (slot === void 0) return void 0;
  const table = countedPointers(c, slot, 1);
  if (table === void 0) return void 0;
  const pages = [];
  for (const address of table.values) {
    const off = c.blobOffsetOf(address);
    if (off === void 0 || off >= c.blob.length) return void 0;
    const count2 = u8(c.blob, off);
    if (off + 1 + 3 * count2 > c.blob.length) return void 0;
    const areas = [];
    for (let k2 = 0; k2 < count2; k2 += 1) {
      const at2 = u24(c.blob, off + 1 + 3 * k2);
      const p = c.blobOffsetOf(at2);
      if (p === void 0 || p + TOUCH_AREA_LENGTH > c.blob.length) return void 0;
      if (u24(c.blob, p + TOUCH_AREA_SELF_AT) !== at2) return void 0;
      areas.push({
        x: u16(c.blob, p),
        width: u16(c.blob, p + 2),
        y: u16(c.blob, p + 4),
        height: u16(c.blob, p + 6),
        code: u8(c.blob, p + 8),
        self: u24(c.blob, p + TOUCH_AREA_SELF_AT),
        address: at2
      });
    }
    pages.push({ address, areas, start: off, length: 1 + 3 * count2 });
  }
  return { records: pages, start: table.start, length: table.length };
}

// packages/codec/src/screen.ts
var SCREEN_TABLE_SLOT = 11;
var SCREEN_FIXED_OPERANDS = {
  1: 6,
  2: 5,
  3: 9,
  4: 5,
  16: 1,
  17: 3,
  20: 3,
  21: 4,
  // Arch 12 only and takes **no** operand: its handler at `0x29640` on the Harmony One 3.4 image
  // makes no read call at all, where every other handler calls its own reader. That one entry is
  // what unblocked arch 12's mode programs. `docs/findings.md` section 54.
  23: 0
};
var SCREEN_END = 0;
var SCREEN_TEXT_INLINE = 5;
var SCREEN_SWITCH_NARROW = 18;
var SCREEN_SWITCH_WIDE = 19;
var SCREEN_JUMP = 20;
var SCREEN_CALL = 22;
var SCREEN_OPERANDS_BY_ARCHITECTURE = {
  9: { 22: 1 },
  // Arch 10 (Harmony 890 and 895) takes three, like arch 12, section 185. **Measured per program and
  // not off the coverage percentage**, which prefers the wrong answer: every unclaimed run that a mode
  // page's `program` field points at decodes and lands exactly on the run's own end under three, 49 of
  // 49 on the Harmony 890 and 34 of 34 on the Harmony 895, where one and two manage 0 and 1 between
  // them. The run's extent comes from the byte accounting and the decode from this table, so the two
  // ends of that closure share nothing.
  10: { 22: 3 },
  12: { 22: 3 }
};
var SCREEN_CALL_TARGET_ARCHITECTURES = /* @__PURE__ */ new Set([12]);
function transfers(instruction) {
  return instruction.opcode === SCREEN_JUMP || instruction.opcode === SCREEN_SWITCH_NARROW || instruction.opcode === SCREEN_SWITCH_WIDE;
}
function screenProgram(c, address) {
  const first = c.blobOffsetOf(address);
  if (first === void 0) return void 0;
  let off = first;
  const limit = c.blob.length;
  const out = [];
  for (; ; ) {
    if (off < 0 || off >= limit) return void 0;
    const start = off;
    const opcode = u8(c.blob, off);
    off += 1;
    if (opcode === SCREEN_END) {
      out.push({ opcode, operands: new Uint8Array(0), targets: [], start, length: 1 });
      return out;
    }
    if (opcode === SCREEN_JUMP) {
      if (off + 3 > limit) return void 0;
      out.push({
        opcode,
        operands: c.blob.subarray(off, off + 3),
        targets: [u24(c.blob, off)],
        start,
        length: 4
      });
      return out;
    }
    const perArch = c.architecture === void 0 ? void 0 : SCREEN_OPERANDS_BY_ARCHITECTURE[c.architecture];
    const fixed2 = perArch?.[opcode] ?? SCREEN_FIXED_OPERANDS[opcode];
    if (fixed2 !== void 0) {
      if (off + fixed2 > limit) return void 0;
      const operands = c.blob.subarray(off, off + fixed2);
      const calls = opcode === SCREEN_CALL && c.architecture !== void 0 && SCREEN_CALL_TARGET_ARCHITECTURES.has(c.architecture);
      out.push({
        opcode,
        operands,
        targets: calls ? [u24(c.blob, off + fixed2 - 3)] : [],
        start,
        length: 1 + fixed2
      });
      off += fixed2;
      continue;
    }
    if (opcode === SCREEN_TEXT_INLINE) {
      let end = off + 2;
      while (end < limit && u8(c.blob, end) !== 0) end += u8(c.blob, end) & 128 ? 2 : 1;
      if (end >= limit) return void 0;
      out.push({
        opcode,
        operands: c.blob.subarray(off, off + 2),
        glyphs: c.blob.subarray(off + 2, end),
        targets: [],
        start,
        length: end + 1 - start
      });
      off = end + 1;
      continue;
    }
    if (opcode === SCREEN_SWITCH_NARROW || opcode === SCREEN_SWITCH_WIDE) {
      const width = opcode === SCREEN_SWITCH_WIDE ? 2 : 1;
      const body2 = off;
      off += 1;
      const targets = [];
      for (const entry of [width + 3, 2 * width + 3]) {
        if (off + width > limit) return void 0;
        const count2 = width === 1 ? u8(c.blob, off) : u16(c.blob, off);
        off += width;
        if (off + entry * count2 > limit) return void 0;
        for (let k2 = 0; k2 < count2; k2 += 1) targets.push(u24(c.blob, off + entry * k2 + entry - 3));
        off += entry * count2;
      }
      out.push({
        opcode,
        operands: c.blob.subarray(body2, off),
        targets,
        start,
        length: off - start
      });
      return out;
    }
    return void 0;
  }
}
function deadTerminator(c, program) {
  const last = program[program.length - 1];
  if (last === void 0 || !transfers(last)) return void 0;
  const after = last.start + last.length;
  if (after >= c.blob.length || u8(c.blob, after) !== SCREEN_END) return void 0;
  return after;
}
function screenProgramRoots(c) {
  let slot;
  try {
    if (c.architecture === void 0) return [];
    slot = archSlot(c.architecture, SCREEN_TABLE_SLOT);
  } catch (error) {
    if (error instanceof GspmError) return [];
    throw error;
  }
  const out = [...slot < c.sections.length ? c.pointerArray(slot) ?? [] : []];
  for (const record of valueMaps(c) ?? []) {
    for (const [, target] of record.entries) out.push(target);
    for (const [, , target] of record.ranges) out.push(target);
  }
  out.push(...modeProgramRoots(c));
  for (const page of modePages(c)) out.push(page.program);
  return out;
}
function reachablePrograms(c, roots = screenProgramRoots(c)) {
  const found = /* @__PURE__ */ new Map();
  const pending2 = [...roots];
  const seen = new Set(roots);
  while (pending2.length > 0) {
    const address = pending2.pop();
    const program = screenProgram(c, address);
    if (program === void 0) continue;
    found.set(address, program);
    for (const instruction of program) {
      for (const target of instruction.targets) {
        if (target === 0 || seen.has(target)) continue;
        seen.add(target);
        pending2.push(target);
      }
    }
  }
  return found;
}
var SCREEN_DRAW_IMAGE = 2;
var BITMAP_HEADER = 5;
var BITMAP_RAW = 0;
var BITMAP_ENCODED = 1;
var BITMAP_NOTHING = 2;
var BITMAP_END = 0;
var BITMAP_ROW_BREAK = 128;
var PIXEL_BYTES = 2;
var BITMAP_MONOCHROME_ARCHITECTURES = /* @__PURE__ */ new Set([9]);
var PIXEL_BITS = 8;
var PICTURE_BANK_BIAS = 2;
var PICTURE_BANK_UNADDRESSED = /* @__PURE__ */ new Set([12]);
function bitmapReference(instruction) {
  if (instruction.opcode !== SCREEN_DRAW_IMAGE) return void 0;
  if (instruction.operands.length < 5) return void 0;
  return u24(instruction.operands, instruction.operands.length - 3);
}
var SCREEN_DRAW_IMAGE_AT = 3;
function pictureReference(instruction) {
  if (instruction.opcode === SCREEN_DRAW_IMAGE) return bitmapReference(instruction);
  if (instruction.opcode !== SCREEN_DRAW_IMAGE_AT) return void 0;
  if (instruction.operands.length < 9) return void 0;
  return u24(instruction.operands, instruction.operands.length - 3);
}
function bitmapAt(c, address) {
  const off = c.blobOffsetOf(address);
  if (off === void 0 || off + BITMAP_HEADER > c.blob.length) return void 0;
  const kind = u8(c.blob, off);
  if (kind > BITMAP_NOTHING) return void 0;
  const stride = u16(c.blob, off + 1);
  const rows = u16(c.blob, off + 3);
  let length;
  let rowBreaks;
  if (kind === BITMAP_RAW) {
    length = BITMAP_HEADER + PIXEL_BYTES * stride * rows;
    if (off + length > c.blob.length) return void 0;
  } else if (kind === BITMAP_NOTHING && BITMAP_MONOCHROME_ARCHITECTURES.has(c.architecture ?? -1)) {
    length = BITMAP_HEADER + Math.ceil(stride / PIXEL_BITS) * rows;
    if (off + length > c.blob.length) return void 0;
  } else if (kind === BITMAP_ENCODED) {
    const walked = encodedExtent(c, off + BITMAP_HEADER);
    if (walked === void 0) return void 0;
    ({ length, rowBreaks } = walked);
  }
  return { address, kind, stride, rows, length, rowBreaks };
}
function encodedExtent(c, from) {
  let off = from;
  let rowBreaks = 0;
  while (off < c.blob.length) {
    const control = u8(c.blob, off);
    off += 1;
    if (control === BITMAP_END) return { length: BITMAP_HEADER + off - from, rowBreaks };
    if (control === BITMAP_ROW_BREAK) rowBreaks += 1;
    else if ((control & 128) === 0) off += 2 * control;
  }
  return void 0;
}
var TRAILER_LENGTH = 6;
function pictureRun(c, from) {
  const end = c.blob.length - TRAILER_LENGTH;
  const out = [];
  let at2 = from;
  while (at2 < end) {
    const picture2 = bitmapAt(c, c.flashBase + at2);
    if (picture2?.length === void 0 || picture2.length <= BITMAP_HEADER) return void 0;
    out.push(picture2);
    at2 += picture2.length;
  }
  return at2 === end && out.length > 0 ? out : void 0;
}
function pictureBankStart(c) {
  if (c.architecture === void 0 || PICTURE_BANK_UNADDRESSED.has(c.architecture)) return void 0;
  let slot;
  try {
    slot = archSlot(c.architecture, TOUCH_MAP_SLOT);
  } catch {
    return void 0;
  }
  const section = c.sections[slot];
  if (section === void 0 || section.address === 0) return void 0;
  const off = c.blobOffsetOf(section.address);
  return off === void 0 ? void 0 : off + PICTURE_BANK_BIAS;
}
var PICTURE_CEILING = 256;
function pictureBankByClosure(c, ceiling = PICTURE_CEILING) {
  let best;
  for (let off = 0; off < c.blob.length; off += 1) {
    const run2 = pictureRun(c, off);
    if (run2 === void 0) continue;
    if (run2.some((b) => b.stride > ceiling || b.rows > ceiling)) continue;
    if (best === void 0 || run2.length > best.length) best = run2;
  }
  return best;
}
function pictureBank(c, from, search = 1024) {
  const stated2 = pictureBankStart(c);
  if (stated2 !== void 0) {
    const run2 = pictureRun(c, stated2);
    if (run2 !== void 0) return run2;
  }
  const wanted = new Set(bitmaps(c).map((b) => b.address));
  let only;
  for (let start = from; start < Math.min(from + search, c.blob.length); start += 1) {
    const run2 = pictureRun(c, start);
    if (run2 === void 0) continue;
    const have = new Set(run2.map((b) => b.address));
    if (![...wanted].every((a) => have.has(a))) continue;
    if (only !== void 0) return void 0;
    only = run2;
  }
  return only ?? pictureBankByClosure(c);
}
function bitmaps(c) {
  const addresses = /* @__PURE__ */ new Set();
  for (const [, program] of reachablePrograms(c)) {
    for (const instruction of program) {
      const reference = pictureReference(instruction);
      if (reference !== void 0) addresses.add(reference);
    }
  }
  const out = [];
  for (const address of [...addresses].sort((a, b) => a - b)) {
    const bitmap = bitmapAt(c, address);
    if (bitmap !== void 0) out.push(bitmap);
  }
  return out;
}

// packages/codec/src/ir.ts
var IR_TABLE_SLOT = 5;
var IR_POINTER_LENGTH = 3;
var IR_CLASS_STREAM = 1;
var IR_CLASS_ARCH9 = 5;
var IR_HEADER_CLASSES = /* @__PURE__ */ new Set([IR_CLASS_STREAM, IR_CLASS_ARCH9]);
var IR_HEADER_BASE = 12;
var IR_HEADER_GROUP = 9;
var IR_POINTERS_PER_GROUP = 3;
var IR_GROUP_COUNT_AT = 11;
var IR_HEADER_LENGTH = IR_HEADER_BASE + IR_HEADER_GROUP;
var IR_BLOCK_TERMINATOR = 0;
var IR_BLOCK_LIMIT = 8192;
function irRecordBlocks(c, address) {
  const start = irRecordStart(c, address);
  const off = start === void 0 ? void 0 : c.blobOffsetOf(start);
  if (off === void 0) return [];
  const groups = irGroupCount(c, address);
  if (off + IR_HEADER_BASE + IR_HEADER_GROUP * groups > c.blob.length) return [];
  const found = [];
  for (let group = 0; group < groups; group += 1) {
    for (let slot = 0; slot < IR_POINTERS_PER_GROUP; slot += 1) {
      const value2 = u24(c.blob, off + IR_HEADER_BASE + IR_HEADER_GROUP * group + 3 * slot);
      if (value2 !== 0) found.push(value2);
    }
  }
  return found;
}
function irGroupCount(c, address) {
  const start = irRecordStart(c, address);
  const off = start === void 0 ? void 0 : c.blobOffsetOf(start);
  if (off === void 0 || off + IR_HEADER_BASE >= c.blob.length) return 1;
  const stated2 = c.blob[off + IR_GROUP_COUNT_AT] ?? 0;
  if (stated2 < 1 || stated2 > IR_MAX_GROUPS) return 1;
  return stated2;
}
function irHeaderLength(c, address) {
  return IR_HEADER_BASE + IR_HEADER_GROUP * irGroupCount(c, address);
}
function irBlockLength(c, address) {
  const off = c.blobOffsetOf(address);
  if (off === void 0) return void 0;
  const limit = Math.min(off + IR_BLOCK_LIMIT, c.blob.length - 1);
  for (let at2 = off; at2 < limit; at2 += 2) {
    if (u16(c.blob, at2) === IR_BLOCK_TERMINATOR) return at2 + 2 - off;
  }
  return void 0;
}
var IR_CLASS5_BODY_HEADER = 5;
function irClass5Body(c, address) {
  const start = c.blobOffsetOf(address);
  if (start === void 0 || start + IR_CLASS5_BODY_HEADER > c.blob.length) return void 0;
  const table = u24(c.blob, start);
  const n2 = u16(c.blob, start + 3);
  const length = IR_CLASS5_BODY_HEADER + n2;
  if (start + length > c.blob.length) return void 0;
  const indices = [];
  for (let at2 = start + IR_CLASS5_BODY_HEADER; at2 < start + length; at2 += 1) {
    indices.push(u8(c.blob, at2));
  }
  return { table, indices, start, length };
}
function irSymbolTable(c, address) {
  const start = c.blobOffsetOf(address);
  if (start === void 0 || start >= c.blob.length) return void 0;
  const count2 = u8(c.blob, start);
  const length = 1 + IR_POINTER_LENGTH * count2;
  if (start + length > c.blob.length) return void 0;
  const symbols = [];
  for (let at2 = start + 1; at2 < start + length; at2 += IR_POINTER_LENGTH) {
    symbols.push(u24(c.blob, at2));
  }
  return { symbols, start, length };
}
function irSymbolBlock(c, address) {
  const start = c.blobOffsetOf(address);
  if (start === void 0 || start + 2 > c.blob.length) return void 0;
  const count2 = u16(c.blob, start);
  const length = 4 + 2 * count2;
  if (count2 > IR_BLOCK_LIMIT || start + length > c.blob.length) return void 0;
  const pulses = [];
  for (let at2 = start + 2; at2 < start + 2 + 2 * count2; at2 += 2) pulses.push(u16(c.blob, at2));
  return { pulses, start, length };
}
function irGroups(c) {
  if (c.architecture === void 0) return void 0;
  let slot;
  try {
    slot = archSlot(c.architecture, IR_TABLE_SLOT);
  } catch (error) {
    if (error instanceof GspmError) return void 0;
    throw error;
  }
  const table = slot < c.sections.length ? c.pointerArray(slot) : void 0;
  if (table === void 0) return void 0;
  const out = [];
  for (const address of table) {
    const off = c.blobOffsetOf(address);
    if (off === void 0 || off + 3 > c.blob.length) return void 0;
    const count2 = u16(c.blob, off + 1);
    const length = 3 + IR_POINTER_LENGTH * count2;
    if (off + length > c.blob.length) return void 0;
    const addresses = [];
    for (let p = off + 3; p < off + length; p += IR_POINTER_LENGTH) {
      addresses.push(u24(c.blob, p));
    }
    out.push({ addresses, start: off, length });
  }
  return out;
}
function irClass(c, address) {
  const off = c.blobOffsetOf(address);
  if (off === void 0 || off >= c.blob.length) return void 0;
  return u8(c.blob, off);
}
function irRecordStart(c, address) {
  const off = c.blobOffsetOf(address);
  if (off === void 0 || off + 4 > c.blob.length) return void 0;
  return u24(c.blob, off + 1);
}
var IR_MAX_GROUPS = 16;

// packages/codec/src/actions.ts
var STATE_BAND = 31;
var PUSH_MODE = { opcode: 7, operand: 65533 };
var POP_MODE = { opcode: 7, operand: 65532 };
var DEFERRED = { opcode: 63, operand: 53248 };
var BYTE_REGISTER_FROM_STATE = 240;
var STATE_FROM_BYTE_REGISTER = 238;
var means = (what, section) => ({ what, section, depth: "meaning" });
var placed = (what, section) => ({ what, section, depth: "placement" });
var noop = (section) => ({
  what: "nothing: the dispatcher returns without acting",
  section,
  depth: "meaning",
  noop: true
});
var STATE_OPERATIONS = [
  ["is equal to", true],
  ["is not equal to", true],
  ["is greater than", true],
  ["is less than", true],
  ["is greater than or equal to", true],
  ["is less than or equal to", true],
  ["is added to", false],
  ["is subtracted from", false]
];
function stateOperation(opcode, operand) {
  const nibble = operand >>> 8 & 15;
  const entry = STATE_OPERATIONS[nibble];
  if (entry === void 0) return noop(107);
  const left = opcode === 112 ? "the accumulator" : "the byte register";
  const [what, compares] = entry;
  if (!compares) {
    return means(
      `${left} ${what} the state variable the low byte names, clamped to its stated range`,
      107
    );
  }
  return means(
    `condition: ${left} ${what} the state variable the low byte names, ` + (operand & 32768 ? "and the next two instructions are its two arms" : "and the next instruction runs only if it holds"),
    operand & 32768 ? 140 : 34
  );
}
var MAIN = /* @__PURE__ */ new Map([
  // `0x65` and `0x66` are two more producers into the diagnostic channel `0x0F`'s `0xE0` band
  // feeds, which section 108 read to the end: it is a byte at a time page program into a region of
  // the external serial flash. Placement, because nothing names what the bytes are for.
  [101, placed("appends the operand's low byte and then its high byte to the flash journal", 108)],
  [102, placed("appends the operand's high byte to the flash journal", 108)],
  [103, placed("third producer into the infrared queue, tag 5", 42)],
  [104, means("accumulator shifted right by the low byte", 34)],
  [105, means("accumulator XOR operand", 34)],
  [106, means("accumulator OR operand", 34)],
  [107, means("accumulator AND operand", 34)],
  [108, means("write a device record", 71)],
  [109, means("accumulator shifted left by the low byte", 34)],
  // The remainder of the same division the divide opcode below takes the quotient of: one helper,
  // two result slots. Arch 14 only, like the rest of this block. Section 107.
  [110, means("accumulator modulo the operand, unsigned", 107)],
  // Not absent and not a gap: the handler reads the accumulator, tests it for zero and returns by
  // the same path either way, on all three architectures whose firmware we hold. Section 107.
  [
    111,
    {
      what: "nothing: the handler tests the accumulator for zero and both arms return",
      section: 107,
      depth: "meaning",
      noop: true
    }
  ],
  [112, (operand) => stateOperation(112, operand)],
  [113, (operand) => stateOperation(113, operand)],
  [114, means("map a state variable's value through base slot 14", 39)],
  [115, means("run the base slot 11 screen program the operand indexes", 73)],
  [116, means("accumulate a digit into a twenty four bit value", 74)],
  [117, means("sound a tone: low byte the half period, high byte the cycles", 74)],
  // Section 34 could only say "an accumulator operation through a helper" because it had not read
  // the helpers. They are a restoring division and a 16 by 16 multiply, and both are compiled into
  // all four images. Section 107.
  // Positions a serial flash cursor at the record its operand indexes, in a three byte pointer
  // array the section could not identify. Section 108.
  [
    118,
    placed(
      "positions a serial flash cursor at the record its operand indexes, remembering the index so a later instruction walks forward instead of restarting",
      108
    )
  ],
  [119, means("accumulator divided by the operand, unsigned; the quotient", 107)],
  [120, means("accumulator times the operand, the low sixteen bits", 107)],
  [121, means("add the operand to the accumulator", 34)],
  [122, means("load the accumulator with the operand", 34)],
  [123, means("build an instruction at runtime and queue it", 34)],
  [124, means("a per device delay in tenths, folded no further than 100", 70)],
  [125, means("send an infrared code", 33)],
  [126, means("enter the base slot 6 mode the operand indexes", 37)],
  [127, means("run the base slot 10 action list the operand indexes", 34)]
]);
var BANDS_3F = [
  // The nibble selects through an `XORLW` chain whose **case set differs per architecture**, so the
  // wording says which is which rather than stating one remote's as everyone's. It read "six
  // stores, disjoint between architectures; nibble 3 is the sound enable", and nibble 3 is the
  // sound enable on arch 12 (Harmony One), section 74, while on arch 14 (Harmony 600 and 700) the
  // chain's cases are 0, 1, 2, 6 and 7, so nibbles 3 and 5 fall into the default and do nothing,
  // section 73. One line cannot be both, and the corpus uses those nibbles 84 times.
  [240, placed("six stores selected by the nibble through a per architecture chain; nibble 3 is the sound enable on arch 12 and falls into the default on arch 14", 74)],
  [224, placed("four operations on a pair of RAM words", 73)],
  [208, placed("consume the following three bytes as an argument, a six byte instruction", 73)],
  // Arch 14's lowest band, and the wording is deliberately its own. Describing it as "a peripheral
  // operation selected by the operand's low bits" was arch 12's `0x24F24` again, the mistake
  // section 102 records, put back on arch 14's floor: section 73 says `0x0F782` **seeks base slot
  // 8** and bounds the operand against that section's leading byte. `BANDS_3F_ARCH12` has the
  // peripheral one, at its own floor.
  [176, placed("arch 14's handler seeks base slot 8 and bounds the operand against its leading byte", 73)]
];
var BANDS_3F_ARCH9 = [
  BANDS_3F[0],
  BANDS_3F[1],
  BANDS_3F[2],
  // **Followed at last, section 257**, which is what moved this from `placed` to `means`. Section
  // 139 located the handler and said in as many words that it had not been followed further, and
  // that gap is the one genuinely new thing an afternoon of re-deriving this ladder produced.
  //
  // `0x02432` re-validates the remote's stored configurations and writes the verdict bit the status
  // screens are chosen by, `0x109` bit 2, with bit 1 carrying the other container's. The nibble
  // reaches it as an order selector, 2 and 3 being the two orders. **Arch 9 is the only
  // architecture where a configuration can ask for this**: arch 12 re-checks on a cable transition
  // and arch 14 from a poll, sections 251 and 252, and on both it is the firmware's decision.
  [192, means("re-validate the stored configurations and update the verdict the status screens are chosen by; the nibble picks which container goes first", 257)]
];
var BANDS_1F = [
  [255, means("select the current binding table entry, base slot 9", 39)],
  // **A stack and not a set**, section 176, which is what moved these two from `placed` to
  // `means`. Key lookup walks a stack of base slot 9's binding lists top down and the first match
  // wins, so the low byte is an index into that array and the ordering is the whole mechanism: it
  // is what lets one list override another rather than merely coexist with it. The old wording
  // said "a set the interpreter keeps", <!--superseded--> which was not vague but wrong in the
  // one respect that carries the behaviour. It also explains base slot 9's enter and leave
  // handlers, section 67,
  // which the spec recorded structurally and never accounted for.
  //
  // The firmware reading is trelowney's and has not been repeated here. What the corpus adds is
  // that the counts are fixed scaffolding: 5 and 0 on arch 9 and arch 14, 13 and 8 on arch 8,
  // 14 and 9 on arch 12, identical within an architecture whether a config drives one device or
  // seven, where `0xFF` above swings from 3 to 180 across the same configs.
  [254, means("push a base slot 9 binding list onto the key lookup stack", 176)],
  [253, means("remove that base slot 9 binding list from the key lookup stack", 176)],
  // Not a no-op, and the dispatcher is not where to look for it: the instruction **fetch** tests
  // for this exact opcode and band before dispatching, and routes the low byte to the stack of
  // active handlers instead. So the dispatcher's arm genuinely does nothing and the instruction
  // never reaches it. Section 104, and no config in the corpus emits one.
  [
    252,
    means("deliver the low byte as a firmware event to the innermost handler that accepts it", 104)
  ],
  [251, means("load the byte register with the low byte", 73)],
  [250, means("add the low byte to the byte register", 73)],
  [249, means("multiply the byte register by the low byte", 73)],
  [248, means("divide the byte register by the low byte", 73)],
  [247, means("execute the accumulator as an instruction, low byte its opcode", 73)],
  [246, means("send the byte register to base slot 16", 39)],
  [245, means("send the byte register to base slot 14", 39)],
  [244, means("send the accumulator to base slot 16", 39)],
  [243, means("send the accumulator to base slot 14", 39)],
  [242, means("increment the state variable the low byte names", 73)],
  [241, means("decrement the state variable the low byte names", 73)],
  [BYTE_REGISTER_FROM_STATE, means("byte register = the state variable the low byte names", 73)],
  [239, means("accumulator = the state variable the low byte names", 73)],
  [STATE_FROM_BYTE_REGISTER, means("the state variable the low byte names = byte register", 73)],
  [237, means("the state variable the low byte names = accumulator", 73)],
  [236, placed("store the low byte and call a helper", 73)],
  [235, means("start the base slot 12 timer the low byte indexes", 43)],
  [234, means("cancel the base slot 12 timer the low byte indexes", 43)],
  [233, placed("split the low byte into three fields and act on them", 73)],
  [232, placed("store the low byte in a RAM variable", 73)],
  [231, placed("load the accumulator from one of three system registers", 73)],
  [230, placed("store the low byte and call a helper", 73)],
  [224, noop(73)]
];
var BANDS_0F = [
  [240, noop(73)],
  [224, placed("append one to three bytes to the flash journal, `0x159F4`", 108)],
  [192, placed("a two field peripheral operation", 73)],
  [176, placed("a one field peripheral operation", 73)],
  [160, placed("a boolean peripheral operation", 73)],
  [128, means("move between the byte register and the accumulator", 73)],
  [80, noop(73)],
  [64, placed("a lookup whose sixteen bit result goes to scratch", 73)]
];
var BANDS_0F_ARCH9 = [
  [240, noop(139)],
  // A three case switch on the low nibble that feeds one or two bytes to `0x0108C`, or calls
  // `0x010A4` for case 0. Not arch 14's flash journal append, which is what the shared table said.
  [224, placed("one to three bytes handed to `0x0108C`, selected by the low nibble", 139)],
  // Tested and skipped: the arm branches to the dispatcher's exit before doing anything.
  [208, noop(139)],
  [192, placed("two fields, bits 0 to 1 and bits 2 to 3, into `0x1EA` and `0x1E9`, `0x04212`", 139)],
  [176, placed("the low nibble into `0x1E0`, then `0x03DE8`", 139)],
  [160, placed("the low nibble as a boolean into `0x3EA`, then `0x05C88`", 139)],
  // Gated on PORTB bit 5, which the other architectures' ladders have no equivalent of at all.
  [144, placed("gated on a port bit: the low nibble into `0x102`, then `0x07944`", 139)],
  [128, means("move between the byte register and the accumulator", 139)],
  [112, noop(139)],
  // The arm the shared table called a no-op.
  [96, placed("bit 0 of the low byte into `0x0C3`, then `0x03602`", 139)],
  // Below `0x60` the chain falls off its end, so nothing. Stated rather than left implicit, because
  // the shared table has a **real** arm at `0x40` and this architecture does not.
  [0, noop(139)]
];
var BANDS_07 = [
  [255, means("make the next state variable write silent", 74)],
  [254, means("run the current binding set's list with tag 5", 39)],
  [253, placed("push a register pair on the interpreter stack", 73)],
  [252, placed("pop it, and act unless the slot holds the empty marker", 73)],
  [251, means("cancel all four running timers", 73)],
  [250, placed("a helper with no argument", 73)],
  [249, means("read the clock, base slot 3", 73)],
  [248, means("step the date held in state variables 3, 5 and 6", 74)],
  [247, means("re-run the current mode page's tagged list", 69)],
  [246, placed("a helper with no argument", 73)],
  [245, placed("pop the interpreter stack and mark the slot empty", 73)],
  [244, placed("a helper with no argument", 73)],
  [243, placed("a helper with no argument", 73)],
  [242, placed("a helper with no argument", 73)]
];
var BAND_3F_C0_SELECTOR = (operand) => operand >>> 4 & 31;
var BAND_3F_C0_LIGHT = 17;
var BAND_3F_C0_PIN = 16;
var BAND_3F_C0_PROPERTY_LIMIT = 12;
function band3fC0Arch12(operand) {
  const selector = BAND_3F_C0_SELECTOR(operand);
  if (selector === BAND_3F_C0_LIGHT) {
    return means(
      "set the display's light level: bits 1 to 3 pick one of eight states and bit 0 fades rather than snaps. States 2 to 5 take a level from base slot 15 group 1 and a pair of device levels from group 9, state 6 picks the state from the measured band, states 0 and 1 turn it off",
      103
    );
  }
  if (selector === BAND_3F_C0_PIN) {
    return placed(
      "enables the I2C device at address 0x60, LATC bit 5, set when bits 1 to 3 are nonzero",
      106
    );
  }
  if (selector <= BAND_3F_C0_PROPERTY_LIMIT) {
    return placed(
      "sets channel " + String(selector) + " of the I2C device at 0x60 to the two bit value base slot 15 states for bits 1 to 3 being nonzero, in the twelve bytes above group 9",
      106
    );
  }
  return noop(103);
}
var BANDS_3F_BY_ARCHITECTURE = {
  9: BANDS_3F_ARCH9,
  12: BANDS_3F.map((b) => b[0] === 176 ? [192, band3fC0Arch12] : b)
};

// packages/codec/src/font.ts
var IMAGE_TABLE_SLOT = 7;
var IMAGE_SET_HEADER = 3;
var IMAGE_END = 0;
var IMAGE_SKIP = 128;
var IMAGE_PIXEL_BYTES = 2;
var IMAGE_ARCHITECTURES = /* @__PURE__ */ new Set([8, 9, 10, 12, 14]);
var GLYPH_FIRST_CODE_DEFAULT = 1;
function fontSetHeader(blob, off) {
  const height = u8(blob, off);
  const second = u8(blob, off + 1);
  const third = u8(blob, off + 2);
  return third === 0 ? { height, first: GLYPH_FIRST_CODE_DEFAULT, count: second, countAt: 1, spare: third } : { height, first: second, count: third, countAt: 2, spare: second };
}
var IMAGE_PACKED_ARCHITECTURES = /* @__PURE__ */ new Set([9]);
var IMAGE_PACKED_ROW_TAG = 32;
var IMAGE_PACKED_ROW_TAG_MASK = 240;
var IMAGE_PACKED_LITERAL = 5;
var IMAGE_PACKED_BACKGROUND = 6;
var IMAGE_PACKED_FOREGROUND = 10;
var IMAGE_PACKED_PIXEL_BITS = 2;
var IMAGE_PACKED_PAPER = 2;
var IMAGE_PACKED_INK = 1;
var FONT_TABLE_COUNT_WIDTH = 2;
function fontSets(c) {
  if (c.architecture === void 0) return void 0;
  let slot;
  try {
    slot = archSlot(c.architecture, IMAGE_TABLE_SLOT);
  } catch (error) {
    if (error instanceof GspmError) return void 0;
    throw error;
  }
  const section = slot < c.sections.length ? c.sections[slot] : void 0;
  if (section === void 0 || section.isNull) return void 0;
  const table = c.blobOffsetOf(section.address);
  if (table === void 0 || table + FONT_TABLE_COUNT_WIDTH > c.blob.length) return void 0;
  const count2 = u16(c.blob, table);
  const arrayEnd = table + FONT_TABLE_COUNT_WIDTH + 3 * count2;
  if (count2 === 0 || arrayEnd > c.blob.length) return void 0;
  const entries = [];
  for (let p = table + FONT_TABLE_COUNT_WIDTH; p < arrayEnd; p += 3) entries.push(u24(c.blob, p));
  const out = [];
  for (const entry of entries) {
    const off = c.blobOffsetOf(entry);
    if (off === void 0 || off + IMAGE_SET_HEADER > c.blob.length) return void 0;
    const { height, first, count: count3, countAt, spare } = fontSetHeader(c.blob, off);
    const end = off + IMAGE_SET_HEADER + 3 * count3;
    if (end > c.blob.length) return void 0;
    const glyphs2 = [];
    for (let p = off + IMAGE_SET_HEADER; p < end; p += 3) {
      const address = u24(c.blob, p);
      glyphs2.push(address === 0 ? void 0 : address);
    }
    out.push({
      address: entry,
      height,
      first,
      count: count3,
      countAt,
      spare,
      glyphs: glyphs2,
      length: IMAGE_SET_HEADER + 3 * count3
    });
  }
  return out;
}
function glyphAt(c, address, limit, readAs) {
  const architecture = readAs ?? c.architecture;
  if (architecture === void 0 || !IMAGE_ARCHITECTURES.has(architecture)) return void 0;
  const off = c.blobOffsetOf(address);
  if (off === void 0 || off < 0 || off >= c.blob.length) return void 0;
  const end = limit === void 0 ? c.blob.length : Math.min(limit, c.blob.length);
  const width = u8(c.blob, off);
  if (width === 0) return void 0;
  if (IMAGE_PACKED_ARCHITECTURES.has(architecture)) return packedGlyph(c, address, off, end, width);
  let at2 = off + 1;
  const rows = [];
  let row2 = [];
  while (at2 < end) {
    const op = u8(c.blob, at2);
    at2 += 1;
    if (op === IMAGE_END) {
      if (rows.length === 0 || row2.length !== 0) return void 0;
      return { address, width, rows, length: at2 - off };
    }
    if (op & IMAGE_SKIP) {
      for (let k2 = 0; k2 < (op & 127); k2 += 1) row2.push(void 0);
    } else {
      if (at2 + IMAGE_PIXEL_BYTES * op > end) return void 0;
      for (let k2 = 0; k2 < op; k2 += 1) {
        row2.push(u8(c.blob, at2) << 8 | u8(c.blob, at2 + 1));
        at2 += IMAGE_PIXEL_BYTES;
      }
    }
    if (row2.length === width) {
      rows.push(row2);
      row2 = [];
    } else if (row2.length > width) {
      return void 0;
    }
  }
  return void 0;
}
function packedGlyph(c, address, off, end, width) {
  let at2 = off + 1;
  const rows = [];
  while (at2 < end) {
    const leader = u8(c.blob, at2);
    at2 += 1;
    if (leader === IMAGE_END) {
      return rows.length === 0 ? void 0 : { address, width, rows, length: at2 - off, packed: true };
    }
    if ((leader & IMAGE_PACKED_ROW_TAG_MASK) !== IMAGE_PACKED_ROW_TAG) return void 0;
    const stop = at2 + (leader & 15);
    if (stop > end) return void 0;
    const row2 = [];
    while (at2 < stop) {
      const op = u8(c.blob, at2);
      at2 += 1;
      const kind = op >> 4;
      const count2 = (op & 15) + 1;
      if (kind === IMAGE_PACKED_BACKGROUND) {
        for (let k2 = 0; k2 < count2; k2 += 1) row2.push(IMAGE_PACKED_PAPER);
      } else if (kind === IMAGE_PACKED_FOREGROUND) {
        for (let k2 = 0; k2 < count2; k2 += 1) row2.push(IMAGE_PACKED_INK);
      } else if (kind === IMAGE_PACKED_LITERAL) {
        const need = Math.ceil(IMAGE_PACKED_PIXEL_BITS * count2 / 8);
        if (at2 + need > stop) return void 0;
        for (let k2 = 0; k2 < count2; k2 += 1) {
          const bit = IMAGE_PACKED_PIXEL_BITS * k2;
          const byte = u8(c.blob, at2 + (bit >> 3));
          row2.push(byte >> 8 - IMAGE_PACKED_PIXEL_BITS - (bit & 7) & 3);
        }
        at2 += need;
      } else {
        return void 0;
      }
    }
    if (at2 !== stop || row2.length !== width) return void 0;
    rows.push(row2);
  }
  return void 0;
}
function ofDeclaredHeight(font4, glyph) {
  if (glyph === void 0 || glyph.rows.length !== font4.height) return void 0;
  return glyph;
}
function glyphs(c) {
  const sets = fontSets(c);
  if (sets === void 0) return void 0;
  const out = [];
  for (const font4 of sets) {
    const decoded = [];
    for (const { glyph } of decodedSet(c, font4)) {
      if (glyph === void 0) return void 0;
      decoded.push(glyph);
    }
    out.push(decoded);
  }
  return out;
}
function decodedSet(c, font4) {
  const live = [];
  for (const [index, address] of font4.glyphs.entries()) {
    if (address !== void 0) live.push({ index, address });
  }
  live.sort((a, b) => a.address - b.address);
  return live.map(({ index, address }, i) => ({
    index,
    address,
    // Bounded by the next glyph, and the last by the set's own header, because the glyphs are laid
    // out immediately before the array that points at them.
    glyph: ofDeclaredHeight(
      font4,
      glyphAt(c, address, c.blobOffsetOf(live[i + 1]?.address ?? font4.address))
    )
  }));
}

// packages/codec/src/memo.ts
function sameBytes2(a, b) {
  return a.length === b.length && Buffer.from(a.buffer, a.byteOffset, a.length).equals(b);
}
function memoOverBytes(table, c, read) {
  const kept = table.get(c);
  if (kept !== void 0 && sameBytes2(kept.bytes, c.blob)) return kept.value;
  const value2 = read(c);
  table.set(c, { bytes: c.blob.slice(), value: value2 });
  return value2;
}

// packages/codec/src/coverage.ts
var EMPTY_ARRAY_LIMIT = 3;
function claims(c, withPictures = true, refusals = []) {
  const out = [];
  let bankClaims = () => {
  };
  let tableClaims = () => {
  };
  const add = (start, length, owner) => {
    if (start === void 0) return;
    if (length === void 0 || length <= 0) {
      refusals.push(`${owner}: length ${length}`);
      return;
    }
    if (start < 0 || start + length > c.blob.length) {
      refusals.push(`${owner}: ${start} + ${length} outside ${c.blob.length}`);
      return;
    }
    out.push({ start, length, owner });
  };
  const at2 = (address, length, owner) => add(c.blobOffsetOf(address), length, owner);
  add(0, SECTION_TABLE_OFFSET, "header");
  add(SECTION_TABLE_OFFSET, SECTION_ITEM_SIZE * c.pointerCount, "section-table");
  add(c.markerOffset, 4, "marker");
  add(c.blob.length - TRAILER_LENGTH, TRAILER_LENGTH, "trailer");
  const keyRecord = (modeRecords(c) ?? []).find((record) => c.blobOffsetOf(record.start) === c.markerOffset + 4);
  if (c.hasKeyTable && keyRecord !== void 0) {
    add(c.markerOffset + 4, keyRecord.length, "key-table");
  }
  const slot = (base) => {
    if (c.architecture === void 0) return void 0;
    try {
      const s = archSlot(c.architecture, base);
      return s < c.sections.length ? s : void 0;
    } catch {
      return void 0;
    }
  };
  const tree = c.sections[0];
  const extent = c.frameExtent;
  if (tree !== void 0 && !tree.isNull && extent !== void 0) {
    at2(tree.address, extent, "slot-0-tree");
  }
  const binding = slot(BINDING_SLOT);
  if (binding !== void 0) {
    const address = c.sections[binding].address;
    const list = c.actionList(address);
    if (list !== void 0) at2(address, 1 + INSTRUCTION_LENGTH * list.length, "slot-8-list");
  }
  const arch = slot(1);
  if (arch !== void 0) {
    at2(
      c.sections[arch].address,
      archRecordExtent(c.sectionLength(arch)),
      "slot-1-arch"
    );
  }
  const clock = slot(3);
  if (clock !== void 0 && c.builtAt !== void 0) {
    const address = c.sections[clock].address;
    const off = c.blobOffsetOf(address);
    const length = c.sectionLength(clock);
    const padded = off !== void 0 && length === CLOCK_SECTION_LENGTH && c.blob.subarray(off + CLOCK_RECORD_LENGTH, off + length).every((b) => b === 0);
    at2(address, padded ? CLOCK_SECTION_LENGTH : CLOCK_RECORD_LENGTH, "slot-3-clock");
  }
  const area = logArea(c);
  if (area !== void 0) {
    const log = slot(2);
    if (log !== void 0) {
      add(c.blobOffsetOf(c.sections[log].address), area.length, "slot-2-log");
    }
  }
  tableClaims = () => {
    for (let i = 0; i < c.sections.length; i += 1) {
      const owner = tableOwner(c, i);
      const already = out.find((claim) => claim.owner === owner);
      const array = c.pointerArrayAt(i);
      if (array !== void 0) {
        if (already?.start === array.start && already.length === array.length) continue;
        add(array.start, array.length, owner);
        continue;
      }
      const section = c.sections[i];
      const length = c.sectionLength(i);
      if (section === void 0 || section.isNull || length === void 0) continue;
      if (length < 1 || length > EMPTY_ARRAY_LIMIT) continue;
      const off = c.blobOffsetOf(section.address);
      if (off === void 0 || off + length > c.blob.length) continue;
      if (c.blob.subarray(off, off + length).some((b) => b !== 0)) continue;
      if (already?.start === off && already.length === length) continue;
      add(off, length, owner);
    }
  };
  const lists = c.actionLists();
  const listSlot = slot(10);
  if (lists !== void 0 && listSlot !== void 0) {
    const table = c.pointerArray(listSlot) ?? [];
    for (let k2 = 0; k2 < table.length && k2 < lists.length; k2 += 1) {
      at2(table[k2], 1 + 3 * lists[k2].length, "slot-10-list");
    }
  }
  for (const [, program] of reachablePrograms(c)) {
    for (const instruction of program) {
      add(instruction.start, instruction.length, "slot-11-program");
    }
    const dead = deadTerminator(c, program);
    if (dead !== void 0) add(dead, 1, "slot-11-program");
  }
  bankClaims = () => {
    const bank = pictureBank(c, namedContentEnd(c)) ?? [];
    const inside = new Set(bank.map((picture2) => picture2.address));
    for (const picture2 of bank) at2(picture2.address, picture2.length, "picture-bank");
    for (const bitmap of bitmaps(c)) {
      if (!inside.has(bitmap.address)) at2(bitmap.address, bitmap.length, "slot-11-bitmap");
    }
  };
  const events = eventMap(c);
  if (events !== void 0) {
    const start = slot(4);
    if (start !== void 0) {
      at2(c.sections[start].address, events.length, "slot-4-event");
    }
  }
  const modes = modeTable(c);
  if (modes !== void 0) add(modes.start, modes.length, "slot-6-table");
  const bindings2 = handlerSets(c);
  if (bindings2 !== void 0) add(bindings2.start, bindings2.length, "slot-9-table");
  const state = stateTable(c);
  if (state !== void 0) add(state.start, state.length, "slot-13-table");
  for (const record of stateRecords(c) ?? []) at2(record.address, record.length, "slot-13-record");
  for (const record of modeRecords(c) ?? []) {
    if (!c.hasKeyTable || c.blobOffsetOf(record.start) !== c.markerOffset + 4) {
      at2(record.start, record.length, "slot-6-mode");
    }
    add(c.blobOffsetOf(record.address), record.entryLength, "slot-6-entry");
    for (const page of record.pages) {
      at2(page.address, page.length, "slot-6-page");
      const list = taggedList(c, page.list);
      if (list !== void 0) at2(page.list, list.length, "slot-6-page-list");
    }
  }
  const setStarts = /* @__PURE__ */ new Set();
  for (const address of handlerSets(c)?.addresses ?? []) {
    const list = taggedList(c, address);
    if (list === void 0) continue;
    const off = c.blobOffsetOf(address);
    if (off !== void 0) setStarts.add(off);
    at2(address, list.length, "slot-9-list");
  }
  for (const pool of taggedListPools(c)) {
    for (const list of pool.lists) {
      if (setStarts.has(list.start)) continue;
      add(list.start, list.length, "slot-6-page-list-copy");
    }
  }
  for (const group of irGroups(c) ?? []) {
    add(group.start, group.length, "slot-5-group");
  }
  const irBlocks = /* @__PURE__ */ new Set();
  const irBodies = /* @__PURE__ */ new Set();
  for (const group of irGroups(c) ?? []) {
    for (const address of group.addresses) {
      const encoding = irClass(c, address);
      if (encoding === void 0 || !IR_HEADER_CLASSES.has(encoding)) continue;
      const start = irRecordStart(c, address);
      if (start !== void 0) at2(start, irHeaderLength(c, address), "slot-5-header");
      for (const block of irRecordBlocks(c, address)) {
        (encoding === IR_CLASS_STREAM ? irBlocks : irBodies).add(block);
      }
    }
  }
  for (const block of irBlocks) {
    const length = irBlockLength(c, block);
    if (length !== void 0) at2(block, length, "slot-5-block");
  }
  const irTables = /* @__PURE__ */ new Set();
  for (const address of irBodies) {
    const body2 = irClass5Body(c, address);
    if (body2 === void 0) continue;
    add(body2.start, body2.length, "slot-5-class5-body");
    irTables.add(body2.table);
  }
  const irSymbols = /* @__PURE__ */ new Set();
  for (const address of irTables) {
    const table = irSymbolTable(c, address);
    if (table === void 0) continue;
    add(table.start, table.length, "slot-5-symbol-table");
    for (const symbol of table.symbols) irSymbols.add(symbol);
  }
  for (const address of irSymbols) {
    const block = irSymbolBlock(c, address);
    if (block !== void 0) add(block.start, block.length, "slot-5-symbol-block");
  }
  const timerTable = timers(c);
  if (timerTable !== void 0) {
    add(timerTable.start, timerTable.length, "slot-12-table");
    for (const timer of timerTable.records) at2(timer.address, TIMER_RECORD_LENGTH, "slot-12-record");
  }
  const senderTable = numberSenders(c);
  if (senderTable !== void 0) {
    add(senderTable.start, senderTable.length, "slot-16-table");
    const digits = /* @__PURE__ */ new Set();
    for (const sender of senderTable.records) {
      at2(sender.address, NUMBER_SENDER_RECORD_LENGTH, "slot-16-record");
      for (const table of sender.tables) digits.add(table.address);
    }
    for (const address of digits) at2(address, NUMBER_SENDER_TABLE_LENGTH, "slot-16-digits");
  }
  const groups = parameterGroups(c) ?? [];
  for (const group of groups) {
    at2(group.address, group.length, "slot-15-group");
  }
  const extras = lightBandExtras(c);
  if (extras !== void 0) {
    at2(extras.pair.address, extras.pair.length, "slot-15-band-pair");
    at2(extras.fields.address, extras.fields.length, "slot-15-band-fields");
  }
  const touch2 = touchPages(c);
  const slot17 = touchMapStart(c);
  if (touch2 !== void 0) {
    add(touch2.start, touch2.length, "slot-17-table");
    for (const page of touch2.records) {
      add(page.start, page.length, "slot-17-page");
      for (const area2 of page.areas) at2(area2.address, TOUCH_AREA_LENGTH, "slot-17-area");
    }
  } else if (slot17 !== void 0 && pictureBankStart(c) !== void 0) {
    add(slot17, PICTURE_BANK_BIAS, "slot-17-table");
  }
  const maps = valueMaps(c);
  if (maps !== void 0) {
    const slot14 = slot(14);
    if (slot14 !== void 0) {
      const header = countedPointers(c, slot14, 1);
      if (header !== void 0) add(header.start, header.length, "slot-14-table");
    }
    const starts = [...maps].map((m) => c.blobOffsetOf(m.address)).filter((o) => o !== void 0);
    for (const record of maps) {
      const start = c.blobOffsetOf(record.address);
      if (start === void 0) continue;
      const inside = starts.filter((o) => o > start && o < start + record.length);
      const bound = inside.length === 0 ? record.length : Math.min(...inside) - start;
      add(start, bound, "slot-14-record");
    }
  }
  for (const font4 of fontSets(c) ?? []) {
    at2(font4.address, font4.length, "slot-7-set");
  }
  for (const set of glyphs(c) ?? []) {
    for (const picture2 of set) at2(picture2.address, picture2.length, "slot-7-glyph");
  }
  tableClaims();
  if (withPictures) bankClaims();
  return out;
}
function namedContentEnd(c) {
  return memoOverBytes(NAMED_CONTENT_ENDS, c, readNamedContentEnd);
}
var NAMED_CONTENT_ENDS = /* @__PURE__ */ new WeakMap();
function readNamedContentEnd(c) {
  let top = 0;
  for (const claim of claims(c, false)) {
    if (claim.owner === "trailer") continue;
    top = Math.max(top, claim.start + claim.length);
  }
  return top;
}
var RAW_SLOT_PREFIX = "raw";
function tableOwner(c, slot) {
  const base = c.architecture === void 0 ? void 0 : baseOf(c, slot);
  return base === void 0 ? `${RAW_SLOT_PREFIX}-${slot}-table` : `slot-${base}-table`;
}
function baseOf(c, slot) {
  if (c.architecture === void 0) return void 0;
  for (let base = 0; base < 20; base += 1) {
    try {
      if (archSlot(c.architecture, base) === slot) return base;
    } catch {
      return void 0;
    }
  }
  return void 0;
}

// packages/codec/src/png.ts
function rgbTo565(red, green, blue) {
  for (const channel of [red, green, blue]) {
    if (!Number.isInteger(channel) || channel < 0 || channel > 255) throw new RangeError(`${channel} is not a colour channel`);
  }
  return Math.round(red * 31 / 255) << 11 | Math.round(green * 63 / 255) << 5 | Math.round(blue * 31 / 255);
}

// packages/codec/src/lettering.ts
var LETTERING_CHARACTERS = Array.from({ length: 95 }, (_, k2) => String.fromCharCode(32 + k2));
var OXANIUM_FACE_SPECS = {
  F15: {
    what: "bold 15, corner labels and menu rows",
    cell: 15,
    baseline: 11,
    lead: 1,
    weight: "SemiBold",
    px: 14,
    space: 4,
    rows: { cap: 10, x: 8, ascender: 11, descender: 3 }
  },
  F14W: {
    what: "bold 14 wide, corner labels",
    cell: 14,
    baseline: 10,
    lead: 1,
    weight: "SemiBold",
    px: 13,
    space: 4,
    rows: { cap: 10, x: 7, ascender: 10, descender: 3 }
  },
  F14: {
    what: "bold 14, titles, counter, bottom words, corner labels",
    cell: 14,
    baseline: 10,
    lead: 0,
    weight: "SemiBold",
    px: 12,
    space: 3,
    rows: { cap: 9, x: 7, ascender: 9, descender: 3 }
  },
  F13: {
    what: "bold 13, corner labels",
    cell: 13,
    baseline: 9,
    lead: 0,
    weight: "SemiBold",
    px: 11,
    space: 3,
    rows: { cap: 8, x: 6, ascender: 8, descender: 2 }
  },
  F11: {
    what: "thin 11, corner labels",
    cell: 11,
    baseline: 8,
    lead: 1,
    weight: "SemiBold",
    px: 9,
    space: 3,
    rows: { cap: 7, x: 5, ascender: 7, descender: 2 }
  },
  F10: {
    what: "thin 10, corner labels",
    cell: 10,
    baseline: 7,
    lead: 0,
    weight: "SemiBold",
    px: 9,
    space: 3,
    rows: { cap: 7, x: 5, ascender: 7, descender: 2 }
  },
  R15: {
    what: "regular 15, firmware and status screens, Help",
    cell: 15,
    baseline: 11,
    lead: 1,
    weight: "Regular",
    px: 14,
    space: 4,
    rows: { cap: 10, x: 8, ascender: 11, descender: 3 }
  },
  R14: {
    what: "regular 14, start up and Off screens, Help, the tour",
    cell: 14,
    baseline: 10,
    lead: 1,
    weight: "Regular",
    px: 12,
    space: 3,
    rows: { cap: 9, x: 7, ascender: 9, descender: 3 }
  },
  R13: {
    what: "regular 13, Help",
    cell: 13,
    baseline: 9,
    lead: 0,
    weight: "Regular",
    px: 11,
    space: 3,
    rows: { cap: 8, x: 6, ascender: 8, descender: 2 }
  },
  // The Harmony One's five faces, measured over every set of its nine Logitech compiles in the lab
  // (`work/one-track/fonts/rows.ts`): the same cells as the 650's, but a 14 or 15 pixel capital is a row
  // shorter and starts a row lower, on row 3 on all 1009 of them, and the 16 pixel face is the greeting's alone.
  // The 11 pixel face sits on the 650's rows and opens with ink rather than a blank column on 218 of 307
  // letters. Findings section 396.
  // The weights are the ones whose stroke is Logitech's, the median run of ink along a row: Bold draws the
  // bold faces two pixels wide, as Logitech's are, where SemiBold draws them one, which `measureSet` would
  // read back as a regular face; the 11 pixel face is one pixel in both, and the regular 15 is Regular. Our letters reach the same rows on all five, `todo-compile-one.md` 5.2.
  One16: {
    what: "bold 16, the greeting",
    cell: 16,
    baseline: 12,
    lead: 1,
    weight: "Bold",
    px: 14,
    space: 4,
    rows: { cap: 10, x: 7, ascender: 10, descender: 3 }
  },
  One15: {
    what: "bold 15, menu rows and titles on the Harmony One",
    cell: 15,
    baseline: 11,
    lead: 0,
    weight: "Bold",
    px: 12,
    space: 3,
    rows: { cap: 9, x: 7, ascender: 9, descender: 2 }
  },
  OneR15: {
    what: "regular 15, Help and prose on the Harmony One",
    cell: 15,
    baseline: 11,
    lead: 1,
    weight: "Regular",
    px: 12,
    space: 3,
    rows: { cap: 9, x: 7, ascender: 9, descender: 2 }
  },
  One14: {
    what: "bold 14, pads and device rows on the Harmony One",
    cell: 14,
    baseline: 10,
    lead: 0,
    weight: "Bold",
    px: 11,
    space: 3,
    rows: { cap: 8, x: 6, ascender: 8, descender: 2 }
  },
  One11: {
    what: "bold 11, the clock and small labels on the Harmony One",
    cell: 11,
    baseline: 8,
    lead: 0,
    weight: "SemiBold",
    px: 9,
    space: 3,
    rows: { cap: 7, x: 5, ascender: 7, descender: 2 }
  }
};
var LETTERING_FACES = Object.keys(OXANIUM_FACE_SPECS);
function defaultWeight(name) {
  return OXANIUM_FACE_SPECS[name].weight;
}

// packages/codec/src/render.ts
var SCREEN_SIZES = {
  8: { width: 128, height: 160 },
  // Arch 10, measured from its own picture bank rather than from where programs draw, section 179,
  // and corroborated by the whole size profile matching a Harmony 885's ten distinct sizes.
  10: { width: 128, height: 160 },
  9: { width: 96, height: 64 },
  12: { width: 176, height: 220 },
  14: { width: 128, height: 128 }
};

// packages/codec/src/touch.ts
var PANEL_SCREEN = SCREEN_SIZES[TOUCH_MAP_ARCHITECTURE];
var SCREEN_WIDTH = PANEL_SCREEN.width;
var SCREEN_HEIGHT = PANEL_SCREEN.height;
var SCREEN_ROW_PITCH = 54;

// packages/codec/src/cornerlayout.ts
function layout(spec) {
  return { ...spec, rows: [0, 1].map((row2) => spec.items.filter((item) => item.row === row2).map((item) => item.scan)) };
}
var CORNER_LAYOUTS = {
  14: layout({
    items: [
      { scan: 8, column: 0, row: 0 },
      { scan: 2, column: 1, row: 0 },
      { scan: 9, column: 0, row: 1 },
      { scan: 34, column: 1, row: 1 }
    ],
    storedOrder: [9, 8, 34, 2],
    leftX: 3,
    rightEnd: 125,
    labelY: [40, 90],
    twoRowLabelY: [35, 79],
    screenWidth: 128,
    rowBands: [16, 64, 112],
    columnSplit: 64
  })
};

// packages/codec/src/inventory.ts
var ACTIVITY_STATE_NAME = "CurrentActivityState";
var KEY_EVENT_SHIFT = 6;
var KEY_EVENT_PRESS = 2;
var BYTE_REGISTER_LOAD = 251;
function compilerCaseOrder(keys) {
  const hash = (key) => {
    const h = key ^ key >>> 20 ^ key >>> 12;
    return h ^ h >>> 7 ^ h >>> 4;
  };
  if (keys.some((key) => !Number.isInteger(key) || key < 0)) {
    throw new RangeError("a case key is a whole number from 0");
  }
  if (new Set(keys).size !== keys.length) throw new RangeError("a record cannot hold a case key twice");
  const isRun = (length) => keys.length === length && keys.every((key) => key < length);
  if (!keys.every((key) => key < 16) && !isRun(21) && !isRun(451)) {
    throw new RangeError("no compile here pins the order of this key set, whose table size is unknown");
  }
  return [...keys].sort((a, b) => hash(a) - hash(b));
}
var INTER_DEVICE_DELAY_VALUES = compilerCaseOrder(Array.from({ length: 21 }, (_, value2) => value2));
var SEND_PRELUDE_LOADED = 1;
var SEND_PRELUDE_LOAD = BYTE_REGISTER_LOAD << 8 | SEND_PRELUDE_LOADED;
var POWER_ON_DELAY_CASES = 451;
var POWER_ON_DELAY_VALUES = compilerCaseOrder(Array.from({ length: POWER_ON_DELAY_CASES }, (_, value2) => value2));
var FIRMWARE_STATE_VARIABLES = {
  0: "second",
  1: "minute",
  2: "hour",
  3: "day of the month, where 0 is the 1st",
  4: "day of the week, where 0 is a Sunday",
  5: "month, zero based",
  6: "year since 2000",
  // Firmware owned by the same evidence as the clock, fixed per architecture and named by no config.
  // Sections 111 and 103 measured 8, 9, 10 and 11 on a Harmony One and read their level counts out of
  // the firmware, which is where the meanings come from and why they carry that scope.
  7: "firmware reserved, meaning unread",
  8: "display light band on arch 12, four levels",
  9: "battery gauge on arch 12, eight levels",
  10: "saved display light state on arch 12",
  11: "cached display light level on arch 12",
  12: "firmware reserved, meaning unread"
};
var FIRMWARE_STATE_VARIABLE_MAX_BY_ARCHITECTURE = {
  8: 17,
  9: 12,
  12: 17,
  14: 17
};
function firmwareStateVariableMax(architecture) {
  const stated2 = architecture === void 0 ? void 0 : FIRMWARE_STATE_VARIABLE_MAX_BY_ARCHITECTURE[architecture];
  return stated2 ?? Math.max(...Object.values(FIRMWARE_STATE_VARIABLE_MAX_BY_ARCHITECTURE));
}
var DELAY_PROPERTIES = [
  "PowerOnDelay",
  "DefaultPowerOnDelay",
  "InterDeviceDelay",
  "DefaultInterDeviceDelay"
];
var DELAY_NAME = new RegExp(`^(${DELAY_PROPERTIES.join("|")})_([0-9]+)$`);

// packages/codec/src/edit.ts
var EditError = class extends GspmError {
};
function diffRanges(a, b) {
  if (a.length !== b.length) throw new EditError(`lengths differ: ${a.length} and ${b.length}`);
  const out = [];
  let from;
  for (let i = 0; i < a.length; i += 1) {
    if (a[i] === b[i]) {
      if (from !== void 0) out.push({ start: from, length: i - from });
      from = void 0;
    } else if (from === void 0) {
      from = i;
    }
  }
  if (from !== void 0) out.push({ start: from, length: a.length - from });
  return out;
}
var FRAME_OWNERS = /* @__PURE__ */ new Set([
  "header",
  "section-table",
  "marker",
  "trailer"
]);
function applyEdits(c, edits) {
  const bytes = Uint8Array.from(c.blob);
  const stored = c.trailerChecksum;
  const actual = trailerChecksum(c.blob);
  if (stored !== actual) {
    throw new EditError(
      `the container's own trailer checksum is 0x${stored.toString(16)} and its bytes give 0x${actual.toString(16)}: it is damaged, and editing it would stamp the damage as valid`
    );
  }
  const owned = claims(c);
  const touched = /* @__PURE__ */ new Map();
  for (const edit of edits) {
    if (edit.bytes.length === 0) throw new EditError(`${edit.owner}: an empty edit`);
    if (edit.start < 0 || edit.start + edit.bytes.length > bytes.length) {
      throw new EditError(`${edit.owner}: outside the container`);
    }
    const frame = owned.find(
      (claim) => FRAME_OWNERS.has(claim.owner) && edit.start < claim.start + claim.length && claim.start < edit.start + edit.bytes.length
    );
    if (frame !== void 0) {
      throw new EditError(
        `${edit.owner}: 0x${edit.start.toString(16)} is inside the container frame (${frame.owner})`
      );
    }
    const inside = owned.some(
      (claim) => edit.start >= claim.start && edit.start + edit.bytes.length <= claim.start + claim.length
    );
    if (!inside) {
      throw new EditError(
        `${edit.owner}: 0x${edit.start.toString(16)} is not inside a structure any reader claims`
      );
    }
    for (let i = 0; i < edit.bytes.length; i += 1) {
      const at3 = edit.start + i;
      const other = touched.get(at3);
      if (other !== void 0) {
        throw new EditError(`${edit.owner} and ${other} both write 0x${at3.toString(16)}`);
      }
      touched.set(at3, edit.owner);
      bytes[at3] = edit.bytes[i];
    }
  }
  const sum = trailerChecksum(bytes);
  const at2 = bytes.length - TRAILER_CHECKSUM_OFFSET;
  bytes[at2] = sum & 255;
  bytes[at2 + 1] = sum >>> 8 & 255;
  return { bytes, changed: diffRanges(c.blob, bytes) };
}
function localTimestamp(when) {
  return timestampOf(
    when.getFullYear(),
    when.getMonth() + 1,
    when.getDate(),
    when.getHours(),
    when.getMinutes(),
    when.getSeconds()
  );
}
function timestampEdit(c, builtAt) {
  const bytes = clockRecordFields(builtAt);
  if (bytes === void 0) {
    throw new EditError(
      `${builtAt} is not a timestamp this record can hold: YYYY-MM-DDTHH:MM:SS, year ${CLOCK_FIRST_YEAR} to ${CLOCK_LAST_YEAR}, and a date that exists`
    );
  }
  const section = c.sections[CLOCK_RECORD_SLOT];
  if (section === void 0 || section.isNull) {
    throw new EditError("this container has no base slot 3, so a save cannot stamp it");
  }
  const off = c.blobOffsetOf(section.address);
  if (off === void 0) throw new EditError("base slot 3 is outside the container");
  if (clockRecord(c.blob, off) === void 0) {
    throw new EditError("base slot 3 does not hold a clock record, so it is not ours to overwrite");
  }
  if (bytes.length !== CLOCK_FIELD_COUNT) throw new EditError("the record is seven fields");
  return [{ start: off + CLOCK_FIELDS_OFFSET, bytes, owner: "slot-3-timestamp" }];
}
function clockStateEdits(c, builtAt) {
  const fields = clockRecordFields(builtAt);
  if (fields === void 0) {
    throw new EditError(
      `${builtAt} is not a timestamp this record can hold: YYYY-MM-DDTHH:MM:SS, year ${CLOCK_FIRST_YEAR} to ${CLOCK_LAST_YEAR}, and a date that exists`
    );
  }
  const records = stateRecords(c);
  if (records === void 0) {
    throw new EditError("this container has no base slot 13, so a save cannot stamp its clock");
  }
  if (records.length < CLOCK_FIELD_COUNT) {
    throw new EditError(
      `base slot 13 holds ${records.length} records and the clock is the first ${CLOCK_FIELD_COUNT}`
    );
  }
  const out = [];
  for (let index = 0; index < CLOCK_FIELD_COUNT; index += 1) {
    const record = records[index];
    const name = `slot-13 ${FIRMWARE_STATE_VARIABLES[index] ?? index}`;
    const most = CLOCK_STATE_MAXIMA[index];
    const value2 = fields[index];
    const stamped = most === void 0 ? value2 + 1 : most;
    if (most !== void 0 && record.second !== most && !(index === CLOCK_DAY_INDEX && record.second === most + 1)) {
      throw new EditError(
        `${name} declares a maximum of ${record.second} where the clock's is ${most}, so this is not the record we think it is`
      );
    }
    const off = c.blobOffsetOf(record.address);
    if (off === void 0) throw new EditError(`${name} is outside the container`);
    const bytes = most === void 0 || index === CLOCK_DAY_INDEX ? [value2 & 255, value2 >>> 8, stamped & 255, stamped >>> 8] : [value2 & 255, value2 >>> 8];
    out.push({ start: off, bytes: Uint8Array.from(bytes), owner: name });
  }
  return out;
}
function saveEdits(c, edits, builtAt) {
  return applyEdits(c, [...edits, ...timestampEdit(c, builtAt), ...clockStateEdits(c, builtAt)]);
}

// packages/codec/src/queue.ts
var ACTION_QUEUE_BYTES = 120;
var ACTION_QUEUE_INSTRUCTIONS = ACTION_QUEUE_BYTES / INSTRUCTION_LENGTH;
var STEP_CEILING = 2e4;
var QueueError = class extends Error {
};
function runOver(lists, list) {
  const first = lists[list];
  if (first === void 0) return void 0;
  const ring = [...first];
  let peak = ring.length;
  let executed = 0;
  while (ring.length > 0) {
    if (executed >= STEP_CEILING) return { peak, executed, terminated: false };
    executed += 1;
    const instruction = ring.shift();
    const pushed = enqueuedBy(instruction, lists);
    if (pushed.length === 0) continue;
    ring.unshift(...pushed);
    if (ring.length > peak) peak = ring.length;
  }
  return { peak, executed, terminated: true };
}
function enqueuedBy(instruction, lists) {
  if (instruction.opcode !== ACTION_LIST_INDEX_OPCODE) return [];
  return lists[instruction.operand] ?? [];
}
function overflowingLists(c) {
  return runs(c).filter((run2) => run2.terminated && run2.peak > ACTION_QUEUE_INSTRUCTIONS);
}
var RUNS = /* @__PURE__ */ new WeakMap();
function runs(c) {
  const cached = RUNS.get(c);
  if (cached !== void 0) return cached;
  const lists = c.actionLists();
  const out = [];
  if (lists !== void 0) {
    for (let list = 0; list < lists.length; list += 1) {
      const run2 = runOver(lists, list);
      if (run2 !== void 0) out.push({ ...run2, list });
    }
  }
  RUNS.set(c, out);
  return out;
}
function assertQueueFits(c) {
  const over = overflowingLists(c);
  if (over.length === 0) return;
  const worst = over.reduce((a, b) => b.peak > a.peak ? b : a);
  throw new QueueError(
    `${over.length} action list(s) do not fit the ${ACTION_QUEUE_INSTRUCTIONS} instruction queue: list ${worst.list} peaks at ${worst.peak}`
  );
}

// packages/codec/src/growth.ts
var IMPLIED_BY = {
  // The furniture. Nothing points at the frame, and its positions are the format's own arithmetic.
  header: { kind: "frame", because: "the container begins there" },
  "section-table": { kind: "frame", because: `a fixed ${SECTION_TABLE_OFFSET} bytes of header` },
  marker: {
    kind: "frame",
    because: "the section table, whose length is the pointer count times four"
  },
  trailer: { kind: "frame", because: "the end of the container, six bytes back" },
  // **The key table is not here, and that was measured rather than reasoned.** Nothing points at
  // the four bytes after the end marker, so it looked like a fourth frame position, and it is not:
  // it **is** base slot 6's first mode record, section 52, so the mode table names it like any
  // other mode. `test/growth.test.ts` demands every row be used, which is what caught the row.
  // Packed after something else, with nothing naming them.
  "slot-6-page-list-copy": {
    kind: "packed",
    because: "the page list before it, and nothing reads the copy at all, section 69"
  },
  "slot-15-band-pair": {
    kind: "packed",
    because: "group 9 continuing past the six entries its own header declares, section 103"
  },
  "slot-15-band-fields": {
    kind: "packed",
    because: "group 9 continuing, immediately after the pair, section 103"
  },
  // Runs, where one element growing moves every later one.
  "picture-bank": {
    kind: "chain",
    because: "the picture before it, and the first one by base slot 17 plus a two byte bias on arch 8, 9 and 14 and by a search over up to 1024 offsets on arch 12, sections 55 and 62"
  },
  "slot-11-program": {
    kind: "chain",
    because: "the instruction before it. A program is claimed instruction by instruction, because the generator shares tails, so only the first instruction of a program is ever addressed and a jump or a switch inside one names an absolute address like any other pointer"
  }
};

// packages/codec/src/frame.ts
var FAMILY = FAMILIES.find((one) => one.magic === "GSPM");

// packages/codec/src/statetables.ts
var StateTablesError = class extends Error {
};
function menuMarkerVariable() {
  return { first: 0, max: 3 };
}

// packages/codec/src/firmwaresections.ts
var LOG_AREAS = {
  12: { capacity: 16, start: 4194288, limit: 4194304 },
  14: { capacity: 16384, start: 1966080, limit: 2097152 }
};

// packages/codec/src/families/four-slot/geometry.ts
var FOUR_SLOT_LAYOUT = CORNER_LAYOUTS[14];
var FOUR_SLOT_ITEMS = FOUR_SLOT_LAYOUT.items;
var FOUR_SLOT_STORED_ORDER = FOUR_SLOT_LAYOUT.storedOrder;
var FOUR_SLOT_LEFT_X = FOUR_SLOT_LAYOUT.leftX;
var FOUR_SLOT_RIGHT_END = FOUR_SLOT_LAYOUT.rightEnd;
var FOUR_SLOT_LABEL_Y = FOUR_SLOT_LAYOUT.labelY;
var TWO_ROW_LABEL_Y = FOUR_SLOT_LAYOUT.twoRowLabelY;
var FOUR_SLOT_SCREEN_WIDTH = FOUR_SLOT_LAYOUT.screenWidth;
var FOUR_SLOT_ROWS = FOUR_SLOT_LAYOUT.rows;

// packages/codec/src/families/four-slot/devicemode.ts
function size(name, height, chars, widths) {
  if (chars.length !== widths.length) throw new Error(`${name}: ${chars.length} characters, ${widths.length} widths`);
  return { name, height, widths: new Map([...chars].map((ch, k2) => [ch, parseInt(widths[k2], 16)])) };
}
var LABEL_SIZES = [
  size(
    "15",
    15,
    " +-./0123456789:ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz",
    "4854588888888884baaa99ba48a8dab9ba98abfbba9898996994584c99996859ac997"
  ),
  size(
    "14 wide",
    14,
    " -./0123456789:ABCDEFGHIJKLMNOPRSTUVWXZabcdefghiklmnopqrstuvwxyz",
    "444577777777774b99988a94798b9a99989aea988788688474c888857489c987"
  ),
  size(
    "14",
    14,
    " -./0123456789:ABCDEFGHIJKLMNOPQRSTUVWXZabcdefghijklmnopqrstuvwxyz",
    "343577777777773a88876983787a898988789d98777776773573b777757578b886"
  ),
  size(
    "13",
    13,
    " -./012346789:ABCDEFGHIJKLMNOPRSTUVWXZabcdefghiklmnopqrstuvwxyz",
    "34356666666663978766873787a78787779c9867677577373b777757577b777"
  ),
  size(
    "11",
    11,
    " -./01234678:ABCDEFGHILMNOPRSTUVWXZabcdefghiklmnopqrstuvwxy",
    "33346666766639777768736978777678b87666665663639666646568a77"
  ),
  size(
    "10",
    10,
    "./126ACDGHILMNOPRSTVWZabcdefghilmnoprstuvwxy",
    "34555777773677767677a75656556633866645466866"
  )
];
var TITLE_RUNG = 2;
var TITLE_SIZE = LABEL_SIZES[TITLE_RUNG];
var LABEL_WIDTH = 59;
var LABEL_WRAP_WIDTH = LABEL_WIDTH - 1;

// packages/codec/src/icons.ts
import { createRequire } from "node:module";
var require2 = createRequire(import.meta.url);

// packages/codec/src/families/four-slot/statetables.ts
var ARCHITECTURE = 14;
var FIRMWARE_STATE_VARIABLE_COUNT = firmwareStateVariableMax(ARCHITECTURE) + 1;
var FIRMWARE_STATE_RECORDS = [
  [0, 2],
  [0, 3],
  [5, 7],
  [0, 7],
  [0, 32],
  [0, 1],
  [0, 32],
  [1, 1],
  [0, 3],
  [0, 1],
  [0, 3]
];
var NARROW_MAX_MEASURED = 100;
var WIDE_MAX_MEASURED = 254;
var FOUR_SLOT_STATE_TABLES = {
  measuredOn: "the thirteen arch 14 compiles",
  firmwareVariables: FIRMWARE_STATE_VARIABLE_COUNT,
  firmwareRecords: FIRMWARE_STATE_RECORDS,
  narrowMax: NARROW_MAX_MEASURED,
  wideMin: WIDE_MAX_MEASURED,
  // Two bytes, read off the readers' own table.
  caseCountWidth: VALUE_MAP_COUNT_WIDTH[ARCHITECTURE],
  // The three rollovers and the hour's call, and nothing on the minute but its rollover on the thirteen.
  minuteCall: false
};
function startSequenceVariables() {
  return [{ first: 0, max: 1 }, { first: 0, max: 1 }];
}
function activityStateVariables(activities5) {
  if (!Number.isInteger(activities5) || activities5 < 0) throw new StateTablesError(`an activity count is a whole number, not ${activities5}`);
  return [
    { stem: "CurrentActivityState_0", first: activities5, max: activities5 },
    { stem: "CurrentLocation", first: 0, max: 0 }
  ];
}

// packages/codec/src/families/four-slot/wiring.ts
var FIRMWARE_SCREENS = {
  "harmony-600": [
    "addActivityHere",
    "addActivities",
    "usbConnected",
    "lowBattery",
    "batteryBlank",
    "insertBatteries",
    "unableToCharge",
    "updateSuccessful",
    "upgradeSuccessful",
    "upgradeBlank",
    "readyToLearn",
    "commandReceived",
    "learnBlank",
    "terminateEntry"
  ],
  "harmony-650": [
    "addActivityHere",
    "addActivities",
    "usbConnected",
    "lowBattery",
    "batteryBlank",
    "insertBatteries",
    "unableToCharge",
    "updateSuccessful",
    "upgradeSuccessful",
    "upgradeBlank",
    "readyToLearn",
    "commandReceived",
    "learnBlank",
    "terminateEntry"
  ],
  "harmony-700": [
    "frame0",
    "frame1",
    "frame2",
    "frame3",
    "addActivityHere",
    "addActivities",
    "usbConnected",
    "lowBattery",
    "pleaseCharge",
    "batteryBlank",
    "insertBatteries",
    "unableToCharge",
    "updateSuccessful",
    "upgradeSuccessful",
    "upgradeBlank",
    "readyToLearn",
    "commandReceived",
    "learnBlank",
    "terminateEntry"
  ]
};
var WIRING_ARCHITECTURE = 14;
var LOG_AREA = LOG_AREAS[WIRING_ARCHITECTURE];
var PARAMETERS_COMMON = {
  g0: [44],
  g1: [3, 5, 10, 32],
  g2: [44],
  g4: [96, 98, 308, 310, 768, 770],
  g6: [2025, 2075, 2375, 2425, 2475, 2525, 3300, 3300, 3300, 3300, 3300, 3300, 3300, 3300],
  g7: [0],
  g8: [1800, 10980]
};
var GROUP5_600_650 = [2025, 2075, 2100, 2125, 2200, 2525, 3300, 3300, 3300, 3300, 3300, 3300, 3300, 3300];
var PARAMETER_VALUES = {
  "harmony-600": [
    PARAMETERS_COMMON.g0,
    PARAMETERS_COMMON.g1,
    PARAMETERS_COMMON.g2,
    [1, 3, 5, 32],
    PARAMETERS_COMMON.g4,
    GROUP5_600_650,
    PARAMETERS_COMMON.g6,
    PARAMETERS_COMMON.g7,
    PARAMETERS_COMMON.g8
  ],
  "harmony-650": [
    PARAMETERS_COMMON.g0,
    PARAMETERS_COMMON.g1,
    PARAMETERS_COMMON.g2,
    [10, 20, 8, 32],
    PARAMETERS_COMMON.g4,
    GROUP5_600_650,
    PARAMETERS_COMMON.g6,
    PARAMETERS_COMMON.g7,
    PARAMETERS_COMMON.g8
  ],
  "harmony-700": [
    PARAMETERS_COMMON.g0,
    PARAMETERS_COMMON.g1,
    PARAMETERS_COMMON.g2,
    [3, 5, 10, 32],
    PARAMETERS_COMMON.g4,
    PARAMETERS_COMMON.g6,
    PARAMETERS_COMMON.g6,
    PARAMETERS_COMMON.g7,
    PARAMETERS_COMMON.g8
  ]
};
var asWiring = (one) => ({ op: one.opcode, operand: one.operand });
var PUSH_MODE2 = asWiring(PUSH_MODE);
var POP_MODE2 = asWiring(POP_MODE);
var load = (k2) => ({ op: STATE_BAND, operand: BYTE_REGISTER_LOAD << 8 | k2 });
var LOAD_ONE = load(1);
var LOAD_ZERO = load(0);
var LOAD_TWO = load(2);
var SIX_BYTE = asWiring(DEFERRED);

// packages/codec/src/screenrecords.ts
var ScreenRecordError = class extends Error {
};

// packages/codec/src/families/four-slot/firmwarescreens.ts
var body = (y, text2, x) => x === void 0 ? { text: text2, font: "body", y } : { text: text2, font: "body", y, x };
var large = (y, text2) => ({ text: text2, font: "large", y });
var LEFT = 0;
var FIRMWARE_SCREEN_TEMPLATES = {
  frame0: { keys: "battery", lines: [], exit: false },
  frame1: { keys: "battery", lines: [], exit: false },
  frame2: { keys: "battery", lines: [], exit: false },
  frame3: { keys: "battery", lines: [], exit: false },
  addActivityHere: {
    keys: "placeholder",
    exit: true,
    lines: [
      body(30, "Use the Harmony", LEFT),
      body(45, "setup software to", LEFT),
      body(60, "add an Activity on", LEFT),
      body(75, "this button.", LEFT)
    ]
  },
  addActivities: {
    keys: "placeholder",
    exit: true,
    lines: [body(30, "Use the Harmony", LEFT), body(45, "setup software to", LEFT), body(60, "add Activities.", LEFT)]
  },
  usbConnected: { keys: "usb", lines: [large(96, "USB Connected")], exit: false },
  lowBattery: { keys: "low battery", lines: [large(5, "Low Battery")], exit: true },
  pleaseCharge: { keys: "battery", lines: [large(5, "Please charge your"), large(19, "remote")], exit: false },
  batteryBlank: { keys: "battery", lines: [], exit: false },
  insertBatteries: { keys: "battery", lines: [body(61, "Insert batteries")], exit: false },
  unableToCharge: { keys: "battery", lines: [body(61, "Unable to charge"), body(76, "batteries")], exit: false },
  updateSuccessful: { keys: "none", lines: [body(61, "Update Successful")], exit: false },
  upgradeSuccessful: { keys: "none", lines: [body(61, "Upgrade"), body(76, "Successful")], exit: false },
  upgradeBlank: { keys: "none", lines: [], exit: false },
  readyToLearn: { keys: "none", lines: [body(46, "Ready to learn"), body(61, "command from"), body(76, "other remote.")], exit: false },
  commandReceived: { keys: "none", lines: [body(61, "Command"), body(76, "Received")], exit: false },
  learnBlank: { keys: "none", lines: [], exit: false },
  terminateEntry: { keys: "none", lines: [body(61, "Terminate Entry")], exit: false }
};

// packages/codec/src/families/four-slot/pictures.ts
var solidRows = (colours) => colours.map((colour) => ({ inset: 0, end: colour, fill: colour }));
var TOP_BAR_ROWS = [
  65535,
  63422,
  63390,
  61277,
  59196,
  57116,
  57051,
  54970,
  54970,
  57051,
  57084,
  59196,
  61277,
  61310,
  63422,
  65503
];
var BOTTOM_BAR_TOP = 112;
var BOTTOM_BAR_ROWS = [
  { inset: 22, end: 65535, fill: 65535 },
  { inset: 20, end: 65535, fill: 65503 },
  { inset: 19, end: 65503, fill: 63390 },
  { inset: 18, end: 63422, fill: 61309 },
  { inset: 17, end: 63422, fill: 59197 },
  { inset: 17, end: 59196, fill: 59164 },
  { inset: 16, end: 63390, fill: 57051 },
  { inset: 16, end: 57116, fill: 54970 },
  ...[54970, 57051, 57116, 59196, 61309, 63390, 65503, 65535].map((colour) => ({ inset: 16, end: colour, fill: colour }))
];
var PLAIN = 10565;
var RED_CORNER = 47428;
var GREY_CORNER = 19017;
var HARMONY_650_PICTURES = [
  { name: "plain background", key: "e0340d0f8e2849ee", source: "rule", drawing: { kind: "fill", width: 128, height: 128, colour: PLAIN } },
  { name: "top bar", key: "e247f3ff422472de", source: "rule", drawing: { kind: "band", width: 128, height: 16, top: 0, rows: solidRows(TOP_BAR_ROWS) } },
  { name: "bottom bar", key: "9e81b982b33e2ff5", source: "rule", drawing: { kind: "band", width: 128, height: 128, top: BOTTOM_BAR_TOP, rows: BOTTOM_BAR_ROWS } },
  { name: "corner patch, plain", key: "424d7bff72f96dee", source: "rule", drawing: { kind: "fill", width: 12, height: 12, colour: PLAIN } },
  { name: "corner patch, red", key: "4c42bdc959b5ad48", source: "rule", drawing: { kind: "fill", width: 12, height: 10, colour: RED_CORNER } },
  { name: "corner patch, grey", key: "c7d320f981025b68", source: "rule", drawing: { kind: "fill", width: 12, height: 10, colour: GREY_CORNER } },
  { name: "device page of one item", key: "0061c06666b425f1", source: "artwork" },
  { name: "device page crossed", key: "45888f139bd13f9c", source: "artwork" },
  { name: "activity menu of two", key: "711cbbb1a44ca656", source: "artwork" },
  { name: "activity menu of one", key: "21bc4747e696eba8", source: "artwork" },
  { name: "working screen crossed", key: "a0d49b45e9df025c", source: "artwork" },
  { name: "start up picture", key: "a2368d93e91ee138", source: "artwork" },
  { name: "corner mark", key: "cb76b8c6387a1e4d", source: "artwork" },
  { name: "USB Connected", key: "7e808abe1ed752bb", source: "artwork" },
  { name: "Low Battery", key: "7fd39b38ae113d0f", source: "artwork" },
  { name: "battery blank screen", key: "c1ec5d0d18399e44", source: "artwork" },
  { name: "upgrade and learn blank screens", key: "fbc28ca10ff306c4", source: "artwork" },
  { name: "delay picker, dotted cross", key: "8a8bd4cfa704a94e", source: "left out" },
  { name: "delay screen, dotted line", key: "2bc3fa1bafa5449a", source: "left out" }
];

// packages/codec/src/families/four-slot/empty.ts
var EmptyConfigurationError = class extends Error {
};
var EMPTY_FONT_SETS = [
  { face: "R15", lettering: "shadowed" },
  { face: "F14", lettering: "plain" },
  { face: "R14", lettering: "shadowed" },
  { face: "F15", lettering: "shadowed" },
  { face: "F10", lettering: "shadowed" },
  { face: "F14W", lettering: "shadowed" },
  { face: "F13", lettering: "shadowed" },
  { face: "F11", lettering: "shadowed" },
  { face: "F14", lettering: "shadowed" }
];
function emptyModes(model) {
  const firmware = FIRMWARE_SCREENS[model].length;
  return { idleList: firmware, activityMenu: firmware + 1, off: firmware + 2 };
}
var EMPTY_MODES = emptyModes("harmony-650");
var EMPTY_VARIABLES = [
  ["activity", activityStateVariables(0)[0]],
  ["location", activityStateVariables(0)[1]],
  ["start", startSequenceVariables()[0]],
  ["flag", startSequenceVariables()[1]],
  ["menuMarker", menuMarkerVariable()],
  ["lowBattery", { first: 0, max: 1 }],
  // Starts at 1, where every compile of Logitech's starts it at 0: the Off screen, "Turning system off", is
  // entered only while it is 1, and nothing on a remote set it on the bench Harmony 700, which read 0 over
  // USB and showed no Off screen with two files of ours, todo-compile-700.md 2.3. Logitech's own setter is the
  // tour's start list, run by an entry point nobody has seen run, section 357; a file of ours holds no tour.
  ["tourMark", { first: 1, max: 1 }],
  ["usb", { first: 0, max: 3 }]
];
function emptyFont(face, lettering) {
  const k2 = EMPTY_FONT_SETS.findIndex((one) => one.face === face && one.lettering === lettering);
  if (k2 < 0) throw new EmptyConfigurationError(`an empty configuration holds no ${lettering} ${face}`);
  return k2;
}
var EMPTY_SCREEN_FONTS = {
  body: emptyFont("R15", "shadowed"),
  large: emptyFont("R14", "shadowed"),
  menu: emptyFont("F14", "plain"),
  off: emptyFont("R14", "shadowed")
};

// packages/codec/src/families/four-slot/chrome.ts
var FOUR_SLOT_TITLE_XY = [0, 2];
var DEVICES_KEY_TAG = KEY_EVENT_PRESS << KEY_EVENT_SHIFT | 25;
var SCAN_FOUR_TAG = KEY_EVENT_PRESS << KEY_EVENT_SHIFT | 4;
var MENU_TOP_LINE_Y = FOUR_SLOT_TITLE_XY[1];

// packages/codec/src/families/four-slot/skins.ts
var HARMONY_650_SKINS = /* @__PURE__ */ new Set([72, 74]);

// packages/codec/src/families/four-slot/backgrounds.ts
var BLENDED_LETTER_SKINS = /* @__PURE__ */ new Set([...HARMONY_650_SKINS, 66, 71, 73]);
var OUR_LOOK_SKINS = /* @__PURE__ */ new Set([...BLENDED_LETTER_SKINS]);
var nameByKey = new Map(HARMONY_650_PICTURES.map((entry) => [entry.key, entry.name]));

// packages/codec/src/families/four-slot/choices.ts
var FOUR_SLOT_CHOICES = {
  letters: "logitech",
  blendLetters: false,
  letterInks: { shadowed: 65535, plain: 8452, shadow: 0 },
  faceWeights: Object.fromEntries(LETTERING_FACES.map((face) => [face, defaultWeight(face)])),
  pictures: "logitech",
  icons: {
    "start up picture": "remote",
    "corner mark": "wifi",
    "USB Connected": "usb",
    "Low Battery": "battery-alert-variant-outline",
    "battery blank screen": "battery-off-outline",
    "upgrade and learn blank screens": "sync",
    "charging 1": "battery-charging-20",
    "charging 2": "battery-charging-50",
    "charging 3": "battery-charging-80",
    "charging 4": "battery-charging-100",
    "charged": "battery-check-outline"
  },
  iconColour: 65535,
  iconBackground: 10565,
  backgrounds: "designed",
  // Decided on 10 October 2026, until a user's setting replaces them.
  stateColours: {
    device: rgbTo565(184, 32, 55),
    activity: rgbTo565(18, 37, 200),
    idle: rgbTo565(1, 136, 53)
  },
  // Grey 2 of sixteen: red and blue 4 of 31, green 8 of 63.
  oneLookColour: 8452,
  barColour: 65535,
  labelTooWide: "smaller font",
  activityKeys: {
    WatchTV: "Watch TV",
    WatchDvd: "Watch a Movie",
    ListenToMusic: "Listen to Music",
    Custom: void 0
  },
  // This track's settings, `todo-compile-650.md`: the screen lit 20 seconds, the 650's default (6.2.13),
  // the tilt sensor on (4.3.3), and the Remote Assistant, the restore of saved delays, Help and the tour
  // all left out (4.3.2, 3.13, 7.4, section 360). The boot step is the Harmony 700's alone.
  settings: {
    glowTime: 20,
    tiltSensor: true,
    remoteAssistant: false,
    bootStep: false,
    tourShown: false,
    delayRestore: false,
    help: false
  },
  // In tenths. The inter device delay: 15 of the 17 devices with commands Logitech compiled on the four
  // distinct Harmony 600, 650 and 700 configurations carry 5, one 10 and one 3. The power on delay: 9 of
  // the 15 devices with a `Power` variable there carry 15; the other six are 35 to 80 and include all four
  // televisions, none of which carries 15, so a television is better composed with the value given.
  delays: { powerOn: 15, interDevice: 5 }
};
var OUR_FOUR_SLOT_CHOICES = {
  ...FOUR_SLOT_CHOICES,
  letters: "oxanium",
  blendLetters: true,
  pictures: "ours",
  backgrounds: "state colours"
};

// packages/codec/src/families/four-slot/activityscreen.ts
var COUNTER_STEM = `${ACTIVITY_STATE_NAME}_0`;

// packages/codec/src/families/touch/menus.ts
var DEVICE_PAGE_SLOTS = [
  [6, 38],
  [89, 38],
  [6, 92],
  [89, 92],
  [6, 146],
  [89, 146]
];
var MENU_COUNTER_XY = [13, 18];
var MENU_EDGE_SCANS = [46, 47];

// packages/codec/src/families/touch/activitypictures.ts
var WHITE = rgbTo565(255, 255, 255);

// packages/codec/src/families/touch/screentemplate.ts
var CALL = 127;
var BAND = 31;
var STATE_WRITE = 128;
var SCREEN_WIDTH2 = 176;
var HALF = SCREEN_WIDTH2 / 2;
var k = (opcode, operand) => ({ kind: "constant", opcode, operand });
var n = (opcode, what) => ({ kind: "number", opcode, what });
var banded = (band, what) => ({ kind: "number", opcode: BAND, band, what });
var owns = (...steps) => ({ kind: "owns", steps });
var write = (value2) => ({ kind: "write", operand: value2 });
var named = (step, role) => {
  if (step.kind === "constant") throw new ScreenRecordError(`only a number, a write or a list step takes a role, not ${role}'s`);
  return { ...step, role };
};
var SWALLOW = k(0, 0);
var CLICK = k(117, 4042);
var LIST = n(CALL, "list");
var ENTER = n(126, "mode");
var RUN = n(115, "program");
var MAP = n(114, "map");
var TIMER_START = banded(235, "timer");
var TIMER_CANCEL = banded(234, "timer");
var lowByte = (opcode, high, what) => ({ kind: "number", opcode, band: high, what });
var TEST = (form) => lowByte(113, form, "variable");
var SET = k(7, 65535);
var lightOff = (...channels) => owns(...channels.map((one) => k(63, 49152 | one << 4)), write(0));
var PAGE_KEYS_OFF = lightOff(3, 1);
var LIGHT_5_OFF = lightOff(5);
var LIGHT_7_OFF = lightOff(7);
var ASSISTANT_ON = owns(k(7, 65531), named(LIST, "lights"), named(ENTER, "mode Remote Assistant start"), named(write(1), "assistant on variable"));
var HEADER = owns(named(RUN, "header 1"), named(RUN, "header 2"), named(RUN, "header 3"));
var PRESS = 128;
var press = (scan) => PRESS | scan;
var TAG_ENTER = 6;
var TAG_LEAVE = 7;
var TAG_HEADER = 45;
var TAG_CLOCK = 41;
var ARROWS = [[press(47), SWALLOW], [press(46), SWALLOW]];
var SCAN_38 = [press(38), SWALLOW];
var font = (which) => ({ op: "font", font: which });
var picture = (x, y) => ({ op: "picture", x, y });
var text = (word, x, y) => ({ op: "text", word, x, y });
var centred = (word, y) => text(word, { in: [0, SCREEN_WIDTH2] }, y);
var leftHalf = (word, y) => text(word, { in: [0, HALF] }, y);
var rightHalf = (word, y) => text(word, { in: [HALF, HALF] }, y);
var TITLE_AT = [6, 4];
function chrome(title, pages, fonts) {
  const head = title === void 0 ? [] : [font(fonts.title), text(title, TITLE_AT[0], TITLE_AT[1])];
  const count2 = pages > 1 ? [font(fonts.count), text(String(pages), 23, 18), text("pages", 35, 18)] : [];
  const again = title === void 0 ? [] : [...pages > 1 ? [font(fonts.title)] : [], text(title, TITLE_AT[0], TITLE_AT[1])];
  return [
    ...head,
    picture(0, 0),
    { op: "queue", step: named(RUN, "chrome 1") },
    ...count2,
    { op: "queue", step: owns(named(RUN, "chrome 2"), named(RUN, "chrome 3")) },
    ...again,
    { op: "return" }
  ];
}

// packages/codec/src/families/touch/clockheader.ts
var TEST2 = { kind: "number", opcode: 113, band: 1, what: "variable" };
var INCREMENT = { kind: "number", opcode: BAND, band: 242, what: "variable" };
var LOAD_ZERO2 = k(BAND, 64256);
var count = (variable) => owns(LOAD_ZERO2, owns(named(TEST2, variable), named(INCREMENT, variable)));
var MINUTE_LIST = owns(count("settle variable"), count("relight variable"));

// packages/codec/src/families/touch/statetables.ts
var ARCHITECTURE2 = 12;
var TOUCH_FIRMWARE_STATE_RECORDS = [
  [0, 2],
  [0, 3],
  [5, 7],
  [0, 7],
  [0, 32],
  [0, 1],
  [1, 1],
  [2, 4],
  [0, 3],
  [0, 1],
  [0, 3]
];
var TOUCH_STATE_TABLES = {
  measuredOn: "the 19 Harmony One compiles",
  // 0 to 17, section 284, as on the Harmony 600, 650 and 700.
  firmwareVariables: firmwareStateVariableMax(ARCHITECTURE2) + 1,
  firmwareRecords: TOUCH_FIRMWARE_STATE_RECORDS,
  // The widest one byte maximum on the 19; none holds a two byte variable but the compiler's first.
  narrowMax: 121,
  wideMin: void 0,
  // One byte, read off the readers' own table.
  caseCountWidth: VALUE_MAP_COUNT_WIDTH[ARCHITECTURE2],
  minuteCall: true
};

// packages/codec/src/families/touch/caseprograms.ts
var TOUCH_VALUE_MAP_ROLES = [
  "devices route",
  "working route",
  "select route",
  "idle",
  "menu",
  "help",
  "all off",
  "devices",
  "devices unread",
  "working",
  "select",
  "page",
  "assistant",
  "sound",
  "grid",
  "column"
];
var CLICK_INSTRUCTION = { opcode: CLICK.opcode, operand: CLICK.operand };
var CELL_WIDTH = 83;
var COLUMN = { cells: 3, columns: 1, width: 2 * CELL_WIDTH };

// packages/codec/src/families/touch/firmwarescreens.ts
var PRESS2 = 128;
var ENTER2 = 6;
var LEAVE = 7;
var HEADER2 = 45;
var TAG_0X30 = 48;
var CALL2 = 127;
var RUN_PROGRAM = 115;
var BAND2 = 31;
var TIMER_START2 = 235;
var TIMER_CANCEL2 = 234;
var TOUCH_FIRMWARE_KEYPAD = Array.from({ length: 55 }, (_, k2) => k2 + 1).filter((scan) => scan !== 41 && scan !== 42 && scan !== 54);
var nop = { opcode: 0, operand: 0 };
var below = (step) => ({ below: step });
var call = (role) => ({ opcode: CALL2, operand: "list", role });
var run = (role) => ({ opcode: RUN_PROGRAM, operand: "program", role });
var HEADER_RUNS = [run("header 1"), run("header 2"), run("header 3")];
var QUEUED_RUNS = [run("chrome 2"), run("chrome 3")];
var timerStart = { opcode: BAND2, band: TIMER_START2, operand: "timer" };
var timerCancel = { opcode: BAND2, band: TIMER_CANCEL2, operand: "timer" };
var fixed = (opcode, operand) => ({ opcode, operand });
var swallow = { kind: "swallow" };
var own = (...steps) => ({ kind: "own", steps });
var usbState = (value2) => owns(SET, named(write(value2), "usb variable"));
var usbKey = (byte, ...arm) => owns(k(BAND2, 64256 | byte), owns(named(TEST(128), "usb variable"), ...arm));
var SCREENS = [
  {
    // Entering writes 1 to a variable of the configuration's below the screen and lights channel 7 through the
    // wiring's list; leaving runs the wiring's `boot.3`, which writes it 0, and channel 7's off list.
    id: "lowBattery",
    name: "Low Battery",
    keys: own(nop, nop, nop),
    tags: [
      [ENTER2, own(below(owns(SET, named(write(1), "low battery variable"))), timerStart, call("light 7 on"))],
      [LEAVE, own(call("boot 3"), timerCancel, below(LIGHT_7_OFF))],
      "keys",
      [HEADER2, own(...HEADER_RUNS)]
    ],
    // Its OK: the click and the wiring's `settle.1`, on the page list and on its copy.
    queued: QUEUED_RUNS,
    second: [58, 103],
    lines: [["The battery level is low!", 143]],
    ok: true,
    scan49: owns(CLICK, named(LIST, "settle 1"))
  },
  {
    // Every key and entering write 1 below the screen; scan 46 and the two the keys override, 2 and 28, go
    // through a comparison; leaving runs the wiring's `boot.4` and a comparison of a variable of the
    // configuration's that looks the location's value map up.
    id: "usbConnected",
    name: "USB Connected",
    keys: own(below(usbState(1)), nop),
    tags: [
      [ENTER2, { kind: "below", step: usbState(1) }],
      [LEAVE, own(call("boot 4"), below(owns(k(BAND2, 64256), owns(named(TEST(0), "assistant variable"), named(MAP, "select route map")))))],
      "keys",
      [PRESS2 | 2, { kind: "below", step: usbKey(2, usbState(3), usbState(1)) }],
      [PRESS2 | 28, { kind: "below", step: usbKey(3, k(7, 65532), usbState(1)) }],
      [PRESS2 | 46, own(below(usbKey(1, usbState(2), usbState(1))), nop)]
    ],
    second: [56, 89],
    lines: [["USB Connected", 168]]
  },
  {
    // Leaving runs the wiring's `events` and the page keys' off list.
    id: "blankA",
    name: "blank, one",
    tags: [
      [PRESS2 | 47, swallow],
      [PRESS2 | 46, swallow],
      [ENTER2, own(fixed(7, 65531), fixed(BAND2, 65026), fixed(BAND2, 59397))],
      [LEAVE, own(fixed(7, 65531), fixed(BAND2, 64770), call("events"), below(PAGE_KEYS_OFF))]
    ],
    lines: []
  },
  {
    id: "blankB",
    name: "blank, two",
    tags: [
      [PRESS2 | 47, swallow],
      [PRESS2 | 46, swallow],
      [ENTER2, own(fixed(7, 65531), fixed(BAND2, 65027))],
      [LEAVE, own(fixed(BAND2, 64771), call("events"), below(PAGE_KEYS_OFF))]
    ],
    lines: []
  },
  ...[
    ["updateSuccessful", "Update Successful", 168],
    ["upgradeSuccess", "Upgrade Success", 168],
    ["updateInProgress", "Update in progress", 168],
    ["learning", "Learning...", 168],
    ["firmwareUpgrade", "Firmware upgrade in progress", 168]
  ].map(([id, line, y]) => ({
    id,
    name: line,
    tags: [
      [PRESS2 | 47, swallow],
      [PRESS2 | 46, swallow],
      [ENTER2, { kind: "direct", step: timerStart }],
      [LEAVE, { kind: "direct", step: timerCancel }],
      [HEADER2, own(...HEADER_RUNS)]
    ],
    queued: QUEUED_RUNS,
    lines: [[line, y]]
  })),
  {
    // Every key and tag 0x30 run the wiring's `lights`; leaving, channel 7's off list; its OK, the click and the
    // location's value map, on the page list and on its copy.
    id: "chargingProblem",
    name: "Charging problem",
    keys: own(call("lights"), nop, nop),
    tags: [
      "keys",
      [ENTER2, own(timerStart, call("light 7 on"))],
      [LEAVE, own(timerCancel, below(LIGHT_7_OFF))],
      [HEADER2, own(...HEADER_RUNS)],
      [TAG_0X30, own(call("lights"), nop, nop)]
    ],
    queued: QUEUED_RUNS,
    second: [43, 34],
    lines: [
      ["Charging problem.", 125],
      ["Contact customer support:", 137],
      ["http://supportinfo.", 149],
      ["harmonyremote.com", 161]
    ],
    ok: true,
    scan49: owns(CLICK, named(MAP, "working route map"))
  }
];
var TOUCH_FIRMWARE_SCREENS = SCREENS.map((screen) => screen.id);
function bindings(screen) {
  const binding = /* @__PURE__ */ new Map();
  const inserted = [];
  for (const one of screen.tags) {
    if (one === "keys") {
      for (const scan of TOUCH_FIRMWARE_KEYPAD) {
        const tag = PRESS2 | scan;
        if (!binding.has(tag)) inserted.push(tag);
        if (!binding.has(tag)) binding.set(tag, screen.keys);
      }
    } else {
      const [tag, bound] = one;
      if (!binding.has(tag)) inserted.push(tag);
      binding.set(tag, bound);
    }
  }
  return { inserted, binding };
}
var TOUCH_FIRMWARE_HIT_PAGES = SCREENS.map((screen) => {
  if (screen.ok === true) return "message and OK";
  return screen.lines.length === 0 ? "blank" : "message";
});
var TOUCH_FIRMWARE_OWN_LISTS = SCREENS.reduce((sum, screen) => {
  const { binding } = bindings(screen);
  return sum + [...binding.values()].filter((one) => one.kind === "own").length + (screen.queued === void 0 ? 0 : 1);
}, 0);

// packages/codec/src/families/touch/statusscreens.ts
var DISPLAY_TEST_CODE = 9;
var STATUS_LINES = [
  ["Go to Website", "to update settings"],
  ["USB", "Initialization"],
  ["Bootloader", "Locked"],
  ["Real Time Clock"],
  ["IR LEDs", "and", "Photodiode"],
  ["FLASH Memory", "ID"],
  ["FLASH Memory", "Erase"],
  ["FLASH Memory", "Write"],
  ["FLASH Memory", "Clear"],
  ["LCD Module", "Failed"],
  ["PLL Failure"],
  ["BootRAM", "Truncated"],
  ["Safe Mode"],
  ["Safe Mode", "Requested"],
  ["Battery Low"],
  ["Battery Fast", "Charge"],
  ["Battery Trickle\\Charge"],
  ["Battery Charge", "Complete"],
  ["IR Sending"],
  ["Invalid", "Configuration"],
  ["Bootloader", "Bad Image"],
  ["Bootloader", "Upgrade Failed"],
  ["Battery ADC", "Not Calibrated"],
  ["LightSense ADC", "Not Calibrated"],
  ["Revision ADC", "Not Calibrated"],
  ["Application", "Terminated"],
  ["Configuration", "Corrupted"],
  ["Missing", "License"],
  ["USB Connected"],
  ["Needs to be", "setup.", "Battery", "Charging"]
];
var STATUS_CODES = STATUS_LINES.map((_, code) => code);
var BLOCK_CENTRE = 168;
var LINE_PITCH = 12;
function statusScreen(code, fonts) {
  const rows = STATUS_LINES[code];
  if (rows === void 0) throw new ScreenRecordError(`there is no status code ${code}`);
  const top = BLOCK_CENTRE - LINE_PITCH / 2 * (rows.length - 1);
  const parts = [{ op: "chrome" }, font(fonts.body), ...rows.map((row2, r) => centred(row2, top + LINE_PITCH * r))];
  return {
    name: `Status ${code}`,
    own: [...ARROWS, [TAG_ENTER, TIMER_START], [TAG_LEAVE, TIMER_CANCEL], [TAG_HEADER, HEADER]],
    // The chrome's count font is never selected on a screen of one page, so the title role stands in for it.
    chrome: chrome(`System Message: ${code}`, 1, { title: fonts.title, count: fonts.title }),
    pages: [{ list: [], parts }]
  };
}
var BUILT_CODES = STATUS_CODES.filter((code) => code !== DISPLAY_TEST_CODE);
var SCREENS2 = BUILT_CODES.map((code) => statusScreen(code, { title: "title", body: "body" }));
var TOUCH_STATUS_SCREENS = SCREENS2.map((one) => one.name);

// packages/codec/src/families/touch/fixedscreens.ts
var FIRST_BLOCK = 48;
var BLOCKS = 6;
var LEFT_KEY = 43;
var font2 = (which) => font(which);
var chrome2 = (title, pages) => chrome(title, pages, { title: "title", count: "count" });
var leftKey = (...words) => [font2("key"), ...words.map(([word, y]) => text(word, { in: [0, HALF] }, y))];
var BACK = leftKey(["Back", 202]);
var pageNumber = (page) => [font2("count"), text(String(page), { endAt: 18 }, 18), text("/", 18, 18)];
var half = (x, y) => ({ x, y, width: 81, below: 20 });
var whole = (y) => ({ x: 6, y, width: 164, below: 19 });
var GRID = [half(6, 38), half(89, 38), half(6, 92), half(89, 92), half(6, 146), half(89, 146)];
function picker(name, title, own2, items, buttons, itemFont, back) {
  const pages = [];
  const count2 = Math.ceil(items.length / buttons.length);
  for (let p = 0; p < count2; p += 1) {
    const on = items.slice(p * buttons.length, (p + 1) * buttons.length);
    const parts = [{ op: "chrome" }];
    on.forEach((item, i) => {
      const b = buttons[i];
      parts.push(picture(b.x, b.y));
      if (i === 0) parts.push(font2(itemFont));
      parts.push(text(item.word, { in: [b.x, b.width] }, b.y + b.below));
    });
    parts.push(...BACK);
    if (count2 > 1) parts.push(...pageNumber(p + 1));
    const backScan = on.length < BLOCKS ? FIRST_BLOCK + on.length : LEFT_KEY;
    const list = [...on.map((item, i) => [press(FIRST_BLOCK + i), item.step]), [press(backScan), owns(CLICK, to(back))]];
    pages.push({ list, parts });
  }
  return { name, own: own2, chrome: chrome2(title, count2), pages };
}
var to = (screen) => named(ENTER, `mode ${screen}`);
var PAGE_KEYS_ON = named(LIST, "page keys on");
var LIGHT_5_ON = named(LIST, "light 5 on");
var LIGHT_7_ON = named(LIST, "light 7 on");
var EVENTS = named(LIST, "events");
var CLOCK_VARIABLE = "clock picker variable";
var TIME_OF_DAY_VARIABLE = "time of day variable";
var FIELD = { minute: 1, hour: 2, day: 3, month: 5, year: 6 };
var LEAVE_LIGHTS = [PAGE_KEYS_OFF, LIGHT_5_OFF];
var ENTER_LIGHTS = [PAGE_KEYS_ON, LIGHT_5_ON];
var setField = (field, value2) => {
  const key = `${field} ${value2}`;
  const made = SETTERS.get(key) ?? owns(SET, k(STATE_WRITE + field, value2));
  SETTERS.set(key, made);
  return made;
};
var SETTERS = /* @__PURE__ */ new Map();
function clockHandler({ head, w, map }) {
  const variable = named(banded(237, "variable"), CLOCK_VARIABLE);
  const form = `${w} ${map}`;
  const last = CLOCK_LAST.get(form) ?? owns(k(119, w), k(120, w), CLOCK_READ, k(BAND, 64256), named(banded(240, "variable"), CLOCK_VARIABLE), named(banded(238, "variable"), CLOCK_VARIABLE), named(MAP, map));
  CLOCK_LAST.set(form, last);
  const chain = owns(named(lowByte(112, 0, "variable"), CLOCK_VARIABLE), owns(...head, variable, ...head, last));
  return owns(k(BAND, 59136), variable, ...head, k(119, w), chain);
}
var CLOCK_LAST = /* @__PURE__ */ new Map();
var CLOCK_READ = owns(named(lowByte(112, 7, "variable"), CLOCK_VARIABLE), SWALLOW);
var fieldEnter = (field) => owns(k(BAND, 61184 | field), k(119, 6), k(BAND, 63350), k(7, 65527));
var twelve = (form, by) => owns(k(BAND, 64268), owns(k(113, form << 8 | 2), owns(k(BAND, 61442), k(BAND, 64e3 | by), k(BAND, 60930))));
function clockOwn(enter, field, single = false) {
  return [
    ...single ? ARROWS : [],
    [TAG_ENTER, owns(TIMER_START, ...enter)],
    [TAG_LEAVE, owns(TIMER_CANCEL, ...LEAVE_LIGHTS)],
    [TAG_CLOCK, clockHandler({ head: [k(BAND, 61184 | field)], w: 6, map: "clock grid map" })],
    SCAN_38,
    [TAG_HEADER, HEADER]
  ];
}
var MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December"
];
function dayPicker(days, back = "Month") {
  const items = Array.from({ length: days }, (_, d) => ({
    word: String(d + 1),
    step: owns(CLICK, setField(FIELD.day, d), k(7, 65528), to("Hour"))
  }));
  return picker(`Day ${days}`, "Day", clockOwn([fieldEnter(FIELD.day), ...ENTER_LIGHTS], FIELD.day), items, GRID, "item", back);
}
var LEAP_MONTH = "Month in a leap year";
function leapYearOffered(year) {
  return [year - 1, year, year + 1].find((one) => one % 4 === 0 && one % 100 !== 0 || one % 400 === 0);
}
var SENSITIVITY = [
  ["Very Low", 62728],
  ["Low", 62732],
  ["Medium", 62720],
  ["High", 62724],
  ["Very High", 62727]
];
function blank(index, kind, extra) {
  const enter = kind === "three" ? [k(7, 65531), k(BAND, 65027), TIMER_START] : [k(7, 65531), k(BAND, 65026), k(BAND, 59397), TIMER_START];
  const leave = kind === "three" ? [k(BAND, 64771), EVENTS, TIMER_CANCEL, PAGE_KEYS_OFF] : [k(7, 65531), k(BAND, 64770), EVENTS, TIMER_CANCEL, PAGE_KEYS_OFF];
  const ready = named(banded(242, "variable"), "ready variable");
  return {
    name: `Blank ${index}`,
    own: [...ARROWS, [TAG_ENTER, owns(...enter, ...extra ? [ready] : [])], [TAG_LEAVE, owns(...leave)], SCAN_38],
    chrome: [picture(0, 0), { op: "return" }],
    pages: [{ list: [], parts: [{ op: "chrome" }] }]
  };
}
var optionsKey = (page) => ({
  op: "switch",
  role: "options key variable",
  arms: [{ match: 0, parts: leftKey(["Activities", 202]) }, { match: 1, parts: leftKey(["Current", 196], ["Activity", 207]) }],
  then: page === void 0 ? [] : pageNumber(page)
});
var row = (y, ...words) => [picture(6, y), font2("wide"), ...words.map(([word, below2]) => text(word, { in: [6, 164] }, y + below2))];
var OPTIONS_KEY_MAP = named(MAP, "options key map");
var OPTIONS_SOUND_MAP = named(MAP, "options sound map");
var OPTIONS_DATE = owns(CLICK, named(ENTER, "options date"));
var OPTIONS_SENSITIVITY = owns(CLICK, named(ENTER, "options sensitivity"));
var OPTIONS_LIGHT_5_ON = named(LIST, "options light 5 on");
var OPTIONS_PAGE_KEYS_ON = named(LIST, "options page keys on");
var OPTIONS_LEAVE = [TAG_LEAVE, owns(TIMER_CANCEL, LIGHT_5_OFF, PAGE_KEYS_OFF, LIGHT_5_OFF)];
var optionsEnter = (...steps) => [TAG_ENTER, named(owns(TIMER_START, ...steps), "options enter")];
var OPTIONS_OWN = [
  // The wiring's on lists of channel 5, the page keys and channel 5 again, and the off lists in their order.
  optionsEnter(OPTIONS_LIGHT_5_ON, OPTIONS_PAGE_KEYS_ON, OPTIONS_LIGHT_5_ON),
  OPTIONS_LEAVE,
  SCAN_38,
  [TAG_HEADER, HEADER]
];
var OPTIONS_ONE_PAGE_OWN = [
  optionsEnter(OPTIONS_LIGHT_5_ON),
  OPTIONS_LEAVE,
  SCAN_38,
  [TAG_HEADER, HEADER]
];
var soundRow = (y) => ({
  op: "switch",
  role: "options sound variable",
  arms: [{ match: 0, parts: row(y, ["Turn Screen Sounds Off", 19]) }, { match: 1, parts: row(y, ["Turn Screen Sounds On", 19]) }],
  then: []
});
function optionsScreen(tour2) {
  if (!tour2) {
    const sounds = soundRow(92);
    return {
      name: "Options",
      own: [...ARROWS, ...OPTIONS_ONE_PAGE_OWN],
      chrome: chrome2("Options", 1),
      pages: [{
        list: [[press(48), OPTIONS_DATE], [press(49), OPTIONS_SOUND_MAP], [press(50), OPTIONS_SENSITIVITY], [press(51), OPTIONS_KEY_MAP]],
        parts: [
          { op: "chrome" },
          ...row(38, ["Date and Time", 19]),
          { ...sounds, then: [...row(146, ["Screen Sensitivity", 19]), optionsKey(void 0)] }
        ]
      }]
    };
  }
  return {
    name: "Options",
    own: OPTIONS_OWN,
    chrome: chrome2("Options", 2),
    pages: [
      {
        list: [
          [press(48), named(MAP, "options assistant map")],
          [press(49), owns(CLICK, ASSISTANT_ON)],
          [press(50), OPTIONS_DATE],
          [press(51), OPTIONS_KEY_MAP]
        ],
        parts: [{ op: "chrome" }, {
          op: "switch",
          role: "options assistant variable",
          arms: [
            { match: 3, parts: row(38, ["Turn Remote Assistant", 13], ["On", 25]) },
            { match: [0, 2], parts: row(38, ["Turn Remote Assistant", 13], ["Off", 25]) }
          ],
          then: [...row(92, ["Tutorial", 19]), picture(6, 146), text("Date and Time", { in: [6, 164] }, 165), optionsKey(1)]
        }]
      },
      {
        list: [[press(48), OPTIONS_SOUND_MAP], [press(49), OPTIONS_SENSITIVITY], [press(50), OPTIONS_KEY_MAP]],
        parts: [{ op: "chrome" }, { ...soundRow(38), then: [...row(92, ["Screen Sensitivity", 19]), optionsKey(2)] }]
      }
    ]
  };
}
function fixedScreens(year, tour2 = true) {
  const leap = leapYearOffered(year);
  const confirmation = (level) => ({
    name: `Sensitivity ${level}`,
    own: [...ARROWS, [TAG_ENTER, owns(TIMER_START, LIGHT_7_ON)], [TAG_LEAVE, owns(TIMER_CANCEL, LIGHT_7_OFF)], SCAN_38, [TAG_HEADER, HEADER]],
    chrome: chrome2(void 0, 1),
    pages: [{
      list: [[press(49), owns(CLICK, to("Options"))]],
      parts: [
        { op: "chrome" },
        font2("body"),
        centred("Screen sensitivity is set to", 105),
        centred(level, 117),
        font2("ok"),
        text("OK", { in: [HALF, HALF] }, 201)
      ]
    }]
  });
  const sensitivityButtons = [half(6, 38), half(89, 38), half(48, 92), half(6, 146), half(89, 146)];
  const hours = Array.from({ length: 12 }, (_, h) => `${h === 0 ? 12 : h}:00`);
  const yearOffset = 2001 - year & 65535;
  const yearHead = [k(BAND, 61184 | FIELD.year), k(121, yearOffset)];
  const monthDays = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const month = (name, february) => picker(
    name,
    "Month",
    clockOwn([fieldEnter(FIELD.month), ...ENTER_LIGHTS], FIELD.month),
    MONTHS.map((word, m) => ({ word, step: owns(CLICK, setField(FIELD.month, m), to(`Day ${m === 1 ? february : monthDays[m]}`)) })),
    GRID,
    "item",
    "Year"
  );
  const longBack = leap === void 0 ? "Month" : LEAP_MONTH;
  return [
    { ...statusScreen(DISPLAY_TEST_CODE, { title: "title", body: "body" }), name: "LCD Module Failed" },
    optionsScreen(tour2),
    picker(
      "Screen Sensitivity",
      "Screen Sensitivity",
      [...ARROWS, [TAG_ENTER, owns(TIMER_START, LIGHT_5_ON)], [TAG_LEAVE, owns(TIMER_CANCEL, ...LEAVE_LIGHTS)], SCAN_38, [TAG_HEADER, HEADER]],
      SENSITIVITY.map(([word, writes]) => ({ word, step: owns(CLICK, k(63, writes), to(`Sensitivity ${word}`)) })),
      sensitivityButtons,
      "item",
      "Options"
    ),
    ...SENSITIVITY.map(([level]) => confirmation(level)),
    picker(
      "Year",
      "Year",
      [
        ...ARROWS,
        [TAG_ENTER, owns(TIMER_START, ...yearHead, owns(k(119, 3), k(BAND, 63350), k(7, 65527)), LIGHT_5_ON)],
        [TAG_LEAVE, owns(TIMER_CANCEL, ...LEAVE_LIGHTS)],
        [TAG_CLOCK, clockHandler({ head: yearHead, w: 3, map: "clock column map" })],
        SCAN_38,
        [TAG_HEADER, HEADER]
      ],
      [year - 1, year, year + 1].map((one) => ({ word: String(one), step: owns(CLICK, setField(FIELD.year, one - 2e3), to(one === leap ? LEAP_MONTH : "Month")) })),
      [whole(38), whole(92), whole(146)],
      "wide",
      "Options"
    ),
    month("Month", 28),
    dayPicker(28),
    dayPicker(30, longBack),
    dayPicker(31, longBack),
    picker(
      "Hour",
      "Hour",
      clockOwn([twelve(3, 244), fieldEnter(FIELD.hour), ...ENTER_LIGHTS], FIELD.hour),
      hours.map((word, h) => ({ word, step: owns(CLICK, setField(FIELD.hour, h), to("Minute")) })),
      GRID,
      "item",
      "Day 31"
    ),
    picker(
      "Minute",
      "Minute",
      clockOwn([fieldEnter(FIELD.minute), ...ENTER_LIGHTS], FIELD.minute),
      Array.from({ length: 60 }, (_, m) => ({ word: String(m).padStart(2, "0"), step: owns(CLICK, setField(FIELD.minute, m), to("Time of Day")) })),
      GRID,
      "item",
      "Hour"
    ),
    // AM and PM write 0 and 1 to a variable the configuration chose, PM moving the hour on by twelve first.
    picker(
      "Time of Day",
      "Time of Day",
      [...ARROWS, [TAG_ENTER, owns(TIMER_START, LIGHT_5_ON)], [TAG_LEAVE, owns(TIMER_CANCEL, ...LEAVE_LIGHTS)], [TAG_HEADER, HEADER]],
      [
        { word: "AM", step: owns(CLICK, owns(SET, named(write(0), TIME_OF_DAY_VARIABLE)), k(7, 65529), to("Options")) },
        { word: "PM", step: owns(CLICK, twelve(2, 12), owns(SET, named(write(1), TIME_OF_DAY_VARIABLE)), k(7, 65529), to("Options")) }
      ],
      [half(6, 38), half(89, 38)],
      "item",
      "Minute"
    ),
    blank(1, "three", false),
    blank(2, "three", false),
    blank(3, "three", true),
    blank(4, "two", false),
    blank(5, "two", false),
    blank(6, "two", false),
    blank(7, "two", true),
    // A leap year's two last, so the twenty three keep their places in a description whatever the year.
    ...leap === void 0 ? [] : [month(LEAP_MONTH, 29), dayPicker(29, LEAP_MONTH)]
  ];
}
var TOUCH_FIXED_SCREENS = fixedScreens(2026).map((one) => one.name);

// packages/codec/src/families/touch/wiring.ts
var FIXED_TIMERS = [
  { name: "screenLight", duration: "screenLight", instruction: { call: "screenLight" } },
  { name: "screenLightAgain", duration: "screenLightAgain", instruction: { call: "screenLightAgain" } },
  { name: "lightTick", duration: 2, instruction: { call: "lightTick" } },
  { name: "lightsOut", duration: 1, instruction: { call: "lightsOut" } },
  { name: "readyReset", duration: 5, instruction: { call: "readyReset" } },
  { name: "ready5", duration: 5, instruction: { call: "ready5" } },
  { name: "enter5", duration: 5, instruction: { enter: "enter5.screen" } },
  ...Array.from({ length: 6 }, (_, k2) => ({
    name: `second${k2}`,
    duration: 1,
    instruction: { enter: k2 === 4 ? "ready.screen" : `second${k2}.screen` }
  }))
];

// packages/codec/src/families/touch/tourscreens.ts
var font3 = (which) => font(which);
var MARGIN = 10;
var TOUR_CHROME = [{ op: "constant", opcode: 1, operands: [0, 0, SCREEN_WIDTH2, 220, 0, 0] }, { op: "return" }];
var EXIT = [font3("tourExit"), text("Exit", { endAt: 163 }, 202)];
var lines = (...rows) => [font3("tour"), ...rows.map(([word, y]) => text(word, MARGIN, y))];
var ARROW = owns(CLICK, ENTER, SWALLOW);
var ENTER_LIGHTS2 = owns(LIST, LIST);
var LEAVE_LIGHTS2 = owns(LIGHT_7_OFF, PAGE_KEYS_OFF);
var ACTIVITIES = press(34);
var OFF = press(37);
var HELP = press(38);
function tour(name, right, left, keys, list, parts, handlers = [ENTER_LIGHTS2, LEAVE_LIGHTS2]) {
  return {
    name,
    own: [[press(47), right], [press(46), left], [TAG_ENTER, handlers[0]], [TAG_LEAVE, handlers[1]], ...keys],
    chrome: TOUR_CHROME,
    pages: [{ list, parts: [{ op: "chrome" }, ...parts] }]
  };
}
var touch = press;
var LEAVE_TOUR = owns(CLICK, owns(write(0), MAP));
var GO_ON = owns(CLICK, ENTER);
var TOUR = [
  tour(
    "Another Activity",
    ARROW,
    ARROW,
    [[ACTIVITIES, ENTER], [HELP, CLICK]],
    [[touch(50), LEAVE_TOUR], [touch(49), ENTER]],
    [picture(3, 118), ...lines(
      ["To select another Activity,", 39],
      ["simply press the Activities", 50],
      ["button.", 61],
      ["Press the right arrow to", 83],
      ["continue.", 94]
    ), ...EXIT]
  ),
  tour(
    "Help Button",
    SWALLOW,
    ARROW,
    [[HELP, ENTER]],
    [[touch(50), LEAVE_TOUR], [touch(49), ENTER]],
    [picture(8, 115), ...lines(
      ["Use the Help button if your", 45],
      ["Activity doesn't start", 56],
      ["properly.", 67],
      ["Press Help now.", 89]
    ), ...EXIT]
  ),
  tour(
    "Selecting Watch TV",
    ARROW,
    ARROW,
    [[HELP, CLICK]],
    [[touch(50), LEAVE_TOUR], [touch(49), ENTER]],
    [picture(30, 123), ...lines(
      ["Selecting the Watch TV", 32],
      ["Activity turns on the", 43],
      ["devices you use to watch", 54],
      ["TV.", 65],
      ["Press the right arrow to", 87],
      ["continue.", 98]
    ), ...EXIT]
  ),
  tour(
    "Display",
    ARROW,
    ARROW,
    [[HELP, CLICK]],
    [[touch(51), ENTER], [touch(52), LEAVE_TOUR]],
    // The two words centred on the picture's two 81 pixel buttons at x 6 and 89, "Display" of odd width.
    [
      picture(7, 133),
      font3("tourLabel"),
      text("Display", { in: [6, 81] }, 149),
      text("Aspect", { in: [89, 81] }, 149),
      ...lines(
        ["Look on the screen for", 43],
        ["functions you can't find", 54],
        ["elsewhere on the remote.", 65],
        ["Press the right arrow to", 87],
        ["continue.", 98]
      ),
      ...EXIT
    ]
  ),
  // The one screen that draws "Exit" first, and whose question is centred rather than at the margin.
  tour(
    "Help Asks",
    ARROW,
    ARROW,
    [[HELP, CLICK]],
    [[touch(50), ENTER], [touch(48), LEAVE_TOUR]],
    [
      ...EXIT,
      picture(21, 100),
      ...lines(
        ["Help asks you questions to", 32],
        ["get your Activity back on", 43],
        ["track. Press the right", 54],
        ["arrow to continue.", 65]
      ),
      centred("Is the TV on?", 135),
      // "Yes" and "No" centred on the two halves of the 133 pixel picture at x 21, [21, 87) and [88, 154): "Yes" of
      // odd width, and the Dutch "Ja" and "Nee" at 47 and 110 by the same rule, the blind reviewer's.
      font3("tourLabel"),
      text("Yes", { in: [21, 66] }, 168),
      text("No", { in: [88, 66] }, 168)
    ]
  ),
  tour(
    "Activities",
    SWALLOW,
    ARROW,
    [[ACTIVITIES, ENTER], [HELP, CLICK]],
    [[touch(50), LEAVE_TOUR], [touch(49), ENTER]],
    [picture(3, 118), ...lines(
      ["The Harmony remote uses", 25],
      ["Activities to give you", 36],
      ["simple one-touch control", 47],
      ["of your entertainment", 58],
      ["system.", 69],
      ["Press the Activities button", 91],
      ["now.", 102]
    ), ...EXIT]
  ),
  tour(
    "Watch TV",
    SWALLOW,
    ARROW,
    [[HELP, CLICK]],
    [[touch(50), ENTER], [touch(51), LEAVE_TOUR], [touch(48), GO_ON], [touch(49), GO_ON]],
    [
      picture(7, 135),
      font3("tourButton"),
      text("Watch TV", 69, 151),
      ...lines(
        ["Activities are what you", 33],
        ["actually do with your", 44],
        ["entertainment system, like", 55],
        ["watch TV or listen to", 66],
        ["music.", 77],
        ["Touch Watch TV now.", 99]
      ),
      ...EXIT
    ]
  ),
  // The tour's start: its enter and leave handlers are bound directly, the wiring's on list of channel 7 and
  // the off list built here.
  tour(
    "Welcome",
    ARROW,
    SWALLOW,
    [[HELP, CLICK]],
    [[touch(50), GO_ON], [touch(51), ENTER], [touch(48), GO_ON], [touch(49), ENTER], [touch(52), LEAVE_TOUR]],
    [
      picture(65, 137),
      font3("tourTitle"),
      text("Welcome!", MARGIN, 13),
      ...lines(
        ["Welcome to your", 56],
        ["Harmony One touch-", 67],
        ["screen remote. Touch", 78],
        ["the screen to learn", 89],
        ["more.", 100]
      ),
      ...EXIT
    ],
    [LIST, LIGHT_7_OFF]
  ),
  tour(
    "Arrows",
    ARROW,
    ARROW,
    [[HELP, CLICK]],
    [[touch(50), LEAVE_TOUR], [touch(49), ENTER]],
    [picture(7, 106), ...lines(
      ["Use the arrow buttons on", 35],
      ["the sides of this screen to", 46],
      ["move between pages.", 57],
      ["Press the right arrow now.", 79]
    ), ...EXIT]
  ),
  tour(
    "Off Button",
    SWALLOW,
    ARROW,
    [[HELP, CLICK], [OFF, ENTER]],
    [[touch(50), LEAVE_TOUR], [touch(49), ENTER]],
    [picture(7, 15), ...lines(
      ["To turn off your", 107],
      ["entertainment system,", 118],
      ["press the Off button.", 129],
      ["Press the Off button to", 151],
      ["continue.", 162]
    ), ...EXIT]
  ),
  tour(
    "Easy",
    SWALLOW,
    ARROW,
    [[HELP, CLICK]],
    [[touch(50), LEAVE_TOUR]],
    [picture(68, 148), ...lines(
      ["It's that easy!", 34],
      ["You can now enjoy your", 56],
      ["entertainment system", 67],
      ["with one-touch Activity", 78],
      ["control.", 89],
      ["Press Exit now.", 111]
    ), ...EXIT]
  )
];
var ASSISTANT_TITLE = "PowerOff:";
var ASSISTANT_HEAD = "Remote Assistant:";
var KEYS_Y = 201;
var LINE_PITCH2 = 12;
var BLOCK_CENTRE2 = 111;
function assistant(name, leave, keys, list, rows, below2) {
  const lists = Array(leave.length).fill(LIST);
  const top = BLOCK_CENTRE2 + LINE_PITCH2 / 2 - LINE_PITCH2 / 2 * (rows.length + 1);
  return {
    name,
    own: [
      ...ARROWS,
      [TAG_ENTER, owns(TIMER_START, ...lists)],
      [TAG_LEAVE, owns(TIMER_CANCEL, ...leave)],
      ...keys,
      [TAG_HEADER, HEADER]
    ],
    chrome: chrome(ASSISTANT_TITLE, 1, { title: "title", count: "title" }),
    pages: [{
      list,
      parts: [
        { op: "chrome" },
        font3("body"),
        ...[ASSISTANT_HEAD, ...rows].map((row2, r) => centred(row2, top + LINE_PITCH2 * r)),
        font3("ok"),
        ...below2
      ]
    }]
  };
}
var OK = [rightHalf("OK", KEYS_Y)];
var LEAVE_ASSISTANT = owns(k(BAND, 64257), owns(k(113, 32781), LIST, MAP));
var DEVICES_OFF_AGAIN = owns(k(BAND, 64257), owns(
  k(113, 32781),
  LIST,
  owns(k(BAND, 64256), owns(TEST(128), owns(ASSISTANT_ON, write(1), write(1)), MAP))
));
var HIDE = owns(owns(k(BAND, 64258), k(15, 65505)), LIST, k(15, 65507), k(15, 65507), owns(k(BAND, 64256), k(15, 65505)));
var DEVICES_OFF = ["Ensure all your devices are", "off.  If any devices are still on,", 'press "Help" now.'];
var assistantScreens = (onToTour) => [
  assistant(
    "Hide Question",
    [LIGHT_5_OFF, LIGHT_7_OFF],
    [],
    [[touch(50), owns(CLICK, LEAVE_ASSISTANT)], [touch(49), owns(CLICK, write(3), HIDE, ENTER)]],
    ["Do you want to hide the", "Remote Assistant?"],
    [leftHalf("Yes", KEYS_Y), rightHalf("No", KEYS_Y)]
  ),
  assistant(
    "Hidden",
    [LIGHT_7_OFF],
    [],
    [[touch(49), owns(CLICK, LEAVE_ASSISTANT)]],
    ["To hide the remote assistant,", "use the software to update", "the display settings for your", "remote."],
    OK
  ),
  assistant(
    "Welcome",
    [LIGHT_7_OFF],
    [[press(34), write(1)]],
    [[touch(49), owns(CLICK, write(1), ENTER)]],
    ["Welcome to your remote."],
    OK
  ),
  assistant(
    "Devices Off",
    [LIGHT_7_OFF],
    [],
    [[touch(49), owns(CLICK, ENTER)]],
    DEVICES_OFF,
    OK
  ),
  assistant(
    "Devices Off Again",
    [LIGHT_7_OFF],
    [],
    [[touch(49), owns(CLICK, onToTour ? DEVICES_OFF_AGAIN : LEAVE_ASSISTANT)]],
    DEVICES_OFF,
    OK
  )
];
var TOUCH_TOUR_SCREENS = TOUR.map((one) => `Tour ${one.name}`);
var TOUCH_ASSISTANT_SCREENS = assistantScreens(true).map((one) => `Assistant ${one.name}`);

// packages/codec/src/families/touch/hitpages.ts
var BUTTON_ROWS = [38, 38 + SCREEN_ROW_PITCH, 38 + 2 * SCREEN_ROW_PITCH];
var half2 = (x, y) => ({ button: [x, y, 81] });
var whole2 = (y) => ({ button: [6, y, 164] });
var stated = (x, width, y, height) => ({ stated: [x, width, y, height] });
var GRID2 = [half2(6, 38), half2(89, 38), half2(6, 92), half2(89, 92), half2(6, 146), half2(89, 146)];
var OK_MESSAGE = stated(1257, 2791, 1369, 1292);
var MESSAGE = stated(1257, 2791, 1127, 969);
var SHAPES = [
  // The firmware screens, the head's first three modes: a message over the right key's "OK" (Low Battery and the
  // charging problem), a message alone (USB Connected and five others, code 9's and every status screen), blank.
  { name: "message and OK", namer: { screen: "lowBattery", page: 0 }, parts: [OK_MESSAGE, "right"] },
  { name: "message", namer: { screen: "usbConnected", page: 0 }, parts: [MESSAGE] },
  { name: "blank", namer: { screen: "blankA", page: 0 }, parts: [] },
  // A taller message over "OK": the five sensitivity confirmations and four of the Remote Assistant's screens.
  { name: "confirmation", namer: { screen: "Sensitivity Very Low", page: 0 }, parts: [stated(1257, 2791, 1240, 2584), "right"] },
  // The pickers' pages: six buttons and the left key, page keys 43 and 44 being the left key's code on a full page.
  { name: "six buttons", namer: { screen: "Minute", page: 0 }, parts: [...GRID2, "left"] },
  { name: "four buttons", namer: { screen: "Day 28", page: 4 }, parts: [...GRID2.slice(0, 4), "left"] },
  // The welcome tour, one page each, every one with "Exit" on the right key; its rectangles are drawn around
  // its pictures and paragraphs and no rule here gives them.
  {
    name: "Tour Another Activity",
    namer: { screen: "Tour Another Activity", page: 0 },
    parts: [stated(1257, 2600, 1159, 1372), stated(1257, 2299, 2241, 2018), "right"]
  },
  {
    name: "Tour Help Button",
    namer: { screen: "Tour Help Button", page: 0 },
    parts: [stated(1257, 2600, 1143, 1437), stated(1257, 2299, 2241, 2018), "right"]
  },
  {
    name: "Tour Selecting Watch TV",
    namer: { screen: "Tour Selecting Watch TV", page: 0 },
    parts: [stated(1486, 1554, 1159, 1292), stated(1257, 2299, 2290, 1970), "right"]
  },
  {
    name: "Tour Display",
    namer: { screen: "Tour Display", page: 0 },
    parts: [
      stated(1257, 2568, 1514, 775),
      stated(1257, 1284, 1547, 807),
      stated(2422, 1134, 1547, 807),
      stated(1257, 2299, 2128, 2131),
      "right"
    ]
  },
  // The one page whose right key comes first.
  {
    name: "Tour Help Asks",
    namer: { screen: "Tour Help Asks", page: 0 },
    parts: [
      "right",
      stated(1344, 2109, 1272, 1550),
      stated(1257, 2299, 2823, 1437),
      stated(1257, 2299, 1950, 403),
      stated(1359, 1014, 1337, 629),
      stated(2422, 1014, 1337, 629)
    ]
  },
  {
    name: "Tour Activities",
    namer: { screen: "Tour Activities", page: 0 },
    parts: [stated(1257, 2600, 1159, 1372), stated(1257, 2299, 2354, 1905), "right"]
  },
  {
    name: "Tour Watch TV",
    namer: { screen: "Tour Watch TV", page: 0 },
    parts: [stated(1257, 2568, 885, 1372), stated(1257, 2600, 1498, 807), stated(1257, 2299, 2273, 1986), "right"]
  },
  {
    name: "Tour Welcome",
    namer: { screen: "Tour Welcome", page: 0 },
    parts: [
      stated(2041, 745, 1288, 936),
      stated(1257, 2299, 3937, 323),
      stated(1257, 2061, 2225, 1695),
      stated(1257, 2791, 1272, 3165),
      "right"
    ]
  },
  {
    name: "Tour Arrows",
    namer: { screen: "Tour Arrows", page: 0 },
    parts: [stated(1257, 2299, 885, 1841), stated(1257, 2299, 2548, 1711), "right"]
  },
  {
    name: "Tour Off Button",
    namer: { screen: "Tour Off Button", page: 0 },
    parts: [stated(1257, 2584, 2855, 1340), stated(1257, 2299, 1127, 2051), "right"]
  },
  {
    name: "Tour Easy",
    namer: { screen: "Tour Easy", page: 0 },
    parts: [stated(2089, 666, 1208, 839), stated(1257, 2299, 2063, 2196), "right"]
  },
  // Three whole width buttons and the left key: the Year picker, and Options' first page, whose rows are the same
  // pictures.
  { name: "three rows", namer: { screen: "Year", page: 0 }, parts: [whole2(38), whole2(92), whole2(146), "left"] },
  { name: "one button", namer: { screen: "Day 31", page: 5 }, parts: [GRID2[0], "left"] },
  { name: "two rows", namer: { screen: "Options", page: 1 }, parts: [whole2(38), whole2(92), "left"] },
  // The Remote Assistant's question, "Yes" and "No" on the two keys below its message.
  {
    name: "question",
    namer: { screen: "Assistant Hide Question", page: 0 },
    parts: [stated(1257, 2791, 1240, 2584), "left", "right"]
  },
  // Screen Sensitivity's five buttons, the middle one alone on its row at x 48.
  {
    name: "sensitivity",
    namer: { screen: "Screen Sensitivity", page: 0 },
    parts: [half2(6, 38), half2(89, 38), half2(48, 92), half2(6, 146), half2(89, 146), "left"]
  },
  { name: "two buttons", namer: { screen: "Time of Day", page: 0 }, parts: [...GRID2.slice(0, 2), "left"] }
];
var QUESTION_BODY = stated(1257, 2791, 885, 2470);
var HELP_HIT_PARTS = {
  attempt: [stated(1257, 2791, 3146, 969), MESSAGE, stated(1914, 983, 2370, 532)],
  question: [OK_MESSAGE, "left", "right", QUESTION_BODY],
  nothing: [OK_MESSAGE, "right", QUESTION_BODY]
};
var LEAP_SHAPES = [
  { name: "five buttons", namer: { screen: "Day 29", page: 4 }, parts: [...GRID2.slice(0, 5), "left"] }
];
var TOUCH_HIT_PAGES = SHAPES.map((one) => one.name);
var TOUCH_LEAP_HIT_PAGES = LEAP_SHAPES.map((one) => one.name);

// packages/codec/src/families/touch/activityscreens.ts
var STARTUP_TAGS = [
  137,
  136,
  139,
  138,
  141,
  140,
  6,
  143,
  7,
  142,
  129,
  131,
  130,
  133,
  132,
  135,
  134,
  152,
  153,
  154,
  155,
  156,
  157,
  158,
  159,
  144,
  145,
  146,
  147,
  148,
  149,
  150,
  151,
  171,
  168,
  175,
  174,
  173,
  172,
  163,
  162,
  161,
  160,
  167,
  166,
  165,
  45,
  164,
  178,
  179,
  176,
  177,
  183,
  180,
  181
];
var STARTUP_KEYS = STARTUP_TAGS.filter((tag) => tag >= 128);
var PAUSE_OPCODE = 124;
var PAUSE = n(PAUSE_OPCODE, "pause");

// packages/codec/src/families/touch/activityscreen.ts
var SCREEN_WIDTH3 = 176;
var DEVICES_AREA = { x: 2406, width: 1150, y: 271, height: 1001, code: 48 };
var EDGE_AREAS = [
  { x: 765, width: 492, y: 1400, height: 2e3, code: MENU_EDGE_SCANS[0] },
  { x: 3556, width: 492, y: 1400, height: 2e3, code: MENU_EDGE_SCANS[1] }
];
var DEVICES_SCAN = DEVICES_AREA.code;
var COUNTER_AREA = [0, MENU_COUNTER_XY[1], SCREEN_WIDTH3, 11];

// packages/codec/src/families/touch/activitymenu.ts
var SELECT = banded(255, "set");
var ROLE = /* @__PURE__ */ new WeakMap();
var roled = (step, role) => {
  ROLE.set(step, role);
  return step;
};
var offWrite = (list) => {
  if (list.kind !== "owns") throw new ScreenRecordError("an off list is a list of its own");
  return list.steps[list.steps.length - 1];
};
roled(HEADER, "header");
roled(PAGE_KEYS_OFF, "page keys off");
roled(offWrite(PAGE_KEYS_OFF), "page keys variable");
roled(LIGHT_5_OFF, "light 5 off");
roled(offWrite(LIGHT_5_OFF), "light 5 variable");
roled(LIGHT_7_OFF, "light 7 off");
roled(offWrite(LIGHT_7_OFF), "light 7 variable");

// packages/codec/src/families/touch/devicelists.ts
var ROLE2 = /* @__PURE__ */ new WeakMap();
var roled2 = (step, role) => {
  ROLE2.set(step, role);
  return step;
};
var offWrite2 = (list) => {
  if (list.kind !== "owns") throw new ScreenRecordError("an off list is a list of its own");
  return list.steps[list.steps.length - 1];
};
var PAGE_KEYS_OFF2 = lightOff(2, 0);
var LIGHT_4_OFF = lightOff(4);
roled2(PAGE_KEYS_OFF2, "page keys off");
roled2(offWrite2(PAGE_KEYS_OFF2), "page keys variable");
roled2(LIGHT_4_OFF, "light 4 off");
roled2(offWrite2(LIGHT_4_OFF), "light 4 variable");
roled2(HEADER, "header");

// packages/codec/src/families/touch/emptywiring.ts
var EMPTY_TOUCH_REDRAW_CLASSES = [
  { name: "low battery", screens: ["firmware:lowBattery"] },
  {
    name: "progress and status",
    screens: [
      "firmware:updateSuccessful",
      "firmware:upgradeSuccess",
      "firmware:updateInProgress",
      "firmware:learning",
      "firmware:firmwareUpgrade",
      "status:every",
      "fixed:LCD Module Failed"
    ]
  },
  { name: "charging problem", screens: ["firmware:chargingProblem"] },
  { name: "activity menu", screens: ["activity menu"] },
  { name: "help after the attempt", screens: ["help:after"] },
  { name: "device lists", screens: ["idle device list", "device list"] },
  {
    name: "sensitivity confirmations",
    screens: ["fixed:Sensitivity Very High", "fixed:Sensitivity High", "fixed:Sensitivity Medium", "fixed:Sensitivity Low", "fixed:Sensitivity Very Low"]
  },
  { name: "Year and Options", screens: ["fixed:Year", "fixed:Options"] },
  { name: "Screen Sensitivity", screens: ["fixed:Screen Sensitivity"] },
  // With the two a leap year in the Year picker's range brings, which start the other clock pickers' timer on the
  // three compiles of Logitech's that hold them, section 434; a year with none holds neither, and the class is the rest.
  {
    name: "clock pickers",
    screens: [
      "fixed:Month",
      "fixed:Day 28",
      "fixed:Day 30",
      "fixed:Day 31",
      "fixed:Hour",
      "fixed:Minute",
      "fixed:Time of Day",
      "fixed:Month in a leap year",
      "fixed:Day 29"
    ]
  },
  { name: "help attempt", screens: ["help:attempt"] }
];
var EMPTY_TIMERS = [
  "redraw0",
  "second0",
  "screenLight",
  "redraw1",
  "second1",
  "readyReset",
  "second2",
  "screenLightAgain",
  "show3",
  "ready5",
  "lightsOut",
  "redraw2",
  "enter5",
  "second3",
  "second4",
  "lightTick",
  "second5",
  ...EMPTY_TOUCH_REDRAW_CLASSES.slice(3).map((_, k2) => `redraw${k2 + 3}`)
];
var EMPTY_TOUCH_VALUE_MAPS = TOUCH_VALUE_MAP_ROLES.filter((role) => role !== "assistant");

// packages/codec/src/families/touch/devicepages.ts
var DEVICE_PAGE_PADS = DEVICE_PAGE_SLOTS.length;
var DEVICE_MODE_SCANS = [
  ...Array.from({ length: 31 }, (_, k2) => k2 + 1),
  32,
  33,
  35,
  36,
  39,
  40,
  43,
  44,
  45,
  48,
  49,
  50,
  51,
  52,
  53
];
var ROLE3 = /* @__PURE__ */ new WeakMap();
var roled3 = (step, role) => {
  ROLE3.set(step, role);
  return step;
};
var offWrite3 = (list) => {
  if (list.kind !== "owns") throw new ScreenRecordError("an off list is a list of its own");
  return list.steps[list.steps.length - 1];
};
var LIGHT_4_OFF2 = lightOff(4);
var LIGHT_6_OFF = lightOff(6);
var PAGE_KEYS_OFF3 = lightOff(2, 0);
var OFF_LISTS = (() => {
  roled3(LIGHT_4_OFF2, "light 4 off");
  roled3(offWrite3(LIGHT_4_OFF2), "light 4 variable");
  roled3(LIGHT_6_OFF, "light 6 off");
  roled3(offWrite3(LIGHT_6_OFF), "light 6 variable");
  roled3(PAGE_KEYS_OFF3, "page keys off");
  roled3(offWrite3(PAGE_KEYS_OFF3), "page keys variable");
  return [LIGHT_4_OFF2, LIGHT_6_OFF, PAGE_KEYS_OFF3];
})();
var STAND_IN_PAGE = 4 + 12 + 1 + 4 + 4;

// packages/codec/src/families/touch/fontsets.ts
var LOGITECH_FIRST_CODES = "HySunMoTeWdhFriat12:34567890/ blvsw!OKUBCcpfgL.mGIzkREDPAq\\N";
var TOUCH_FIXED_CODES = LOGITECH_FIRST_CODES.length;
var TOUCH_GLYPH_ORDER = [
  ...LOGITECH_FIRST_CODES,
  ...LETTERING_CHARACTERS.filter((ch) => !LOGITECH_FIRST_CODES.includes(ch))
];

// packages/codec/src/families/touch/helpscreens.ts
var NO = press(50);
var YES = press(49);
var HELP_KEY = press(38);
var SEVEN = k(7, 65531);
var ENTER_1 = named(LIST, "enter list 1");
var ENTER_2 = named(LIST, "enter list 2");
var LEAVE_1 = named(LIST, "leave list 1");
var LEAVE_2 = named(LIST, "leave list 2");
var SEVEN_LIST = named(LIST, "seven list");
var QUESTION_START = named(TIMER_START, "question timer");
var QUESTION_CANCEL = named(TIMER_CANCEL, "question timer");
var ATTEMPT_START = named(TIMER_START, "attempt timer");
var ATTEMPT_CANCEL = named(TIMER_CANCEL, "attempt timer");
var LEAVES = named(MAP, "map");
var ENTER_PLAIN = owns(QUESTION_START, ENTER_1, ENTER_2);
var LEAVE_PLAIN = owns(QUESTION_CANCEL, LEAVE_1, LEAVE_2);
var tap = (...steps) => owns(CLICK, ...steps);
var LEAVE_HELP = tap(LEAVES);

// packages/codec/src/families/touch/smalltables.ts
var TOUCH_INSERTED_SECTION = Uint8Array.of(0, 0);

// packages/codec/src/families/touch/pictures.ts
var WHITE2 = rgbTo565(255, 255, 255);
var GREY = rgbTo565(128, 128, 128);
var GAUGE = { width: 20, height: 11 };
var gauge = (name, keys, level) => ({ name, keys, ...GAUGE, drawing: { kind: "gauge", level } });
var TOUCH_PICTURES = [
  // The status strip, drawn on every screen by the clock header's programs, base slot 11 entries 0 to 3, section 414:
  // the gauge (entry 0) by firmware variable 9, the charging gauge (entry 1) by variable 15 and its animation.
  gauge("battery gauge 0", ["9456810d25276362"], 0),
  gauge("battery gauge 1", ["ca19ca492942fa53"], 1),
  gauge("battery gauge 2", ["402c18090541ef9f"], 2),
  gauge("battery gauge 3", ["afad868e8f4fd88d"], 3),
  gauge("battery gauge 4, charging frame 2", ["95b021d99cc90028"], 4),
  gauge("battery gauge 5", ["7aac2447e6b89f52"], 5),
  gauge("battery gauge 6", ["9779e2d0beb2b95c"], 6),
  gauge("battery gauge 7, charged, charging frame 1", ["8b83e7aaed517cfc"], 7),
  gauge("charging frame 3", ["8573355a626e2b64"], 2),
  gauge("charging at gauge level 0", ["08067e086d9d4871"], 0),
  // The sending mark (entry 2), by firmware variable 17: on from 1 to 3, off at 0.
  { name: "sending mark on", keys: ["37f9efc9dc39dd18"], width: 22, height: 18, drawing: { kind: "icon", at: [3, -1], size: 18 } },
  { name: "sending mark off", keys: ["94b07bfb8f5b95d2"], width: 22, height: 18, drawing: { kind: "black" } },
  // The clock (entry 3), the strip the day and the time are drawn on.
  { name: "clock face", keys: ["799a9c1db81fb76c"], width: 88, height: 10, drawing: { kind: "black" } },
  // The firmware screens, section 409, and the screens a timer enters, section 411.
  { name: "Low Battery", keys: ["570b4c75e71d748e"], width: 61, height: 69, drawing: { kind: "icon", at: [0, 4], size: 61 } },
  { name: "USB Connected", keys: ["2643afb9a417f4ea"], width: 69, height: 91, drawing: { kind: "icon", at: [0, 11], size: 69 } },
  // The cross's paper is its circle: the picture is drawn once over the black fill of a firmware screen, so black
  // anywhere else draws nothing that shows and costs two bytes a pixel, section 428.
  {
    name: "charging problem",
    keys: ["a7a93475a4fc2216"],
    width: 87,
    height: 62,
    drawing: { kind: "icon", at: [26, 22], size: 40, paper: "circle" }
  },
  { name: "charging screen", keys: ["84b0eb05a60277bc"], width: 176, height: 220, drawing: { kind: "icon", at: [55, 100], size: 70 } },
  // The power off help, section 415, its questions' symbol, and the attempt screen's large sending mark.
  { name: "power", keys: ["d0538d4a44ffc9cd"], width: 62, height: 42, drawing: { kind: "icon", at: [13, 3], size: 36 } },
  { name: "sending, large", keys: ["e30dd73cab793715"], width: 62, height: 33, drawing: { kind: "icon", at: [16, -1], size: 33 } },
  // The settings screens' buttons, section 411: the pads of the clock pickers and Screen Sensitivity, the rows of the
  // Year picker and Options, three of Logitech's each, one per place.
  {
    name: "settings pad",
    keys: ["6bb86f8e249abfa9", "6bde0b9d59751b4c", "dc3b13c88d234a11"],
    width: 81,
    height: 50,
    drawing: { kind: "settings box" }
  },
  {
    name: "settings row",
    keys: ["081687e888fd4bfb", "39c3ce30ae35d411", "4c71e54675cafa8d"],
    width: 164,
    height: 50,
    drawing: { kind: "settings box" }
  },
  // 5.3.3: the background, named by 66 to 314 draw instructions a compile, the firmware and status screens among them,
  // and the three photographs, each drawn by two of the six blank screens a timer enters whose purpose is open.
  { name: "whole screen background", keys: ["4cb48913f37bd3c2"], width: 176, height: 220, drawing: { kind: "background" } },
  {
    name: "blank screen photographs",
    keys: ["a2eab2a5c8e07cc8", "8de220781ad6122f", "7827ee5ceb06103f"],
    width: 176,
    height: 220,
    drawing: { kind: "background" }
  }
];

// packages/codec/src/families/touch/builders.ts
var TOUCH_BUILT = [
  "firmware screens",
  "fixed screens",
  "tour and Remote Assistant",
  "status screens",
  "clock header",
  "help screens",
  "activity menu",
  "device pages",
  "device lists",
  "activity screens",
  "case programs",
  "hit pages",
  "wiring",
  "state tables",
  "raw slot 18",
  "number senders",
  "pictures"
];
var TOUCH_REBUILT = TOUCH_BUILT.filter((what) => what !== "pictures");

// packages/corpus/src/stamp.ts
var StampError = class extends Error {
};
function stampForWrite(bytes, when) {
  const container = parse(bytes);
  const computed = trailerChecksum(bytes);
  if (container.trailerChecksum !== computed) {
    throw new StampError(`the file states checksum 0x${container.trailerChecksum.toString(16)} and its bytes give 0x${computed.toString(16)}, so it is damaged and is not stamped`);
  }
  const at2 = localTimestamp(when);
  return { bytes: saveEdits(container, [], at2).bytes, at: at2 };
}

// mine/write650.ts
var RESTART_READ_ON = ["0.2"];
var DROP_READ_ON = ["0.2", "0.4"];
var Refusal = class extends Error {
};
var pastTheErase = false;
var resetSent = false;
var arg = (name) => {
  const at2 = process.argv.indexOf(`--${name}`);
  return at2 < 0 ? void 0 : process.argv[at2 + 1];
};
var say = (line) => {
  process.stdout.write(`${line}
`);
};
async function open() {
  const attached = await listHarmony();
  if (attached.length === 0) throw new Refusal("no remote is attached");
  if (attached.length > 1) throw new Refusal(`${attached.length} remotes are attached; refusing to guess`);
  const remote = new HarmonyRemote(await openHarmony({ productId: attached[0].productId }));
  await remote.drainLeftovers();
  return remote;
}
async function identify() {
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
async function write2() {
  const configPath = arg("config") ?? "";
  const basePath = arg("base") ?? "";
  const unitText = arg("unit") ?? "";
  if (!configPath || !basePath || !unitText) throw new Refusal("--config, --base and --unit are required");
  const commit = process.argv.includes("--commit");
  const asIs = process.argv.includes("--as-is");
  const dump = new Uint8Array(readFileSync(basePath));
  let wanted = new Uint8Array(readFileSync(configPath));
  if (asIs) {
    say("as-is: the file keeps its own stamp");
  } else {
    try {
      const result = stampForWrite(wanted, /* @__PURE__ */ new Date());
      wanted = result.bytes;
      say(`stamped ${result.at}`);
    } catch (error) {
      if (error instanceof StampError) throw new Refusal(`the file is damaged: ${error.message}`);
      throw error;
    }
  }
  const container = parse(wanted);
  const computed = trailerChecksum(wanted);
  if (container.trailerChecksum !== computed) throw new Refusal("the file's checksum does not match its bytes");
  try {
    assertQueueFits(container);
    assertStateTableConsistent(container);
  } catch (error) {
    if (error instanceof QueueError || error instanceof StateTableError) throw new Refusal(error.message);
    throw error;
  }
  if (wanted.length > dump.length) throw new Refusal("the base region is shorter than the configuration");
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
    say("unit identity matches the remote the base was read from");
    const base = CONFIG_REGION_BASE[architecture];
    const blockSize = ERASE_BLOCK_SIZE[architecture];
    const ceiling = WRITABLE_CEILING[architecture];
    const readBlock = async (address) => {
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
      say("RESULT nothing: the configuration is byte identical to what the remote holds");
      return;
    }
    const changed = [...dump].reduce((n2, b, at2) => b === target[at2] ? n2 : n2 + 1, 0);
    say(`${changed} byte(s) differ, in ${blocks.length} block(s): ${blocks.map((b) => `0x${b.toString(16)}`).join(", ")}`);
    for (const block of blocks) {
      if (block % blockSize !== 0 || block < base || block + blockSize > ceiling || block - base + blockSize > dump.length) {
        throw new Refusal(`block 0x${block.toString(16)} is outside what may be written or what the base covers`);
      }
    }
    const flashSize = NOMINAL_FLASH_SIZE[architecture];
    const plans = blocks.map((block) => {
      const offset = block - base;
      const transfers2 = transfersFor(block, blockSize);
      return {
        block,
        offset,
        transfers: transfers2,
        packets: reportCount(transfers2),
        intended: dump.subarray(offset, offset + blockSize),
        content: target.slice(offset, offset + blockSize),
        neighbours: flashSize === void 0 ? [] : neighbourBlocks(block, blockSize, flashSize)
      };
    });
    for (const plan of plans) {
      const live = await readBlock(plan.block);
      const differs = firstDifference(live, plan.intended);
      if (differs !== void 0 && !live.every((byte, k2) => byte === plan.content[k2] || byte === 255)) {
        throw new Refusal(`the remote differs from the base at 0x${(plan.block + differs).toString(16)}: the base is not this remote's current content. Read it again.`);
      }
    }
    say(`every block matches the base; plan: ${plans.length} erase(s), ${plans.reduce((n2, p) => n2 + p.packets, 0)} reports`);
    if (!commit) {
      say("RESULT dry-run: nothing was written");
      return;
    }
    assertFirstWriteAllowed();
    writeFileSync(`${configPath}.written`, wanted);
    const permission = {
      architecture,
      configLength: dump.length,
      originalDumpVerified: true,
      intendedVersion: {},
      versionBlock: versionBytes,
      identityBlock,
      permittedUnit
    };
    say("cache drop");
    await remote.invalidateCachedRegions(permission);
    for (const plan of plans) {
      await writeBlock({
        remote,
        permission,
        block: plan.block,
        blockSize,
        content: plan.content,
        neighbours: plan.neighbours,
        readBlock,
        log: (line) => say(line),
        onPastTheErase: (value2) => {
          pastTheErase = value2;
        },
        coversBlock: (address) => address >= base && address - base + blockSize <= dump.length,
        sourceName: basePath
      });
    }
    say("reading the configuration back");
    const back = new Uint8Array(wanted.length);
    for (let done = 0; done < wanted.length; done += MAX_TRANSFER) {
      const length = Math.min(MAX_TRANSFER, wanted.length - done);
      back.set(await remote.readFlash(base + done, length), done);
    }
    const wrong = firstDifference(back, wanted);
    if (wrong !== void 0) throw new Refusal(`the read back differs from the file at offset 0x${wrong.toString(16)}`);
    pastTheErase = false;
    say("the whole configuration reads back byte for byte identical to the file");
    if (RESTART_READ_ON.includes(identity.firmware)) {
      await remote.resetDevice(permission);
      resetSent = true;
      say("RESULT written: restart sent");
    } else {
      say("RESULT written: restart by hand (batteries out and in)");
    }
  } finally {
    try {
      await remote.close();
    } catch (error) {
      if (!resetSent) process.stderr.write(`(close: ${String(error)})
`);
    }
  }
}
var command = process.argv[2];
(command === "identify" ? identify() : command === "write" ? write2() : Promise.reject(new Refusal(`unknown command ${command}`))).catch((error) => {
  const known = error instanceof Refusal || error instanceof RailError || error instanceof RemoteError;
  process.stderr.write(`${failureLine(known ? error.message : String(error), pastTheErase)}
`);
  process.exit(1);
});
