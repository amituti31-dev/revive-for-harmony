var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};
var __copyProps = (to2, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to2, key) && key !== except)
        __defProp(to2, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to2;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// node_modules/.pnpm/opentype.js@2.0.0/node_modules/opentype.js/dist/opentype.js
var require_opentype = __commonJS({
  "node_modules/.pnpm/opentype.js@2.0.0/node_modules/opentype.js/dist/opentype.js"(exports, module) {
    var opentype2 = (() => {
      var __defProp2 = Object.defineProperty;
      var __getOwnPropDesc2 = Object.getOwnPropertyDescriptor;
      var __getOwnPropNames2 = Object.getOwnPropertyNames;
      var __hasOwnProp2 = Object.prototype.hasOwnProperty;
      var __export = (target, all) => {
        for (var name in all)
          __defProp2(target, name, { get: all[name], enumerable: true });
      };
      var __copyProps2 = (to2, from, except, desc) => {
        if (from && typeof from === "object" || typeof from === "function") {
          for (let key of __getOwnPropNames2(from))
            if (!__hasOwnProp2.call(to2, key) && key !== except)
              __defProp2(to2, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc2(from, key)) || desc.enumerable });
        }
        return to2;
      };
      var __toCommonJS = (mod) => __copyProps2(__defProp2({}, "__esModule", { value: true }), mod);
      var opentype_exports = {};
      __export(opentype_exports, {
        BoundingBox: () => bbox_default,
        Font: () => font_default,
        Glyph: () => glyph_default,
        Path: () => path_default,
        _parse: () => parse_default,
        load: () => load2,
        loadSync: () => loadSync,
        parse: () => parseBuffer
      });
      var TINF_OK = 0;
      var TINF_DATA_ERROR = -3;
      function Tree() {
        this.table = new Uint16Array(16);
        this.trans = new Uint16Array(288);
      }
      function Data(source, dest) {
        this.source = source;
        this.sourceIndex = 0;
        this.tag = 0;
        this.bitcount = 0;
        this.dest = dest;
        this.destLen = 0;
        this.ltree = new Tree();
        this.dtree = new Tree();
      }
      var sltree = new Tree();
      var sdtree = new Tree();
      var length_bits = new Uint8Array(30);
      var length_base = new Uint16Array(30);
      var dist_bits = new Uint8Array(30);
      var dist_base = new Uint16Array(30);
      var clcidx = new Uint8Array([
        16,
        17,
        18,
        0,
        8,
        7,
        9,
        6,
        10,
        5,
        11,
        4,
        12,
        3,
        13,
        2,
        14,
        1,
        15
      ]);
      var code_tree = new Tree();
      var lengths = new Uint8Array(288 + 32);
      function tinf_build_bits_base(bits, base, delta, first) {
        var i, sum;
        for (i = 0; i < delta; ++i) bits[i] = 0;
        for (i = 0; i < 30 - delta; ++i) bits[i + delta] = i / delta | 0;
        for (sum = first, i = 0; i < 30; ++i) {
          base[i] = sum;
          sum += 1 << bits[i];
        }
      }
      function tinf_build_fixed_trees(lt, dt) {
        var i;
        for (i = 0; i < 7; ++i) lt.table[i] = 0;
        lt.table[7] = 24;
        lt.table[8] = 152;
        lt.table[9] = 112;
        for (i = 0; i < 24; ++i) lt.trans[i] = 256 + i;
        for (i = 0; i < 144; ++i) lt.trans[24 + i] = i;
        for (i = 0; i < 8; ++i) lt.trans[24 + 144 + i] = 280 + i;
        for (i = 0; i < 112; ++i) lt.trans[24 + 144 + 8 + i] = 144 + i;
        for (i = 0; i < 5; ++i) dt.table[i] = 0;
        dt.table[5] = 32;
        for (i = 0; i < 32; ++i) dt.trans[i] = i;
      }
      var offs = new Uint16Array(16);
      function tinf_build_tree(t, lengths2, off, num) {
        var i, sum;
        for (i = 0; i < 16; ++i) t.table[i] = 0;
        for (i = 0; i < num; ++i) t.table[lengths2[off + i]]++;
        t.table[0] = 0;
        for (sum = 0, i = 0; i < 16; ++i) {
          offs[i] = sum;
          sum += t.table[i];
        }
        for (i = 0; i < num; ++i) {
          if (lengths2[off + i]) t.trans[offs[lengths2[off + i]]++] = i;
        }
      }
      function tinf_getbit(d) {
        if (!d.bitcount--) {
          d.tag = d.source[d.sourceIndex++];
          d.bitcount = 7;
        }
        var bit = d.tag & 1;
        d.tag >>>= 1;
        return bit;
      }
      function tinf_read_bits(d, num, base) {
        if (!num)
          return base;
        while (d.bitcount < 24) {
          d.tag |= d.source[d.sourceIndex++] << d.bitcount;
          d.bitcount += 8;
        }
        var val = d.tag & 65535 >>> 16 - num;
        d.tag >>>= num;
        d.bitcount -= num;
        return val + base;
      }
      function tinf_decode_symbol(d, t) {
        while (d.bitcount < 24) {
          d.tag |= d.source[d.sourceIndex++] << d.bitcount;
          d.bitcount += 8;
        }
        var sum = 0, cur = 0, len = 0;
        var tag = d.tag;
        do {
          cur = 2 * cur + (tag & 1);
          tag >>>= 1;
          ++len;
          sum += t.table[len];
          cur -= t.table[len];
        } while (cur >= 0);
        d.tag = tag;
        d.bitcount -= len;
        return t.trans[sum + cur];
      }
      function tinf_decode_trees(d, lt, dt) {
        var hlit, hdist, hclen;
        var i, num, length;
        hlit = tinf_read_bits(d, 5, 257);
        hdist = tinf_read_bits(d, 5, 1);
        hclen = tinf_read_bits(d, 4, 4);
        for (i = 0; i < 19; ++i) lengths[i] = 0;
        for (i = 0; i < hclen; ++i) {
          var clen = tinf_read_bits(d, 3, 0);
          lengths[clcidx[i]] = clen;
        }
        tinf_build_tree(code_tree, lengths, 0, 19);
        for (num = 0; num < hlit + hdist; ) {
          var sym = tinf_decode_symbol(d, code_tree);
          switch (sym) {
            case 16:
              var prev = lengths[num - 1];
              for (length = tinf_read_bits(d, 2, 3); length; --length) {
                lengths[num++] = prev;
              }
              break;
            case 17:
              for (length = tinf_read_bits(d, 3, 3); length; --length) {
                lengths[num++] = 0;
              }
              break;
            case 18:
              for (length = tinf_read_bits(d, 7, 11); length; --length) {
                lengths[num++] = 0;
              }
              break;
            default:
              lengths[num++] = sym;
              break;
          }
        }
        tinf_build_tree(lt, lengths, 0, hlit);
        tinf_build_tree(dt, lengths, hlit, hdist);
      }
      function tinf_inflate_block_data(d, lt, dt) {
        for (; ; ) {
          var sym = tinf_decode_symbol(d, lt);
          if (sym === 256) {
            return TINF_OK;
          }
          if (sym < 256) {
            d.dest[d.destLen++] = sym;
          } else {
            var length, dist, offs2;
            var i;
            sym -= 257;
            length = tinf_read_bits(d, length_bits[sym], length_base[sym]);
            dist = tinf_decode_symbol(d, dt);
            offs2 = d.destLen - tinf_read_bits(d, dist_bits[dist], dist_base[dist]);
            for (i = offs2; i < offs2 + length; ++i) {
              d.dest[d.destLen++] = d.dest[i];
            }
          }
        }
      }
      function tinf_inflate_uncompressed_block(d) {
        var length, invlength;
        var i;
        while (d.bitcount > 8) {
          d.sourceIndex--;
          d.bitcount -= 8;
        }
        length = d.source[d.sourceIndex + 1];
        length = 256 * length + d.source[d.sourceIndex];
        invlength = d.source[d.sourceIndex + 3];
        invlength = 256 * invlength + d.source[d.sourceIndex + 2];
        if (length !== (~invlength & 65535))
          return TINF_DATA_ERROR;
        d.sourceIndex += 4;
        for (i = length; i; --i)
          d.dest[d.destLen++] = d.source[d.sourceIndex++];
        d.bitcount = 0;
        return TINF_OK;
      }
      function tinf_uncompress(source, dest) {
        var d = new Data(source, dest);
        var bfinal, btype, res;
        do {
          bfinal = tinf_getbit(d);
          btype = tinf_read_bits(d, 2, 0);
          switch (btype) {
            case 0:
              res = tinf_inflate_uncompressed_block(d);
              break;
            case 1:
              res = tinf_inflate_block_data(d, sltree, sdtree);
              break;
            case 2:
              tinf_decode_trees(d, d.ltree, d.dtree);
              res = tinf_inflate_block_data(d, d.ltree, d.dtree);
              break;
            default:
              res = TINF_DATA_ERROR;
          }
          if (res !== TINF_OK)
            throw new Error("Data error");
        } while (!bfinal);
        if (d.destLen < d.dest.length) {
          if (typeof d.dest.slice === "function")
            return d.dest.slice(0, d.destLen);
          else
            return d.dest.subarray(0, d.destLen);
        }
        return d.dest;
      }
      tinf_build_fixed_trees(sltree, sdtree);
      tinf_build_bits_base(length_bits, length_base, 4, 3);
      tinf_build_bits_base(dist_bits, dist_base, 2, 1);
      length_bits[28] = 0;
      length_base[28] = 258;
      function derive(v0, v1, v2, v3, t) {
        return Math.pow(1 - t, 3) * v0 + 3 * Math.pow(1 - t, 2) * t * v1 + 3 * (1 - t) * Math.pow(t, 2) * v2 + Math.pow(t, 3) * v3;
      }
      function BoundingBox() {
        this.x1 = Number.NaN;
        this.y1 = Number.NaN;
        this.x2 = Number.NaN;
        this.y2 = Number.NaN;
      }
      BoundingBox.prototype.isEmpty = function() {
        return isNaN(this.x1) || isNaN(this.y1) || isNaN(this.x2) || isNaN(this.y2);
      };
      BoundingBox.prototype.addPoint = function(x, y) {
        if (typeof x === "number") {
          if (isNaN(this.x1) || isNaN(this.x2)) {
            this.x1 = x;
            this.x2 = x;
          }
          if (x < this.x1) {
            this.x1 = x;
          }
          if (x > this.x2) {
            this.x2 = x;
          }
        }
        if (typeof y === "number") {
          if (isNaN(this.y1) || isNaN(this.y2)) {
            this.y1 = y;
            this.y2 = y;
          }
          if (y < this.y1) {
            this.y1 = y;
          }
          if (y > this.y2) {
            this.y2 = y;
          }
        }
      };
      BoundingBox.prototype.addX = function(x) {
        this.addPoint(x, null);
      };
      BoundingBox.prototype.addY = function(y) {
        this.addPoint(null, y);
      };
      BoundingBox.prototype.addBezier = function(x0, y0, x1, y1, x2, y2, x, y) {
        const p0 = [x0, y0];
        const p1 = [x1, y1];
        const p2 = [x2, y2];
        const p3 = [x, y];
        this.addPoint(x0, y0);
        this.addPoint(x, y);
        for (let i = 0; i <= 1; i++) {
          const b = 6 * p0[i] - 12 * p1[i] + 6 * p2[i];
          const a = -3 * p0[i] + 9 * p1[i] - 9 * p2[i] + 3 * p3[i];
          const c2 = 3 * p1[i] - 3 * p0[i];
          if (a === 0) {
            if (b === 0) continue;
            const t = -c2 / b;
            if (0 < t && t < 1) {
              if (i === 0) this.addX(derive(p0[i], p1[i], p2[i], p3[i], t));
              if (i === 1) this.addY(derive(p0[i], p1[i], p2[i], p3[i], t));
            }
            continue;
          }
          const b2ac = Math.pow(b, 2) - 4 * c2 * a;
          if (b2ac < 0) continue;
          const t1 = (-b + Math.sqrt(b2ac)) / (2 * a);
          if (0 < t1 && t1 < 1) {
            if (i === 0) this.addX(derive(p0[i], p1[i], p2[i], p3[i], t1));
            if (i === 1) this.addY(derive(p0[i], p1[i], p2[i], p3[i], t1));
          }
          const t2 = (-b - Math.sqrt(b2ac)) / (2 * a);
          if (0 < t2 && t2 < 1) {
            if (i === 0) this.addX(derive(p0[i], p1[i], p2[i], p3[i], t2));
            if (i === 1) this.addY(derive(p0[i], p1[i], p2[i], p3[i], t2));
          }
        }
      };
      BoundingBox.prototype.addQuad = function(x0, y0, x1, y1, x, y) {
        const cp1x = x0 + 2 / 3 * (x1 - x0);
        const cp1y = y0 + 2 / 3 * (y1 - y0);
        const cp2x = cp1x + 1 / 3 * (x - x0);
        const cp2y = cp1y + 1 / 3 * (y - y0);
        this.addBezier(x0, y0, cp1x, cp1y, cp2x, cp2y, x, y);
      };
      var bbox_default = BoundingBox;
      function Path() {
        this.commands = [];
        this.fill = "black";
        this.stroke = null;
        this.strokeWidth = 1;
      }
      var decimalRoundingCache = {};
      function roundDecimal(float, places) {
        const integerPart = Math.floor(float);
        const decimalPart = float - integerPart;
        if (!decimalRoundingCache[places]) {
          decimalRoundingCache[places] = {};
        }
        if (decimalRoundingCache[places][decimalPart] !== void 0) {
          const roundedDecimalPart2 = decimalRoundingCache[places][decimalPart];
          return integerPart + roundedDecimalPart2;
        }
        const roundedDecimalPart = +(Math.round(decimalPart + "e+" + places) + "e-" + places);
        decimalRoundingCache[places][decimalPart] = roundedDecimalPart;
        return integerPart + roundedDecimalPart;
      }
      function optimizeCommands(commands2) {
        let subpaths = [[]];
        let startX = 0, startY = 0;
        for (let i = 0; i < commands2.length; i += 1) {
          const subpath = subpaths[subpaths.length - 1];
          const cmd = commands2[i];
          const firstCommand = subpath[0];
          const secondCommand = subpath[1];
          const previousCommand = subpath[subpath.length - 1];
          const nextCommand = commands2[i + 1];
          subpath.push(cmd);
          if (cmd.type === "M") {
            startX = cmd.x;
            startY = cmd.y;
          } else if (cmd.type === "L" && (!nextCommand || nextCommand.type === "Z")) {
            if (!(Math.abs(cmd.x - startX) > 1 || Math.abs(cmd.y - startY) > 1)) {
              subpath.pop();
            }
          } else if (cmd.type === "L" && previousCommand && previousCommand.x === cmd.x && previousCommand.y === cmd.y) {
            subpath.pop();
          } else if (cmd.type === "Z") {
            if (firstCommand && secondCommand && previousCommand && firstCommand.type === "M" && secondCommand.type === "L" && previousCommand.type === "L" && previousCommand.x === firstCommand.x && previousCommand.y === firstCommand.y) {
              subpath.shift();
              subpath[0].type = "M";
            }
            if (i + 1 < commands2.length) {
              subpaths.push([]);
            }
          }
        }
        commands2 = [].concat.apply([], subpaths);
        return commands2;
      }
      function createSVGParsingOptions(options) {
        const defaultOptions = {
          decimalPlaces: 2,
          optimize: true,
          flipY: true,
          flipYBase: void 0,
          scale: 1,
          x: 0,
          y: 0
        };
        const newOptions = Object.assign({}, defaultOptions, options);
        return newOptions;
      }
      function createSVGOutputOptions(options) {
        if (parseInt(options) === options) {
          options = { decimalPlaces: options, flipY: false };
        }
        const defaultOptions = {
          decimalPlaces: 2,
          optimize: true,
          flipY: true,
          flipYBase: void 0
        };
        const newOptions = Object.assign({}, defaultOptions, options);
        return newOptions;
      }
      Path.prototype.fromSVG = function(pathData, options = {}) {
        if (typeof SVGPathElement !== "undefined" && pathData instanceof SVGPathElement) {
          pathData = pathData.getAttribute("d");
        }
        options = createSVGParsingOptions(options);
        this.commands = [];
        const number = "0123456789";
        const supportedCommands = "MmLlQqCcZzHhVv";
        const unsupportedCommands = "SsTtAa";
        const sign = "-+";
        let command = {};
        let buffer = [""];
        let isUnexpected = false;
        function parseBuffer2(buffer2) {
          return buffer2.filter((b) => b.length).map((b) => {
            let float = parseFloat(b);
            if (options.decimalPlaces || options.decimalPlaces === 0) {
              float = roundDecimal(float, options.decimalPlaces);
            }
            return float;
          });
        }
        function makeRelative(buffer2) {
          if (!this.commands.length) {
            return buffer2;
          }
          const lastCommand = this.commands[this.commands.length - 1];
          for (let i = 0; i < buffer2.length; i++) {
            buffer2[i] += lastCommand[i & 1 ? "y" : "x"];
          }
          return buffer2;
        }
        function applyCommand() {
          if (command.type === void 0) {
            return;
          }
          const commandType = command.type.toUpperCase();
          const relative = commandType !== "Z" && command.type.toUpperCase() !== command.type;
          let parsedBuffer = parseBuffer2(buffer);
          buffer = [""];
          if (!parsedBuffer.length && commandType !== "Z") {
            return;
          }
          if (relative && commandType !== "H" && commandType !== "V") {
            parsedBuffer = makeRelative.apply(this, [parsedBuffer]);
          }
          const currentX = this.commands.length ? this.commands[this.commands.length - 1].x || 0 : 0;
          const currentY = this.commands.length ? this.commands[this.commands.length - 1].y || 0 : 0;
          switch (commandType) {
            case "M":
              this.moveTo(...parsedBuffer);
              break;
            case "L":
              this.lineTo(...parsedBuffer);
              break;
            case "V":
              for (let i = 0; i < parsedBuffer.length; i++) {
                let offset = 0;
                if (relative) {
                  offset = this.commands.length ? this.commands[this.commands.length - 1].y || 0 : 0;
                }
                this.lineTo(currentX, parsedBuffer[i] + offset);
              }
              break;
            case "H":
              for (let i = 0; i < parsedBuffer.length; i++) {
                let offset = 0;
                if (relative) {
                  offset = this.commands.length ? this.commands[this.commands.length - 1].x || 0 : 0;
                }
                this.lineTo(parsedBuffer[i] + offset, currentY);
              }
              break;
            case "C":
              this.bezierCurveTo(...parsedBuffer);
              break;
            case "Q":
              this.quadraticCurveTo(...parsedBuffer);
              break;
            case "Z":
              if (this.commands.length < 1 || this.commands[this.commands.length - 1].type !== "Z") {
                this.close();
              }
              break;
          }
          if (this.commands.length) {
            for (const prop in this.commands[this.commands.length - 1]) {
              if (this.commands[this.commands.length - 1][prop] === void 0) {
                this.commands[this.commands.length - 1][prop] = 0;
              }
            }
          }
        }
        for (let i = 0; i < pathData.length; i++) {
          const token = pathData.charAt(i);
          const lastBuffer = buffer[buffer.length - 1];
          if (number.indexOf(token) > -1) {
            buffer[buffer.length - 1] += token;
          } else if (sign.indexOf(token) > -1) {
            if (!command.type && !this.commands.length) {
              command.type = "L";
            }
            if (token === "-") {
              if (!command.type || lastBuffer.indexOf("-") > 0) {
                isUnexpected = true;
              } else if (lastBuffer.length) {
                buffer.push("-");
              } else {
                buffer[buffer.length - 1] = token;
              }
            } else {
              if (!command.type || lastBuffer.length > 0) {
                isUnexpected = true;
              } else {
                continue;
              }
            }
          } else if (supportedCommands.indexOf(token) > -1) {
            if (command.type) {
              applyCommand.apply(this);
              command = { type: token };
            } else {
              command.type = token;
            }
          } else if (unsupportedCommands.indexOf(token) > -1) {
            throw new Error("Unsupported path command: " + token + ". Currently supported commands are " + supportedCommands.split("").join(", ") + ".");
          } else if (" ,	\n\r\f\v".indexOf(token) > -1) {
            buffer.push("");
          } else if (token === ".") {
            if (!command.type || lastBuffer.indexOf(token) > -1) {
              isUnexpected = true;
            } else {
              buffer[buffer.length - 1] += token;
            }
          } else {
            isUnexpected = true;
          }
          if (isUnexpected) {
            throw new Error("Unexpected character: " + token + " at offset " + i);
          }
        }
        applyCommand.apply(this);
        if (options.optimize) {
          this.commands = optimizeCommands(this.commands);
        }
        const flipY = options.flipY;
        let flipYBase = options.flipYBase;
        if (flipY === true && options.flipYBase === void 0) {
          const boundingBox = this.getBoundingBox();
          flipYBase = boundingBox.y1 + boundingBox.y2;
        }
        for (const i in this.commands) {
          const cmd = this.commands[i];
          for (const prop in cmd) {
            if (["x", "x1", "x2"].includes(prop)) {
              this.commands[i][prop] = options.x + cmd[prop] * options.scale;
            } else if (["y", "y1", "y2"].includes(prop)) {
              this.commands[i][prop] = options.y + (flipY ? flipYBase - cmd[prop] : cmd[prop]) * options.scale;
            }
          }
        }
        return this;
      };
      Path.fromSVG = function(path, options) {
        const newPath = new Path();
        return newPath.fromSVG(path, options);
      };
      Path.prototype.moveTo = function(x, y) {
        this.commands.push({
          type: "M",
          x,
          y
        });
      };
      Path.prototype.lineTo = function(x, y) {
        this.commands.push({
          type: "L",
          x,
          y
        });
      };
      Path.prototype.curveTo = Path.prototype.bezierCurveTo = function(x1, y1, x2, y2, x, y) {
        this.commands.push({
          type: "C",
          x1,
          y1,
          x2,
          y2,
          x,
          y
        });
      };
      Path.prototype.quadTo = Path.prototype.quadraticCurveTo = function(x1, y1, x, y) {
        this.commands.push({
          type: "Q",
          x1,
          y1,
          x,
          y
        });
      };
      Path.prototype.close = Path.prototype.closePath = function() {
        this.commands.push({
          type: "Z"
        });
      };
      Path.prototype.extend = function(pathOrCommands) {
        if (pathOrCommands.commands) {
          pathOrCommands = pathOrCommands.commands;
        } else if (pathOrCommands instanceof bbox_default) {
          const box = pathOrCommands;
          this.moveTo(box.x1, box.y1);
          this.lineTo(box.x2, box.y1);
          this.lineTo(box.x2, box.y2);
          this.lineTo(box.x1, box.y2);
          this.close();
          return;
        }
        Array.prototype.push.apply(this.commands, pathOrCommands);
      };
      Path.prototype.getBoundingBox = function() {
        const box = new bbox_default();
        let startX = 0;
        let startY = 0;
        let prevX = 0;
        let prevY = 0;
        for (let i = 0; i < this.commands.length; i++) {
          const cmd = this.commands[i];
          switch (cmd.type) {
            case "M":
              box.addPoint(cmd.x, cmd.y);
              startX = prevX = cmd.x;
              startY = prevY = cmd.y;
              break;
            case "L":
              box.addPoint(cmd.x, cmd.y);
              prevX = cmd.x;
              prevY = cmd.y;
              break;
            case "Q":
              box.addQuad(prevX, prevY, cmd.x1, cmd.y1, cmd.x, cmd.y);
              prevX = cmd.x;
              prevY = cmd.y;
              break;
            case "C":
              box.addBezier(prevX, prevY, cmd.x1, cmd.y1, cmd.x2, cmd.y2, cmd.x, cmd.y);
              prevX = cmd.x;
              prevY = cmd.y;
              break;
            case "Z":
              prevX = startX;
              prevY = startY;
              break;
            default:
              throw new Error("Unexpected path command " + cmd.type);
          }
        }
        if (box.isEmpty()) {
          box.addPoint(0, 0);
        }
        return box;
      };
      Path.prototype.draw = function(ctx) {
        const layers = this._layers;
        if (layers && layers.length) {
          for (let l = 0; l < layers.length; l++) {
            this.draw.call(layers[l], ctx);
          }
          return;
        }
        const image = this._image;
        if (image) {
          ctx.drawImage(image.image, image.x, image.y, image.width, image.height);
          return;
        }
        ctx.beginPath();
        for (let i = 0; i < this.commands.length; i += 1) {
          const cmd = this.commands[i];
          if (cmd.type === "M") {
            ctx.moveTo(cmd.x, cmd.y);
          } else if (cmd.type === "L") {
            ctx.lineTo(cmd.x, cmd.y);
          } else if (cmd.type === "C") {
            ctx.bezierCurveTo(cmd.x1, cmd.y1, cmd.x2, cmd.y2, cmd.x, cmd.y);
          } else if (cmd.type === "Q") {
            ctx.quadraticCurveTo(cmd.x1, cmd.y1, cmd.x, cmd.y);
          } else if (cmd.type === "Z" && this.stroke && this.strokeWidth) {
            ctx.closePath();
          }
        }
        if (this.fill) {
          ctx.fillStyle = this.fill;
          ctx.fill();
        }
        if (this.stroke) {
          ctx.strokeStyle = this.stroke;
          ctx.lineWidth = this.strokeWidth;
          ctx.stroke();
        }
      };
      Path.prototype.toPathData = function(options) {
        options = createSVGOutputOptions(options);
        function floatToString(v) {
          const rounded = roundDecimal(v, options.decimalPlaces);
          if (Math.round(v) === rounded) {
            return "" + rounded;
          } else {
            return rounded.toFixed(options.decimalPlaces);
          }
        }
        function packValues() {
          let s = "";
          for (let i = 0; i < arguments.length; i += 1) {
            const v = arguments[i];
            if (v >= 0 && i > 0) {
              s += " ";
            }
            s += floatToString(v);
          }
          return s;
        }
        let commandsCopy = this.commands;
        if (options.optimize) {
          commandsCopy = JSON.parse(JSON.stringify(this.commands));
          commandsCopy = optimizeCommands(commandsCopy);
        }
        const flipY = options.flipY;
        let flipYBase = options.flipYBase;
        if (flipY === true && flipYBase === void 0) {
          const tempPath = new Path();
          tempPath.extend(commandsCopy);
          const boundingBox = tempPath.getBoundingBox();
          flipYBase = boundingBox.y1 + boundingBox.y2;
        }
        let d = "";
        for (let i = 0; i < commandsCopy.length; i += 1) {
          const cmd = commandsCopy[i];
          if (cmd.type === "M") {
            d += "M" + packValues(
              cmd.x,
              flipY ? flipYBase - cmd.y : cmd.y
            );
          } else if (cmd.type === "L") {
            d += "L" + packValues(
              cmd.x,
              flipY ? flipYBase - cmd.y : cmd.y
            );
          } else if (cmd.type === "C") {
            d += "C" + packValues(
              cmd.x1,
              flipY ? flipYBase - cmd.y1 : cmd.y1,
              cmd.x2,
              flipY ? flipYBase - cmd.y2 : cmd.y2,
              cmd.x,
              flipY ? flipYBase - cmd.y : cmd.y
            );
          } else if (cmd.type === "Q") {
            d += "Q" + packValues(
              cmd.x1,
              flipY ? flipYBase - cmd.y1 : cmd.y1,
              cmd.x,
              flipY ? flipYBase - cmd.y : cmd.y
            );
          } else if (cmd.type === "Z") {
            d += "Z";
          }
        }
        return d;
      };
      Path.prototype.toSVG = function(options, pathData) {
        if (this._layers && this._layers.length) {
          console.warn("toSVG() does not support colr font layers yet");
        }
        if (this._image) {
          console.warn("toSVG() does not support SVG glyphs yet");
        }
        if (!pathData) {
          pathData = this.toPathData(options);
        }
        let svg = '<path d="';
        svg += pathData;
        svg += '"';
        if (this.fill !== void 0 && this.fill !== "black") {
          if (this.fill === null) {
            svg += ' fill="none"';
          } else {
            svg += ' fill="' + this.fill + '"';
          }
        }
        if (this.stroke) {
          svg += ' stroke="' + this.stroke + '" stroke-width="' + this.strokeWidth + '"';
        }
        svg += "/>";
        return svg;
      };
      Path.prototype.toDOMElement = function(options, pathData) {
        if (this._layers && this._layers.length) {
          console.warn("toDOMElement() does not support colr font layers yet");
        }
        if (!pathData) {
          pathData = this.toPathData(options);
        }
        const newPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
        newPath.setAttribute("d", pathData);
        if (this.fill !== void 0 && this.fill !== "black") {
          if (this.fill === null) {
            newPath.setAttribute("fill", "none");
          } else {
            newPath.setAttribute("fill", this.fill);
          }
        }
        if (this.stroke) {
          newPath.setAttribute("stroke", this.stroke);
          newPath.setAttribute("stroke-width", this.strokeWidth);
        }
        return newPath;
      };
      var path_default = Path;
      function fail(message) {
        throw new Error(message);
      }
      function argument(predicate, message) {
        if (!predicate) {
          fail(message);
        }
      }
      var check_default = { fail, argument, assert: argument };
      var LIMIT16 = 32768;
      var LIMIT32 = 2147483648;
      var MIN_16_16 = -(1 << 15);
      var MAX_16_16 = (1 << 15) - 1 + 1 / (1 << 16);
      var decode3 = {};
      var encode2 = {};
      var sizeOf = {};
      function constant(v) {
        return function() {
          return v;
        };
      }
      encode2.BYTE = function(v) {
        check_default.argument(v >= 0 && v <= 255, "Byte value should be between 0 and 255.");
        return [v];
      };
      sizeOf.BYTE = constant(1);
      encode2.CHAR = function(v) {
        return [v.charCodeAt(0)];
      };
      sizeOf.CHAR = constant(1);
      encode2.CHARARRAY = function(v) {
        if (v === null || typeof v === "undefined") {
          v = "";
          console.warn("CHARARRAY with undefined or null value encountered and treated as an empty string. This is probably caused by a missing glyph name.");
        }
        const b = [];
        for (let i = 0; i < v.length; i += 1) {
          b[i] = v.charCodeAt(i);
        }
        return b;
      };
      sizeOf.CHARARRAY = function(v) {
        if (typeof v === "undefined") {
          return 0;
        }
        return v.length;
      };
      encode2.USHORT = function(v) {
        return [v >> 8 & 255, v & 255];
      };
      sizeOf.USHORT = constant(2);
      encode2.SHORT = function(v) {
        if (v >= LIMIT16) {
          v = -(2 * LIMIT16 - v);
        }
        return [v >> 8 & 255, v & 255];
      };
      sizeOf.SHORT = constant(2);
      encode2.UINT24 = function(v) {
        return [v >> 16 & 255, v >> 8 & 255, v & 255];
      };
      sizeOf.UINT24 = constant(3);
      encode2.ULONG = function(v) {
        return [v >> 24 & 255, v >> 16 & 255, v >> 8 & 255, v & 255];
      };
      sizeOf.ULONG = constant(4);
      encode2.LONG = function(v) {
        if (v >= LIMIT32) {
          v = -(2 * LIMIT32 - v);
        }
        return [v >> 24 & 255, v >> 16 & 255, v >> 8 & 255, v & 255];
      };
      sizeOf.LONG = constant(4);
      encode2.FLOAT = function(v) {
        if (v > MAX_16_16 || v < MIN_16_16) {
          throw new Error(`Value ${v} is outside the range of representable values in 16.16 format`);
        }
        const fixedValue = Math.round(v * (1 << 16)) << 0;
        return encode2.ULONG(fixedValue);
      };
      sizeOf.FLOAT = sizeOf.ULONG;
      encode2.FIXED = encode2.ULONG;
      sizeOf.FIXED = sizeOf.ULONG;
      encode2.FWORD = encode2.SHORT;
      sizeOf.FWORD = sizeOf.SHORT;
      encode2.UFWORD = encode2.USHORT;
      sizeOf.UFWORD = sizeOf.USHORT;
      encode2.F2DOT14 = function(v) {
        return encode2.USHORT(v * 16384);
      };
      sizeOf.F2DOT14 = sizeOf.USHORT;
      encode2.LONGDATETIME = function(v) {
        return [0, 0, 0, 0, v >> 24 & 255, v >> 16 & 255, v >> 8 & 255, v & 255];
      };
      sizeOf.LONGDATETIME = constant(8);
      encode2.TAG = function(v) {
        check_default.argument(v.length === 4, "Tag should be exactly 4 ASCII characters.");
        return [
          v.charCodeAt(0),
          v.charCodeAt(1),
          v.charCodeAt(2),
          v.charCodeAt(3)
        ];
      };
      sizeOf.TAG = constant(4);
      encode2.Card8 = encode2.BYTE;
      sizeOf.Card8 = sizeOf.BYTE;
      encode2.Card16 = encode2.USHORT;
      sizeOf.Card16 = sizeOf.USHORT;
      encode2.OffSize = encode2.BYTE;
      sizeOf.OffSize = sizeOf.BYTE;
      encode2.SID = encode2.USHORT;
      sizeOf.SID = sizeOf.USHORT;
      encode2.NUMBER = function(v) {
        if (v >= -107 && v <= 107) {
          return [v + 139];
        } else if (v >= 108 && v <= 1131) {
          v = v - 108;
          return [(v >> 8) + 247, v & 255];
        } else if (v >= -1131 && v <= -108) {
          v = -v - 108;
          return [(v >> 8) + 251, v & 255];
        } else if (v >= -32768 && v <= 32767) {
          return encode2.NUMBER16(v);
        } else {
          return encode2.NUMBER32(v);
        }
      };
      sizeOf.NUMBER = function(v) {
        return encode2.NUMBER(v).length;
      };
      encode2.NUMBER16 = function(v) {
        return [28, v >> 8 & 255, v & 255];
      };
      sizeOf.NUMBER16 = constant(3);
      encode2.NUMBER32 = function(v) {
        return [29, v >> 24 & 255, v >> 16 & 255, v >> 8 & 255, v & 255];
      };
      sizeOf.NUMBER32 = constant(5);
      encode2.REAL = function(v) {
        let value = v.toString();
        const m = /\.(\d*?)(?:9{5,20}|0{5,20})\d{0,2}(?:e(.+)|$)/.exec(value);
        if (m) {
          const epsilon = parseFloat("1e" + ((m[2] ? +m[2] : 0) + m[1].length));
          value = (Math.round(v * epsilon) / epsilon).toString();
        }
        let nibbles = "";
        for (let i = 0, ii = value.length; i < ii; i += 1) {
          const c2 = value[i];
          if (c2 === "e") {
            nibbles += value[++i] === "-" ? "c" : "b";
          } else if (c2 === ".") {
            nibbles += "a";
          } else if (c2 === "-") {
            nibbles += "e";
          } else {
            nibbles += c2;
          }
        }
        nibbles += nibbles.length & 1 ? "f" : "ff";
        const out2 = [30];
        for (let i = 0, ii = nibbles.length; i < ii; i += 2) {
          out2.push(parseInt(nibbles.substr(i, 2), 16));
        }
        return out2;
      };
      sizeOf.REAL = function(v) {
        return encode2.REAL(v).length;
      };
      encode2.NAME = encode2.CHARARRAY;
      sizeOf.NAME = sizeOf.CHARARRAY;
      encode2.STRING = encode2.CHARARRAY;
      sizeOf.STRING = sizeOf.CHARARRAY;
      decode3.UTF8 = function(data, offset, numBytes) {
        const codePoints = [];
        const numChars = numBytes;
        for (let j = 0; j < numChars; j++, offset += 1) {
          codePoints[j] = data.getUint8(offset);
        }
        return String.fromCharCode.apply(null, codePoints);
      };
      decode3.UTF16 = function(data, offset, numBytes) {
        const codePoints = [];
        const numChars = numBytes / 2;
        for (let j = 0; j < numChars; j++, offset += 2) {
          codePoints[j] = data.getUint16(offset);
        }
        return String.fromCharCode.apply(null, codePoints);
      };
      encode2.UTF16 = function(v) {
        const b = [];
        for (let i = 0; i < v.length; i += 1) {
          const codepoint = v.charCodeAt(i);
          b[b.length] = codepoint >> 8 & 255;
          b[b.length] = codepoint & 255;
        }
        return b;
      };
      sizeOf.UTF16 = function(v) {
        return v.length * 2;
      };
      var eightBitMacEncodings = {
        "x-mac-croatian": (
          // Python: 'mac_croatian'
          "\xC4\xC5\xC7\xC9\xD1\xD6\xDC\xE1\xE0\xE2\xE4\xE3\xE5\xE7\xE9\xE8\xEA\xEB\xED\xEC\xEE\xEF\xF1\xF3\xF2\xF4\xF6\xF5\xFA\xF9\xFB\xFC\u2020\xB0\xA2\xA3\xA7\u2022\xB6\xDF\xAE\u0160\u2122\xB4\xA8\u2260\u017D\xD8\u221E\xB1\u2264\u2265\u2206\xB5\u2202\u2211\u220F\u0161\u222B\xAA\xBA\u03A9\u017E\xF8\xBF\xA1\xAC\u221A\u0192\u2248\u0106\xAB\u010C\u2026\xA0\xC0\xC3\xD5\u0152\u0153\u0110\u2014\u201C\u201D\u2018\u2019\xF7\u25CA\uF8FF\xA9\u2044\u20AC\u2039\u203A\xC6\xBB\u2013\xB7\u201A\u201E\u2030\xC2\u0107\xC1\u010D\xC8\xCD\xCE\xCF\xCC\xD3\xD4\u0111\xD2\xDA\xDB\xD9\u0131\u02C6\u02DC\xAF\u03C0\xCB\u02DA\xB8\xCA\xE6\u02C7"
        ),
        "x-mac-cyrillic": (
          // Python: 'mac_cyrillic'
          "\u0410\u0411\u0412\u0413\u0414\u0415\u0416\u0417\u0418\u0419\u041A\u041B\u041C\u041D\u041E\u041F\u0420\u0421\u0422\u0423\u0424\u0425\u0426\u0427\u0428\u0429\u042A\u042B\u042C\u042D\u042E\u042F\u2020\xB0\u0490\xA3\xA7\u2022\xB6\u0406\xAE\xA9\u2122\u0402\u0452\u2260\u0403\u0453\u221E\xB1\u2264\u2265\u0456\xB5\u0491\u0408\u0404\u0454\u0407\u0457\u0409\u0459\u040A\u045A\u0458\u0405\xAC\u221A\u0192\u2248\u2206\xAB\xBB\u2026\xA0\u040B\u045B\u040C\u045C\u0455\u2013\u2014\u201C\u201D\u2018\u2019\xF7\u201E\u040E\u045E\u040F\u045F\u2116\u0401\u0451\u044F\u0430\u0431\u0432\u0433\u0434\u0435\u0436\u0437\u0438\u0439\u043A\u043B\u043C\u043D\u043E\u043F\u0440\u0441\u0442\u0443\u0444\u0445\u0446\u0447\u0448\u0449\u044A\u044B\u044C\u044D\u044E"
        ),
        "x-mac-gaelic": (
          // http://unicode.org/Public/MAPPINGS/VENDORS/APPLE/GAELIC.TXT
          "\xC4\xC5\xC7\xC9\xD1\xD6\xDC\xE1\xE0\xE2\xE4\xE3\xE5\xE7\xE9\xE8\xEA\xEB\xED\xEC\xEE\xEF\xF1\xF3\xF2\xF4\xF6\xF5\xFA\xF9\xFB\xFC\u2020\xB0\xA2\xA3\xA7\u2022\xB6\xDF\xAE\xA9\u2122\xB4\xA8\u2260\xC6\xD8\u1E02\xB1\u2264\u2265\u1E03\u010A\u010B\u1E0A\u1E0B\u1E1E\u1E1F\u0120\u0121\u1E40\xE6\xF8\u1E41\u1E56\u1E57\u027C\u0192\u017F\u1E60\xAB\xBB\u2026\xA0\xC0\xC3\xD5\u0152\u0153\u2013\u2014\u201C\u201D\u2018\u2019\u1E61\u1E9B\xFF\u0178\u1E6A\u20AC\u2039\u203A\u0176\u0177\u1E6B\xB7\u1EF2\u1EF3\u204A\xC2\xCA\xC1\xCB\xC8\xCD\xCE\xCF\xCC\xD3\xD4\u2663\xD2\xDA\xDB\xD9\u0131\xDD\xFD\u0174\u0175\u1E84\u1E85\u1E80\u1E81\u1E82\u1E83"
        ),
        "x-mac-greek": (
          // Python: 'mac_greek'
          "\xC4\xB9\xB2\xC9\xB3\xD6\xDC\u0385\xE0\xE2\xE4\u0384\xA8\xE7\xE9\xE8\xEA\xEB\xA3\u2122\xEE\xEF\u2022\xBD\u2030\xF4\xF6\xA6\u20AC\xF9\xFB\xFC\u2020\u0393\u0394\u0398\u039B\u039E\u03A0\xDF\xAE\xA9\u03A3\u03AA\xA7\u2260\xB0\xB7\u0391\xB1\u2264\u2265\xA5\u0392\u0395\u0396\u0397\u0399\u039A\u039C\u03A6\u03AB\u03A8\u03A9\u03AC\u039D\xAC\u039F\u03A1\u2248\u03A4\xAB\xBB\u2026\xA0\u03A5\u03A7\u0386\u0388\u0153\u2013\u2015\u201C\u201D\u2018\u2019\xF7\u0389\u038A\u038C\u038E\u03AD\u03AE\u03AF\u03CC\u038F\u03CD\u03B1\u03B2\u03C8\u03B4\u03B5\u03C6\u03B3\u03B7\u03B9\u03BE\u03BA\u03BB\u03BC\u03BD\u03BF\u03C0\u03CE\u03C1\u03C3\u03C4\u03B8\u03C9\u03C2\u03C7\u03C5\u03B6\u03CA\u03CB\u0390\u03B0\xAD"
        ),
        "x-mac-icelandic": (
          // Python: 'mac_iceland'
          "\xC4\xC5\xC7\xC9\xD1\xD6\xDC\xE1\xE0\xE2\xE4\xE3\xE5\xE7\xE9\xE8\xEA\xEB\xED\xEC\xEE\xEF\xF1\xF3\xF2\xF4\xF6\xF5\xFA\xF9\xFB\xFC\xDD\xB0\xA2\xA3\xA7\u2022\xB6\xDF\xAE\xA9\u2122\xB4\xA8\u2260\xC6\xD8\u221E\xB1\u2264\u2265\xA5\xB5\u2202\u2211\u220F\u03C0\u222B\xAA\xBA\u03A9\xE6\xF8\xBF\xA1\xAC\u221A\u0192\u2248\u2206\xAB\xBB\u2026\xA0\xC0\xC3\xD5\u0152\u0153\u2013\u2014\u201C\u201D\u2018\u2019\xF7\u25CA\xFF\u0178\u2044\u20AC\xD0\xF0\xDE\xFE\xFD\xB7\u201A\u201E\u2030\xC2\xCA\xC1\xCB\xC8\xCD\xCE\xCF\xCC\xD3\xD4\uF8FF\xD2\xDA\xDB\xD9\u0131\u02C6\u02DC\xAF\u02D8\u02D9\u02DA\xB8\u02DD\u02DB\u02C7"
        ),
        "x-mac-inuit": (
          // http://unicode.org/Public/MAPPINGS/VENDORS/APPLE/INUIT.TXT
          "\u1403\u1404\u1405\u1406\u140A\u140B\u1431\u1432\u1433\u1434\u1438\u1439\u1449\u144E\u144F\u1450\u1451\u1455\u1456\u1466\u146D\u146E\u146F\u1470\u1472\u1473\u1483\u148B\u148C\u148D\u148E\u1490\u1491\xB0\u14A1\u14A5\u14A6\u2022\xB6\u14A7\xAE\xA9\u2122\u14A8\u14AA\u14AB\u14BB\u14C2\u14C3\u14C4\u14C5\u14C7\u14C8\u14D0\u14EF\u14F0\u14F1\u14F2\u14F4\u14F5\u1505\u14D5\u14D6\u14D7\u14D8\u14DA\u14DB\u14EA\u1528\u1529\u152A\u152B\u152D\u2026\xA0\u152E\u153E\u1555\u1556\u1557\u2013\u2014\u201C\u201D\u2018\u2019\u1558\u1559\u155A\u155D\u1546\u1547\u1548\u1549\u154B\u154C\u1550\u157F\u1580\u1581\u1582\u1583\u1584\u1585\u158F\u1590\u1591\u1592\u1593\u1594\u1595\u1671\u1672\u1673\u1674\u1675\u1676\u1596\u15A0\u15A1\u15A2\u15A3\u15A4\u15A5\u15A6\u157C\u0141\u0142"
        ),
        "x-mac-ce": (
          // Python: 'mac_latin2'
          "\xC4\u0100\u0101\xC9\u0104\xD6\xDC\xE1\u0105\u010C\xE4\u010D\u0106\u0107\xE9\u0179\u017A\u010E\xED\u010F\u0112\u0113\u0116\xF3\u0117\xF4\xF6\xF5\xFA\u011A\u011B\xFC\u2020\xB0\u0118\xA3\xA7\u2022\xB6\xDF\xAE\xA9\u2122\u0119\xA8\u2260\u0123\u012E\u012F\u012A\u2264\u2265\u012B\u0136\u2202\u2211\u0142\u013B\u013C\u013D\u013E\u0139\u013A\u0145\u0146\u0143\xAC\u221A\u0144\u0147\u2206\xAB\xBB\u2026\xA0\u0148\u0150\xD5\u0151\u014C\u2013\u2014\u201C\u201D\u2018\u2019\xF7\u25CA\u014D\u0154\u0155\u0158\u2039\u203A\u0159\u0156\u0157\u0160\u201A\u201E\u0161\u015A\u015B\xC1\u0164\u0165\xCD\u017D\u017E\u016A\xD3\xD4\u016B\u016E\xDA\u016F\u0170\u0171\u0172\u0173\xDD\xFD\u0137\u017B\u0141\u017C\u0122\u02C7"
        ),
        macintosh: (
          // Python: 'mac_roman'
          "\xC4\xC5\xC7\xC9\xD1\xD6\xDC\xE1\xE0\xE2\xE4\xE3\xE5\xE7\xE9\xE8\xEA\xEB\xED\xEC\xEE\xEF\xF1\xF3\xF2\xF4\xF6\xF5\xFA\xF9\xFB\xFC\u2020\xB0\xA2\xA3\xA7\u2022\xB6\xDF\xAE\xA9\u2122\xB4\xA8\u2260\xC6\xD8\u221E\xB1\u2264\u2265\xA5\xB5\u2202\u2211\u220F\u03C0\u222B\xAA\xBA\u03A9\xE6\xF8\xBF\xA1\xAC\u221A\u0192\u2248\u2206\xAB\xBB\u2026\xA0\xC0\xC3\xD5\u0152\u0153\u2013\u2014\u201C\u201D\u2018\u2019\xF7\u25CA\xFF\u0178\u2044\u20AC\u2039\u203A\uFB01\uFB02\u2021\xB7\u201A\u201E\u2030\xC2\xCA\xC1\xCB\xC8\xCD\xCE\xCF\xCC\xD3\xD4\uF8FF\xD2\xDA\xDB\xD9\u0131\u02C6\u02DC\xAF\u02D8\u02D9\u02DA\xB8\u02DD\u02DB\u02C7"
        ),
        "x-mac-romanian": (
          // Python: 'mac_romanian'
          "\xC4\xC5\xC7\xC9\xD1\xD6\xDC\xE1\xE0\xE2\xE4\xE3\xE5\xE7\xE9\xE8\xEA\xEB\xED\xEC\xEE\xEF\xF1\xF3\xF2\xF4\xF6\xF5\xFA\xF9\xFB\xFC\u2020\xB0\xA2\xA3\xA7\u2022\xB6\xDF\xAE\xA9\u2122\xB4\xA8\u2260\u0102\u0218\u221E\xB1\u2264\u2265\xA5\xB5\u2202\u2211\u220F\u03C0\u222B\xAA\xBA\u03A9\u0103\u0219\xBF\xA1\xAC\u221A\u0192\u2248\u2206\xAB\xBB\u2026\xA0\xC0\xC3\xD5\u0152\u0153\u2013\u2014\u201C\u201D\u2018\u2019\xF7\u25CA\xFF\u0178\u2044\u20AC\u2039\u203A\u021A\u021B\u2021\xB7\u201A\u201E\u2030\xC2\xCA\xC1\xCB\xC8\xCD\xCE\xCF\xCC\xD3\xD4\uF8FF\xD2\xDA\xDB\xD9\u0131\u02C6\u02DC\xAF\u02D8\u02D9\u02DA\xB8\u02DD\u02DB\u02C7"
        ),
        "x-mac-turkish": (
          // Python: 'mac_turkish'
          "\xC4\xC5\xC7\xC9\xD1\xD6\xDC\xE1\xE0\xE2\xE4\xE3\xE5\xE7\xE9\xE8\xEA\xEB\xED\xEC\xEE\xEF\xF1\xF3\xF2\xF4\xF6\xF5\xFA\xF9\xFB\xFC\u2020\xB0\xA2\xA3\xA7\u2022\xB6\xDF\xAE\xA9\u2122\xB4\xA8\u2260\xC6\xD8\u221E\xB1\u2264\u2265\xA5\xB5\u2202\u2211\u220F\u03C0\u222B\xAA\xBA\u03A9\xE6\xF8\xBF\xA1\xAC\u221A\u0192\u2248\u2206\xAB\xBB\u2026\xA0\xC0\xC3\xD5\u0152\u0153\u2013\u2014\u201C\u201D\u2018\u2019\xF7\u25CA\xFF\u0178\u011E\u011F\u0130\u0131\u015E\u015F\u2021\xB7\u201A\u201E\u2030\xC2\xCA\xC1\xCB\xC8\xCD\xCE\xCF\xCC\xD3\xD4\uF8FF\xD2\xDA\xDB\xD9\uF8A0\u02C6\u02DC\xAF\u02D8\u02D9\u02DA\xB8\u02DD\u02DB\u02C7"
        )
      };
      decode3.MACSTRING = function(dataView, offset, dataLength, encoding) {
        const table = eightBitMacEncodings[encoding];
        if (table === void 0) {
          return void 0;
        }
        let result = "";
        for (let i = 0; i < dataLength; i++) {
          const c2 = dataView.getUint8(offset + i);
          if (c2 <= 127) {
            result += String.fromCharCode(c2);
          } else {
            result += table[c2 & 127];
          }
        }
        return result;
      };
      var macEncodingTableCache = typeof WeakMap === "function" && /* @__PURE__ */ new WeakMap();
      var macEncodingCacheKeys;
      var getMacEncodingTable = function(encoding) {
        if (!macEncodingCacheKeys) {
          macEncodingCacheKeys = {};
          for (let e in eightBitMacEncodings) {
            macEncodingCacheKeys[e] = new String(e);
          }
        }
        const cacheKey = macEncodingCacheKeys[encoding];
        if (cacheKey === void 0) {
          return void 0;
        }
        if (macEncodingTableCache) {
          const cachedTable = macEncodingTableCache.get(cacheKey);
          if (cachedTable !== void 0) {
            return cachedTable;
          }
        }
        const decodingTable = eightBitMacEncodings[encoding];
        if (decodingTable === void 0) {
          return void 0;
        }
        const encodingTable = {};
        for (let i = 0; i < decodingTable.length; i++) {
          encodingTable[decodingTable.charCodeAt(i)] = i + 128;
        }
        if (macEncodingTableCache) {
          macEncodingTableCache.set(cacheKey, encodingTable);
        }
        return encodingTable;
      };
      encode2.MACSTRING = function(str, encoding) {
        const table = getMacEncodingTable(encoding);
        if (table === void 0) {
          return void 0;
        }
        const result = [];
        for (let i = 0; i < str.length; i++) {
          let c2 = str.charCodeAt(i);
          if (c2 >= 128) {
            c2 = table[c2];
            if (c2 === void 0) {
              return void 0;
            }
          }
          result[i] = c2;
        }
        return result;
      };
      sizeOf.MACSTRING = function(str, encoding) {
        const b = encode2.MACSTRING(str, encoding);
        if (b !== void 0) {
          return b.length;
        } else {
          return 0;
        }
      };
      function isByteEncodable(value) {
        return value >= -128 && value <= 127;
      }
      function encodeVarDeltaRunAsZeroes(deltas, pos, result) {
        let runLength = 0;
        const numDeltas = deltas.length;
        while (pos < numDeltas && runLength < 64 && deltas[pos] === 0) {
          ++pos;
          ++runLength;
        }
        result.push(128 | runLength - 1);
        return pos;
      }
      function encodeVarDeltaRunAsBytes(deltas, offset, result) {
        let runLength = 0;
        const numDeltas = deltas.length;
        let pos = offset;
        while (pos < numDeltas && runLength < 64) {
          const value = deltas[pos];
          if (!isByteEncodable(value)) {
            break;
          }
          if (value === 0 && pos + 1 < numDeltas && deltas[pos + 1] === 0) {
            break;
          }
          ++pos;
          ++runLength;
        }
        result.push(runLength - 1);
        for (let i = offset; i < pos; ++i) {
          result.push(deltas[i] + 256 & 255);
        }
        return pos;
      }
      function encodeVarDeltaRunAsWords(deltas, offset, result) {
        let runLength = 0;
        const numDeltas = deltas.length;
        let pos = offset;
        while (pos < numDeltas && runLength < 64) {
          const value = deltas[pos];
          if (value === 0) {
            break;
          }
          if (isByteEncodable(value) && pos + 1 < numDeltas && isByteEncodable(deltas[pos + 1])) {
            break;
          }
          ++pos;
          ++runLength;
        }
        result.push(64 | runLength - 1);
        for (let i = offset; i < pos; ++i) {
          const val = deltas[i];
          result.push(val + 65536 >> 8 & 255, val + 256 & 255);
        }
        return pos;
      }
      encode2.VARDELTAS = function(deltas) {
        let pos = 0;
        const result = [];
        while (pos < deltas.length) {
          const value = deltas[pos];
          if (value === 0) {
            pos = encodeVarDeltaRunAsZeroes(deltas, pos, result);
          } else if (value >= -128 && value <= 127) {
            pos = encodeVarDeltaRunAsBytes(deltas, pos, result);
          } else {
            pos = encodeVarDeltaRunAsWords(deltas, pos, result);
          }
        }
        return result;
      };
      encode2.INDEX = function(l) {
        let offset = 1;
        const offsets = [offset];
        const data = [];
        for (let i = 0; i < l.length; i += 1) {
          const v = encode2.OBJECT(l[i]);
          Array.prototype.push.apply(data, v);
          offset += v.length;
          offsets.push(offset);
        }
        if (data.length === 0) {
          return [0, 0];
        }
        const encodedOffsets = [];
        const offSize = 1 + Math.floor(Math.log(offset) / Math.log(2)) / 8 | 0;
        const offsetEncoder = [void 0, encode2.BYTE, encode2.USHORT, encode2.UINT24, encode2.ULONG][offSize];
        for (let i = 0; i < offsets.length; i += 1) {
          const encodedOffset = offsetEncoder(offsets[i]);
          Array.prototype.push.apply(encodedOffsets, encodedOffset);
        }
        return Array.prototype.concat(
          encode2.Card16(l.length),
          encode2.OffSize(offSize),
          encodedOffsets,
          data
        );
      };
      sizeOf.INDEX = function(v) {
        return encode2.INDEX(v).length;
      };
      encode2.DICT = function(m) {
        let d = [];
        const keys = Object.keys(m);
        const length = keys.length;
        for (let i = 0; i < length; i += 1) {
          const k2 = parseInt(keys[i], 0);
          const v = m[k2];
          const enc1 = encode2.OPERAND(v.value, v.type);
          const enc2 = encode2.OPERATOR(k2);
          for (let j = 0; j < enc1.length; j++) {
            d.push(enc1[j]);
          }
          for (let j = 0; j < enc2.length; j++) {
            d.push(enc2[j]);
          }
        }
        return d;
      };
      sizeOf.DICT = function(m) {
        return encode2.DICT(m).length;
      };
      encode2.OPERATOR = function(v) {
        if (v < 1200) {
          return [v];
        } else {
          return [12, v - 1200];
        }
      };
      encode2.OPERAND = function(v, type) {
        let d = [];
        if (Array.isArray(type)) {
          for (let i = 0; i < type.length; i += 1) {
            check_default.argument(v.length === type.length, "Not enough arguments given for type" + type);
            const enc1 = encode2.OPERAND(v[i], type[i]);
            for (let j = 0; j < enc1.length; j++) {
              d.push(enc1[j]);
            }
          }
        } else {
          if (type === "SID") {
            const enc1 = encode2.NUMBER(v);
            for (let j = 0; j < enc1.length; j++) {
              d.push(enc1[j]);
            }
          } else if (type === "offset") {
            const enc1 = encode2.NUMBER32(v);
            for (let j = 0; j < enc1.length; j++) {
              d.push(enc1[j]);
            }
          } else if (type === "number") {
            const enc1 = encode2.NUMBER(v);
            for (let j = 0; j < enc1.length; j++) {
              d.push(enc1[j]);
            }
          } else if (type === "real") {
            const enc1 = encode2.REAL(v);
            for (let j = 0; j < enc1.length; j++) {
              d.push(enc1[j]);
            }
          } else {
            throw new Error("Unknown operand type " + type);
          }
        }
        return d;
      };
      encode2.OP = encode2.BYTE;
      sizeOf.OP = sizeOf.BYTE;
      var wmm = typeof WeakMap === "function" && /* @__PURE__ */ new WeakMap();
      encode2.CHARSTRING = function(ops) {
        if (wmm) {
          const cachedValue = wmm.get(ops);
          if (cachedValue !== void 0) {
            return cachedValue;
          }
        }
        let d = [];
        const length = ops.length;
        for (let i = 0; i < length; i += 1) {
          const op = ops[i];
          const enc1 = encode2[op.type](op.value);
          for (let j = 0; j < enc1.length; j++) {
            d.push(enc1[j]);
          }
        }
        if (wmm) {
          wmm.set(ops, d);
        }
        return d;
      };
      sizeOf.CHARSTRING = function(ops) {
        return encode2.CHARSTRING(ops).length;
      };
      encode2.OBJECT = function(v) {
        const encodingFunction = encode2[v.type];
        check_default.argument(encodingFunction !== void 0, "No encoding function for type " + v.type);
        return encodingFunction(v.value);
      };
      sizeOf.OBJECT = function(v) {
        const sizeOfFunction = sizeOf[v.type];
        check_default.argument(sizeOfFunction !== void 0, "No sizeOf function for type " + v.type);
        return sizeOfFunction(v.value);
      };
      encode2.TABLE = function(table) {
        let d = [];
        const length = (table.fields || []).length;
        const subtables = [];
        const subtableOffsets = [];
        for (let i = 0; i < length; i += 1) {
          const field = table.fields[i];
          const encodingFunction = encode2[field.type];
          check_default.argument(encodingFunction !== void 0, "No encoding function for field type " + field.type + " (" + field.name + ")");
          let value = table[field.name];
          if (value === void 0) {
            value = field.value;
          }
          const bytes = encodingFunction(value);
          if (field.type === "TABLE") {
            if (value.fields !== null) {
              subtableOffsets.push(d.length);
              subtables.push(bytes);
            }
            d.push(...[0, 0]);
          } else {
            for (let j = 0; j < bytes.length; j++) {
              d.push(bytes[j]);
            }
          }
        }
        for (let i = 0; i < subtables.length; i += 1) {
          const o = subtableOffsets[i];
          const offset = d.length;
          check_default.argument(offset < 65536, "Table " + table.tableName + " too big.");
          d[o] = offset >> 8;
          d[o + 1] = offset & 255;
          for (let j = 0; j < subtables[i].length; j++) {
            d.push(subtables[i][j]);
          }
        }
        return d;
      };
      sizeOf.TABLE = function(table) {
        let numBytes = 0;
        const length = (table.fields || []).length;
        for (let i = 0; i < length; i += 1) {
          const field = table.fields[i];
          const sizeOfFunction = sizeOf[field.type];
          check_default.argument(sizeOfFunction !== void 0, "No sizeOf function for field type " + field.type + " (" + field.name + ")");
          let value = table[field.name];
          if (value === void 0) {
            value = field.value;
          }
          numBytes += sizeOfFunction(value);
          if (field.type === "TABLE") {
            numBytes += 2;
          }
        }
        return numBytes;
      };
      encode2.RECORD = encode2.TABLE;
      sizeOf.RECORD = sizeOf.TABLE;
      encode2.LITERAL = function(v) {
        return v;
      };
      sizeOf.LITERAL = function(v) {
        return v.length;
      };
      function Table(tableName, fields, options) {
        if (fields && fields.length) {
          for (let i = 0; i < fields.length; i += 1) {
            const field = fields[i];
            this[field.name] = field.value;
          }
        }
        this.tableName = tableName;
        this.fields = fields;
        if (options) {
          const optionKeys = Object.keys(options);
          for (let i = 0; i < optionKeys.length; i += 1) {
            const k2 = optionKeys[i];
            const v = options[k2];
            if (this[k2] !== void 0) {
              this[k2] = v;
            }
          }
        }
      }
      Table.prototype.encode = function() {
        return encode2.TABLE(this);
      };
      Table.prototype.sizeOf = function() {
        return sizeOf.TABLE(this);
      };
      function ushortList(itemName, list, count2) {
        if (count2 === void 0) {
          count2 = list.length;
        }
        const fields = new Array(list.length + 1);
        fields[0] = { name: itemName + "Count", type: "USHORT", value: count2 };
        for (let i = 0; i < list.length; i++) {
          fields[i + 1] = { name: itemName + i, type: "USHORT", value: list[i] };
        }
        return fields;
      }
      function tableList(itemName, records2, itemCallback) {
        const count2 = records2.length;
        const fields = new Array(count2 + 1);
        fields[0] = { name: itemName + "Count", type: "USHORT", value: count2 };
        for (let i = 0; i < count2; i++) {
          fields[i + 1] = { name: itemName + i, type: "TABLE", value: itemCallback(records2[i], i) };
        }
        return fields;
      }
      function recordList(itemName, records2, itemCallback) {
        const count2 = records2.length;
        let fields = [];
        fields[0] = { name: itemName + "Count", type: "USHORT", value: count2 };
        for (let i = 0; i < count2; i++) {
          fields = fields.concat(itemCallback(records2[i], i));
        }
        return fields;
      }
      function Coverage(coverageTable) {
        if (coverageTable.format === 1) {
          Table.call(
            this,
            "coverageTable",
            [{ name: "coverageFormat", type: "USHORT", value: 1 }].concat(ushortList("glyph", coverageTable.glyphs))
          );
        } else if (coverageTable.format === 2) {
          Table.call(
            this,
            "coverageTable",
            [{ name: "coverageFormat", type: "USHORT", value: 2 }].concat(recordList("rangeRecord", coverageTable.ranges, function(RangeRecord, i) {
              return [
                { name: "startGlyphID" + i, type: "USHORT", value: RangeRecord.start },
                { name: "endGlyphID" + i, type: "USHORT", value: RangeRecord.end },
                { name: "startCoverageIndex" + i, type: "USHORT", value: RangeRecord.index }
              ];
            }))
          );
        } else {
          check_default.assert(false, "Coverage format must be 1 or 2.");
        }
      }
      Coverage.prototype = Object.create(Table.prototype);
      Coverage.prototype.constructor = Coverage;
      function ScriptList(scriptListTable) {
        Table.call(
          this,
          "scriptListTable",
          recordList("scriptRecord", scriptListTable, function(scriptRecord, i) {
            const script = scriptRecord.script;
            let defaultLangSys = script.defaultLangSys;
            check_default.assert(!!defaultLangSys, "Unable to write GSUB: script " + scriptRecord.tag + " has no default language system.");
            return [
              { name: "scriptTag" + i, type: "TAG", value: scriptRecord.tag },
              { name: "script" + i, type: "TABLE", value: new Table("scriptTable", [
                { name: "defaultLangSys", type: "TABLE", value: new Table("defaultLangSys", [
                  { name: "lookupOrder", type: "USHORT", value: 0 },
                  { name: "reqFeatureIndex", type: "USHORT", value: defaultLangSys.reqFeatureIndex }
                ].concat(ushortList("featureIndex", defaultLangSys.featureIndexes))) }
              ].concat(recordList("langSys", script.langSysRecords, function(langSysRecord, i2) {
                const langSys = langSysRecord.langSys;
                return [
                  { name: "langSysTag" + i2, type: "TAG", value: langSysRecord.tag },
                  { name: "langSys" + i2, type: "TABLE", value: new Table("langSys", [
                    { name: "lookupOrder", type: "USHORT", value: 0 },
                    { name: "reqFeatureIndex", type: "USHORT", value: langSys.reqFeatureIndex }
                  ].concat(ushortList("featureIndex", langSys.featureIndexes))) }
                ];
              }))) }
            ];
          })
        );
      }
      ScriptList.prototype = Object.create(Table.prototype);
      ScriptList.prototype.constructor = ScriptList;
      function FeatureList(featureListTable) {
        Table.call(
          this,
          "featureListTable",
          recordList("featureRecord", featureListTable, function(featureRecord, i) {
            const feature = featureRecord.feature;
            return [
              { name: "featureTag" + i, type: "TAG", value: featureRecord.tag },
              { name: "feature" + i, type: "TABLE", value: new Table("featureTable", [
                { name: "featureParams", type: "USHORT", value: feature.featureParams }
              ].concat(ushortList("lookupListIndex", feature.lookupListIndexes))) }
            ];
          })
        );
      }
      FeatureList.prototype = Object.create(Table.prototype);
      FeatureList.prototype.constructor = FeatureList;
      function LookupList(lookupListTable, subtableMakers3) {
        Table.call(this, "lookupListTable", tableList("lookup", lookupListTable, function(lookupTable) {
          let subtableCallback = subtableMakers3[lookupTable.lookupType];
          check_default.assert(!!subtableCallback, "Unable to write GSUB lookup type " + lookupTable.lookupType + " tables.");
          return new Table("lookupTable", [
            { name: "lookupType", type: "USHORT", value: lookupTable.lookupType },
            { name: "lookupFlag", type: "USHORT", value: lookupTable.lookupFlag }
          ].concat(tableList("subtable", lookupTable.subtables, subtableCallback)));
        }));
      }
      LookupList.prototype = Object.create(Table.prototype);
      LookupList.prototype.constructor = LookupList;
      function ClassDef(classDefTable) {
        if (classDefTable.format === 1) {
          Table.call(
            this,
            "classDefTable",
            [
              { name: "classFormat", type: "USHORT", value: 1 },
              { name: "startGlyphID", type: "USHORT", value: classDefTable.startGlyph }
            ].concat(ushortList("glyph", classDefTable.classes))
          );
        } else if (classDefTable.format === 2) {
          Table.call(
            this,
            "classDefTable",
            [{ name: "classFormat", type: "USHORT", value: 2 }].concat(recordList("rangeRecord", classDefTable.ranges, function(RangeRecord, i) {
              return [
                { name: "startGlyphID" + i, type: "USHORT", value: RangeRecord.start },
                { name: "endGlyphID" + i, type: "USHORT", value: RangeRecord.end },
                { name: "class" + i, type: "USHORT", value: RangeRecord.classId }
              ];
            }))
          );
        } else {
          check_default.assert(false, "Class format must be 1 or 2.");
        }
      }
      ClassDef.prototype = Object.create(Table.prototype);
      ClassDef.prototype.constructor = ClassDef;
      var table_default = {
        Table,
        Record: Table,
        Coverage,
        ClassDef,
        ScriptList,
        FeatureList,
        LookupList,
        ushortList,
        tableList,
        recordList
      };
      function getByte(dataView, offset) {
        return dataView.getUint8(offset);
      }
      function getUShort(dataView, offset) {
        return dataView.getUint16(offset, false);
      }
      function getShort(dataView, offset) {
        return dataView.getInt16(offset, false);
      }
      function getUInt24(dataView, offset) {
        return (dataView.getUint16(offset) << 8) + dataView.getUint8(offset + 2);
      }
      function getULong(dataView, offset) {
        return dataView.getUint32(offset, false);
      }
      function getLong(dataView, offset) {
        return dataView.getInt32(offset, false);
      }
      function getFixed(dataView, offset) {
        const decimal = dataView.getInt16(offset, false);
        const fraction = dataView.getUint16(offset + 2, false);
        return decimal + fraction / 65535;
      }
      function getTag(dataView, offset) {
        let tag = "";
        for (let i = offset; i < offset + 4; i += 1) {
          tag += String.fromCharCode(dataView.getInt8(i));
        }
        return tag;
      }
      function getOffset(dataView, offset, offSize) {
        let v = 0;
        for (let i = 0; i < offSize; i += 1) {
          v <<= 8;
          v += dataView.getUint8(offset + i);
        }
        return v;
      }
      function getBytes(dataView, startOffset, endOffset) {
        const bytes = [];
        for (let i = startOffset; i < endOffset; i += 1) {
          bytes.push(dataView.getUint8(i));
        }
        return bytes;
      }
      function bytesToString(bytes) {
        let s = "";
        for (let i = 0; i < bytes.length; i += 1) {
          s += String.fromCharCode(bytes[i]);
        }
        return s;
      }
      var typeOffsets = {
        byte: 1,
        uShort: 2,
        f2dot14: 2,
        short: 2,
        uInt24: 3,
        uLong: 4,
        fixed: 4,
        longDateTime: 8,
        tag: 4
      };
      var masks = {
        LONG_WORDS: 32768,
        WORD_DELTA_COUNT_MASK: 32767,
        SHARED_POINT_NUMBERS: 32768,
        COUNT_MASK: 4095,
        EMBEDDED_PEAK_TUPLE: 32768,
        INTERMEDIATE_REGION: 16384,
        PRIVATE_POINT_NUMBERS: 8192,
        TUPLE_INDEX_MASK: 4095,
        POINTS_ARE_WORDS: 128,
        POINT_RUN_COUNT_MASK: 127,
        DELTAS_ARE_ZERO: 128,
        DELTAS_ARE_WORDS: 64,
        DELTA_RUN_COUNT_MASK: 63,
        INNER_INDEX_BIT_COUNT_MASK: 15,
        MAP_ENTRY_SIZE_MASK: 48
      };
      function Parser(data, offset) {
        this.data = data;
        this.offset = offset;
        this.relativeOffset = 0;
      }
      Parser.prototype.parseByte = function() {
        const v = this.data.getUint8(this.offset + this.relativeOffset);
        this.relativeOffset += 1;
        return v;
      };
      Parser.prototype.parseChar = function() {
        const v = this.data.getInt8(this.offset + this.relativeOffset);
        this.relativeOffset += 1;
        return v;
      };
      Parser.prototype.parseCard8 = Parser.prototype.parseByte;
      Parser.prototype.parseUShort = function() {
        const v = this.data.getUint16(this.offset + this.relativeOffset);
        this.relativeOffset += 2;
        return v;
      };
      Parser.prototype.parseCard16 = Parser.prototype.parseUShort;
      Parser.prototype.parseSID = Parser.prototype.parseUShort;
      Parser.prototype.parseOffset16 = Parser.prototype.parseUShort;
      Parser.prototype.parseShort = function() {
        const v = this.data.getInt16(this.offset + this.relativeOffset);
        this.relativeOffset += 2;
        return v;
      };
      Parser.prototype.parseF2Dot14 = function() {
        const v = this.data.getInt16(this.offset + this.relativeOffset) / 16384;
        this.relativeOffset += 2;
        return v;
      };
      Parser.prototype.parseUInt24 = function() {
        const v = getUInt24(this.data, this.offset + this.relativeOffset);
        this.relativeOffset += 3;
        return v;
      };
      Parser.prototype.parseULong = function() {
        const v = getULong(this.data, this.offset + this.relativeOffset);
        this.relativeOffset += 4;
        return v;
      };
      Parser.prototype.parseLong = function() {
        const v = getLong(this.data, this.offset + this.relativeOffset);
        this.relativeOffset += 4;
        return v;
      };
      Parser.prototype.parseOffset32 = Parser.prototype.parseULong;
      Parser.prototype.parseFixed = function() {
        const v = getFixed(this.data, this.offset + this.relativeOffset);
        this.relativeOffset += 4;
        return v;
      };
      Parser.prototype.parseString = function(length) {
        const dataView = this.data;
        const offset = this.offset + this.relativeOffset;
        let string = "";
        this.relativeOffset += length;
        for (let i = 0; i < length; i++) {
          string += String.fromCharCode(dataView.getUint8(offset + i));
        }
        return string;
      };
      Parser.prototype.parseTag = function() {
        return this.parseString(4);
      };
      Parser.prototype.parseLongDateTime = function() {
        let v = getULong(this.data, this.offset + this.relativeOffset + 4);
        v -= 2082844800;
        this.relativeOffset += 8;
        return v;
      };
      Parser.prototype.parseVersion = function(minorBase) {
        const major = getUShort(this.data, this.offset + this.relativeOffset);
        const minor = getUShort(this.data, this.offset + this.relativeOffset + 2);
        this.relativeOffset += 4;
        if (minorBase === void 0) minorBase = 4096;
        return major + minor / minorBase / 10;
      };
      Parser.prototype.skip = function(type, amount) {
        if (amount === void 0) {
          amount = 1;
        }
        this.relativeOffset += typeOffsets[type] * amount;
      };
      Parser.prototype.parseULongList = function(count2) {
        if (count2 === void 0) {
          count2 = this.parseULong();
        }
        const offsets = new Array(count2);
        const dataView = this.data;
        let offset = this.offset + this.relativeOffset;
        for (let i = 0; i < count2; i++) {
          offsets[i] = dataView.getUint32(offset);
          offset += 4;
        }
        this.relativeOffset += count2 * 4;
        return offsets;
      };
      Parser.prototype.parseOffset16List = Parser.prototype.parseUShortList = function(count2) {
        if (count2 === void 0) {
          count2 = this.parseUShort();
        }
        const offsets = new Array(count2);
        const dataView = this.data;
        let offset = this.offset + this.relativeOffset;
        for (let i = 0; i < count2; i++) {
          offsets[i] = dataView.getUint16(offset);
          offset += 2;
        }
        this.relativeOffset += count2 * 2;
        return offsets;
      };
      Parser.prototype.parseShortList = function(count2) {
        const list = new Array(count2);
        const dataView = this.data;
        let offset = this.offset + this.relativeOffset;
        for (let i = 0; i < count2; i++) {
          list[i] = dataView.getInt16(offset);
          offset += 2;
        }
        this.relativeOffset += count2 * 2;
        return list;
      };
      Parser.prototype.parseByteList = function(count2) {
        const list = new Array(count2);
        const dataView = this.data;
        let offset = this.offset + this.relativeOffset;
        for (let i = 0; i < count2; i++) {
          list[i] = dataView.getUint8(offset++);
        }
        this.relativeOffset += count2;
        return list;
      };
      Parser.prototype.parseList = function(count2, itemCallback) {
        if (!itemCallback) {
          itemCallback = count2;
          count2 = this.parseUShort();
        }
        const list = new Array(count2);
        for (let i = 0; i < count2; i++) {
          list[i] = itemCallback.call(this);
        }
        return list;
      };
      Parser.prototype.parseList32 = function(count2, itemCallback) {
        if (!itemCallback) {
          itemCallback = count2;
          count2 = this.parseULong();
        }
        const list = new Array(count2);
        for (let i = 0; i < count2; i++) {
          list[i] = itemCallback.call(this);
        }
        return list;
      };
      Parser.prototype.parseRecordList = function(count2, recordDescription) {
        if (!recordDescription) {
          recordDescription = count2;
          count2 = this.parseUShort();
        }
        const records2 = new Array(count2);
        const fields = Object.keys(recordDescription);
        for (let i = 0; i < count2; i++) {
          const rec = {};
          for (let j = 0; j < fields.length; j++) {
            const fieldName = fields[j];
            const fieldType = recordDescription[fieldName];
            rec[fieldName] = fieldType.call(this);
          }
          records2[i] = rec;
        }
        return records2;
      };
      Parser.prototype.parseRecordList32 = function(count2, recordDescription) {
        if (!recordDescription) {
          recordDescription = count2;
          count2 = this.parseULong();
        }
        const records2 = new Array(count2);
        const fields = Object.keys(recordDescription);
        for (let i = 0; i < count2; i++) {
          const rec = {};
          for (let j = 0; j < fields.length; j++) {
            const fieldName = fields[j];
            const fieldType = recordDescription[fieldName];
            rec[fieldName] = fieldType.call(this);
          }
          records2[i] = rec;
        }
        return records2;
      };
      Parser.prototype.parseTupleRecords = function(tupleCount, axisCount) {
        let tuples = [];
        for (let i = 0; i < tupleCount; i++) {
          let tuple = [];
          for (let axisIndex = 0; axisIndex < axisCount; axisIndex++) {
            tuple.push(this.parseF2Dot14());
          }
          tuples.push(tuple);
        }
        return tuples;
      };
      Parser.prototype.parseStruct = function(description) {
        if (typeof description === "function") {
          return description.call(this);
        } else {
          const fields = Object.keys(description);
          const struct = {};
          for (let j = 0; j < fields.length; j++) {
            const fieldName = fields[j];
            const fieldType = description[fieldName];
            struct[fieldName] = fieldType.call(this);
          }
          return struct;
        }
      };
      Parser.prototype.parseValueRecord = function(valueFormat) {
        if (valueFormat === void 0) {
          valueFormat = this.parseUShort();
        }
        if (valueFormat === 0) {
          return;
        }
        const valueRecord = {};
        if (valueFormat & 1) {
          valueRecord.xPlacement = this.parseShort();
        }
        if (valueFormat & 2) {
          valueRecord.yPlacement = this.parseShort();
        }
        if (valueFormat & 4) {
          valueRecord.xAdvance = this.parseShort();
        }
        if (valueFormat & 8) {
          valueRecord.yAdvance = this.parseShort();
        }
        if (valueFormat & 16) {
          valueRecord.xPlaDevice = void 0;
          this.parseShort();
        }
        if (valueFormat & 32) {
          valueRecord.yPlaDevice = void 0;
          this.parseShort();
        }
        if (valueFormat & 64) {
          valueRecord.xAdvDevice = void 0;
          this.parseShort();
        }
        if (valueFormat & 128) {
          valueRecord.yAdvDevice = void 0;
          this.parseShort();
        }
        return valueRecord;
      };
      Parser.prototype.parseValueRecordList = function() {
        const valueFormat = this.parseUShort();
        const valueCount = this.parseUShort();
        const values = new Array(valueCount);
        for (let i = 0; i < valueCount; i++) {
          values[i] = this.parseValueRecord(valueFormat);
        }
        return values;
      };
      Parser.prototype.parsePointer = function(description) {
        const structOffset = this.parseOffset16();
        if (structOffset > 0) {
          return new Parser(this.data, this.offset + structOffset).parseStruct(description);
        }
        return void 0;
      };
      Parser.prototype.parsePointer32 = function(description) {
        const structOffset = this.parseOffset32();
        if (structOffset > 0) {
          return new Parser(this.data, this.offset + structOffset).parseStruct(description);
        }
        return void 0;
      };
      Parser.prototype.parseListOfLists = function(itemCallback) {
        const offsets = this.parseOffset16List();
        const count2 = offsets.length;
        const relativeOffset = this.relativeOffset;
        const list = new Array(count2);
        for (let i = 0; i < count2; i++) {
          const start = offsets[i];
          if (start === 0) {
            list[i] = void 0;
            continue;
          }
          this.relativeOffset = start;
          if (itemCallback) {
            const subOffsets = this.parseOffset16List();
            const subList = new Array(subOffsets.length);
            for (let j = 0; j < subOffsets.length; j++) {
              this.relativeOffset = start + subOffsets[j];
              subList[j] = itemCallback.call(this);
            }
            list[i] = subList;
          } else {
            list[i] = this.parseUShortList();
          }
        }
        this.relativeOffset = relativeOffset;
        return list;
      };
      Parser.prototype.parseCoverage = function() {
        const startOffset = this.offset + this.relativeOffset;
        const format = this.parseUShort();
        const count2 = this.parseUShort();
        if (format === 1) {
          return {
            format: 1,
            glyphs: this.parseUShortList(count2)
          };
        } else if (format === 2) {
          const ranges = new Array(count2);
          for (let i = 0; i < count2; i++) {
            ranges[i] = {
              start: this.parseUShort(),
              end: this.parseUShort(),
              index: this.parseUShort()
            };
          }
          return {
            format: 2,
            ranges
          };
        }
        throw new Error("0x" + startOffset.toString(16) + ": Coverage format must be 1 or 2.");
      };
      Parser.prototype.parseClassDef = function() {
        const startOffset = this.offset + this.relativeOffset;
        const format = this.parseUShort();
        if (format === 1) {
          return {
            format: 1,
            startGlyph: this.parseUShort(),
            classes: this.parseUShortList()
          };
        } else if (format === 2) {
          return {
            format: 2,
            ranges: this.parseRecordList({
              start: Parser.uShort,
              end: Parser.uShort,
              classId: Parser.uShort
            })
          };
        }
        console.warn(`0x${startOffset.toString(16)}: This font file uses an invalid ClassDef format of ${format}. It might be corrupted and should be reacquired if it doesn't display as intended.`);
        return {
          format
        };
      };
      Parser.list = function(count2, itemCallback) {
        return function() {
          return this.parseList(count2, itemCallback);
        };
      };
      Parser.list32 = function(count2, itemCallback) {
        return function() {
          return this.parseList32(count2, itemCallback);
        };
      };
      Parser.recordList = function(count2, recordDescription) {
        return function() {
          return this.parseRecordList(count2, recordDescription);
        };
      };
      Parser.recordList32 = function(count2, recordDescription) {
        return function() {
          return this.parseRecordList32(count2, recordDescription);
        };
      };
      Parser.pointer = function(description) {
        return function() {
          return this.parsePointer(description);
        };
      };
      Parser.pointer32 = function(description) {
        return function() {
          return this.parsePointer32(description);
        };
      };
      Parser.tag = Parser.prototype.parseTag;
      Parser.byte = Parser.prototype.parseByte;
      Parser.uShort = Parser.offset16 = Parser.prototype.parseUShort;
      Parser.uShortList = Parser.prototype.parseUShortList;
      Parser.uInt24 = Parser.prototype.parseUInt24;
      Parser.uLong = Parser.offset32 = Parser.prototype.parseULong;
      Parser.uLongList = Parser.prototype.parseULongList;
      Parser.fixed = Parser.prototype.parseFixed;
      Parser.f2Dot14 = Parser.prototype.parseF2Dot14;
      Parser.struct = Parser.prototype.parseStruct;
      Parser.coverage = Parser.prototype.parseCoverage;
      Parser.classDef = Parser.prototype.parseClassDef;
      var langSysTable = {
        reserved: Parser.uShort,
        reqFeatureIndex: Parser.uShort,
        featureIndexes: Parser.uShortList
      };
      Parser.prototype.parseScriptList = function() {
        return this.parsePointer(Parser.recordList({
          tag: Parser.tag,
          script: Parser.pointer({
            defaultLangSys: Parser.pointer(langSysTable),
            langSysRecords: Parser.recordList({
              tag: Parser.tag,
              langSys: Parser.pointer(langSysTable)
            })
          })
        })) || [];
      };
      Parser.prototype.parseFeatureList = function() {
        return this.parsePointer(Parser.recordList({
          tag: Parser.tag,
          feature: Parser.pointer({
            featureParams: Parser.offset16,
            lookupListIndexes: Parser.uShortList
          })
        })) || [];
      };
      Parser.prototype.parseLookupList = function(lookupTableParsers) {
        return this.parsePointer(Parser.list(Parser.pointer(function() {
          const lookupType = this.parseUShort();
          check_default.argument(1 <= lookupType && lookupType <= 9, "GPOS/GSUB lookup type " + lookupType + " unknown.");
          const lookupFlag = this.parseUShort();
          const useMarkFilteringSet = lookupFlag & 16;
          return {
            lookupType,
            lookupFlag,
            subtables: this.parseList(Parser.pointer(lookupTableParsers[lookupType])),
            markFilteringSet: useMarkFilteringSet ? this.parseUShort() : void 0
          };
        }))) || [];
      };
      Parser.prototype.parseFeatureVariationsList = function() {
        return this.parsePointer32(function() {
          const majorVersion = this.parseUShort();
          const minorVersion = this.parseUShort();
          check_default.argument(majorVersion === 1 && minorVersion < 1, "GPOS/GSUB feature variations table unknown.");
          const featureVariations = this.parseRecordList32({
            conditionSetOffset: Parser.offset32,
            featureTableSubstitutionOffset: Parser.offset32
          });
          return featureVariations;
        }) || [];
      };
      Parser.prototype.parseVariationStore = function() {
        const vsOffset = this.relativeOffset;
        const length = this.parseUShort();
        const variationStore = {
          itemVariationStore: this.parseItemVariationStore()
        };
        this.relativeOffset = vsOffset + length + 2;
        return variationStore;
      };
      Parser.prototype.parseItemVariationStore = function() {
        const itemStoreOffset = this.relativeOffset;
        const iVStore = {
          format: this.parseUShort(),
          variationRegions: [],
          itemVariationSubtables: []
        };
        const variationRegionListOffset = this.parseOffset32();
        const itemVariationDataCount = this.parseUShort();
        const itemVariationDataOffsets = this.parseULongList(itemVariationDataCount);
        this.relativeOffset = itemStoreOffset + variationRegionListOffset;
        iVStore.variationRegions = this.parseVariationRegionList();
        for (let i = 0; i < itemVariationDataCount; i++) {
          const subtableOffset = itemVariationDataOffsets[i];
          this.relativeOffset = itemStoreOffset + subtableOffset;
          iVStore.itemVariationSubtables.push(this.parseItemVariationSubtable());
        }
        return iVStore;
      };
      Parser.prototype.parseVariationRegionList = function() {
        const axisCount = this.parseUShort();
        const regionCount = this.parseUShort();
        return this.parseRecordList(regionCount, {
          regionAxes: Parser.recordList(axisCount, {
            startCoord: Parser.f2Dot14,
            peakCoord: Parser.f2Dot14,
            endCoord: Parser.f2Dot14
          })
        });
      };
      Parser.prototype.parseItemVariationSubtable = function() {
        const itemCount = this.parseUShort();
        const wordDeltaCount = this.parseUShort();
        const regionIndexes = this.parseUShortList();
        const regionIndexCount = regionIndexes.length;
        const subtable = {
          regionIndexes,
          deltaSets: itemCount && regionIndexCount ? this.parseDeltaSets(itemCount, wordDeltaCount, regionIndexCount) : []
        };
        return subtable;
      };
      Parser.prototype.parseDeltaSetIndexMap = function() {
        const format = this.parseByte();
        const entryFormat = this.parseByte();
        const map = [];
        let mapCount = 0;
        switch (format) {
          case 0:
            mapCount = this.parseUShort();
            break;
          case 1:
            mapCount = this.parseULong();
            break;
          default:
            console.error(`unsupported DeltaSetIndexMap format ${format}`);
        }
        if (!mapCount) return {
          format,
          entryFormat
        };
        const bitCount = (entryFormat & masks.INNER_INDEX_BIT_COUNT_MASK) + 1;
        const entrySize = ((entryFormat & masks.MAP_ENTRY_SIZE_MASK) >> 4) + 1;
        for (let n3 = 0; n3 < mapCount; n3++) {
          let entry;
          if (entrySize === 1) {
            entry = this.parseByte();
          } else if (entrySize === 2) {
            entry = this.parseUShort();
          } else if (entrySize === 3) {
            entry = this.parseUInt24();
          } else if (entrySize === 4) {
            entry = this.parseULong();
          } else {
            throw new Error(`Invalid entry size of ${entrySize}`);
          }
          const outerIndex = entry >> bitCount;
          const innerIndex = entry & (1 << bitCount) - 1;
          map.push({ outerIndex, innerIndex });
        }
        return {
          format,
          entryFormat,
          map
        };
      };
      Parser.prototype.parseDeltaSets = function(itemCount, wordDeltaCount, regionIndexCount) {
        const deltas = Array.from({ length: itemCount }, () => []);
        const longFlag = wordDeltaCount & masks.LONG_WORDS;
        const wordCount = wordDeltaCount & masks.WORD_DELTA_COUNT_MASK;
        if (wordCount > regionIndexCount) {
          throw Error("wordCount must be less than or equal to regionIndexCount");
        }
        const wordParser = (longFlag ? this.parseLong : this.parseShort).bind(this);
        const restParser = (longFlag ? this.parseShort : this.parseChar).bind(this);
        for (let i = 0; i < itemCount; i++) {
          for (let j = 0; j < regionIndexCount; j++) {
            if (j < wordCount) {
              deltas[i].push(wordParser());
            } else {
              deltas[i].push(restParser());
            }
          }
        }
        return deltas;
      };
      Parser.prototype.parseTupleVariationStoreList = function(axisCount, flavor, glyphs2) {
        const glyphCount = this.parseUShort();
        const flags = this.parseUShort();
        const offsetSizeIs32Bit = flags & 1;
        const glyphVariationDataArrayOffset = this.parseOffset32();
        const parseOffset = (offsetSizeIs32Bit ? this.parseULong : this.parseUShort).bind(this);
        const glyphVariations = {};
        let currentOffset = parseOffset();
        if (!offsetSizeIs32Bit) currentOffset *= 2;
        let nextOffset;
        for (let i = 0; i < glyphCount; i++) {
          nextOffset = parseOffset();
          if (!offsetSizeIs32Bit) nextOffset *= 2;
          const length = nextOffset - currentOffset;
          glyphVariations[i] = length ? this.parseTupleVariationStore(
            glyphVariationDataArrayOffset + currentOffset,
            axisCount,
            flavor,
            glyphs2,
            i
          ) : void 0;
          currentOffset = nextOffset;
        }
        return glyphVariations;
      };
      Parser.prototype.parseTupleVariationStore = function(tableOffset, axisCount, flavor, glyphs2, glyphIndex) {
        const relativeOffset = this.relativeOffset;
        this.relativeOffset = tableOffset;
        if (flavor === "cvar") {
          this.relativeOffset += 4;
        }
        const tupleVariationCount = this.parseUShort();
        const hasSharedPoints = !!(tupleVariationCount & masks.SHARED_POINT_NUMBERS);
        const count2 = tupleVariationCount & masks.COUNT_MASK;
        let dataOffset = this.parseOffset16();
        const headers = [];
        let sharedPoints = [];
        for (let h = 0; h < count2; h++) {
          const headerData = this.parseTupleVariationHeader(axisCount, flavor);
          headers.push(headerData);
        }
        if (this.relativeOffset !== tableOffset + dataOffset) {
          console.warn(`Unexpected offset after parsing tuple variation headers! Expected ${tableOffset + dataOffset}, actually ${this.relativeOffset}`);
          this.relativeOffset = tableOffset + dataOffset;
        }
        if (hasSharedPoints) {
          sharedPoints = this.parsePackedPointNumbers();
        }
        let serializedDataOffset = this.relativeOffset;
        for (let h = 0; h < count2; h++) {
          const header = headers[h];
          header.privatePoints = [];
          this.relativeOffset = serializedDataOffset;
          if (flavor === "cvar" && !header.peakTuple) {
            console.warn("An embedded peak tuple is required in TupleVariationHeaders for the cvar table.");
          }
          if (header.flags.privatePointNumbers) {
            header.privatePoints = this.parsePackedPointNumbers();
          }
          delete header.flags;
          const deltasOffset = this.offset;
          const deltasRelativeOffset = this.relativeOffset;
          const defineDeltas = (propertyName) => {
            let _deltas = void 0;
            let _deltasY = void 0;
            const parseDeltas = () => {
              let pointsCount = 0;
              if (flavor === "gvar") {
                pointsCount = header.privatePoints.length || sharedPoints.length;
                if (!pointsCount) {
                  const glyph = glyphs2.get(glyphIndex);
                  glyph.path;
                  pointsCount = glyph.points.length;
                  pointsCount += 4;
                }
              } else if (flavor === "cvar") {
                pointsCount = glyphs2.length;
              }
              this.offset = deltasOffset;
              this.relativeOffset = deltasRelativeOffset;
              _deltas = this.parsePackedDeltas(pointsCount);
              if (flavor === "gvar") {
                _deltasY = this.parsePackedDeltas(pointsCount);
              }
            };
            return {
              configurable: true,
              get: function() {
                if (_deltas === void 0) parseDeltas();
                return propertyName === "deltasY" ? _deltasY : _deltas;
              },
              set: function(deltas) {
                if (_deltas === void 0) parseDeltas();
                if (propertyName === "deltasY") {
                  _deltasY = deltas;
                } else {
                  _deltas = deltas;
                }
              }
            };
          };
          Object.defineProperty(header, "deltas", defineDeltas.call(this, "deltas"));
          if (flavor === "gvar") {
            Object.defineProperty(header, "deltasY", defineDeltas.call(this, "deltasY"));
          }
          serializedDataOffset += header.variationDataSize;
          delete header.variationDataSize;
        }
        this.relativeOffset = relativeOffset;
        const result = {
          headers
        };
        result.sharedPoints = sharedPoints;
        return result;
      };
      Parser.prototype.parseTupleVariationHeader = function(axisCount, flavor) {
        const variationDataSize = this.parseUShort();
        const tupleIndex = this.parseUShort();
        const embeddedPeakTuple = !!(tupleIndex & masks.EMBEDDED_PEAK_TUPLE);
        const intermediateRegion = !!(tupleIndex & masks.INTERMEDIATE_REGION);
        const privatePointNumbers = !!(tupleIndex & masks.PRIVATE_POINT_NUMBERS);
        const sharedTupleRecordsIndex = embeddedPeakTuple ? void 0 : tupleIndex & masks.TUPLE_INDEX_MASK;
        const peakTuple = embeddedPeakTuple ? this.parseTupleRecords(1, axisCount)[0] : void 0;
        const intermediateStartTuple = intermediateRegion ? this.parseTupleRecords(1, axisCount)[0] : void 0;
        const intermediateEndTuple = intermediateRegion ? this.parseTupleRecords(1, axisCount)[0] : void 0;
        const result = {
          variationDataSize,
          peakTuple,
          intermediateStartTuple,
          intermediateEndTuple,
          flags: {
            embeddedPeakTuple,
            intermediateRegion,
            privatePointNumbers
          }
        };
        if (flavor === "gvar") {
          result.sharedTupleRecordsIndex = sharedTupleRecordsIndex;
        }
        return result;
      };
      Parser.prototype.parsePackedPointNumbers = function() {
        const countByte1 = this.parseByte();
        const points = [];
        let totalPointCount = countByte1;
        if (countByte1 >= 128) {
          const countByte2 = this.parseByte();
          totalPointCount = (countByte1 & masks.POINT_RUN_COUNT_MASK) << 8 | countByte2;
        }
        let lastPoint = 0;
        while (points.length < totalPointCount) {
          const controlByte = this.parseByte();
          const numbersAre16Bit = !!(controlByte & masks.POINTS_ARE_WORDS);
          let runCount = (controlByte & masks.POINT_RUN_COUNT_MASK) + 1;
          for (let i = 0; i < runCount && points.length < totalPointCount; i++) {
            let pointDelta;
            if (numbersAre16Bit) {
              pointDelta = this.parseUShort();
            } else {
              pointDelta = this.parseByte();
            }
            lastPoint = lastPoint + pointDelta;
            points.push(lastPoint);
          }
        }
        return points;
      };
      Parser.prototype.parsePackedDeltas = function(expectedCount) {
        const deltas = [];
        while (deltas.length < expectedCount) {
          const controlByte = this.parseByte();
          const zeroData = !!(controlByte & masks.DELTAS_ARE_ZERO);
          const deltaWords = !!(controlByte & masks.DELTAS_ARE_WORDS);
          const runCount = (controlByte & masks.DELTA_RUN_COUNT_MASK) + 1;
          for (let i = 0; i < runCount && deltas.length < expectedCount; i++) {
            if (zeroData) {
              deltas.push(0);
            } else if (deltaWords) {
              deltas.push(this.parseShort());
            } else {
              deltas.push(this.parseChar());
            }
          }
        }
        return deltas;
      };
      var parse_default = {
        getByte,
        getCard8: getByte,
        getUShort,
        getCard16: getUShort,
        getShort,
        getUInt24,
        getULong,
        getFixed,
        getTag,
        getOffset,
        getBytes,
        bytesToString,
        Parser
      };
      var nameTableNames = [
        "copyright",
        // 0
        "fontFamily",
        // 1
        "fontSubfamily",
        // 2
        "uniqueID",
        // 3
        "fullName",
        // 4
        "version",
        // 5
        "postScriptName",
        // 6
        "trademark",
        // 7
        "manufacturer",
        // 8
        "designer",
        // 9
        "description",
        // 10
        "manufacturerURL",
        // 11
        "designerURL",
        // 12
        "license",
        // 13
        "licenseURL",
        // 14
        "reserved",
        // 15
        "preferredFamily",
        // 16
        "preferredSubfamily",
        // 17
        "compatibleFullName",
        // 18
        "sampleText",
        // 19
        "postScriptFindFontName",
        // 20
        "wwsFamily",
        // 21
        "wwsSubfamily"
        // 22
      ];
      var macLanguages = {
        0: "en",
        1: "fr",
        2: "de",
        3: "it",
        4: "nl",
        5: "sv",
        6: "es",
        7: "da",
        8: "pt",
        9: "no",
        10: "he",
        11: "ja",
        12: "ar",
        13: "fi",
        14: "el",
        15: "is",
        16: "mt",
        17: "tr",
        18: "hr",
        19: "zh-Hant",
        20: "ur",
        21: "hi",
        22: "th",
        23: "ko",
        24: "lt",
        25: "pl",
        26: "hu",
        27: "es",
        28: "lv",
        29: "se",
        30: "fo",
        31: "fa",
        32: "ru",
        33: "zh",
        34: "nl-BE",
        35: "ga",
        36: "sq",
        37: "ro",
        38: "cz",
        39: "sk",
        40: "si",
        41: "yi",
        42: "sr",
        43: "mk",
        44: "bg",
        45: "uk",
        46: "be",
        47: "uz",
        48: "kk",
        49: "az-Cyrl",
        50: "az-Arab",
        51: "hy",
        52: "ka",
        53: "mo",
        54: "ky",
        55: "tg",
        56: "tk",
        57: "mn-CN",
        58: "mn",
        59: "ps",
        60: "ks",
        61: "ku",
        62: "sd",
        63: "bo",
        64: "ne",
        65: "sa",
        66: "mr",
        67: "bn",
        68: "as",
        69: "gu",
        70: "pa",
        71: "or",
        72: "ml",
        73: "kn",
        74: "ta",
        75: "te",
        76: "si",
        77: "my",
        78: "km",
        79: "lo",
        80: "vi",
        81: "id",
        82: "tl",
        83: "ms",
        84: "ms-Arab",
        85: "am",
        86: "ti",
        87: "om",
        88: "so",
        89: "sw",
        90: "rw",
        91: "rn",
        92: "ny",
        93: "mg",
        94: "eo",
        128: "cy",
        129: "eu",
        130: "ca",
        131: "la",
        132: "qu",
        133: "gn",
        134: "ay",
        135: "tt",
        136: "ug",
        137: "dz",
        138: "jv",
        139: "su",
        140: "gl",
        141: "af",
        142: "br",
        143: "iu",
        144: "gd",
        145: "gv",
        146: "ga",
        147: "to",
        148: "el-polyton",
        149: "kl",
        150: "az",
        151: "nn"
      };
      var macLanguageToScript = {
        0: 0,
        // langEnglish → smRoman
        1: 0,
        // langFrench → smRoman
        2: 0,
        // langGerman → smRoman
        3: 0,
        // langItalian → smRoman
        4: 0,
        // langDutch → smRoman
        5: 0,
        // langSwedish → smRoman
        6: 0,
        // langSpanish → smRoman
        7: 0,
        // langDanish → smRoman
        8: 0,
        // langPortuguese → smRoman
        9: 0,
        // langNorwegian → smRoman
        10: 5,
        // langHebrew → smHebrew
        11: 1,
        // langJapanese → smJapanese
        12: 4,
        // langArabic → smArabic
        13: 0,
        // langFinnish → smRoman
        14: 6,
        // langGreek → smGreek
        15: 0,
        // langIcelandic → smRoman (modified)
        16: 0,
        // langMaltese → smRoman
        17: 0,
        // langTurkish → smRoman (modified)
        18: 0,
        // langCroatian → smRoman (modified)
        19: 2,
        // langTradChinese → smTradChinese
        20: 4,
        // langUrdu → smArabic
        21: 9,
        // langHindi → smDevanagari
        22: 21,
        // langThai → smThai
        23: 3,
        // langKorean → smKorean
        24: 29,
        // langLithuanian → smCentralEuroRoman
        25: 29,
        // langPolish → smCentralEuroRoman
        26: 29,
        // langHungarian → smCentralEuroRoman
        27: 29,
        // langEstonian → smCentralEuroRoman
        28: 29,
        // langLatvian → smCentralEuroRoman
        29: 0,
        // langSami → smRoman
        30: 0,
        // langFaroese → smRoman (modified)
        31: 4,
        // langFarsi → smArabic (modified)
        32: 7,
        // langRussian → smCyrillic
        33: 25,
        // langSimpChinese → smSimpChinese
        34: 0,
        // langFlemish → smRoman
        35: 0,
        // langIrishGaelic → smRoman (modified)
        36: 0,
        // langAlbanian → smRoman
        37: 0,
        // langRomanian → smRoman (modified)
        38: 29,
        // langCzech → smCentralEuroRoman
        39: 29,
        // langSlovak → smCentralEuroRoman
        40: 0,
        // langSlovenian → smRoman (modified)
        41: 5,
        // langYiddish → smHebrew
        42: 7,
        // langSerbian → smCyrillic
        43: 7,
        // langMacedonian → smCyrillic
        44: 7,
        // langBulgarian → smCyrillic
        45: 7,
        // langUkrainian → smCyrillic (modified)
        46: 7,
        // langByelorussian → smCyrillic
        47: 7,
        // langUzbek → smCyrillic
        48: 7,
        // langKazakh → smCyrillic
        49: 7,
        // langAzerbaijani → smCyrillic
        50: 4,
        // langAzerbaijanAr → smArabic
        51: 24,
        // langArmenian → smArmenian
        52: 23,
        // langGeorgian → smGeorgian
        53: 7,
        // langMoldavian → smCyrillic
        54: 7,
        // langKirghiz → smCyrillic
        55: 7,
        // langTajiki → smCyrillic
        56: 7,
        // langTurkmen → smCyrillic
        57: 27,
        // langMongolian → smMongolian
        58: 7,
        // langMongolianCyr → smCyrillic
        59: 4,
        // langPashto → smArabic
        60: 4,
        // langKurdish → smArabic
        61: 4,
        // langKashmiri → smArabic
        62: 4,
        // langSindhi → smArabic
        63: 26,
        // langTibetan → smTibetan
        64: 9,
        // langNepali → smDevanagari
        65: 9,
        // langSanskrit → smDevanagari
        66: 9,
        // langMarathi → smDevanagari
        67: 13,
        // langBengali → smBengali
        68: 13,
        // langAssamese → smBengali
        69: 11,
        // langGujarati → smGujarati
        70: 10,
        // langPunjabi → smGurmukhi
        71: 12,
        // langOriya → smOriya
        72: 17,
        // langMalayalam → smMalayalam
        73: 16,
        // langKannada → smKannada
        74: 14,
        // langTamil → smTamil
        75: 15,
        // langTelugu → smTelugu
        76: 18,
        // langSinhalese → smSinhalese
        77: 19,
        // langBurmese → smBurmese
        78: 20,
        // langKhmer → smKhmer
        79: 22,
        // langLao → smLao
        80: 30,
        // langVietnamese → smVietnamese
        81: 0,
        // langIndonesian → smRoman
        82: 0,
        // langTagalog → smRoman
        83: 0,
        // langMalayRoman → smRoman
        84: 4,
        // langMalayArabic → smArabic
        85: 28,
        // langAmharic → smEthiopic
        86: 28,
        // langTigrinya → smEthiopic
        87: 28,
        // langOromo → smEthiopic
        88: 0,
        // langSomali → smRoman
        89: 0,
        // langSwahili → smRoman
        90: 0,
        // langKinyarwanda → smRoman
        91: 0,
        // langRundi → smRoman
        92: 0,
        // langNyanja → smRoman
        93: 0,
        // langMalagasy → smRoman
        94: 0,
        // langEsperanto → smRoman
        128: 0,
        // langWelsh → smRoman (modified)
        129: 0,
        // langBasque → smRoman
        130: 0,
        // langCatalan → smRoman
        131: 0,
        // langLatin → smRoman
        132: 0,
        // langQuechua → smRoman
        133: 0,
        // langGuarani → smRoman
        134: 0,
        // langAymara → smRoman
        135: 7,
        // langTatar → smCyrillic
        136: 4,
        // langUighur → smArabic
        137: 26,
        // langDzongkha → smTibetan
        138: 0,
        // langJavaneseRom → smRoman
        139: 0,
        // langSundaneseRom → smRoman
        140: 0,
        // langGalician → smRoman
        141: 0,
        // langAfrikaans → smRoman
        142: 0,
        // langBreton → smRoman (modified)
        143: 28,
        // langInuktitut → smEthiopic (modified)
        144: 0,
        // langScottishGaelic → smRoman (modified)
        145: 0,
        // langManxGaelic → smRoman (modified)
        146: 0,
        // langIrishGaelicScript → smRoman (modified)
        147: 0,
        // langTongan → smRoman
        148: 6,
        // langGreekAncient → smRoman
        149: 0,
        // langGreenlandic → smRoman
        150: 0,
        // langAzerbaijanRoman → smRoman
        151: 0
        // langNynorsk → smRoman
      };
      var windowsLanguages = {
        1078: "af",
        1052: "sq",
        1156: "gsw",
        1118: "am",
        5121: "ar-DZ",
        15361: "ar-BH",
        3073: "ar",
        2049: "ar-IQ",
        11265: "ar-JO",
        13313: "ar-KW",
        12289: "ar-LB",
        4097: "ar-LY",
        6145: "ary",
        8193: "ar-OM",
        16385: "ar-QA",
        1025: "ar-SA",
        10241: "ar-SY",
        7169: "aeb",
        14337: "ar-AE",
        9217: "ar-YE",
        1067: "hy",
        1101: "as",
        2092: "az-Cyrl",
        1068: "az",
        1133: "ba",
        1069: "eu",
        1059: "be",
        2117: "bn",
        1093: "bn-IN",
        8218: "bs-Cyrl",
        5146: "bs",
        1150: "br",
        1026: "bg",
        1027: "ca",
        3076: "zh-HK",
        5124: "zh-MO",
        2052: "zh",
        4100: "zh-SG",
        1028: "zh-TW",
        1155: "co",
        1050: "hr",
        4122: "hr-BA",
        1029: "cs",
        1030: "da",
        1164: "prs",
        1125: "dv",
        2067: "nl-BE",
        1043: "nl",
        3081: "en-AU",
        10249: "en-BZ",
        4105: "en-CA",
        9225: "en-029",
        16393: "en-IN",
        6153: "en-IE",
        8201: "en-JM",
        17417: "en-MY",
        5129: "en-NZ",
        13321: "en-PH",
        18441: "en-SG",
        7177: "en-ZA",
        11273: "en-TT",
        2057: "en-GB",
        1033: "en",
        12297: "en-ZW",
        1061: "et",
        1080: "fo",
        1124: "fil",
        1035: "fi",
        2060: "fr-BE",
        3084: "fr-CA",
        1036: "fr",
        5132: "fr-LU",
        6156: "fr-MC",
        4108: "fr-CH",
        1122: "fy",
        1110: "gl",
        1079: "ka",
        3079: "de-AT",
        1031: "de",
        5127: "de-LI",
        4103: "de-LU",
        2055: "de-CH",
        1032: "el",
        1135: "kl",
        1095: "gu",
        1128: "ha",
        1037: "he",
        1081: "hi",
        1038: "hu",
        1039: "is",
        1136: "ig",
        1057: "id",
        1117: "iu",
        2141: "iu-Latn",
        2108: "ga",
        1076: "xh",
        1077: "zu",
        1040: "it",
        2064: "it-CH",
        1041: "ja",
        1099: "kn",
        1087: "kk",
        1107: "km",
        1158: "quc",
        1159: "rw",
        1089: "sw",
        1111: "kok",
        1042: "ko",
        1088: "ky",
        1108: "lo",
        1062: "lv",
        1063: "lt",
        2094: "dsb",
        1134: "lb",
        1071: "mk",
        2110: "ms-BN",
        1086: "ms",
        1100: "ml",
        1082: "mt",
        1153: "mi",
        1146: "arn",
        1102: "mr",
        1148: "moh",
        1104: "mn",
        2128: "mn-CN",
        1121: "ne",
        1044: "nb",
        2068: "nn",
        1154: "oc",
        1096: "or",
        1123: "ps",
        1045: "pl",
        1046: "pt",
        2070: "pt-PT",
        1094: "pa",
        1131: "qu-BO",
        2155: "qu-EC",
        3179: "qu",
        1048: "ro",
        1047: "rm",
        1049: "ru",
        9275: "smn",
        4155: "smj-NO",
        5179: "smj",
        3131: "se-FI",
        1083: "se",
        2107: "se-SE",
        8251: "sms",
        6203: "sma-NO",
        7227: "sms",
        1103: "sa",
        7194: "sr-Cyrl-BA",
        3098: "sr",
        6170: "sr-Latn-BA",
        2074: "sr-Latn",
        1132: "nso",
        1074: "tn",
        1115: "si",
        1051: "sk",
        1060: "sl",
        11274: "es-AR",
        16394: "es-BO",
        13322: "es-CL",
        9226: "es-CO",
        5130: "es-CR",
        7178: "es-DO",
        12298: "es-EC",
        17418: "es-SV",
        4106: "es-GT",
        18442: "es-HN",
        2058: "es-MX",
        19466: "es-NI",
        6154: "es-PA",
        15370: "es-PY",
        10250: "es-PE",
        20490: "es-PR",
        // Microsoft has defined two different language codes for
        // “Spanish with modern sorting” and “Spanish with traditional
        // sorting”. This makes sense for collation APIs, and it would be
        // possible to express this in BCP 47 language tags via Unicode
        // extensions (eg., es-u-co-trad is Spanish with traditional
        // sorting). However, for storing names in fonts, the distinction
        // does not make sense, so we give “es” in both cases.
        3082: "es",
        1034: "es",
        21514: "es-US",
        14346: "es-UY",
        8202: "es-VE",
        2077: "sv-FI",
        1053: "sv",
        1114: "syr",
        1064: "tg",
        2143: "tzm",
        1097: "ta",
        1092: "tt",
        1098: "te",
        1054: "th",
        1105: "bo",
        1055: "tr",
        1090: "tk",
        1152: "ug",
        1058: "uk",
        1070: "hsb",
        1056: "ur",
        2115: "uz-Cyrl",
        1091: "uz",
        1066: "vi",
        1106: "cy",
        1160: "wo",
        1157: "sah",
        1144: "ii",
        1130: "yo"
      };
      function getLanguageCode(platformID, languageID, ltag) {
        switch (platformID) {
          case 0:
            if (languageID === 65535) {
              return "und";
            } else if (ltag) {
              return ltag[languageID];
            }
            break;
          case 1:
            return macLanguages[languageID];
          case 3:
            return windowsLanguages[languageID];
        }
        return void 0;
      }
      var utf16 = "utf-16";
      var macScriptEncodings = {
        0: "macintosh",
        // smRoman
        1: "x-mac-japanese",
        // smJapanese
        2: "x-mac-chinesetrad",
        // smTradChinese
        3: "x-mac-korean",
        // smKorean
        6: "x-mac-greek",
        // smGreek
        7: "x-mac-cyrillic",
        // smCyrillic
        9: "x-mac-devanagai",
        // smDevanagari
        10: "x-mac-gurmukhi",
        // smGurmukhi
        11: "x-mac-gujarati",
        // smGujarati
        12: "x-mac-oriya",
        // smOriya
        13: "x-mac-bengali",
        // smBengali
        14: "x-mac-tamil",
        // smTamil
        15: "x-mac-telugu",
        // smTelugu
        16: "x-mac-kannada",
        // smKannada
        17: "x-mac-malayalam",
        // smMalayalam
        18: "x-mac-sinhalese",
        // smSinhalese
        19: "x-mac-burmese",
        // smBurmese
        20: "x-mac-khmer",
        // smKhmer
        21: "x-mac-thai",
        // smThai
        22: "x-mac-lao",
        // smLao
        23: "x-mac-georgian",
        // smGeorgian
        24: "x-mac-armenian",
        // smArmenian
        25: "x-mac-chinesesimp",
        // smSimpChinese
        26: "x-mac-tibetan",
        // smTibetan
        27: "x-mac-mongolian",
        // smMongolian
        28: "x-mac-ethiopic",
        // smEthiopic
        29: "x-mac-ce",
        // smCentralEuroRoman
        30: "x-mac-vietnamese",
        // smVietnamese
        31: "x-mac-extarabic"
        // smExtArabic
      };
      var macLanguageEncodings = {
        15: "x-mac-icelandic",
        // langIcelandic
        17: "x-mac-turkish",
        // langTurkish
        18: "x-mac-croatian",
        // langCroatian
        24: "x-mac-ce",
        // langLithuanian
        25: "x-mac-ce",
        // langPolish
        26: "x-mac-ce",
        // langHungarian
        27: "x-mac-ce",
        // langEstonian
        28: "x-mac-ce",
        // langLatvian
        30: "x-mac-icelandic",
        // langFaroese
        37: "x-mac-romanian",
        // langRomanian
        38: "x-mac-ce",
        // langCzech
        39: "x-mac-ce",
        // langSlovak
        40: "x-mac-ce",
        // langSlovenian
        143: "x-mac-inuit",
        // langInuktitut
        146: "x-mac-gaelic"
        // langIrishGaelicScript
      };
      function getEncoding(platformID, encodingID, languageID) {
        switch (platformID) {
          case 0:
            return utf16;
          case 1:
            return macLanguageEncodings[languageID] || macScriptEncodings[encodingID];
          case 3:
            if (encodingID === 1 || encodingID === 10) {
              return utf16;
            }
            break;
        }
        return void 0;
      }
      var platforms = {
        0: "unicode",
        1: "macintosh",
        2: "reserved",
        3: "windows"
      };
      function getPlatform(platformID) {
        return platforms[platformID];
      }
      function parseNameTable(data, start, ltag) {
        const name = {};
        const p = new parse_default.Parser(data, start);
        const format = p.parseUShort();
        const count2 = p.parseUShort();
        const stringOffset = p.offset + p.parseUShort();
        for (let i = 0; i < count2; i++) {
          const platformID = p.parseUShort();
          const encodingID = p.parseUShort();
          const languageID = p.parseUShort();
          const nameID = p.parseUShort();
          const property = nameTableNames[nameID] || nameID;
          const byteLength = p.parseUShort();
          const offset = p.parseUShort();
          const language = getLanguageCode(platformID, languageID, ltag);
          const encoding = getEncoding(platformID, encodingID, languageID);
          const platformName = getPlatform(platformID);
          if (encoding !== void 0 && language !== void 0 && platformName !== void 0) {
            let text2;
            if (encoding === utf16) {
              text2 = decode3.UTF16(data, stringOffset + offset, byteLength);
            } else {
              text2 = decode3.MACSTRING(data, stringOffset + offset, byteLength, encoding);
            }
            if (text2) {
              let platform = name[platformName];
              if (platform === void 0) {
                platform = name[platformName] = {};
              }
              let translations = platform[property];
              if (translations === void 0) {
                translations = platform[property] = {};
              }
              translations[language] = text2;
            }
          }
        }
        if (format === 1) {
          p.parseUShort();
        }
        return name;
      }
      function reverseDict(dict) {
        const result = {};
        for (let key in dict) {
          result[dict[key]] = parseInt(key);
        }
        return result;
      }
      function makeNameRecord(platformID, encodingID, languageID, nameID, length, offset) {
        return new table_default.Record("NameRecord", [
          { name: "platformID", type: "USHORT", value: platformID },
          { name: "encodingID", type: "USHORT", value: encodingID },
          { name: "languageID", type: "USHORT", value: languageID },
          { name: "nameID", type: "USHORT", value: nameID },
          { name: "length", type: "USHORT", value: length },
          { name: "offset", type: "USHORT", value: offset }
        ]);
      }
      function findSubArray(needle, haystack) {
        const needleLength = needle.length;
        const limit = haystack.length - needleLength + 1;
        loop:
          for (let pos = 0; pos < limit; pos++) {
            for (; pos < limit; pos++) {
              for (let k2 = 0; k2 < needleLength; k2++) {
                if (haystack[pos + k2] !== needle[k2]) {
                  continue loop;
                }
              }
              return pos;
            }
          }
        return -1;
      }
      function addStringToPool(s, pool) {
        let offset = findSubArray(s, pool);
        if (offset < 0) {
          offset = pool.length;
          let i = 0;
          const len = s.length;
          for (; i < len; ++i) {
            pool.push(s[i]);
          }
        }
        return offset;
      }
      function makeNameTable(names, ltag) {
        const platformNameIds = reverseDict(platforms);
        const macLanguageIds = reverseDict(macLanguages);
        const windowsLanguageIds = reverseDict(windowsLanguages);
        const nameRecords = [];
        const stringPool = [];
        for (let platform in names) {
          let nameID;
          const nameIDs = [];
          const namesWithNumericKeys = {};
          const nameTableIds = reverseDict(nameTableNames);
          const platformID = platformNameIds[platform];
          for (let key in names[platform]) {
            let id = nameTableIds[key];
            if (id === void 0) {
              id = key;
            }
            nameID = parseInt(id);
            if (isNaN(nameID)) {
              throw new Error('Name table entry "' + key + '" does not exist, see nameTableNames for complete list.');
            }
            namesWithNumericKeys[nameID] = names[platform][key];
            nameIDs.push(nameID);
          }
          for (let i = 0; i < nameIDs.length; i++) {
            nameID = nameIDs[i];
            const translations = namesWithNumericKeys[nameID];
            for (let lang in translations) {
              const text2 = translations[lang];
              if (platformID === 1 || platformID === 0) {
                let macLanguage = macLanguageIds[lang];
                let macScript = macLanguageToScript[macLanguage];
                const macEncoding = getEncoding(platformID, macScript, macLanguage);
                let macName = encode2.MACSTRING(text2, macEncoding);
                if (platformID === 0) {
                  macLanguage = ltag.indexOf(lang);
                  if (macLanguage < 0) {
                    macLanguage = ltag.length;
                    ltag.push(lang);
                  }
                  macScript = 4;
                  macName = encode2.UTF16(text2);
                }
                if (macName !== void 0) {
                  const macNameOffset = addStringToPool(macName, stringPool);
                  nameRecords.push(makeNameRecord(
                    platformID,
                    macScript,
                    macLanguage,
                    nameID,
                    macName.length,
                    macNameOffset
                  ));
                }
              }
              if (platformID === 3) {
                const winLanguage = windowsLanguageIds[lang];
                if (winLanguage !== void 0) {
                  const winName = encode2.UTF16(text2);
                  const winNameOffset = addStringToPool(winName, stringPool);
                  nameRecords.push(makeNameRecord(
                    3,
                    1,
                    winLanguage,
                    nameID,
                    winName.length,
                    winNameOffset
                  ));
                }
              }
            }
          }
        }
        nameRecords.sort(function(a, b) {
          return a.platformID - b.platformID || a.encodingID - b.encodingID || a.languageID - b.languageID || a.nameID - b.nameID;
        });
        const t = new table_default.Table("name", [
          { name: "format", type: "USHORT", value: 0 },
          { name: "count", type: "USHORT", value: nameRecords.length },
          { name: "stringOffset", type: "USHORT", value: 6 + nameRecords.length * 12 }
        ]);
        for (let r = 0; r < nameRecords.length; r++) {
          t.fields.push({ name: "record_" + r, type: "RECORD", value: nameRecords[r] });
        }
        t.fields.push({ name: "strings", type: "LITERAL", value: stringPool });
        return t;
      }
      function getNameByID(names, nameID, allowedStandardIDs = []) {
        if (nameID < 256 && nameID in nameTableNames) {
          if (allowedStandardIDs.length && !allowedStandardIDs.includes(parseInt(nameID))) {
            return void 0;
          }
          nameID = nameTableNames[nameID];
        }
        for (let platform in names) {
          for (let nameKey in names[platform]) {
            if (nameKey === nameID || parseInt(nameKey) === nameID) {
              return names[platform][nameKey];
            }
          }
        }
        return void 0;
      }
      var name_default = { parse: parseNameTable, make: makeNameTable, getNameByID };
      function parseCmapTableFormat0(cmap, p, platformID, encodingID) {
        cmap.length = p.parseUShort();
        cmap.language = p.parseUShort() - 1;
        const indexMap = p.parseByteList(cmap.length);
        const glyphIndexMap = Object.assign({}, indexMap);
        const encoding = getEncoding(platformID, encodingID, cmap.language);
        const decodingTable = eightBitMacEncodings[encoding];
        for (let i = 0; i < decodingTable.length; i++) {
          glyphIndexMap[decodingTable.charCodeAt(i)] = indexMap[128 + i];
        }
        cmap.glyphIndexMap = glyphIndexMap;
      }
      function parseCmapTableFormat12or13(cmap, p, format) {
        p.parseUShort();
        cmap.length = p.parseULong();
        cmap.language = p.parseULong();
        let groupCount;
        cmap.groupCount = groupCount = p.parseULong();
        cmap.glyphIndexMap = {};
        for (let i = 0; i < groupCount; i += 1) {
          const startCharCode = p.parseULong();
          const endCharCode = p.parseULong();
          let startGlyphId = p.parseULong();
          for (let c2 = startCharCode; c2 <= endCharCode; c2 += 1) {
            cmap.glyphIndexMap[c2] = startGlyphId;
            if (format === 12) {
              startGlyphId++;
            }
          }
        }
      }
      function parseCmapTableFormat4(cmap, p, data, start, offset) {
        cmap.length = p.parseUShort();
        cmap.language = p.parseUShort();
        let segCount;
        cmap.segCount = segCount = p.parseUShort() >> 1;
        p.skip("uShort", 3);
        cmap.glyphIndexMap = {};
        const endCountParser = new parse_default.Parser(data, start + offset + 14);
        const startCountParser = new parse_default.Parser(data, start + offset + 16 + segCount * 2);
        const idDeltaParser = new parse_default.Parser(data, start + offset + 16 + segCount * 4);
        const idRangeOffsetParser = new parse_default.Parser(data, start + offset + 16 + segCount * 6);
        let glyphIndexOffset = start + offset + 16 + segCount * 8;
        for (let i = 0; i < segCount - 1; i += 1) {
          let glyphIndex;
          const endCount = endCountParser.parseUShort();
          const startCount = startCountParser.parseUShort();
          const idDelta = idDeltaParser.parseShort();
          const idRangeOffset = idRangeOffsetParser.parseUShort();
          for (let c2 = startCount; c2 <= endCount; c2 += 1) {
            if (idRangeOffset !== 0) {
              glyphIndexOffset = idRangeOffsetParser.offset + idRangeOffsetParser.relativeOffset - 2;
              glyphIndexOffset += idRangeOffset;
              glyphIndexOffset += (c2 - startCount) * 2;
              glyphIndex = parse_default.getUShort(data, glyphIndexOffset);
              if (glyphIndex !== 0) {
                glyphIndex = glyphIndex + idDelta & 65535;
              }
            } else {
              glyphIndex = c2 + idDelta & 65535;
            }
            cmap.glyphIndexMap[c2] = glyphIndex;
          }
        }
      }
      function parseCmapTableFormat14(cmap, p) {
        const varSelectorList = {};
        p.skip("uLong");
        const numVarSelectorRecords = p.parseULong();
        for (let i = 0; i < numVarSelectorRecords; i += 1) {
          const varSelector = p.parseUInt24();
          const varSelectorRecord = {
            varSelector
          };
          const defaultUVSOffset = p.parseOffset32();
          const nonDefaultUVSOffset = p.parseOffset32();
          const currentOffset = p.relativeOffset;
          if (defaultUVSOffset) {
            p.relativeOffset = defaultUVSOffset;
            varSelectorRecord.defaultUVS = p.parseStruct({
              ranges: function() {
                return p.parseRecordList32({
                  startUnicodeValue: p.parseUInt24,
                  additionalCount: p.parseByte
                });
              }
            });
          }
          if (nonDefaultUVSOffset) {
            p.relativeOffset = nonDefaultUVSOffset;
            varSelectorRecord.nonDefaultUVS = p.parseStruct({
              uvsMappings: function() {
                const map = {};
                const list = p.parseRecordList32({
                  unicodeValue: p.parseUInt24,
                  glyphID: p.parseUShort
                });
                for (let i2 = 0; i2 < list.length; i2 += 1) {
                  map[list[i2].unicodeValue] = list[i2];
                }
                return map;
              }
            });
          }
          varSelectorList[varSelector] = varSelectorRecord;
          p.relativeOffset = currentOffset;
        }
        cmap.varSelectorList = varSelectorList;
      }
      function parseCmapTable(data, start) {
        const cmap = {};
        cmap.version = parse_default.getUShort(data, start);
        check_default.argument(cmap.version === 0, "cmap table version should be 0.");
        cmap.numTables = parse_default.getUShort(data, start + 2);
        let format14Parser = null;
        let format14offset = -1;
        let offset = -1;
        let platformId = null;
        let encodingId = null;
        const platform0Encodings = [0, 1, 2, 3, 4, 6];
        const platform3Encodings = [0, 1, 10];
        for (let i = cmap.numTables - 1; i >= 0; i -= 1) {
          platformId = parse_default.getUShort(data, start + 4 + i * 8);
          encodingId = parse_default.getUShort(data, start + 4 + i * 8 + 2);
          if (platformId === 3 && platform3Encodings.includes(encodingId) || platformId === 0 && platform0Encodings.includes(encodingId) || platformId === 1 && encodingId === 0) {
            if (offset > 0) continue;
            offset = parse_default.getULong(data, start + 4 + i * 8 + 4);
            if (format14Parser) {
              break;
            }
          } else if (platformId === 0 && encodingId === 5) {
            format14offset = parse_default.getULong(data, start + 4 + i * 8 + 4);
            format14Parser = new parse_default.Parser(data, start + format14offset);
            if (format14Parser.parseUShort() !== 14) {
              format14offset = -1;
              format14Parser = null;
            } else if (offset > 0) {
              break;
            }
          }
        }
        if (offset === -1) {
          throw new Error("No valid cmap sub-tables found.");
        }
        const p = new parse_default.Parser(data, start + offset);
        cmap.format = p.parseUShort();
        if (cmap.format === 0) {
          parseCmapTableFormat0(cmap, p, platformId, encodingId);
        } else if (cmap.format === 12 || cmap.format === 13) {
          parseCmapTableFormat12or13(cmap, p, cmap.format);
        } else if (cmap.format === 4) {
          parseCmapTableFormat4(cmap, p, data, start, offset);
        } else {
          throw new Error(
            "Only format 0 (platformId 1, encodingId 0), 4, 12 and 14 cmap tables are supported (found format " + cmap.format + ", platformId " + platformId + ", encodingId " + encodingId + ")."
          );
        }
        if (format14Parser) {
          parseCmapTableFormat14(cmap, format14Parser);
        }
        return cmap;
      }
      function addSegment(t, code, glyphIndex) {
        t.segments.push({
          end: code,
          start: code,
          delta: -(code - glyphIndex),
          offset: 0,
          glyphIndex
        });
      }
      function addTerminatorSegment(t) {
        t.segments.push({
          end: 65535,
          start: 65535,
          delta: 1,
          offset: 0
        });
      }
      function mergeSegments(segments) {
        if (segments.length === 0) return segments;
        const merged = [segments[0]];
        for (let i = 1; i < segments.length; i++) {
          const prev = merged[merged.length - 1];
          const curr = segments[i];
          if (prev.end + 1 === curr.start && prev.delta === curr.delta && curr.end !== 65535) {
            prev.end = curr.end;
          } else {
            merged.push(curr);
          }
        }
        return merged;
      }
      function makeCmapTable(glyphs2) {
        let isPlan0Only = true;
        let i;
        for (i = glyphs2.length - 1; i > 0; i -= 1) {
          const g = glyphs2.get(i);
          if (g.unicode > 65535) {
            isPlan0Only = false;
            break;
          }
        }
        let cmapTable = [
          { name: "version", type: "USHORT", value: 0 },
          { name: "numTables", type: "USHORT", value: isPlan0Only ? 1 : 2 },
          // CMAP 4 header
          { name: "platformID", type: "USHORT", value: 3 },
          { name: "encodingID", type: "USHORT", value: 1 },
          { name: "offset", type: "ULONG", value: isPlan0Only ? 12 : 12 + 8 }
        ];
        if (!isPlan0Only)
          cmapTable.push(...[
            // CMAP 12 header
            { name: "cmap12PlatformID", type: "USHORT", value: 3 },
            // We encode only for PlatformID = 3 (Windows) because it is supported everywhere
            { name: "cmap12EncodingID", type: "USHORT", value: 10 },
            { name: "cmap12Offset", type: "ULONG", value: 0 }
          ]);
        cmapTable.push(...[
          // CMAP 4 Subtable
          { name: "format", type: "USHORT", value: 4 },
          { name: "cmap4Length", type: "USHORT", value: 0 },
          { name: "language", type: "USHORT", value: 0 },
          { name: "segCountX2", type: "USHORT", value: 0 },
          { name: "searchRange", type: "USHORT", value: 0 },
          { name: "entrySelector", type: "USHORT", value: 0 },
          { name: "rangeShift", type: "USHORT", value: 0 }
        ]);
        const t = new table_default.Table("cmap", cmapTable);
        t.segments = [];
        for (i = 0; i < glyphs2.length; i += 1) {
          const glyph = glyphs2.get(i);
          for (let j = 0; j < glyph.unicodes.length; j += 1) {
            addSegment(t, glyph.unicodes[j], i);
          }
        }
        t.segments.sort(function(a, b) {
          return a.start - b.start;
        });
        t.segments = mergeSegments(t.segments);
        addTerminatorSegment(t);
        const segCount = t.segments.length;
        let segCountToRemove = 0;
        let endCounts = [];
        let startCounts = [];
        let idDeltas = [];
        let idRangeOffsets = [];
        let glyphIds = [];
        let cmap12Groups = [];
        for (i = 0; i < segCount; i += 1) {
          const segment = t.segments[i];
          if (segment.end <= 65535 && segment.start <= 65535) {
            endCounts.push({ name: "end_" + i, type: "USHORT", value: segment.end });
            startCounts.push({ name: "start_" + i, type: "USHORT", value: segment.start });
            idDeltas.push({ name: "idDelta_" + i, type: "SHORT", value: segment.delta });
            idRangeOffsets.push({ name: "idRangeOffset_" + i, type: "USHORT", value: segment.offset });
            if (segment.glyphId !== void 0) {
              glyphIds.push({ name: "glyph_" + i, type: "USHORT", value: segment.glyphId });
            }
          } else {
            segCountToRemove += 1;
          }
          if (!isPlan0Only && segment.glyphIndex !== void 0) {
            cmap12Groups.push({ name: "cmap12Start_" + i, type: "ULONG", value: segment.start });
            cmap12Groups.push({ name: "cmap12End_" + i, type: "ULONG", value: segment.end });
            cmap12Groups.push({ name: "cmap12Glyph_" + i, type: "ULONG", value: segment.glyphIndex });
          }
        }
        t.segCountX2 = (segCount - segCountToRemove) * 2;
        t.searchRange = Math.pow(2, Math.floor(Math.log(segCount - segCountToRemove) / Math.log(2))) * 2;
        t.entrySelector = Math.log(t.searchRange / 2) / Math.log(2);
        t.rangeShift = t.segCountX2 - t.searchRange;
        for (let i2 = 0; i2 < endCounts.length; i2++) {
          t.fields.push(endCounts[i2]);
        }
        t.fields.push({ name: "reservedPad", type: "USHORT", value: 0 });
        for (let i2 = 0; i2 < startCounts.length; i2++) {
          t.fields.push(startCounts[i2]);
        }
        for (let i2 = 0; i2 < idDeltas.length; i2++) {
          t.fields.push(idDeltas[i2]);
        }
        for (let i2 = 0; i2 < idRangeOffsets.length; i2++) {
          t.fields.push(idRangeOffsets[i2]);
        }
        for (let i2 = 0; i2 < glyphIds.length; i2++) {
          t.fields.push(glyphIds[i2]);
        }
        t.cmap4Length = 14 + // Subtable header
        endCounts.length * 2 + 2 + // reservedPad
        startCounts.length * 2 + idDeltas.length * 2 + idRangeOffsets.length * 2 + glyphIds.length * 2;
        if (!isPlan0Only) {
          const cmap12Length = 16 + // Subtable header
          cmap12Groups.length * 4;
          t.cmap12Offset = 12 + 2 * 2 + 4 + t.cmap4Length;
          t.fields.push(...[
            { name: "cmap12Format", type: "USHORT", value: 12 },
            { name: "cmap12Reserved", type: "USHORT", value: 0 },
            { name: "cmap12Length", type: "ULONG", value: cmap12Length },
            { name: "cmap12Language", type: "ULONG", value: 0 },
            { name: "cmap12nGroups", type: "ULONG", value: cmap12Groups.length / 3 }
          ]);
          for (let i2 = 0; i2 < cmap12Groups.length; i2++) {
            t.fields.push(cmap12Groups[i2]);
          }
        }
        return t;
      }
      var cmap_default = { parse: parseCmapTable, make: makeCmapTable };
      var cffStandardStrings = [
        ".notdef",
        "space",
        "exclam",
        "quotedbl",
        "numbersign",
        "dollar",
        "percent",
        "ampersand",
        "quoteright",
        "parenleft",
        "parenright",
        "asterisk",
        "plus",
        "comma",
        "hyphen",
        "period",
        "slash",
        "zero",
        "one",
        "two",
        "three",
        "four",
        "five",
        "six",
        "seven",
        "eight",
        "nine",
        "colon",
        "semicolon",
        "less",
        "equal",
        "greater",
        "question",
        "at",
        "A",
        "B",
        "C",
        "D",
        "E",
        "F",
        "G",
        "H",
        "I",
        "J",
        "K",
        "L",
        "M",
        "N",
        "O",
        "P",
        "Q",
        "R",
        "S",
        "T",
        "U",
        "V",
        "W",
        "X",
        "Y",
        "Z",
        "bracketleft",
        "backslash",
        "bracketright",
        "asciicircum",
        "underscore",
        "quoteleft",
        "a",
        "b",
        "c",
        "d",
        "e",
        "f",
        "g",
        "h",
        "i",
        "j",
        "k",
        "l",
        "m",
        "n",
        "o",
        "p",
        "q",
        "r",
        "s",
        "t",
        "u",
        "v",
        "w",
        "x",
        "y",
        "z",
        "braceleft",
        "bar",
        "braceright",
        "asciitilde",
        "exclamdown",
        "cent",
        "sterling",
        "fraction",
        "yen",
        "florin",
        "section",
        "currency",
        "quotesingle",
        "quotedblleft",
        "guillemotleft",
        "guilsinglleft",
        "guilsinglright",
        "fi",
        "fl",
        "endash",
        "dagger",
        "daggerdbl",
        "periodcentered",
        "paragraph",
        "bullet",
        "quotesinglbase",
        "quotedblbase",
        "quotedblright",
        "guillemotright",
        "ellipsis",
        "perthousand",
        "questiondown",
        "grave",
        "acute",
        "circumflex",
        "tilde",
        "macron",
        "breve",
        "dotaccent",
        "dieresis",
        "ring",
        "cedilla",
        "hungarumlaut",
        "ogonek",
        "caron",
        "emdash",
        "AE",
        "ordfeminine",
        "Lslash",
        "Oslash",
        "OE",
        "ordmasculine",
        "ae",
        "dotlessi",
        "lslash",
        "oslash",
        "oe",
        "germandbls",
        "onesuperior",
        "logicalnot",
        "mu",
        "trademark",
        "Eth",
        "onehalf",
        "plusminus",
        "Thorn",
        "onequarter",
        "divide",
        "brokenbar",
        "degree",
        "thorn",
        "threequarters",
        "twosuperior",
        "registered",
        "minus",
        "eth",
        "multiply",
        "threesuperior",
        "copyright",
        "Aacute",
        "Acircumflex",
        "Adieresis",
        "Agrave",
        "Aring",
        "Atilde",
        "Ccedilla",
        "Eacute",
        "Ecircumflex",
        "Edieresis",
        "Egrave",
        "Iacute",
        "Icircumflex",
        "Idieresis",
        "Igrave",
        "Ntilde",
        "Oacute",
        "Ocircumflex",
        "Odieresis",
        "Ograve",
        "Otilde",
        "Scaron",
        "Uacute",
        "Ucircumflex",
        "Udieresis",
        "Ugrave",
        "Yacute",
        "Ydieresis",
        "Zcaron",
        "aacute",
        "acircumflex",
        "adieresis",
        "agrave",
        "aring",
        "atilde",
        "ccedilla",
        "eacute",
        "ecircumflex",
        "edieresis",
        "egrave",
        "iacute",
        "icircumflex",
        "idieresis",
        "igrave",
        "ntilde",
        "oacute",
        "ocircumflex",
        "odieresis",
        "ograve",
        "otilde",
        "scaron",
        "uacute",
        "ucircumflex",
        "udieresis",
        "ugrave",
        "yacute",
        "ydieresis",
        "zcaron",
        "exclamsmall",
        "Hungarumlautsmall",
        "dollaroldstyle",
        "dollarsuperior",
        "ampersandsmall",
        "Acutesmall",
        "parenleftsuperior",
        "parenrightsuperior",
        "266 ff",
        "onedotenleader",
        "zerooldstyle",
        "oneoldstyle",
        "twooldstyle",
        "threeoldstyle",
        "fouroldstyle",
        "fiveoldstyle",
        "sixoldstyle",
        "sevenoldstyle",
        "eightoldstyle",
        "nineoldstyle",
        "commasuperior",
        "threequartersemdash",
        "periodsuperior",
        "questionsmall",
        "asuperior",
        "bsuperior",
        "centsuperior",
        "dsuperior",
        "esuperior",
        "isuperior",
        "lsuperior",
        "msuperior",
        "nsuperior",
        "osuperior",
        "rsuperior",
        "ssuperior",
        "tsuperior",
        "ff",
        "ffi",
        "ffl",
        "parenleftinferior",
        "parenrightinferior",
        "Circumflexsmall",
        "hyphensuperior",
        "Gravesmall",
        "Asmall",
        "Bsmall",
        "Csmall",
        "Dsmall",
        "Esmall",
        "Fsmall",
        "Gsmall",
        "Hsmall",
        "Ismall",
        "Jsmall",
        "Ksmall",
        "Lsmall",
        "Msmall",
        "Nsmall",
        "Osmall",
        "Psmall",
        "Qsmall",
        "Rsmall",
        "Ssmall",
        "Tsmall",
        "Usmall",
        "Vsmall",
        "Wsmall",
        "Xsmall",
        "Ysmall",
        "Zsmall",
        "colonmonetary",
        "onefitted",
        "rupiah",
        "Tildesmall",
        "exclamdownsmall",
        "centoldstyle",
        "Lslashsmall",
        "Scaronsmall",
        "Zcaronsmall",
        "Dieresissmall",
        "Brevesmall",
        "Caronsmall",
        "Dotaccentsmall",
        "Macronsmall",
        "figuredash",
        "hypheninferior",
        "Ogoneksmall",
        "Ringsmall",
        "Cedillasmall",
        "questiondownsmall",
        "oneeighth",
        "threeeighths",
        "fiveeighths",
        "seveneighths",
        "onethird",
        "twothirds",
        "zerosuperior",
        "foursuperior",
        "fivesuperior",
        "sixsuperior",
        "sevensuperior",
        "eightsuperior",
        "ninesuperior",
        "zeroinferior",
        "oneinferior",
        "twoinferior",
        "threeinferior",
        "fourinferior",
        "fiveinferior",
        "sixinferior",
        "seveninferior",
        "eightinferior",
        "nineinferior",
        "centinferior",
        "dollarinferior",
        "periodinferior",
        "commainferior",
        "Agravesmall",
        "Aacutesmall",
        "Acircumflexsmall",
        "Atildesmall",
        "Adieresissmall",
        "Aringsmall",
        "AEsmall",
        "Ccedillasmall",
        "Egravesmall",
        "Eacutesmall",
        "Ecircumflexsmall",
        "Edieresissmall",
        "Igravesmall",
        "Iacutesmall",
        "Icircumflexsmall",
        "Idieresissmall",
        "Ethsmall",
        "Ntildesmall",
        "Ogravesmall",
        "Oacutesmall",
        "Ocircumflexsmall",
        "Otildesmall",
        "Odieresissmall",
        "OEsmall",
        "Oslashsmall",
        "Ugravesmall",
        "Uacutesmall",
        "Ucircumflexsmall",
        "Udieresissmall",
        "Yacutesmall",
        "Thornsmall",
        "Ydieresissmall",
        "001.000",
        "001.001",
        "001.002",
        "001.003",
        "Black",
        "Bold",
        "Book",
        "Light",
        "Medium",
        "Regular",
        "Roman",
        "Semibold"
      ];
      var cffISOAdobeStrings = [
        ".notdef",
        "space",
        "exclam",
        "quotedbl",
        "numbersign",
        "dollar",
        "percent",
        "ampersand",
        "quoteright",
        "parenleft",
        "parenright",
        "asterisk",
        "plus",
        "comma",
        "hyphen",
        "period",
        "slash",
        "zero",
        "one",
        "two",
        "three",
        "four",
        "five",
        "six",
        "seven",
        "eight",
        "nine",
        "colon",
        "semicolon",
        "less",
        "equal",
        "greater",
        "question",
        "at",
        "A",
        "B",
        "C",
        "D",
        "E",
        "F",
        "G",
        "H",
        "I",
        "J",
        "K",
        "L",
        "M",
        "N",
        "O",
        "P",
        "Q",
        "R",
        "S",
        "T",
        "U",
        "V",
        "W",
        "X",
        "Y",
        "Z",
        "bracketleft",
        "backslash",
        "bracketright",
        "asciicircum",
        "underscore",
        "quoteleft",
        "a",
        "b",
        "c",
        "d",
        "e",
        "f",
        "g",
        "h",
        "i",
        "j",
        "k",
        "l",
        "m",
        "n",
        "o",
        "p",
        "q",
        "r",
        "s",
        "t",
        "u",
        "v",
        "w",
        "x",
        "y",
        "z",
        "braceleft",
        "bar",
        "braceright",
        "asciitilde",
        "exclamdown",
        "cent",
        "sterling",
        "fraction",
        "yen",
        "florin",
        "section",
        "currency",
        "quotesingle",
        "quotedblleft",
        "guillemotleft",
        "guilsinglleft",
        "guilsinglright",
        "fi",
        "fl",
        "endash",
        "dagger",
        "daggerdbl",
        "periodcentered",
        "paragraph",
        "bullet",
        "quotesinglbase",
        "quotedblbase",
        "quotedblright",
        "guillemotright",
        "ellipsis",
        "perthousand",
        "questiondown",
        "grave",
        "acute",
        "circumflex",
        "tilde",
        "macron",
        "breve",
        "dotaccent",
        "dieresis",
        "ring",
        "cedilla",
        "hungarumlaut",
        "ogonek",
        "caron",
        "emdash",
        "AE",
        "ordfeminine",
        "Lslash",
        "Oslash",
        "OE",
        "ordmasculine",
        "ae",
        "dotlessi",
        "lslash",
        "oslash",
        "oe",
        "germandbls",
        "onesuperior",
        "logicalnot",
        "mu",
        "trademark",
        "Eth",
        "onehalf",
        "plusminus",
        "Thorn",
        "onequarter",
        "divide",
        "brokenbar",
        "degree",
        "thorn",
        "threequarters",
        "twosuperior",
        "registered",
        "minus",
        "eth",
        "multiply",
        "threesuperior",
        "copyright",
        "Aacute",
        "Acircumflex",
        "Adieresis",
        "Agrave",
        "Aring",
        "Atilde",
        "Ccedilla",
        "Eacute",
        "Ecircumflex",
        "Edieresis",
        "Egrave",
        "Iacute",
        "Icircumflex",
        "Idieresis",
        "Igrave",
        "Ntilde",
        "Oacute",
        "Ocircumflex",
        "Odieresis",
        "Ograve",
        "Otilde",
        "Scaron",
        "Uacute",
        "Ucircumflex",
        "Udieresis",
        "Ugrave",
        "Yacute",
        "Ydieresis",
        "Zcaron",
        "aacute",
        "acircumflex",
        "adieresis",
        "agrave",
        "aring",
        "atilde",
        "ccedilla",
        "eacute",
        "ecircumflex",
        "edieresis",
        "egrave",
        "iacute",
        "icircumflex",
        "idieresis",
        "igrave",
        "ntilde",
        "oacute",
        "ocircumflex",
        "odieresis",
        "ograve",
        "otilde",
        "scaron",
        "uacute",
        "ucircumflex",
        "udieresis",
        "ugrave",
        "yacute",
        "ydieresis",
        "zcaron"
      ];
      var cffIExpertStrings = [
        ".notdef",
        "space",
        "exclamsmall",
        "Hungarumlautsmall",
        "dollaroldstyle",
        "dollarsuperior",
        "ampersandsmall",
        "Acutesmall",
        "parenleftsuperior",
        "parenrightsuperior",
        "twodotenleader",
        "onedotenleader",
        "comma",
        "hyphen",
        "period",
        "fraction",
        "zerooldstyle",
        "oneoldstyle",
        "twooldstyle",
        "threeoldstyle",
        "fouroldstyle",
        "fiveoldstyle",
        "sixoldstyle",
        "sevenoldstyle",
        "eightoldstyle",
        "nineoldstyle",
        "colon",
        "semicolon",
        "commasuperior",
        "threequartersemdash",
        "periodsuperior",
        "questionsmall",
        "asuperior",
        "bsuperior",
        "centsuperior",
        "dsuperior",
        "esuperior",
        "isuperior",
        "lsuperior",
        "msuperior",
        "nsuperior",
        "osuperior",
        "rsuperior",
        "ssuperior",
        "tsuperior",
        "ff",
        "fi",
        "fl",
        "ffi",
        "ffl",
        "parenleftinferior",
        "parenrightinferior",
        "Circumflexsmall",
        "hyphensuperior",
        "Gravesmall",
        "Asmall",
        "Bsmall",
        "Csmall",
        "Dsmall",
        "Esmall",
        "Fsmall",
        "Gsmall",
        "Hsmall",
        "Ismall",
        "Jsmall",
        "Ksmall",
        "Lsmall",
        "Msmall",
        "Nsmall",
        "Osmall",
        "Psmall",
        "Qsmall",
        "Rsmall",
        "Ssmall",
        "Tsmall",
        "Usmall",
        "Vsmall",
        "Wsmall",
        "Xsmall",
        "Ysmall",
        "Zsmall",
        "colonmonetary",
        "onefitted",
        "rupiah",
        "Tildesmall",
        "exclamdownsmall",
        "centoldstyle",
        "Lslashsmall",
        "Scaronsmall",
        "Zcaronsmall",
        "Dieresissmall",
        "Brevesmall",
        "Caronsmall",
        "Dotaccentsmall",
        "Macronsmall",
        "figuredash",
        "hypheninferior",
        "Ogoneksmall",
        "Ringsmall",
        "Cedillasmall",
        "onequarter",
        "onehalf",
        "threequarters",
        "questiondownsmall",
        "oneeighth",
        "threeeighths",
        "fiveeighths",
        "seveneighths",
        "onethird",
        "twothirds",
        "zerosuperior",
        "onesuperior",
        "twosuperior",
        "threesuperior",
        "foursuperior",
        "fivesuperior",
        "sixsuperior",
        "sevensuperior",
        "eightsuperior",
        "ninesuperior",
        "zeroinferior",
        "oneinferior",
        "twoinferior",
        "threeinferior",
        "fourinferior",
        "fiveinferior",
        "sixinferior",
        "seveninferior",
        "eightinferior",
        "nineinferior",
        "centinferior",
        "dollarinferior",
        "periodinferior",
        "commainferior",
        "Agravesmall",
        "Aacutesmall",
        "Acircumflexsmall",
        "Atildesmall",
        "Adieresissmall",
        "Aringsmall",
        "AEsmall",
        "Ccedillasmall",
        "Egravesmall",
        "Eacutesmall",
        "Ecircumflexsmall",
        "Edieresissmall",
        "Igravesmall",
        "Iacutesmall",
        "Icircumflexsmall",
        "Idieresissmall",
        "Ethsmall",
        "Ntildesmall",
        "Ogravesmall",
        "Oacutesmall",
        "Ocircumflexsmall",
        "Otildesmall",
        "Odieresissmall",
        "OEsmall",
        "Oslashsmall",
        "Ugravesmall",
        "Uacutesmall",
        "Ucircumflexsmall",
        "Udieresissmall",
        "Yacutesmall",
        "Thornsmall",
        "Ydieresissmall"
      ];
      var cffExpertSubsetStrings = [
        ".notdef",
        "space",
        "dollaroldstyle",
        "dollarsuperior",
        "parenleftsuperior",
        "parenrightsuperior",
        "twodotenleader",
        "onedotenleader",
        "comma",
        "hyphen",
        "period",
        "fraction",
        "zerooldstyle",
        "oneoldstyle",
        "twooldstyle",
        "threeoldstyle",
        "fouroldstyle",
        "fiveoldstyle",
        "sixoldstyle",
        "sevenoldstyle",
        "eightoldstyle",
        "nineoldstyle",
        "colon",
        "semicolon",
        "commasuperior",
        "threequartersemdash",
        "periodsuperior",
        "asuperior",
        "bsuperior",
        "centsuperior",
        "dsuperior",
        "esuperior",
        "isuperior",
        "lsuperior",
        "msuperior",
        "nsuperior",
        "osuperior",
        "rsuperior",
        "ssuperior",
        "tsuperior",
        "ff",
        "fi",
        "fl",
        "ffi",
        "ffl",
        "parenleftinferior",
        "parenrightinferior",
        "hyphensuperior",
        "colonmonetary",
        "onefitted",
        "rupiah",
        "centoldstyle",
        "figuredash",
        "hypheninferior",
        "onequarter",
        "onehalf",
        "threequarters",
        "oneeighth",
        "threeeighths",
        "fiveeighths",
        "seveneighths",
        "onethird",
        "twothirds",
        "zerosuperior",
        "onesuperior",
        "twosuperior",
        "threesuperior",
        "foursuperior",
        "fivesuperior",
        "sixsuperior",
        "sevensuperior",
        "eightsuperior",
        "ninesuperior",
        "zeroinferior",
        "oneinferior",
        "twoinferior",
        "threeinferior",
        "fourinferior",
        "fiveinferior",
        "sixinferior",
        "seveninferior",
        "eightinferior",
        "nineinferior",
        "centinferior",
        "dollarinferior",
        "periodinferior",
        "commainferior"
      ];
      var cffStandardEncoding = [
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "space",
        "exclam",
        "quotedbl",
        "numbersign",
        "dollar",
        "percent",
        "ampersand",
        "quoteright",
        "parenleft",
        "parenright",
        "asterisk",
        "plus",
        "comma",
        "hyphen",
        "period",
        "slash",
        "zero",
        "one",
        "two",
        "three",
        "four",
        "five",
        "six",
        "seven",
        "eight",
        "nine",
        "colon",
        "semicolon",
        "less",
        "equal",
        "greater",
        "question",
        "at",
        "A",
        "B",
        "C",
        "D",
        "E",
        "F",
        "G",
        "H",
        "I",
        "J",
        "K",
        "L",
        "M",
        "N",
        "O",
        "P",
        "Q",
        "R",
        "S",
        "T",
        "U",
        "V",
        "W",
        "X",
        "Y",
        "Z",
        "bracketleft",
        "backslash",
        "bracketright",
        "asciicircum",
        "underscore",
        "quoteleft",
        "a",
        "b",
        "c",
        "d",
        "e",
        "f",
        "g",
        "h",
        "i",
        "j",
        "k",
        "l",
        "m",
        "n",
        "o",
        "p",
        "q",
        "r",
        "s",
        "t",
        "u",
        "v",
        "w",
        "x",
        "y",
        "z",
        "braceleft",
        "bar",
        "braceright",
        "asciitilde",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "exclamdown",
        "cent",
        "sterling",
        "fraction",
        "yen",
        "florin",
        "section",
        "currency",
        "quotesingle",
        "quotedblleft",
        "guillemotleft",
        "guilsinglleft",
        "guilsinglright",
        "fi",
        "fl",
        "",
        "endash",
        "dagger",
        "daggerdbl",
        "periodcentered",
        "",
        "paragraph",
        "bullet",
        "quotesinglbase",
        "quotedblbase",
        "quotedblright",
        "guillemotright",
        "ellipsis",
        "perthousand",
        "",
        "questiondown",
        "",
        "grave",
        "acute",
        "circumflex",
        "tilde",
        "macron",
        "breve",
        "dotaccent",
        "dieresis",
        "",
        "ring",
        "cedilla",
        "",
        "hungarumlaut",
        "ogonek",
        "caron",
        "emdash",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "AE",
        "",
        "ordfeminine",
        "",
        "",
        "",
        "",
        "Lslash",
        "Oslash",
        "OE",
        "ordmasculine",
        "",
        "",
        "",
        "",
        "",
        "ae",
        "",
        "",
        "",
        "dotlessi",
        "",
        "",
        "lslash",
        "oslash",
        "oe",
        "germandbls"
      ];
      var cffExpertEncoding = [
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "space",
        "exclamsmall",
        "Hungarumlautsmall",
        "",
        "dollaroldstyle",
        "dollarsuperior",
        "ampersandsmall",
        "Acutesmall",
        "parenleftsuperior",
        "parenrightsuperior",
        "twodotenleader",
        "onedotenleader",
        "comma",
        "hyphen",
        "period",
        "fraction",
        "zerooldstyle",
        "oneoldstyle",
        "twooldstyle",
        "threeoldstyle",
        "fouroldstyle",
        "fiveoldstyle",
        "sixoldstyle",
        "sevenoldstyle",
        "eightoldstyle",
        "nineoldstyle",
        "colon",
        "semicolon",
        "commasuperior",
        "threequartersemdash",
        "periodsuperior",
        "questionsmall",
        "",
        "asuperior",
        "bsuperior",
        "centsuperior",
        "dsuperior",
        "esuperior",
        "",
        "",
        "isuperior",
        "",
        "",
        "lsuperior",
        "msuperior",
        "nsuperior",
        "osuperior",
        "",
        "",
        "rsuperior",
        "ssuperior",
        "tsuperior",
        "",
        "ff",
        "fi",
        "fl",
        "ffi",
        "ffl",
        "parenleftinferior",
        "",
        "parenrightinferior",
        "Circumflexsmall",
        "hyphensuperior",
        "Gravesmall",
        "Asmall",
        "Bsmall",
        "Csmall",
        "Dsmall",
        "Esmall",
        "Fsmall",
        "Gsmall",
        "Hsmall",
        "Ismall",
        "Jsmall",
        "Ksmall",
        "Lsmall",
        "Msmall",
        "Nsmall",
        "Osmall",
        "Psmall",
        "Qsmall",
        "Rsmall",
        "Ssmall",
        "Tsmall",
        "Usmall",
        "Vsmall",
        "Wsmall",
        "Xsmall",
        "Ysmall",
        "Zsmall",
        "colonmonetary",
        "onefitted",
        "rupiah",
        "Tildesmall",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "exclamdownsmall",
        "centoldstyle",
        "Lslashsmall",
        "",
        "",
        "Scaronsmall",
        "Zcaronsmall",
        "Dieresissmall",
        "Brevesmall",
        "Caronsmall",
        "",
        "Dotaccentsmall",
        "",
        "",
        "Macronsmall",
        "",
        "",
        "figuredash",
        "hypheninferior",
        "",
        "",
        "Ogoneksmall",
        "Ringsmall",
        "Cedillasmall",
        "",
        "",
        "",
        "onequarter",
        "onehalf",
        "threequarters",
        "questiondownsmall",
        "oneeighth",
        "threeeighths",
        "fiveeighths",
        "seveneighths",
        "onethird",
        "twothirds",
        "",
        "",
        "zerosuperior",
        "onesuperior",
        "twosuperior",
        "threesuperior",
        "foursuperior",
        "fivesuperior",
        "sixsuperior",
        "sevensuperior",
        "eightsuperior",
        "ninesuperior",
        "zeroinferior",
        "oneinferior",
        "twoinferior",
        "threeinferior",
        "fourinferior",
        "fiveinferior",
        "sixinferior",
        "seveninferior",
        "eightinferior",
        "nineinferior",
        "centinferior",
        "dollarinferior",
        "periodinferior",
        "commainferior",
        "Agravesmall",
        "Aacutesmall",
        "Acircumflexsmall",
        "Atildesmall",
        "Adieresissmall",
        "Aringsmall",
        "AEsmall",
        "Ccedillasmall",
        "Egravesmall",
        "Eacutesmall",
        "Ecircumflexsmall",
        "Edieresissmall",
        "Igravesmall",
        "Iacutesmall",
        "Icircumflexsmall",
        "Idieresissmall",
        "Ethsmall",
        "Ntildesmall",
        "Ogravesmall",
        "Oacutesmall",
        "Ocircumflexsmall",
        "Otildesmall",
        "Odieresissmall",
        "OEsmall",
        "Oslashsmall",
        "Ugravesmall",
        "Uacutesmall",
        "Ucircumflexsmall",
        "Udieresissmall",
        "Yacutesmall",
        "Thornsmall",
        "Ydieresissmall"
      ];
      var standardNames = [
        ".notdef",
        ".null",
        "nonmarkingreturn",
        "space",
        "exclam",
        "quotedbl",
        "numbersign",
        "dollar",
        "percent",
        "ampersand",
        "quotesingle",
        "parenleft",
        "parenright",
        "asterisk",
        "plus",
        "comma",
        "hyphen",
        "period",
        "slash",
        "zero",
        "one",
        "two",
        "three",
        "four",
        "five",
        "six",
        "seven",
        "eight",
        "nine",
        "colon",
        "semicolon",
        "less",
        "equal",
        "greater",
        "question",
        "at",
        "A",
        "B",
        "C",
        "D",
        "E",
        "F",
        "G",
        "H",
        "I",
        "J",
        "K",
        "L",
        "M",
        "N",
        "O",
        "P",
        "Q",
        "R",
        "S",
        "T",
        "U",
        "V",
        "W",
        "X",
        "Y",
        "Z",
        "bracketleft",
        "backslash",
        "bracketright",
        "asciicircum",
        "underscore",
        "grave",
        "a",
        "b",
        "c",
        "d",
        "e",
        "f",
        "g",
        "h",
        "i",
        "j",
        "k",
        "l",
        "m",
        "n",
        "o",
        "p",
        "q",
        "r",
        "s",
        "t",
        "u",
        "v",
        "w",
        "x",
        "y",
        "z",
        "braceleft",
        "bar",
        "braceright",
        "asciitilde",
        "Adieresis",
        "Aring",
        "Ccedilla",
        "Eacute",
        "Ntilde",
        "Odieresis",
        "Udieresis",
        "aacute",
        "agrave",
        "acircumflex",
        "adieresis",
        "atilde",
        "aring",
        "ccedilla",
        "eacute",
        "egrave",
        "ecircumflex",
        "edieresis",
        "iacute",
        "igrave",
        "icircumflex",
        "idieresis",
        "ntilde",
        "oacute",
        "ograve",
        "ocircumflex",
        "odieresis",
        "otilde",
        "uacute",
        "ugrave",
        "ucircumflex",
        "udieresis",
        "dagger",
        "degree",
        "cent",
        "sterling",
        "section",
        "bullet",
        "paragraph",
        "germandbls",
        "registered",
        "copyright",
        "trademark",
        "acute",
        "dieresis",
        "notequal",
        "AE",
        "Oslash",
        "infinity",
        "plusminus",
        "lessequal",
        "greaterequal",
        "yen",
        "mu",
        "partialdiff",
        "summation",
        "product",
        "pi",
        "integral",
        "ordfeminine",
        "ordmasculine",
        "Omega",
        "ae",
        "oslash",
        "questiondown",
        "exclamdown",
        "logicalnot",
        "radical",
        "florin",
        "approxequal",
        "Delta",
        "guillemotleft",
        "guillemotright",
        "ellipsis",
        "nonbreakingspace",
        "Agrave",
        "Atilde",
        "Otilde",
        "OE",
        "oe",
        "endash",
        "emdash",
        "quotedblleft",
        "quotedblright",
        "quoteleft",
        "quoteright",
        "divide",
        "lozenge",
        "ydieresis",
        "Ydieresis",
        "fraction",
        "currency",
        "guilsinglleft",
        "guilsinglright",
        "fi",
        "fl",
        "daggerdbl",
        "periodcentered",
        "quotesinglbase",
        "quotedblbase",
        "perthousand",
        "Acircumflex",
        "Ecircumflex",
        "Aacute",
        "Edieresis",
        "Egrave",
        "Iacute",
        "Icircumflex",
        "Idieresis",
        "Igrave",
        "Oacute",
        "Ocircumflex",
        "apple",
        "Ograve",
        "Uacute",
        "Ucircumflex",
        "Ugrave",
        "dotlessi",
        "circumflex",
        "tilde",
        "macron",
        "breve",
        "dotaccent",
        "ring",
        "cedilla",
        "hungarumlaut",
        "ogonek",
        "caron",
        "Lslash",
        "lslash",
        "Scaron",
        "scaron",
        "Zcaron",
        "zcaron",
        "brokenbar",
        "Eth",
        "eth",
        "Yacute",
        "yacute",
        "Thorn",
        "thorn",
        "minus",
        "multiply",
        "onesuperior",
        "twosuperior",
        "threesuperior",
        "onehalf",
        "onequarter",
        "threequarters",
        "franc",
        "Gbreve",
        "gbreve",
        "Idotaccent",
        "Scedilla",
        "scedilla",
        "Cacute",
        "cacute",
        "Ccaron",
        "ccaron",
        "dcroat"
      ];
      function DefaultEncoding(font4) {
        this.font = font4;
      }
      DefaultEncoding.prototype.charToGlyphIndex = function(c2) {
        const code = c2.codePointAt(0);
        const glyphs2 = this.font.glyphs;
        if (glyphs2) {
          for (let i = 0; i < glyphs2.length; i += 1) {
            const glyph = glyphs2.get(i);
            for (let j = 0; j < glyph.unicodes.length; j += 1) {
              if (glyph.unicodes[j] === code) {
                return i;
              }
            }
          }
        }
        return null;
      };
      function CmapEncoding(cmap) {
        this.cmap = cmap;
      }
      CmapEncoding.prototype.charToGlyphIndex = function(c2) {
        return this.cmap.glyphIndexMap[c2.codePointAt(0)] || 0;
      };
      function CffEncoding(encoding, charset) {
        this.encoding = encoding;
        this.charset = charset;
      }
      CffEncoding.prototype.charToGlyphIndex = function(s) {
        const code = s.codePointAt(0);
        const charName = this.encoding[code];
        return this.charset.indexOf(charName);
      };
      function GlyphNames(post) {
        switch (post.version) {
          case 1:
            this.names = standardNames.slice();
            break;
          case 2:
            this.names = new Array(post.numberOfGlyphs);
            for (let i = 0; i < post.numberOfGlyphs; i++) {
              if (post.glyphNameIndex[i] < standardNames.length) {
                this.names[i] = standardNames[post.glyphNameIndex[i]];
              } else {
                this.names[i] = post.names[post.glyphNameIndex[i] - standardNames.length];
              }
            }
            break;
          case 2.5:
            this.names = new Array(post.numberOfGlyphs);
            for (let i = 0; i < post.numberOfGlyphs; i++) {
              this.names[i] = standardNames[i + post.glyphNameIndex[i]];
            }
            break;
          case 3:
            this.names = [];
            break;
          default:
            this.names = [];
            break;
        }
      }
      GlyphNames.prototype.nameToGlyphIndex = function(name) {
        return this.names.indexOf(name);
      };
      GlyphNames.prototype.glyphIndexToName = function(gid) {
        return this.names[gid];
      };
      function addGlyphNamesAll(font4) {
        let glyph;
        const glyphIndexMap = font4.tables.cmap.glyphIndexMap;
        const charCodes = Object.keys(glyphIndexMap);
        for (let i = 0; i < charCodes.length; i += 1) {
          const c2 = charCodes[i];
          const glyphIndex = glyphIndexMap[c2];
          glyph = font4.glyphs.get(glyphIndex);
          glyph.addUnicode(parseInt(c2));
        }
        for (let i = 0; i < font4.glyphs.length; i += 1) {
          glyph = font4.glyphs.get(i);
          if (font4.cffEncoding) {
            glyph.name = font4.cffEncoding.charset[i];
          } else if (font4.glyphNames.names) {
            glyph.name = font4.glyphNames.glyphIndexToName(i);
          }
        }
      }
      function addGlyphNamesToUnicodeMap(font4) {
        font4._IndexToUnicodeMap = {};
        const glyphIndexMap = font4.tables.cmap.glyphIndexMap;
        const charCodes = Object.keys(glyphIndexMap);
        for (let i = 0; i < charCodes.length; i += 1) {
          const c2 = charCodes[i];
          let glyphIndex = glyphIndexMap[c2];
          if (font4._IndexToUnicodeMap[glyphIndex] === void 0) {
            font4._IndexToUnicodeMap[glyphIndex] = {
              unicodes: [parseInt(c2)]
            };
          } else {
            font4._IndexToUnicodeMap[glyphIndex].unicodes.push(parseInt(c2));
          }
        }
      }
      function addGlyphNames(font4, opt) {
        if (opt.lowMemory) {
          addGlyphNamesToUnicodeMap(font4);
        } else {
          addGlyphNamesAll(font4);
        }
      }
      function line(ctx, x1, y1, x2, y2) {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      var draw_default = { line };
      function parseCpalTable(data, start) {
        const p = new Parser(data, start);
        const version = p.parseShort();
        if (version !== 0) {
          console.warn("Only CPALv0 is currently fully supported.");
        }
        const numPaletteEntries = p.parseShort();
        const numPalettes = p.parseShort();
        const numColorRecords = p.parseShort();
        const colorRecordsArrayOffset = p.parseOffset32();
        const colorRecordIndices = p.parseUShortList(numPalettes);
        p.relativeOffset = colorRecordsArrayOffset;
        const colorRecords = p.parseULongList(numColorRecords);
        p.relativeOffset = colorRecordsArrayOffset;
        return {
          version,
          numPaletteEntries,
          colorRecords,
          colorRecordIndices
        };
      }
      function makeCpalTable({ version = 0, numPaletteEntries = 0, colorRecords = [], colorRecordIndices = [0] }) {
        check_default.argument(version === 0, "Only CPALv0 are supported.");
        check_default.argument(colorRecords.length, "No colorRecords given.");
        check_default.argument(colorRecordIndices.length, "No colorRecordIndices given.");
        if (colorRecordIndices.length > 1) {
          check_default.argument(numPaletteEntries, "Can't infer numPaletteEntries on multiple colorRecordIndices");
        }
        return new table_default.Table("CPAL", [
          { name: "version", type: "USHORT", value: version },
          { name: "numPaletteEntries", type: "USHORT", value: numPaletteEntries || colorRecords.length },
          { name: "numPalettes", type: "USHORT", value: colorRecordIndices.length },
          { name: "numColorRecords", type: "USHORT", value: colorRecords.length },
          { name: "colorRecordsArrayOffset", type: "ULONG", value: 12 + 2 * colorRecordIndices.length },
          ...colorRecordIndices.map((palette, i) => ({ name: "colorRecordIndices_" + i, type: "USHORT", value: palette })),
          ...colorRecords.map((color, i) => ({ name: "colorRecords_" + i, type: "ULONG", value: color }))
        ]);
      }
      function parseCPALColor(bgra) {
        var b = (bgra & 4278190080) >> 24;
        var g = (bgra & 16711680) >> 16;
        var r = (bgra & 65280) >> 8;
        var a = bgra & 255;
        b = b + 256 & 255;
        g = g + 256 & 255;
        r = r + 256 & 255;
        a = (a + 256 & 255) / 255;
        return { b, g, r, a };
      }
      function getPaletteColor(font4, index, palette = 0, colorFormat = "hexa") {
        if (index == 65535) {
          return "currentColor";
        }
        const cpalTable = font4 && font4.tables && font4.tables.cpal;
        if (!cpalTable) return "currentColor";
        if (palette > cpalTable.colorRecordIndices.length - 1) {
          throw new Error(`Palette index out of range (colorRecordIndices.length: ${cpalTable.colorRecordIndices.length}, index: ${index})`);
        }
        if (index > cpalTable.numPaletteEntries) {
          throw new Error(`Color index out of range (numPaletteEntries: ${cpalTable.numPaletteEntries}, index: ${index})`);
        }
        const lookupIndex = cpalTable.colorRecordIndices[palette] + index;
        if (lookupIndex > cpalTable.colorRecords) {
          throw new Error(`Color index out of range (colorRecords.length: ${cpalTable.colorRecords.length}, lookupIndex: ${lookupIndex})`);
        }
        const color = parseCPALColor(cpalTable.colorRecords[lookupIndex]);
        if (colorFormat === "bgra") {
          return color;
        }
        return formatColor(color, colorFormat);
      }
      function toHex(d) {
        return ("0" + parseInt(d).toString(16)).slice(-2);
      }
      function rgbToHSL(bgra) {
        const r = bgra.r / 255;
        const g = bgra.g / 255;
        const b = bgra.b / 255;
        const max = Math.max(r, g, b), min = Math.min(r, g, b);
        let h, s, l = (max + min) / 2;
        if (max === min) {
          h = s = 0;
        } else {
          const d = max - min;
          s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
          switch (max) {
            case r:
              h = (g - b) / d + (g < b ? 6 : 0);
              break;
            case g:
              h = (b - r) / d + 2;
              break;
            case b:
              h = (r - g) / d + 4;
              break;
          }
          h /= 6;
        }
        return {
          h: h * 360,
          s: s * 100,
          l: l * 100
        };
      }
      function hslToRGB(hsla) {
        let { h, s, l, a } = hsla;
        h = h % 360;
        s /= 100;
        l /= 100;
        const c2 = (1 - Math.abs(2 * l - 1)) * s;
        const x = c2 * (1 - Math.abs(h / 60 % 2 - 1));
        const m = l - c2 / 2;
        let r = 0, g = 0, b = 0;
        if (0 <= h && h < 60) {
          r = c2;
          g = x;
          b = 0;
        } else if (60 <= h && h < 120) {
          r = x;
          g = c2;
          b = 0;
        } else if (120 <= h && h < 180) {
          r = 0;
          g = c2;
          b = x;
        } else if (180 <= h && h < 240) {
          r = 0;
          g = x;
          b = c2;
        } else if (240 <= h && h < 300) {
          r = x;
          g = 0;
          b = c2;
        } else if (300 <= h && h <= 360) {
          r = c2;
          g = 0;
          b = x;
        }
        return {
          r: Math.round((r + m) * 255),
          g: Math.round((g + m) * 255),
          b: Math.round((b + m) * 255),
          a
        };
      }
      function bgraToRaw(color) {
        return parseInt(`0x${toHex(color.b)}${toHex(color.g)}${toHex(color.r)}${toHex(color.a * 255)}`, 16);
      }
      function parseColor(color, targetFormat = "hexa") {
        const returnRaw = targetFormat == "raw" || targetFormat == "cpal";
        const isRaw = Number.isInteger(color);
        let validFormat = true;
        if (isRaw && returnRaw || color === "currentColor") {
          return color;
        } else if (typeof color === "object") {
          if (targetFormat == "bgra") {
            return color;
          }
          if (returnRaw) {
            return bgraToRaw(color);
          }
        } else if (!isRaw && /^#([a-f0-9]{3}|[a-f0-9]{4}|[a-f0-9]{6}|[a-f0-9]{8})$/i.test(color.trim())) {
          color = color.trim().substring(1);
          switch (color.length) {
            case 3:
              color = {
                r: parseInt(color[0].repeat(2), 16),
                g: parseInt(color[1].repeat(2), 16),
                b: parseInt(color[2].repeat(2), 16),
                a: 1
              };
              break;
            case 4:
              color = {
                r: parseInt(color[0].repeat(2), 16),
                g: parseInt(color[1].repeat(2), 16),
                b: parseInt(color[2].repeat(2), 16),
                a: parseInt(color[3].repeat(2), 16) / 255
              };
              break;
            case 6:
              color = {
                r: parseInt(color[0] + color[1], 16),
                g: parseInt(color[2] + color[3], 16),
                b: parseInt(color[4] + color[5], 16),
                a: 1
              };
              break;
            case 8:
              color = {
                r: parseInt(color[0] + color[1], 16),
                g: parseInt(color[2] + color[3], 16),
                b: parseInt(color[4] + color[5], 16),
                a: parseInt(color[6] + color[7], 16) / 255
              };
              break;
          }
          if (targetFormat == "bgra") {
            return color;
          }
        } else if (typeof document !== "undefined" && /^[a-z]+$/i.test(color)) {
          const ctx = document.createElement("canvas").getContext("2d");
          ctx.fillStyle = color;
          const detectedColor = formatColor(ctx.fillStyle, "hexa");
          if (detectedColor === "#000000ff" && color.toLowerCase() !== "black") {
            validFormat = false;
          } else {
            color = detectedColor;
          }
        } else {
          color = color.trim();
          const rgbaRegex = /rgba?\(\s*(?:(\d*\.\d+)(%?)|(\d+)(%?))\s*(?:,|\s*)\s*(?:(\d*\.\d+)(%?)|(\d+)(%?))\s*(?:,|\s*)\s*(?:(\d*\.\d+)(%?)|(\d+)(%?))\s*(?:(?:,|\s|\/)\s*(?:(0*(?:\.\d+)?()|0*1(?:\.0+)?())|(?:\.\d+)|(\d+)(%)|(\d*\.\d+)(%)))?\s*\)/;
          if (rgbaRegex.test(color)) {
            const matches = color.match(rgbaRegex).filter((i) => typeof i !== "undefined");
            color = {
              r: Math.round(parseFloat(matches[1]) / (matches[2] ? 100 / 255 : 1)),
              g: Math.round(parseFloat(matches[3]) / (matches[4] ? 100 / 255 : 1)),
              b: Math.round(parseFloat(matches[5]) / (matches[6] ? 100 / 255 : 1)),
              a: !matches[7] ? 1 : parseFloat(matches[7]) / (matches[8] ? 100 : 1)
            };
          } else {
            const hslaRegex = /hsla?\(\s*(?:(\d*\.\d+|\d+)(deg|turn|))\s*(?:,|\s*)\s*(?:(\d*\.\d+)%?|(\d+)%?)\s*(?:,|\s*)\s*(?:(\d*\.\d+)%?|(\d+)%?)\s*(?:(?:,|\s|\/)\s*(?:(0*(?:\.\d+)?()|0*1(?:\.0+)?())|(?:\.\d+)|(\d+)(%)|(\d*\.\d+)(%)))?\s*\)/;
            if (hslaRegex.test(color)) {
              const matches = color.match(hslaRegex).filter((i) => typeof i !== "undefined");
              color = hslToRGB({
                h: parseFloat(matches[1]) * (matches[2] === "turn" ? 360 : 1),
                s: parseFloat(matches[3]),
                l: parseFloat(matches[4]),
                a: !matches[5] ? 1 : parseFloat(matches[5]) / (matches[6] ? 100 : 1)
              });
            } else {
              validFormat = false;
            }
          }
        }
        if (!validFormat) {
          throw new Error(`Invalid color format: ${color}`);
        }
        return formatColor(color, targetFormat);
      }
      function formatColor(bgra, format = "hexa") {
        if (bgra === "currentColor") return bgra;
        if (Number.isInteger(bgra)) {
          if (format == "raw" || format == "cpal") {
            return bgra;
          }
          bgra = parseCPALColor(bgra);
        } else if (typeof bgra !== "object") {
          bgra = parseColor(bgra, "bgra");
        }
        let hsl = ["hsl", "hsla"].includes(format) ? rgbToHSL(bgra) : null;
        switch (format) {
          case "rgba":
            return `rgba(${bgra.r}, ${bgra.g}, ${bgra.b}, ${parseFloat(bgra.a.toFixed(3))})`;
          case "rgb":
            return `rgb(${bgra.r}, ${bgra.g}, ${bgra.b})`;
          case "hex":
          case "hex6":
          case "hex-6":
            return `#${toHex(bgra.r)}${toHex(bgra.g)}${toHex(bgra.b)}`;
          case "hexa":
          case "hex8":
          case "hex-8":
            return `#${toHex(bgra.r)}${toHex(bgra.g)}${toHex(bgra.b)}${toHex(bgra.a * 255)}`;
          case "hsl":
            return `hsl(${hsl.h.toFixed(2)}, ${hsl.s.toFixed(2)}%, ${hsl.l.toFixed(2)}%)`;
          case "hsla":
            return `hsla(${hsl.h.toFixed(2)}, ${hsl.s.toFixed(2)}%, ${hsl.l.toFixed(2)}%, ${parseFloat(bgra.a.toFixed(3))})`;
          case "bgra":
            return bgra;
          case "raw":
          case "cpal":
            return bgraToRaw(bgra);
          default:
            throw new Error("Unknown color format: " + format);
        }
      }
      var cpal_default = { parse: parseCpalTable, make: makeCpalTable, getPaletteColor, parseColor, formatColor };
      function getPathDefinition(glyph, path) {
        let _path = path || new path_default();
        return {
          configurable: true,
          get: function() {
            if (typeof _path === "function") {
              _path = _path();
            }
            return _path;
          },
          set: function(p) {
            _path = p;
          }
        };
      }
      function Glyph(options) {
        this.bindConstructorValues(options);
      }
      Glyph.prototype.bindConstructorValues = function(options) {
        this.index = options.index || 0;
        if (options.name === ".notdef") {
          options.unicode = void 0;
        } else if (options.name === ".null") {
          options.unicode = 0;
        }
        if (options.unicode === 0 && options.name !== ".null") {
          throw new Error('The unicode value "0" is reserved for the glyph name ".null" and cannot be used by any other glyph.');
        }
        this.name = options.name || null;
        this.unicode = options.unicode;
        this.unicodes = options.unicodes || (options.unicode !== void 0 ? [options.unicode] : []);
        if ("xMin" in options) {
          this.xMin = options.xMin;
        }
        if ("yMin" in options) {
          this.yMin = options.yMin;
        }
        if ("xMax" in options) {
          this.xMax = options.xMax;
        }
        if ("yMax" in options) {
          this.yMax = options.yMax;
        }
        if ("advanceWidth" in options) {
          this.advanceWidth = options.advanceWidth;
        }
        if ("leftSideBearing" in options) {
          this.leftSideBearing = options.leftSideBearing;
        }
        if ("points" in options) {
          this.points = options.points;
        }
        Object.defineProperty(this, "path", getPathDefinition(this, options.path));
      };
      Glyph.prototype.addUnicode = function(unicode) {
        if (this.unicodes.length === 0) {
          this.unicode = unicode;
        }
        this.unicodes.push(unicode);
      };
      Glyph.prototype.getBoundingBox = function() {
        return this.path.getBoundingBox();
      };
      Glyph.prototype.getPath = function(x, y, fontSize, options, font4) {
        x = x !== void 0 ? x : 0;
        y = y !== void 0 ? y : 0;
        fontSize = fontSize !== void 0 ? fontSize : 72;
        options = Object.assign({}, font4 && font4.defaultRenderOptions, options);
        let commands2;
        let hPoints;
        let xScale = options.xScale;
        let yScale = options.yScale;
        const scale = 1 / (this.path.unitsPerEm || 1e3) * fontSize;
        let useGlyph = this;
        if (font4 && font4.variation) {
          useGlyph = font4.variation.getTransform(this, options.variation);
          commands2 = useGlyph.path.commands;
        }
        if (options.hinting && font4 && font4.hinting) {
          hPoints = useGlyph.path && font4.hinting.exec(useGlyph, fontSize, options);
        }
        if (hPoints) {
          commands2 = font4.hinting.getCommands(hPoints);
          x = Math.round(x);
          y = Math.round(y);
          xScale = yScale = 1;
        } else {
          commands2 = useGlyph.path.commands;
          if (xScale === void 0) xScale = scale;
          if (yScale === void 0) yScale = scale;
        }
        const p = new path_default();
        if (options.drawSVG) {
          const svgImage = this.getSvgImage(font4);
          if (svgImage) {
            const layer = new path_default();
            layer._image = {
              image: svgImage.image,
              x: x + svgImage.leftSideBearing * scale,
              y: y - svgImage.baseline * scale,
              width: svgImage.image.width * scale,
              height: svgImage.image.height * scale
            };
            p._layers = [layer];
            return p;
          }
        }
        if (options.drawLayers) {
          const layers = this.getLayers(font4);
          if (layers && layers.length) {
            p._layers = [];
            for (let i = 0; i < layers.length; i += 1) {
              const layer = layers[i];
              let color = getPaletteColor(font4, layer.paletteIndex, options.usePalette);
              if (color === "currentColor") {
                color = options.fill || "black";
              } else {
                color = formatColor(color, options.colorFormat || "rgba");
              }
              options = Object.assign({}, options, { fill: color });
              p._layers.push(this.getPath.call(layer.glyph, x, y, fontSize, options, font4));
            }
            return p;
          }
        }
        p.fill = options.fill || this.path.fill;
        p.stroke = this.path.stroke;
        p.strokeWidth = this.path.strokeWidth * scale;
        for (let i = 0; i < commands2.length; i += 1) {
          const cmd = commands2[i];
          if (cmd.type === "M") {
            p.moveTo(x + cmd.x * xScale, y + -cmd.y * yScale);
          } else if (cmd.type === "L") {
            p.lineTo(x + cmd.x * xScale, y + -cmd.y * yScale);
          } else if (cmd.type === "Q") {
            p.quadraticCurveTo(
              x + cmd.x1 * xScale,
              y + -cmd.y1 * yScale,
              x + cmd.x * xScale,
              y + -cmd.y * yScale
            );
          } else if (cmd.type === "C") {
            p.curveTo(
              x + cmd.x1 * xScale,
              y + -cmd.y1 * yScale,
              x + cmd.x2 * xScale,
              y + -cmd.y2 * yScale,
              x + cmd.x * xScale,
              y + -cmd.y * yScale
            );
          } else if (cmd.type === "Z" && p.stroke && p.strokeWidth) {
            p.closePath();
          }
        }
        return p;
      };
      Glyph.prototype.getLayers = function(font4) {
        if (!font4) {
          throw new Error("The font object is required to read the colr/cpal tables in order to get the layers.");
        }
        return font4.layers.get(this.index);
      };
      Glyph.prototype.getSvgImage = function(font4) {
        if (!font4) {
          throw new Error("The font object is required to read the svg table in order to get the image.");
        }
        return font4.svgImages.get(this.index);
      };
      Glyph.prototype.getContours = function(transformedPoints = null) {
        if (this.points === void 0 && !transformedPoints) {
          return [];
        }
        const contours = [];
        let currentContour = [];
        let points = transformedPoints ? transformedPoints : this.points;
        for (let i = 0; i < points.length; i += 1) {
          const pt = points[i];
          currentContour.push(pt);
          if (pt.lastPointOfContour) {
            contours.push(currentContour);
            currentContour = [];
          }
        }
        check_default.argument(currentContour.length === 0, "There are still points left in the current contour.");
        return contours;
      };
      Glyph.prototype.getMetrics = function() {
        const commands2 = this.path.commands;
        const xCoords = [];
        const yCoords = [];
        for (let i = 0; i < commands2.length; i += 1) {
          const cmd = commands2[i];
          if (cmd.type !== "Z") {
            xCoords.push(cmd.x);
            yCoords.push(cmd.y);
          }
          if (cmd.type === "Q" || cmd.type === "C") {
            xCoords.push(cmd.x1);
            yCoords.push(cmd.y1);
          }
          if (cmd.type === "C") {
            xCoords.push(cmd.x2);
            yCoords.push(cmd.y2);
          }
        }
        const metrics = {
          xMin: Math.min.apply(null, xCoords),
          yMin: Math.min.apply(null, yCoords),
          xMax: Math.max.apply(null, xCoords),
          yMax: Math.max.apply(null, yCoords),
          leftSideBearing: this.leftSideBearing
        };
        if (!isFinite(metrics.xMin)) {
          metrics.xMin = 0;
        }
        if (!isFinite(metrics.xMax)) {
          metrics.xMax = this.advanceWidth;
        }
        if (!isFinite(metrics.yMin)) {
          metrics.yMin = 0;
        }
        if (!isFinite(metrics.yMax)) {
          metrics.yMax = 0;
        }
        metrics.rightSideBearing = this.advanceWidth - metrics.leftSideBearing - (metrics.xMax - metrics.xMin);
        return metrics;
      };
      Glyph.prototype.draw = function(ctx, x, y, fontSize, options, font4) {
        options = Object.assign({}, font4 && font4.defaultRenderOptions, options);
        const path = this.getPath(x, y, fontSize, options, font4);
        path.draw(ctx);
      };
      Glyph.prototype.drawPoints = function(ctx, x, y, fontSize, options, font4) {
        options = Object.assign({}, font4 && font4.defaultRenderOptions, options);
        if (options.drawLayers) {
          const layers = this.getLayers(font4);
          if (layers && layers.length) {
            for (let l = 0; l < layers.length; l += 1) {
              if (layers[l].glyph.index !== this.index) {
                this.drawPoints.call(layers[l].glyph, ctx, x, y, fontSize);
              }
            }
            return;
          }
        }
        function drawCircles(l, x2, y2, scale2) {
          ctx.beginPath();
          for (let j = 0; j < l.length; j += 1) {
            ctx.moveTo(x2 + l[j].x * scale2, y2 + l[j].y * scale2);
            ctx.arc(x2 + l[j].x * scale2, y2 + l[j].y * scale2, 2, 0, Math.PI * 2, false);
          }
          ctx.fill();
        }
        x = x !== void 0 ? x : 0;
        y = y !== void 0 ? y : 0;
        fontSize = fontSize !== void 0 ? fontSize : 24;
        const scale = 1 / this.path.unitsPerEm * fontSize;
        const blueCircles = [];
        const redCircles = [];
        const path = this.path;
        let commands2 = path.commands;
        if (font4 && font4.variation) {
          commands2 = font4.variation.getTransform(this, options.variation).path.commands;
        }
        for (let i = 0; i < commands2.length; i += 1) {
          const cmd = commands2[i];
          if (cmd.x !== void 0) {
            blueCircles.push({ x: cmd.x, y: -cmd.y });
          }
          if (cmd.x1 !== void 0) {
            redCircles.push({ x: cmd.x1, y: -cmd.y1 });
          }
          if (cmd.x2 !== void 0) {
            redCircles.push({ x: cmd.x2, y: -cmd.y2 });
          }
        }
        ctx.fillStyle = "blue";
        drawCircles(blueCircles, x, y, scale);
        ctx.fillStyle = "red";
        drawCircles(redCircles, x, y, scale);
      };
      Glyph.prototype.drawMetrics = function(ctx, x, y, fontSize) {
        let scale;
        x = x !== void 0 ? x : 0;
        y = y !== void 0 ? y : 0;
        fontSize = fontSize !== void 0 ? fontSize : 24;
        scale = 1 / this.path.unitsPerEm * fontSize;
        ctx.lineWidth = 1;
        ctx.strokeStyle = "black";
        draw_default.line(ctx, x, -1e4, x, 1e4);
        draw_default.line(ctx, -1e4, y, 1e4, y);
        const xMin = this.xMin || 0;
        let yMin = this.yMin || 0;
        const xMax = this.xMax || 0;
        let yMax = this.yMax || 0;
        const advanceWidth = this.advanceWidth || 0;
        ctx.strokeStyle = "blue";
        draw_default.line(ctx, x + xMin * scale, -1e4, x + xMin * scale, 1e4);
        draw_default.line(ctx, x + xMax * scale, -1e4, x + xMax * scale, 1e4);
        draw_default.line(ctx, -1e4, y + -yMin * scale, 1e4, y + -yMin * scale);
        draw_default.line(ctx, -1e4, y + -yMax * scale, 1e4, y + -yMax * scale);
        ctx.strokeStyle = "green";
        draw_default.line(ctx, x + advanceWidth * scale, -1e4, x + advanceWidth * scale, 1e4);
      };
      Glyph.prototype.toPathData = function(options, font4) {
        options = Object.assign({}, { variation: font4 && font4.defaultRenderOptions.variation }, options);
        let useGlyph = this;
        if (font4 && font4.variation) {
          useGlyph = font4.variation.getTransform(this, options.variation);
        }
        let usePath = useGlyph.points && options.pointsTransform ? options.pointsTransform(useGlyph.points) : useGlyph.path;
        if (options.pathTransform) {
          usePath = options.pathTransform(usePath);
        }
        return usePath.toPathData(options);
      };
      Glyph.prototype.fromSVG = function(pathData, options = {}) {
        return this.path.fromSVG(pathData, options);
      };
      Glyph.prototype.toSVG = function(options, font4) {
        const pathData = this.toPathData.apply(this, [options, font4]);
        return this.path.toSVG(options, pathData);
      };
      Glyph.prototype.toDOMElement = function(options, font4) {
        options = Object.assign({}, { variation: font4 && font4.defaultRenderOptions.variation }, options);
        let usePath = this.path;
        if (font4 && font4.variation) {
          usePath = font4.variation.getTransform(this, options.variation).path;
        }
        return usePath.toDOMElement(options);
      };
      var glyph_default = Glyph;
      function defineDependentProperty(glyph, externalName, internalName) {
        Object.defineProperty(glyph, externalName, {
          get: function() {
            typeof glyph[internalName] === "undefined" && glyph.path;
            return glyph[internalName];
          },
          set: function(newValue) {
            glyph[internalName] = newValue;
          },
          enumerable: true,
          configurable: true
        });
      }
      function GlyphSet(font4, glyphs2) {
        this.font = font4;
        this.glyphs = {};
        if (Array.isArray(glyphs2)) {
          for (let i = 0; i < glyphs2.length; i++) {
            const glyph = glyphs2[i];
            glyph.path.unitsPerEm = font4.unitsPerEm;
            this.glyphs[i] = glyph;
          }
        }
        this.length = glyphs2 && glyphs2.length || 0;
      }
      if (typeof Symbol !== "undefined" && Symbol.iterator) {
        GlyphSet.prototype[Symbol.iterator] = function() {
          let n3 = -1;
          return {
            next: function() {
              n3++;
              const done = n3 >= this.length - 1;
              return { value: this.get(n3), done };
            }.bind(this)
          };
        };
      }
      GlyphSet.prototype.get = function(index) {
        if (this.font._push && this.glyphs[index] === void 0) {
          this.font._push(index);
          if (typeof this.glyphs[index] === "function") {
            this.glyphs[index] = this.glyphs[index]();
          }
          let glyph = this.glyphs[index];
          let unicodeObj = this.font._IndexToUnicodeMap[index];
          if (unicodeObj) {
            for (let j = 0; j < unicodeObj.unicodes.length; j++)
              glyph.addUnicode(unicodeObj.unicodes[j]);
          }
          if (this.font.cffEncoding) {
            glyph.name = this.font.cffEncoding.charset[index];
          } else if (this.font.glyphNames.names) {
            glyph.name = this.font.glyphNames.glyphIndexToName(index);
          }
          this.glyphs[index].advanceWidth = this.font._hmtxTableData[index].advanceWidth;
          this.glyphs[index].leftSideBearing = this.font._hmtxTableData[index].leftSideBearing;
        } else {
          if (typeof this.glyphs[index] === "function") {
            this.glyphs[index] = this.glyphs[index]();
          }
        }
        return this.glyphs[index];
      };
      GlyphSet.prototype.push = function(index, loader) {
        this.glyphs[index] = loader;
        this.length++;
      };
      function glyphLoader(font4, index) {
        return new glyph_default({ index, font: font4 });
      }
      function ttfGlyphLoader(font4, index, parseGlyph2, data, position, buildPath2) {
        return function() {
          const glyph = new glyph_default({ index, font: font4 });
          glyph.path = function() {
            parseGlyph2(glyph, data, position);
            const path = buildPath2(font4.glyphs, glyph);
            path.unitsPerEm = font4.unitsPerEm;
            return path;
          };
          defineDependentProperty(glyph, "numberOfContours", "_numberOfContours");
          defineDependentProperty(glyph, "xMin", "_xMin");
          defineDependentProperty(glyph, "xMax", "_xMax");
          defineDependentProperty(glyph, "yMin", "_yMin");
          defineDependentProperty(glyph, "yMax", "_yMax");
          defineDependentProperty(glyph, "points", "_points");
          return glyph;
        };
      }
      function cffGlyphLoader(font4, index, parseCFFCharstring2, charstring, version) {
        return function() {
          const glyph = new glyph_default({ index, font: font4 });
          glyph.path = function() {
            const path = parseCFFCharstring2(font4, glyph, charstring, version);
            path.unitsPerEm = font4.unitsPerEm;
            return path;
          };
          return glyph;
        };
      }
      var glyphset_default = { GlyphSet, glyphLoader, ttfGlyphLoader, cffGlyphLoader };
      function equals(a, b) {
        if (a === b) {
          return true;
        } else if (Array.isArray(a) && Array.isArray(b)) {
          if (a.length !== b.length) {
            return false;
          }
          for (let i = 0; i < a.length; i += 1) {
            if (!equals(a[i], b[i])) {
              return false;
            }
          }
          return true;
        } else {
          return false;
        }
      }
      var MAX_CALL_DEPTH = 10;
      function calcCFFSubroutineBias(subrs) {
        let bias;
        if (subrs.length < 1240) {
          bias = 107;
        } else if (subrs.length < 33900) {
          bias = 1131;
        } else {
          bias = 32768;
        }
        return bias;
      }
      function parseCFFIndex(data, start, conversionFn, version) {
        const offsets = [];
        const objects = [];
        const count2 = version > 1 ? parse_default.getULong(data, start) : parse_default.getCard16(data, start);
        const countLength = version > 1 ? 4 : 2;
        let objectOffset;
        let endOffset;
        if (count2 !== 0) {
          const offsetSize = parse_default.getByte(data, start + countLength);
          objectOffset = start + (count2 + 1) * offsetSize + countLength;
          let pos = start + countLength + 1;
          for (let i = 0; i < count2 + 1; i += 1) {
            offsets.push(parse_default.getOffset(data, pos, offsetSize));
            pos += offsetSize;
          }
          endOffset = objectOffset + offsets[count2];
        } else {
          endOffset = start + countLength;
        }
        for (let i = 0; i < offsets.length - 1; i += 1) {
          let value = parse_default.getBytes(data, objectOffset + offsets[i], objectOffset + offsets[i + 1]);
          if (conversionFn) {
            value = conversionFn(value, data, start, version);
          }
          objects.push(value);
        }
        return { objects, startOffset: start, endOffset };
      }
      function parseCFFIndexLowMemory(data, start, version) {
        const offsets = [];
        const count2 = version > 1 ? parse_default.getULong(data, start) : parse_default.getCard16(data, start);
        const countLength = version > 1 ? 4 : 2;
        let objectOffset;
        let endOffset;
        if (count2 !== 0) {
          const offsetSize = parse_default.getByte(data, start + countLength);
          objectOffset = start + (count2 + 1) * offsetSize + countLength;
          let pos = start + countLength + 1;
          for (let i = 0; i < count2 + 1; i += 1) {
            offsets.push(parse_default.getOffset(data, pos, offsetSize));
            pos += offsetSize;
          }
          endOffset = objectOffset + offsets[count2];
        } else {
          endOffset = start + countLength;
        }
        return { offsets, startOffset: start, endOffset };
      }
      function getCffIndexObject(i, offsets, data, start, conversionFn, version) {
        const count2 = version > 1 ? parse_default.getULong(data, start) : parse_default.getCard16(data, start);
        const countLength = version > 1 ? 4 : 2;
        let objectOffset = 0;
        if (count2 !== 0) {
          const offsetSize = parse_default.getByte(data, start + countLength);
          objectOffset = start + (count2 + 1) * offsetSize + countLength;
        }
        let value = parse_default.getBytes(data, objectOffset + offsets[i], objectOffset + offsets[i + 1]);
        if (conversionFn) {
          value = conversionFn(value);
        }
        return value;
      }
      function parseFloatOperand(parser) {
        let s = "";
        const eof = 15;
        const lookup2 = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "E", "E-", null, "-"];
        for (; ; ) {
          const b = parser.parseByte();
          const n1 = b >> 4;
          const n22 = b & 15;
          if (n1 === eof) {
            break;
          }
          s += lookup2[n1];
          if (n22 === eof) {
            break;
          }
          s += lookup2[n22];
        }
        return parseFloat(s);
      }
      function parseOperand(parser, b0) {
        let b1;
        let b2;
        let b3;
        let b4;
        if (b0 === 28) {
          b1 = parser.parseByte();
          b2 = parser.parseByte();
          return b1 << 8 | b2;
        }
        if (b0 === 29) {
          b1 = parser.parseByte();
          b2 = parser.parseByte();
          b3 = parser.parseByte();
          b4 = parser.parseByte();
          return b1 << 24 | b2 << 16 | b3 << 8 | b4;
        }
        if (b0 === 30) {
          return parseFloatOperand(parser);
        }
        if (b0 >= 32 && b0 <= 246) {
          return b0 - 139;
        }
        if (b0 >= 247 && b0 <= 250) {
          b1 = parser.parseByte();
          return (b0 - 247) * 256 + b1 + 108;
        }
        if (b0 >= 251 && b0 <= 254) {
          b1 = parser.parseByte();
          return -(b0 - 251) * 256 - b1 - 108;
        }
        throw new Error("Invalid b0 " + b0);
      }
      function entriesToObject(entries) {
        const o = {};
        for (let i = 0; i < entries.length; i += 1) {
          const key = entries[i][0];
          const values = entries[i][1];
          let value;
          if (values.length === 1) {
            value = values[0];
          } else {
            value = values;
          }
          if (Object.prototype.hasOwnProperty.call(o, key) && !isNaN(o[key])) {
            throw new Error("Object " + o + " already has key " + key);
          }
          o[key] = value;
        }
        return o;
      }
      function parseCFFDict(data, start, size2, version) {
        start = start !== void 0 ? start : 0;
        const parser = new parse_default.Parser(data, start);
        const entries = [];
        let operands = [];
        size2 = size2 !== void 0 ? size2 : data.byteLength;
        let operandsStart = version < 2 ? 22 : 28;
        while (parser.relativeOffset < size2) {
          let op = parser.parseByte();
          if (op < operandsStart) {
            if (op === 12) {
              op = 1200 + parser.parseByte();
            }
            if (version > 1 && op === 23) {
              parseBlend(operands);
              continue;
            }
            entries.push([op, operands]);
            operands = [];
          } else {
            operands.push(parseOperand(parser, op, version));
          }
        }
        return entriesToObject(entries);
      }
      function getCFFString(strings, index) {
        if (index <= 390) {
          index = cffStandardStrings[index];
        } else if (strings) {
          index = strings[index - 391];
        } else {
          index = void 0;
        }
        return index;
      }
      function interpretDict(dict, meta, strings) {
        const newDict = {};
        let value;
        for (let i = 0; i < meta.length; i += 1) {
          const m = meta[i];
          if (Array.isArray(m.type)) {
            const values = [];
            values.length = m.type.length;
            for (let j = 0; j < m.type.length; j++) {
              value = dict[m.op] !== void 0 ? dict[m.op][j] : void 0;
              if (value === void 0) {
                value = m.value !== void 0 && m.value[j] !== void 0 ? m.value[j] : null;
              }
              if (m.type[j] === "SID") {
                value = getCFFString(strings, value);
              }
              values[j] = value;
            }
            newDict[m.name] = values;
          } else {
            value = dict[m.op];
            if (value === void 0) {
              value = m.value !== void 0 ? m.value : null;
            }
            if (m.type === "SID") {
              value = getCFFString(strings, value);
            }
            newDict[m.name] = value;
          }
        }
        return newDict;
      }
      function parseCFFHeader(data, start) {
        const header = {};
        header.formatMajor = parse_default.getCard8(data, start);
        header.formatMinor = parse_default.getCard8(data, start + 1);
        if (header.formatMajor > 2) {
          throw new Error(`Unsupported CFF table version ${header.formatMajor}.${header.formatMinor}`);
        }
        header.size = parse_default.getCard8(data, start + 2);
        if (header.formatMajor < 2) {
          header.offsetSize = parse_default.getCard8(data, start + 3);
          header.startOffset = start;
          header.endOffset = start + 4;
        } else {
          header.topDictLength = parse_default.getCard16(data, start + 3);
          header.endOffset = start + 8;
        }
        return header;
      }
      var TOP_DICT_META = [
        { name: "version", op: 0, type: "SID" },
        { name: "notice", op: 1, type: "SID" },
        { name: "copyright", op: 1200, type: "SID" },
        { name: "fullName", op: 2, type: "SID" },
        { name: "familyName", op: 3, type: "SID" },
        { name: "weight", op: 4, type: "SID" },
        { name: "isFixedPitch", op: 1201, type: "number", value: 0 },
        { name: "italicAngle", op: 1202, type: "number", value: 0 },
        { name: "underlinePosition", op: 1203, type: "number", value: -100 },
        { name: "underlineThickness", op: 1204, type: "number", value: 50 },
        { name: "paintType", op: 1205, type: "number", value: 0 },
        { name: "charstringType", op: 1206, type: "number", value: 2 },
        {
          name: "fontMatrix",
          op: 1207,
          type: ["real", "real", "real", "real", "real", "real"],
          value: [1e-3, 0, 0, 1e-3, 0, 0]
        },
        { name: "uniqueId", op: 13, type: "number" },
        { name: "fontBBox", op: 5, type: ["number", "number", "number", "number"], value: [0, 0, 0, 0] },
        { name: "strokeWidth", op: 1208, type: "number", value: 0 },
        { name: "xuid", op: 14, type: [], value: null },
        { name: "charset", op: 15, type: "offset", value: 0 },
        { name: "encoding", op: 16, type: "offset", value: 0 },
        { name: "charStrings", op: 17, type: "offset", value: 0 },
        { name: "private", op: 18, type: ["number", "offset"], value: [0, 0] },
        { name: "ros", op: 1230, type: ["SID", "SID", "number"] },
        { name: "cidFontVersion", op: 1231, type: "number", value: 0 },
        { name: "cidFontRevision", op: 1232, type: "number", value: 0 },
        { name: "cidFontType", op: 1233, type: "number", value: 0 },
        { name: "cidCount", op: 1234, type: "number", value: 8720 },
        { name: "uidBase", op: 1235, type: "number" },
        { name: "fdArray", op: 1236, type: "offset" },
        { name: "fdSelect", op: 1237, type: "offset" },
        { name: "fontName", op: 1238, type: "SID" }
      ];
      var TOP_DICT_META_CFF2 = [
        {
          name: "fontMatrix",
          op: 1207,
          type: ["real", "real", "real", "real", "real", "real"],
          value: [1e-3, 0, 0, 1e-3, 0, 0]
        },
        { name: "charStrings", op: 17, type: "offset" },
        { name: "fdArray", op: 1236, type: "offset" },
        { name: "fdSelect", op: 1237, type: "offset" },
        { name: "vstore", op: 24, type: "offset" }
      ];
      var PRIVATE_DICT_META = [
        { name: "subrs", op: 19, type: "offset", value: 0 },
        { name: "defaultWidthX", op: 20, type: "number", value: 0 },
        { name: "nominalWidthX", op: 21, type: "number", value: 0 }
      ];
      var PRIVATE_DICT_META_CFF2 = [
        { name: "blueValues", op: 6, type: "delta" },
        { name: "otherBlues", op: 7, type: "delta" },
        { name: "familyBlues", op: 7, type: "delta" },
        { name: "familyBlues", op: 8, type: "delta" },
        { name: "familyOtherBlues", op: 9, type: "delta" },
        { name: "blueScale", op: 1209, type: "number", value: 0.039625 },
        { name: "blueShift", op: 1210, type: "number", value: 7 },
        { name: "blueFuzz", op: 1211, type: "number", value: 1 },
        { name: "stdHW", op: 10, type: "number" },
        { name: "stdVW", op: 11, type: "number" },
        { name: "stemSnapH", op: 1212, type: "number" },
        { name: "stemSnapV", op: 1213, type: "number" },
        { name: "languageGroup", op: 1217, type: "number", value: 0 },
        { name: "expansionFactor", op: 1218, type: "number", value: 0.06 },
        { name: "vsindex", op: 22, type: "number", value: 0 },
        { name: "subrs", op: 19, type: "offset" }
      ];
      var FONT_DICT_META = [
        { name: "private", op: 18, type: ["number", "offset"], value: [0, 0] }
      ];
      function parseCFFTopDict(data, start, strings, version) {
        const dict = parseCFFDict(data, start, data.byteLength, version);
        return interpretDict(dict, version > 1 ? TOP_DICT_META_CFF2 : TOP_DICT_META, strings);
      }
      function parseCFFPrivateDict(data, start, size2, strings, version) {
        const dict = parseCFFDict(data, start, size2, version);
        return interpretDict(dict, version > 1 ? PRIVATE_DICT_META_CFF2 : PRIVATE_DICT_META, strings);
      }
      function parseFontDict(data, start, version) {
        const dict = parseCFFDict(data, start, void 0, version);
        return interpretDict(dict, FONT_DICT_META);
      }
      function gatherCFF2FontDicts(data, start, fdArray) {
        const fontDictArray = [];
        for (let i = 0; i < fdArray.length; i++) {
          const fontDictData = new DataView(new Uint8Array(fdArray[i]).buffer);
          const fontDict = parseFontDict(fontDictData, 0, 2);
          const privateSize = fontDict.private[0];
          const privateOffset = fontDict.private[1];
          if (privateSize !== 0 && privateOffset !== 0) {
            const privateDict = parseCFFPrivateDict(data, privateOffset + start, privateSize, [], 2);
            if (privateDict.subrs) {
              const subrOffset = privateOffset + privateDict.subrs;
              const subrIndex = parseCFFIndex(data, subrOffset + start, void 0, 2);
              fontDict._subrs = subrIndex.objects;
              fontDict._subrsBias = calcCFFSubroutineBias(fontDict._subrs);
            }
            fontDict._privateDict = privateDict;
          }
          fontDictArray.push(fontDict);
        }
        return fontDictArray;
      }
      function gatherCFFTopDicts(data, start, cffIndex, strings, version) {
        const topDictArray = [];
        for (let iTopDict = 0; iTopDict < cffIndex.length; iTopDict += 1) {
          const topDictData = new DataView(new Uint8Array(cffIndex[iTopDict]).buffer);
          const topDict = parseCFFTopDict(topDictData, 0, strings, version);
          topDict._subrs = [];
          topDict._subrsBias = 0;
          topDict._defaultWidthX = 0;
          topDict._nominalWidthX = 0;
          const privateSize = version < 2 ? topDict.private[0] : 0;
          const privateOffset = version < 2 ? topDict.private[1] : 0;
          if (privateSize !== 0 && privateOffset !== 0) {
            const privateDict = parseCFFPrivateDict(data, privateOffset + start, privateSize, strings, version);
            topDict._defaultWidthX = privateDict.defaultWidthX;
            topDict._nominalWidthX = privateDict.nominalWidthX;
            if (privateDict.subrs !== 0) {
              const subrOffset = privateOffset + privateDict.subrs;
              const subrIndex = parseCFFIndex(data, subrOffset + start, void 0, version);
              topDict._subrs = subrIndex.objects;
              topDict._subrsBias = calcCFFSubroutineBias(topDict._subrs);
            }
            topDict._privateDict = privateDict;
          }
          topDictArray.push(topDict);
        }
        return topDictArray;
      }
      function parseCFFCharset(data, start, nGlyphs, strings, isCIDFont) {
        let sid;
        let count2;
        const parser = new parse_default.Parser(data, start);
        nGlyphs -= 1;
        const charset = [".notdef"];
        const format = parser.parseCard8();
        if (format === 0) {
          for (let i = 0; i < nGlyphs; i += 1) {
            sid = parser.parseSID();
            if (isCIDFont) {
              charset.push(sid);
            } else {
              charset.push(getCFFString(strings, sid) || sid);
            }
          }
        } else if (format === 1) {
          while (charset.length <= nGlyphs) {
            sid = parser.parseSID();
            count2 = parser.parseCard8();
            for (let i = 0; i <= count2; i += 1) {
              if (isCIDFont) {
                charset.push("cid" + ("00000" + sid).slice(-5));
              } else {
                charset.push(getCFFString(strings, sid) || sid);
              }
              sid += 1;
            }
          }
        } else if (format === 2) {
          while (charset.length <= nGlyphs) {
            sid = parser.parseSID();
            count2 = parser.parseCard16();
            for (let i = 0; i <= count2; i += 1) {
              if (isCIDFont) {
                charset.push("cid" + ("00000" + sid).slice(-5));
              } else {
                charset.push(getCFFString(strings, sid) || sid);
              }
              sid += 1;
            }
          }
        } else {
          throw new Error("Unknown charset format " + format);
        }
        return charset;
      }
      function parseCFFEncoding(data, start) {
        let code;
        const encoding = {};
        const parser = new parse_default.Parser(data, start);
        const format = parser.parseCard8();
        if (format === 0) {
          const nCodes = parser.parseCard8();
          for (let i = 0; i < nCodes; i += 1) {
            code = parser.parseCard8();
            encoding[code] = i;
          }
        } else if (format === 1) {
          const nRanges = parser.parseCard8();
          code = 1;
          for (let i = 0; i < nRanges; i += 1) {
            const first = parser.parseCard8();
            const nLeft = parser.parseCard8();
            for (let j = first; j <= first + nLeft; j += 1) {
              encoding[j] = code;
              code += 1;
            }
          }
        } else {
          throw new Error("Unknown encoding format " + format);
        }
        return encoding;
      }
      function parseBlend(operands) {
        let numberOfBlends = operands.pop();
        while (operands.length > numberOfBlends) {
          operands.pop();
        }
      }
      function applyPaintType(font4, path) {
        const paintType = font4.tables.cff && font4.tables.cff.topDict && font4.tables.cff.topDict.paintType || 0;
        if (paintType === 2) {
          path.fill = null;
          path.stroke = "black";
          path.strokeWidth = font4.tables.cff.topDict.strokeWidth || 0;
        }
        return paintType;
      }
      function parseCFFCharstring(font4, glyph, code, version, coords) {
        let c1x;
        let c1y;
        let c2x;
        let c2y;
        const p = new path_default();
        const stack = [];
        let nStems = 0;
        let haveWidth = false;
        let open = false;
        let x = 0;
        let y = 0;
        let subrs;
        let subrsBias;
        let defaultWidthX;
        let nominalWidthX;
        let vsindex = 0;
        let vstore = [];
        let blendVector;
        let callDepth = 0;
        const cffTable = font4.tables.cff2 || font4.tables.cff;
        defaultWidthX = cffTable.topDict._defaultWidthX;
        nominalWidthX = cffTable.topDict._nominalWidthX;
        coords = coords || font4.variation && font4.variation.get();
        if (!glyph.getBlendPath) {
          glyph.getBlendPath = function(variationCoords) {
            return parseCFFCharstring(font4, glyph, code, version, variationCoords);
          };
        }
        if (font4.isCIDFont || version > 1) {
          const fdIndex = cffTable.topDict._fdSelect ? cffTable.topDict._fdSelect[glyph.index] : 0;
          const fdDict = cffTable.topDict._fdArray[fdIndex];
          subrs = fdDict._subrs;
          subrsBias = fdDict._subrsBias;
          if (version > 1) {
            vstore = cffTable.topDict._vstore.itemVariationStore;
            vsindex = fdDict._privateDict.vsindex;
          } else {
            defaultWidthX = fdDict._defaultWidthX;
            nominalWidthX = fdDict._nominalWidthX;
          }
        } else {
          subrs = cffTable.topDict._subrs;
          subrsBias = cffTable.topDict._subrsBias;
        }
        const paintType = applyPaintType(font4, p);
        let width = defaultWidthX;
        function newContour(x2, y2) {
          if (open && paintType !== 2) {
            p.closePath();
          }
          p.moveTo(x2, y2);
          open = true;
        }
        function parseStems() {
          let hasWidthArg;
          hasWidthArg = (stack.length & 1) !== 0;
          if (hasWidthArg && !haveWidth) {
            width = stack.shift() + nominalWidthX;
          }
          nStems += stack.length >> 1;
          stack.length = 0;
          haveWidth = true;
        }
        function parse2(code2) {
          let b1;
          let b2;
          let b3;
          let b4;
          let codeIndex;
          let subrCode;
          let jpx;
          let jpy;
          let c3x;
          let c3y;
          let c4x;
          let c4y;
          let i = 0;
          while (i < code2.length) {
            let v = code2[i];
            i += 1;
            switch (v) {
              case 1:
                parseStems();
                break;
              case 3:
                parseStems();
                break;
              case 4:
                if (stack.length > 1 && !haveWidth) {
                  width = stack.shift() + nominalWidthX;
                  haveWidth = true;
                }
                y += stack.pop();
                newContour(x, y);
                break;
              case 5:
                while (stack.length > 0) {
                  x += stack.shift();
                  y += stack.shift();
                  p.lineTo(x, y);
                }
                break;
              case 6:
                while (stack.length > 0) {
                  x += stack.shift();
                  p.lineTo(x, y);
                  if (stack.length === 0) {
                    break;
                  }
                  y += stack.shift();
                  p.lineTo(x, y);
                }
                break;
              case 7:
                while (stack.length > 0) {
                  y += stack.shift();
                  p.lineTo(x, y);
                  if (stack.length === 0) {
                    break;
                  }
                  x += stack.shift();
                  p.lineTo(x, y);
                }
                break;
              case 8:
                while (stack.length > 0) {
                  c1x = x + stack.shift();
                  c1y = y + stack.shift();
                  c2x = c1x + stack.shift();
                  c2y = c1y + stack.shift();
                  x = c2x + stack.shift();
                  y = c2y + stack.shift();
                  p.curveTo(c1x, c1y, c2x, c2y, x, y);
                }
                break;
              case 10:
                codeIndex = stack.pop() + subrsBias;
                subrCode = subrs[codeIndex];
                if (subrCode) {
                  if (callDepth >= MAX_CALL_DEPTH) {
                    console.warn("CFF charstring subroutine call depth exceeded, skipping callsubr");
                    break;
                  }
                  callDepth++;
                  parse2(subrCode);
                  callDepth--;
                }
                break;
              case 11:
                if (version > 1) {
                  console.error("CFF CharString operator return (11) is not supported in CFF2");
                  break;
                }
                return;
              case 12:
                v = code2[i];
                i += 1;
                switch (v) {
                  case 35:
                    c1x = x + stack.shift();
                    c1y = y + stack.shift();
                    c2x = c1x + stack.shift();
                    c2y = c1y + stack.shift();
                    jpx = c2x + stack.shift();
                    jpy = c2y + stack.shift();
                    c3x = jpx + stack.shift();
                    c3y = jpy + stack.shift();
                    c4x = c3x + stack.shift();
                    c4y = c3y + stack.shift();
                    x = c4x + stack.shift();
                    y = c4y + stack.shift();
                    stack.shift();
                    p.curveTo(c1x, c1y, c2x, c2y, jpx, jpy);
                    p.curveTo(c3x, c3y, c4x, c4y, x, y);
                    break;
                  case 34:
                    c1x = x + stack.shift();
                    c1y = y;
                    c2x = c1x + stack.shift();
                    c2y = c1y + stack.shift();
                    jpx = c2x + stack.shift();
                    jpy = c2y;
                    c3x = jpx + stack.shift();
                    c3y = c2y;
                    c4x = c3x + stack.shift();
                    c4y = y;
                    x = c4x + stack.shift();
                    p.curveTo(c1x, c1y, c2x, c2y, jpx, jpy);
                    p.curveTo(c3x, c3y, c4x, c4y, x, y);
                    break;
                  case 36:
                    c1x = x + stack.shift();
                    c1y = y + stack.shift();
                    c2x = c1x + stack.shift();
                    c2y = c1y + stack.shift();
                    jpx = c2x + stack.shift();
                    jpy = c2y;
                    c3x = jpx + stack.shift();
                    c3y = c2y;
                    c4x = c3x + stack.shift();
                    c4y = c3y + stack.shift();
                    x = c4x + stack.shift();
                    p.curveTo(c1x, c1y, c2x, c2y, jpx, jpy);
                    p.curveTo(c3x, c3y, c4x, c4y, x, y);
                    break;
                  case 37:
                    c1x = x + stack.shift();
                    c1y = y + stack.shift();
                    c2x = c1x + stack.shift();
                    c2y = c1y + stack.shift();
                    jpx = c2x + stack.shift();
                    jpy = c2y + stack.shift();
                    c3x = jpx + stack.shift();
                    c3y = jpy + stack.shift();
                    c4x = c3x + stack.shift();
                    c4y = c3y + stack.shift();
                    if (Math.abs(c4x - x) > Math.abs(c4y - y)) {
                      x = c4x + stack.shift();
                    } else {
                      y = c4y + stack.shift();
                    }
                    p.curveTo(c1x, c1y, c2x, c2y, jpx, jpy);
                    p.curveTo(c3x, c3y, c4x, c4y, x, y);
                    break;
                  default:
                    console.log("Glyph " + glyph.index + ": unknown operator 1200" + v);
                    stack.length = 0;
                }
                break;
              case 14:
                if (version > 1) {
                  console.error("CFF CharString operator endchar (14) is not supported in CFF2");
                  break;
                }
                if (stack.length >= 4) {
                  const acharName = cffStandardEncoding[stack.pop()];
                  const bcharName = cffStandardEncoding[stack.pop()];
                  const ady = stack.pop();
                  const adx = stack.pop();
                  if (acharName && bcharName) {
                    glyph.isComposite = true;
                    glyph.components = [];
                    const acharGlyphIndex = font4.cffEncoding.charset.indexOf(acharName);
                    const bcharGlyphIndex = font4.cffEncoding.charset.indexOf(bcharName);
                    glyph.components.push({
                      glyphIndex: bcharGlyphIndex,
                      dx: 0,
                      dy: 0
                    });
                    glyph.components.push({
                      glyphIndex: acharGlyphIndex,
                      dx: adx,
                      dy: ady
                    });
                    p.extend(font4.glyphs.get(bcharGlyphIndex).path);
                    const acharGlyph = font4.glyphs.get(acharGlyphIndex);
                    const shiftedCommands = JSON.parse(JSON.stringify(acharGlyph.path.commands));
                    for (let i2 = 0; i2 < shiftedCommands.length; i2 += 1) {
                      const cmd = shiftedCommands[i2];
                      if (cmd.type !== "Z") {
                        cmd.x += adx;
                        cmd.y += ady;
                      }
                      if (cmd.type === "Q" || cmd.type === "C") {
                        cmd.x1 += adx;
                        cmd.y1 += ady;
                      }
                      if (cmd.type === "C") {
                        cmd.x2 += adx;
                        cmd.y2 += ady;
                      }
                    }
                    p.extend(shiftedCommands);
                  }
                } else if (stack.length > 0 && !haveWidth) {
                  width = stack.shift() + nominalWidthX;
                  haveWidth = true;
                }
                if (open && paintType !== 2) {
                  p.closePath();
                  open = false;
                }
                break;
              case 15:
                if (version < 2) {
                  console.error("CFF2 CharString operator vsindex (15) is not supported in CFF");
                  break;
                }
                vsindex = stack.pop();
                break;
              case 16:
                if (version < 2) {
                  console.error("CFF2 CharString operator blend (16) is not supported in CFF");
                  break;
                }
                if (!blendVector) {
                  blendVector = font4.variation && coords && font4.variation.process.getBlendVector(vstore, vsindex, coords);
                }
                var n3 = stack.pop();
                var axisCount = blendVector ? blendVector.length : vstore.itemVariationSubtables[vsindex].regionIndexes.length;
                var deltaSetCount = n3 * axisCount;
                var delta = stack.length - deltaSetCount;
                var deltaSetIndex = delta - n3;
                if (blendVector) {
                  for (let i2 = 0; i2 < n3; i2++) {
                    var sum = stack[deltaSetIndex + i2];
                    for (let j = 0; j < axisCount; j++) {
                      sum += blendVector[j] * stack[delta++];
                    }
                    stack[deltaSetIndex + i2] = sum;
                  }
                }
                while (deltaSetCount--) {
                  stack.pop();
                }
                break;
              case 18:
                parseStems();
                break;
              case 19:
              // hintmask
              case 20:
                parseStems();
                i += nStems + 7 >> 3;
                break;
              case 21:
                if (stack.length > 2 && !haveWidth) {
                  width = stack.shift() + nominalWidthX;
                  haveWidth = true;
                }
                y += stack.pop();
                x += stack.pop();
                newContour(x, y);
                break;
              case 22:
                if (stack.length > 1 && !haveWidth) {
                  width = stack.shift() + nominalWidthX;
                  haveWidth = true;
                }
                x += stack.pop();
                newContour(x, y);
                break;
              case 23:
                parseStems();
                break;
              case 24:
                while (stack.length > 2) {
                  c1x = x + stack.shift();
                  c1y = y + stack.shift();
                  c2x = c1x + stack.shift();
                  c2y = c1y + stack.shift();
                  x = c2x + stack.shift();
                  y = c2y + stack.shift();
                  p.curveTo(c1x, c1y, c2x, c2y, x, y);
                }
                x += stack.shift();
                y += stack.shift();
                p.lineTo(x, y);
                break;
              case 25:
                while (stack.length > 6) {
                  x += stack.shift();
                  y += stack.shift();
                  p.lineTo(x, y);
                }
                c1x = x + stack.shift();
                c1y = y + stack.shift();
                c2x = c1x + stack.shift();
                c2y = c1y + stack.shift();
                x = c2x + stack.shift();
                y = c2y + stack.shift();
                p.curveTo(c1x, c1y, c2x, c2y, x, y);
                break;
              case 26:
                if (stack.length & 1) {
                  x += stack.shift();
                }
                while (stack.length > 0) {
                  c1x = x;
                  c1y = y + stack.shift();
                  c2x = c1x + stack.shift();
                  c2y = c1y + stack.shift();
                  x = c2x;
                  y = c2y + stack.shift();
                  p.curveTo(c1x, c1y, c2x, c2y, x, y);
                }
                break;
              case 27:
                if (stack.length & 1) {
                  y += stack.shift();
                }
                while (stack.length > 0) {
                  c1x = x + stack.shift();
                  c1y = y;
                  c2x = c1x + stack.shift();
                  c2y = c1y + stack.shift();
                  x = c2x + stack.shift();
                  y = c2y;
                  p.curveTo(c1x, c1y, c2x, c2y, x, y);
                }
                break;
              case 28:
                b1 = code2[i];
                b2 = code2[i + 1];
                stack.push((b1 << 24 | b2 << 16) >> 16);
                i += 2;
                break;
              case 29:
                codeIndex = stack.pop() + font4.gsubrsBias;
                subrCode = font4.gsubrs[codeIndex];
                if (subrCode) {
                  if (callDepth >= MAX_CALL_DEPTH) {
                    console.warn("CFF charstring subroutine call depth exceeded, skipping callgsubr");
                    break;
                  }
                  callDepth++;
                  parse2(subrCode);
                  callDepth--;
                }
                break;
              case 30:
                while (stack.length > 0) {
                  c1x = x;
                  c1y = y + stack.shift();
                  c2x = c1x + stack.shift();
                  c2y = c1y + stack.shift();
                  x = c2x + stack.shift();
                  y = c2y + (stack.length === 1 ? stack.shift() : 0);
                  p.curveTo(c1x, c1y, c2x, c2y, x, y);
                  if (stack.length === 0) {
                    break;
                  }
                  c1x = x + stack.shift();
                  c1y = y;
                  c2x = c1x + stack.shift();
                  c2y = c1y + stack.shift();
                  y = c2y + stack.shift();
                  x = c2x + (stack.length === 1 ? stack.shift() : 0);
                  p.curveTo(c1x, c1y, c2x, c2y, x, y);
                }
                break;
              case 31:
                while (stack.length > 0) {
                  c1x = x + stack.shift();
                  c1y = y;
                  c2x = c1x + stack.shift();
                  c2y = c1y + stack.shift();
                  y = c2y + stack.shift();
                  x = c2x + (stack.length === 1 ? stack.shift() : 0);
                  p.curveTo(c1x, c1y, c2x, c2y, x, y);
                  if (stack.length === 0) {
                    break;
                  }
                  c1x = x;
                  c1y = y + stack.shift();
                  c2x = c1x + stack.shift();
                  c2y = c1y + stack.shift();
                  x = c2x + stack.shift();
                  y = c2y + (stack.length === 1 ? stack.shift() : 0);
                  p.curveTo(c1x, c1y, c2x, c2y, x, y);
                }
                break;
              default:
                if (v < 32) {
                  console.log("Glyph " + glyph.index + ": unknown operator " + v);
                } else if (v < 247) {
                  stack.push(v - 139);
                } else if (v < 251) {
                  b1 = code2[i];
                  i += 1;
                  stack.push((v - 247) * 256 + b1 + 108);
                } else if (v < 255) {
                  b1 = code2[i];
                  i += 1;
                  stack.push(-(v - 251) * 256 - b1 - 108);
                } else {
                  b1 = code2[i];
                  b2 = code2[i + 1];
                  b3 = code2[i + 2];
                  b4 = code2[i + 3];
                  i += 4;
                  stack.push((b1 << 24 | b2 << 16 | b3 << 8 | b4) / 65536);
                }
            }
          }
        }
        parse2(code);
        if (font4.variation && coords) {
          p.commands = p.commands.map((c2) => {
            const keys = Object.keys(c2);
            for (let i = 0; i < keys.length; i++) {
              const key = keys[i];
              if (key === "type") continue;
              c2[key] = Math.round(c2[key]);
            }
            return c2;
          });
        }
        if (haveWidth) {
          glyph.advanceWidth = width;
        }
        return p;
      }
      function parseCFFFDSelect(data, start, nGlyphs, fdArrayCount, version) {
        const fdSelect = [];
        let fdIndex;
        const parser = new parse_default.Parser(data, start);
        const format = parser.parseCard8();
        if (format === 0) {
          for (let iGid = 0; iGid < nGlyphs; iGid++) {
            fdIndex = parser.parseCard8();
            if (fdIndex >= fdArrayCount) {
              throw new Error("CFF table CID Font FDSelect has bad FD index value " + fdIndex + " (FD count " + fdArrayCount + ")");
            }
            fdSelect.push(fdIndex);
          }
        } else if (format === 3 || version > 1 && format === 4) {
          const nRanges = format === 4 ? parser.parseULong() : parser.parseCard16();
          let first = format === 4 ? parser.parseULong() : parser.parseCard16();
          if (first !== 0) {
            throw new Error(`CFF Table CID Font FDSelect format ${format} range has bad initial GID ${first}`);
          }
          let next;
          for (let iRange = 0; iRange < nRanges; iRange++) {
            fdIndex = format === 4 ? parser.parseUShort() : parser.parseCard8();
            next = format === 4 ? parser.parseULong() : parser.parseCard16();
            if (fdIndex >= fdArrayCount) {
              throw new Error("CFF table CID Font FDSelect has bad FD index value " + fdIndex + " (FD count " + fdArrayCount + ")");
            }
            if (next > nGlyphs) {
              throw new Error(`CFF Table CID Font FDSelect format ${version} range has bad GID ${next}`);
            }
            for (; first < next; first++) {
              fdSelect.push(fdIndex);
            }
            first = next;
          }
          if (next !== nGlyphs) {
            throw new Error("CFF Table CID Font FDSelect format 3 range has bad final (Sentinal) GID " + next);
          }
        } else {
          throw new Error("CFF Table CID Font FDSelect table has unsupported format " + format);
        }
        return fdSelect;
      }
      function parseCFFTable(data, start, font4, opt) {
        let resultTable;
        const header = parseCFFHeader(data, start);
        if (header.formatMajor === 2) {
          resultTable = font4.tables.cff2 = {};
        } else {
          resultTable = font4.tables.cff = {};
        }
        const nameIndex = header.formatMajor > 1 ? null : parseCFFIndex(data, header.endOffset, parse_default.bytesToString);
        const topDictIndex = header.formatMajor > 1 ? null : parseCFFIndex(data, nameIndex.endOffset);
        const stringIndex = header.formatMajor > 1 ? null : parseCFFIndex(data, topDictIndex.endOffset, parse_default.bytesToString);
        const globalSubrIndex = parseCFFIndex(data, header.formatMajor > 1 ? start + header.size + header.topDictLength : stringIndex.endOffset, void 0, header.formatMajor);
        font4.gsubrs = globalSubrIndex.objects;
        font4.gsubrsBias = calcCFFSubroutineBias(font4.gsubrs);
        let topDict;
        if (header.formatMajor > 1) {
          const topDictOffset = start + header.size;
          const topDictData = parse_default.getBytes(data, topDictOffset, topDictOffset + header.topDictLength);
          topDict = gatherCFFTopDicts(data, 0, [topDictData], void 0, header.formatMajor)[0];
        } else {
          const topDictArray = gatherCFFTopDicts(data, start, topDictIndex.objects, stringIndex.objects, header.formatMajor);
          if (topDictArray.length !== 1) {
            throw new Error("CFF table has too many fonts in 'FontSet' - count of fonts NameIndex.length = " + topDictArray.length);
          }
          topDict = topDictArray[0];
        }
        resultTable.topDict = topDict;
        if (topDict._privateDict) {
          font4.defaultWidthX = topDict._privateDict.defaultWidthX;
          font4.nominalWidthX = topDict._privateDict.nominalWidthX;
        }
        if (header.formatMajor < 2 && topDict.ros[0] !== void 0 && topDict.ros[1] !== void 0) {
          font4.isCIDFont = true;
        }
        if (header.formatMajor > 1) {
          let fdArrayIndexOffset = topDict.fdArray;
          let fdSelectOffset = topDict.fdSelect;
          if (!fdArrayIndexOffset) {
            throw new Error("This is a CFF2 font, but FDArray information is missing");
          }
          const fdArrayIndex = parseCFFIndex(data, start + fdArrayIndexOffset, null, header.formatMajor);
          const fdArray = gatherCFF2FontDicts(data, start, fdArrayIndex.objects);
          topDict._fdArray = fdArray;
          if (fdSelectOffset) {
            topDict._fdSelect = parseCFFFDSelect(data, start + fdSelectOffset, font4.numGlyphs, fdArray.length, header.formatMajor);
          }
        } else if (font4.isCIDFont) {
          let fdArrayOffset = topDict.fdArray;
          let fdSelectOffset = topDict.fdSelect;
          if (fdArrayOffset === 0 || fdSelectOffset === 0) {
            throw new Error("Font is marked as a CID font, but FDArray and/or FDSelect information is missing");
          }
          fdArrayOffset += start;
          const fdArrayIndex = parseCFFIndex(data, fdArrayOffset);
          const fdArray = gatherCFFTopDicts(data, start, fdArrayIndex.objects, stringIndex.objects, header.formatMajor);
          topDict._fdArray = fdArray;
          fdSelectOffset += start;
          topDict._fdSelect = parseCFFFDSelect(data, fdSelectOffset, font4.numGlyphs, fdArray.length, header.formatMajor);
        }
        if (header.formatMajor < 2) {
          const privateDictOffset = start + topDict.private[1];
          const privateDict = parseCFFPrivateDict(data, privateDictOffset, topDict.private[0], stringIndex.objects, header.formatMajor);
          font4.defaultWidthX = privateDict.defaultWidthX;
          font4.nominalWidthX = privateDict.nominalWidthX;
          if (privateDict.subrs !== 0) {
            const subrOffset = privateDictOffset + privateDict.subrs;
            const subrIndex = parseCFFIndex(data, subrOffset);
            font4.subrs = subrIndex.objects;
            font4.subrsBias = calcCFFSubroutineBias(font4.subrs);
          } else {
            font4.subrs = [];
            font4.subrsBias = 0;
          }
        }
        let charStringsIndex;
        if (opt.lowMemory) {
          charStringsIndex = parseCFFIndexLowMemory(data, start + topDict.charStrings, header.formatMajor);
          font4.nGlyphs = charStringsIndex.offsets.length - (header.formatMajor > 1 ? 1 : 0);
        } else {
          charStringsIndex = parseCFFIndex(data, start + topDict.charStrings, null, header.formatMajor);
          font4.nGlyphs = charStringsIndex.objects.length;
        }
        if (header.formatMajor > 1 && font4.tables.maxp && font4.nGlyphs !== font4.tables.maxp.numGlyphs) {
          console.error(`Glyph count in the CFF2 table (${font4.nGlyphs}) must correspond to the glyph count in the maxp table (${font4.tables.maxp.numGlyphs})`);
        }
        if (header.formatMajor < 2) {
          let charset = [];
          let encoding = [];
          if (topDict.charset === 0) {
            charset = cffISOAdobeStrings;
          } else if (topDict.charset === 1) {
            charset = cffIExpertStrings;
          } else if (topDict.charset === 2) {
            charset = cffExpertSubsetStrings;
          } else {
            charset = parseCFFCharset(data, start + topDict.charset, font4.nGlyphs, stringIndex.objects, font4.isCIDFont);
          }
          if (topDict.encoding === 0) {
            encoding = cffStandardEncoding;
          } else if (topDict.encoding === 1) {
            encoding = cffExpertEncoding;
          } else {
            encoding = parseCFFEncoding(data, start + topDict.encoding);
          }
          font4.cffEncoding = new CffEncoding(encoding, charset);
          font4.encoding = font4.encoding || font4.cffEncoding;
        }
        font4.glyphs = new glyphset_default.GlyphSet(font4);
        if (opt.lowMemory) {
          font4._push = function(i) {
            const charString = getCffIndexObject(i, charStringsIndex.offsets, data, start + topDict.charStrings, void 0, header.formatMajor);
            font4.glyphs.push(i, glyphset_default.cffGlyphLoader(font4, i, parseCFFCharstring, charString, header.formatMajor));
          };
        } else {
          for (let i = 0; i < font4.nGlyphs; i += 1) {
            const charString = charStringsIndex.objects[i];
            font4.glyphs.push(i, glyphset_default.cffGlyphLoader(font4, i, parseCFFCharstring, charString, header.formatMajor));
          }
        }
        if (topDict.vstore) {
          const p = new parse_default.Parser(data, start + topDict.vstore);
          topDict._vstore = p.parseVariationStore();
        }
      }
      function encodeString(s, strings) {
        let sid;
        let i = cffStandardStrings.indexOf(s);
        if (i >= 0) {
          sid = i;
        }
        i = strings.indexOf(s);
        if (i >= 0) {
          sid = i + cffStandardStrings.length;
        } else {
          sid = cffStandardStrings.length + strings.length;
          strings.push(s);
        }
        return sid;
      }
      function makeHeader() {
        return new table_default.Record("Header", [
          { name: "major", type: "Card8", value: 1 },
          { name: "minor", type: "Card8", value: 0 },
          { name: "hdrSize", type: "Card8", value: 4 },
          { name: "major", type: "Card8", value: 1 }
        ]);
      }
      function makeNameIndex(fontNames) {
        const t = new table_default.Record("Name INDEX", [
          { name: "names", type: "INDEX", value: [] }
        ]);
        t.names = [];
        for (let i = 0; i < fontNames.length; i += 1) {
          t.names.push({ name: "name_" + i, type: "NAME", value: fontNames[i] });
        }
        return t;
      }
      function makeDict(meta, attrs, strings) {
        const m = {};
        for (let i = 0; i < meta.length; i += 1) {
          const entry = meta[i];
          let value = attrs[entry.name];
          if (value !== void 0 && !equals(value, entry.value)) {
            if (entry.type === "SID") {
              value = encodeString(value, strings);
            }
            m[entry.op] = { name: entry.name, type: entry.type, value };
          }
        }
        return m;
      }
      function makeTopDict(attrs, strings, version) {
        const t = new table_default.Record("Top DICT", [
          { name: "dict", type: "DICT", value: {} }
        ]);
        t.dict = makeDict(version > 1 ? TOP_DICT_META_CFF2 : TOP_DICT_META, attrs, strings);
        return t;
      }
      function makeTopDictIndex(topDict) {
        const t = new table_default.Record("Top DICT INDEX", [
          { name: "topDicts", type: "INDEX", value: [] }
        ]);
        t.topDicts = [{ name: "topDict_0", type: "TABLE", value: topDict }];
        return t;
      }
      function makeStringIndex(strings) {
        const t = new table_default.Record("String INDEX", [
          { name: "strings", type: "INDEX", value: [] }
        ]);
        t.strings = [];
        for (let i = 0; i < strings.length; i += 1) {
          t.strings.push({ name: "string_" + i, type: "STRING", value: strings[i] });
        }
        return t;
      }
      function makeGlobalSubrIndex() {
        return new table_default.Record("Global Subr INDEX", [
          { name: "subrs", type: "INDEX", value: [] }
        ]);
      }
      function makeCharsets(glyphNames, strings) {
        const t = new table_default.Record("Charsets", [
          { name: "format", type: "Card8", value: 0 }
        ]);
        for (let i = 0; i < glyphNames.length; i += 1) {
          const glyphName = glyphNames[i];
          const glyphSID = encodeString(glyphName, strings);
          t.fields.push({ name: "glyph_" + i, type: "SID", value: glyphSID });
        }
        return t;
      }
      function glyphToOps(glyph, version) {
        const ops = [];
        const path = glyph.path;
        if (version < 2) {
          ops.push({ name: "width", type: "NUMBER", value: glyph.advanceWidth });
        }
        let x = 0;
        let y = 0;
        for (let i = 0; i < path.commands.length; i += 1) {
          let dx;
          let dy;
          let cmd = path.commands[i];
          if (cmd.type === "Q") {
            const _13 = 1 / 3;
            const _23 = 2 / 3;
            cmd = {
              type: "C",
              x: cmd.x,
              y: cmd.y,
              x1: Math.round(_13 * x + _23 * cmd.x1),
              y1: Math.round(_13 * y + _23 * cmd.y1),
              x2: Math.round(_13 * cmd.x + _23 * cmd.x1),
              y2: Math.round(_13 * cmd.y + _23 * cmd.y1)
            };
          }
          if (cmd.type === "M") {
            dx = Math.round(cmd.x - x);
            dy = Math.round(cmd.y - y);
            ops.push({ name: "dx", type: "NUMBER", value: dx });
            ops.push({ name: "dy", type: "NUMBER", value: dy });
            ops.push({ name: "rmoveto", type: "OP", value: 21 });
            x = Math.round(cmd.x);
            y = Math.round(cmd.y);
          } else if (cmd.type === "L") {
            dx = Math.round(cmd.x - x);
            dy = Math.round(cmd.y - y);
            ops.push({ name: "dx", type: "NUMBER", value: dx });
            ops.push({ name: "dy", type: "NUMBER", value: dy });
            ops.push({ name: "rlineto", type: "OP", value: 5 });
            x = Math.round(cmd.x);
            y = Math.round(cmd.y);
          } else if (cmd.type === "C") {
            const dx1 = Math.round(cmd.x1 - x);
            const dy1 = Math.round(cmd.y1 - y);
            const dx2 = Math.round(cmd.x2 - cmd.x1);
            const dy2 = Math.round(cmd.y2 - cmd.y1);
            dx = Math.round(cmd.x - cmd.x2);
            dy = Math.round(cmd.y - cmd.y2);
            ops.push({ name: "dx1", type: "NUMBER", value: dx1 });
            ops.push({ name: "dy1", type: "NUMBER", value: dy1 });
            ops.push({ name: "dx2", type: "NUMBER", value: dx2 });
            ops.push({ name: "dy2", type: "NUMBER", value: dy2 });
            ops.push({ name: "dx", type: "NUMBER", value: dx });
            ops.push({ name: "dy", type: "NUMBER", value: dy });
            ops.push({ name: "rrcurveto", type: "OP", value: 8 });
            x = Math.round(cmd.x);
            y = Math.round(cmd.y);
          }
        }
        if (version < 2) {
          ops.push({ name: "endchar", type: "OP", value: 14 });
        }
        return ops;
      }
      function makeCharStringsIndex(glyphs2, version) {
        const t = new table_default.Record("CharStrings INDEX", [
          { name: "charStrings", type: "INDEX", value: [] }
        ]);
        for (let i = 0; i < glyphs2.length; i += 1) {
          const glyph = glyphs2.get(i);
          const ops = glyphToOps(glyph, version);
          t.charStrings.push({ name: glyph.name, type: "CHARSTRING", value: ops });
        }
        return t;
      }
      function makePrivateDict(attrs, strings, version) {
        const t = new table_default.Record("Private DICT", [
          { name: "dict", type: "DICT", value: {} }
        ]);
        t.dict = makeDict(version > 1 ? PRIVATE_DICT_META_CFF2 : PRIVATE_DICT_META, attrs, strings);
        return t;
      }
      function makeCFFTable(glyphs2, options) {
        const cffVersion = 1;
        const t = new table_default.Table("CFF ", [
          { name: "header", type: "RECORD" },
          { name: "nameIndex", type: "RECORD" },
          { name: "topDictIndex", type: "RECORD" },
          { name: "stringIndex", type: "RECORD" },
          { name: "globalSubrIndex", type: "RECORD" },
          { name: "charsets", type: "RECORD" },
          { name: "charStringsIndex", type: "RECORD" },
          { name: "privateDict", type: "RECORD" }
        ]);
        const fontScale = 1 / options.unitsPerEm;
        const attrs = {
          version: options.version,
          fullName: options.fullName,
          familyName: options.familyName,
          weight: options.weightName,
          fontBBox: options.fontBBox || [0, 0, 0, 0],
          fontMatrix: [fontScale, 0, 0, fontScale, 0, 0],
          charset: 999,
          encoding: 0,
          charStrings: 999,
          private: [0, 999]
        };
        const topDictOptions = options && options.topDict || {};
        if (cffVersion < 2 && topDictOptions.paintType) {
          attrs.paintType = topDictOptions.paintType;
          attrs.strokeWidth = topDictOptions.strokeWidth || 0;
        }
        const privateAttrs = {};
        const glyphNames = [];
        let glyph;
        for (let i = 1; i < glyphs2.length; i += 1) {
          glyph = glyphs2.get(i);
          glyphNames.push(glyph.name);
        }
        const strings = [];
        t.header = makeHeader();
        t.nameIndex = makeNameIndex([options.postScriptName]);
        let topDict = makeTopDict(attrs, strings);
        t.topDictIndex = makeTopDictIndex(topDict);
        t.globalSubrIndex = makeGlobalSubrIndex();
        t.charsets = makeCharsets(glyphNames, strings);
        t.charStringsIndex = makeCharStringsIndex(glyphs2, cffVersion);
        t.privateDict = makePrivateDict(privateAttrs, strings);
        t.stringIndex = makeStringIndex(strings);
        const startOffset = t.header.sizeOf() + t.nameIndex.sizeOf() + t.topDictIndex.sizeOf() + t.stringIndex.sizeOf() + t.globalSubrIndex.sizeOf();
        attrs.charset = startOffset;
        attrs.encoding = 0;
        attrs.charStrings = attrs.charset + t.charsets.sizeOf();
        attrs.private[1] = attrs.charStrings + t.charStringsIndex.sizeOf();
        topDict = makeTopDict(attrs, strings);
        t.topDictIndex = makeTopDictIndex(topDict);
        return t;
      }
      var cff_default = { parse: parseCFFTable, make: makeCFFTable };
      function parseHeadTable(data, start) {
        const head = {};
        const p = new parse_default.Parser(data, start);
        head.version = p.parseVersion();
        head.fontRevision = Math.round(p.parseFixed() * 1e3) / 1e3;
        head.checkSumAdjustment = p.parseULong();
        head.magicNumber = p.parseULong();
        check_default.argument(head.magicNumber === 1594834165, "Font header has wrong magic number.");
        head.flags = p.parseUShort();
        head.unitsPerEm = p.parseUShort();
        head.created = p.parseLongDateTime();
        head.modified = p.parseLongDateTime();
        head.xMin = p.parseShort();
        head.yMin = p.parseShort();
        head.xMax = p.parseShort();
        head.yMax = p.parseShort();
        head.macStyle = p.parseUShort();
        head.lowestRecPPEM = p.parseUShort();
        head.fontDirectionHint = p.parseShort();
        head.indexToLocFormat = p.parseShort();
        head.glyphDataFormat = p.parseShort();
        return head;
      }
      function makeHeadTable(options) {
        const timestamp = Math.round((/* @__PURE__ */ new Date()).getTime() / 1e3) + 2082844800;
        let createdTimestamp = timestamp;
        let macStyle = options.macStyle || 0;
        if (options.createdTimestamp) {
          createdTimestamp = options.createdTimestamp + 2082844800;
        }
        return new table_default.Table("head", [
          { name: "version", type: "FIXED", value: 65536 },
          { name: "fontRevision", type: "FIXED", value: 65536 },
          { name: "checkSumAdjustment", type: "ULONG", value: 0 },
          { name: "magicNumber", type: "ULONG", value: 1594834165 },
          { name: "flags", type: "USHORT", value: 0 },
          { name: "unitsPerEm", type: "USHORT", value: 1e3 },
          { name: "created", type: "LONGDATETIME", value: createdTimestamp },
          { name: "modified", type: "LONGDATETIME", value: timestamp },
          { name: "xMin", type: "SHORT", value: 0 },
          { name: "yMin", type: "SHORT", value: 0 },
          { name: "xMax", type: "SHORT", value: 0 },
          { name: "yMax", type: "SHORT", value: 0 },
          { name: "macStyle", type: "USHORT", value: macStyle },
          { name: "lowestRecPPEM", type: "USHORT", value: 0 },
          { name: "fontDirectionHint", type: "SHORT", value: 2 },
          { name: "indexToLocFormat", type: "SHORT", value: 0 },
          { name: "glyphDataFormat", type: "SHORT", value: 0 }
        ], options);
      }
      var head_default = { parse: parseHeadTable, make: makeHeadTable };
      function parseHheaTable(data, start) {
        const hhea = {};
        const p = new parse_default.Parser(data, start);
        hhea.version = p.parseVersion();
        hhea.ascender = p.parseShort();
        hhea.descender = p.parseShort();
        hhea.lineGap = p.parseShort();
        hhea.advanceWidthMax = p.parseUShort();
        hhea.minLeftSideBearing = p.parseShort();
        hhea.minRightSideBearing = p.parseShort();
        hhea.xMaxExtent = p.parseShort();
        hhea.caretSlopeRise = p.parseShort();
        hhea.caretSlopeRun = p.parseShort();
        hhea.caretOffset = p.parseShort();
        p.relativeOffset += 8;
        hhea.metricDataFormat = p.parseShort();
        hhea.numberOfHMetrics = p.parseUShort();
        return hhea;
      }
      function makeHheaTable(options) {
        return new table_default.Table("hhea", [
          { name: "version", type: "FIXED", value: 65536 },
          { name: "ascender", type: "FWORD", value: 0 },
          { name: "descender", type: "FWORD", value: 0 },
          { name: "lineGap", type: "FWORD", value: 0 },
          { name: "advanceWidthMax", type: "UFWORD", value: 0 },
          { name: "minLeftSideBearing", type: "FWORD", value: 0 },
          { name: "minRightSideBearing", type: "FWORD", value: 0 },
          { name: "xMaxExtent", type: "FWORD", value: 0 },
          { name: "caretSlopeRise", type: "SHORT", value: 1 },
          { name: "caretSlopeRun", type: "SHORT", value: 0 },
          { name: "caretOffset", type: "SHORT", value: 0 },
          { name: "reserved1", type: "SHORT", value: 0 },
          { name: "reserved2", type: "SHORT", value: 0 },
          { name: "reserved3", type: "SHORT", value: 0 },
          { name: "reserved4", type: "SHORT", value: 0 },
          { name: "metricDataFormat", type: "SHORT", value: 0 },
          { name: "numberOfHMetrics", type: "USHORT", value: 0 }
        ], options);
      }
      var hhea_default = { parse: parseHheaTable, make: makeHheaTable };
      function parseHmtxTableAll(data, start, numMetrics, numGlyphs, glyphs2) {
        let advanceWidth;
        let leftSideBearing;
        const p = new parse_default.Parser(data, start);
        for (let i = 0; i < numGlyphs; i += 1) {
          if (i < numMetrics) {
            advanceWidth = p.parseUShort();
            leftSideBearing = p.parseShort();
          }
          const glyph = glyphs2.get(i);
          glyph.advanceWidth = advanceWidth;
          glyph.leftSideBearing = leftSideBearing;
        }
      }
      function parseHmtxTableOnLowMemory(font4, data, start, numMetrics, numGlyphs) {
        font4._hmtxTableData = {};
        let advanceWidth;
        let leftSideBearing;
        const p = new parse_default.Parser(data, start);
        for (let i = 0; i < numGlyphs; i += 1) {
          if (i < numMetrics) {
            advanceWidth = p.parseUShort();
            leftSideBearing = p.parseShort();
          }
          font4._hmtxTableData[i] = {
            advanceWidth,
            leftSideBearing
          };
        }
      }
      function parseHmtxTable(font4, data, start, numMetrics, numGlyphs, glyphs2, opt) {
        if (opt.lowMemory)
          parseHmtxTableOnLowMemory(font4, data, start, numMetrics, numGlyphs);
        else
          parseHmtxTableAll(data, start, numMetrics, numGlyphs, glyphs2);
      }
      function makeHmtxTable(glyphs2) {
        const t = new table_default.Table("hmtx", []);
        for (let i = 0; i < glyphs2.length; i += 1) {
          const glyph = glyphs2.get(i);
          const advanceWidth = glyph.advanceWidth || 0;
          const leftSideBearing = glyph.leftSideBearing || 0;
          t.fields.push({ name: "advanceWidth_" + i, type: "USHORT", value: advanceWidth });
          t.fields.push({ name: "leftSideBearing_" + i, type: "SHORT", value: leftSideBearing });
        }
        return t;
      }
      var hmtx_default = { parse: parseHmtxTable, make: makeHmtxTable };
      function makeLtagTable(tags) {
        const result = new table_default.Table("ltag", [
          { name: "version", type: "ULONG", value: 1 },
          { name: "flags", type: "ULONG", value: 0 },
          { name: "numTags", type: "ULONG", value: tags.length }
        ]);
        let stringPool = "";
        const stringPoolOffset = 12 + tags.length * 4;
        for (let i = 0; i < tags.length; ++i) {
          let pos = stringPool.indexOf(tags[i]);
          if (pos < 0) {
            pos = stringPool.length;
            stringPool += tags[i];
          }
          result.fields.push({ name: "offset " + i, type: "USHORT", value: stringPoolOffset + pos });
          result.fields.push({ name: "length " + i, type: "USHORT", value: tags[i].length });
        }
        result.fields.push({ name: "stringPool", type: "CHARARRAY", value: stringPool });
        return result;
      }
      function parseLtagTable(data, start) {
        const p = new parse_default.Parser(data, start);
        const tableVersion = p.parseULong();
        check_default.argument(tableVersion === 1, "Unsupported ltag table version.");
        p.skip("uLong", 1);
        const numTags = p.parseULong();
        const tags = [];
        for (let i = 0; i < numTags; i++) {
          let tag = "";
          const offset = start + p.parseUShort();
          const length = p.parseUShort();
          for (let j = offset; j < offset + length; ++j) {
            tag += String.fromCharCode(data.getInt8(j));
          }
          tags.push(tag);
        }
        return tags;
      }
      var ltag_default = { make: makeLtagTable, parse: parseLtagTable };
      function parseMaxpTable(data, start) {
        const maxp = {};
        const p = new parse_default.Parser(data, start);
        maxp.version = p.parseVersion();
        maxp.numGlyphs = p.parseUShort();
        if (maxp.version === 1) {
          maxp.maxPoints = p.parseUShort();
          maxp.maxContours = p.parseUShort();
          maxp.maxCompositePoints = p.parseUShort();
          maxp.maxCompositeContours = p.parseUShort();
          maxp.maxZones = p.parseUShort();
          maxp.maxTwilightPoints = p.parseUShort();
          maxp.maxStorage = p.parseUShort();
          maxp.maxFunctionDefs = p.parseUShort();
          maxp.maxInstructionDefs = p.parseUShort();
          maxp.maxStackElements = p.parseUShort();
          maxp.maxSizeOfInstructions = p.parseUShort();
          maxp.maxComponentElements = p.parseUShort();
          maxp.maxComponentDepth = p.parseUShort();
        }
        return maxp;
      }
      function makeMaxpTable(numGlyphs) {
        return new table_default.Table("maxp", [
          { name: "version", type: "FIXED", value: 20480 },
          { name: "numGlyphs", type: "USHORT", value: numGlyphs }
        ]);
      }
      var maxp_default = { parse: parseMaxpTable, make: makeMaxpTable };
      var unicodeRanges = [
        { begin: 0, end: 127 },
        // Basic Latin
        { begin: 128, end: 255 },
        // Latin-1 Supplement
        { begin: 256, end: 383 },
        // Latin Extended-A
        { begin: 384, end: 591 },
        // Latin Extended-B
        { begin: 592, end: 687 },
        // IPA Extensions
        { begin: 688, end: 767 },
        // Spacing Modifier Letters
        { begin: 768, end: 879 },
        // Combining Diacritical Marks
        { begin: 880, end: 1023 },
        // Greek and Coptic
        { begin: 11392, end: 11519 },
        // Coptic
        { begin: 1024, end: 1279 },
        // Cyrillic
        { begin: 1328, end: 1423 },
        // Armenian
        { begin: 1424, end: 1535 },
        // Hebrew
        { begin: 42240, end: 42559 },
        // Vai
        { begin: 1536, end: 1791 },
        // Arabic
        { begin: 1984, end: 2047 },
        // NKo
        { begin: 2304, end: 2431 },
        // Devanagari
        { begin: 2432, end: 2559 },
        // Bengali
        { begin: 2560, end: 2687 },
        // Gurmukhi
        { begin: 2688, end: 2815 },
        // Gujarati
        { begin: 2816, end: 2943 },
        // Oriya
        { begin: 2944, end: 3071 },
        // Tamil
        { begin: 3072, end: 3199 },
        // Telugu
        { begin: 3200, end: 3327 },
        // Kannada
        { begin: 3328, end: 3455 },
        // Malayalam
        { begin: 3584, end: 3711 },
        // Thai
        { begin: 3712, end: 3839 },
        // Lao
        { begin: 4256, end: 4351 },
        // Georgian
        { begin: 6912, end: 7039 },
        // Balinese
        { begin: 4352, end: 4607 },
        // Hangul Jamo
        { begin: 7680, end: 7935 },
        // Latin Extended Additional
        { begin: 7936, end: 8191 },
        // Greek Extended
        { begin: 8192, end: 8303 },
        // General Punctuation
        { begin: 8304, end: 8351 },
        // Superscripts And Subscripts
        { begin: 8352, end: 8399 },
        // Currency Symbol
        { begin: 8400, end: 8447 },
        // Combining Diacritical Marks For Symbols
        { begin: 8448, end: 8527 },
        // Letterlike Symbols
        { begin: 8528, end: 8591 },
        // Number Forms
        { begin: 8592, end: 8703 },
        // Arrows
        { begin: 8704, end: 8959 },
        // Mathematical Operators
        { begin: 8960, end: 9215 },
        // Miscellaneous Technical
        { begin: 9216, end: 9279 },
        // Control Pictures
        { begin: 9280, end: 9311 },
        // Optical Character Recognition
        { begin: 9312, end: 9471 },
        // Enclosed Alphanumerics
        { begin: 9472, end: 9599 },
        // Box Drawing
        { begin: 9600, end: 9631 },
        // Block Elements
        { begin: 9632, end: 9727 },
        // Geometric Shapes
        { begin: 9728, end: 9983 },
        // Miscellaneous Symbols
        { begin: 9984, end: 10175 },
        // Dingbats
        { begin: 12288, end: 12351 },
        // CJK Symbols And Punctuation
        { begin: 12352, end: 12447 },
        // Hiragana
        { begin: 12448, end: 12543 },
        // Katakana
        { begin: 12544, end: 12591 },
        // Bopomofo
        { begin: 12592, end: 12687 },
        // Hangul Compatibility Jamo
        { begin: 43072, end: 43135 },
        // Phags-pa
        { begin: 12800, end: 13055 },
        // Enclosed CJK Letters And Months
        { begin: 13056, end: 13311 },
        // CJK Compatibility
        { begin: 44032, end: 55215 },
        // Hangul Syllables
        { begin: 55296, end: 57343 },
        // Non-Plane 0 *
        { begin: 67840, end: 67871 },
        // Phoenicia
        { begin: 19968, end: 40959 },
        // CJK Unified Ideographs
        { begin: 57344, end: 63743 },
        // Private Use Area (plane 0)
        { begin: 12736, end: 12783 },
        // CJK Strokes
        { begin: 64256, end: 64335 },
        // Alphabetic Presentation Forms
        { begin: 64336, end: 65023 },
        // Arabic Presentation Forms-A
        { begin: 65056, end: 65071 },
        // Combining Half Marks
        { begin: 65040, end: 65055 },
        // Vertical Forms
        { begin: 65104, end: 65135 },
        // Small Form Variants
        { begin: 65136, end: 65279 },
        // Arabic Presentation Forms-B
        { begin: 65280, end: 65519 },
        // Halfwidth And Fullwidth Forms
        { begin: 65520, end: 65535 },
        // Specials
        { begin: 3840, end: 4095 },
        // Tibetan
        { begin: 1792, end: 1871 },
        // Syriac
        { begin: 1920, end: 1983 },
        // Thaana
        { begin: 3456, end: 3583 },
        // Sinhala
        { begin: 4096, end: 4255 },
        // Myanmar
        { begin: 4608, end: 4991 },
        // Ethiopic
        { begin: 5024, end: 5119 },
        // Cherokee
        { begin: 5120, end: 5759 },
        // Unified Canadian Aboriginal Syllabics
        { begin: 5760, end: 5791 },
        // Ogham
        { begin: 5792, end: 5887 },
        // Runic
        { begin: 6016, end: 6143 },
        // Khmer
        { begin: 6144, end: 6319 },
        // Mongolian
        { begin: 10240, end: 10495 },
        // Braille Patterns
        { begin: 40960, end: 42127 },
        // Yi Syllables
        { begin: 5888, end: 5919 },
        // Tagalog
        { begin: 66304, end: 66351 },
        // Old Italic
        { begin: 66352, end: 66383 },
        // Gothic
        { begin: 66560, end: 66639 },
        // Deseret
        { begin: 118784, end: 119039 },
        // Byzantine Musical Symbols
        { begin: 119808, end: 120831 },
        // Mathematical Alphanumeric Symbols
        { begin: 1044480, end: 1048573 },
        // Private Use (plane 15)
        { begin: 65024, end: 65039 },
        // Variation Selectors
        { begin: 917504, end: 917631 },
        // Tags
        { begin: 6400, end: 6479 },
        // Limbu
        { begin: 6480, end: 6527 },
        // Tai Le
        { begin: 6528, end: 6623 },
        // New Tai Lue
        { begin: 6656, end: 6687 },
        // Buginese
        { begin: 11264, end: 11359 },
        // Glagolitic
        { begin: 11568, end: 11647 },
        // Tifinagh
        { begin: 19904, end: 19967 },
        // Yijing Hexagram Symbols
        { begin: 43008, end: 43055 },
        // Syloti Nagri
        { begin: 65536, end: 65663 },
        // Linear B Syllabary
        { begin: 65856, end: 65935 },
        // Ancient Greek Numbers
        { begin: 66432, end: 66463 },
        // Ugaritic
        { begin: 66464, end: 66527 },
        // Old Persian
        { begin: 66640, end: 66687 },
        // Shavian
        { begin: 66688, end: 66735 },
        // Osmanya
        { begin: 67584, end: 67647 },
        // Cypriot Syllabary
        { begin: 68096, end: 68191 },
        // Kharoshthi
        { begin: 119552, end: 119647 },
        // Tai Xuan Jing Symbols
        { begin: 73728, end: 74751 },
        // Cuneiform
        { begin: 119648, end: 119679 },
        // Counting Rod Numerals
        { begin: 7040, end: 7103 },
        // Sundanese
        { begin: 7168, end: 7247 },
        // Lepcha
        { begin: 7248, end: 7295 },
        // Ol Chiki
        { begin: 43136, end: 43231 },
        // Saurashtra
        { begin: 43264, end: 43311 },
        // Kayah Li
        { begin: 43312, end: 43359 },
        // Rejang
        { begin: 43520, end: 43615 },
        // Cham
        { begin: 65936, end: 65999 },
        // Ancient Symbols
        { begin: 66e3, end: 66047 },
        // Phaistos Disc
        { begin: 66208, end: 66271 },
        // Carian
        { begin: 127024, end: 127135 }
        // Domino Tiles
      ];
      function getUnicodeRange(unicode) {
        for (let i = 0; i < unicodeRanges.length; i += 1) {
          const range = unicodeRanges[i];
          if (unicode >= range.begin && unicode < range.end) {
            return i;
          }
        }
        return -1;
      }
      function parseOS2Table(data, start) {
        const os2 = {};
        const p = new parse_default.Parser(data, start);
        os2.version = p.parseUShort();
        os2.xAvgCharWidth = p.parseShort();
        os2.usWeightClass = p.parseUShort();
        os2.usWidthClass = p.parseUShort();
        os2.fsType = p.parseUShort();
        os2.ySubscriptXSize = p.parseShort();
        os2.ySubscriptYSize = p.parseShort();
        os2.ySubscriptXOffset = p.parseShort();
        os2.ySubscriptYOffset = p.parseShort();
        os2.ySuperscriptXSize = p.parseShort();
        os2.ySuperscriptYSize = p.parseShort();
        os2.ySuperscriptXOffset = p.parseShort();
        os2.ySuperscriptYOffset = p.parseShort();
        os2.yStrikeoutSize = p.parseShort();
        os2.yStrikeoutPosition = p.parseShort();
        os2.sFamilyClass = p.parseShort();
        os2.panose = [];
        for (let i = 0; i < 10; i++) {
          os2.panose[i] = p.parseByte();
        }
        os2.ulUnicodeRange1 = p.parseULong();
        os2.ulUnicodeRange2 = p.parseULong();
        os2.ulUnicodeRange3 = p.parseULong();
        os2.ulUnicodeRange4 = p.parseULong();
        os2.achVendID = String.fromCharCode(p.parseByte(), p.parseByte(), p.parseByte(), p.parseByte());
        os2.fsSelection = p.parseUShort();
        os2.usFirstCharIndex = p.parseUShort();
        os2.usLastCharIndex = p.parseUShort();
        os2.sTypoAscender = p.parseShort();
        os2.sTypoDescender = p.parseShort();
        os2.sTypoLineGap = p.parseShort();
        os2.usWinAscent = p.parseUShort();
        os2.usWinDescent = p.parseUShort();
        if (os2.version >= 1) {
          os2.ulCodePageRange1 = p.parseULong();
          os2.ulCodePageRange2 = p.parseULong();
        }
        if (os2.version >= 2) {
          os2.sxHeight = p.parseShort();
          os2.sCapHeight = p.parseShort();
          os2.usDefaultChar = p.parseUShort();
          os2.usBreakChar = p.parseUShort();
          os2.usMaxContent = p.parseUShort();
        }
        return os2;
      }
      function makeOS2Table(options) {
        return new table_default.Table("OS/2", [
          { name: "version", type: "USHORT", value: 3 },
          { name: "xAvgCharWidth", type: "SHORT", value: 0 },
          { name: "usWeightClass", type: "USHORT", value: 0 },
          { name: "usWidthClass", type: "USHORT", value: 0 },
          { name: "fsType", type: "USHORT", value: 0 },
          { name: "ySubscriptXSize", type: "SHORT", value: 650 },
          { name: "ySubscriptYSize", type: "SHORT", value: 699 },
          { name: "ySubscriptXOffset", type: "SHORT", value: 0 },
          { name: "ySubscriptYOffset", type: "SHORT", value: 140 },
          { name: "ySuperscriptXSize", type: "SHORT", value: 650 },
          { name: "ySuperscriptYSize", type: "SHORT", value: 699 },
          { name: "ySuperscriptXOffset", type: "SHORT", value: 0 },
          { name: "ySuperscriptYOffset", type: "SHORT", value: 479 },
          { name: "yStrikeoutSize", type: "SHORT", value: 49 },
          { name: "yStrikeoutPosition", type: "SHORT", value: 258 },
          { name: "sFamilyClass", type: "SHORT", value: 0 },
          { name: "bFamilyType", type: "BYTE", value: 0 },
          { name: "bSerifStyle", type: "BYTE", value: 0 },
          { name: "bWeight", type: "BYTE", value: 0 },
          { name: "bProportion", type: "BYTE", value: 0 },
          { name: "bContrast", type: "BYTE", value: 0 },
          { name: "bStrokeVariation", type: "BYTE", value: 0 },
          { name: "bArmStyle", type: "BYTE", value: 0 },
          { name: "bLetterform", type: "BYTE", value: 0 },
          { name: "bMidline", type: "BYTE", value: 0 },
          { name: "bXHeight", type: "BYTE", value: 0 },
          { name: "ulUnicodeRange1", type: "ULONG", value: 0 },
          { name: "ulUnicodeRange2", type: "ULONG", value: 0 },
          { name: "ulUnicodeRange3", type: "ULONG", value: 0 },
          { name: "ulUnicodeRange4", type: "ULONG", value: 0 },
          { name: "achVendID", type: "CHARARRAY", value: "XXXX" },
          { name: "fsSelection", type: "USHORT", value: 0 },
          { name: "usFirstCharIndex", type: "USHORT", value: 0 },
          { name: "usLastCharIndex", type: "USHORT", value: 0 },
          { name: "sTypoAscender", type: "SHORT", value: 0 },
          { name: "sTypoDescender", type: "SHORT", value: 0 },
          { name: "sTypoLineGap", type: "SHORT", value: 0 },
          { name: "usWinAscent", type: "USHORT", value: 0 },
          { name: "usWinDescent", type: "USHORT", value: 0 },
          { name: "ulCodePageRange1", type: "ULONG", value: 0 },
          { name: "ulCodePageRange2", type: "ULONG", value: 0 },
          { name: "sxHeight", type: "SHORT", value: 0 },
          { name: "sCapHeight", type: "SHORT", value: 0 },
          { name: "usDefaultChar", type: "USHORT", value: 0 },
          { name: "usBreakChar", type: "USHORT", value: 0 },
          { name: "usMaxContext", type: "USHORT", value: 0 }
        ], options);
      }
      var os2_default = { parse: parseOS2Table, make: makeOS2Table, unicodeRanges, getUnicodeRange };
      function parsePostTable(data, start) {
        const post = {};
        const p = new parse_default.Parser(data, start);
        post.version = p.parseVersion();
        post.italicAngle = p.parseFixed();
        post.underlinePosition = p.parseShort();
        post.underlineThickness = p.parseShort();
        post.isFixedPitch = p.parseULong();
        post.minMemType42 = p.parseULong();
        post.maxMemType42 = p.parseULong();
        post.minMemType1 = p.parseULong();
        post.maxMemType1 = p.parseULong();
        switch (post.version) {
          case 1:
            post.names = standardNames.slice();
            break;
          case 2:
            post.numberOfGlyphs = p.parseUShort();
            post.glyphNameIndex = new Array(post.numberOfGlyphs);
            for (let i = 0; i < post.numberOfGlyphs; i++) {
              post.glyphNameIndex[i] = p.parseUShort();
            }
            post.names = [];
            for (let i = 0; i < post.numberOfGlyphs; i++) {
              if (post.glyphNameIndex[i] >= standardNames.length) {
                const nameLength = p.parseChar();
                post.names.push(p.parseString(nameLength));
              }
            }
            break;
          case 2.5:
            post.numberOfGlyphs = p.parseUShort();
            post.offset = new Array(post.numberOfGlyphs);
            for (let i = 0; i < post.numberOfGlyphs; i++) {
              post.offset[i] = p.parseChar();
            }
            break;
        }
        return post;
      }
      function makePostTable(font4) {
        const {
          italicAngle = Math.round((font4.italicAngle || 0) * 65536),
          underlinePosition = 0,
          underlineThickness = 0,
          isFixedPitch = 0,
          minMemType42 = 0,
          maxMemType42 = 0,
          minMemType1 = 0,
          maxMemType1 = 0
        } = font4.tables.post || {};
        return new table_default.Table("post", [
          { name: "version", type: "FIXED", value: 196608 },
          { name: "italicAngle", type: "FIXED", value: italicAngle },
          { name: "underlinePosition", type: "FWORD", value: underlinePosition },
          { name: "underlineThickness", type: "FWORD", value: underlineThickness },
          { name: "isFixedPitch", type: "ULONG", value: isFixedPitch },
          { name: "minMemType42", type: "ULONG", value: minMemType42 },
          { name: "maxMemType42", type: "ULONG", value: maxMemType42 },
          { name: "minMemType1", type: "ULONG", value: minMemType1 },
          { name: "maxMemType1", type: "ULONG", value: maxMemType1 }
        ]);
      }
      var post_default = { parse: parsePostTable, make: makePostTable };
      var subtableParsers = new Array(9);
      subtableParsers[1] = function parseLookup1() {
        const start = this.offset + this.relativeOffset;
        const substFormat = this.parseUShort();
        if (substFormat === 1) {
          return {
            substFormat: 1,
            coverage: this.parsePointer(Parser.coverage),
            deltaGlyphId: this.parseShort()
          };
        } else if (substFormat === 2) {
          return {
            substFormat: 2,
            coverage: this.parsePointer(Parser.coverage),
            substitute: this.parseOffset16List()
          };
        }
        check_default.assert(false, "0x" + start.toString(16) + ": lookup type 1 format must be 1 or 2.");
      };
      subtableParsers[2] = function parseLookup2() {
        const substFormat = this.parseUShort();
        check_default.argument(substFormat === 1, "GSUB Multiple Substitution Subtable identifier-format must be 1");
        return {
          substFormat,
          coverage: this.parsePointer(Parser.coverage),
          sequences: this.parseListOfLists()
        };
      };
      subtableParsers[3] = function parseLookup3() {
        const substFormat = this.parseUShort();
        check_default.argument(substFormat === 1, "GSUB Alternate Substitution Subtable identifier-format must be 1");
        return {
          substFormat,
          coverage: this.parsePointer(Parser.coverage),
          alternateSets: this.parseListOfLists()
        };
      };
      subtableParsers[4] = function parseLookup4() {
        const substFormat = this.parseUShort();
        check_default.argument(substFormat === 1, "GSUB ligature table identifier-format must be 1");
        return {
          substFormat,
          coverage: this.parsePointer(Parser.coverage),
          ligatureSets: this.parseListOfLists(function() {
            return {
              ligGlyph: this.parseUShort(),
              components: this.parseUShortList(this.parseUShort() - 1)
            };
          })
        };
      };
      var lookupRecordDesc = {
        sequenceIndex: Parser.uShort,
        lookupListIndex: Parser.uShort
      };
      subtableParsers[5] = function parseLookup5() {
        const start = this.offset + this.relativeOffset;
        const substFormat = this.parseUShort();
        if (substFormat === 1) {
          return {
            substFormat,
            coverage: this.parsePointer(Parser.coverage),
            ruleSets: this.parseListOfLists(function() {
              const glyphCount = this.parseUShort();
              const substCount = this.parseUShort();
              return {
                input: this.parseUShortList(glyphCount - 1),
                lookupRecords: this.parseRecordList(substCount, lookupRecordDesc)
              };
            })
          };
        } else if (substFormat === 2) {
          return {
            substFormat,
            coverage: this.parsePointer(Parser.coverage),
            classDef: this.parsePointer(Parser.classDef),
            classSets: this.parseListOfLists(function() {
              const glyphCount = this.parseUShort();
              const substCount = this.parseUShort();
              return {
                classes: this.parseUShortList(glyphCount - 1),
                lookupRecords: this.parseRecordList(substCount, lookupRecordDesc)
              };
            })
          };
        } else if (substFormat === 3) {
          const glyphCount = this.parseUShort();
          const substCount = this.parseUShort();
          return {
            substFormat,
            coverages: this.parseList(glyphCount, Parser.pointer(Parser.coverage)),
            lookupRecords: this.parseRecordList(substCount, lookupRecordDesc)
          };
        }
        check_default.assert(false, "0x" + start.toString(16) + ": lookup type 5 format must be 1, 2 or 3.");
      };
      subtableParsers[6] = function parseLookup6() {
        const start = this.offset + this.relativeOffset;
        const substFormat = this.parseUShort();
        if (substFormat === 1) {
          return {
            substFormat: 1,
            coverage: this.parsePointer(Parser.coverage),
            chainRuleSets: this.parseListOfLists(function() {
              return {
                backtrack: this.parseUShortList(),
                input: this.parseUShortList(this.parseShort() - 1),
                lookahead: this.parseUShortList(),
                lookupRecords: this.parseRecordList(lookupRecordDesc)
              };
            })
          };
        } else if (substFormat === 2) {
          return {
            substFormat: 2,
            coverage: this.parsePointer(Parser.coverage),
            backtrackClassDef: this.parsePointer(Parser.classDef),
            inputClassDef: this.parsePointer(Parser.classDef),
            lookaheadClassDef: this.parsePointer(Parser.classDef),
            chainClassSet: this.parseListOfLists(function() {
              return {
                backtrack: this.parseUShortList(),
                input: this.parseUShortList(this.parseShort() - 1),
                lookahead: this.parseUShortList(),
                lookupRecords: this.parseRecordList(lookupRecordDesc)
              };
            })
          };
        } else if (substFormat === 3) {
          return {
            substFormat: 3,
            backtrackCoverage: this.parseList(Parser.pointer(Parser.coverage)),
            inputCoverage: this.parseList(Parser.pointer(Parser.coverage)),
            lookaheadCoverage: this.parseList(Parser.pointer(Parser.coverage)),
            lookupRecords: this.parseRecordList(lookupRecordDesc)
          };
        }
        check_default.assert(false, "0x" + start.toString(16) + ": lookup type 6 format must be 1, 2 or 3.");
      };
      subtableParsers[7] = function parseLookup7() {
        const substFormat = this.parseUShort();
        check_default.argument(substFormat === 1, "GSUB Extension Substitution subtable identifier-format must be 1");
        const extensionLookupType = this.parseUShort();
        const extensionParser = new Parser(this.data, this.offset + this.parseULong());
        return {
          substFormat: 1,
          lookupType: extensionLookupType,
          extension: subtableParsers[extensionLookupType].call(extensionParser)
        };
      };
      subtableParsers[8] = function parseLookup8() {
        const substFormat = this.parseUShort();
        check_default.argument(substFormat === 1, "GSUB Reverse Chaining Contextual Single Substitution Subtable identifier-format must be 1");
        return {
          substFormat,
          coverage: this.parsePointer(Parser.coverage),
          backtrackCoverage: this.parseList(Parser.pointer(Parser.coverage)),
          lookaheadCoverage: this.parseList(Parser.pointer(Parser.coverage)),
          substitutes: this.parseUShortList()
        };
      };
      function parseGsubTable(data, start) {
        start = start || 0;
        const p = new Parser(data, start);
        const tableVersion = p.parseVersion(1);
        check_default.argument(tableVersion === 1 || tableVersion === 1.1, "Unsupported GSUB table version.");
        if (tableVersion === 1) {
          return {
            version: tableVersion,
            scripts: p.parseScriptList(),
            features: p.parseFeatureList(),
            lookups: p.parseLookupList(subtableParsers)
          };
        } else {
          return {
            version: tableVersion,
            scripts: p.parseScriptList(),
            features: p.parseFeatureList(),
            lookups: p.parseLookupList(subtableParsers),
            variations: p.parseFeatureVariationsList()
          };
        }
      }
      var subtableMakers = new Array(9);
      subtableMakers[1] = function makeLookup1(subtable) {
        if (subtable.substFormat === 1) {
          return new table_default.Table("substitutionTable", [
            { name: "substFormat", type: "USHORT", value: 1 },
            { name: "coverage", type: "TABLE", value: new table_default.Coverage(subtable.coverage) },
            { name: "deltaGlyphID", type: "SHORT", value: subtable.deltaGlyphId }
          ]);
        } else if (subtable.substFormat === 2) {
          return new table_default.Table("substitutionTable", [
            { name: "substFormat", type: "USHORT", value: 2 },
            { name: "coverage", type: "TABLE", value: new table_default.Coverage(subtable.coverage) }
          ].concat(table_default.ushortList("substitute", subtable.substitute)));
        }
        check_default.fail("Lookup type 1 substFormat must be 1 or 2.");
      };
      subtableMakers[2] = function makeLookup2(subtable) {
        check_default.assert(subtable.substFormat === 1, "Lookup type 2 substFormat must be 1.");
        return new table_default.Table("substitutionTable", [
          { name: "substFormat", type: "USHORT", value: 1 },
          { name: "coverage", type: "TABLE", value: new table_default.Coverage(subtable.coverage) }
        ].concat(table_default.tableList("seqSet", subtable.sequences, function(sequenceSet) {
          return new table_default.Table("sequenceSetTable", table_default.ushortList("sequence", sequenceSet));
        })));
      };
      subtableMakers[3] = function makeLookup3(subtable) {
        check_default.assert(subtable.substFormat === 1, "Lookup type 3 substFormat must be 1.");
        return new table_default.Table("substitutionTable", [
          { name: "substFormat", type: "USHORT", value: 1 },
          { name: "coverage", type: "TABLE", value: new table_default.Coverage(subtable.coverage) }
        ].concat(table_default.tableList("altSet", subtable.alternateSets, function(alternateSet) {
          return new table_default.Table("alternateSetTable", table_default.ushortList("alternate", alternateSet));
        })));
      };
      subtableMakers[4] = function makeLookup4(subtable) {
        check_default.assert(subtable.substFormat === 1, "Lookup type 4 substFormat must be 1.");
        return new table_default.Table("substitutionTable", [
          { name: "substFormat", type: "USHORT", value: 1 },
          { name: "coverage", type: "TABLE", value: new table_default.Coverage(subtable.coverage) }
        ].concat(table_default.tableList("ligSet", subtable.ligatureSets, function(ligatureSet) {
          return new table_default.Table("ligatureSetTable", table_default.tableList("ligature", ligatureSet, function(ligature) {
            return new table_default.Table(
              "ligatureTable",
              [{ name: "ligGlyph", type: "USHORT", value: ligature.ligGlyph }].concat(table_default.ushortList("component", ligature.components, ligature.components.length + 1))
            );
          }));
        })));
      };
      subtableMakers[5] = function makeLookup5(subtable) {
        if (subtable.substFormat === 1) {
          return new table_default.Table("contextualSubstitutionTable", [
            { name: "substFormat", type: "USHORT", value: subtable.substFormat },
            { name: "coverage", type: "TABLE", value: new table_default.Coverage(subtable.coverage) }
          ].concat(table_default.tableList("sequenceRuleSet", subtable.ruleSets, function(sequenceRuleSet) {
            if (!sequenceRuleSet) {
              return new table_default.Table("NULL", null);
            }
            return new table_default.Table("sequenceRuleSetTable", table_default.tableList("sequenceRule", sequenceRuleSet, function(sequenceRule) {
              let tableData = table_default.ushortList("seqLookup", [], sequenceRule.lookupRecords.length).concat(table_default.ushortList("inputSequence", sequenceRule.input, sequenceRule.input.length + 1));
              [tableData[0], tableData[1]] = [tableData[1], tableData[0]];
              for (let i = 0; i < sequenceRule.lookupRecords.length; i++) {
                const record = sequenceRule.lookupRecords[i];
                tableData = tableData.concat({ name: "sequenceIndex" + i, type: "USHORT", value: record.sequenceIndex }).concat({ name: "lookupListIndex" + i, type: "USHORT", value: record.lookupListIndex });
              }
              return new table_default.Table("sequenceRuleTable", tableData);
            }));
          })));
        } else if (subtable.substFormat === 2) {
          return new table_default.Table("contextualSubstitutionTable", [
            { name: "substFormat", type: "USHORT", value: subtable.substFormat },
            { name: "coverage", type: "TABLE", value: new table_default.Coverage(subtable.coverage) },
            { name: "classDef", type: "TABLE", value: new table_default.ClassDef(subtable.classDef) }
          ].concat(table_default.tableList("classSeqRuleSet", subtable.classSets, function(classSeqRuleSet) {
            if (!classSeqRuleSet) {
              return new table_default.Table("NULL", null);
            }
            return new table_default.Table("classSeqRuleSetTable", table_default.tableList("classSeqRule", classSeqRuleSet, function(classSeqRule) {
              let tableData = table_default.ushortList("classes", classSeqRule.classes, classSeqRule.classes.length + 1).concat(table_default.ushortList("seqLookupCount", [], classSeqRule.lookupRecords.length));
              for (let i = 0; i < classSeqRule.lookupRecords.length; i++) {
                const record = classSeqRule.lookupRecords[i];
                tableData = tableData.concat({ name: "sequenceIndex" + i, type: "USHORT", value: record.sequenceIndex }).concat({ name: "lookupListIndex" + i, type: "USHORT", value: record.lookupListIndex });
              }
              return new table_default.Table("classSeqRuleTable", tableData);
            }));
          })));
        } else if (subtable.substFormat === 3) {
          let tableData = [
            { name: "substFormat", type: "USHORT", value: subtable.substFormat }
          ];
          tableData.push({ name: "inputGlyphCount", type: "USHORT", value: subtable.coverages.length });
          tableData.push({ name: "substitutionCount", type: "USHORT", value: subtable.lookupRecords.length });
          for (let i = 0; i < subtable.coverages.length; i++) {
            const coverage2 = subtable.coverages[i];
            tableData.push({ name: "inputCoverage" + i, type: "TABLE", value: new table_default.Coverage(coverage2) });
          }
          for (let i = 0; i < subtable.lookupRecords.length; i++) {
            const record = subtable.lookupRecords[i];
            tableData = tableData.concat({ name: "sequenceIndex" + i, type: "USHORT", value: record.sequenceIndex }).concat({ name: "lookupListIndex" + i, type: "USHORT", value: record.lookupListIndex });
          }
          let returnTable = new table_default.Table("contextualSubstitutionTable", tableData);
          return returnTable;
        }
        check_default.assert(false, "lookup type 5 format must be 1, 2 or 3.");
      };
      subtableMakers[6] = function makeLookup6(subtable) {
        if (subtable.substFormat === 1) {
          let returnTable = new table_default.Table("chainContextTable", [
            { name: "substFormat", type: "USHORT", value: subtable.substFormat },
            { name: "coverage", type: "TABLE", value: new table_default.Coverage(subtable.coverage) }
          ].concat(table_default.tableList("chainRuleSet", subtable.chainRuleSets, function(chainRuleSet) {
            return new table_default.Table("chainRuleSetTable", table_default.tableList("chainRule", chainRuleSet, function(chainRule) {
              let tableData = table_default.ushortList("backtrackGlyph", chainRule.backtrack, chainRule.backtrack.length).concat(table_default.ushortList("inputGlyph", chainRule.input, chainRule.input.length + 1)).concat(table_default.ushortList("lookaheadGlyph", chainRule.lookahead, chainRule.lookahead.length)).concat(table_default.ushortList("substitution", [], chainRule.lookupRecords.length));
              for (let i = 0; i < chainRule.lookupRecords.length; i++) {
                const record = chainRule.lookupRecords[i];
                tableData = tableData.concat({ name: "sequenceIndex" + i, type: "USHORT", value: record.sequenceIndex }).concat({ name: "lookupListIndex" + i, type: "USHORT", value: record.lookupListIndex });
              }
              return new table_default.Table("chainRuleTable", tableData);
            }));
          })));
          return returnTable;
        } else if (subtable.substFormat === 2) {
          check_default.assert(false, "lookup type 6 format 2 is not yet supported.");
        } else if (subtable.substFormat === 3) {
          let tableData = [
            { name: "substFormat", type: "USHORT", value: subtable.substFormat }
          ];
          tableData.push({ name: "backtrackGlyphCount", type: "USHORT", value: subtable.backtrackCoverage.length });
          for (let i = 0; i < subtable.backtrackCoverage.length; i++) {
            const coverage2 = subtable.backtrackCoverage[i];
            tableData.push({ name: "backtrackCoverage" + i, type: "TABLE", value: new table_default.Coverage(coverage2) });
          }
          tableData.push({ name: "inputGlyphCount", type: "USHORT", value: subtable.inputCoverage.length });
          for (let i = 0; i < subtable.inputCoverage.length; i++) {
            const coverage2 = subtable.inputCoverage[i];
            tableData.push({ name: "inputCoverage" + i, type: "TABLE", value: new table_default.Coverage(coverage2) });
          }
          tableData.push({ name: "lookaheadGlyphCount", type: "USHORT", value: subtable.lookaheadCoverage.length });
          for (let i = 0; i < subtable.lookaheadCoverage.length; i++) {
            const coverage2 = subtable.lookaheadCoverage[i];
            tableData.push({ name: "lookaheadCoverage" + i, type: "TABLE", value: new table_default.Coverage(coverage2) });
          }
          tableData.push({ name: "substitutionCount", type: "USHORT", value: subtable.lookupRecords.length });
          for (let i = 0; i < subtable.lookupRecords.length; i++) {
            const record = subtable.lookupRecords[i];
            tableData = tableData.concat({ name: "sequenceIndex" + i, type: "USHORT", value: record.sequenceIndex }).concat({ name: "lookupListIndex" + i, type: "USHORT", value: record.lookupListIndex });
          }
          let returnTable = new table_default.Table("chainContextTable", tableData);
          return returnTable;
        }
        check_default.assert(false, "lookup type 6 format must be 1, 2 or 3.");
      };
      function makeGsubTable(gsub) {
        return new table_default.Table("GSUB", [
          { name: "version", type: "ULONG", value: 65536 },
          { name: "scripts", type: "TABLE", value: new table_default.ScriptList(gsub.scripts) },
          { name: "features", type: "TABLE", value: new table_default.FeatureList(gsub.features) },
          { name: "lookups", type: "TABLE", value: new table_default.LookupList(gsub.lookups, subtableMakers) }
        ]);
      }
      var gsub_default = { parse: parseGsubTable, make: makeGsubTable };
      function parseMetaTable(data, start) {
        const p = new parse_default.Parser(data, start);
        const tableVersion = p.parseULong();
        check_default.argument(tableVersion === 1, "Unsupported META table version.");
        p.parseULong();
        p.parseULong();
        const numDataMaps = p.parseULong();
        const tags = {};
        for (let i = 0; i < numDataMaps; i++) {
          const tag = p.parseTag();
          const dataOffset = p.parseULong();
          const dataLength = p.parseULong();
          if (tag === "appl" || tag === "bild")
            continue;
          const text2 = decode3.UTF8(data, start + dataOffset, dataLength);
          tags[tag] = text2;
        }
        return tags;
      }
      function makeMetaTable(tags) {
        const numTags = Object.keys(tags).length;
        let stringPool = "";
        const stringPoolOffset = 16 + numTags * 12;
        const result = new table_default.Table("meta", [
          { name: "version", type: "ULONG", value: 1 },
          { name: "flags", type: "ULONG", value: 0 },
          { name: "offset", type: "ULONG", value: stringPoolOffset },
          { name: "numTags", type: "ULONG", value: numTags }
        ]);
        for (let tag in tags) {
          const pos = stringPool.length;
          stringPool += tags[tag];
          result.fields.push({ name: "tag " + tag, type: "TAG", value: tag });
          result.fields.push({ name: "offset " + tag, type: "ULONG", value: stringPoolOffset + pos });
          result.fields.push({ name: "length " + tag, type: "ULONG", value: tags[tag].length });
        }
        result.fields.push({ name: "stringPool", type: "CHARARRAY", value: stringPool });
        return result;
      }
      var meta_default = { parse: parseMetaTable, make: makeMetaTable };
      function parseColrTable(data, start) {
        const p = new Parser(data, start);
        const version = p.parseUShort();
        if (version !== 0) {
          console.warn("Only COLRv0 is currently fully supported. A subset of color glyphs might be available in this font if provided in the v0 format.");
        }
        const numBaseGlyphRecords = p.parseUShort();
        const baseGlyphRecordsOffset = p.parseOffset32();
        const layerRecordsOffset = p.parseOffset32();
        const numLayerRecords = p.parseUShort();
        p.relativeOffset = baseGlyphRecordsOffset;
        const baseGlyphRecords = p.parseRecordList(numBaseGlyphRecords, {
          glyphID: Parser.uShort,
          firstLayerIndex: Parser.uShort,
          numLayers: Parser.uShort
        });
        p.relativeOffset = layerRecordsOffset;
        const layerRecords = p.parseRecordList(numLayerRecords, {
          glyphID: Parser.uShort,
          paletteIndex: Parser.uShort
        });
        return {
          version,
          baseGlyphRecords,
          layerRecords
        };
      }
      function makeColrTable({ version = 0, baseGlyphRecords = [], layerRecords = [] }) {
        check_default.argument(version === 0, "Only COLRv0 supported.");
        const baseGlyphRecordsOffset = 14;
        const layerRecordsOffset = baseGlyphRecordsOffset + baseGlyphRecords.length * 6;
        return new table_default.Table("COLR", [
          { name: "version", type: "USHORT", value: version },
          { name: "numBaseGlyphRecords", type: "USHORT", value: baseGlyphRecords.length },
          { name: "baseGlyphRecordsOffset", type: "ULONG", value: baseGlyphRecordsOffset },
          { name: "layerRecordsOffset", type: "ULONG", value: layerRecordsOffset },
          { name: "numLayerRecords", type: "USHORT", value: layerRecords.length },
          ...baseGlyphRecords.map((glyph, i) => [
            { name: "glyphID_" + i, type: "USHORT", value: glyph.glyphID },
            { name: "firstLayerIndex_" + i, type: "USHORT", value: glyph.firstLayerIndex },
            { name: "numLayers_" + i, type: "USHORT", value: glyph.numLayers }
          ]).flat(),
          ...layerRecords.map((layer, i) => [
            { name: "LayerGlyphID_" + i, type: "USHORT", value: layer.glyphID },
            { name: "paletteIndex_" + i, type: "USHORT", value: layer.paletteIndex }
          ]).flat()
        ]);
      }
      var colr_default = { parse: parseColrTable, make: makeColrTable };
      function makeFvarAxis(n3, axis) {
        return [
          { name: "tag_" + n3, type: "TAG", value: axis.tag },
          { name: "minValue_" + n3, type: "FIXED", value: axis.minValue << 16 },
          { name: "defaultValue_" + n3, type: "FIXED", value: axis.defaultValue << 16 },
          { name: "maxValue_" + n3, type: "FIXED", value: axis.maxValue << 16 },
          { name: "flags_" + n3, type: "USHORT", value: 0 },
          { name: "nameID_" + n3, type: "USHORT", value: axis.axisNameID }
        ];
      }
      function parseFvarAxis(data, start, names) {
        const axis = {};
        const p = new parse_default.Parser(data, start);
        axis.tag = p.parseTag();
        axis.minValue = p.parseFixed();
        axis.defaultValue = p.parseFixed();
        axis.maxValue = p.parseFixed();
        p.skip("uShort", 1);
        const axisNameID = p.parseUShort();
        axis.axisNameID = axisNameID;
        axis.name = getNameByID(names, axisNameID);
        return axis;
      }
      function makeFvarInstance(n3, inst, axes, optionalFields = {}) {
        const fields = [
          { name: "nameID_" + n3, type: "USHORT", value: inst.subfamilyNameID },
          { name: "flags_" + n3, type: "USHORT", value: 0 }
        ];
        for (let i = 0; i < axes.length; ++i) {
          const axisTag = axes[i].tag;
          fields.push({
            name: "axis_" + n3 + " " + axisTag,
            type: "FIXED",
            value: inst.coordinates[axisTag] << 16
          });
        }
        if (optionalFields && optionalFields.postScriptNameID) {
          fields.push({
            name: "postScriptNameID_",
            type: "USHORT",
            value: inst.postScriptNameID !== void 0 ? inst.postScriptNameID : 65535
          });
        }
        return fields;
      }
      function parseFvarInstance(data, start, axes, names, instanceSize) {
        const inst = {};
        const p = new parse_default.Parser(data, start);
        const subfamilyNameID = p.parseUShort();
        inst.subfamilyNameID = subfamilyNameID;
        inst.name = getNameByID(names, subfamilyNameID, [2, 17]);
        p.skip("uShort", 1);
        inst.coordinates = {};
        for (let i = 0; i < axes.length; ++i) {
          inst.coordinates[axes[i].tag] = p.parseFixed();
        }
        if (p.relativeOffset === instanceSize) {
          inst.postScriptNameID = void 0;
          inst.postScriptName = void 0;
          return inst;
        }
        const postScriptNameID = p.parseUShort();
        inst.postScriptNameID = postScriptNameID == 65535 ? void 0 : postScriptNameID;
        inst.postScriptName = inst.postScriptNameID !== void 0 ? getNameByID(names, postScriptNameID, [6]) : "";
        return inst;
      }
      function makeFvarTable(fvar, names) {
        const result = new table_default.Table("fvar", [
          { name: "version", type: "ULONG", value: 65536 },
          { name: "offsetToData", type: "USHORT", value: 0 },
          { name: "countSizePairs", type: "USHORT", value: 2 },
          { name: "axisCount", type: "USHORT", value: fvar.axes.length },
          { name: "axisSize", type: "USHORT", value: 20 },
          { name: "instanceCount", type: "USHORT", value: fvar.instances.length },
          { name: "instanceSize", type: "USHORT", value: 4 + fvar.axes.length * 4 }
        ]);
        result.offsetToData = result.sizeOf();
        for (let i = 0; i < fvar.axes.length; i++) {
          result.fields = result.fields.concat(makeFvarAxis(i, fvar.axes[i], names));
        }
        const optionalFields = {};
        for (let j = 0; j < fvar.instances.length; j++) {
          if (fvar.instances[j].postScriptNameID !== void 0) {
            result.instanceSize += 2;
            optionalFields.postScriptNameID = true;
            break;
          }
        }
        for (let j = 0; j < fvar.instances.length; j++) {
          result.fields = result.fields.concat(makeFvarInstance(
            j,
            fvar.instances[j],
            fvar.axes,
            optionalFields
          ));
        }
        return result;
      }
      function parseFvarTable(data, start, names) {
        const p = new parse_default.Parser(data, start);
        const tableVersion = p.parseULong();
        check_default.argument(tableVersion === 65536, "Unsupported fvar table version.");
        const offsetToData = p.parseOffset16();
        p.skip("uShort", 1);
        const axisCount = p.parseUShort();
        const axisSize = p.parseUShort();
        const instanceCount = p.parseUShort();
        const instanceSize = p.parseUShort();
        const axes = [];
        for (let i = 0; i < axisCount; i++) {
          axes.push(parseFvarAxis(data, start + offsetToData + i * axisSize, names));
        }
        const instances = [];
        const instanceStart = start + offsetToData + axisCount * axisSize;
        for (let j = 0; j < instanceCount; j++) {
          instances.push(parseFvarInstance(data, instanceStart + j * instanceSize, axes, names, instanceSize));
        }
        return { axes, instances };
      }
      var fvar_default = { make: makeFvarTable, parse: parseFvarTable };
      var axisRecordStruct = {
        tag: Parser.tag,
        nameID: Parser.uShort,
        ordering: Parser.uShort
      };
      var axisValueParsers = new Array(5);
      axisValueParsers[1] = function axisValueParser1() {
        return {
          axisIndex: this.parseUShort(),
          flags: this.parseUShort(),
          valueNameID: this.parseUShort(),
          value: this.parseFixed()
        };
      };
      axisValueParsers[2] = function axisValueParser2() {
        return {
          axisIndex: this.parseUShort(),
          flags: this.parseUShort(),
          valueNameID: this.parseUShort(),
          nominalValue: this.parseFixed(),
          rangeMinValue: this.parseFixed(),
          rangeMaxValue: this.parseFixed()
        };
      };
      axisValueParsers[3] = function axisValueParser3() {
        return {
          axisIndex: this.parseUShort(),
          flags: this.parseUShort(),
          valueNameID: this.parseUShort(),
          value: this.parseFixed(),
          linkedValue: this.parseFixed()
        };
      };
      axisValueParsers[4] = function axisValueParser4() {
        const axisCount = this.parseUShort();
        return {
          flags: this.parseUShort(),
          valueNameID: this.parseUShort(),
          axisValues: this.parseList(axisCount, function() {
            return {
              axisIndex: this.parseUShort(),
              value: this.parseFixed()
            };
          })
        };
      };
      function parseSTATAxisValue() {
        const valueTableFormat = this.parseUShort();
        const axisValueParser = axisValueParsers[valueTableFormat];
        const formatStub = {
          format: valueTableFormat
        };
        if (axisValueParser === void 0) {
          console.warn(`Unknown axis value table format ${valueTableFormat}`);
          return formatStub;
        }
        return Object.assign(formatStub, this.parseStruct(axisValueParser.bind(this)));
      }
      function parseSTATTable(data, start, fvar) {
        if (!start) {
          start = 0;
        }
        const p = new parse_default.Parser(data, start);
        const tableVersionMajor = p.parseUShort();
        const tableVersionMinor = p.parseUShort();
        if (tableVersionMajor !== 1) {
          console.warn(`Unsupported STAT table version ${tableVersionMajor}.${tableVersionMinor}`);
        }
        const version = [
          tableVersionMajor,
          tableVersionMinor
        ];
        const designAxisSize = p.parseUShort();
        const designAxisCount = p.parseUShort();
        const designAxesOffset = p.parseOffset32();
        const axisValueCount = p.parseUShort();
        const offsetToAxisValueOffsets = p.parseOffset32();
        const elidedFallbackNameID = tableVersionMajor > 1 || tableVersionMinor > 0 ? p.parseUShort() : void 0;
        if (fvar !== void 0) {
          check_default.argument(designAxisCount >= fvar.axes.length, "STAT axis count must be greater than or equal to fvar axis count");
        }
        if (axisValueCount > 0) {
          check_default.argument(designAxisCount >= 0, "STAT axis count must be greater than 0 if STAT axis value count is greater than 0");
        }
        const axes = [];
        for (let i = 0; i < designAxisCount; i++) {
          p.offset = start + designAxesOffset;
          p.relativeOffset = i * designAxisSize;
          axes.push(p.parseStruct(axisRecordStruct));
        }
        p.offset = start;
        p.relativeOffset = offsetToAxisValueOffsets;
        const valueOffsets = p.parseUShortList(axisValueCount);
        const values = [];
        for (let i = 0; i < axisValueCount; i++) {
          p.offset = start + offsetToAxisValueOffsets;
          p.relativeOffset = valueOffsets[i];
          values.push(parseSTATAxisValue.apply(p));
        }
        return {
          version,
          axes,
          values,
          elidedFallbackNameID
        };
      }
      var axisValueMakers = new Array(5);
      axisValueMakers[1] = function axisValueMaker1(n3, table) {
        return [
          { name: `format${n3}`, type: "USHORT", value: 1 },
          { name: `axisIndex${n3}`, type: "USHORT", value: table.axisIndex },
          { name: `flags${n3}`, type: "USHORT", value: table.flags },
          { name: `valueNameID${n3}`, type: "USHORT", value: table.valueNameID },
          { name: `value${n3}`, type: "FLOAT", value: table.value }
        ];
      };
      axisValueMakers[2] = function axisValueMaker2(n3, table) {
        return [
          { name: `format${n3}`, type: "USHORT", value: 2 },
          { name: `axisIndex${n3}`, type: "USHORT", value: table.axisIndex },
          { name: `flags${n3}`, type: "USHORT", value: table.flags },
          { name: `valueNameID${n3}`, type: "USHORT", value: table.valueNameID },
          { name: `nominalValue${n3}`, type: "FLOAT", value: table.nominalValue },
          { name: `rangeMinValue${n3}`, type: "FLOAT", value: table.rangeMinValue },
          { name: `rangeMaxValue${n3}`, type: "FLOAT", value: table.rangeMaxValue }
        ];
      };
      axisValueMakers[3] = function axisValueMaker3(n3, table) {
        return [
          { name: `format${n3}`, type: "USHORT", value: 3 },
          { name: `axisIndex${n3}`, type: "USHORT", value: table.axisIndex },
          { name: `flags${n3}`, type: "USHORT", value: table.flags },
          { name: `valueNameID${n3}`, type: "USHORT", value: table.valueNameID },
          { name: `value${n3}`, type: "FLOAT", value: table.value },
          { name: `linkedValue${n3}`, type: "FLOAT", value: table.linkedValue }
        ];
      };
      axisValueMakers[4] = function axisValueMaker4(n3, table) {
        let returnFields = [
          { name: `format${n3}`, type: "USHORT", value: 4 },
          { name: `axisCount${n3}`, type: "USHORT", value: table.axisValues.length },
          { name: `flags${n3}`, type: "USHORT", value: table.flags },
          { name: `valueNameID${n3}`, type: "USHORT", value: table.valueNameID }
        ];
        for (let i = 0; i < table.axisValues.length; i++) {
          returnFields = returnFields.concat([
            { name: `format${n3}axisIndex${i}`, type: "USHORT", value: table.axisValues[i].axisIndex },
            { name: `format${n3}value${i}`, type: "FLOAT", value: table.axisValues[i].value }
          ]);
        }
        return returnFields;
      };
      function makeSTATAxisRecord(n3, axis) {
        return new table_default.Record("axisRecord_" + n3, [
          { name: "axisTag_" + n3, type: "TAG", value: axis.tag },
          { name: "axisNameID_" + n3, type: "USHORT", value: axis.nameID },
          { name: "axisOrdering_" + n3, type: "USHORT", value: axis.ordering }
        ]);
      }
      function makeSTATValueTable(n3, tableData) {
        const valueTableFormat = tableData.format;
        const axisValueMaker = axisValueMakers[valueTableFormat];
        check_default.argument(axisValueMaker !== void 0, `Unknown axis value table format ${valueTableFormat}`);
        const fields = axisValueMaker(n3, tableData);
        return new table_default.Table("axisValueTable_" + n3, fields);
      }
      function makeSTATTable(STAT) {
        const result = new table_default.Table("STAT", [
          { name: "majorVersion", type: "USHORT", value: 1 },
          { name: "minorVersion", type: "USHORT", value: 2 },
          { name: "designAxisSize", type: "USHORT", value: 8 },
          { name: "designAxisCount", type: "USHORT", value: STAT.axes.length },
          { name: "designAxesOffset", type: "ULONG", value: 0 },
          { name: "axisValueCount", type: "USHORT", value: STAT.values.length },
          { name: "offsetToAxisValueOffsets", type: "ULONG", value: 0 },
          { name: "elidedFallbackNameID", type: "USHORT", value: STAT.elidedFallbackNameID }
        ]);
        result.designAxesOffset = result.offsetToAxisValueOffsets = result.sizeOf();
        for (let i = 0; i < STAT.axes.length; i++) {
          const axisRecord = makeSTATAxisRecord(i, STAT.axes[i]);
          result.offsetToAxisValueOffsets += axisRecord.sizeOf();
          result.fields = result.fields.concat(axisRecord.fields);
        }
        const axisValueOffsets = [];
        let axisValueTables = [];
        let axisValueTableOffset = STAT.values.length * 2;
        for (let j = 0; j < STAT.values.length; j++) {
          const axisValueTable = makeSTATValueTable(j, STAT.values[j]);
          axisValueOffsets.push({
            name: "offset_" + j,
            type: "USHORT",
            value: axisValueTableOffset
          });
          axisValueTableOffset += axisValueTable.sizeOf();
          axisValueTables = axisValueTables.concat(axisValueTable.fields);
        }
        result.fields = result.fields.concat(axisValueOffsets);
        result.fields = result.fields.concat(axisValueTables);
        return result;
      }
      var stat_default = { make: makeSTATTable, parse: parseSTATTable };
      function makeAvarAxisValueMap(n3, axisValueMap) {
        return new table_default.Record("axisValueMap_" + n3, [
          { name: "fromCoordinate_" + n3, type: "F2DOT14", value: axisValueMap.fromCoordinate },
          { name: "toCoordinate_" + n3, type: "F2DOT14", value: axisValueMap.toCoordinate }
        ]);
      }
      function makeAvarSegmentMap(n3, axis) {
        const returnTable = new table_default.Record("segmentMap_" + n3, [
          { name: "positionMapCount_" + n3, type: "USHORT", value: axis.axisValueMaps.length }
        ]);
        let axisValueMaps = [];
        for (let i = 0; i < axis.axisValueMaps.length; i++) {
          const valueMap = makeAvarAxisValueMap(`${n3}_${i}`, axis.axisValueMaps[i]);
          axisValueMaps = axisValueMaps.concat(valueMap.fields);
        }
        returnTable.fields = returnTable.fields.concat(axisValueMaps);
        return returnTable;
      }
      function makeAvarTable(avar, fvar) {
        check_default.argument(avar.axisSegmentMaps.length === fvar.axes.length, "avar axis count must correspond to fvar axis count");
        const result = new table_default.Table("avar", [
          { name: "majorVersion", type: "USHORT", value: 1 },
          { name: "minorVersion", type: "USHORT", value: 0 },
          { name: "reserved", type: "USHORT", value: 0 },
          { name: "axisCount", type: "USHORT", value: avar.axisSegmentMaps.length }
        ]);
        for (let i = 0; i < avar.axisSegmentMaps.length; i++) {
          const axisRecord = makeAvarSegmentMap(i, avar.axisSegmentMaps[i]);
          result.fields = result.fields.concat(axisRecord.fields);
        }
        return result;
      }
      function parseAvarTable(data, start, fvar) {
        if (!start) {
          start = 0;
        }
        const p = new Parser(data, start);
        const tableVersionMajor = p.parseUShort();
        const tableVersionMinor = p.parseUShort();
        if (tableVersionMajor !== 1) {
          console.warn(`Unsupported avar table version ${tableVersionMajor}.${tableVersionMinor}`);
        }
        p.skip("uShort", 1);
        const axisCount = p.parseUShort();
        check_default.argument(axisCount === fvar.axes.length, "avar axis count must correspond to fvar axis count");
        const axisSegmentMaps = [];
        for (let i = 0; i < axisCount; i++) {
          const axisValueMaps = [];
          const positionMapCount = p.parseUShort();
          for (let j = 0; j < positionMapCount; j++) {
            const fromCoordinate = p.parseF2Dot14();
            const toCoordinate = p.parseF2Dot14();
            axisValueMaps.push({
              fromCoordinate,
              toCoordinate
            });
          }
          axisSegmentMaps.push({
            axisValueMaps
          });
        }
        return {
          version: [tableVersionMajor, tableVersionMinor],
          axisSegmentMaps
        };
      }
      var avar_default = { make: makeAvarTable, parse: parseAvarTable };
      function parseCvarTable(data, start, fvar, cvt) {
        const p = new parse_default.Parser(data, start);
        const cvtVariations = p.parseTupleVariationStore(
          p.relativeOffset,
          fvar.axes.length,
          "cvar",
          cvt
        );
        const tableVersionMajor = p.parseUShort();
        const tableVersionMinor = p.parseUShort();
        if (tableVersionMajor !== 1) {
          console.warn(`Unsupported cvar table version ${tableVersionMajor}.${tableVersionMinor}`);
        }
        return {
          version: [tableVersionMajor, tableVersionMinor],
          ...cvtVariations
        };
      }
      function makeCvarTable() {
        console.warn("Writing of cvar tables is not yet supported.");
      }
      var cvar_default = { make: makeCvarTable, parse: parseCvarTable };
      function parseGvarTable(data, start, fvar, glyphs2) {
        const p = new parse_default.Parser(data, start);
        const tableVersionMajor = p.parseUShort();
        const tableVersionMinor = p.parseUShort();
        if (tableVersionMajor !== 1) {
          console.warn(`Unsupported gvar table version ${tableVersionMajor}.${tableVersionMinor}`);
        }
        const axisCount = p.parseUShort();
        if (axisCount !== fvar.axes.length) {
          console.warn(`axisCount ${axisCount} in gvar table does not match the number of axes ${fvar.axes.length} in the fvar table!`);
        }
        const sharedTupleCount = p.parseUShort();
        const sharedTuples = p.parsePointer32(function() {
          return this.parseTupleRecords(sharedTupleCount, axisCount);
        });
        const glyphVariations = p.parseTupleVariationStoreList(axisCount, "gvar", glyphs2);
        return {
          version: [tableVersionMajor, tableVersionMinor],
          sharedTuples,
          glyphVariations
        };
      }
      function makeGvarTable() {
        console.warn("Writing of gvar tables is not yet supported.");
      }
      var gvar_default = { make: makeGvarTable, parse: parseGvarTable };
      function parseGaspTable(data, start) {
        const gasp = {};
        const p = new parse_default.Parser(data, start);
        gasp.version = p.parseUShort();
        check_default.argument(gasp.version <= 1, "Unsupported gasp table version.");
        gasp.numRanges = p.parseUShort();
        gasp.gaspRanges = [];
        for (let i = 0; i < gasp.numRanges; i++) {
          gasp.gaspRanges[i] = {
            rangeMaxPPEM: p.parseUShort(),
            rangeGaspBehavior: p.parseUShort()
          };
        }
        return gasp;
      }
      function makeGaspTable(gasp) {
        const result = new table_default.Table("gasp", [
          { name: "version", type: "USHORT", value: 1 },
          { name: "numRanges", type: "USHORT", value: gasp.numRanges }
        ]);
        for (let i in gasp.gaspRanges) {
          result.fields.push({ name: "rangeMaxPPEM", type: "USHORT", value: gasp.gaspRanges[i].rangeMaxPPEM });
          result.fields.push({ name: "rangeGaspBehavior", type: "USHORT", value: gasp.gaspRanges[i].rangeGaspBehavior });
        }
        return result;
      }
      var gasp_default = { parse: parseGaspTable, make: makeGaspTable };
      function parseSvgTable(data, offset) {
        const svgTable = /* @__PURE__ */ new Map();
        const buf = data.buffer;
        const p = new Parser(data, offset);
        const version = p.parseUShort();
        if (version !== 0) return svgTable;
        p.relativeOffset = p.parseOffset32();
        const svgDocumentListOffset = data.byteOffset + offset + p.relativeOffset;
        const numEntries = p.parseUShort();
        const svgDocMap = /* @__PURE__ */ new Map();
        for (let i = 0; i < numEntries; i++) {
          const startGlyphID = p.parseUShort();
          const endGlyphID = p.parseUShort();
          const svgDocOffset = svgDocumentListOffset + p.parseOffset32();
          const svgDocLength = p.parseULong();
          let svgDoc = svgDocMap.get(svgDocOffset);
          if (svgDoc === void 0) {
            svgDoc = new Uint8Array(buf, svgDocOffset, svgDocLength);
            svgDocMap.set(svgDocOffset, svgDoc);
          }
          for (let i2 = startGlyphID; i2 <= endGlyphID; i2++) {
            svgTable.set(i2, svgDoc);
          }
        }
        return svgTable;
      }
      function makeSvgTable(svgTable) {
        const glyphIds = Array.from(svgTable.keys()).sort();
        const documentRecords = [];
        const documentBuffers = [];
        const documentOffsets = /* @__PURE__ */ new Map();
        let nextSvgDocOffset = 0;
        let record = { endGlyphID: null };
        for (let i = 0, l = glyphIds.length; i < l; i++) {
          const glyphId = glyphIds[i];
          const svgDoc = svgTable.get(glyphId);
          let svgDocOffset = documentOffsets.get(svgDoc);
          if (svgDocOffset === void 0) {
            svgDocOffset = nextSvgDocOffset;
            documentBuffers.push(svgDoc);
            documentOffsets.set(svgDoc, svgDocOffset);
            nextSvgDocOffset += svgDoc.byteLength;
          }
          if (glyphId - 1 === record.endGlyphID && svgDocOffset === record.svgDocOffset) {
            record.endGlyphID = glyphId;
          } else {
            record = {
              startGlyphID: glyphId,
              endGlyphID: glyphId,
              svgDocOffset,
              svgDocLength: svgDoc.byteLength
            };
            documentRecords.push(record);
          }
        }
        const numEntries = documentRecords.length;
        const numDocuments = documentBuffers.length;
        const documentsOffset = 2 + numEntries * (2 + 2 + 4 + 4);
        const fields = new Array(3 + 1 + numEntries * 4 + numDocuments);
        let fieldIndex = 0;
        fields[fieldIndex++] = { name: "version", type: "USHORT", value: 0 };
        fields[fieldIndex++] = { name: "svgDocumentListOffset", type: "ULONG", value: 2 + 4 + 4 };
        fields[fieldIndex++] = { name: "reserved", type: "ULONG", value: 0 };
        fields[fieldIndex++] = { name: "numEntries", type: "USHORT", value: numEntries };
        for (let i = 0; i < numEntries; i++) {
          const namePrefix = "documentRecord_" + i;
          const { startGlyphID, endGlyphID, svgDocOffset, svgDocLength } = documentRecords[i];
          fields[fieldIndex++] = { name: namePrefix + "_startGlyphID", type: "USHORT", value: startGlyphID };
          fields[fieldIndex++] = { name: namePrefix + "_endGlyphID", type: "USHORT", value: endGlyphID };
          fields[fieldIndex++] = { name: namePrefix + "_svgDocOffset", type: "ULONG", value: documentsOffset + svgDocOffset };
          fields[fieldIndex++] = { name: namePrefix + "_svgDocLength", type: "ULONG", value: svgDocLength };
        }
        for (let i = 0; i < numDocuments; i++) {
          fields[fieldIndex++] = { name: "svgDoc_" + i, type: "LITERAL", value: documentBuffers[i] };
        }
        return new table_default.Table("SVG ", fields);
      }
      var svg_default = {
        make: makeSvgTable,
        parse: parseSvgTable
      };
      function log2(v) {
        return Math.log(v) / Math.log(2) | 0;
      }
      function computeCheckSum(bytes) {
        while (bytes.length % 4 !== 0) {
          bytes.push(0);
        }
        let sum = 0;
        for (let i = 0; i < bytes.length; i += 4) {
          sum += (bytes[i] << 24) + (bytes[i + 1] << 16) + (bytes[i + 2] << 8) + bytes[i + 3];
        }
        sum %= Math.pow(2, 32);
        return sum;
      }
      function makeTableRecord(tag, checkSum, offset, length) {
        return new table_default.Record("Table Record", [
          { name: "tag", type: "TAG", value: tag !== void 0 ? tag : "" },
          { name: "checkSum", type: "ULONG", value: checkSum !== void 0 ? checkSum : 0 },
          { name: "offset", type: "ULONG", value: offset !== void 0 ? offset : 0 },
          { name: "length", type: "ULONG", value: length !== void 0 ? length : 0 }
        ]);
      }
      function makeSfntTable(tables) {
        const sfnt = new table_default.Table("sfnt", [
          { name: "version", type: "TAG", value: "OTTO" },
          { name: "numTables", type: "USHORT", value: 0 },
          { name: "searchRange", type: "USHORT", value: 0 },
          { name: "entrySelector", type: "USHORT", value: 0 },
          { name: "rangeShift", type: "USHORT", value: 0 }
        ]);
        sfnt.tables = tables;
        sfnt.numTables = tables.length;
        const highestPowerOf2 = Math.pow(2, log2(sfnt.numTables));
        sfnt.searchRange = 16 * highestPowerOf2;
        sfnt.entrySelector = log2(highestPowerOf2);
        sfnt.rangeShift = sfnt.numTables * 16 - sfnt.searchRange;
        const recordFields = [];
        const tableFields = [];
        let offset = sfnt.sizeOf() + makeTableRecord().sizeOf() * sfnt.numTables;
        while (offset % 4 !== 0) {
          offset += 1;
          tableFields.push({ name: "padding", type: "BYTE", value: 0 });
        }
        for (let i = 0; i < tables.length; i += 1) {
          const t = tables[i];
          check_default.argument(t.tableName.length === 4, "Table name" + t.tableName + " is invalid.");
          const tableLength = t.sizeOf();
          const tableRecord = makeTableRecord(t.tableName, computeCheckSum(t.encode()), offset, tableLength);
          recordFields.push({ name: tableRecord.tag + " Table Record", type: "RECORD", value: tableRecord });
          tableFields.push({ name: t.tableName + " table", type: "RECORD", value: t });
          offset += tableLength;
          check_default.argument(!isNaN(offset), "Something went wrong calculating the offset.");
          while (offset % 4 !== 0) {
            offset += 1;
            tableFields.push({ name: "padding", type: "BYTE", value: 0 });
          }
        }
        recordFields.sort(function(r1, r2) {
          if (r1.value.tag > r2.value.tag) {
            return 1;
          } else {
            return -1;
          }
        });
        sfnt.fields = sfnt.fields.concat(recordFields);
        sfnt.fields = sfnt.fields.concat(tableFields);
        return sfnt;
      }
      function metricsForChar(font4, chars, notFoundMetrics) {
        for (let i = 0; i < chars.length; i += 1) {
          const glyphIndex = font4.charToGlyphIndex(chars[i]);
          if (glyphIndex > 0) {
            const glyph = font4.glyphs.get(glyphIndex);
            return glyph.getMetrics();
          }
        }
        return notFoundMetrics;
      }
      function average(vs) {
        let sum = 0;
        for (let i = 0; i < vs.length; i += 1) {
          sum += vs[i];
        }
        return sum / vs.length;
      }
      function fontToSfntTable(font4) {
        const xMins = [];
        const yMins = [];
        const xMaxs = [];
        const yMaxs = [];
        const advanceWidths = [];
        const leftSideBearings = [];
        const rightSideBearings = [];
        let firstCharIndex;
        let lastCharIndex = 0;
        let ulUnicodeRange1 = 0;
        let ulUnicodeRange2 = 0;
        let ulUnicodeRange3 = 0;
        let ulUnicodeRange4 = 0;
        for (let i = 0; i < font4.glyphs.length; i += 1) {
          const glyph = font4.glyphs.get(i);
          const unicode = glyph.unicode | 0;
          if (isNaN(glyph.advanceWidth)) {
            throw new Error("Glyph " + glyph.name + " (" + i + "): advanceWidth is not a number.");
          }
          if (firstCharIndex > unicode || firstCharIndex === void 0) {
            if (unicode > 0) {
              firstCharIndex = unicode;
            }
          }
          if (lastCharIndex < unicode) {
            lastCharIndex = unicode;
          }
          const position = os2_default.getUnicodeRange(unicode);
          if (position < 32) {
            ulUnicodeRange1 |= 1 << position;
          } else if (position < 64) {
            ulUnicodeRange2 |= 1 << position - 32;
          } else if (position < 96) {
            ulUnicodeRange3 |= 1 << position - 64;
          } else if (position < 123) {
            ulUnicodeRange4 |= 1 << position - 96;
          } else {
            throw new Error("Unicode ranges bits > 123 are reserved for internal usage");
          }
          if (glyph.name === ".notdef") continue;
          const metrics = glyph.getMetrics();
          xMins.push(metrics.xMin);
          yMins.push(metrics.yMin);
          xMaxs.push(metrics.xMax);
          yMaxs.push(metrics.yMax);
          leftSideBearings.push(metrics.leftSideBearing);
          rightSideBearings.push(metrics.rightSideBearing);
          advanceWidths.push(glyph.advanceWidth);
        }
        const globals = {
          xMin: Math.min.apply(null, xMins),
          yMin: Math.min.apply(null, yMins),
          xMax: Math.max.apply(null, xMaxs),
          yMax: Math.max.apply(null, yMaxs),
          advanceWidthMax: Math.max.apply(null, advanceWidths),
          advanceWidthAvg: average(advanceWidths),
          minLeftSideBearing: Math.min.apply(null, leftSideBearings),
          maxLeftSideBearing: Math.max.apply(null, leftSideBearings),
          minRightSideBearing: Math.min.apply(null, rightSideBearings)
        };
        globals.ascender = font4.ascender;
        globals.descender = font4.descender;
        let macStyle = 0;
        if (font4.weightClass >= 600) {
          macStyle |= font4.macStyleValues.BOLD;
        }
        if (font4.italicAngle < 0) {
          macStyle |= font4.macStyleValues.ITALIC;
        }
        const headTable = head_default.make({
          flags: 3,
          // 00000011 (baseline for font at y=0; left sidebearing point at x=0)
          unitsPerEm: font4.unitsPerEm,
          xMin: globals.xMin,
          yMin: globals.yMin,
          xMax: globals.xMax,
          yMax: globals.yMax,
          lowestRecPPEM: 3,
          macStyle,
          createdTimestamp: font4.createdTimestamp
        });
        const hheaTable = hhea_default.make({
          ascender: globals.ascender,
          descender: globals.descender,
          advanceWidthMax: globals.advanceWidthMax,
          minLeftSideBearing: globals.minLeftSideBearing,
          minRightSideBearing: globals.minRightSideBearing,
          xMaxExtent: globals.maxLeftSideBearing + (globals.xMax - globals.xMin),
          numberOfHMetrics: font4.glyphs.length
        });
        const maxpTable = maxp_default.make(font4.glyphs.length);
        const os2Table = os2_default.make(Object.assign({
          xAvgCharWidth: Math.round(globals.advanceWidthAvg),
          usFirstCharIndex: firstCharIndex,
          usLastCharIndex: lastCharIndex,
          ulUnicodeRange1,
          ulUnicodeRange2,
          ulUnicodeRange3,
          ulUnicodeRange4,
          // See http://typophile.com/node/13081 for more info on vertical metrics.
          // We get metrics for typical characters (such as "x" for xHeight).
          // We provide some fallback characters if characters are unavailable: their
          // ordering was chosen experimentally.
          sTypoAscender: globals.ascender,
          sTypoDescender: globals.descender,
          sTypoLineGap: 0,
          usWinAscent: globals.yMax,
          usWinDescent: Math.abs(globals.yMin),
          ulCodePageRange1: 1,
          // FIXME: hard-code Latin 1 support for now
          sxHeight: metricsForChar(font4, "xyvw", { yMax: Math.round(globals.ascender / 2) }).yMax,
          sCapHeight: metricsForChar(font4, "HIKLEFJMNTZBDPRAGOQSUVWXY", globals).yMax,
          usDefaultChar: font4.hasChar(" ") ? 32 : 0,
          // Use space as the default character, if available.
          usBreakChar: font4.hasChar(" ") ? 32 : 0
          // Use space as the break character, if available.
        }, font4.tables.os2));
        const hmtxTable = hmtx_default.make(font4.glyphs);
        const cmapTable = cmap_default.make(font4.glyphs);
        const englishFamilyName = font4.getEnglishName("fontFamily");
        const englishStyleName = font4.getEnglishName("fontSubfamily");
        const englishFullName = englishFamilyName + " " + englishStyleName;
        let postScriptName = font4.getEnglishName("postScriptName");
        if (!postScriptName) {
          postScriptName = englishFamilyName.replace(/\s/g, "") + "-" + englishStyleName;
        }
        const names = {};
        for (let n3 in font4.names) {
          names[n3] = font4.names[n3];
        }
        names.unicode = names.unicode || {};
        names.macintosh = names.macintosh || {};
        names.windows = names.windows || {};
        const fontNamesUnicode = font4.names.unicode || {};
        const fontNamesMacintosh = font4.names.macintosh || {};
        const fontNamesWindows = font4.names.windows || {};
        for (const platform in names) {
          names[platform] = names[platform] || {};
          if (!names[platform].uniqueID) {
            const manufacturer = font4.getEnglishName("manufacturer") || "";
            names[platform].uniqueID = { en: `${manufacturer}: ${englishFullName}` };
          }
          if (!names[platform].postScriptName) {
            names[platform].postScriptName = { en: postScriptName };
          }
        }
        if (!names.unicode.preferredFamily) {
          names.unicode.preferredFamily = fontNamesUnicode.fontFamily || fontNamesMacintosh.fontFamily || fontNamesWindows.fontFamily;
        }
        if (!names.macintosh.preferredFamily) {
          names.macintosh.preferredFamily = fontNamesMacintosh.fontFamily || fontNamesUnicode.fontFamily || fontNamesWindows.fontFamily;
        }
        if (!names.windows.preferredFamily) {
          names.windows.preferredFamily = fontNamesWindows.fontFamily || fontNamesUnicode.fontFamily || fontNamesMacintosh.fontFamily;
        }
        if (!names.unicode.preferredSubfamily) {
          names.unicode.preferredSubfamily = fontNamesUnicode.fontSubfamily || fontNamesMacintosh.fontSubfamily || fontNamesWindows.fontSubfamily;
        }
        if (!names.macintosh.preferredSubfamily) {
          names.macintosh.preferredSubfamily = fontNamesMacintosh.fontSubfamily || fontNamesUnicode.fontSubfamily || fontNamesWindows.fontSubfamily;
        }
        if (!names.windows.preferredSubfamily) {
          names.windows.preferredSubfamily = fontNamesWindows.fontSubfamily || fontNamesUnicode.fontSubfamily || fontNamesMacintosh.fontSubfamily;
        }
        const languageTags = [];
        const nameTable = name_default.make(names, languageTags);
        const ltagTable = languageTags.length > 0 ? ltag_default.make(languageTags) : void 0;
        const postTable = post_default.make(font4);
        const cffTable = cff_default.make(font4.glyphs, {
          version: font4.getEnglishName("version"),
          fullName: englishFullName,
          familyName: englishFamilyName,
          weightName: englishStyleName,
          postScriptName,
          unitsPerEm: font4.unitsPerEm,
          fontBBox: [0, globals.yMin, globals.ascender, globals.advanceWidthMax],
          topDict: font4.tables.cff && font4.tables.cff.topDict || {}
        });
        const metaTable = font4.metas && Object.keys(font4.metas).length > 0 ? meta_default.make(font4.metas) : void 0;
        const tables = [headTable, hheaTable, maxpTable, os2Table, nameTable, cmapTable, postTable, cffTable, hmtxTable];
        if (ltagTable) {
          tables.push(ltagTable);
        }
        const optionalTables = {
          gsub: gsub_default,
          cpal: cpal_default,
          colr: colr_default,
          stat: stat_default,
          avar: avar_default,
          cvar: cvar_default,
          fvar: fvar_default,
          gvar: gvar_default,
          gasp: gasp_default,
          svg: svg_default
        };
        const optionalTableArgs = {
          avar: [font4.tables.fvar],
          fvar: [font4.names]
        };
        for (let tableName in optionalTables) {
          const table = font4.tables[tableName];
          if (table) {
            const tableData = optionalTables[tableName].make.call(font4, table, ...optionalTableArgs[tableName] || []);
            if (tableData) {
              tables.push(tableData);
            }
          }
        }
        if (metaTable) {
          tables.push(metaTable);
        }
        const sfntTable = makeSfntTable(tables);
        const bytes = sfntTable.encode();
        const checkSum = computeCheckSum(bytes);
        const tableFields = sfntTable.fields;
        let checkSumAdjusted = false;
        for (let i = 0; i < tableFields.length; i += 1) {
          if (tableFields[i].name === "head table") {
            tableFields[i].value.checkSumAdjustment = 2981146554 - checkSum;
            checkSumAdjusted = true;
            break;
          }
        }
        if (!checkSumAdjusted) {
          throw new Error("Could not find head table with checkSum to adjust.");
        }
        return sfntTable;
      }
      var sfnt_default = { make: makeSfntTable, fontToTable: fontToSfntTable, computeCheckSum };
      function searchTag(arr, tag) {
        let imin = 0;
        let imax = arr.length - 1;
        while (imin <= imax) {
          const imid = imin + imax >>> 1;
          const val = arr[imid].tag;
          if (val === tag) {
            return imid;
          } else if (val < tag) {
            imin = imid + 1;
          } else {
            imax = imid - 1;
          }
        }
        return -imin - 1;
      }
      function binSearch(arr, value) {
        let imin = 0;
        let imax = arr.length - 1;
        while (imin <= imax) {
          const imid = imin + imax >>> 1;
          const val = arr[imid];
          if (val === value) {
            return imid;
          } else if (val < value) {
            imin = imid + 1;
          } else {
            imax = imid - 1;
          }
        }
        return -imin - 1;
      }
      function searchRange(ranges, value) {
        let range;
        let imin = 0;
        let imax = ranges.length - 1;
        while (imin <= imax) {
          const imid = imin + imax >>> 1;
          range = ranges[imid];
          const start = range.start;
          if (start === value) {
            return range;
          } else if (start < value) {
            imin = imid + 1;
          } else {
            imax = imid - 1;
          }
        }
        if (imin > 0) {
          range = ranges[imin - 1];
          if (value > range.end) return 0;
          return range;
        }
      }
      function Layout(font4, tableName) {
        this.font = font4;
        this.tableName = tableName;
      }
      Layout.prototype = {
        /**
         * Binary search an object by "tag" property
         * @instance
         * @function searchTag
         * @memberof opentype.Layout
         * @param  {Array} arr
         * @param  {string} tag
         * @return {number}
         */
        searchTag,
        /**
         * Binary search in a list of numbers
         * @instance
         * @function binSearch
         * @memberof opentype.Layout
         * @param  {Array} arr
         * @param  {number} value
         * @return {number}
         */
        binSearch,
        /**
         * Get or create the Layout table (GSUB, GPOS etc).
         * @param  {boolean} create - Whether to create a new one.
         * @return {Object} The GSUB or GPOS table.
         */
        getTable: function(create) {
          let layout2 = this.font.tables[this.tableName];
          if (!layout2 && create) {
            layout2 = this.font.tables[this.tableName] = this.createDefaultTable();
          }
          return layout2;
        },
        /**
         * Returns all scripts in the substitution table.
         * @instance
         * @return {Array}
         */
        getScriptNames: function() {
          let layout2 = this.getTable();
          if (!layout2) {
            return [];
          }
          return layout2.scripts.map(function(script) {
            return script.tag;
          });
        },
        /**
         * Returns the best bet for a script name.
         * Returns 'DFLT' if it exists.
         * If not, returns 'latn' if it exists.
         * If neither exist, returns undefined.
         */
        getDefaultScriptName: function() {
          let layout2 = this.getTable();
          if (!layout2) {
            return;
          }
          let hasLatn = false;
          for (let i = 0; i < layout2.scripts.length; i++) {
            const name = layout2.scripts[i].tag;
            if (name === "DFLT") return name;
            if (name === "latn") hasLatn = true;
          }
          if (hasLatn) return "latn";
        },
        /**
         * Returns all LangSysRecords in the given script.
         * @instance
         * @param {string} [script='DFLT']
         * @param {boolean} create - forces the creation of this script table if it doesn't exist.
         * @return {Object} An object with tag and script properties.
         */
        getScriptTable: function(script, create) {
          const layout2 = this.getTable(create);
          if (layout2) {
            script = script || "DFLT";
            const scripts = layout2.scripts;
            const pos = searchTag(layout2.scripts, script);
            if (pos >= 0) {
              return scripts[pos].script;
            } else if (create) {
              const scr = {
                tag: script,
                script: {
                  defaultLangSys: { reserved: 0, reqFeatureIndex: 65535, featureIndexes: [] },
                  langSysRecords: []
                }
              };
              scripts.splice(-1 - pos, 0, scr);
              return scr.script;
            }
          }
        },
        /**
         * Returns a language system table
         * @instance
         * @param {string} [script='DFLT']
         * @param {string} [language='dlft']
         * @param {boolean} create - forces the creation of this langSysTable if it doesn't exist.
         * @return {Object}
         */
        getLangSysTable: function(script, language, create) {
          const scriptTable = this.getScriptTable(script, create);
          if (scriptTable) {
            if (!language || language === "dflt" || language === "DFLT") {
              return scriptTable.defaultLangSys;
            }
            const pos = searchTag(scriptTable.langSysRecords, language);
            if (pos >= 0) {
              return scriptTable.langSysRecords[pos].langSys;
            } else if (create) {
              const langSysRecord = {
                tag: language,
                langSys: { reserved: 0, reqFeatureIndex: 65535, featureIndexes: [] }
              };
              scriptTable.langSysRecords.splice(-1 - pos, 0, langSysRecord);
              return langSysRecord.langSys;
            }
          }
        },
        /**
         * Get a specific feature table.
         * @instance
         * @param {string} [script='DFLT']
         * @param {string} [language='dlft']
         * @param {string} feature - One of the codes listed at https://www.microsoft.com/typography/OTSPEC/featurelist.htm
         * @param {boolean} create - forces the creation of the feature table if it doesn't exist.
         * @return {Object}
         */
        getFeatureTable: function(script, language, feature, create) {
          const langSysTable2 = this.getLangSysTable(script, language, create);
          if (langSysTable2) {
            let featureRecord;
            const featIndexes = langSysTable2.featureIndexes;
            const allFeatures = this.font.tables[this.tableName].features;
            for (let i = 0; i < featIndexes.length; i++) {
              featureRecord = allFeatures[featIndexes[i]];
              if (featureRecord.tag === feature) {
                return featureRecord.feature;
              }
            }
            if (create) {
              const index = allFeatures.length;
              check_default.assert(index === 0 || feature >= allFeatures[index - 1].tag, "Features must be added in alphabetical order.");
              featureRecord = {
                tag: feature,
                feature: { params: 0, lookupListIndexes: [] }
              };
              allFeatures.push(featureRecord);
              featIndexes.push(index);
              return featureRecord.feature;
            }
          }
        },
        /**
         * Get the lookup tables of a given type for a script/language/feature.
         * @instance
         * @param {string} [script='DFLT']
         * @param {string} [language='dlft']
         * @param {string} feature - 4-letter feature code
         * @param {number} lookupType - 1 to 9
         * @param {boolean} create - forces the creation of the lookup table if it doesn't exist, with no subtables.
         * @return {Object[]}
         */
        getLookupTables: function(script, language, feature, lookupType, create) {
          const featureTable = this.getFeatureTable(script, language, feature, create);
          const tables = [];
          if (featureTable) {
            let lookupTable;
            const lookupListIndexes = featureTable.lookupListIndexes;
            const allLookups = this.font.tables[this.tableName].lookups;
            for (let i = 0; i < lookupListIndexes.length; i++) {
              lookupTable = allLookups[lookupListIndexes[i]];
              if (lookupTable.lookupType === lookupType) {
                tables.push(lookupTable);
              }
            }
            if (tables.length === 0 && create) {
              lookupTable = {
                lookupType,
                lookupFlag: 0,
                subtables: [],
                markFilteringSet: void 0
              };
              const index = allLookups.length;
              allLookups.push(lookupTable);
              lookupListIndexes.push(index);
              return [lookupTable];
            }
          }
          return tables;
        },
        /**
         * Find a glyph in a class definition table
         * https://docs.microsoft.com/en-us/typography/opentype/spec/chapter2#class-definition-table
         * @param {object} classDefTable - an OpenType Layout class definition table
         * @param {number} glyphIndex - the index of the glyph to find
         * @returns {number} -1 if not found
         */
        getGlyphClass: function(classDefTable, glyphIndex) {
          switch (classDefTable.format) {
            case 1: {
              if (classDefTable.startGlyph <= glyphIndex && glyphIndex < classDefTable.startGlyph + classDefTable.classes.length) {
                return classDefTable.classes[glyphIndex - classDefTable.startGlyph];
              }
              return 0;
            }
            case 2: {
              const range = searchRange(classDefTable.ranges, glyphIndex);
              return range ? range.classId : 0;
            }
          }
        },
        /**
         * Find a glyph in a coverage table
         * https://docs.microsoft.com/en-us/typography/opentype/spec/chapter2#coverage-table
         * @param {object} coverageTable - an OpenType Layout coverage table
         * @param {number} glyphIndex - the index of the glyph to find
         * @returns {number} -1 if not found
         */
        getCoverageIndex: function(coverageTable, glyphIndex) {
          switch (coverageTable.format) {
            case 1: {
              const index = binSearch(coverageTable.glyphs, glyphIndex);
              return index >= 0 ? index : -1;
            }
            case 2: {
              const range = searchRange(coverageTable.ranges, glyphIndex);
              return range ? range.index + glyphIndex - range.start : -1;
            }
          }
        },
        /**
         * Returns the list of glyph indexes of a coverage table.
         * Format 1: the list is stored raw
         * Format 2: compact list as range records.
         * @instance
         * @param  {Object} coverageTable
         * @return {Array}
         */
        expandCoverage: function(coverageTable) {
          if (coverageTable.format === 1) {
            return coverageTable.glyphs;
          } else {
            const glyphs2 = [];
            const ranges = coverageTable.ranges;
            for (let i = 0; i < ranges.length; i++) {
              const range = ranges[i];
              const start = range.start;
              const end = range.end;
              for (let j = start; j <= end; j++) {
                glyphs2.push(j);
              }
            }
            return glyphs2;
          }
        }
      };
      var layout_default = Layout;
      function Position(font4) {
        layout_default.call(this, font4, "gpos");
      }
      Position.prototype = layout_default.prototype;
      Position.prototype.init = function() {
        const script = this.getDefaultScriptName();
        this.defaultKerningTables = this.getKerningTables(script);
      };
      Position.prototype.getKerningValue = function(kerningLookups, leftIndex, rightIndex) {
        for (let i = 0; i < kerningLookups.length; i++) {
          const subtables = kerningLookups[i].subtables;
          for (let j = 0; j < subtables.length; j++) {
            const subtable = subtables[j];
            const covIndex = this.getCoverageIndex(subtable.coverage, leftIndex);
            if (covIndex < 0) continue;
            switch (subtable.posFormat) {
              case 1: {
                let pairSet = subtable.pairSets[covIndex];
                for (let k2 = 0; k2 < pairSet.length; k2++) {
                  let pair = pairSet[k2];
                  if (pair.secondGlyph === rightIndex) {
                    return pair.value1 && pair.value1.xAdvance || 0;
                  }
                }
                break;
              }
              case 2: {
                const class1 = this.getGlyphClass(subtable.classDef1, leftIndex);
                const class2 = this.getGlyphClass(subtable.classDef2, rightIndex);
                const pair = subtable.classRecords[class1][class2];
                return pair.value1 && pair.value1.xAdvance || 0;
              }
            }
          }
        }
        return 0;
      };
      Position.prototype.getKerningTables = function(script, language) {
        if (this.font.tables.gpos) {
          return this.getLookupTables(script, language, "kern", 2);
        }
      };
      var position_default = Position;
      function arraysEqual(ar1, ar2) {
        const n3 = ar1.length;
        if (n3 !== ar2.length) {
          return false;
        }
        for (let i = 0; i < n3; i++) {
          if (ar1[i] !== ar2[i]) {
            return false;
          }
        }
        return true;
      }
      function binarySearch(array, key, value) {
        let low = 0, high = array.length - 1;
        let result = null;
        while (low <= high) {
          const mid = Math.floor((low + high) / 2);
          const record = array[mid];
          const recordValue = record[key];
          if (recordValue < value) {
            low = mid + 1;
          } else if (recordValue > value) {
            high = mid - 1;
          } else {
            result = record;
            break;
          }
        }
        return result;
      }
      function binarySearchIndex(array, key, value) {
        let low = 0, high = array.length - 1;
        while (low <= high) {
          const mid = Math.floor((low + high) / 2);
          const element = array[mid];
          if (element[key] < value) {
            low = mid + 1;
          } else if (element[key] > value) {
            high = mid - 1;
          } else {
            return mid;
          }
        }
        return -1;
      }
      function binarySearchInsert(array, key, value) {
        let low = 0, high = array.length;
        const compare = (a, b) => a[key] - b[key];
        while (low < high) {
          const mid = low + high >>> 1;
          if (compare(array[mid], value) < 0) low = mid + 1;
          else high = mid;
        }
        array.splice(low, 0, value);
        return low;
      }
      function isGzip(buf) {
        return buf[0] === 31 && buf[1] === 139 && buf[2] === 8;
      }
      function unGzip(gzip) {
        const data = new DataView(gzip.buffer, gzip.byteOffset, gzip.byteLength);
        let start = 10;
        const end = gzip.byteLength - 8;
        const flg = data.getInt8(3);
        if (flg & 4) {
          start += 2 + data.getUint16(start, true);
        }
        if (flg & 8) {
          while (start < end) if (gzip[start++] === 0) break;
        }
        if (flg & 16) {
          while (start < end) if (gzip[start++] === 0) break;
        }
        if (flg & 2) {
          start += 2;
        }
        if (start >= end) throw new Error("Can't find compressed blocks");
        const isize = data.getUint32(data.byteLength - 4, true);
        return tinf_uncompress(gzip.subarray(start, end), new Uint8Array(isize));
      }
      function copyPoint(p) {
        return {
          x: p.x,
          y: p.y,
          onCurve: p.onCurve,
          lastPointOfContour: p.lastPointOfContour
        };
      }
      function copyComponent(c2) {
        return {
          glyphIndex: c2.glyphIndex,
          xScale: c2.xScale,
          scale01: c2.scale01,
          scale10: c2.scale10,
          yScale: c2.yScale,
          dx: c2.dx,
          dy: c2.dy
        };
      }
      function Substitution(font4) {
        layout_default.call(this, font4, "gsub");
      }
      function getSubstFormat(lookupTable, format, defaultSubtable) {
        const subtables = lookupTable.subtables;
        for (let i = 0; i < subtables.length; i++) {
          const subtable = subtables[i];
          if (subtable.substFormat === format) {
            return subtable;
          }
        }
        if (defaultSubtable) {
          subtables.push(defaultSubtable);
          return defaultSubtable;
        }
        return void 0;
      }
      Substitution.prototype = layout_default.prototype;
      Substitution.prototype.createDefaultTable = function() {
        return {
          version: 1,
          scripts: [{
            tag: "DFLT",
            script: {
              defaultLangSys: { reserved: 0, reqFeatureIndex: 65535, featureIndexes: [] },
              langSysRecords: []
            }
          }],
          features: [],
          lookups: []
        };
      };
      Substitution.prototype.getSingle = function(feature, script, language) {
        const substitutions = [];
        const lookupTables = this.getLookupTables(script, language, feature, 1);
        for (let idx = 0; idx < lookupTables.length; idx++) {
          const subtables = lookupTables[idx].subtables;
          for (let i = 0; i < subtables.length; i++) {
            const subtable = subtables[i];
            const glyphs2 = this.expandCoverage(subtable.coverage);
            let j;
            if (subtable.substFormat === 1) {
              const delta = subtable.deltaGlyphId;
              for (j = 0; j < glyphs2.length; j++) {
                const glyph = glyphs2[j];
                substitutions.push({ sub: glyph, by: glyph + delta });
              }
            } else {
              const substitute = subtable.substitute;
              for (j = 0; j < glyphs2.length; j++) {
                substitutions.push({ sub: glyphs2[j], by: substitute[j] });
              }
            }
          }
        }
        return substitutions;
      };
      Substitution.prototype.getMultiple = function(feature, script, language) {
        const substitutions = [];
        const lookupTables = this.getLookupTables(script, language, feature, 2);
        for (let idx = 0; idx < lookupTables.length; idx++) {
          const subtables = lookupTables[idx].subtables;
          for (let i = 0; i < subtables.length; i++) {
            const subtable = subtables[i];
            const glyphs2 = this.expandCoverage(subtable.coverage);
            let j;
            for (j = 0; j < glyphs2.length; j++) {
              const glyph = glyphs2[j];
              const replacements = subtable.sequences[j];
              substitutions.push({ sub: glyph, by: replacements });
            }
          }
        }
        return substitutions;
      };
      Substitution.prototype.getAlternates = function(feature, script, language) {
        const alternates = [];
        const lookupTables = this.getLookupTables(script, language, feature, 3);
        for (let idx = 0; idx < lookupTables.length; idx++) {
          const subtables = lookupTables[idx].subtables;
          for (let i = 0; i < subtables.length; i++) {
            const subtable = subtables[i];
            const glyphs2 = this.expandCoverage(subtable.coverage);
            const alternateSets = subtable.alternateSets;
            for (let j = 0; j < glyphs2.length; j++) {
              alternates.push({ sub: glyphs2[j], by: alternateSets[j] });
            }
          }
        }
        return alternates;
      };
      Substitution.prototype.getLigatures = function(feature, script, language) {
        const ligatures = [];
        const lookupTables = this.getLookupTables(script, language, feature, 4);
        for (let idx = 0; idx < lookupTables.length; idx++) {
          const subtables = lookupTables[idx].subtables;
          for (let i = 0; i < subtables.length; i++) {
            const subtable = subtables[i];
            const glyphs2 = this.expandCoverage(subtable.coverage);
            const ligatureSets = subtable.ligatureSets;
            for (let j = 0; j < glyphs2.length; j++) {
              const startGlyph = glyphs2[j];
              const ligSet = ligatureSets[j];
              for (let k2 = 0; k2 < ligSet.length; k2++) {
                const lig = ligSet[k2];
                ligatures.push({
                  sub: [startGlyph].concat(lig.components),
                  by: lig.ligGlyph
                });
              }
            }
          }
        }
        return ligatures;
      };
      Substitution.prototype.addSingle = function(feature, substitution, script, language) {
        const lookupTable = this.getLookupTables(script, language, feature, 1, true)[0];
        const subtable = getSubstFormat(lookupTable, 2, {
          // lookup type 1 subtable, format 2, coverage format 1
          substFormat: 2,
          coverage: { format: 1, glyphs: [] },
          substitute: []
        });
        check_default.assert(subtable.coverage.format === 1, "Single: unable to modify coverage table format " + subtable.coverage.format);
        const coverageGlyph = substitution.sub;
        let pos = this.binSearch(subtable.coverage.glyphs, coverageGlyph);
        if (pos < 0) {
          pos = -1 - pos;
          subtable.coverage.glyphs.splice(pos, 0, coverageGlyph);
          subtable.substitute.splice(pos, 0, 0);
        }
        subtable.substitute[pos] = substitution.by;
      };
      Substitution.prototype.addMultiple = function(feature, substitution, script, language) {
        check_default.assert(substitution.by instanceof Array && substitution.by.length > 1, 'Multiple: "by" must be an array of two or more ids');
        const lookupTable = this.getLookupTables(script, language, feature, 2, true)[0];
        const subtable = getSubstFormat(lookupTable, 1, {
          // lookup type 2 subtable, format 1, coverage format 1
          substFormat: 1,
          coverage: { format: 1, glyphs: [] },
          sequences: []
        });
        check_default.assert(subtable.coverage.format === 1, "Multiple: unable to modify coverage table format " + subtable.coverage.format);
        const coverageGlyph = substitution.sub;
        let pos = this.binSearch(subtable.coverage.glyphs, coverageGlyph);
        if (pos < 0) {
          pos = -1 - pos;
          subtable.coverage.glyphs.splice(pos, 0, coverageGlyph);
          subtable.sequences.splice(pos, 0, 0);
        }
        subtable.sequences[pos] = substitution.by;
      };
      Substitution.prototype.addAlternate = function(feature, substitution, script, language) {
        const lookupTable = this.getLookupTables(script, language, feature, 3, true)[0];
        const subtable = getSubstFormat(lookupTable, 1, {
          // lookup type 3 subtable, format 1, coverage format 1
          substFormat: 1,
          coverage: { format: 1, glyphs: [] },
          alternateSets: []
        });
        check_default.assert(subtable.coverage.format === 1, "Alternate: unable to modify coverage table format " + subtable.coverage.format);
        const coverageGlyph = substitution.sub;
        let pos = this.binSearch(subtable.coverage.glyphs, coverageGlyph);
        if (pos < 0) {
          pos = -1 - pos;
          subtable.coverage.glyphs.splice(pos, 0, coverageGlyph);
          subtable.alternateSets.splice(pos, 0, 0);
        }
        subtable.alternateSets[pos] = substitution.by;
      };
      Substitution.prototype.addLigature = function(feature, ligature, script, language) {
        const lookupTable = this.getLookupTables(script, language, feature, 4, true)[0];
        let subtable = lookupTable.subtables[0];
        if (!subtable) {
          subtable = {
            // lookup type 4 subtable, format 1, coverage format 1
            substFormat: 1,
            coverage: { format: 1, glyphs: [] },
            ligatureSets: []
          };
          lookupTable.subtables[0] = subtable;
        }
        check_default.assert(subtable.coverage.format === 1, "Ligature: unable to modify coverage table format " + subtable.coverage.format);
        const coverageGlyph = ligature.sub[0];
        const ligComponents = ligature.sub.slice(1);
        const ligatureTable = {
          ligGlyph: ligature.by,
          components: ligComponents
        };
        let pos = this.binSearch(subtable.coverage.glyphs, coverageGlyph);
        if (pos >= 0) {
          const ligatureSet = subtable.ligatureSets[pos];
          for (let i = 0; i < ligatureSet.length; i++) {
            if (arraysEqual(ligatureSet[i].components, ligComponents)) {
              return;
            }
          }
          ligatureSet.push(ligatureTable);
        } else {
          pos = -1 - pos;
          subtable.coverage.glyphs.splice(pos, 0, coverageGlyph);
          subtable.ligatureSets.splice(pos, 0, [ligatureTable]);
        }
      };
      Substitution.prototype.getFeature = function(feature, script, language) {
        if (/ss\d\d/.test(feature)) {
          return this.getSingle(feature, script, language);
        }
        switch (feature) {
          case "aalt":
          case "salt":
            return this.getSingle(feature, script, language).concat(this.getAlternates(feature, script, language));
          case "dlig":
          case "liga":
          case "rlig":
            return this.getLigatures(feature, script, language);
          case "ccmp":
            return this.getMultiple(feature, script, language).concat(this.getLigatures(feature, script, language));
          case "stch":
            return this.getMultiple(feature, script, language);
        }
        return void 0;
      };
      Substitution.prototype.add = function(feature, sub, script, language) {
        if (/ss\d\d/.test(feature)) {
          return this.addSingle(feature, sub, script, language);
        }
        switch (feature) {
          case "aalt":
          case "salt":
            if (typeof sub.by === "number") {
              return this.addSingle(feature, sub, script, language);
            }
            return this.addAlternate(feature, sub, script, language);
          case "dlig":
          case "liga":
          case "rlig":
            return this.addLigature(feature, sub, script, language);
          case "ccmp":
            if (sub.by instanceof Array) {
              return this.addMultiple(feature, sub, script, language);
            }
            return this.addLigature(feature, sub, script, language);
        }
        return void 0;
      };
      var substitution_default = Substitution;
      var PaletteManager = class {
        // private properties don't work with reify
        // @TODO: refactor once we migrated to ES6 modules, see https://github.com/opentypejs/opentype.js/pull/579
        // #font = null;
        /**
         * @type {integer} CPAL color used to (pre)fill unset colors in a palette.
         * Format 0xBBGGRRAA
         */
        // defaultValue = 0x000000FF;
        /**
         * 
         * @param {opentype.Font} font 
         */
        constructor(font4) {
          this.defaultValue = 255;
          this.font = font4;
        }
        /**
         * Returns the font's cpal table object if present
         * @returns {Object}
         */
        cpal() {
          if (this.font.tables && this.font.tables.cpal) {
            return this.font.tables.cpal;
          }
          return false;
        }
        /**
         * Returns an array of arrays of color values for each palette, optionally in a specified color format
         * @param {string} colorFormat 
         * @returns {Array<Array>}
         */
        getAll(colorFormat) {
          const palettes = [];
          const cpal = this.cpal();
          if (!cpal) return palettes;
          for (let i = 0; i < cpal.colorRecordIndices.length; i++) {
            const startIndex = cpal.colorRecordIndices[i];
            const paletteColors = [];
            for (let j = startIndex; j < startIndex + cpal.numPaletteEntries; j++) {
              paletteColors.push(formatColor(cpal.colorRecords[j], colorFormat || "hexa"));
            }
            palettes.push(paletteColors);
          }
          return palettes;
        }
        /**
         * Converts a color value string or array of color value strings to CPAL integer color value(s)
         * @param {string|Array<string></string>} color 
         * @returns {integer}
         */
        toCPALcolor(color) {
          if (Array.isArray(color)) {
            return color.map((color2) => parseColor(color2, "raw"));
          }
          return parseColor(color, "raw");
        }
        /**
         * Fills a set of palette colors (from palette index, or a provided array of CPAL color values) with a set of colors, falling back to the default color value, until a given count
         * @param {Array<string>|integer} palette Palette index integer or Array of colors to be filled
         * @param {Array<string|integer>} colors Colors to fill the palette with
         * @param {integer} _colorCount Number of colors to fill the palette with, defaults to the value of the numPaletteEntries field. Used internally by extend() and shouldn't be set manually
         * @returns 
         */
        fillPalette(palette, colors = [], _colorCount = this.cpal().numPaletteEntries) {
          palette = Number.isInteger(palette) ? this.get(palette, "raw") : palette;
          return Object.assign(Array(_colorCount).fill(this.defaultValue), this.toCPALcolor(palette).concat(this.toCPALcolor(colors)));
        }
        /**
         * Extend existing palettes and numPaletteEntries by a number of color slots
         * @param {integer} num number of additional color slots to add to all palettes
         */
        extend(num) {
          if (this.ensureCPAL(Array(num).fill(this.defaultValue))) {
            return;
          }
          const cpal = this.cpal();
          const newCount = cpal.numPaletteEntries + num;
          const palettes = this.getAll().map((palette) => this.fillPalette(palette, [], newCount));
          cpal.numPaletteEntries = newCount;
          cpal.colorRecords = this.toCPALcolor(palettes.flat());
          this.updateIndices();
        }
        /**
         * Get a specific palette by its zero-based index
         * @param {integer} paletteIndex 
         * @param {string} [colorFormat='hexa']
         * @returns {Array}
         */
        get(paletteIndex, colorFormat = "hexa") {
          return this.getAll(colorFormat)[paletteIndex] || null;
        }
        /**
         * Get a color from a specific palette by its zero-based index
         * @param {integer} index 
         * @param {integer} paletteIndex
         * @param {string} [colorFormat ='hexa']
         * @returns 
         */
        getColor(index, paletteIndex = 0, colorFormat = "hexa") {
          return getPaletteColor(this.font, index, paletteIndex, colorFormat);
        }
        /**
         * Set one or more colors on a specific palette by its zero-based index
         * @param {integer} index zero-based color index to start filling from
         * @param {string|integer|Array<string|integer>} color color value or array of color values
         * @param {integer} paletteIndex
         * @returns 
         */
        setColor(index, colors, paletteIndex = 0) {
          index = parseInt(index);
          paletteIndex = parseInt(paletteIndex);
          let palettes = this.getAll("raw");
          let palette = palettes[paletteIndex];
          if (!palette) {
            throw Error(`paletteIndex ${paletteIndex} out of range`);
          }
          const cpal = this.cpal();
          const colorCount = cpal.numPaletteEntries;
          if (!Array.isArray(colors)) {
            colors = [colors];
          }
          if (colors.length + index > colorCount) {
            this.extend(colors.length + index - colorCount);
            palettes = this.getAll("raw");
            palette = palettes[paletteIndex];
          }
          for (let i = 0; i < colors.length; i++) {
            palette[i + index] = this.toCPALcolor(colors[i]);
          }
          cpal.colorRecords = palettes.flat();
          this.updateIndices();
        }
        /**
         * Add a new palette. 
         * @param {Array} colors (optional) colors to add to the palette, differences to existing palettes will be filled with the defaultValue.
         * @returns 
         */
        add(colors) {
          if (this.ensureCPAL(colors)) {
            return;
          }
          const cpal = this.cpal();
          const colorCount = cpal.numPaletteEntries;
          if (colors && colors.length) {
            colors = this.toCPALcolor(colors);
            if (colors.length > colorCount) {
              this.extend(colors.length - colorCount);
            } else if (colors.length < colorCount) {
              colors = this.fillPalette(colors);
            }
            cpal.colorRecordIndices.push(cpal.colorRecords.length);
            cpal.colorRecords.push(...colors);
          } else {
            cpal.colorRecordIndices.push(cpal.colorRecords.length);
            cpal.colorRecords.push(...Array(colorCount).fill(this.defaultValue));
          }
        }
        /**
         * deletes a palette by its zero-based index
         * @param {integer} paletteIndex 
         */
        delete(paletteIndex) {
          const palettes = this.getAll("raw");
          delete palettes[paletteIndex];
          const cpal = this.cpal();
          cpal.colorRecordIndices.pop();
          cpal.colorRecords = palettes.flat();
        }
        /**
         * Deletes a specific color index in all palettes and updates all layers using that color with the replacement index
         * @param {integer} colorIndex index of the color that should be deleted
         * @param {integer} replacementIndex index (according to the palette before deletion) of the color to replace in layers using the color to be to deleted
         */
        deleteColor(colorIndex, replacementIndex) {
          if (colorIndex === replacementIndex) {
            throw Error("replacementIndex cannot be the same as colorIndex");
          }
          const cpal = this.cpal();
          const palettes = this.getAll("raw");
          const updatedPalettes = [];
          if (replacementIndex > cpal.numPaletteEntries - 1) {
            throw Error(`Replacement index out of range: numPaletteEntries after deletion: ${cpal.numPaletteEntries - 1}, replacementIndex: ${replacementIndex})`);
          }
          for (let i = 0; i < palettes.length; i++) {
            const palette = palettes[i];
            const updatedPalette = palette.filter((color, index) => index !== colorIndex);
            updatedPalettes.push(updatedPalette);
          }
          const colrTable = this.font.tables.colr;
          if (colrTable) {
            const layerRecords = colrTable.layerRecords;
            for (let i = 0; i < layerRecords.length; i++) {
              const currentIndex = layerRecords[i].paletteIndex;
              if (currentIndex > colorIndex) {
                const shiftAmount = 1;
                layerRecords[i].paletteIndex -= shiftAmount;
              } else if (currentIndex === colorIndex) {
                let replacementShift = 0;
                for (let j = 0; j < palettes.length; j++) {
                  if (replacementIndex > colorIndex && replacementIndex <= colorIndex + palettes[j].length) {
                    replacementShift++;
                    break;
                  }
                }
                layerRecords[i].paletteIndex = replacementIndex - replacementShift;
              }
            }
            this.font.tables.colr = {
              ...colrTable,
              layerRecords
            };
          }
          const flattenedPalettes = updatedPalettes.flat();
          for (let i = 0; i < palettes.length; i++) {
            cpal.colorRecordIndices[i] -= i;
          }
          cpal.numPaletteEntries = Math.max(0, cpal.numPaletteEntries - 1);
          cpal.colorRecords = this.toCPALcolor(flattenedPalettes);
        }
        /**
         * Makes sure that the CPAL table exists and is populated with default values.
         * @param {Array} colors (optional) colors to populate on creation
         * @returns {Boolean} true if it was created, false if it already existed.
         */
        ensureCPAL(colors) {
          if (!this.cpal()) {
            if (!colors || !colors.length) {
              colors = [this.defaultValue];
            } else {
              colors = this.toCPALcolor(colors);
            }
            this.font.tables.cpal = {
              version: 0,
              numPaletteEntries: colors.length,
              colorRecords: colors,
              colorRecordIndices: [0]
            };
            return true;
          }
          return false;
        }
        /**
         * Mainly used internally. Recalculates the colorRecordIndices array based on the numPaletteEntries and number of palettes
         */
        updateIndices() {
          const cpal = this.cpal();
          const paletteCount = Math.ceil(cpal.colorRecords.length / cpal.numPaletteEntries);
          cpal.colorRecordIndices = [];
          for (let i = 0; i < paletteCount; i++) {
            cpal.colorRecordIndices.push(i * cpal.numPaletteEntries);
          }
        }
      };
      var LayerManager = class {
        // private properties don't work with reify
        // @TODO: refactor once we migrated to ES6 modules, see https://github.com/opentypejs/opentype.js/pull/579
        // #font = null;
        constructor(font4) {
          this.font = font4;
        }
        /**
         * Mainly used internally. Ensures that the COLR table exists and is populated with default values
         * @returns the LayerManager's font instance for chaining
         */
        ensureCOLR() {
          if (!this.font.tables.colr) {
            this.font.tables.colr = {
              version: 0,
              baseGlyphRecords: [],
              layerRecords: []
            };
          }
          return this.font;
        }
        /**
         * Gets the layers for a specific glyph
         * @param {integer} glyphIndex
         * @returns {Array<Object>} array of layer objects {glyph, paletteIndex}
         */
        get(glyphIndex) {
          const font4 = this.font;
          const layers = [];
          const colr = font4.tables.colr;
          const cpal = font4.tables.cpal;
          if (!colr || !cpal) {
            return layers;
          }
          const baseGlyph = binarySearch(colr.baseGlyphRecords, "glyphID", glyphIndex);
          if (!baseGlyph) {
            return layers;
          }
          const firstIndex = baseGlyph.firstLayerIndex;
          const numLayers = baseGlyph.numLayers;
          for (let l = 0; l < numLayers; l++) {
            const layer = colr.layerRecords[firstIndex + l];
            layers.push({
              glyph: font4.glyphs.get(layer.glyphID),
              paletteIndex: layer.paletteIndex
            });
          }
          return layers;
        }
        /**
         * Adds one or more layers to a glyph, at the end or at a specific position.
         * @param {integer} glyphIndex glyph index to add the layer(s) to.
         * @param {Array|Object} layers layer object {glyph, paletteIndex}/{glyphID, paletteIndex} or array of layer objects.
         * @param {integer?} position position to insert the layers at (will default to adding at the end).
         */
        add(glyphIndex, layers, position) {
          const currentLayers = this.get(glyphIndex);
          layers = Array.isArray(layers) ? layers : [layers];
          if (position === void 0 || position === Infinity || position > currentLayers.length) {
            position = currentLayers.length;
          } else if (position < 0) {
            position = currentLayers.length + 1 + position % (currentLayers.length + 1);
            if (position >= currentLayers.length + 1) {
              position -= currentLayers.length + 1;
            }
          }
          const newLayers = [];
          for (let i = 0; i < position; i++) {
            const glyphID = Number.isInteger(currentLayers[i].glyph) ? currentLayers[i].glyph : currentLayers[i].glyph.index;
            newLayers.push({
              glyphID,
              paletteIndex: currentLayers[i].paletteIndex
            });
          }
          for (const layer of layers) {
            const glyphID = Number.isInteger(layer.glyph) ? layer.glyph : layer.glyph.index;
            newLayers.push({
              glyphID,
              paletteIndex: layer.paletteIndex
            });
          }
          for (let i = position; i < currentLayers.length; i++) {
            const glyphID = Number.isInteger(currentLayers[i].glyph) ? currentLayers[i].glyph : currentLayers[i].glyph.index;
            newLayers.push({
              glyphID,
              paletteIndex: currentLayers[i].paletteIndex
            });
          }
          this.updateColrTable(glyphIndex, newLayers);
        }
        /**
         * Sets a color glyph layer's paletteIndex property to a new index
         * @param {integer} glyphIndex glyph in the font by zero-based glyph index
         * @param {integer} layerIndex layer in the glyph by zero-based layer index
         * @param {integer} paletteIndex new color to set for the layer by zero-based index in any palette
         */
        setPaletteIndex(glyphIndex, layerIndex, paletteIndex) {
          let layers = this.get(glyphIndex);
          if (layers[layerIndex]) {
            layers = layers.map((layer, index) => ({
              glyphID: layer.glyph.index,
              paletteIndex: index === layerIndex ? paletteIndex : layer.paletteIndex
            }));
            this.updateColrTable(glyphIndex, layers);
          } else {
            console.error("Invalid layer index");
          }
        }
        /**
         * Removes one or more layers from a glyph.
         * @param {integer} glyphIndex glyph index to remove the layer(s) from
         * @param {integer} start index to remove the layer at
         * @param {integer?} end (optional) if provided, removes all layers from start index to (and including) end index
         */
        remove(glyphIndex, start, end = start) {
          let currentLayers = this.get(glyphIndex);
          currentLayers = currentLayers.map((layer) => ({
            glyphID: layer.glyph.index,
            paletteIndex: layer.paletteIndex
          }));
          currentLayers.splice(start, end - start + 1);
          this.updateColrTable(glyphIndex, currentLayers);
        }
        /**
         * Mainly used internally. Mainly used internally. Updates the colr table, adding a baseGlyphRecord if needed,
         * ensuring that it's inserted at the correct position, updating numLayers, and adjusting firstLayerIndex values
         * for all baseGlyphRecords according to any deletions or insertions.
         * @param {integer} glyphIndex 
         * @param {Array<Object>} layers array of layer objects {glyphID, paletteIndex}
         */
        updateColrTable(glyphIndex, layers) {
          this.ensureCOLR();
          const font4 = this.font;
          const colr = font4.tables.colr;
          let index = binarySearchIndex(colr.baseGlyphRecords, "glyphID", glyphIndex);
          const addBaseGlyph = index === -1;
          if (addBaseGlyph) {
            const newBaseGlyphRecord = { glyphID: glyphIndex, firstLayerIndex: colr.layerRecords.length, numLayers: 0 };
            index = binarySearchInsert(colr.baseGlyphRecords, "glyphID", newBaseGlyphRecord);
          }
          const baseGlyphRecord = colr.baseGlyphRecords[index];
          const originalNumLayers = baseGlyphRecord.numLayers;
          const newNumLayers = layers.length;
          const layerDiff = newNumLayers - originalNumLayers;
          if (layerDiff > 0) {
            const newLayers = layers.slice(originalNumLayers).map((layer) => ({
              glyphID: layer.glyphID,
              paletteIndex: layer.paletteIndex
            }));
            colr.layerRecords.splice(baseGlyphRecord.firstLayerIndex + originalNumLayers, 0, ...newLayers);
          } else if (layerDiff < 0) {
            colr.layerRecords.splice(baseGlyphRecord.firstLayerIndex + newNumLayers, -layerDiff);
          }
          for (let i = 0; i < Math.min(originalNumLayers, newNumLayers); i++) {
            colr.layerRecords[baseGlyphRecord.firstLayerIndex + i] = {
              glyphID: layers[i].glyphID,
              paletteIndex: layers[i].paletteIndex
            };
          }
          baseGlyphRecord.numLayers = newNumLayers;
          if (layerDiff !== 0) {
            for (let i = 0; i < colr.baseGlyphRecords.length; i++) {
              const sibling = colr.baseGlyphRecords[i];
              if (i === index || sibling.firstLayerIndex < baseGlyphRecord.firstLayerIndex) continue;
              colr.baseGlyphRecords[i].firstLayerIndex += layerDiff;
            }
          }
        }
      };
      var SVGImageManager = class {
        /**
         * @param {opentype.Font} font
         */
        constructor(font4) {
          this.font = font4;
          this.cache = /* @__PURE__ */ new WeakMap();
        }
        /**
         * @param {number} glyphIndex
         * @returns {SvgImage | undefined}
         */
        get(glyphIndex) {
          const svgImageCacheEntry = this.getOrCreateSvgImageCacheEntry(glyphIndex);
          return svgImageCacheEntry && svgImageCacheEntry.image;
        }
        /**
         * @param {number} glyphIndex
         * @returns {Promise<SvgImage> | undefined}
         */
        getAsync(glyphIndex) {
          const svgImageCacheEntry = this.getOrCreateSvgImageCacheEntry(glyphIndex);
          return svgImageCacheEntry && svgImageCacheEntry.promise;
        }
        /**
         * @param {number} glyphIndex
         * @returns {SVGImageCacheEntry | undefined}
         */
        getOrCreateSvgImageCacheEntry(glyphIndex) {
          const svg = this.font.tables.svg;
          if (svg === void 0) return;
          const svgBuf = svg.get(glyphIndex);
          if (svgBuf === void 0) return;
          let svgDocCacheEntry = this.cache.get(svgBuf);
          if (svgDocCacheEntry === void 0) {
            svgDocCacheEntry = createSvgDocCacheEntry(svgBuf);
            this.cache.set(svgBuf, svgDocCacheEntry);
          }
          let svgImageCacheEntry = svgDocCacheEntry.images.get(glyphIndex);
          if (svgImageCacheEntry === void 0) {
            svgImageCacheEntry = createSvgImageCacheEntry(this.font, svgDocCacheEntry.template, glyphIndex);
            svgImageCacheEntry.promise.then((svgImage) => {
              svgImageCacheEntry.image = svgImage;
              if (typeof this.font.onGlyphUpdated === "function") {
                try {
                  this.font.onGlyphUpdated(glyphIndex);
                } catch (error) {
                  console.error("font.onGlyphUpdated", glyphIndex, error);
                }
              }
            });
            svgDocCacheEntry.images.set(glyphIndex, svgImageCacheEntry);
          }
          return svgImageCacheEntry;
        }
      };
      function createSvgDocCacheEntry(svgBuf) {
        return {
          template: decodeSvgDocument(svgBuf).then(makeSvgTemplate),
          images: /* @__PURE__ */ new Map()
        };
      }
      function createSvgImageCacheEntry(font4, svgTemplatePromise, glyphIndex) {
        return {
          promise: svgTemplatePromise.then((svgTemplate) => {
            let svgText;
            if (typeof svgTemplate === "string") {
              svgText = svgTemplate;
            } else {
              svgTemplate[4] = glyphIndex;
              svgText = svgTemplate.join("");
            }
            const svgImage = makeSvgImage(svgText, font4.unitsPerEm);
            return svgImage.image.decode().then(() => svgImage);
          }),
          image: void 0
        };
      }
      var decodeSvgDocument = typeof DecompressionStream === "function" ? decodeSvgDocumentWithDecompressionStream : decodeSvgDocumentWithTinyInflate;
      function decodeSvgDocumentWithTinyInflate(buf) {
        try {
          return Promise.resolve(new TextDecoder().decode(isGzip(buf) ? unGzip(buf) : buf));
        } catch (error) {
          return Promise.reject(error);
        }
      }
      function decodeSvgDocumentWithDecompressionStream(buf) {
        if (isGzip(buf)) {
          return new Response(new Response(buf).body.pipeThrough(new DecompressionStream("gzip"))).text();
        }
        try {
          return Promise.resolve(new TextDecoder().decode(buf));
        } catch (error) {
          return Promise.reject(error);
        }
      }
      function makeSvgTemplate(text2) {
        const documentStart = text2.indexOf("<svg");
        const contentStart = text2.indexOf(">", documentStart + 4) + 1;
        if (/ id=['"]glyph\d+['"]/.test(text2.substring(documentStart, contentStart))) {
          return text2;
        }
        const contentEnd = text2.lastIndexOf("</svg>");
        return [
          text2.substring(0, contentStart),
          "<defs>",
          text2.substring(contentStart, contentEnd),
          '</defs><use href="#glyph',
          "",
          '"/>',
          text2.substring(contentEnd)
        ];
      }
      function makeSvgImage(text2, unitsPerEm) {
        const svgDocument = new DOMParser().parseFromString(text2, "image/svg+xml");
        const svg = svgDocument.documentElement;
        const viewBoxVal = svg.viewBox.baseVal;
        const widthVal = svg.width.baseVal;
        const heightVal = svg.height.baseVal;
        let xScale = 1;
        let yScale = 1;
        if (viewBoxVal.width > 0 && viewBoxVal.height > 0) {
          if (widthVal.unitType === 1) {
            xScale = widthVal.valueInSpecifiedUnits / viewBoxVal.width;
            yScale = heightVal.unitType === 1 ? heightVal.valueInSpecifiedUnits / viewBoxVal.height : xScale;
          } else if (heightVal.unitType === 1) {
            yScale = heightVal.valueInSpecifiedUnits / viewBoxVal.height;
            xScale = yScale;
          } else if (unitsPerEm) {
            xScale = unitsPerEm / viewBoxVal.width;
            yScale = unitsPerEm / viewBoxVal.height;
          }
        }
        const div = document.createElement("div");
        div.style.position = "fixed";
        div.style.visibility = "hidden";
        div.appendChild(svg);
        document.body.appendChild(div);
        const bbox = svg.getBBox();
        document.body.removeChild(div);
        const leftSideBearing = (bbox.x - viewBoxVal.x) * xScale;
        const baseline = (viewBoxVal.y - bbox.y) * yScale;
        const width = bbox.width * xScale;
        const height = bbox.height * yScale;
        svg.setAttribute("viewBox", [bbox.x, bbox.y, bbox.width, bbox.height].join(" "));
        if (xScale !== 1) svg.setAttribute("width", width);
        if (yScale !== 1) svg.setAttribute("height", height);
        const image = new Image(width, height);
        image.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg.outerHTML);
        return { leftSideBearing, baseline, image };
      }
      var _resolving = /* @__PURE__ */ new WeakMap();
      function parseGlyphCoordinate(p, flag, previousValue, shortVectorBitMask, sameBitMask) {
        let v;
        if ((flag & shortVectorBitMask) > 0) {
          v = p.parseByte();
          if ((flag & sameBitMask) === 0) {
            v = -v;
          }
          v = previousValue + v;
        } else {
          if ((flag & sameBitMask) > 0) {
            v = previousValue;
          } else {
            v = previousValue + p.parseShort();
          }
        }
        return v;
      }
      function parseGlyph(glyph, data, start) {
        const p = new parse_default.Parser(data, start);
        glyph._numberOfContours = p.parseShort();
        glyph._xMin = p.parseShort();
        glyph._yMin = p.parseShort();
        glyph._xMax = p.parseShort();
        glyph._yMax = p.parseShort();
        let flags;
        let flag;
        if (glyph._numberOfContours > 0) {
          const endPointIndices = glyph.endPointIndices = [];
          for (let i = 0; i < glyph._numberOfContours; i += 1) {
            endPointIndices.push(p.parseUShort());
          }
          glyph.instructionLength = p.parseUShort();
          glyph.instructions = [];
          for (let i = 0; i < glyph.instructionLength; i += 1) {
            glyph.instructions.push(p.parseByte());
          }
          const numberOfCoordinates = endPointIndices[endPointIndices.length - 1] + 1;
          flags = [];
          for (let i = 0; i < numberOfCoordinates; i += 1) {
            flag = p.parseByte();
            flags.push(flag);
            if ((flag & 8) > 0) {
              const repeatCount = p.parseByte();
              for (let j = 0; j < repeatCount; j += 1) {
                flags.push(flag);
                i += 1;
              }
            }
          }
          check_default.argument(flags.length === numberOfCoordinates, "Bad flags.");
          if (endPointIndices.length > 0) {
            const points = [];
            let point;
            if (numberOfCoordinates > 0) {
              for (let i = 0; i < numberOfCoordinates; i += 1) {
                flag = flags[i];
                point = {};
                point.onCurve = !!(flag & 1);
                point.lastPointOfContour = endPointIndices.indexOf(i) >= 0;
                points.push(point);
              }
              let px = 0;
              for (let i = 0; i < numberOfCoordinates; i += 1) {
                flag = flags[i];
                point = points[i];
                point.x = parseGlyphCoordinate(p, flag, px, 2, 16);
                px = point.x;
              }
              let py = 0;
              for (let i = 0; i < numberOfCoordinates; i += 1) {
                flag = flags[i];
                point = points[i];
                point.y = parseGlyphCoordinate(p, flag, py, 4, 32);
                py = point.y;
              }
            }
            glyph.points = points;
          } else {
            glyph.points = [];
          }
        } else if (glyph._numberOfContours === 0) {
          glyph.points = [];
        } else {
          glyph.isComposite = true;
          glyph.points = [];
          glyph.components = [];
          let moreComponents = true;
          while (moreComponents) {
            flags = p.parseUShort();
            const component = {
              glyphIndex: p.parseUShort(),
              xScale: 1,
              scale01: 0,
              scale10: 0,
              yScale: 1,
              dx: 0,
              dy: 0
            };
            if ((flags & 1) > 0) {
              if ((flags & 2) > 0) {
                component.dx = p.parseShort();
                component.dy = p.parseShort();
              } else {
                component.matchedPoints = [p.parseUShort(), p.parseUShort()];
              }
            } else {
              if ((flags & 2) > 0) {
                component.dx = p.parseChar();
                component.dy = p.parseChar();
              } else {
                component.matchedPoints = [p.parseByte(), p.parseByte()];
              }
            }
            if ((flags & 8) > 0) {
              component.xScale = component.yScale = p.parseF2Dot14();
            } else if ((flags & 64) > 0) {
              component.xScale = p.parseF2Dot14();
              component.yScale = p.parseF2Dot14();
            } else if ((flags & 128) > 0) {
              component.xScale = p.parseF2Dot14();
              component.scale01 = p.parseF2Dot14();
              component.scale10 = p.parseF2Dot14();
              component.yScale = p.parseF2Dot14();
            }
            glyph.components.push(component);
            moreComponents = !!(flags & 32);
          }
          if (flags & 256) {
            glyph.instructionLength = p.parseUShort();
            glyph.instructions = [];
            for (let i = 0; i < glyph.instructionLength; i += 1) {
              glyph.instructions.push(p.parseByte());
            }
          }
        }
      }
      function transformPoints(points, transform) {
        const newPoints = [];
        for (let i = 0; i < points.length; i += 1) {
          const pt = points[i];
          const newPt = {
            x: transform.xScale * pt.x + transform.scale10 * pt.y + transform.dx,
            y: transform.scale01 * pt.x + transform.yScale * pt.y + transform.dy,
            onCurve: pt.onCurve,
            lastPointOfContour: pt.lastPointOfContour
          };
          newPoints.push(newPt);
        }
        return newPoints;
      }
      function getContours(points) {
        const contours = [];
        let currentContour = [];
        for (let i = 0; i < points.length; i += 1) {
          const pt = points[i];
          currentContour.push(pt);
          if (pt.lastPointOfContour) {
            contours.push(currentContour);
            currentContour = [];
          }
        }
        check_default.argument(currentContour.length === 0, "There are still points left in the current contour.");
        return contours;
      }
      function getPath(points) {
        const p = new path_default();
        if (!points) {
          return p;
        }
        const contours = getContours(points);
        for (let contourIndex = 0; contourIndex < contours.length; ++contourIndex) {
          const contour = contours[contourIndex];
          let curr = contour[contour.length - 1];
          let next = contour[0];
          if (curr.onCurve) {
            p.moveTo(curr.x, curr.y);
          } else {
            if (next.onCurve) {
              p.moveTo(next.x, next.y);
            } else {
              const start = { x: (curr.x + next.x) * 0.5, y: (curr.y + next.y) * 0.5 };
              p.moveTo(start.x, start.y);
            }
          }
          for (let i = 0; i < contour.length; ++i) {
            curr = next;
            next = contour[(i + 1) % contour.length];
            if (curr.onCurve) {
              p.lineTo(curr.x, curr.y);
            } else {
              let next2 = next;
              if (!next.onCurve) {
                next2 = { x: (curr.x + next.x) * 0.5, y: (curr.y + next.y) * 0.5 };
              }
              p.quadraticCurveTo(curr.x, curr.y, next2.x, next2.y);
            }
          }
          p.closePath();
        }
        return p;
      }
      function buildPath(glyphs2, glyph) {
        if (glyph.isComposite) {
          if (!_resolving.has(glyphs2)) {
            _resolving.set(glyphs2, /* @__PURE__ */ new Set());
          }
          const resolving = _resolving.get(glyphs2);
          resolving.add(glyph.index);
          try {
            for (let j = 0; j < glyph.components.length; j += 1) {
              const component = glyph.components[j];
              if (resolving.has(component.glyphIndex)) {
                continue;
              }
              const componentGlyph = glyphs2.get(component.glyphIndex);
              componentGlyph.getPath();
              if (componentGlyph.points) {
                let transformedPoints;
                if (component.matchedPoints === void 0) {
                  transformedPoints = transformPoints(componentGlyph.points, component);
                } else {
                  if (component.matchedPoints[0] > glyph.points.length - 1 || component.matchedPoints[1] > componentGlyph.points.length - 1) {
                    throw Error("Matched points out of range in " + glyph.name);
                  }
                  const firstPt = glyph.points[component.matchedPoints[0]];
                  let secondPt = componentGlyph.points[component.matchedPoints[1]];
                  const transform = {
                    xScale: component.xScale,
                    scale01: component.scale01,
                    scale10: component.scale10,
                    yScale: component.yScale,
                    dx: 0,
                    dy: 0
                  };
                  secondPt = transformPoints([secondPt], transform)[0];
                  transform.dx = firstPt.x - secondPt.x;
                  transform.dy = firstPt.y - secondPt.y;
                  transformedPoints = transformPoints(componentGlyph.points, transform);
                }
                glyph.points = glyph.points.concat(transformedPoints);
              }
            }
          } finally {
            resolving.delete(glyph.index);
          }
        }
        return getPath(glyph.points);
      }
      function parseGlyfTableAll(data, start, loca, font4) {
        const glyphs2 = new glyphset_default.GlyphSet(font4);
        for (let i = 0; i < loca.length - 1; i += 1) {
          const offset = loca[i];
          const nextOffset = loca[i + 1];
          if (offset !== nextOffset) {
            glyphs2.push(i, glyphset_default.ttfGlyphLoader(font4, i, parseGlyph, data, start + offset, buildPath));
          } else {
            glyphs2.push(i, glyphset_default.glyphLoader(font4, i));
          }
        }
        return glyphs2;
      }
      function parseGlyfTableOnLowMemory(data, start, loca, font4) {
        const glyphs2 = new glyphset_default.GlyphSet(font4);
        font4._push = function(i) {
          const offset = loca[i];
          const nextOffset = loca[i + 1];
          if (offset !== nextOffset) {
            glyphs2.push(i, glyphset_default.ttfGlyphLoader(font4, i, parseGlyph, data, start + offset, buildPath));
          } else {
            glyphs2.push(i, glyphset_default.glyphLoader(font4, i));
          }
        };
        return glyphs2;
      }
      function parseGlyfTable(data, start, loca, font4, opt) {
        if (opt.lowMemory)
          return parseGlyfTableOnLowMemory(data, start, loca, font4);
        else
          return parseGlyfTableAll(data, start, loca, font4);
      }
      var glyf_default = { getPath, parse: parseGlyfTable };
      var VariationProcessor = class {
        constructor(font4) {
          this.font = font4;
        }
        /**
         * Modifies a coords object to make sure that tags have a length of 4
         * @param {Object} coords - variation coordinates
         */
        normalizeCoordTags(coords) {
          for (const tag in coords) {
            if (tag.length < 4) {
              const padded = tag.padEnd(4, " ");
              coords[padded] === void 0 && (coords[padded] = coords[tag]);
              delete coords[tag];
            }
          }
        }
        /**
         * Normalizes the coordinates from the axis ranges to a range of -1 to 1.
         * @param {Object} coords - The coordinates object to normalize.
         * @returns {Array<number>} The normalized coordinates as an array
         */
        getNormalizedCoords(coords) {
          if (!coords) {
            coords = this.font.variation.get();
          }
          let normalized = [];
          this.normalizeCoordTags(coords);
          for (let i = 0; i < this.fvar().axes.length; i++) {
            const axis = this.fvar().axes[i];
            let tagValue = coords[axis.tag];
            if (tagValue === void 0) {
              tagValue = axis.defaultValue;
            }
            if (tagValue < axis.defaultValue) {
              normalized.push((tagValue - axis.defaultValue + Number.EPSILON) / (axis.defaultValue - axis.minValue + Number.EPSILON));
            } else {
              normalized.push((tagValue - axis.defaultValue + Number.EPSILON) / (axis.maxValue - axis.defaultValue + Number.EPSILON));
            }
          }
          if (this.avar()) {
            for (let i = 0; i < this.avar().axisSegmentMaps.length; i++) {
              let segment = this.avar().axisSegmentMaps[i];
              for (let j = 0; j < segment.axisValueMaps.length; j++) {
                let pair = segment.axisValueMaps[j];
                if (j >= 1 && normalized[i] < pair.fromCoordinate) {
                  let prev = segment.axisValueMaps[j - 1];
                  normalized[i] = ((normalized[i] - prev.fromCoordinate) * (pair.toCoordinate - prev.toCoordinate) + Number.EPSILON) / (pair.fromCoordinate - prev.fromCoordinate + Number.EPSILON) + prev.toCoordinate;
                  break;
                }
              }
            }
          }
          return normalized;
        }
        /**
         * Interpolates points within a glyph if deltas are not provided for all points.
         * @param {Array<Object>} points - The points to be interpolated.
         * @param {Array<Object>} glyphPoints - Reference points from the glyph.
         * @param {Object} deltaMap - A map indicating which points have deltas.
         */
        interpolatePoints(points, glyphPoints, deltaMap) {
          if (points.length === 0) {
            return;
          }
          let pointIndex = 0;
          while (pointIndex < points.length) {
            let firstPoint = pointIndex;
            let endPoint = pointIndex;
            let point = points[endPoint];
            while (!point.lastPointOfContour) {
              point = points[++endPoint];
            }
            while (pointIndex <= endPoint && !deltaMap[pointIndex]) {
              pointIndex++;
            }
            if (pointIndex > endPoint) {
              continue;
            }
            let firstDelta = pointIndex;
            let curDelta = pointIndex;
            pointIndex++;
            while (pointIndex <= endPoint) {
              if (deltaMap[pointIndex]) {
                this.deltaInterpolate(curDelta + 1, pointIndex - 1, curDelta, pointIndex, glyphPoints, points);
                curDelta = pointIndex;
              }
              pointIndex++;
            }
            if (curDelta === firstDelta) {
              this.deltaShift(firstPoint, endPoint, curDelta, glyphPoints, points);
            } else {
              this.deltaInterpolate(curDelta + 1, endPoint, curDelta, firstDelta, glyphPoints, points);
              if (firstDelta > 0) {
                this.deltaInterpolate(firstPoint, firstDelta - 1, curDelta, firstDelta, glyphPoints, points);
              }
            }
            pointIndex = endPoint + 1;
          }
        }
        /**
         * Interpolates delta values between two points.
         * @param {number} p1 - Start point index for interpolation.
         * @param {number} p2 - End point index for interpolation.
         * @param {number} ref1 - Reference point index for the start delta.
         * @param {number} ref2 - Reference point index for the end delta.
         * @param {Array<Object>} glyphPoints - Reference points from the glyph.
         * @param {Array<Object>} points - The points to be adjusted.
         */
        deltaInterpolate(p1, p2, ref1, ref2, glyphPoints, points) {
          if (p1 > p2) {
            return;
          }
          let iterable = ["x", "y"];
          for (let i = 0; i < iterable.length; i++) {
            let k2 = iterable[i];
            if (glyphPoints[ref1][k2] > glyphPoints[ref2][k2]) {
              var p = ref1;
              ref1 = ref2;
              ref2 = p;
            }
            let in1 = glyphPoints[ref1][k2];
            let in2 = glyphPoints[ref2][k2];
            let out1 = points[ref1][k2];
            let out2 = points[ref2][k2];
            if (in1 !== in2 || out1 === out2) {
              let scale = in1 === in2 ? 0 : (out2 - out1) / (in2 - in1);
              for (let p3 = p1; p3 <= p2; p3++) {
                let out3 = glyphPoints[p3][k2];
                if (out3 <= in1) {
                  out3 += out1 - in1;
                } else if (out3 >= in2) {
                  out3 += out2 - in2;
                } else {
                  out3 = out1 + (out3 - in1) * scale;
                }
                points[p3][k2] = out3;
              }
            }
          }
        }
        /**
         * Applies a delta shift to a range of points based on a reference point.
         * @param {number} p1 - Start point index for shifting.
         * @param {number} p2 - End point index for shifting.
         * @param {number} ref - Reference point index.
         * @param {Array<Object>} glyphPoints - Reference points from the glyph.
         * @param {Array<Object>} points - The points to be shifted.
         */
        deltaShift(p1, p2, ref, glyphPoints, points) {
          let deltaX = points[ref].x - glyphPoints[ref].x;
          let deltaY = points[ref].y - glyphPoints[ref].y;
          if (deltaX === 0 && deltaY === 0) {
            return;
          }
          for (let p = p1; p <= p2; p++) {
            if (p !== ref) {
              points[p].x += deltaX;
              points[p].y += deltaY;
            }
          }
        }
        /**
         * Transforms glyph components based on variation data.
         * @param {Glyph} glyph - The composite glyph to transform.
         * @param {Array<Object>} transformedPoints - Points that are already transformed.
         * @param {Object} coords - Variation coordinates.
         * @param {Array<number>} tuplePoints - Points that are part of the tuple.
         * @param {Object} header - Header information from the variation data.
         * @param {number} factor - The scaling factor for the transformation.
         */
        transformComponents(glyph, transformedPoints, coords, tuplePoints, header, factor) {
          let pointsIndex = 0;
          for (let c2 = 0; c2 < glyph.components.length; c2++) {
            const component = glyph.components[c2];
            const componentGlyph = this.font.glyphs.get(component.glyphIndex);
            const componentTransform = copyComponent(component);
            const deltaIndex = tuplePoints.indexOf(c2);
            if (deltaIndex > -1) {
              componentTransform.dx += Math.round(header.deltas[deltaIndex] * factor);
              componentTransform.dy += Math.round(header.deltasY[deltaIndex] * factor);
            }
            const transformedComponentPoints = transformPoints(this.getTransform(componentGlyph, coords).points, componentTransform);
            transformedPoints.splice(pointsIndex, transformedComponentPoints.length, ...transformedComponentPoints);
            pointsIndex += componentGlyph.points.length;
          }
        }
        applyTupleVariationStore(variationData, points, coords, flavor = "gvar", args = {}) {
          if (!coords) {
            coords = this.font.variation.get();
          }
          const normalizedCoords = this.getNormalizedCoords(coords);
          const { headers, sharedPoints } = variationData;
          const axisCount = this.fvar().axes.length;
          let transformedPoints;
          if (flavor === "gvar") {
            transformedPoints = points.map(copyPoint);
          } else if (flavor === "cvar") {
            transformedPoints = [...points];
          }
          for (let h = 0; h < headers.length; h++) {
            const header = headers[h];
            let factor = 1;
            for (let a = 0; a < axisCount; a++) {
              let tupleCoords = [0];
              switch (flavor) {
                case "gvar":
                  tupleCoords = header.peakTuple ? header.peakTuple : this.gvar().sharedTuples[header.sharedTupleRecordsIndex];
                  break;
                case "cvar":
                  tupleCoords = header.peakTuple;
                  break;
              }
              if (tupleCoords[a] === 0) {
                continue;
              }
              if (normalizedCoords[a] === 0) {
                factor = 0;
                break;
              }
              if (!header.intermediateStartTuple) {
                if (normalizedCoords[a] < Math.min(0, tupleCoords[a]) || normalizedCoords[a] > Math.max(0, tupleCoords[a])) {
                  factor = 0;
                  break;
                }
                factor = (factor * normalizedCoords[a] + Number.EPSILON) / (tupleCoords[a] + Number.EPSILON);
              } else {
                if (normalizedCoords[a] < header.intermediateStartTuple[a] || normalizedCoords[a] > header.intermediateEndTuple[a]) {
                  factor = 0;
                  break;
                } else if (normalizedCoords[a] < tupleCoords[a]) {
                  factor = factor * (normalizedCoords[a] - header.intermediateStartTuple[a] + Number.EPSILON) / (tupleCoords[a] - header.intermediateStartTuple[a] + Number.EPSILON);
                } else {
                  factor = factor * (header.intermediateEndTuple[a] - normalizedCoords[a] + Number.EPSILON) / (header.intermediateEndTuple[a] - tupleCoords[a] + Number.EPSILON);
                }
              }
            }
            if (factor === 0) {
              continue;
            }
            const tuplePoints = header.privatePoints.length ? header.privatePoints : sharedPoints;
            if (flavor === "gvar" && args.glyph && args.glyph.isComposite) {
              this.transformComponents(args.glyph, transformedPoints, coords, tuplePoints, header, factor);
            } else if (tuplePoints.length === 0) {
              for (let i = 0; i < transformedPoints.length; i++) {
                const point = transformedPoints[i];
                if (flavor === "gvar") {
                  transformedPoints[i] = {
                    x: Math.round(point.x + header.deltas[i] * factor),
                    y: Math.round(point.y + header.deltasY[i] * factor),
                    onCurve: point.onCurve,
                    lastPointOfContour: point.lastPointOfContour
                  };
                } else if (flavor === "cvar") {
                  transformedPoints[i] = Math.round(point + header.deltas[i] * factor);
                }
              }
            } else {
              let interpolatedPoints;
              if (flavor === "gvar") {
                interpolatedPoints = transformedPoints.map(copyPoint);
              } else if (flavor === "cvar") {
                interpolatedPoints = transformedPoints;
              }
              const deltaMap = Array(points.length).fill(false);
              for (let i = 0; i < tuplePoints.length; i++) {
                let pointIndex = tuplePoints[i];
                if (pointIndex < points.length) {
                  let point = interpolatedPoints[pointIndex];
                  if (flavor === "gvar") {
                    deltaMap[pointIndex] = true;
                    point.x += header.deltas[i] * factor;
                    point.y += header.deltasY[i] * factor;
                  } else if (flavor === "cvar") {
                    transformedPoints[pointIndex] = Math.round(point + header.deltas[i] * factor);
                  }
                }
              }
              if (flavor === "gvar") {
                this.interpolatePoints(interpolatedPoints, transformedPoints, deltaMap);
                for (let i = 0; i < points.length; i++) {
                  let deltaX = interpolatedPoints[i].x - transformedPoints[i].x;
                  let deltaY = interpolatedPoints[i].y - transformedPoints[i].y;
                  transformedPoints[i].x = Math.round(transformedPoints[i].x + deltaX);
                  transformedPoints[i].y = Math.round(transformedPoints[i].y + deltaY);
                }
              }
            }
          }
          return transformedPoints;
        }
        /**
         * Retrieves a transformed copy of a glyph based on the provided variation coordinates, or the glyph itself if no variation was applied
         * @param {opentype.Glyph|number} glyph - Glyph or index of glyph to transform.
         * @param {Object} coords - Variation coords object (will fall back to variation coords in the defaultRenderOptions)
         * @returns {opentype.Glyph} - The transformed glyph.
         */
        getTransform(glyph, coords) {
          if (Number.isInteger(glyph)) {
            glyph = this.font.glyphs.get(glyph);
          }
          const hasBlend = glyph.getBlendPath;
          const hasPoints = !!(glyph.points && glyph.points.length);
          let transformedGlyph = glyph;
          if (hasBlend || hasPoints) {
            if (!coords) {
              coords = this.font.variation.get();
            }
            if (hasPoints) {
              const variationData = this.gvar() && this.gvar().glyphVariations[glyph.index];
              if (variationData) {
                const glyphPoints = glyph.points;
                let transformedPoints = this.applyTupleVariationStore(variationData, glyphPoints, coords, "gvar", { glyph });
                transformedGlyph = new glyph_default(Object.assign({}, glyph, { points: transformedPoints, path: getPath(transformedPoints) }));
              }
            } else if (hasBlend) {
              const blendPath = glyph.getBlendPath(coords);
              transformedGlyph = new glyph_default(Object.assign({}, glyph, { path: blendPath }));
            }
          }
          if (this.font.tables.hvar) {
            glyph._advanceWidth = typeof glyph._advanceWidth !== "undefined" ? glyph._advanceWidth : glyph.advanceWidth;
            glyph.advanceWidth = transformedGlyph.advanceWidth = Math.round(glyph._advanceWidth + this.getVariableAdjustment(transformedGlyph.index, "hvar", "advanceWidth", coords));
            glyph._leftSideBearing = typeof glyph._leftSideBearing !== "undefined" ? glyph._leftSideBearing : glyph.leftSideBearing;
            glyph.leftSideBearing = transformedGlyph.leftSideBearing = Math.round(glyph._leftSideBearing + this.getVariableAdjustment(transformedGlyph.index, "hvar", "lsb", coords));
          }
          return transformedGlyph;
        }
        getCvarTransform(coords) {
          const cvt = this.font.tables.cvt;
          const variationData = this.cvar();
          if (!cvt || !cvt.length || !variationData || !variationData.headers.length) return cvt;
          return this.applyTupleVariationStore(variationData, cvt, coords, "cvar");
        }
        /**
         * Calculates the variable adjustment for a glyph property from variation data.
         * @param {number} gid - Glyph ID.
         * @param {string} tableName - The name of the variation data table.
         * @param {string} parameter - The property to adjust.
         * @param {Object} coords - Variation coordinates.
         * @returns {number} - The calculated adjustment.
         */
        getVariableAdjustment(gid, tableName, parameter, coords) {
          coords = coords || this.font.variation.get();
          let outerIndex, innerIndex;
          const table = this.font.tables[tableName];
          if (!table) {
            throw Error(`trying to get variation adjustment from non-existent table "${table}"`);
          }
          if (!table.itemVariationStore) {
            throw Error(`trying to get variation adjustment from table "${table}" which does not have an itemVariationStore`);
          }
          const mapSize = table[parameter] && table[parameter].map.length;
          if (mapSize) {
            let i = gid;
            if (i >= mapSize) {
              i = mapSize - 1;
            }
            ({ outerIndex, innerIndex } = table[parameter].map[i]);
          } else {
            outerIndex = 0;
            innerIndex = gid;
          }
          return this.getDelta(table.itemVariationStore, outerIndex, innerIndex, coords);
        }
        /**
         * Retrieves the delta value from a variation store.
         * @param {Object} itemStore - The item variation store.
         * @param {number} outerIndex - The outer index in the variation subtables.
         * @param {number} innerIndex - The inner index in the delta sets.
         * @param {Object} coords - Variation coordinates.
         * @returns {number} - The delta value.
         */
        getDelta(itemStore, outerIndex, innerIndex, coords) {
          if (outerIndex >= itemStore.itemVariationSubtables.length) {
            return 0;
          }
          let varData = itemStore.itemVariationSubtables[outerIndex];
          if (innerIndex >= varData.deltaSets.length) {
            return 0;
          }
          let deltaSet = varData.deltaSets[innerIndex];
          let blendVector = this.getBlendVector(itemStore, outerIndex, coords);
          let netAdjustment = 0;
          for (let master = 0; master < varData.regionIndexes.length; master++) {
            netAdjustment += deltaSet[master] * blendVector[master];
          }
          return netAdjustment;
        }
        /**
         * Calculates the blend vector for a set of variation coordinates.
         * @param {Object} itemStore - The item variation store.
         * @param {number} itemIndex - Index of the current item in the variation subtables.
         * @param {Object} coords - Variation coordinates.
         * @returns {Array<number>} - The blend vector for the given coordinates.
         */
        getBlendVector(itemStore, itemIndex, coords) {
          if (!coords) {
            coords = this.font.variation.get();
          }
          let varData = itemStore.itemVariationSubtables[itemIndex];
          const normalizedCoords = this.getNormalizedCoords(coords);
          let blendVector = [];
          for (let master = 0; master < varData.regionIndexes.length; master++) {
            let scalar = 1;
            let regionIndex = varData.regionIndexes[master];
            let axes = itemStore.variationRegions[regionIndex].regionAxes;
            for (let j = 0; j < axes.length; j++) {
              let axis = axes[j];
              let axisScalar;
              if (axis.startCoord > axis.peakCoord || axis.peakCoord > axis.endCoord) {
                axisScalar = 1;
              } else if (axis.startCoord < 0 && axis.endCoord > 0 && axis.peakCoord !== 0) {
                axisScalar = 1;
              } else if (axis.peakCoord === 0) {
                axisScalar = 1;
              } else if (normalizedCoords[j] < axis.startCoord || normalizedCoords[j] > axis.endCoord) {
                axisScalar = 0;
              } else {
                if (normalizedCoords[j] === axis.peakCoord) {
                  axisScalar = 1;
                } else if (normalizedCoords[j] < axis.peakCoord) {
                  axisScalar = (normalizedCoords[j] - axis.startCoord + Number.EPSILON) / (axis.peakCoord - axis.startCoord + Number.EPSILON);
                } else {
                  axisScalar = (axis.endCoord - normalizedCoords[j] + Number.EPSILON) / (axis.endCoord - axis.peakCoord + Number.EPSILON);
                }
              }
              scalar *= axisScalar;
            }
            blendVector[master] = scalar;
          }
          return blendVector;
        }
        /**
         * Helper method that returns the font's avar table if present
         * @returns {Object|undefined}
         */
        avar() {
          return this.font.tables.avar;
        }
        /**
         * Helper method that returns the font's cvar table if present
         * @returns {Object|undefined}
         */
        cvar() {
          return this.font.tables.cvar;
        }
        /**
         * Helper method that returns the font's fvar table if present
         * @returns {Object|undefined}
         */
        fvar() {
          return this.font.tables.fvar;
        }
        /**
         * Helper method that returns the font's gvar table if present
         * @returns {Object|undefined}
         */
        gvar() {
          return this.font.tables.gvar;
        }
        /**
         * Helper method that returns the font's hvar table if present
         * @returns {Object|undefined}
         */
        hvar() {
          return this.font.tables.hvar;
        }
      };
      var VariationManager = class {
        constructor(font4) {
          this.font = font4;
          this.process = new VariationProcessor(this.font);
          this.activateDefaultVariation();
          this.getTransform = this.process.getTransform.bind(this.process);
        }
        /**
         * Tries to determine the default instance and sets its variation data as the font.defaultRenderOptions.
         * If not defaultInstance can be determined, the default coordinates of all axes are used.
         */
        activateDefaultVariation() {
          const defaultInstance = this.getDefaultInstanceIndex();
          if (defaultInstance > -1) {
            this.set(defaultInstance);
          } else {
            this.set(this.getDefaultCoordinates());
          }
        }
        /**
         * Retrieves the default coordinates for the font's variation axes.
         * @returns {Object} An object mapping axis tags to their default values.
         */
        getDefaultCoordinates() {
          return this.fvar().axes.reduce((acc, axis) => {
            acc[axis.tag] = axis.defaultValue;
            return acc;
          }, {});
        }
        /**
         * Gets the index of the default variation instance or -1 if not able to determine
         * @returns {integer} default index or -1
         */
        getDefaultInstanceIndex() {
          const defaultCoordinates = this.getDefaultCoordinates();
          let defaultInstanceIndex = this.getInstanceIndex(defaultCoordinates);
          if (defaultInstanceIndex < 0) {
            defaultInstanceIndex = this.fvar().instances.findIndex((instance) => instance.name && instance.name.en === "Regular");
          }
          return defaultInstanceIndex;
        }
        /**
         * Retrieves the index of the variation instance matching the coordinates object or -1 if not able to determine
         * @param {integer|Object} coordinates An object where keys are axis tags and values are the corresponding variation values.
         * @returns {integer} The index of the matching instance or -1 if no match is found.
         */
        getInstanceIndex(coordinates) {
          return this.fvar().instances.findIndex(
            (instance) => Object.keys(coordinates).every(
              (axis) => instance.coordinates[axis] === coordinates[axis]
            )
          );
        }
        /**
         * Retrieves a variation instance by its zero-based index
         * @param {integer} index - zero-based index of the variation instance
         * @returns {Object} - variation instance or null if the index is invalid.
         */
        getInstance(index) {
          return this.fvar().instances && this.fvar().instances[index];
        }
        /**
         * Set the variation coordinates to use by default for rendering in the font.defaultRenderOptions
         * @param {integer|Object} instanceIdOrObject Either the zero-based index of a variation instance or an object with axis tags as keys and variation values as values
         */
        set(instanceIdOrObject) {
          let variationData;
          if (Number.isInteger(instanceIdOrObject)) {
            const instance = this.getInstance(instanceIdOrObject);
            if (!instance) {
              throw Error(`Invalid instance index ${instanceIdOrObject}`);
            }
            variationData = { ...instance.coordinates };
          } else {
            variationData = instanceIdOrObject;
            this.process.normalizeCoordTags(variationData);
          }
          variationData = Object.assign(
            {},
            this.font.defaultRenderOptions.variation,
            variationData
          );
          this.font.defaultRenderOptions = Object.assign(
            {},
            this.font.defaultRenderOptions,
            { variation: variationData }
          );
        }
        /**
         * Returns the variation coordinates currently set in the font.defaultRenderOptions
         * @returns {Object}
         */
        get() {
          return Object.assign({}, this.font.defaultRenderOptions.variation);
        }
        /**
         * Helper method that returns the font's avar table if present
         * @returns {Object|undefined}
         */
        avar() {
          return this.font.tables.avar;
        }
        /**
         * Helper method that returns the font's cvar table if present
         * @returns {Object|undefined}
         */
        cvar() {
          return this.font.tables.cvar;
        }
        /**
         * Helper method that returns the font's fvar table if present
         * @returns {Object|undefined}
         */
        fvar() {
          return this.font.tables.fvar;
        }
        /**
         * Helper method that returns the font's gvar table if present
         * @returns {Object|undefined}
         */
        gvar() {
          return this.font.tables.gvar;
        }
        /**
         * Helper method that returns the font's hvar table if present
         * @returns {Object|undefined}
         */
        hvar() {
          return this.font.tables.hvar;
        }
      };
      var MAX_INSTRUCTIONS = 1e6;
      var MAX_CALL_DEPTH2 = 64;
      var MAX_LOOP_COUNT = 1e4;
      var instructionTable;
      var exec;
      var execGlyph;
      var execComponent;
      function Hinting(font4) {
        this.font = font4;
        this.getCommands = function(hPoints) {
          return glyf_default.getPath(hPoints).commands;
        };
        this._fpgmState = this._prepState = void 0;
        this._errorState = 0;
      }
      function roundOff(v) {
        return v;
      }
      function roundToGrid(v) {
        return Math.sign(v) * Math.round(Math.abs(v));
      }
      function roundToDoubleGrid(v) {
        return Math.sign(v) * Math.round(Math.abs(v * 2)) / 2;
      }
      function roundToHalfGrid(v) {
        return Math.sign(v) * (Math.round(Math.abs(v) + 0.5) - 0.5);
      }
      function roundUpToGrid(v) {
        return Math.sign(v) * Math.ceil(Math.abs(v));
      }
      function roundDownToGrid(v) {
        return Math.sign(v) * Math.floor(Math.abs(v));
      }
      var roundSuper = function(v) {
        const period = this.srPeriod;
        let phase = this.srPhase;
        const threshold = this.srThreshold;
        let sign = 1;
        if (v < 0) {
          v = -v;
          sign = -1;
        }
        v += threshold - phase;
        v = Math.trunc(v / period) * period;
        v += phase;
        if (v < 0) return phase * sign;
        return v * sign;
      };
      var xUnitVector = {
        x: 1,
        y: 0,
        axis: "x",
        // Gets the projected distance between two points.
        // o1/o2 ... if true, respective original position is used.
        distance: function(p1, p2, o1, o2) {
          return (o1 ? p1.xo : p1.x) - (o2 ? p2.xo : p2.x);
        },
        // Moves point p so the moved position has the same relative
        // position to the moved positions of rp1 and rp2 than the
        // original positions had.
        //
        // See APPENDIX on INTERPOLATE at the bottom of this file.
        interpolate: function(p, rp1, rp2, pv) {
          let do1;
          let do2;
          let doa1;
          let doa2;
          let dm1;
          let dm2;
          let dt;
          if (!pv || pv === this) {
            do1 = p.xo - rp1.xo;
            do2 = p.xo - rp2.xo;
            dm1 = rp1.x - rp1.xo;
            dm2 = rp2.x - rp2.xo;
            doa1 = Math.abs(do1);
            doa2 = Math.abs(do2);
            dt = doa1 + doa2;
            if (dt === 0) {
              p.x = p.xo + (dm1 + dm2) / 2;
              return;
            }
            p.x = p.xo + (dm1 * doa2 + dm2 * doa1) / dt;
            return;
          }
          do1 = pv.distance(p, rp1, true, true);
          do2 = pv.distance(p, rp2, true, true);
          dm1 = pv.distance(rp1, rp1, false, true);
          dm2 = pv.distance(rp2, rp2, false, true);
          doa1 = Math.abs(do1);
          doa2 = Math.abs(do2);
          dt = doa1 + doa2;
          if (dt === 0) {
            xUnitVector.setRelative(p, p, (dm1 + dm2) / 2, pv, true);
            return;
          }
          xUnitVector.setRelative(p, p, (dm1 * doa2 + dm2 * doa1) / dt, pv, true);
        },
        // Slope of line normal to this
        normalSlope: Number.NEGATIVE_INFINITY,
        // Sets the point 'p' relative to point 'rp'
        // by the distance 'd'.
        //
        // See APPENDIX on SETRELATIVE at the bottom of this file.
        //
        // p   ... point to set
        // rp  ... reference point
        // d   ... distance on projection vector
        // pv  ... projection vector (undefined = this)
        // org ... if true, uses the original position of rp as reference.
        setRelative: function(p, rp, d, pv, org) {
          if (!pv || pv === this) {
            p.x = (org ? rp.xo : rp.x) + d;
            return;
          }
          const rpx = org ? rp.xo : rp.x;
          const rpy = org ? rp.yo : rp.y;
          const rpdx = rpx + d * pv.x;
          const rpdy = rpy + d * pv.y;
          p.x = rpdx + (p.y - rpdy) / pv.normalSlope;
        },
        // Slope of vector line.
        slope: 0,
        // Touches the point p.
        touch: function(p) {
          p.xTouched = true;
        },
        // Tests if a point p is touched.
        touched: function(p) {
          return p.xTouched;
        },
        // Untouches the point p.
        untouch: function(p) {
          p.xTouched = false;
        }
      };
      var yUnitVector = {
        x: 0,
        y: 1,
        axis: "y",
        // Gets the projected distance between two points.
        // o1/o2 ... if true, respective original position is used.
        distance: function(p1, p2, o1, o2) {
          return (o1 ? p1.yo : p1.y) - (o2 ? p2.yo : p2.y);
        },
        // Moves point p so the moved position has the same relative
        // position to the moved positions of rp1 and rp2 than the
        // original positions had.
        //
        // See APPENDIX on INTERPOLATE at the bottom of this file.
        interpolate: function(p, rp1, rp2, pv) {
          let do1;
          let do2;
          let doa1;
          let doa2;
          let dm1;
          let dm2;
          let dt;
          if (!pv || pv === this) {
            do1 = p.yo - rp1.yo;
            do2 = p.yo - rp2.yo;
            dm1 = rp1.y - rp1.yo;
            dm2 = rp2.y - rp2.yo;
            doa1 = Math.abs(do1);
            doa2 = Math.abs(do2);
            dt = doa1 + doa2;
            if (dt === 0) {
              p.y = p.yo + (dm1 + dm2) / 2;
              return;
            }
            p.y = p.yo + (dm1 * doa2 + dm2 * doa1) / dt;
            return;
          }
          do1 = pv.distance(p, rp1, true, true);
          do2 = pv.distance(p, rp2, true, true);
          dm1 = pv.distance(rp1, rp1, false, true);
          dm2 = pv.distance(rp2, rp2, false, true);
          doa1 = Math.abs(do1);
          doa2 = Math.abs(do2);
          dt = doa1 + doa2;
          if (dt === 0) {
            yUnitVector.setRelative(p, p, (dm1 + dm2) / 2, pv, true);
            return;
          }
          yUnitVector.setRelative(p, p, (dm1 * doa2 + dm2 * doa1) / dt, pv, true);
        },
        // Slope of line normal to this.
        normalSlope: 0,
        // Sets the point 'p' relative to point 'rp'
        // by the distance 'd'
        //
        // See APPENDIX on SETRELATIVE at the bottom of this file.
        //
        // p   ... point to set
        // rp  ... reference point
        // d   ... distance on projection vector
        // pv  ... projection vector (undefined = this)
        // org ... if true, uses the original position of rp as reference.
        setRelative: function(p, rp, d, pv, org) {
          if (!pv || pv === this) {
            p.y = (org ? rp.yo : rp.y) + d;
            return;
          }
          const rpx = org ? rp.xo : rp.x;
          const rpy = org ? rp.yo : rp.y;
          const rpdx = rpx + d * pv.x;
          const rpdy = rpy + d * pv.y;
          p.y = rpdy + pv.normalSlope * (p.x - rpdx);
        },
        // Slope of vector line.
        slope: Number.POSITIVE_INFINITY,
        // Touches the point p.
        touch: function(p) {
          p.yTouched = true;
        },
        // Tests if a point p is touched.
        touched: function(p) {
          return p.yTouched;
        },
        // Untouches the point p.
        untouch: function(p) {
          p.yTouched = false;
        }
      };
      Object.freeze(xUnitVector);
      Object.freeze(yUnitVector);
      function UnitVector(x, y) {
        this.x = x;
        this.y = y;
        this.axis = void 0;
        this.slope = y / x;
        this.normalSlope = -x / y;
        Object.freeze(this);
      }
      UnitVector.prototype.distance = function(p1, p2, o1, o2) {
        return this.x * xUnitVector.distance(p1, p2, o1, o2) + this.y * yUnitVector.distance(p1, p2, o1, o2);
      };
      UnitVector.prototype.interpolate = function(p, rp1, rp2, pv) {
        let dm1;
        let dm2;
        let do1;
        let do2;
        let doa1;
        let doa2;
        let dt;
        do1 = pv.distance(p, rp1, true, true);
        do2 = pv.distance(p, rp2, true, true);
        dm1 = pv.distance(rp1, rp1, false, true);
        dm2 = pv.distance(rp2, rp2, false, true);
        doa1 = Math.abs(do1);
        doa2 = Math.abs(do2);
        dt = doa1 + doa2;
        if (dt === 0) {
          this.setRelative(p, p, (dm1 + dm2) / 2, pv, true);
          return;
        }
        this.setRelative(p, p, (dm1 * doa2 + dm2 * doa1) / dt, pv, true);
      };
      UnitVector.prototype.setRelative = function(p, rp, d, pv, org) {
        pv = pv || this;
        const rpx = org ? rp.xo : rp.x;
        const rpy = org ? rp.yo : rp.y;
        const rpdx = rpx + d * pv.x;
        const rpdy = rpy + d * pv.y;
        const pvns = pv.normalSlope;
        const fvs = this.slope;
        const px = p.x;
        const py = p.y;
        p.x = (fvs * px - pvns * rpdx + rpdy - py) / (fvs - pvns);
        p.y = fvs * (p.x - px) + py;
      };
      UnitVector.prototype.touch = function(p) {
        p.xTouched = true;
        p.yTouched = true;
      };
      function getUnitVector(x, y) {
        const d = Math.sqrt(x * x + y * y);
        x /= d;
        y /= d;
        if (x === 1 && y === 0) return xUnitVector;
        else if (x === 0 && y === 1) return yUnitVector;
        else return new UnitVector(x, y);
      }
      function HPoint(x, y, lastPointOfContour, onCurve) {
        this.x = this.xo = Math.round(x * 64) / 64;
        this.y = this.yo = Math.round(y * 64) / 64;
        this.lastPointOfContour = lastPointOfContour;
        this.onCurve = onCurve;
        this.prevPointOnContour = void 0;
        this.nextPointOnContour = void 0;
        this.xTouched = false;
        this.yTouched = false;
        Object.preventExtensions(this);
      }
      HPoint.prototype.nextTouched = function(v) {
        let p = this.nextPointOnContour;
        while (!v.touched(p) && p !== this) p = p.nextPointOnContour;
        return p;
      };
      HPoint.prototype.prevTouched = function(v) {
        let p = this.prevPointOnContour;
        while (!v.touched(p) && p !== this) p = p.prevPointOnContour;
        return p;
      };
      var HPZero = Object.freeze(new HPoint(0, 0));
      var defaultState = {
        cvCutIn: 17 / 16,
        // control value cut in
        deltaBase: 9,
        deltaShift: 0.125,
        loop: 1,
        // loops some instructions
        minDis: 1,
        // minimum distance
        autoFlip: true
      };
      function State(env, prog) {
        this.env = env;
        this.stack = [];
        this.prog = prog;
        switch (env) {
          case "glyf":
            this.zp0 = this.zp1 = this.zp2 = 1;
            this.rp0 = this.rp1 = this.rp2 = 0;
          /* fall through */
          case "prep":
            this.fv = this.pv = this.dpv = xUnitVector;
            this.round = roundToGrid;
        }
      }
      Hinting.prototype.exec = function(glyph, ppem) {
        if (typeof ppem !== "number") {
          throw new Error("Point size is not a number!");
        }
        if (this._errorState > 2) return;
        const font4 = this.font;
        let prepState = this._prepState;
        if (!prepState || prepState.ppem !== ppem) {
          let fpgmState = this._fpgmState;
          if (!fpgmState) {
            State.prototype = defaultState;
            fpgmState = this._fpgmState = new State("fpgm", font4.tables.fpgm);
            fpgmState.funcs = [];
            fpgmState.font = font4;
            fpgmState.instructionCount = 0;
            fpgmState.callDepth = 0;
            if (false) {
              console.log("---EXEC FPGM---");
              fpgmState.step = -1;
            }
            try {
              exec(fpgmState);
            } catch (e) {
              console.log("Hinting error in FPGM:" + e);
              this._errorState = 3;
              return;
            }
          }
          State.prototype = fpgmState;
          prepState = this._prepState = new State("prep", font4.tables.prep);
          prepState.ppem = ppem;
          prepState.instructionCount = 0;
          prepState.callDepth = 0;
          const oCvt = font4.variation && font4.variation.process.getCvarTransform() || font4.tables.cvt;
          if (oCvt) {
            const cvt = prepState.cvt = new Array(oCvt.length);
            const scale = ppem / font4.unitsPerEm;
            for (let c2 = 0; c2 < oCvt.length; c2++) {
              cvt[c2] = oCvt[c2] * scale;
            }
          } else {
            prepState.cvt = [];
          }
          if (false) {
            console.log("---EXEC PREP---");
            prepState.step = -1;
          }
          try {
            exec(prepState);
          } catch (e) {
            if (this._errorState < 2) {
              console.log("Hinting error in PREP:" + e);
            }
            this._errorState = 2;
          }
        }
        if (this._errorState > 1) return;
        try {
          return execGlyph(glyph, prepState);
        } catch (e) {
          if (this._errorState < 1) {
            console.log("Hinting error:" + e);
            console.log("Note: further hinting errors are silenced");
          }
          this._errorState = 1;
          return void 0;
        }
      };
      execGlyph = function(glyph, prepState) {
        const xScale = prepState.ppem / prepState.font.unitsPerEm;
        const yScale = xScale;
        let components = glyph.components;
        let contours;
        let gZone;
        let state;
        State.prototype = prepState;
        if (!components) {
          state = new State("glyf", glyph.instructions);
          state.instructionCount = 0;
          state.callDepth = 0;
          if (false) {
            console.log("---EXEC GLYPH---");
            state.step = -1;
          }
          execComponent(glyph, state, xScale, yScale);
          gZone = state.gZone;
        } else {
          const font4 = prepState.font;
          gZone = [];
          contours = [];
          for (let i = 0; i < components.length; i++) {
            const c2 = components[i];
            const cg = font4.glyphs.get(c2.glyphIndex);
            state = new State("glyf", cg.instructions);
            state.instructionCount = 0;
            state.callDepth = 0;
            if (false) {
              console.log("---EXEC COMP " + i + "---");
              state.step = -1;
            }
            execComponent(cg, state, xScale, yScale);
            const dx = Math.round(c2.dx * xScale);
            const dy = Math.round(c2.dy * yScale);
            const gz = state.gZone;
            const cc = state.contours;
            for (let pi = 0; pi < gz.length; pi++) {
              const p = gz[pi];
              p.xTouched = p.yTouched = false;
              p.xo = p.x = p.x + dx;
              p.yo = p.y = p.y + dy;
            }
            const gLen = gZone.length;
            gZone.push.apply(gZone, gz);
            for (let j = 0; j < cc.length; j++) {
              contours.push(cc[j] + gLen);
            }
          }
          if (glyph.instructions && !state.inhibitGridFit) {
            state = new State("glyf", glyph.instructions);
            state.gZone = state.z0 = state.z1 = state.z2 = gZone;
            state.contours = contours;
            gZone.push(
              new HPoint(0, 0),
              new HPoint(Math.round(glyph.advanceWidth * xScale), 0)
            );
            if (false) {
              console.log("---EXEC COMPOSITE---");
              state.step = -1;
            }
            exec(state);
            gZone.length -= 2;
          }
        }
        return gZone;
      };
      execComponent = function(glyph, state, xScale, yScale) {
        const points = glyph.points || [];
        const pLen = points.length;
        const gZone = state.gZone = state.z0 = state.z1 = state.z2 = [];
        const contours = state.contours = [];
        let cp;
        for (let i = 0; i < pLen; i++) {
          cp = points[i];
          gZone[i] = new HPoint(
            cp.x * xScale,
            cp.y * yScale,
            cp.lastPointOfContour,
            cp.onCurve
          );
        }
        let sp;
        let np;
        for (let i = 0; i < pLen; i++) {
          cp = gZone[i];
          if (!sp) {
            sp = cp;
            contours.push(i);
          }
          if (cp.lastPointOfContour) {
            cp.nextPointOnContour = sp;
            sp.prevPointOnContour = cp;
            sp = void 0;
          } else {
            np = gZone[i + 1];
            cp.nextPointOnContour = np;
            np.prevPointOnContour = cp;
          }
        }
        if (state.inhibitGridFit) return;
        if (false) {
          console.log("PROCESSING GLYPH", state.stack);
          for (let i = 0; i < pLen; i++) {
            console.log(i, gZone[i].x, gZone[i].y);
          }
        }
        gZone.push(
          new HPoint(0, 0),
          new HPoint(Math.round(glyph.advanceWidth * xScale), 0)
        );
        exec(state);
        gZone.length -= 2;
        if (false) {
          console.log("FINISHED GLYPH", state.stack);
          for (let i = 0; i < pLen; i++) {
            console.log(i, gZone[i].x, gZone[i].y);
          }
        }
      };
      exec = function(state) {
        let prog = state.prog;
        if (!prog) return;
        const pLen = prog.length;
        let ins;
        for (state.ip = 0; state.ip < pLen; state.ip++) {
          if (++state.instructionCount > MAX_INSTRUCTIONS) {
            throw new Error(
              "Hinting instructions exceeded maximum of " + MAX_INSTRUCTIONS
            );
          }
          if (false) state.step++;
          ins = instructionTable[prog[state.ip]];
          if (!ins) {
            throw new Error(
              "unknown instruction: 0x" + Number(prog[state.ip]).toString(16)
            );
          }
          ins(state);
        }
      };
      function initTZone(state) {
        const tZone = state.tZone = new Array(state.gZone.length);
        for (let i = 0; i < tZone.length; i++) {
          tZone[i] = new HPoint(0, 0);
        }
      }
      function skip(state, handleElse) {
        const prog = state.prog;
        let ip = state.ip;
        let nesting = 1;
        let ins;
        do {
          ins = prog[++ip];
          if (ins === 88)
            nesting++;
          else if (ins === 89)
            nesting--;
          else if (ins === 64)
            ip += prog[ip + 1] + 1;
          else if (ins === 65)
            ip += 2 * prog[ip + 1] + 1;
          else if (ins >= 176 && ins <= 183)
            ip += ins - 176 + 1;
          else if (ins >= 184 && ins <= 191)
            ip += (ins - 184 + 1) * 2;
          else if (handleElse && nesting === 1 && ins === 27)
            break;
        } while (nesting > 0);
        state.ip = ip;
      }
      function SVTCA(v, state) {
        if (false) console.log(state.step, "SVTCA[" + v.axis + "]");
        state.fv = state.pv = state.dpv = v;
      }
      function SPVTCA(v, state) {
        if (false) console.log(state.step, "SPVTCA[" + v.axis + "]");
        state.pv = state.dpv = v;
      }
      function SFVTCA(v, state) {
        if (false) console.log(state.step, "SFVTCA[" + v.axis + "]");
        state.fv = v;
      }
      function SPVTL(a, state) {
        const stack = state.stack;
        const p2i = stack.pop();
        const p1i = stack.pop();
        const p2 = state.z2[p2i];
        const p1 = state.z1[p1i];
        if (false) console.log("SPVTL[" + a + "]", p2i, p1i);
        let dx;
        let dy;
        if (!a) {
          dx = p1.x - p2.x;
          dy = p1.y - p2.y;
        } else {
          dx = p2.y - p1.y;
          dy = p1.x - p2.x;
        }
        state.pv = state.dpv = getUnitVector(dx, dy);
      }
      function SFVTL(a, state) {
        const stack = state.stack;
        const p2i = stack.pop();
        const p1i = stack.pop();
        const p2 = state.z2[p2i];
        const p1 = state.z1[p1i];
        if (false) console.log("SFVTL[" + a + "]", p2i, p1i);
        let dx;
        let dy;
        if (!a) {
          dx = p1.x - p2.x;
          dy = p1.y - p2.y;
        } else {
          dx = p2.y - p1.y;
          dy = p1.x - p2.x;
        }
        state.fv = getUnitVector(dx, dy);
      }
      function SPVFS(state) {
        const stack = state.stack;
        const y = stack.pop();
        const x = stack.pop();
        if (false) console.log(state.step, "SPVFS[]", y, x);
        state.pv = state.dpv = getUnitVector(x, y);
      }
      function SFVFS(state) {
        const stack = state.stack;
        const y = stack.pop();
        const x = stack.pop();
        if (false) console.log(state.step, "SPVFS[]", y, x);
        state.fv = getUnitVector(x, y);
      }
      function GPV(state) {
        const stack = state.stack;
        const pv = state.pv;
        if (false) console.log(state.step, "GPV[]");
        stack.push(pv.x * 16384);
        stack.push(pv.y * 16384);
      }
      function GFV(state) {
        const stack = state.stack;
        const fv = state.fv;
        if (false) console.log(state.step, "GFV[]");
        stack.push(fv.x * 16384);
        stack.push(fv.y * 16384);
      }
      function SFVTPV(state) {
        state.fv = state.pv;
        if (false) console.log(state.step, "SFVTPV[]");
      }
      function ISECT(state) {
        const stack = state.stack;
        const pa0i = stack.pop();
        const pa1i = stack.pop();
        const pb0i = stack.pop();
        const pb1i = stack.pop();
        const pi = stack.pop();
        const z0 = state.z0;
        const z1 = state.z1;
        const pa0 = z0[pa0i];
        const pa1 = z0[pa1i];
        const pb0 = z1[pb0i];
        const pb1 = z1[pb1i];
        const p = state.z2[pi];
        if (false) console.log("ISECT[], ", pa0i, pa1i, pb0i, pb1i, pi);
        const x1 = pa0.x;
        const y1 = pa0.y;
        const x2 = pa1.x;
        const y2 = pa1.y;
        const x3 = pb0.x;
        const y3 = pb0.y;
        const x4 = pb1.x;
        const y4 = pb1.y;
        const div = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
        const f1 = x1 * y2 - y1 * x2;
        const f2 = x3 * y4 - y3 * x4;
        p.x = (f1 * (x3 - x4) - f2 * (x1 - x2)) / div;
        p.y = (f1 * (y3 - y4) - f2 * (y1 - y2)) / div;
      }
      function SRP0(state) {
        state.rp0 = state.stack.pop();
        if (false) console.log(state.step, "SRP0[]", state.rp0);
      }
      function SRP1(state) {
        state.rp1 = state.stack.pop();
        if (false) console.log(state.step, "SRP1[]", state.rp1);
      }
      function SRP2(state) {
        state.rp2 = state.stack.pop();
        if (false) console.log(state.step, "SRP2[]", state.rp2);
      }
      function SZP0(state) {
        const n3 = state.stack.pop();
        if (false) console.log(state.step, "SZP0[]", n3);
        state.zp0 = n3;
        switch (n3) {
          case 0:
            if (!state.tZone) initTZone(state);
            state.z0 = state.tZone;
            break;
          case 1:
            state.z0 = state.gZone;
            break;
          default:
            throw new Error("Invalid zone pointer");
        }
      }
      function SZP1(state) {
        const n3 = state.stack.pop();
        if (false) console.log(state.step, "SZP1[]", n3);
        state.zp1 = n3;
        switch (n3) {
          case 0:
            if (!state.tZone) initTZone(state);
            state.z1 = state.tZone;
            break;
          case 1:
            state.z1 = state.gZone;
            break;
          default:
            throw new Error("Invalid zone pointer");
        }
      }
      function SZP2(state) {
        const n3 = state.stack.pop();
        if (false) console.log(state.step, "SZP2[]", n3);
        state.zp2 = n3;
        switch (n3) {
          case 0:
            if (!state.tZone) initTZone(state);
            state.z2 = state.tZone;
            break;
          case 1:
            state.z2 = state.gZone;
            break;
          default:
            throw new Error("Invalid zone pointer");
        }
      }
      function SZPS(state) {
        const n3 = state.stack.pop();
        if (false) console.log(state.step, "SZPS[]", n3);
        state.zp0 = state.zp1 = state.zp2 = n3;
        switch (n3) {
          case 0:
            if (!state.tZone) initTZone(state);
            state.z0 = state.z1 = state.z2 = state.tZone;
            break;
          case 1:
            state.z0 = state.z1 = state.z2 = state.gZone;
            break;
          default:
            throw new Error("Invalid zone pointer");
        }
      }
      function SLOOP(state) {
        state.loop = state.stack.pop();
        if (state.loop > MAX_LOOP_COUNT) {
          state.loop = MAX_LOOP_COUNT;
        }
        if (false) console.log(state.step, "SLOOP[]", state.loop);
      }
      function RTG(state) {
        if (false) console.log(state.step, "RTG[]");
        state.round = roundToGrid;
      }
      function RTHG(state) {
        if (false) console.log(state.step, "RTHG[]");
        state.round = roundToHalfGrid;
      }
      function SMD(state) {
        const d = state.stack.pop();
        if (false) console.log(state.step, "SMD[]", d);
        state.minDis = d / 64;
      }
      function ELSE(state) {
        if (false) console.log(state.step, "ELSE[]");
        skip(state, false);
      }
      function JMPR(state) {
        const o = state.stack.pop();
        if (false) console.log(state.step, "JMPR[]", o);
        state.ip += o - 1;
      }
      function SCVTCI(state) {
        const n3 = state.stack.pop();
        if (false) console.log(state.step, "SCVTCI[]", n3);
        state.cvCutIn = n3 / 64;
      }
      function DUP(state) {
        const stack = state.stack;
        if (false) console.log(state.step, "DUP[]");
        stack.push(stack[stack.length - 1]);
      }
      function POP(state) {
        if (false) console.log(state.step, "POP[]");
        state.stack.pop();
      }
      function CLEAR(state) {
        if (false) console.log(state.step, "CLEAR[]");
        state.stack.length = 0;
      }
      function SWAP(state) {
        const stack = state.stack;
        const a = stack.pop();
        const b = stack.pop();
        if (false) console.log(state.step, "SWAP[]");
        stack.push(a);
        stack.push(b);
      }
      function DEPTH(state) {
        const stack = state.stack;
        if (false) console.log(state.step, "DEPTH[]");
        stack.push(stack.length);
      }
      function LOOPCALL(state) {
        const stack = state.stack;
        const fn = stack.pop();
        let c2 = stack.pop();
        if (c2 > MAX_LOOP_COUNT) c2 = MAX_LOOP_COUNT;
        if (false) console.log(state.step, "LOOPCALL[]", fn, c2);
        if (++state.callDepth > MAX_CALL_DEPTH2) {
          throw new Error("Hinting call depth exceeded maximum of " + MAX_CALL_DEPTH2);
        }
        const cip = state.ip;
        const cprog = state.prog;
        state.prog = state.funcs[fn];
        for (let i = 0; i < c2; i++) {
          exec(state);
          if (false) console.log(
            ++state.step,
            i + 1 < c2 ? "next loopcall" : "done loopcall",
            i
          );
        }
        state.ip = cip;
        state.prog = cprog;
        state.callDepth--;
      }
      function CALL3(state) {
        const fn = state.stack.pop();
        if (false) console.log(state.step, "CALL[]", fn);
        if (++state.callDepth > MAX_CALL_DEPTH2) {
          throw new Error("Hinting call depth exceeded maximum of " + MAX_CALL_DEPTH2);
        }
        const cip = state.ip;
        const cprog = state.prog;
        state.prog = state.funcs[fn];
        exec(state);
        state.ip = cip;
        state.prog = cprog;
        state.callDepth--;
        if (false) console.log(++state.step, "returning from", fn);
      }
      function CINDEX(state) {
        const stack = state.stack;
        const k2 = stack.pop();
        if (false) console.log(state.step, "CINDEX[]", k2);
        stack.push(stack[stack.length - k2]);
      }
      function MINDEX(state) {
        const stack = state.stack;
        const k2 = stack.pop();
        if (false) console.log(state.step, "MINDEX[]", k2);
        stack.push(stack.splice(stack.length - k2, 1)[0]);
      }
      function FDEF(state) {
        if (state.env !== "fpgm") throw new Error("FDEF not allowed here");
        const stack = state.stack;
        const prog = state.prog;
        let ip = state.ip;
        const fn = stack.pop();
        const ipBegin = ip;
        if (false) console.log(state.step, "FDEF[]", fn);
        while (prog[++ip] !== 45) ;
        state.ip = ip;
        state.funcs[fn] = prog.slice(ipBegin + 1, ip);
      }
      function MDAP(round, state) {
        const pi = state.stack.pop();
        const p = state.z0[pi];
        const fv = state.fv;
        const pv = state.pv;
        if (false) console.log(state.step, "MDAP[" + round + "]", pi);
        let d = pv.distance(p, HPZero);
        if (round) d = state.round(d);
        fv.setRelative(p, HPZero, d, pv);
        fv.touch(p);
        state.rp0 = state.rp1 = pi;
      }
      function IUP(v, state) {
        const z2 = state.z2;
        const pLen = z2.length - 2;
        let cp;
        let pp;
        let np;
        if (false) console.log(state.step, "IUP[" + v.axis + "]");
        for (let i = 0; i < pLen; i++) {
          cp = z2[i];
          if (v.touched(cp)) continue;
          pp = cp.prevTouched(v);
          if (pp === cp) continue;
          np = cp.nextTouched(v);
          if (pp === np) {
            v.setRelative(cp, cp, v.distance(pp, pp, false, true), v, true);
          }
          v.interpolate(cp, pp, np, v);
        }
      }
      function SHP(a, state) {
        const stack = state.stack;
        const rpi = a ? state.rp1 : state.rp2;
        const rp = (a ? state.z0 : state.z1)[rpi];
        const fv = state.fv;
        const pv = state.pv;
        let loop = state.loop;
        const z2 = state.z2;
        while (loop--) {
          const pi = stack.pop();
          const p = z2[pi];
          const d = pv.distance(rp, rp, false, true);
          fv.setRelative(p, p, d, pv);
          fv.touch(p);
          if (false) {
            console.log(
              state.step,
              (state.loop > 1 ? "loop " + (state.loop - loop) + ": " : "") + "SHP[" + (a ? "rp1" : "rp2") + "]",
              pi
            );
          }
        }
        state.loop = 1;
      }
      function SHC(a, state) {
        const stack = state.stack;
        const rpi = a ? state.rp1 : state.rp2;
        const rp = (a ? state.z0 : state.z1)[rpi];
        const fv = state.fv;
        const pv = state.pv;
        const ci = stack.pop();
        const sp = state.z2[state.contours[ci]];
        let p = sp;
        if (false) console.log(state.step, "SHC[" + a + "]", ci);
        const d = pv.distance(rp, rp, false, true);
        do {
          if (p !== rp) fv.setRelative(p, p, d, pv);
          p = p.nextPointOnContour;
        } while (p !== sp);
      }
      function SHZ(a, state) {
        const stack = state.stack;
        const rpi = a ? state.rp1 : state.rp2;
        const rp = (a ? state.z0 : state.z1)[rpi];
        const fv = state.fv;
        const pv = state.pv;
        const e = stack.pop();
        if (false) console.log(state.step, "SHZ[" + a + "]", e);
        let z;
        switch (e) {
          case 0:
            z = state.tZone;
            break;
          case 1:
            z = state.gZone;
            break;
          default:
            throw new Error("Invalid zone");
        }
        let p;
        const d = pv.distance(rp, rp, false, true);
        const pLen = z.length - 2;
        for (let i = 0; i < pLen; i++) {
          p = z[i];
          fv.setRelative(p, p, d, pv);
        }
      }
      function SHPIX(state) {
        const stack = state.stack;
        let loop = state.loop;
        const fv = state.fv;
        const d = stack.pop() / 64;
        const z2 = state.z2;
        while (loop--) {
          const pi = stack.pop();
          const p = z2[pi];
          if (false) {
            console.log(
              state.step,
              (state.loop > 1 ? "loop " + (state.loop - loop) + ": " : "") + "SHPIX[]",
              pi,
              d
            );
          }
          fv.setRelative(p, p, d);
          fv.touch(p);
        }
        state.loop = 1;
      }
      function IP(state) {
        const stack = state.stack;
        const rp1i = state.rp1;
        const rp2i = state.rp2;
        let loop = state.loop;
        const rp1 = state.z0[rp1i];
        const rp2 = state.z1[rp2i];
        const fv = state.fv;
        const pv = state.dpv;
        const z2 = state.z2;
        while (loop--) {
          const pi = stack.pop();
          const p = z2[pi];
          if (false) {
            console.log(
              state.step,
              (state.loop > 1 ? "loop " + (state.loop - loop) + ": " : "") + "IP[]",
              pi,
              rp1i,
              "<->",
              rp2i
            );
          }
          fv.interpolate(p, rp1, rp2, pv);
          fv.touch(p);
        }
        state.loop = 1;
      }
      function MSIRP(a, state) {
        const stack = state.stack;
        const d = stack.pop() / 64;
        const pi = stack.pop();
        const p = state.z1[pi];
        const rp0 = state.z0[state.rp0];
        const fv = state.fv;
        const pv = state.pv;
        fv.setRelative(p, rp0, d, pv);
        fv.touch(p);
        if (false) console.log(state.step, "MSIRP[" + a + "]", d, pi);
        state.rp1 = state.rp0;
        state.rp2 = pi;
        if (a) state.rp0 = pi;
      }
      function ALIGNRP(state) {
        const stack = state.stack;
        const rp0i = state.rp0;
        const rp0 = state.z0[rp0i];
        let loop = state.loop;
        const fv = state.fv;
        const pv = state.pv;
        const z1 = state.z1;
        while (loop--) {
          const pi = stack.pop();
          const p = z1[pi];
          if (false) {
            console.log(
              state.step,
              (state.loop > 1 ? "loop " + (state.loop - loop) + ": " : "") + "ALIGNRP[]",
              pi
            );
          }
          fv.setRelative(p, rp0, 0, pv);
          fv.touch(p);
        }
        state.loop = 1;
      }
      function RTDG(state) {
        if (false) console.log(state.step, "RTDG[]");
        state.round = roundToDoubleGrid;
      }
      function MIAP(round, state) {
        const stack = state.stack;
        const n3 = stack.pop();
        const pi = stack.pop();
        const p = state.z0[pi];
        const fv = state.fv;
        const pv = state.pv;
        let cv = state.cvt[n3];
        if (false) {
          console.log(
            state.step,
            "MIAP[" + round + "]",
            n3,
            "(",
            cv,
            ")",
            pi
          );
        }
        let d = pv.distance(p, HPZero);
        if (round) {
          if (Math.abs(d - cv) < state.cvCutIn) d = cv;
          d = state.round(d);
        }
        fv.setRelative(p, HPZero, d, pv);
        if (state.zp0 === 0) {
          p.xo = p.x;
          p.yo = p.y;
        }
        fv.touch(p);
        state.rp0 = state.rp1 = pi;
      }
      function NPUSHB(state) {
        const prog = state.prog;
        let ip = state.ip;
        const stack = state.stack;
        const n3 = prog[++ip];
        if (false) console.log(state.step, "NPUSHB[]", n3);
        for (let i = 0; i < n3; i++) stack.push(prog[++ip]);
        state.ip = ip;
      }
      function NPUSHW(state) {
        let ip = state.ip;
        const prog = state.prog;
        const stack = state.stack;
        const n3 = prog[++ip];
        if (false) console.log(state.step, "NPUSHW[]", n3);
        for (let i = 0; i < n3; i++) {
          let w = prog[++ip] << 8 | prog[++ip];
          if (w & 32768) w = -((w ^ 65535) + 1);
          stack.push(w);
        }
        state.ip = ip;
      }
      function WS(state) {
        const stack = state.stack;
        let store = state.store;
        if (!store) store = state.store = [];
        const v = stack.pop();
        const l = stack.pop();
        if (false) console.log(state.step, "WS", v, l);
        store[l] = v;
      }
      function RS(state) {
        const stack = state.stack;
        const store = state.store;
        const l = stack.pop();
        if (false) console.log(state.step, "RS", l);
        const v = store && store[l] || 0;
        stack.push(v);
      }
      function WCVTP(state) {
        const stack = state.stack;
        const v = stack.pop();
        const l = stack.pop();
        if (false) console.log(state.step, "WCVTP", v, l);
        state.cvt[l] = v / 64;
      }
      function RCVT(state) {
        const stack = state.stack;
        const cvte = stack.pop();
        if (false) console.log(state.step, "RCVT", cvte);
        stack.push(state.cvt[cvte] * 64);
      }
      function GC(a, state) {
        const stack = state.stack;
        const pi = stack.pop();
        const p = state.z2[pi];
        if (false) console.log(state.step, "GC[" + a + "]", pi);
        stack.push(state.dpv.distance(p, HPZero, a, false) * 64);
      }
      function MD(a, state) {
        const stack = state.stack;
        const pi2 = stack.pop();
        const pi1 = stack.pop();
        const p2 = state.z1[pi2];
        const p1 = state.z0[pi1];
        const d = state.dpv.distance(p1, p2, a, a);
        if (false) console.log(state.step, "MD[" + a + "]", pi2, pi1, "->", d);
        state.stack.push(Math.round(d * 64));
      }
      function MPPEM(state) {
        if (false) console.log(state.step, "MPPEM[]");
        state.stack.push(state.ppem);
      }
      function FLIPON(state) {
        if (false) console.log(state.step, "FLIPON[]");
        state.autoFlip = true;
      }
      function LT(state) {
        const stack = state.stack;
        const e2 = stack.pop();
        const e1 = stack.pop();
        if (false) console.log(state.step, "LT[]", e2, e1);
        stack.push(e1 < e2 ? 1 : 0);
      }
      function LTEQ(state) {
        const stack = state.stack;
        const e2 = stack.pop();
        const e1 = stack.pop();
        if (false) console.log(state.step, "LTEQ[]", e2, e1);
        stack.push(e1 <= e2 ? 1 : 0);
      }
      function GT(state) {
        const stack = state.stack;
        const e2 = stack.pop();
        const e1 = stack.pop();
        if (false) console.log(state.step, "GT[]", e2, e1);
        stack.push(e1 > e2 ? 1 : 0);
      }
      function GTEQ(state) {
        const stack = state.stack;
        const e2 = stack.pop();
        const e1 = stack.pop();
        if (false) console.log(state.step, "GTEQ[]", e2, e1);
        stack.push(e1 >= e2 ? 1 : 0);
      }
      function EQ(state) {
        const stack = state.stack;
        const e2 = stack.pop();
        const e1 = stack.pop();
        if (false) console.log(state.step, "EQ[]", e2, e1);
        stack.push(e2 === e1 ? 1 : 0);
      }
      function NEQ(state) {
        const stack = state.stack;
        const e2 = stack.pop();
        const e1 = stack.pop();
        if (false) console.log(state.step, "NEQ[]", e2, e1);
        stack.push(e2 !== e1 ? 1 : 0);
      }
      function ODD(state) {
        const stack = state.stack;
        const n3 = stack.pop();
        if (false) console.log(state.step, "ODD[]", n3);
        stack.push(Math.trunc(n3) & 1 ? 1 : 0);
      }
      function EVEN(state) {
        const stack = state.stack;
        const n3 = stack.pop();
        if (false) console.log(state.step, "EVEN[]", n3);
        stack.push(Math.trunc(n3) & 1 ? 0 : 1);
      }
      function IF(state) {
        let test = state.stack.pop();
        let ins;
        if (false) console.log(state.step, "IF[]", test);
        if (!test) {
          skip(state, true);
          if (false) console.log(state.step, ins === 27 ? "ELSE[]" : "EIF[]");
        }
      }
      function EIF(state) {
        if (false) console.log(state.step, "EIF[]");
      }
      function AND(state) {
        const stack = state.stack;
        const e2 = stack.pop();
        const e1 = stack.pop();
        if (false) console.log(state.step, "AND[]", e2, e1);
        stack.push(e2 && e1 ? 1 : 0);
      }
      function OR(state) {
        const stack = state.stack;
        const e2 = stack.pop();
        const e1 = stack.pop();
        if (false) console.log(state.step, "OR[]", e2, e1);
        stack.push(e2 || e1 ? 1 : 0);
      }
      function NOT(state) {
        const stack = state.stack;
        const e = stack.pop();
        if (false) console.log(state.step, "NOT[]", e);
        stack.push(e ? 0 : 1);
      }
      function DELTAP123(b, state) {
        const stack = state.stack;
        const n3 = stack.pop();
        const fv = state.fv;
        const pv = state.pv;
        const ppem = state.ppem;
        const base = state.deltaBase + (b - 1) * 16;
        const ds = state.deltaShift;
        const z0 = state.z0;
        if (false) console.log(state.step, "DELTAP[" + b + "]", n3, stack);
        for (let i = 0; i < n3; i++) {
          const pi = stack.pop();
          const arg = stack.pop();
          const appem = base + ((arg & 240) >> 4);
          if (appem !== ppem) continue;
          let mag = (arg & 15) - 8;
          if (mag >= 0) mag++;
          if (false) console.log(state.step, "DELTAPFIX", pi, "by", mag * ds);
          const p = z0[pi];
          fv.setRelative(p, p, mag * ds, pv);
        }
      }
      function SDB(state) {
        const stack = state.stack;
        const n3 = stack.pop();
        if (false) console.log(state.step, "SDB[]", n3);
        state.deltaBase = n3;
      }
      function SDS(state) {
        const stack = state.stack;
        const n3 = stack.pop();
        if (false) console.log(state.step, "SDS[]", n3);
        state.deltaShift = Math.pow(0.5, n3);
      }
      function ADD(state) {
        const stack = state.stack;
        const n22 = stack.pop();
        const n1 = stack.pop();
        if (false) console.log(state.step, "ADD[]", n22, n1);
        stack.push(n1 + n22);
      }
      function SUB(state) {
        const stack = state.stack;
        const n22 = stack.pop();
        const n1 = stack.pop();
        if (false) console.log(state.step, "SUB[]", n22, n1);
        stack.push(n1 - n22);
      }
      function DIV(state) {
        const stack = state.stack;
        const n22 = stack.pop();
        const n1 = stack.pop();
        if (false) console.log(state.step, "DIV[]", n22, n1);
        stack.push(n1 * 64 / n22);
      }
      function MUL(state) {
        const stack = state.stack;
        const n22 = stack.pop();
        const n1 = stack.pop();
        if (false) console.log(state.step, "MUL[]", n22, n1);
        stack.push(n1 * n22 / 64);
      }
      function ABS(state) {
        const stack = state.stack;
        const n3 = stack.pop();
        if (false) console.log(state.step, "ABS[]", n3);
        stack.push(Math.abs(n3));
      }
      function NEG(state) {
        const stack = state.stack;
        let n3 = stack.pop();
        if (false) console.log(state.step, "NEG[]", n3);
        stack.push(-n3);
      }
      function FLOOR(state) {
        const stack = state.stack;
        const n3 = stack.pop();
        if (false) console.log(state.step, "FLOOR[]", n3);
        stack.push(Math.floor(n3 / 64) * 64);
      }
      function CEILING(state) {
        const stack = state.stack;
        const n3 = stack.pop();
        if (false) console.log(state.step, "CEILING[]", n3);
        stack.push(Math.ceil(n3 / 64) * 64);
      }
      function ROUND(dt, state) {
        const stack = state.stack;
        const n3 = stack.pop();
        if (false) console.log(state.step, "ROUND[]");
        stack.push(state.round(n3 / 64) * 64);
      }
      function WCVTF(state) {
        const stack = state.stack;
        const v = stack.pop();
        const l = stack.pop();
        if (false) console.log(state.step, "WCVTF[]", v, l);
        state.cvt[l] = v * state.ppem / state.font.unitsPerEm;
      }
      function DELTAC123(b, state) {
        const stack = state.stack;
        const n3 = stack.pop();
        const ppem = state.ppem;
        const base = state.deltaBase + (b - 1) * 16;
        const ds = state.deltaShift;
        if (false) console.log(state.step, "DELTAC[" + b + "]", n3, stack);
        for (let i = 0; i < n3; i++) {
          const c2 = stack.pop();
          const arg = stack.pop();
          const appem = base + ((arg & 240) >> 4);
          if (appem !== ppem) continue;
          let mag = (arg & 15) - 8;
          if (mag >= 0) mag++;
          const delta = mag * ds;
          if (false) console.log(state.step, "DELTACFIX", c2, "by", delta);
          state.cvt[c2] += delta;
        }
      }
      function SROUND(state) {
        let n3 = state.stack.pop();
        if (false) console.log(state.step, "SROUND[]", n3);
        state.round = roundSuper;
        let period;
        switch (n3 & 192) {
          case 0:
            period = 0.5;
            break;
          case 64:
            period = 1;
            break;
          case 128:
            period = 2;
            break;
          default:
            throw new Error("invalid SROUND value");
        }
        state.srPeriod = period;
        switch (n3 & 48) {
          case 0:
            state.srPhase = 0;
            break;
          case 16:
            state.srPhase = 0.25 * period;
            break;
          case 32:
            state.srPhase = 0.5 * period;
            break;
          case 48:
            state.srPhase = 0.75 * period;
            break;
          default:
            throw new Error("invalid SROUND value");
        }
        n3 &= 15;
        if (n3 === 0) state.srThreshold = 0;
        else state.srThreshold = (n3 / 8 - 0.5) * period;
      }
      function S45ROUND(state) {
        let n3 = state.stack.pop();
        if (false) console.log(state.step, "S45ROUND[]", n3);
        state.round = roundSuper;
        let period;
        switch (n3 & 192) {
          case 0:
            period = Math.sqrt(2) / 2;
            break;
          case 64:
            period = Math.sqrt(2);
            break;
          case 128:
            period = 2 * Math.sqrt(2);
            break;
          default:
            throw new Error("invalid S45ROUND value");
        }
        state.srPeriod = period;
        switch (n3 & 48) {
          case 0:
            state.srPhase = 0;
            break;
          case 16:
            state.srPhase = 0.25 * period;
            break;
          case 32:
            state.srPhase = 0.5 * period;
            break;
          case 48:
            state.srPhase = 0.75 * period;
            break;
          default:
            throw new Error("invalid S45ROUND value");
        }
        n3 &= 15;
        if (n3 === 0) state.srThreshold = 0;
        else state.srThreshold = (n3 / 8 - 0.5) * period;
      }
      function ROFF(state) {
        if (false) console.log(state.step, "ROFF[]");
        state.round = roundOff;
      }
      function RUTG(state) {
        if (false) console.log(state.step, "RUTG[]");
        state.round = roundUpToGrid;
      }
      function RDTG(state) {
        if (false) console.log(state.step, "RDTG[]");
        state.round = roundDownToGrid;
      }
      function SCANCTRL(state) {
        const n3 = state.stack.pop();
        if (false) console.log(state.step, "SCANCTRL[]", n3);
      }
      function SDPVTL(a, state) {
        const stack = state.stack;
        const p2i = stack.pop();
        const p1i = stack.pop();
        const p2 = state.z2[p2i];
        const p1 = state.z1[p1i];
        if (false) console.log(state.step, "SDPVTL[" + a + "]", p2i, p1i);
        let dx;
        let dy;
        if (!a) {
          dx = p1.x - p2.x;
          dy = p1.y - p2.y;
        } else {
          dx = p2.y - p1.y;
          dy = p1.x - p2.x;
        }
        state.dpv = getUnitVector(dx, dy);
      }
      function GETINFO(state) {
        const stack = state.stack;
        const sel = stack.pop();
        let r = 0;
        if (false) console.log(state.step, "GETINFO[]", sel);
        if (sel & 1) r = 35;
        if (sel & 32) r |= 4096;
        stack.push(r);
      }
      function ROLL(state) {
        const stack = state.stack;
        const a = stack.pop();
        const b = stack.pop();
        const c2 = stack.pop();
        if (false) console.log(state.step, "ROLL[]");
        stack.push(b);
        stack.push(a);
        stack.push(c2);
      }
      function MAX(state) {
        const stack = state.stack;
        const e2 = stack.pop();
        const e1 = stack.pop();
        if (false) console.log(state.step, "MAX[]", e2, e1);
        stack.push(Math.max(e1, e2));
      }
      function MIN(state) {
        const stack = state.stack;
        const e2 = stack.pop();
        const e1 = stack.pop();
        if (false) console.log(state.step, "MIN[]", e2, e1);
        stack.push(Math.min(e1, e2));
      }
      function SCANTYPE(state) {
        const n3 = state.stack.pop();
        if (false) console.log(state.step, "SCANTYPE[]", n3);
      }
      function INSTCTRL(state) {
        const s = state.stack.pop();
        let v = state.stack.pop();
        if (false) console.log(state.step, "INSTCTRL[]", s, v);
        switch (s) {
          case 1:
            state.inhibitGridFit = !!v;
            return;
          case 2:
            state.ignoreCvt = !!v;
            return;
          default:
            throw new Error("invalid INSTCTRL[] selector");
        }
      }
      function PUSHB(n3, state) {
        const stack = state.stack;
        const prog = state.prog;
        let ip = state.ip;
        if (false) console.log(state.step, "PUSHB[" + n3 + "]");
        for (let i = 0; i < n3; i++) stack.push(prog[++ip]);
        state.ip = ip;
      }
      function PUSHW(n3, state) {
        let ip = state.ip;
        const prog = state.prog;
        const stack = state.stack;
        if (false) console.log(state.ip, "PUSHW[" + n3 + "]");
        for (let i = 0; i < n3; i++) {
          let w = prog[++ip] << 8 | prog[++ip];
          if (w & 32768) w = -((w ^ 65535) + 1);
          stack.push(w);
        }
        state.ip = ip;
      }
      function MDRP_MIRP(indirect, setRp0, keepD, ro, dt, state) {
        const stack = state.stack;
        const cvte = indirect && stack.pop();
        const pi = stack.pop();
        const rp0i = state.rp0;
        const rp = state.z0[rp0i];
        const p = state.z1[pi];
        const md = state.minDis;
        const fv = state.fv;
        const pv = state.dpv;
        let od;
        let d;
        let sign;
        let cv;
        d = od = pv.distance(p, rp, true, true);
        sign = d >= 0 ? 1 : -1;
        d = Math.abs(d);
        if (indirect) {
          cv = state.cvt[cvte];
          if (ro && Math.abs(d - cv) < state.cvCutIn) d = cv;
        }
        if (keepD && d < md) d = md;
        if (ro) d = state.round(d);
        fv.setRelative(p, rp, sign * d, pv);
        fv.touch(p);
        if (false) {
          console.log(
            state.step,
            (indirect ? "MIRP[" : "MDRP[") + (setRp0 ? "M" : "m") + (keepD ? ">" : "_") + (ro ? "R" : "_") + (dt === 0 ? "Gr" : dt === 1 ? "Bl" : dt === 2 ? "Wh" : "") + "]",
            indirect ? cvte + "(" + state.cvt[cvte] + "," + cv + ")" : "",
            pi,
            "(d =",
            od,
            "->",
            sign * d,
            ")"
          );
        }
        state.rp1 = state.rp0;
        state.rp2 = pi;
        if (setRp0) state.rp0 = pi;
      }
      instructionTable = [
        /* 0x00 */
        SVTCA.bind(void 0, yUnitVector),
        /* 0x01 */
        SVTCA.bind(void 0, xUnitVector),
        /* 0x02 */
        SPVTCA.bind(void 0, yUnitVector),
        /* 0x03 */
        SPVTCA.bind(void 0, xUnitVector),
        /* 0x04 */
        SFVTCA.bind(void 0, yUnitVector),
        /* 0x05 */
        SFVTCA.bind(void 0, xUnitVector),
        /* 0x06 */
        SPVTL.bind(void 0, 0),
        /* 0x07 */
        SPVTL.bind(void 0, 1),
        /* 0x08 */
        SFVTL.bind(void 0, 0),
        /* 0x09 */
        SFVTL.bind(void 0, 1),
        /* 0x0A */
        SPVFS,
        /* 0x0B */
        SFVFS,
        /* 0x0C */
        GPV,
        /* 0x0D */
        GFV,
        /* 0x0E */
        SFVTPV,
        /* 0x0F */
        ISECT,
        /* 0x10 */
        SRP0,
        /* 0x11 */
        SRP1,
        /* 0x12 */
        SRP2,
        /* 0x13 */
        SZP0,
        /* 0x14 */
        SZP1,
        /* 0x15 */
        SZP2,
        /* 0x16 */
        SZPS,
        /* 0x17 */
        SLOOP,
        /* 0x18 */
        RTG,
        /* 0x19 */
        RTHG,
        /* 0x1A */
        SMD,
        /* 0x1B */
        ELSE,
        /* 0x1C */
        JMPR,
        /* 0x1D */
        SCVTCI,
        /* 0x1E */
        void 0,
        // TODO SSWCI
        /* 0x1F */
        void 0,
        // TODO SSW
        /* 0x20 */
        DUP,
        /* 0x21 */
        POP,
        /* 0x22 */
        CLEAR,
        /* 0x23 */
        SWAP,
        /* 0x24 */
        DEPTH,
        /* 0x25 */
        CINDEX,
        /* 0x26 */
        MINDEX,
        /* 0x27 */
        void 0,
        // TODO ALIGNPTS
        /* 0x28 */
        void 0,
        /* 0x29 */
        void 0,
        // TODO UTP
        /* 0x2A */
        LOOPCALL,
        /* 0x2B */
        CALL3,
        /* 0x2C */
        FDEF,
        /* 0x2D */
        void 0,
        // ENDF (eaten by FDEF)
        /* 0x2E */
        MDAP.bind(void 0, 0),
        /* 0x2F */
        MDAP.bind(void 0, 1),
        /* 0x30 */
        IUP.bind(void 0, yUnitVector),
        /* 0x31 */
        IUP.bind(void 0, xUnitVector),
        /* 0x32 */
        SHP.bind(void 0, 0),
        /* 0x33 */
        SHP.bind(void 0, 1),
        /* 0x34 */
        SHC.bind(void 0, 0),
        /* 0x35 */
        SHC.bind(void 0, 1),
        /* 0x36 */
        SHZ.bind(void 0, 0),
        /* 0x37 */
        SHZ.bind(void 0, 1),
        /* 0x38 */
        SHPIX,
        /* 0x39 */
        IP,
        /* 0x3A */
        MSIRP.bind(void 0, 0),
        /* 0x3B */
        MSIRP.bind(void 0, 1),
        /* 0x3C */
        ALIGNRP,
        /* 0x3D */
        RTDG,
        /* 0x3E */
        MIAP.bind(void 0, 0),
        /* 0x3F */
        MIAP.bind(void 0, 1),
        /* 0x40 */
        NPUSHB,
        /* 0x41 */
        NPUSHW,
        /* 0x42 */
        WS,
        /* 0x43 */
        RS,
        /* 0x44 */
        WCVTP,
        /* 0x45 */
        RCVT,
        /* 0x46 */
        GC.bind(void 0, 0),
        /* 0x47 */
        GC.bind(void 0, 1),
        /* 0x48 */
        void 0,
        // TODO SCFS
        /* 0x49 */
        MD.bind(void 0, 0),
        /* 0x4A */
        MD.bind(void 0, 1),
        /* 0x4B */
        MPPEM,
        /* 0x4C */
        void 0,
        // TODO MPS
        /* 0x4D */
        FLIPON,
        /* 0x4E */
        void 0,
        // TODO FLIPOFF
        /* 0x4F */
        void 0,
        // TODO DEBUG
        /* 0x50 */
        LT,
        /* 0x51 */
        LTEQ,
        /* 0x52 */
        GT,
        /* 0x53 */
        GTEQ,
        /* 0x54 */
        EQ,
        /* 0x55 */
        NEQ,
        /* 0x56 */
        ODD,
        /* 0x57 */
        EVEN,
        /* 0x58 */
        IF,
        /* 0x59 */
        EIF,
        /* 0x5A */
        AND,
        /* 0x5B */
        OR,
        /* 0x5C */
        NOT,
        /* 0x5D */
        DELTAP123.bind(void 0, 1),
        /* 0x5E */
        SDB,
        /* 0x5F */
        SDS,
        /* 0x60 */
        ADD,
        /* 0x61 */
        SUB,
        /* 0x62 */
        DIV,
        /* 0x63 */
        MUL,
        /* 0x64 */
        ABS,
        /* 0x65 */
        NEG,
        /* 0x66 */
        FLOOR,
        /* 0x67 */
        CEILING,
        /* 0x68 */
        ROUND.bind(void 0, 0),
        /* 0x69 */
        ROUND.bind(void 0, 1),
        /* 0x6A */
        ROUND.bind(void 0, 2),
        /* 0x6B */
        ROUND.bind(void 0, 3),
        /* 0x6C */
        void 0,
        // TODO NROUND[ab]
        /* 0x6D */
        void 0,
        // TODO NROUND[ab]
        /* 0x6E */
        void 0,
        // TODO NROUND[ab]
        /* 0x6F */
        void 0,
        // TODO NROUND[ab]
        /* 0x70 */
        WCVTF,
        /* 0x71 */
        DELTAP123.bind(void 0, 2),
        /* 0x72 */
        DELTAP123.bind(void 0, 3),
        /* 0x73 */
        DELTAC123.bind(void 0, 1),
        /* 0x74 */
        DELTAC123.bind(void 0, 2),
        /* 0x75 */
        DELTAC123.bind(void 0, 3),
        /* 0x76 */
        SROUND,
        /* 0x77 */
        S45ROUND,
        /* 0x78 */
        void 0,
        // TODO JROT[]
        /* 0x79 */
        void 0,
        // TODO JROF[]
        /* 0x7A */
        ROFF,
        /* 0x7B */
        void 0,
        /* 0x7C */
        RUTG,
        /* 0x7D */
        RDTG,
        /* 0x7E */
        POP,
        // actually SANGW, supposed to do only a pop though
        /* 0x7F */
        POP,
        // actually AA, supposed to do only a pop though
        /* 0x80 */
        void 0,
        // TODO FLIPPT
        /* 0x81 */
        void 0,
        // TODO FLIPRGON
        /* 0x82 */
        void 0,
        // TODO FLIPRGOFF
        /* 0x83 */
        void 0,
        /* 0x84 */
        void 0,
        /* 0x85 */
        SCANCTRL,
        /* 0x86 */
        SDPVTL.bind(void 0, 0),
        /* 0x87 */
        SDPVTL.bind(void 0, 1),
        /* 0x88 */
        GETINFO,
        /* 0x89 */
        void 0,
        // TODO IDEF
        /* 0x8A */
        ROLL,
        /* 0x8B */
        MAX,
        /* 0x8C */
        MIN,
        /* 0x8D */
        SCANTYPE,
        /* 0x8E */
        INSTCTRL,
        /* 0x8F */
        void 0,
        /* 0x90 */
        void 0,
        /* 0x91 */
        void 0,
        /* 0x92 */
        void 0,
        /* 0x93 */
        void 0,
        /* 0x94 */
        void 0,
        /* 0x95 */
        void 0,
        /* 0x96 */
        void 0,
        /* 0x97 */
        void 0,
        /* 0x98 */
        void 0,
        /* 0x99 */
        void 0,
        /* 0x9A */
        void 0,
        /* 0x9B */
        void 0,
        /* 0x9C */
        void 0,
        /* 0x9D */
        void 0,
        /* 0x9E */
        void 0,
        /* 0x9F */
        void 0,
        /* 0xA0 */
        void 0,
        /* 0xA1 */
        void 0,
        /* 0xA2 */
        void 0,
        /* 0xA3 */
        void 0,
        /* 0xA4 */
        void 0,
        /* 0xA5 */
        void 0,
        /* 0xA6 */
        void 0,
        /* 0xA7 */
        void 0,
        /* 0xA8 */
        void 0,
        /* 0xA9 */
        void 0,
        /* 0xAA */
        void 0,
        /* 0xAB */
        void 0,
        /* 0xAC */
        void 0,
        /* 0xAD */
        void 0,
        /* 0xAE */
        void 0,
        /* 0xAF */
        void 0,
        /* 0xB0 */
        PUSHB.bind(void 0, 1),
        /* 0xB1 */
        PUSHB.bind(void 0, 2),
        /* 0xB2 */
        PUSHB.bind(void 0, 3),
        /* 0xB3 */
        PUSHB.bind(void 0, 4),
        /* 0xB4 */
        PUSHB.bind(void 0, 5),
        /* 0xB5 */
        PUSHB.bind(void 0, 6),
        /* 0xB6 */
        PUSHB.bind(void 0, 7),
        /* 0xB7 */
        PUSHB.bind(void 0, 8),
        /* 0xB8 */
        PUSHW.bind(void 0, 1),
        /* 0xB9 */
        PUSHW.bind(void 0, 2),
        /* 0xBA */
        PUSHW.bind(void 0, 3),
        /* 0xBB */
        PUSHW.bind(void 0, 4),
        /* 0xBC */
        PUSHW.bind(void 0, 5),
        /* 0xBD */
        PUSHW.bind(void 0, 6),
        /* 0xBE */
        PUSHW.bind(void 0, 7),
        /* 0xBF */
        PUSHW.bind(void 0, 8),
        /* 0xC0 */
        MDRP_MIRP.bind(void 0, 0, 0, 0, 0, 0),
        /* 0xC1 */
        MDRP_MIRP.bind(void 0, 0, 0, 0, 0, 1),
        /* 0xC2 */
        MDRP_MIRP.bind(void 0, 0, 0, 0, 0, 2),
        /* 0xC3 */
        MDRP_MIRP.bind(void 0, 0, 0, 0, 0, 3),
        /* 0xC4 */
        MDRP_MIRP.bind(void 0, 0, 0, 0, 1, 0),
        /* 0xC5 */
        MDRP_MIRP.bind(void 0, 0, 0, 0, 1, 1),
        /* 0xC6 */
        MDRP_MIRP.bind(void 0, 0, 0, 0, 1, 2),
        /* 0xC7 */
        MDRP_MIRP.bind(void 0, 0, 0, 0, 1, 3),
        /* 0xC8 */
        MDRP_MIRP.bind(void 0, 0, 0, 1, 0, 0),
        /* 0xC9 */
        MDRP_MIRP.bind(void 0, 0, 0, 1, 0, 1),
        /* 0xCA */
        MDRP_MIRP.bind(void 0, 0, 0, 1, 0, 2),
        /* 0xCB */
        MDRP_MIRP.bind(void 0, 0, 0, 1, 0, 3),
        /* 0xCC */
        MDRP_MIRP.bind(void 0, 0, 0, 1, 1, 0),
        /* 0xCD */
        MDRP_MIRP.bind(void 0, 0, 0, 1, 1, 1),
        /* 0xCE */
        MDRP_MIRP.bind(void 0, 0, 0, 1, 1, 2),
        /* 0xCF */
        MDRP_MIRP.bind(void 0, 0, 0, 1, 1, 3),
        /* 0xD0 */
        MDRP_MIRP.bind(void 0, 0, 1, 0, 0, 0),
        /* 0xD1 */
        MDRP_MIRP.bind(void 0, 0, 1, 0, 0, 1),
        /* 0xD2 */
        MDRP_MIRP.bind(void 0, 0, 1, 0, 0, 2),
        /* 0xD3 */
        MDRP_MIRP.bind(void 0, 0, 1, 0, 0, 3),
        /* 0xD4 */
        MDRP_MIRP.bind(void 0, 0, 1, 0, 1, 0),
        /* 0xD5 */
        MDRP_MIRP.bind(void 0, 0, 1, 0, 1, 1),
        /* 0xD6 */
        MDRP_MIRP.bind(void 0, 0, 1, 0, 1, 2),
        /* 0xD7 */
        MDRP_MIRP.bind(void 0, 0, 1, 0, 1, 3),
        /* 0xD8 */
        MDRP_MIRP.bind(void 0, 0, 1, 1, 0, 0),
        /* 0xD9 */
        MDRP_MIRP.bind(void 0, 0, 1, 1, 0, 1),
        /* 0xDA */
        MDRP_MIRP.bind(void 0, 0, 1, 1, 0, 2),
        /* 0xDB */
        MDRP_MIRP.bind(void 0, 0, 1, 1, 0, 3),
        /* 0xDC */
        MDRP_MIRP.bind(void 0, 0, 1, 1, 1, 0),
        /* 0xDD */
        MDRP_MIRP.bind(void 0, 0, 1, 1, 1, 1),
        /* 0xDE */
        MDRP_MIRP.bind(void 0, 0, 1, 1, 1, 2),
        /* 0xDF */
        MDRP_MIRP.bind(void 0, 0, 1, 1, 1, 3),
        /* 0xE0 */
        MDRP_MIRP.bind(void 0, 1, 0, 0, 0, 0),
        /* 0xE1 */
        MDRP_MIRP.bind(void 0, 1, 0, 0, 0, 1),
        /* 0xE2 */
        MDRP_MIRP.bind(void 0, 1, 0, 0, 0, 2),
        /* 0xE3 */
        MDRP_MIRP.bind(void 0, 1, 0, 0, 0, 3),
        /* 0xE4 */
        MDRP_MIRP.bind(void 0, 1, 0, 0, 1, 0),
        /* 0xE5 */
        MDRP_MIRP.bind(void 0, 1, 0, 0, 1, 1),
        /* 0xE6 */
        MDRP_MIRP.bind(void 0, 1, 0, 0, 1, 2),
        /* 0xE7 */
        MDRP_MIRP.bind(void 0, 1, 0, 0, 1, 3),
        /* 0xE8 */
        MDRP_MIRP.bind(void 0, 1, 0, 1, 0, 0),
        /* 0xE9 */
        MDRP_MIRP.bind(void 0, 1, 0, 1, 0, 1),
        /* 0xEA */
        MDRP_MIRP.bind(void 0, 1, 0, 1, 0, 2),
        /* 0xEB */
        MDRP_MIRP.bind(void 0, 1, 0, 1, 0, 3),
        /* 0xEC */
        MDRP_MIRP.bind(void 0, 1, 0, 1, 1, 0),
        /* 0xED */
        MDRP_MIRP.bind(void 0, 1, 0, 1, 1, 1),
        /* 0xEE */
        MDRP_MIRP.bind(void 0, 1, 0, 1, 1, 2),
        /* 0xEF */
        MDRP_MIRP.bind(void 0, 1, 0, 1, 1, 3),
        /* 0xF0 */
        MDRP_MIRP.bind(void 0, 1, 1, 0, 0, 0),
        /* 0xF1 */
        MDRP_MIRP.bind(void 0, 1, 1, 0, 0, 1),
        /* 0xF2 */
        MDRP_MIRP.bind(void 0, 1, 1, 0, 0, 2),
        /* 0xF3 */
        MDRP_MIRP.bind(void 0, 1, 1, 0, 0, 3),
        /* 0xF4 */
        MDRP_MIRP.bind(void 0, 1, 1, 0, 1, 0),
        /* 0xF5 */
        MDRP_MIRP.bind(void 0, 1, 1, 0, 1, 1),
        /* 0xF6 */
        MDRP_MIRP.bind(void 0, 1, 1, 0, 1, 2),
        /* 0xF7 */
        MDRP_MIRP.bind(void 0, 1, 1, 0, 1, 3),
        /* 0xF8 */
        MDRP_MIRP.bind(void 0, 1, 1, 1, 0, 0),
        /* 0xF9 */
        MDRP_MIRP.bind(void 0, 1, 1, 1, 0, 1),
        /* 0xFA */
        MDRP_MIRP.bind(void 0, 1, 1, 1, 0, 2),
        /* 0xFB */
        MDRP_MIRP.bind(void 0, 1, 1, 1, 0, 3),
        /* 0xFC */
        MDRP_MIRP.bind(void 0, 1, 1, 1, 1, 0),
        /* 0xFD */
        MDRP_MIRP.bind(void 0, 1, 1, 1, 1, 1),
        /* 0xFE */
        MDRP_MIRP.bind(void 0, 1, 1, 1, 1, 2),
        /* 0xFF */
        MDRP_MIRP.bind(void 0, 1, 1, 1, 1, 3)
      ];
      var hintingtt_default = Hinting;
      function Token(char) {
        this.char = char;
        this.state = {};
        this.activeState = null;
      }
      function ContextRange(startIndex, endOffset, contextName) {
        this.contextName = contextName;
        this.startIndex = startIndex;
        this.endOffset = endOffset;
      }
      function ContextChecker(contextName, checkStart, checkEnd) {
        this.contextName = contextName;
        this.openRange = null;
        this.ranges = [];
        this.checkStart = checkStart;
        this.checkEnd = checkEnd;
      }
      function ContextParams(context, currentIndex) {
        this.context = context;
        this.index = currentIndex;
        this.length = context.length;
        this.current = context[currentIndex];
        this.backtrack = context.slice(0, currentIndex);
        this.lookahead = context.slice(currentIndex + 1);
      }
      function Event(eventId) {
        this.eventId = eventId;
        this.subscribers = [];
      }
      function initializeCoreEvents(events) {
        const coreEvents = [
          "start",
          "end",
          "next",
          "newToken",
          "contextStart",
          "contextEnd",
          "insertToken",
          "removeToken",
          "removeRange",
          "replaceToken",
          "replaceRange",
          "composeRUD",
          "updateContextsRanges"
        ];
        for (let i = 0; i < coreEvents.length; i++) {
          const eventId = coreEvents[i];
          Object.defineProperty(this.events, eventId, {
            value: new Event(eventId)
          });
        }
        if (events) {
          for (let i = 0; i < coreEvents.length; i++) {
            const eventId = coreEvents[i];
            const event = events[eventId];
            if (typeof event === "function") {
              this.events[eventId].subscribe(event);
            }
          }
        }
        const requiresContextUpdate = [
          "insertToken",
          "removeToken",
          "removeRange",
          "replaceToken",
          "replaceRange",
          "composeRUD"
        ];
        for (let i = 0; i < requiresContextUpdate.length; i++) {
          const eventId = requiresContextUpdate[i];
          this.events[eventId].subscribe(
            this.updateContextsRanges
          );
        }
      }
      function Tokenizer(events) {
        this.tokens = [];
        this.registeredContexts = {};
        this.contextCheckers = [];
        this.events = {};
        this.registeredModifiers = [];
        initializeCoreEvents.call(this, events);
      }
      Token.prototype.setState = function(key, value) {
        this.state[key] = value;
        this.activeState = { key, value: this.state[key] };
        return this.activeState;
      };
      Token.prototype.getState = function(stateId) {
        return this.state[stateId] || null;
      };
      Tokenizer.prototype.inboundIndex = function(index) {
        return index >= 0 && index < this.tokens.length;
      };
      Tokenizer.prototype.composeRUD = function(RUDs) {
        const silent = true;
        const state = RUDs.map((RUD) => this[RUD[0]].apply(this, RUD.slice(1).concat(silent)));
        const hasFAILObject = (obj) => typeof obj === "object" && Object.prototype.hasOwnProperty.call(obj, "FAIL");
        if (state.every(hasFAILObject)) {
          return {
            FAIL: "composeRUD: one or more operations hasn't completed successfully",
            report: state.filter(hasFAILObject)
          };
        }
        this.dispatch("composeRUD", [state.filter((op) => !hasFAILObject(op))]);
      };
      Tokenizer.prototype.replaceRange = function(startIndex, offset, tokens, silent) {
        offset = offset !== null ? offset : this.tokens.length;
        const isTokenType = tokens.every((token) => token instanceof Token);
        if (!isNaN(startIndex) && this.inboundIndex(startIndex) && isTokenType) {
          const replaced = this.tokens.splice.apply(
            this.tokens,
            [startIndex, offset].concat(tokens)
          );
          if (!silent) this.dispatch("replaceToken", [startIndex, offset, tokens]);
          return [replaced, tokens];
        } else {
          return { FAIL: "replaceRange: invalid tokens or startIndex." };
        }
      };
      Tokenizer.prototype.replaceToken = function(index, token, silent) {
        if (!isNaN(index) && this.inboundIndex(index) && token instanceof Token) {
          const replaced = this.tokens.splice(index, 1, token);
          if (!silent) this.dispatch("replaceToken", [index, token]);
          return [replaced[0], token];
        } else {
          return { FAIL: "replaceToken: invalid token or index." };
        }
      };
      Tokenizer.prototype.removeRange = function(startIndex, offset, silent) {
        offset = !isNaN(offset) ? offset : this.tokens.length;
        const tokens = this.tokens.splice(startIndex, offset);
        if (!silent) this.dispatch("removeRange", [tokens, startIndex, offset]);
        return tokens;
      };
      Tokenizer.prototype.removeToken = function(index, silent) {
        if (!isNaN(index) && this.inboundIndex(index)) {
          const token = this.tokens.splice(index, 1);
          if (!silent) this.dispatch("removeToken", [token, index]);
          return token;
        } else {
          return { FAIL: "removeToken: invalid token index." };
        }
      };
      Tokenizer.prototype.insertToken = function(tokens, index, silent) {
        const tokenType = tokens.every(
          (token) => token instanceof Token
        );
        if (tokenType) {
          this.tokens.splice.apply(
            this.tokens,
            [index, 0].concat(tokens)
          );
          if (!silent) this.dispatch("insertToken", [tokens, index]);
          return tokens;
        } else {
          return { FAIL: "insertToken: invalid token(s)." };
        }
      };
      Tokenizer.prototype.registerModifier = function(modifierId, condition, modifier) {
        this.events.newToken.subscribe(function(token, contextParams) {
          const conditionParams = [token, contextParams];
          const canApplyModifier = condition === null || condition.apply(this, conditionParams) === true;
          const modifierParams = [token, contextParams];
          if (canApplyModifier) {
            let newStateValue = modifier.apply(this, modifierParams);
            token.setState(modifierId, newStateValue);
          }
        });
        this.registeredModifiers.push(modifierId);
      };
      Event.prototype.subscribe = function(eventHandler) {
        if (typeof eventHandler === "function") {
          return this.subscribers.push(eventHandler) - 1;
        } else {
          return { FAIL: `invalid '${this.eventId}' event handler` };
        }
      };
      Event.prototype.unsubscribe = function(subsId) {
        this.subscribers.splice(subsId, 1);
      };
      ContextParams.prototype.setCurrentIndex = function(index) {
        this.index = index;
        this.current = this.context[index];
        this.backtrack = this.context.slice(0, index);
        this.lookahead = this.context.slice(index + 1);
      };
      ContextParams.prototype.get = function(offset) {
        switch (true) {
          case offset === 0:
            return this.current;
          case (offset < 0 && Math.abs(offset) <= this.backtrack.length):
            return this.backtrack.slice(offset)[0];
          case (offset > 0 && offset <= this.lookahead.length):
            return this.lookahead[offset - 1];
          default:
            return null;
        }
      };
      Tokenizer.prototype.rangeToText = function(range) {
        if (range instanceof ContextRange) {
          return this.getRangeTokens(range).map((token) => token.char).join("");
        }
      };
      Tokenizer.prototype.getText = function() {
        return this.tokens.map((token) => token.char).join("");
      };
      Tokenizer.prototype.getContext = function(contextName) {
        let context = this.registeredContexts[contextName];
        return context ? context : null;
      };
      Tokenizer.prototype.on = function(eventName, eventHandler) {
        const event = this.events[eventName];
        if (event) {
          return event.subscribe(eventHandler);
        } else {
          return null;
        }
      };
      Tokenizer.prototype.dispatch = function(eventName, args) {
        const event = this.events[eventName];
        if (event instanceof Event) {
          for (let i = 0; i < event.subscribers.length; i++) {
            const subscriber = event.subscribers[i];
            subscriber.apply(this, args || []);
          }
        }
      };
      Tokenizer.prototype.registerContextChecker = function(contextName, contextStartCheck, contextEndCheck) {
        if (this.getContext(contextName)) return {
          FAIL: `context name '${contextName}' is already registered.`
        };
        if (typeof contextStartCheck !== "function") return {
          FAIL: "missing context start check."
        };
        if (typeof contextEndCheck !== "function") return {
          FAIL: "missing context end check."
        };
        const contextCheckers = new ContextChecker(
          contextName,
          contextStartCheck,
          contextEndCheck
        );
        this.registeredContexts[contextName] = contextCheckers;
        this.contextCheckers.push(contextCheckers);
        return contextCheckers;
      };
      Tokenizer.prototype.getRangeTokens = function(range) {
        const endIndex = range.startIndex + range.endOffset;
        return [].concat(
          this.tokens.slice(range.startIndex, endIndex)
        );
      };
      Tokenizer.prototype.getContextRanges = function(contextName) {
        const context = this.getContext(contextName);
        if (context) {
          return context.ranges;
        } else {
          return { FAIL: `context checker '${contextName}' is not registered.` };
        }
      };
      Tokenizer.prototype.resetContextsRanges = function() {
        const registeredContexts = this.registeredContexts;
        for (const contextName in registeredContexts) {
          if (Object.prototype.hasOwnProperty.call(registeredContexts, contextName)) {
            const context = registeredContexts[contextName];
            context.ranges = [];
          }
        }
      };
      Tokenizer.prototype.updateContextsRanges = function() {
        this.resetContextsRanges();
        const chars = this.tokens.map((token) => token.char);
        for (let i = 0; i < chars.length; i++) {
          const contextParams = new ContextParams(chars, i);
          this.runContextCheck(contextParams);
        }
        this.dispatch("updateContextsRanges", [this.registeredContexts]);
      };
      Tokenizer.prototype.setEndOffset = function(offset, contextName) {
        const startIndex = this.getContext(contextName).openRange.startIndex;
        let range = new ContextRange(startIndex, offset, contextName);
        const ranges = this.getContext(contextName).ranges;
        range.rangeId = `${contextName}.${ranges.length}`;
        ranges.push(range);
        this.getContext(contextName).openRange = null;
        return range;
      };
      Tokenizer.prototype.runContextCheck = function(contextParams) {
        const index = contextParams.index;
        for (let i = 0; i < this.contextCheckers.length; i++) {
          const contextChecker = this.contextCheckers[i];
          let contextName = contextChecker.contextName;
          let openRange = this.getContext(contextName).openRange;
          if (!openRange && contextChecker.checkStart(contextParams)) {
            openRange = new ContextRange(index, null, contextName);
            this.getContext(contextName).openRange = openRange;
            this.dispatch("contextStart", [contextName, index]);
          }
          if (!!openRange && contextChecker.checkEnd(contextParams)) {
            const offset = index - openRange.startIndex + 1;
            const range = this.setEndOffset(offset, contextName);
            this.dispatch("contextEnd", [contextName, range]);
          }
        }
      };
      Tokenizer.prototype.tokenize = function(text2) {
        this.tokens = [];
        this.resetContextsRanges();
        let chars = Array.from(text2);
        this.dispatch("start");
        for (let i = 0; i < chars.length; i++) {
          const char = chars[i];
          const contextParams = new ContextParams(chars, i);
          this.dispatch("next", [contextParams]);
          this.runContextCheck(contextParams);
          let token = new Token(char);
          this.tokens.push(token);
          this.dispatch("newToken", [token, contextParams]);
        }
        this.dispatch("end", [this.tokens]);
        return this.tokens;
      };
      var tokenizer_default = Tokenizer;
      function isArabicChar(c2) {
        return /[\u0600-\u065F\u066A-\u06D2\u06FA-\u06FF]/.test(c2);
      }
      function isIsolatedArabicChar(char) {
        return /[\u0630\u0690\u0621\u0631\u0661\u0671\u0622\u0632\u0672\u0692\u06C2\u0623\u0673\u0693\u06C3\u0624\u0694\u06C4\u0625\u0675\u0695\u06C5\u06E5\u0676\u0696\u06C6\u0627\u0677\u0697\u06C7\u0648\u0688\u0698\u06C8\u0689\u0699\u06C9\u068A\u06CA\u066B\u068B\u06CB\u068C\u068D\u06CD\u06FD\u068E\u06EE\u06FE\u062F\u068F\u06CF\u06EF]/.test(char);
      }
      function isTashkeelArabicChar(char) {
        return /[\u0600-\u0605\u060C-\u060E\u0610-\u061B\u061E\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7\u06E8\u06EA-\u06ED]/.test(char);
      }
      function isThaiChar(c2) {
        return /[\u0E00-\u0E7F]/.test(c2);
      }
      function isLatinChar(c2) {
        return /[A-z]/.test(c2);
      }
      function isWhiteSpace(c2) {
        return /\s/.test(c2);
      }
      function FeatureQuery(font4) {
        this.font = font4;
        this.features = {};
      }
      function SubstitutionAction(action) {
        this.id = action.id;
        this.tag = action.tag;
        this.substitution = action.substitution;
      }
      function lookupCoverage(glyphIndex, coverage2) {
        if (!glyphIndex) return -1;
        switch (coverage2.format) {
          case 1:
            return coverage2.glyphs.indexOf(glyphIndex);
          case 2: {
            let ranges = coverage2.ranges;
            for (let i = 0; i < ranges.length; i++) {
              const range = ranges[i];
              if (glyphIndex >= range.start && glyphIndex <= range.end) {
                let offset = glyphIndex - range.start;
                return range.index + offset;
              }
            }
            break;
          }
          default:
            return -1;
        }
        return -1;
      }
      function singleSubstitutionFormat1(glyphIndex, subtable) {
        let substituteIndex = lookupCoverage(glyphIndex, subtable.coverage);
        if (substituteIndex === -1) return null;
        return glyphIndex + subtable.deltaGlyphId;
      }
      function singleSubstitutionFormat2(glyphIndex, subtable) {
        let substituteIndex = lookupCoverage(glyphIndex, subtable.coverage);
        if (substituteIndex === -1) return null;
        return subtable.substitute[substituteIndex];
      }
      function lookupCoverageList(coverageList, contextParams) {
        let lookupList = [];
        for (let i = 0; i < coverageList.length; i++) {
          const coverage2 = coverageList[i];
          let glyphIndex = contextParams.current;
          glyphIndex = Array.isArray(glyphIndex) ? glyphIndex[0] : glyphIndex;
          const lookupIndex = lookupCoverage(glyphIndex, coverage2);
          if (lookupIndex !== -1) {
            lookupList.push(lookupIndex);
          }
        }
        if (lookupList.length !== coverageList.length) return -1;
        return lookupList;
      }
      function chainingSubstitutionFormat3(contextParams, subtable) {
        const lookupsCount = subtable.inputCoverage.length + subtable.lookaheadCoverage.length + subtable.backtrackCoverage.length;
        if (contextParams.context.length < lookupsCount) return [];
        let inputLookups = lookupCoverageList(
          subtable.inputCoverage,
          contextParams
        );
        if (inputLookups === -1) return [];
        const lookaheadOffset = subtable.inputCoverage.length - 1;
        if (contextParams.lookahead.length < subtable.lookaheadCoverage.length) return [];
        let lookaheadContext = contextParams.lookahead.slice(lookaheadOffset);
        while (lookaheadContext.length && isTashkeelArabicChar(lookaheadContext[0].char)) {
          lookaheadContext.shift();
        }
        const lookaheadParams = new ContextParams(lookaheadContext, 0);
        let lookaheadLookups = lookupCoverageList(
          subtable.lookaheadCoverage,
          lookaheadParams
        );
        let backtrackContext = [].concat(contextParams.backtrack);
        backtrackContext.reverse();
        while (backtrackContext.length && isTashkeelArabicChar(backtrackContext[0].char)) {
          backtrackContext.shift();
        }
        if (backtrackContext.length < subtable.backtrackCoverage.length) return [];
        const backtrackParams = new ContextParams(backtrackContext, 0);
        let backtrackLookups = lookupCoverageList(
          subtable.backtrackCoverage,
          backtrackParams
        );
        const contextRulesMatch = inputLookups.length === subtable.inputCoverage.length && lookaheadLookups.length === subtable.lookaheadCoverage.length && backtrackLookups.length === subtable.backtrackCoverage.length;
        let substitutions = [];
        if (contextRulesMatch) {
          for (let i = 0; i < subtable.lookupRecords.length; i++) {
            const lookupRecord = subtable.lookupRecords[i];
            const lookupListIndex = lookupRecord.lookupListIndex;
            const lookupTable = this.getLookupByIndex(lookupListIndex);
            for (let s = 0; s < lookupTable.subtables.length; s++) {
              let subtable2 = lookupTable.subtables[s];
              let lookup2;
              let substitutionType = this.getSubstitutionType(lookupTable, subtable2);
              if (substitutionType === "71") {
                substitutionType = this.getSubstitutionType(subtable2, subtable2.extension);
                lookup2 = this.getLookupMethod(subtable2, subtable2.extension);
                subtable2 = subtable2.extension;
              } else {
                lookup2 = this.getLookupMethod(lookupTable, subtable2);
              }
              if (substitutionType === "12") {
                const glyphIndex = contextParams.get(lookupRecord.sequenceIndex);
                const substitution = lookup2(glyphIndex);
                if (substitution) substitutions.push(substitution);
              } else if (substitutionType === "21") {
                const glyphIndex = contextParams.get(lookupRecord.sequenceIndex);
                const substitution = lookup2(glyphIndex);
                if (substitution) substitutions.push(substitution);
              } else {
                throw new Error(`Substitution type ${substitutionType} is not supported in chaining substitution`);
              }
            }
          }
        }
        return substitutions;
      }
      function ligatureSubstitutionFormat1(contextParams, subtable) {
        let glyphIndex = contextParams.current;
        let ligSetIndex = lookupCoverage(glyphIndex, subtable.coverage);
        if (ligSetIndex === -1) return null;
        let ligature;
        let ligatureSet = subtable.ligatureSets[ligSetIndex];
        for (let s = 0; s < ligatureSet.length; s++) {
          ligature = ligatureSet[s];
          for (let l = 0; l < ligature.components.length; l++) {
            const lookaheadItem = contextParams.lookahead[l];
            const component = ligature.components[l];
            if (lookaheadItem !== component) break;
            if (l === ligature.components.length - 1) return ligature;
          }
        }
        return null;
      }
      function contextSubstitutionFormat1(contextParams, subtable) {
        let glyphId = contextParams.current;
        let ligSetIndex = lookupCoverage(glyphId, subtable.coverage);
        if (ligSetIndex === -1)
          return null;
        for (const ruleSet of subtable.ruleSets) {
          for (const rule of ruleSet) {
            let matched = true;
            for (let i = 0; i < rule.input.length; i++) {
              if (contextParams.lookahead[i] !== rule.input[i]) {
                matched = false;
                break;
              }
            }
            if (matched) {
              let substitutions = [];
              substitutions.push(glyphId);
              for (let i = 0; i < rule.input.length; i++) {
                substitutions.push(rule.input[i]);
              }
              const parser = (substitutions2, lookupRecord) => {
                const { lookupListIndex, sequenceIndex } = lookupRecord;
                const { subtables } = this.getLookupByIndex(lookupListIndex);
                for (const subtable2 of subtables) {
                  let ligSetIndex2 = lookupCoverage(substitutions2[sequenceIndex], subtable2.coverage);
                  if (ligSetIndex2 !== -1) {
                    substitutions2[sequenceIndex] = subtable2.deltaGlyphId;
                  }
                }
              };
              for (let i = 0; i < rule.lookupRecords.length; i++) {
                const lookupRecord = rule.lookupRecords[i];
                parser(substitutions, lookupRecord);
              }
              return substitutions;
            }
          }
        }
        return null;
      }
      function contextSubstitutionFormat3(contextParams, subtable) {
        if (contextParams.context.length < subtable.coverages.length) {
          return [];
        }
        for (let i = 0; i < subtable.coverages.length; i++) {
          let glyphIndex = contextParams.get(i);
          glyphIndex = Array.isArray(glyphIndex) ? glyphIndex[0] : glyphIndex;
          if (lookupCoverage(glyphIndex, subtable.coverages[i]) === -1) {
            return [];
          }
        }
        let substitutions = [];
        for (let i = 0; i < subtable.lookupRecords.length; i++) {
          const lookupRecord = subtable.lookupRecords[i];
          const lookupListIndex = lookupRecord.lookupListIndex;
          const lookupTable = this.getLookupByIndex(lookupListIndex);
          for (let s = 0; s < lookupTable.subtables.length; s++) {
            let subtable2 = lookupTable.subtables[s];
            let lookup2;
            let substitutionType = this.getSubstitutionType(lookupTable, subtable2);
            if (substitutionType === "71") {
              substitutionType = this.getSubstitutionType(subtable2, subtable2.extension);
              lookup2 = this.getLookupMethod(subtable2, subtable2.extension);
              subtable2 = subtable2.extension;
            } else {
              lookup2 = this.getLookupMethod(lookupTable, subtable2);
            }
            if (substitutionType === "12") {
              const glyphIndex = contextParams.get(lookupRecord.sequenceIndex);
              const substitution = lookup2(glyphIndex);
              if (substitution) substitutions.push(substitution);
            } else if (substitutionType === "21") {
              const glyphIndex = contextParams.get(lookupRecord.sequenceIndex);
              const substitution = lookup2(glyphIndex);
              if (substitution) substitutions.push(substitution);
            }
          }
        }
        return substitutions;
      }
      function decompositionSubstitutionFormat1(glyphIndex, subtable) {
        let substituteIndex = lookupCoverage(glyphIndex, subtable.coverage);
        if (substituteIndex === -1) return null;
        return subtable.sequences[substituteIndex];
      }
      FeatureQuery.prototype.getDefaultScriptFeaturesIndexes = function() {
        const scripts = this.font.tables.gsub.scripts;
        for (let s = 0; s < scripts.length; s++) {
          const script = scripts[s];
          if (script.tag === "DFLT") return script.script.defaultLangSys.featureIndexes;
        }
        return [];
      };
      FeatureQuery.prototype.getScriptFeaturesIndexes = function(scriptTag) {
        const tables = this.font.tables;
        if (!tables.gsub) return [];
        if (!scriptTag) return this.getDefaultScriptFeaturesIndexes();
        const scripts = this.font.tables.gsub.scripts;
        for (let i = 0; i < scripts.length; i++) {
          const script = scripts[i];
          if (script.tag === scriptTag && script.script.defaultLangSys) {
            return script.script.defaultLangSys.featureIndexes;
          } else {
            let langSysRecords = script.langSysRecords;
            if (langSysRecords) {
              for (let j = 0; j < langSysRecords.length; j++) {
                const langSysRecord = langSysRecords[j];
                if (langSysRecord.tag === scriptTag) {
                  let langSys = langSysRecord.langSys;
                  return langSys.featureIndexes;
                }
              }
            }
          }
        }
        return this.getDefaultScriptFeaturesIndexes();
      };
      FeatureQuery.prototype.mapTagsToFeatures = function(features, scriptTag) {
        let tags = {};
        for (let i = 0; i < features.length; i++) {
          const tag = features[i].tag;
          const feature = features[i].feature;
          tags[tag] = feature;
        }
        this.features[scriptTag].tags = tags;
      };
      FeatureQuery.prototype.getScriptFeatures = function(scriptTag) {
        let features = this.features[scriptTag];
        if (Object.prototype.hasOwnProperty.call(this.features, scriptTag)) return features;
        const featuresIndexes = this.getScriptFeaturesIndexes(scriptTag);
        if (!featuresIndexes) return null;
        const gsub = this.font.tables.gsub;
        features = featuresIndexes.map((index) => gsub.features[index]);
        this.features[scriptTag] = features;
        this.mapTagsToFeatures(features, scriptTag);
        return features;
      };
      FeatureQuery.prototype.getSubstitutionType = function(lookupTable, subtable) {
        const lookupType = lookupTable.lookupType.toString();
        const substFormat = subtable.substFormat.toString();
        return lookupType + substFormat;
      };
      FeatureQuery.prototype.getLookupMethod = function(lookupTable, subtable) {
        let substitutionType = this.getSubstitutionType(lookupTable, subtable);
        switch (substitutionType) {
          case "11":
            return (glyphIndex) => singleSubstitutionFormat1.apply(
              this,
              [glyphIndex, subtable]
            );
          case "12":
            return (glyphIndex) => singleSubstitutionFormat2.apply(
              this,
              [glyphIndex, subtable]
            );
          case "63":
            return (contextParams) => chainingSubstitutionFormat3.apply(
              this,
              [contextParams, subtable]
            );
          case "41":
            return (contextParams) => ligatureSubstitutionFormat1.apply(
              this,
              [contextParams, subtable]
            );
          case "21":
            return (glyphIndex) => decompositionSubstitutionFormat1.apply(
              this,
              [glyphIndex, subtable]
            );
          case "51":
            return (contextParams) => contextSubstitutionFormat1.apply(
              this,
              [contextParams, subtable]
            );
          case "53":
            return (contextParams) => contextSubstitutionFormat3.apply(
              this,
              [contextParams, subtable]
            );
          default:
            throw new Error(
              `substitutionType : ${substitutionType} lookupType: ${lookupTable.lookupType} - substFormat: ${subtable.substFormat} is not yet supported`
            );
        }
      };
      FeatureQuery.prototype.lookupFeature = function(query) {
        let contextParams = query.contextParams;
        let currentIndex = contextParams.index;
        const feature = this.getFeature({
          tag: query.tag,
          script: query.script
        });
        if (!feature) return new Error(
          `font '${(this.font.names.unicode || this.font.names.windows || this.font.names.macintosh).fullName.en}' doesn't support feature '${query.tag}' for script '${query.script}'.`
        );
        const lookups = this.getFeatureLookups(feature);
        const substitutions = [].concat(contextParams.context);
        for (let l = 0; l < lookups.length; l++) {
          const lookupTable = lookups[l];
          const subtables = this.getLookupSubtables(lookupTable);
          for (let s = 0; s < subtables.length; s++) {
            let subtable = subtables[s];
            let substType = this.getSubstitutionType(lookupTable, subtable);
            let lookup2;
            if (substType === "71") {
              substType = this.getSubstitutionType(subtable, subtable.extension);
              lookup2 = this.getLookupMethod(subtable, subtable.extension);
              subtable = subtable.extension;
            } else {
              lookup2 = this.getLookupMethod(lookupTable, subtable);
            }
            let substitution;
            switch (substType) {
              case "11":
                substitution = lookup2(contextParams.current);
                if (substitution) {
                  substitutions.splice(currentIndex, 1, new SubstitutionAction({
                    id: 11,
                    tag: query.tag,
                    substitution
                  }));
                }
                break;
              case "12":
                substitution = lookup2(contextParams.current);
                if (substitution) {
                  substitutions.splice(currentIndex, 1, new SubstitutionAction({
                    id: 12,
                    tag: query.tag,
                    substitution
                  }));
                }
                break;
              case "63":
                substitution = lookup2(contextParams);
                if (Array.isArray(substitution) && substitution.length) {
                  substitutions.splice(currentIndex, 1, new SubstitutionAction({
                    id: 63,
                    tag: query.tag,
                    substitution
                  }));
                }
                break;
              case "41":
                substitution = lookup2(contextParams);
                if (substitution) {
                  substitutions.splice(currentIndex, 1, new SubstitutionAction({
                    id: 41,
                    tag: query.tag,
                    substitution
                  }));
                }
                break;
              case "21":
                substitution = lookup2(contextParams.current);
                if (substitution) {
                  substitutions.splice(currentIndex, 1, new SubstitutionAction({
                    id: 21,
                    tag: query.tag,
                    substitution
                  }));
                }
                break;
              case "51":
              case "53":
                substitution = lookup2(contextParams);
                if (Array.isArray(substitution) && substitution.length) {
                  substitutions.splice(currentIndex, 1, new SubstitutionAction({
                    id: parseInt(substType),
                    tag: query.tag,
                    substitution
                  }));
                }
                break;
            }
            contextParams = new ContextParams(substitutions, currentIndex);
            if (Array.isArray(substitution) && !substitution.length) continue;
            substitution = null;
          }
        }
        return substitutions.length ? substitutions : null;
      };
      FeatureQuery.prototype.supports = function(query) {
        if (!query.script) return false;
        this.getScriptFeatures(query.script);
        const supportedScript = Object.prototype.hasOwnProperty.call(this.features, query.script);
        if (!query.tag) return supportedScript;
        const supportedFeature = this.features[query.script].some((feature) => feature.tag === query.tag);
        return supportedScript && supportedFeature;
      };
      FeatureQuery.prototype.getLookupSubtables = function(lookupTable) {
        return lookupTable.subtables || null;
      };
      FeatureQuery.prototype.getLookupByIndex = function(index) {
        const lookups = this.font.tables.gsub.lookups;
        return lookups[index] || null;
      };
      FeatureQuery.prototype.getFeatureLookups = function(feature) {
        return feature.lookupListIndexes.map(this.getLookupByIndex.bind(this));
      };
      FeatureQuery.prototype.getFeature = function getFeature(query) {
        if (!this.font) return { FAIL: "No font was found" };
        if (!Object.prototype.hasOwnProperty.call(this.features, query.script)) {
          this.getScriptFeatures(query.script);
        }
        const scriptFeatures = this.features[query.script];
        if (!scriptFeatures) return { FAIL: `No feature for script ${query.script}` };
        if (!scriptFeatures.tags[query.tag]) return null;
        return this.features[query.script].tags[query.tag];
      };
      var featureQuery_default = FeatureQuery;
      function arabicWordStartCheck(contextParams) {
        const char = contextParams.current;
        const prevChar = contextParams.get(-1);
        return (
          // ? arabic first char
          prevChar === null && isArabicChar(char) || // ? arabic char preceded with a non arabic char
          !isArabicChar(prevChar) && isArabicChar(char)
        );
      }
      function arabicWordEndCheck(contextParams) {
        const nextChar = contextParams.get(1);
        return (
          // ? last arabic char
          nextChar === null || // ? next char is not arabic
          !isArabicChar(nextChar)
        );
      }
      var arabicWord_default = {
        startCheck: arabicWordStartCheck,
        endCheck: arabicWordEndCheck
      };
      function arabicSentenceStartCheck(contextParams) {
        const char = contextParams.current;
        const prevChar = contextParams.get(-1);
        return (
          // ? an arabic char preceded with a non arabic char
          (isArabicChar(char) || isTashkeelArabicChar(char)) && !isArabicChar(prevChar)
        );
      }
      function arabicSentenceEndCheck(contextParams) {
        const nextChar = contextParams.get(1);
        switch (true) {
          case nextChar === null:
            return true;
          case (!isArabicChar(nextChar) && !isTashkeelArabicChar(nextChar)): {
            const nextIsWhitespace = isWhiteSpace(nextChar);
            if (!nextIsWhitespace) return true;
            if (nextIsWhitespace) {
              let arabicCharAhead = false;
              arabicCharAhead = contextParams.lookahead.some(
                (c2) => isArabicChar(c2) || isTashkeelArabicChar(c2)
              );
              if (!arabicCharAhead) return true;
            }
            break;
          }
          default:
            return false;
        }
      }
      var arabicSentence_default = {
        startCheck: arabicSentenceStartCheck,
        endCheck: arabicSentenceEndCheck
      };
      function singleSubstitutionFormat12(action, tokens, index) {
        tokens[index].setState(action.tag, action.substitution);
      }
      function singleSubstitutionFormat22(action, tokens, index) {
        tokens[index].setState(action.tag, action.substitution);
      }
      function chainingSubstitutionFormat32(action, tokens, index) {
        for (let i = 0; i < action.substitution.length; i++) {
          const subst = action.substitution[i];
          const token = tokens[index + i];
          if (Array.isArray(subst)) {
            if (subst.length) {
              token.setState(action.tag, subst[0]);
            } else {
              token.setState("deleted", true);
            }
            continue;
          }
          token.setState(action.tag, subst);
        }
      }
      function ligatureSubstitutionFormat12(action, tokens, index) {
        let token = tokens[index];
        token.setState(action.tag, action.substitution.ligGlyph);
        const compsCount = action.substitution.components.length;
        for (let i = 0; i < compsCount; i++) {
          token = tokens[index + i + 1];
          token.setState("deleted", true);
        }
      }
      var SUBSTITUTIONS = {
        11: singleSubstitutionFormat12,
        12: singleSubstitutionFormat22,
        63: chainingSubstitutionFormat32,
        41: ligatureSubstitutionFormat12,
        51: chainingSubstitutionFormat32,
        53: chainingSubstitutionFormat32
      };
      function applySubstitution(action, tokens, index) {
        if (action instanceof SubstitutionAction && SUBSTITUTIONS[action.id]) {
          SUBSTITUTIONS[action.id](action, tokens, index);
        }
      }
      var applySubstitution_default = applySubstitution;
      function willConnectPrev(charContextParams) {
        let backtrack = [].concat(charContextParams.backtrack);
        for (let i = backtrack.length - 1; i >= 0; i--) {
          const prevChar = backtrack[i];
          const isolated = isIsolatedArabicChar(prevChar);
          const tashkeel = isTashkeelArabicChar(prevChar);
          if (!isolated && !tashkeel) return true;
          if (isolated) return false;
        }
        return false;
      }
      function willConnectNext(charContextParams) {
        if (isIsolatedArabicChar(charContextParams.current)) return false;
        for (let i = 0; i < charContextParams.lookahead.length; i++) {
          const nextChar = charContextParams.lookahead[i];
          const tashkeel = isTashkeelArabicChar(nextChar);
          if (!tashkeel) return true;
        }
        return false;
      }
      function arabicPresentationForms(range) {
        const script = "arab";
        const tags = this.featuresTags[script];
        const tokens = this.tokenizer.getRangeTokens(range);
        if (tokens.length === 1) return;
        let contextParams = new ContextParams(
          tokens.map(
            (token) => token.getState("glyphIndex")
          ),
          0
        );
        const charContextParams = new ContextParams(
          tokens.map(
            (token) => token.char
          ),
          0
        );
        for (let i = 0; i < tokens.length; i++) {
          const token = tokens[i];
          if (isTashkeelArabicChar(token.char)) continue;
          contextParams.setCurrentIndex(i);
          charContextParams.setCurrentIndex(i);
          let CONNECT = 0;
          if (willConnectPrev(charContextParams)) CONNECT |= 1;
          if (willConnectNext(charContextParams)) CONNECT |= 2;
          let tag;
          switch (CONNECT) {
            case 1:
              tag = "fina";
              break;
            case 2:
              tag = "init";
              break;
            case 3:
              tag = "medi";
              break;
          }
          if (tags.indexOf(tag) === -1) continue;
          let substitutions = this.query.lookupFeature({
            tag,
            script,
            contextParams
          });
          if (substitutions instanceof Error) {
            console.info(substitutions.message);
            continue;
          }
          for (let j = 0; j < substitutions.length; j++) {
            const action = substitutions[j];
            if (action instanceof SubstitutionAction) {
              applySubstitution_default(action, tokens, j);
              contextParams.context[j] = action.substitution;
            }
          }
        }
      }
      var arabicPresentationForms_default = arabicPresentationForms;
      function getContextParams(tokens, index) {
        const context = tokens.map((token) => token.activeState.value);
        return new ContextParams(context, index || 0);
      }
      function arabicRequiredLigatures(range) {
        const script = "arab";
        let tokens = this.tokenizer.getRangeTokens(range);
        let contextParams = getContextParams(tokens);
        for (let index = 0; index < contextParams.context.length; index++) {
          contextParams.setCurrentIndex(index);
          let substitutions = this.query.lookupFeature({
            tag: "rlig",
            script,
            contextParams
          });
          if (substitutions.length) {
            for (let i = 0; i < substitutions.length; i++) {
              const action = substitutions[i];
              applySubstitution_default(action, tokens, index);
            }
            contextParams = getContextParams(tokens);
          }
        }
      }
      var arabicRequiredLigatures_default = arabicRequiredLigatures;
      function ccmpReplacementStartCheck(contextParams) {
        return contextParams.index === 0 && contextParams.context.length > 1;
      }
      function ccmpReplacementEndCheck(contextParams) {
        return contextParams.index === contextParams.context.length - 1;
      }
      var ccmpReplacement_default = {
        startCheck: ccmpReplacementStartCheck,
        endCheck: ccmpReplacementEndCheck
      };
      function getContextParams2(tokens, index) {
        const context = tokens.map((token) => token.activeState.value);
        return new ContextParams(context, index || 0);
      }
      function ccmpReplacementLigatures(range) {
        const script = "delf";
        const tag = "ccmp";
        let tokens = this.tokenizer.getRangeTokens(range);
        let contextParams = getContextParams2(tokens);
        for (let index = 0; index < contextParams.context.length; index++) {
          if (!this.query.getFeature({ tag, script, contextParams })) {
            continue;
          }
          contextParams.setCurrentIndex(index);
          let substitutions = this.query.lookupFeature({
            tag,
            script,
            contextParams
          });
          if (substitutions.length) {
            for (let i = 0; i < substitutions.length; i++) {
              const action = substitutions[i];
              applySubstitution_default(action, tokens, index);
            }
            contextParams = getContextParams2(tokens);
          }
        }
      }
      var ccmpReplacementLigatures_default = ccmpReplacementLigatures;
      function latinWordStartCheck(contextParams) {
        const char = contextParams.current;
        const prevChar = contextParams.get(-1);
        return (
          // ? latin first char
          prevChar === null && isLatinChar(char) || // ? latin char preceded with a non latin char
          !isLatinChar(prevChar) && isLatinChar(char)
        );
      }
      function latinWordEndCheck(contextParams) {
        const nextChar = contextParams.get(1);
        return (
          // ? last latin char
          nextChar === null || // ? next char is not latin
          !isLatinChar(nextChar)
        );
      }
      var latinWord_default = {
        startCheck: latinWordStartCheck,
        endCheck: latinWordEndCheck
      };
      function getContextParams3(tokens, index) {
        const context = tokens.map((token) => token.activeState.value);
        return new ContextParams(context, index || 0);
      }
      function latinLigature(range) {
        const script = "latn";
        let tokens = this.tokenizer.getRangeTokens(range);
        let contextParams = getContextParams3(tokens);
        for (let index = 0; index < contextParams.context.length; index++) {
          contextParams.setCurrentIndex(index);
          let substitutions = this.query.lookupFeature({
            tag: "liga",
            script,
            contextParams
          });
          if (substitutions.length) {
            for (let i = 0; i < substitutions.length; i++) {
              const action = substitutions[i];
              applySubstitution_default(action, tokens, index);
            }
            contextParams = getContextParams3(tokens);
          }
        }
      }
      var latinLigatures_default = latinLigature;
      function thaiWordStartCheck(contextParams) {
        const char = contextParams.current;
        const prevChar = contextParams.get(-1);
        return (
          // ? thai first char
          prevChar === null && isThaiChar(char) || // ? thai char preceded with a non thai char
          !isThaiChar(prevChar) && isThaiChar(char)
        );
      }
      function thaiWordEndCheck(contextParams) {
        const nextChar = contextParams.get(1);
        return (
          // ? last thai char
          nextChar === null || // ? next char is not thai
          !isThaiChar(nextChar)
        );
      }
      var thaiWord_default = {
        startCheck: thaiWordStartCheck,
        endCheck: thaiWordEndCheck
      };
      function getContextParams4(tokens, index) {
        const context = tokens.map((token) => token.activeState.value);
        return new ContextParams(context, index || 0);
      }
      function thaiGlyphComposition(range) {
        const script = "thai";
        let tokens = this.tokenizer.getRangeTokens(range);
        let contextParams = getContextParams4(tokens, 0);
        for (let index = 0; index < contextParams.context.length; index++) {
          contextParams.setCurrentIndex(index);
          let substitutions = this.query.lookupFeature({
            tag: "ccmp",
            script,
            contextParams
          });
          if (substitutions.length) {
            for (let i = 0; i < substitutions.length; i++) {
              const action = substitutions[i];
              applySubstitution_default(action, tokens, index);
            }
            contextParams = getContextParams4(tokens, index);
          }
        }
      }
      var thaiGlyphComposition_default = thaiGlyphComposition;
      function getContextParams5(tokens, index) {
        const context = tokens.map((token) => token.activeState.value);
        return new ContextParams(context, index || 0);
      }
      function thaiLigatures(range) {
        const script = "thai";
        let tokens = this.tokenizer.getRangeTokens(range);
        let contextParams = getContextParams5(tokens, 0);
        for (let index = 0; index < contextParams.context.length; index++) {
          contextParams.setCurrentIndex(index);
          let substitutions = this.query.lookupFeature({
            tag: "liga",
            script,
            contextParams
          });
          if (substitutions.length) {
            for (let i = 0; i < substitutions.length; i++) {
              const action = substitutions[i];
              applySubstitution_default(action, tokens, index);
            }
            contextParams = getContextParams5(tokens, index);
          }
        }
      }
      var thaiLigatures_default = thaiLigatures;
      function getContextParams6(tokens, index) {
        const context = tokens.map((token) => token.activeState.value);
        return new ContextParams(context, index || 0);
      }
      function thaiRequiredLigatures(range) {
        const script = "thai";
        let tokens = this.tokenizer.getRangeTokens(range);
        let contextParams = getContextParams6(tokens, 0);
        for (let index = 0; index < contextParams.context.length; index++) {
          contextParams.setCurrentIndex(index);
          let substitutions = this.query.lookupFeature({
            tag: "rlig",
            script,
            contextParams
          });
          if (substitutions.length) {
            for (let i = 0; i < substitutions.length; i++) {
              const action = substitutions[i];
              applySubstitution_default(action, tokens, index);
            }
            contextParams = getContextParams6(tokens, index);
          }
        }
      }
      var thaiRequiredLigatures_default = thaiRequiredLigatures;
      function isVariationSequenceSelector(char) {
        if (char === null) return false;
        const charCode = char.codePointAt(0);
        return (
          // Mongolian Variation Selectors
          charCode >= 6155 && charCode <= 6157 || // Generic Variation Selectors
          charCode >= 65024 && charCode <= 65039 || // Ideographic Variation Sequences
          charCode >= 917760 && charCode <= 917999
        );
      }
      function unicodeVariationSequenceStartCheck(contextParams) {
        const char = contextParams.current;
        const nextChar = contextParams.get(1);
        return nextChar === null && isVariationSequenceSelector(char) || isVariationSequenceSelector(nextChar);
      }
      function unicodeVariationSequenceEndCheck(contextParams) {
        const nextChar = contextParams.get(1);
        return nextChar === null || !isVariationSequenceSelector(nextChar);
      }
      var variationSequenceCheck_default = {
        startCheck: unicodeVariationSequenceStartCheck,
        endCheck: unicodeVariationSequenceEndCheck
      };
      function unicodeVariationSequence(range) {
        const font4 = this.query.font;
        const tokens = this.tokenizer.getRangeTokens(range);
        tokens[1].setState("deleted", true);
        if (font4.tables.cmap && font4.tables.cmap.varSelectorList) {
          const baseCodePoint = tokens[0].char.codePointAt(0);
          const vsCodePoint = tokens[1].char.codePointAt(0);
          const selectorLookup = font4.tables.cmap.varSelectorList[vsCodePoint];
          if (selectorLookup !== void 0) {
            if (selectorLookup.nonDefaultUVS) {
              const mappings = selectorLookup.nonDefaultUVS.uvsMappings;
              if (mappings[baseCodePoint]) {
                const replacementGlyphId = mappings[baseCodePoint].glyphID;
                if (font4.glyphs.glyphs[replacementGlyphId] !== void 0) {
                  tokens[0].setState("glyphIndex", replacementGlyphId);
                }
              }
            }
          }
        }
      }
      var variationSequences_default = unicodeVariationSequence;
      function Bidi(baseDir) {
        this.baseDir = baseDir || "ltr";
        this.tokenizer = new tokenizer_default();
        this.featuresTags = {};
      }
      Bidi.prototype.setText = function(text2) {
        this.text = text2;
      };
      Bidi.prototype.contextChecks = {
        ccmpReplacementCheck: ccmpReplacement_default,
        latinWordCheck: latinWord_default,
        arabicWordCheck: arabicWord_default,
        arabicSentenceCheck: arabicSentence_default,
        thaiWordCheck: thaiWord_default,
        unicodeVariationSequenceCheck: variationSequenceCheck_default
      };
      function registerContextChecker(checkId) {
        const check = this.contextChecks[`${checkId}Check`];
        return this.tokenizer.registerContextChecker(
          checkId,
          check.startCheck,
          check.endCheck
        );
      }
      function tokenizeText() {
        registerContextChecker.call(this, "ccmpReplacement");
        registerContextChecker.call(this, "latinWord");
        registerContextChecker.call(this, "arabicWord");
        registerContextChecker.call(this, "arabicSentence");
        registerContextChecker.call(this, "thaiWord");
        registerContextChecker.call(this, "unicodeVariationSequence");
        return this.tokenizer.tokenize(this.text);
      }
      function reverseArabicSentences() {
        const ranges = this.tokenizer.getContextRanges("arabicSentence");
        for (let i = 0; i < ranges.length; i++) {
          const range = ranges[i];
          let rangeTokens = this.tokenizer.getRangeTokens(range);
          this.tokenizer.replaceRange(
            range.startIndex,
            range.endOffset,
            rangeTokens.reverse()
          );
        }
      }
      Bidi.prototype.registerFeatures = function(script, tags) {
        const supportedTags = tags.filter(
          (tag) => this.query.supports({ script, tag })
        );
        if (!Object.prototype.hasOwnProperty.call(this.featuresTags, script)) {
          this.featuresTags[script] = supportedTags;
        } else {
          this.featuresTags[script] = this.featuresTags[script].concat(supportedTags);
        }
      };
      Bidi.prototype.applyFeatures = function(font4, features) {
        if (!font4) throw new Error(
          "No valid font was provided to apply features"
        );
        if (!this.query) this.query = new featureQuery_default(font4);
        for (let f = 0; f < features.length; f++) {
          const feature = features[f];
          if (!this.query.supports({ script: feature.script })) continue;
          this.registerFeatures(feature.script, feature.tags);
        }
      };
      Bidi.prototype.registerModifier = function(modifierId, condition, modifier) {
        this.tokenizer.registerModifier(modifierId, condition, modifier);
      };
      function checkGlyphIndexStatus() {
        if (this.tokenizer.registeredModifiers.indexOf("glyphIndex") === -1) {
          throw new Error(
            "glyphIndex modifier is required to apply arabic presentation features."
          );
        }
      }
      function applyArabicPresentationForms() {
        const script = "arab";
        if (!Object.prototype.hasOwnProperty.call(this.featuresTags, script)) return;
        checkGlyphIndexStatus.call(this);
        const ranges = this.tokenizer.getContextRanges("arabicWord");
        for (let i = 0; i < ranges.length; i++) {
          const range = ranges[i];
          arabicPresentationForms_default.call(this, range);
        }
      }
      function applyCcmpReplacement() {
        checkGlyphIndexStatus.call(this);
        const ranges = this.tokenizer.getContextRanges("ccmpReplacement");
        for (let i = 0; i < ranges.length; i++) {
          const range = ranges[i];
          ccmpReplacementLigatures_default.call(this, range);
        }
      }
      function applyArabicRequireLigatures() {
        if (!this.hasFeatureEnabled("arab", "rlig")) return;
        checkGlyphIndexStatus.call(this);
        const ranges = this.tokenizer.getContextRanges("arabicWord");
        for (let i = 0; i < ranges.length; i++) {
          const range = ranges[i];
          arabicRequiredLigatures_default.call(this, range);
        }
      }
      function applyLatinLigatures() {
        if (!this.hasFeatureEnabled("latn", "liga")) return;
        checkGlyphIndexStatus.call(this);
        const ranges = this.tokenizer.getContextRanges("latinWord");
        for (let i = 0; i < ranges.length; i++) {
          const range = ranges[i];
          latinLigatures_default.call(this, range);
        }
      }
      function applyUnicodeVariationSequences() {
        const ranges = this.tokenizer.getContextRanges("unicodeVariationSequence");
        for (let i = 0; i < ranges.length; i++) {
          const range = ranges[i];
          variationSequences_default.call(this, range);
        }
      }
      function applyThaiFeatures() {
        checkGlyphIndexStatus.call(this);
        const ranges = this.tokenizer.getContextRanges("thaiWord");
        for (let i = 0; i < ranges.length; i++) {
          const range = ranges[i];
          if (this.hasFeatureEnabled("thai", "liga")) thaiLigatures_default.call(this, range);
          if (this.hasFeatureEnabled("thai", "rlig")) thaiRequiredLigatures_default.call(this, range);
          if (this.hasFeatureEnabled("thai", "ccmp")) thaiGlyphComposition_default.call(this, range);
        }
      }
      Bidi.prototype.checkContextReady = function(contextId) {
        return !!this.tokenizer.getContext(contextId);
      };
      Bidi.prototype.applyFeaturesToContexts = function() {
        if (this.checkContextReady("ccmpReplacement")) {
          applyCcmpReplacement.call(this);
        }
        if (this.checkContextReady("arabicWord")) {
          applyArabicPresentationForms.call(this);
          applyArabicRequireLigatures.call(this);
        }
        if (this.checkContextReady("latinWord")) {
          applyLatinLigatures.call(this);
        }
        if (this.checkContextReady("arabicSentence")) {
          reverseArabicSentences.call(this);
        }
        if (this.checkContextReady("thaiWord")) {
          applyThaiFeatures.call(this);
        }
        if (this.checkContextReady("unicodeVariationSequence")) {
          applyUnicodeVariationSequences.call(this);
        }
      };
      Bidi.prototype.hasFeatureEnabled = function(script, tag) {
        return (this.featuresTags[script] || []).indexOf(tag) !== -1;
      };
      Bidi.prototype.processText = function(text2) {
        if (!this.text || this.text !== text2) {
          this.setText(text2);
          tokenizeText.call(this);
          this.applyFeaturesToContexts();
        }
      };
      Bidi.prototype.getBidiText = function(text2) {
        this.processText(text2);
        return this.tokenizer.getText();
      };
      Bidi.prototype.getTextGlyphs = function(text2) {
        this.processText(text2);
        let indexes = [];
        for (let i = 0; i < this.tokenizer.tokens.length; i++) {
          const token = this.tokenizer.tokens[i];
          if (token.state.deleted) continue;
          const index = token.activeState.value;
          indexes.push(Array.isArray(index) ? index[0] : index);
        }
        return indexes;
      };
      var bidi_default = Bidi;
      function createDefaultNamesInfo(options) {
        return {
          fontFamily: { en: options.familyName || " " },
          fontSubfamily: { en: options.styleName || " " },
          fullName: { en: options.fullName || options.familyName + " " + options.styleName },
          // postScriptName may not contain any whitespace
          postScriptName: { en: options.postScriptName || (options.familyName + options.styleName).replace(/\s/g, "") },
          designer: { en: options.designer || " " },
          designerURL: { en: options.designerURL || " " },
          manufacturer: { en: options.manufacturer || " " },
          manufacturerURL: { en: options.manufacturerURL || " " },
          license: { en: options.license || " " },
          licenseURL: { en: options.licenseURL || " " },
          version: { en: options.version || "Version 0.1" },
          description: { en: options.description || " " },
          copyright: { en: options.copyright || " " },
          trademark: { en: options.trademark || " " }
        };
      }
      function Font(options) {
        options = options || {};
        options.tables = options.tables || {};
        if (!options.empty) {
          if (!options.familyName) throw new Error("When creating a new Font object, familyName is required.");
          if (!options.styleName) throw new Error("When creating a new Font object, styleName is required.");
          if (!options.unitsPerEm) throw new Error("When creating a new Font object, unitsPerEm is required.");
          if (!options.ascender) throw new Error("When creating a new Font object, ascender is required.");
          if (options.descender > 0) throw new Error("When creating a new Font object, negative descender value is required.");
          this.names = {};
          this.names.unicode = createDefaultNamesInfo(options);
          this.names.macintosh = createDefaultNamesInfo(options);
          this.names.windows = createDefaultNamesInfo(options);
          this.unitsPerEm = options.unitsPerEm || 1e3;
          this.ascender = options.ascender;
          this.descender = options.descender;
          this.createdTimestamp = options.createdTimestamp;
          this.italicAngle = options.italicAngle || 0;
          this.weightClass = options.weightClass || 0;
          let selection = 0;
          if (options.fsSelection) {
            selection = options.fsSelection;
          } else {
            if (this.italicAngle < 0) {
              selection |= this.fsSelectionValues.ITALIC;
            } else if (this.italicAngle > 0) {
              selection |= this.fsSelectionValues.OBLIQUE;
            }
            if (this.weightClass >= 600) {
              selection |= this.fsSelectionValues.BOLD;
            }
            if (selection === 0) {
              selection = this.fsSelectionValues.REGULAR;
            }
          }
          if (!options.panose || !Array.isArray(options.panose)) {
            options.panose = [0, 0, 0, 0, 0, 0, 0, 0, 0];
          }
          this.tables = Object.assign(options.tables, {
            os2: Object.assign({
              usWeightClass: options.weightClass || this.usWeightClasses.MEDIUM,
              usWidthClass: options.widthClass || this.usWidthClasses.MEDIUM,
              bFamilyType: options.panose[0] || 0,
              bSerifStyle: options.panose[1] || 0,
              bWeight: options.panose[2] || 0,
              bProportion: options.panose[3] || 0,
              bContrast: options.panose[4] || 0,
              bStrokeVariation: options.panose[5] || 0,
              bArmStyle: options.panose[6] || 0,
              bLetterform: options.panose[7] || 0,
              bMidline: options.panose[8] || 0,
              bXHeight: options.panose[9] || 0,
              fsSelection: selection
            }, options.tables.os2)
          });
        }
        this.supported = true;
        this.glyphs = new glyphset_default.GlyphSet(this, options.glyphs || []);
        this.encoding = new DefaultEncoding(this);
        this.position = new position_default(this);
        this.substitution = new substitution_default(this);
        this.tables = this.tables || {};
        this.tables = new Proxy(this.tables, {
          set: (tables, tableName, tableData) => {
            tables[tableName] = tableData;
            if (tables.fvar && (tables.gvar || tables.cff2) && !this.variation) {
              this.variation = new VariationManager(this);
            }
            return true;
          }
        });
        this.palettes = new PaletteManager(this);
        this.layers = new LayerManager(this);
        this.svgImages = new SVGImageManager(this);
        this._push = null;
        this._hmtxTableData = {};
        Object.defineProperty(this, "hinting", {
          get: function() {
            if (this._hinting) return this._hinting;
            if (this.outlinesFormat === "truetype") {
              return this._hinting = new hintingtt_default(this);
            }
            return null;
          }
        });
      }
      Font.prototype.hasChar = function(c2) {
        return this.encoding.charToGlyphIndex(c2) > 0;
      };
      Font.prototype.charToGlyphIndex = function(s) {
        return this.encoding.charToGlyphIndex(s);
      };
      Font.prototype.charToGlyph = function(c2) {
        const glyphIndex = this.charToGlyphIndex(c2);
        let glyph = this.glyphs.get(glyphIndex);
        if (!glyph) {
          glyph = this.glyphs.get(0);
        }
        return glyph;
      };
      Font.prototype.updateFeatures = function(options) {
        return this.defaultRenderOptions.features.map((feature) => {
          if (feature.script === "latn") {
            return {
              script: "latn",
              tags: feature.tags.filter((tag) => options[tag])
            };
          } else {
            return feature;
          }
        });
      };
      Font.prototype.stringToGlyphIndexes = function(s, options) {
        const bidi = new bidi_default();
        const charToGlyphIndexMod = (token) => this.charToGlyphIndex(token.char);
        bidi.registerModifier("glyphIndex", null, charToGlyphIndexMod);
        let features = options ? this.updateFeatures(options.features) : this.defaultRenderOptions.features;
        bidi.applyFeatures(this, features);
        return bidi.getTextGlyphs(s);
      };
      Font.prototype.stringToGlyphs = function(s, options) {
        const indexes = this.stringToGlyphIndexes(s, options);
        let length = indexes.length;
        const glyphs2 = new Array(length);
        const notdef = this.glyphs.get(0);
        for (let i = 0; i < length; i += 1) {
          glyphs2[i] = this.glyphs.get(indexes[i]) || notdef;
        }
        return glyphs2;
      };
      Font.prototype.nameToGlyphIndex = function(name) {
        return this.glyphNames.nameToGlyphIndex(name);
      };
      Font.prototype.nameToGlyph = function(name) {
        const glyphIndex = this.nameToGlyphIndex(name);
        let glyph = this.glyphs.get(glyphIndex);
        if (!glyph) {
          glyph = this.glyphs.get(0);
        }
        return glyph;
      };
      Font.prototype.glyphIndexToName = function(gid) {
        if (!this.glyphNames.glyphIndexToName) {
          return "";
        }
        return this.glyphNames.glyphIndexToName(gid);
      };
      Font.prototype.getKerningValue = function(leftGlyph, rightGlyph) {
        leftGlyph = leftGlyph.index || leftGlyph;
        rightGlyph = rightGlyph.index || rightGlyph;
        const gposKerning = this.position.defaultKerningTables;
        if (gposKerning) {
          return this.position.getKerningValue(gposKerning, leftGlyph, rightGlyph);
        }
        return this.kerningPairs[leftGlyph + "," + rightGlyph] || 0;
      };
      Font.prototype.defaultRenderOptions = {
        kerning: true,
        features: [
          /**
           * these 4 features are required to render Arabic text properly
           * and shouldn't be turned off when rendering arabic text.
           */
          { script: "arab", tags: ["init", "medi", "fina", "rlig"] },
          { script: "latn", tags: ["liga", "rlig"] },
          { script: "thai", tags: ["liga", "rlig", "ccmp"] }
        ],
        hinting: false,
        usePalette: 0,
        drawLayers: true,
        drawSVG: true
      };
      Font.prototype.forEachGlyph = function(text2, x, y, fontSize, options, callback) {
        x = x !== void 0 ? x : 0;
        y = y !== void 0 ? y : 0;
        fontSize = fontSize !== void 0 ? fontSize : 72;
        options = Object.assign({}, this.defaultRenderOptions, options);
        const fontScale = 1 / this.unitsPerEm * fontSize;
        const glyphs2 = this.stringToGlyphs(text2, options);
        let kerningLookups;
        if (options.kerning) {
          const script = options.script || this.position.getDefaultScriptName();
          kerningLookups = this.position.getKerningTables(script, options.language);
        }
        for (let i = 0; i < glyphs2.length; i += 1) {
          const glyph = glyphs2[i];
          callback.call(this, glyph, x, y, fontSize, options);
          if (glyph.advanceWidth) {
            x += glyph.advanceWidth * fontScale;
          }
          if (options.kerning && i < glyphs2.length - 1) {
            const kerningValue = kerningLookups ? this.position.getKerningValue(kerningLookups, glyph.index, glyphs2[i + 1].index) : this.getKerningValue(glyph, glyphs2[i + 1]);
            x += kerningValue * fontScale;
          }
          if (options.letterSpacing) {
            x += options.letterSpacing * fontSize;
          } else if (options.tracking) {
            x += options.tracking / 1e3 * fontSize;
          }
        }
        return x;
      };
      Font.prototype.getPath = function(text2, x, y, fontSize, options) {
        options = Object.assign({}, this.defaultRenderOptions, options);
        const fullPath = new path_default();
        fullPath._layers = [];
        applyPaintType(this, fullPath, fontSize);
        if (fullPath.stroke) {
          const scale = 1 / (fullPath.unitsPerEm || 1e3) * fontSize;
          fullPath.strokeWidth *= scale;
        }
        this.forEachGlyph(text2, x, y, fontSize, options, (glyph, gX, gY, gFontSize) => {
          const glyphPath = glyph.getPath(gX, gY, gFontSize, options, this);
          if (options.drawSVG || options.drawLayers) {
            const layers = glyphPath._layers;
            if (layers && layers.length) {
              for (let l = 0; l < layers.length; l++) {
                const layer = layers[l];
                fullPath._layers.push(layer);
              }
              return;
            }
          }
          fullPath.extend(glyphPath);
        });
        return fullPath;
      };
      Font.prototype.getPaths = function(text2, x, y, fontSize, options) {
        options = Object.assign({}, this.defaultRenderOptions, options);
        const glyphPaths = [];
        this.forEachGlyph(text2, x, y, fontSize, options, function(glyph, gX, gY, gFontSize) {
          const glyphPath = glyph.getPath(gX, gY, gFontSize, options, this);
          glyphPaths.push(glyphPath);
        });
        return glyphPaths;
      };
      Font.prototype.getAdvanceWidth = function(text2, fontSize, options) {
        options = Object.assign({}, this.defaultRenderOptions, options);
        return this.forEachGlyph(text2, 0, 0, fontSize, options, function() {
        });
      };
      Font.prototype.draw = function(ctx, text2, x, y, fontSize, options) {
        const path = this.getPath(text2, x, y, fontSize, options);
        path.draw(ctx);
      };
      Font.prototype.drawPoints = function(ctx, text2, x, y, fontSize, options) {
        options = Object.assign({}, this.defaultRenderOptions, options);
        this.forEachGlyph(text2, x, y, fontSize, options, function(glyph, gX, gY, gFontSize) {
          glyph.drawPoints(ctx, gX, gY, gFontSize, options, this);
        });
      };
      Font.prototype.drawMetrics = function(ctx, text2, x, y, fontSize, options) {
        options = Object.assign({}, this.defaultRenderOptions, options);
        this.forEachGlyph(text2, x, y, fontSize, options, function(glyph, gX, gY, gFontSize) {
          glyph.drawMetrics(ctx, gX, gY, gFontSize);
        });
      };
      Font.prototype.getEnglishName = function(name) {
        const translations = (this.names.unicode || this.names.macintosh || this.names.windows)[name];
        if (translations) {
          return translations.en;
        }
      };
      Font.prototype.validate = function() {
        const warnings = [];
        const _this = this;
        function assert(predicate, message) {
          if (!predicate) {
            console.warn(`[opentype.js] ${message}`);
            warnings.push(message);
          }
        }
        function assertNamePresent(name) {
          const englishName = _this.getEnglishName(name);
          assert(
            englishName && englishName.trim().length > 0,
            "No English " + name + " specified."
          );
        }
        assertNamePresent("fontFamily");
        assertNamePresent("weightName");
        assertNamePresent("manufacturer");
        assertNamePresent("copyright");
        assertNamePresent("version");
        assert(this.unitsPerEm > 0, "No unitsPerEm specified.");
        if (this.tables.colr) {
          const baseGlyphs = this.tables.colr.baseGlyphRecords;
          let previousID = -1;
          for (let b = 0; b < baseGlyphs.length; b++) {
            const currentGlyphID = baseGlyphs[b].glyphID;
            assert(previousID < baseGlyphs[b].glyphID, `baseGlyphs must be sorted by GlyphID in ascending order, but glyphID ${currentGlyphID} comes after ${previousID}`);
            if (previousID > baseGlyphs[b].glyphID) {
              break;
            }
            previousID = currentGlyphID;
          }
        }
        return warnings;
      };
      Font.prototype.toTables = function() {
        return sfnt_default.fontToTable(this);
      };
      Font.prototype.toBuffer = function() {
        console.warn("Font.toBuffer is deprecated. Use Font.toArrayBuffer instead.");
        return this.toArrayBuffer();
      };
      Font.prototype.toArrayBuffer = function() {
        const sfntTable = this.toTables();
        const bytes = sfntTable.encode();
        const buffer = new ArrayBuffer(bytes.length);
        const intArray = new Uint8Array(buffer);
        for (let i = 0; i < bytes.length; i++) {
          intArray[i] = bytes[i];
        }
        return buffer;
      };
      Font.prototype.download = function() {
        console.error("DEPRECATED: platform-specific actions are to be implemented on user-side");
      };
      Font.prototype.fsSelectionValues = {
        ITALIC: 1,
        //1
        UNDERSCORE: 2,
        //2
        NEGATIVE: 4,
        //4
        OUTLINED: 8,
        //8
        STRIKEOUT: 16,
        //16
        BOLD: 32,
        //32
        REGULAR: 64,
        //64
        USER_TYPO_METRICS: 128,
        //128
        WWS: 256,
        //256
        OBLIQUE: 512
        //512
      };
      Font.prototype.macStyleValues = {
        BOLD: 1,
        //1
        ITALIC: 2,
        //2
        UNDERLINE: 4,
        //4
        OUTLINED: 8,
        //8
        SHADOW: 16,
        //16
        CONDENSED: 32,
        //32
        EXTENDED: 64
        //64
      };
      Font.prototype.usWidthClasses = {
        ULTRA_CONDENSED: 1,
        EXTRA_CONDENSED: 2,
        CONDENSED: 3,
        SEMI_CONDENSED: 4,
        MEDIUM: 5,
        SEMI_EXPANDED: 6,
        EXPANDED: 7,
        EXTRA_EXPANDED: 8,
        ULTRA_EXPANDED: 9
      };
      Font.prototype.usWeightClasses = {
        THIN: 100,
        EXTRA_LIGHT: 200,
        LIGHT: 300,
        NORMAL: 400,
        MEDIUM: 500,
        SEMI_BOLD: 600,
        BOLD: 700,
        EXTRA_BOLD: 800,
        BLACK: 900
      };
      var font_default = Font;
      function parseHvarTable(data, start) {
        const p = new parse_default.Parser(data, start);
        const tableVersionMajor = p.parseUShort();
        const tableVersionMinor = p.parseUShort();
        if (tableVersionMajor !== 1) {
          console.warn(`Unsupported hvar table version ${tableVersionMajor}.${tableVersionMinor}`);
        }
        const version = [
          tableVersionMajor,
          tableVersionMinor
        ];
        const itemVariationStore = p.parsePointer32(function() {
          return this.parseItemVariationStore();
        });
        const advanceWidth = p.parsePointer32(function() {
          return this.parseDeltaSetIndexMap();
        });
        const lsb = p.parsePointer32(function() {
          return this.parseDeltaSetIndexMap();
        });
        const rsb = p.parsePointer32(function() {
          return this.parseDeltaSetIndexMap();
        });
        return {
          version,
          itemVariationStore,
          advanceWidth,
          lsb,
          rsb
        };
      }
      function makeHvarTable() {
        console.warn("Writing of hvar tables is not yet supported.");
      }
      var hvar_default = { make: makeHvarTable, parse: parseHvarTable };
      var attachList = function() {
        return {
          coverage: this.parsePointer(Parser.coverage),
          attachPoints: this.parseList(Parser.pointer(Parser.uShortList))
        };
      };
      var caretValue = function() {
        var format = this.parseUShort();
        check_default.argument(
          format === 1 || format === 2 || format === 3,
          "Unsupported CaretValue table version."
        );
        if (format === 1) {
          return { coordinate: this.parseShort() };
        } else if (format === 2) {
          return { pointindex: this.parseShort() };
        } else if (format === 3) {
          return { coordinate: this.parseShort() };
        }
      };
      var ligGlyph = function() {
        return this.parseList(Parser.pointer(caretValue));
      };
      var ligCaretList = function() {
        return {
          coverage: this.parsePointer(Parser.coverage),
          ligGlyphs: this.parseList(Parser.pointer(ligGlyph))
        };
      };
      var markGlyphSets = function() {
        this.parseUShort();
        return this.parseList(Parser.pointer(Parser.coverage));
      };
      function parseGDEFTable(data, start) {
        start = start || 0;
        const p = new Parser(data, start);
        const tableVersion = p.parseVersion(1);
        check_default.argument(
          tableVersion === 1 || tableVersion === 1.2 || tableVersion === 1.3,
          "Unsupported GDEF table version."
        );
        var gdef = {
          version: tableVersion,
          classDef: p.parsePointer(Parser.classDef),
          attachList: p.parsePointer(attachList),
          ligCaretList: p.parsePointer(ligCaretList),
          markAttachClassDef: p.parsePointer(Parser.classDef)
        };
        if (tableVersion >= 1.2) {
          gdef.markGlyphSets = p.parsePointer(markGlyphSets);
        }
        return gdef;
      }
      var gdef_default = { parse: parseGDEFTable };
      var subtableParsers2 = new Array(10);
      subtableParsers2[1] = function parseLookup12() {
        const start = this.offset + this.relativeOffset;
        const posformat = this.parseUShort();
        if (posformat === 1) {
          return {
            posFormat: 1,
            coverage: this.parsePointer(Parser.coverage),
            value: this.parseValueRecord()
          };
        } else if (posformat === 2) {
          return {
            posFormat: 2,
            coverage: this.parsePointer(Parser.coverage),
            values: this.parseValueRecordList()
          };
        }
        check_default.assert(false, "0x" + start.toString(16) + ": GPOS lookup type 1 format must be 1 or 2.");
      };
      subtableParsers2[2] = function parseLookup22() {
        const start = this.offset + this.relativeOffset;
        const posFormat = this.parseUShort();
        check_default.assert(posFormat === 1 || posFormat === 2, "0x" + start.toString(16) + ": GPOS lookup type 2 format must be 1 or 2.");
        const coverage2 = this.parsePointer(Parser.coverage);
        const valueFormat1 = this.parseUShort();
        const valueFormat2 = this.parseUShort();
        if (posFormat === 1) {
          return {
            posFormat,
            coverage: coverage2,
            valueFormat1,
            valueFormat2,
            pairSets: this.parseList(Parser.pointer(Parser.list(function() {
              return {
                // pairValueRecord
                secondGlyph: this.parseUShort(),
                value1: this.parseValueRecord(valueFormat1),
                value2: this.parseValueRecord(valueFormat2)
              };
            })))
          };
        } else if (posFormat === 2) {
          const classDef1 = this.parsePointer(Parser.classDef);
          const classDef2 = this.parsePointer(Parser.classDef);
          const class1Count = this.parseUShort();
          const class2Count = this.parseUShort();
          return {
            // Class Pair Adjustment
            posFormat,
            coverage: coverage2,
            valueFormat1,
            valueFormat2,
            classDef1,
            classDef2,
            class1Count,
            class2Count,
            classRecords: this.parseList(class1Count, Parser.list(class2Count, function() {
              return {
                value1: this.parseValueRecord(valueFormat1),
                value2: this.parseValueRecord(valueFormat2)
              };
            }))
          };
        }
      };
      subtableParsers2[3] = function parseLookup32() {
        return { error: "GPOS Lookup 3 not supported" };
      };
      subtableParsers2[4] = function parseLookup42() {
        return { error: "GPOS Lookup 4 not supported" };
      };
      subtableParsers2[5] = function parseLookup52() {
        return { error: "GPOS Lookup 5 not supported" };
      };
      subtableParsers2[6] = function parseLookup62() {
        return { error: "GPOS Lookup 6 not supported" };
      };
      subtableParsers2[7] = function parseLookup72() {
        return { error: "GPOS Lookup 7 not supported" };
      };
      subtableParsers2[8] = function parseLookup82() {
        return { error: "GPOS Lookup 8 not supported" };
      };
      subtableParsers2[9] = function parseLookup9() {
        return { error: "GPOS Lookup 9 not supported" };
      };
      function parseGposTable(data, start) {
        start = start || 0;
        const p = new Parser(data, start);
        const tableVersion = p.parseVersion(1);
        check_default.argument(tableVersion === 1 || tableVersion === 1.1, "Unsupported GPOS table version " + tableVersion);
        if (tableVersion === 1) {
          return {
            version: tableVersion,
            scripts: p.parseScriptList(),
            features: p.parseFeatureList(),
            lookups: p.parseLookupList(subtableParsers2)
          };
        } else {
          return {
            version: tableVersion,
            scripts: p.parseScriptList(),
            features: p.parseFeatureList(),
            lookups: p.parseLookupList(subtableParsers2),
            variations: p.parseFeatureVariationsList()
          };
        }
      }
      var subtableMakers2 = new Array(10);
      function makeGposTable(gpos) {
        return new table_default.Table("GPOS", [
          { name: "version", type: "ULONG", value: 65536 },
          { name: "scripts", type: "TABLE", value: new table_default.ScriptList(gpos.scripts) },
          { name: "features", type: "TABLE", value: new table_default.FeatureList(gpos.features) },
          { name: "lookups", type: "TABLE", value: new table_default.LookupList(gpos.lookups, subtableMakers2) }
        ]);
      }
      var gpos_default = { parse: parseGposTable, make: makeGposTable };
      function parseWindowsKernTable(p) {
        const pairs = {};
        p.skip("uShort");
        const subtableVersion = p.parseUShort();
        check_default.argument(subtableVersion === 0, "Unsupported kern sub-table version.");
        p.skip("uShort", 2);
        const nPairs = p.parseUShort();
        p.skip("uShort", 3);
        for (let i = 0; i < nPairs; i += 1) {
          const leftIndex = p.parseUShort();
          const rightIndex = p.parseUShort();
          const value = p.parseShort();
          pairs[leftIndex + "," + rightIndex] = value;
        }
        return pairs;
      }
      function parseMacKernTable(p) {
        const pairs = {};
        p.skip("uShort");
        const nTables = p.parseULong();
        if (nTables > 1) {
          console.warn("Only the first kern subtable is supported.");
        }
        p.skip("uLong");
        const coverage2 = p.parseUShort();
        const subtableVersion = coverage2 & 255;
        p.skip("uShort");
        if (subtableVersion === 0) {
          const nPairs = p.parseUShort();
          p.skip("uShort", 3);
          for (let i = 0; i < nPairs; i += 1) {
            const leftIndex = p.parseUShort();
            const rightIndex = p.parseUShort();
            const value = p.parseShort();
            pairs[leftIndex + "," + rightIndex] = value;
          }
        }
        return pairs;
      }
      function parseKernTable(data, start) {
        const p = new parse_default.Parser(data, start);
        const tableVersion = p.parseUShort();
        if (tableVersion === 0) {
          return parseWindowsKernTable(p);
        } else if (tableVersion === 1) {
          return parseMacKernTable(p);
        } else {
          throw new Error("Unsupported kern table version (" + tableVersion + ").");
        }
      }
      var kern_default = { parse: parseKernTable };
      function parseLocaTable(data, start, numGlyphs, shortVersion) {
        const p = new parse_default.Parser(data, start);
        const parseFn = shortVersion ? p.parseUShort : p.parseULong;
        const glyphOffsets = [];
        for (let i = 0; i < numGlyphs + 1; i += 1) {
          let glyphOffset = parseFn.call(p);
          if (shortVersion) {
            glyphOffset *= 2;
          }
          glyphOffsets.push(glyphOffset);
        }
        return glyphOffsets;
      }
      var loca_default = { parse: parseLocaTable };
      function parseOpenTypeTableEntries(data, numTables) {
        const tableEntries = [];
        let p = 12;
        for (let i = 0; i < numTables; i += 1) {
          const tag = parse_default.getTag(data, p);
          const checksum = parse_default.getULong(data, p + 4);
          const offset = parse_default.getULong(data, p + 8);
          const length = parse_default.getULong(data, p + 12);
          tableEntries.push({ tag, checksum, offset, length, compression: false });
          p += 16;
        }
        return tableEntries;
      }
      function parseWOFFTableEntries(data, numTables) {
        const tableEntries = [];
        let p = 44;
        for (let i = 0; i < numTables; i += 1) {
          const tag = parse_default.getTag(data, p);
          const offset = parse_default.getULong(data, p + 4);
          const compLength = parse_default.getULong(data, p + 8);
          const origLength = parse_default.getULong(data, p + 12);
          let compression;
          if (compLength < origLength) {
            compression = "WOFF";
          } else {
            compression = false;
          }
          tableEntries.push({
            tag,
            offset,
            compression,
            compressedLength: compLength,
            length: origLength
          });
          p += 20;
        }
        return tableEntries;
      }
      function uncompressTable(data, tableEntry) {
        if (tableEntry.compression === "WOFF") {
          const inBuffer = new Uint8Array(data.buffer, tableEntry.offset + 2, tableEntry.compressedLength - 2);
          const outBuffer = new Uint8Array(tableEntry.length);
          tinf_uncompress(inBuffer, outBuffer);
          if (outBuffer.byteLength !== tableEntry.length) {
            throw new Error("Decompression error: " + tableEntry.tag + " decompressed length doesn't match recorded length");
          }
          const view = new DataView(outBuffer.buffer, 0);
          return { data: view, offset: 0 };
        } else {
          return { data, offset: tableEntry.offset };
        }
      }
      function parseBuffer(buffer, opt = {}) {
        let indexToLocFormat;
        let ltagTable;
        const font4 = new font_default({ empty: true });
        if (buffer.constructor !== ArrayBuffer) {
          buffer = new Uint8Array(buffer).buffer;
        }
        const data = new DataView(buffer, 0);
        let numTables;
        let tableEntries = [];
        const signature = parse_default.getTag(data, 0);
        if (signature === String.fromCharCode(0, 1, 0, 0) || signature === "true" || signature === "typ1") {
          font4.outlinesFormat = "truetype";
          numTables = parse_default.getUShort(data, 4);
          tableEntries = parseOpenTypeTableEntries(data, numTables);
        } else if (signature === "OTTO") {
          font4.outlinesFormat = "cff";
          numTables = parse_default.getUShort(data, 4);
          tableEntries = parseOpenTypeTableEntries(data, numTables);
        } else if (signature === "wOFF") {
          const flavor = parse_default.getTag(data, 4);
          if (flavor === String.fromCharCode(0, 1, 0, 0)) {
            font4.outlinesFormat = "truetype";
          } else if (flavor === "OTTO") {
            font4.outlinesFormat = "cff";
          } else {
            throw new Error("Unsupported OpenType flavor " + signature);
          }
          numTables = parse_default.getUShort(data, 12);
          tableEntries = parseWOFFTableEntries(data, numTables);
        } else if (signature === "wOF2") {
          const issue = "https://github.com/opentypejs/opentype.js/issues/183#issuecomment-1147228025";
          throw new Error("WOFF2 require an external decompressor library, see examples at: " + issue);
        } else {
          throw new Error("Unsupported OpenType signature " + signature);
        }
        let cffTableEntry;
        let cff2TableEntry;
        let fvarTableEntry;
        let statTableEntry;
        let gvarTableEntry;
        let cvarTableEntry;
        let avarTableEntry;
        let glyfTableEntry;
        let gdefTableEntry;
        let gposTableEntry;
        let gsubTableEntry;
        let hmtxTableEntry;
        let hvarTableEntry;
        let kernTableEntry;
        let locaTableEntry;
        let nameTableEntry;
        let metaTableEntry;
        let p;
        for (let i = 0; i < numTables; i += 1) {
          const tableEntry = tableEntries[i];
          let table;
          switch (tableEntry.tag) {
            case "avar":
              avarTableEntry = tableEntry;
              break;
            case "cmap":
              table = uncompressTable(data, tableEntry);
              font4.tables.cmap = cmap_default.parse(table.data, table.offset);
              font4.encoding = new CmapEncoding(font4.tables.cmap);
              break;
            case "cvt ":
              table = uncompressTable(data, tableEntry);
              p = new parse_default.Parser(table.data, table.offset);
              font4.tables.cvt = p.parseShortList(tableEntry.length / 2);
              break;
            case "fvar":
              fvarTableEntry = tableEntry;
              break;
            case "STAT":
              statTableEntry = tableEntry;
              break;
            case "gvar":
              gvarTableEntry = tableEntry;
              break;
            case "cvar":
              cvarTableEntry = tableEntry;
              break;
            case "fpgm":
              table = uncompressTable(data, tableEntry);
              p = new parse_default.Parser(table.data, table.offset);
              font4.tables.fpgm = p.parseByteList(tableEntry.length);
              break;
            case "head":
              table = uncompressTable(data, tableEntry);
              font4.tables.head = head_default.parse(table.data, table.offset);
              font4.unitsPerEm = font4.tables.head.unitsPerEm;
              indexToLocFormat = font4.tables.head.indexToLocFormat;
              break;
            case "hhea":
              table = uncompressTable(data, tableEntry);
              font4.tables.hhea = hhea_default.parse(table.data, table.offset);
              font4.ascender = font4.tables.hhea.ascender;
              font4.descender = font4.tables.hhea.descender;
              font4.numberOfHMetrics = font4.tables.hhea.numberOfHMetrics;
              break;
            case "HVAR":
              hvarTableEntry = tableEntry;
              break;
            case "hmtx":
              hmtxTableEntry = tableEntry;
              break;
            case "ltag":
              table = uncompressTable(data, tableEntry);
              ltagTable = ltag_default.parse(table.data, table.offset);
              break;
            case "COLR":
              table = uncompressTable(data, tableEntry);
              font4.tables.colr = colr_default.parse(table.data, table.offset);
              break;
            case "CPAL":
              table = uncompressTable(data, tableEntry);
              font4.tables.cpal = cpal_default.parse(table.data, table.offset);
              break;
            case "maxp":
              table = uncompressTable(data, tableEntry);
              font4.tables.maxp = maxp_default.parse(table.data, table.offset);
              font4.numGlyphs = font4.tables.maxp.numGlyphs;
              break;
            case "name":
              nameTableEntry = tableEntry;
              break;
            case "OS/2":
              table = uncompressTable(data, tableEntry);
              font4.tables.os2 = os2_default.parse(table.data, table.offset);
              break;
            case "post":
              table = uncompressTable(data, tableEntry);
              font4.tables.post = post_default.parse(table.data, table.offset);
              font4.glyphNames = new GlyphNames(font4.tables.post);
              break;
            case "prep":
              table = uncompressTable(data, tableEntry);
              p = new parse_default.Parser(table.data, table.offset);
              font4.tables.prep = p.parseByteList(tableEntry.length);
              break;
            case "glyf":
              glyfTableEntry = tableEntry;
              break;
            case "loca":
              locaTableEntry = tableEntry;
              break;
            case "CFF ":
              cffTableEntry = tableEntry;
              break;
            case "CFF2":
              cff2TableEntry = tableEntry;
              break;
            case "kern":
              kernTableEntry = tableEntry;
              break;
            case "GDEF":
              gdefTableEntry = tableEntry;
              break;
            case "GPOS":
              gposTableEntry = tableEntry;
              break;
            case "GSUB":
              gsubTableEntry = tableEntry;
              break;
            case "meta":
              metaTableEntry = tableEntry;
              break;
            case "gasp":
              try {
                table = uncompressTable(data, tableEntry);
                font4.tables.gasp = gasp_default.parse(table.data, table.offset);
              } catch (e) {
                console.warn("Failed to parse gasp table, skipping.");
                console.warn(e);
              }
              break;
            case "SVG ":
              table = uncompressTable(data, tableEntry);
              font4.tables.svg = svg_default.parse(table.data, table.offset);
              break;
            default:
              break;
          }
        }
        const nameTable = uncompressTable(data, nameTableEntry);
        font4.tables.name = name_default.parse(nameTable.data, nameTable.offset, ltagTable);
        font4.names = font4.tables.name;
        if (glyfTableEntry && locaTableEntry) {
          const shortVersion = indexToLocFormat === 0;
          const locaTable = uncompressTable(data, locaTableEntry);
          const locaOffsets = loca_default.parse(locaTable.data, locaTable.offset, font4.numGlyphs, shortVersion);
          const glyfTable = uncompressTable(data, glyfTableEntry);
          font4.glyphs = glyf_default.parse(glyfTable.data, glyfTable.offset, locaOffsets, font4, opt);
        } else if (cffTableEntry) {
          const cffTable = uncompressTable(data, cffTableEntry);
          cff_default.parse(cffTable.data, cffTable.offset, font4, opt);
        } else if (cff2TableEntry) {
          const cffTable2 = uncompressTable(data, cff2TableEntry);
          cff_default.parse(cffTable2.data, cffTable2.offset, font4, opt);
        } else {
          throw new Error("Font doesn't contain TrueType, CFF or CFF2 outlines.");
        }
        const hmtxTable = uncompressTable(data, hmtxTableEntry);
        hmtx_default.parse(font4, hmtxTable.data, hmtxTable.offset, font4.numberOfHMetrics, font4.numGlyphs, font4.glyphs, opt);
        addGlyphNames(font4, opt);
        if (kernTableEntry) {
          const kernTable = uncompressTable(data, kernTableEntry);
          font4.kerningPairs = kern_default.parse(kernTable.data, kernTable.offset);
        } else {
          font4.kerningPairs = {};
        }
        if (gdefTableEntry) {
          const gdefTable = uncompressTable(data, gdefTableEntry);
          font4.tables.gdef = gdef_default.parse(gdefTable.data, gdefTable.offset);
        }
        if (gposTableEntry) {
          const gposTable = uncompressTable(data, gposTableEntry);
          font4.tables.gpos = gpos_default.parse(gposTable.data, gposTable.offset);
          font4.position.init();
        }
        if (gsubTableEntry) {
          const gsubTable = uncompressTable(data, gsubTableEntry);
          font4.tables.gsub = gsub_default.parse(gsubTable.data, gsubTable.offset);
        }
        if (fvarTableEntry) {
          const fvarTable = uncompressTable(data, fvarTableEntry);
          font4.tables.fvar = fvar_default.parse(fvarTable.data, fvarTable.offset, font4.names);
        }
        if (statTableEntry) {
          const statTable = uncompressTable(data, statTableEntry);
          font4.tables.stat = stat_default.parse(statTable.data, statTable.offset, font4.tables.fvar);
        }
        if (gvarTableEntry) {
          if (!fvarTableEntry) {
            console.warn("This font provides a gvar table, but no fvar table, which is required for variable fonts.");
          }
          if (!glyfTableEntry) {
            console.warn("This font provides a gvar table, but no glyf table. Glyph variation only works with TrueType outlines.");
          }
          const gvarTable = uncompressTable(data, gvarTableEntry);
          font4.tables.gvar = gvar_default.parse(gvarTable.data, gvarTable.offset, font4.tables.fvar, font4.glyphs);
        }
        if (cvarTableEntry) {
          if (!fvarTableEntry) {
            console.warn("This font provides a cvar table, but no fvar table, which is required for variable fonts.");
          }
          if (!font4.tables.cvt) {
            console.warn("This font provides a cvar table, but no cvt table which could be made variable.");
          }
          if (!glyfTableEntry) {
            console.warn("This font provides a gvar table, but no glyf table. Glyph variation only works with TrueType outlines.");
          }
          const cvarTable = uncompressTable(data, cvarTableEntry);
          font4.tables.cvar = cvar_default.parse(cvarTable.data, cvarTable.offset, font4.tables.fvar, font4.tables.cvt || []);
        }
        if (avarTableEntry) {
          if (!fvarTableEntry) {
            console.warn("This font provides an avar table, but no fvar table, which is required for variable fonts.");
          }
          const avarTable = uncompressTable(data, avarTableEntry);
          font4.tables.avar = avar_default.parse(avarTable.data, avarTable.offset, font4.tables.fvar);
        }
        if (hvarTableEntry) {
          if (!fvarTableEntry) {
            console.warn("This font provides an HVAR table, but no fvar table, which is required for variable fonts.");
          }
          if (!hmtxTableEntry) {
            console.warn("This font provides an HVAR table, but no hmtx table to vary.");
          }
          const hvarTable = uncompressTable(data, hvarTableEntry);
          font4.tables.hvar = hvar_default.parse(hvarTable.data, hvarTable.offset, font4.tables.fvar);
        }
        if (metaTableEntry) {
          const metaTable = uncompressTable(data, metaTableEntry);
          font4.tables.meta = meta_default.parse(metaTable.data, metaTable.offset);
          font4.metas = font4.tables.meta;
        }
        font4.palettes = new PaletteManager(font4);
        return font4;
      }
      function load2() {
        console.error("DEPRECATED! migrate to: opentype.parse(buffer, opt) See: https://github.com/opentypejs/opentype.js/issues/675");
      }
      function loadSync() {
        console.error('DEPRECATED! migrate to: opentype.parse(require("fs").readFileSync(url), opt)');
      }
      return __toCommonJS(opentype_exports);
    })();
    (function(root, factory) {
      if (typeof define === "function" && define.amd) define(factory);
      else if (typeof module === "object" && module.exports) module.exports = factory();
      else root.opentype = factory();
    })(typeof self !== "undefined" ? self : exports, () => ({ ...opentype2, "default": opentype2 }));
  }
});

// mine/bridge650.ts
import { readFileSync as readFileSync2, writeFileSync } from "node:fs";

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
  let out2 = "";
  for (let i = 0; i < length; i += 1) out2 += String.fromCharCode(at(data, offset + i));
  return out2;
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
  const out2 = new Uint8Array(text2.length);
  for (let i = 0; i < text2.length; i += 1) out2[i] = text2.charCodeAt(i) & 255;
  return out2;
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
    const out2 = [];
    for (let i = 0; i < this.sections.length; i += 1) {
      if (this.pointerArray(i) !== void 0) out2.push(i);
    }
    return out2;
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
    const out2 = [];
    for (let k2 = 0; k2 < count2; k2 += 1) {
      out2.push({
        operand: u16(this.blob, off + 1 + 3 * k2),
        opcode: u8(this.blob, off + 3 + 3 * k2)
      });
    }
    return out2;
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
    const out2 = [];
    for (let k2 = 0; k2 < count2; k2 += 1) {
      out2.push({ operandAt: off + 1 + INSTRUCTION_LENGTH * k2, opcodeAt: off + 3 + INSTRUCTION_LENGTH * k2 });
    }
    return out2;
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
      const c2 = blob[off + i];
      if (c2 < 65 || c2 > 90) {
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
  const p = (n3, w = 2) => String(n3).padStart(w, "0");
  return `${p(year, 4)}-${p(month)}-${p(day)}T${p(hour)}:${p(minute)}:${p(second)}`;
}
function findClockRecords(blob) {
  const out2 = [];
  for (let off = indexOf(blob, CLOCK_COOKIE); off >= 0 && off + 11 <= blob.length; off = indexOf(blob, CLOCK_COOKIE, off + 1)) {
    if (clockRecord(blob, off) !== void 0) out2.push(off);
  }
  return out2;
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
function countedPointers(c2, slot, width) {
  const section = c2.sections[slot];
  if (section === void 0 || section.isNull || c2.blob.length === 0) return void 0;
  const off = c2.blobOffsetOf(section.address);
  if (off === void 0 || off + width > c2.blob.length) return void 0;
  const count2 = uint(c2.blob, off, width);
  const end = off + width + 3 * count2;
  if (end > c2.blob.length) return void 0;
  const values = [];
  for (let k2 = 0; k2 < count2; k2 += 1) values.push(u24(c2.blob, off + width + 3 * k2));
  return { values, start: off, length: width + 3 * count2 };
}
function valueMaps(c2) {
  if (c2.architecture === void 0) return void 0;
  const counter = VALUE_MAP_COUNT_WIDTH[c2.architecture];
  if (counter === void 0) return void 0;
  let slot;
  try {
    slot = archSlot(c2.architecture, VALUE_MAP_SLOT);
  } catch (error) {
    if (error instanceof GspmError) return void 0;
    throw error;
  }
  if (slot >= c2.sections.length) return void 0;
  const header = countedPointers(c2, slot, VALUE_MAP_SECTION_COUNT_WIDTH);
  if (header === void 0) return void 0;
  const stride = VALUE_MAP_KEY_WIDTH + 3;
  const out2 = [];
  for (const address of header.values) {
    const off = c2.blobOffsetOf(address);
    if (off === void 0 || off + 1 + counter > c2.blob.length) return void 0;
    const count2 = uint(c2.blob, off + 1, counter);
    const base = off + 1 + counter;
    if (base + stride * count2 >= c2.blob.length) return void 0;
    const entries = [];
    for (let k2 = 0; k2 < count2; k2 += 1) {
      const p = base + stride * k2;
      entries.push([u16(c2.blob, p), u24(c2.blob, p + 2)]);
    }
    const spans2 = base + stride * count2;
    const spanCount = u8(c2.blob, spans2);
    if (spans2 + 1 + VALUE_MAP_RANGE_BYTES * spanCount > c2.blob.length) return void 0;
    const ranges = [];
    for (let k2 = 0; k2 < spanCount; k2 += 1) {
      const p = spans2 + 1 + VALUE_MAP_RANGE_BYTES * k2;
      ranges.push([u16(c2.blob, p), u16(c2.blob, p + 2), u24(c2.blob, p + 4)]);
    }
    out2.push({
      address,
      entries,
      ranges,
      length: 2 + counter + stride * count2 + VALUE_MAP_RANGE_BYTES * spanCount
    });
  }
  return out2;
}

// packages/codec/src/sections.ts
var MODE_TABLE_SLOT = 6;
var HANDLER_TABLE_SLOT = 9;
var STATE_TABLE_SLOT = 13;
var MODE_PROGRAM_ARCHITECTURES = /* @__PURE__ */ new Set([8, 9, 10, 12, 14]);
var MODE_PAGE_LEAD_ARCHITECTURES = /* @__PURE__ */ new Set([12]);
var MODE_PAGE_POINTERS = 6;
var MODE_ENTRY_HEADER = 6;
function sectionStart(c2, base) {
  if (c2.architecture === void 0) return void 0;
  let slot;
  try {
    slot = archSlot(c2.architecture, base);
  } catch (error) {
    if (error instanceof GspmError) return void 0;
    throw error;
  }
  const section = c2.sections[slot];
  if (section === void 0 || section.isNull) return void 0;
  return c2.blobOffsetOf(section.address);
}
var NAME_NODE_TAG = 167;
var NAME_NODE_HEADER = 7;
var NAME_NODE_FIELDS = 4;
var FRAME_HEADER = 5;
function nameNodes(c2) {
  if (c2.frameLength === void 0 || c2.frameLength === 0) return void 0;
  const section = c2.sections[0];
  if (section === void 0 || section.isNull) return void 0;
  const start = c2.blobOffsetOf(section.address);
  if (start === void 0) return void 0;
  const end = start + c2.frameLength;
  if (end > c2.blob.length) return void 0;
  const out2 = [];
  let at2 = start + FRAME_HEADER;
  while (at2 < end) {
    if (u8(c2.blob, at2) !== NAME_NODE_TAG) return void 0;
    const stated2 = u16(c2.blob, at2 + 1);
    if (stated2 < NAME_NODE_FIELDS) return void 0;
    const length = 3 + stated2;
    if (at2 + length > end) return void 0;
    let name = "";
    for (let i = at2 + NAME_NODE_HEADER; i < at2 + length; i += 1) {
      name += String.fromCharCode(u8(c2.blob, i));
    }
    out2.push({ level: u16(c2.blob, at2 + 3), index: u16(c2.blob, at2 + 5), name, start: at2, length });
    at2 += length;
  }
  return at2 === end ? out2 : void 0;
}
function modeTable(c2) {
  const off = sectionStart(c2, MODE_TABLE_SLOT);
  if (off === void 0 || off + 3 > c2.blob.length) return void 0;
  const count2 = u24(c2.blob, off);
  const length = 3 + 3 * count2;
  if (off + length > c2.blob.length) return void 0;
  const addresses = [];
  for (let p = off + 3; p < off + length; p += 3) addresses.push(u24(c2.blob, p));
  return { addresses, start: off, length };
}
function handlerSets(c2) {
  const off = sectionStart(c2, HANDLER_TABLE_SLOT);
  if (off === void 0 || off + 1 > c2.blob.length) return void 0;
  const count2 = u8(c2.blob, off);
  const length = 1 + 3 * count2;
  if (off + length > c2.blob.length) return void 0;
  const addresses = [];
  for (let p = off + 1; p < off + length; p += 3) addresses.push(u24(c2.blob, p));
  return { addresses, start: off, length };
}
var STATE_TABLE_HEADER = 8;
function stateTable(c2) {
  const off = sectionStart(c2, STATE_TABLE_SLOT);
  if (off === void 0 || off + STATE_TABLE_HEADER > c2.blob.length) return void 0;
  const count2 = u16(c2.blob, off);
  const length = STATE_TABLE_HEADER + 3 * count2;
  if (off + length > c2.blob.length) return void 0;
  const entries = [];
  for (let p = off + STATE_TABLE_HEADER; p < off + length; p += 3) entries.push(u24(c2.blob, p));
  return {
    count: count2,
    narrow: u16(c2.blob, off + 2),
    wide: u16(c2.blob, off + 4),
    narrowAgain: u16(c2.blob, off + 6),
    entries,
    start: off,
    length
  };
}
var STATE_RECORD_HEADER = 7;
var STATE_VALUE_LENGTH = 8;
function stateRecords(c2) {
  const table = stateTable(c2);
  if (table === void 0) return void 0;
  const records2 = [];
  for (const address of table.entries) {
    const off = c2.blobOffsetOf(address);
    if (off === void 0 || off + STATE_RECORD_HEADER > c2.blob.length) continue;
    const count2 = u16(c2.blob, off + 4);
    const length = STATE_RECORD_HEADER + STATE_VALUE_LENGTH * count2;
    const values = [];
    if (off + length <= c2.blob.length) {
      for (let k2 = 0; k2 < count2; k2 += 1) {
        const at2 = off + STATE_RECORD_HEADER + STATE_VALUE_LENGTH * k2;
        values.push({
          start: at2,
          from: u16(c2.blob, at2 + 1) << 16 >> 16,
          to: u16(c2.blob, at2 + 3) << 16 >> 16,
          operand: u16(c2.blob, at2 + 5),
          opcode: u8(c2.blob, at2 + 7)
        });
      }
    }
    records2.push({
      address,
      count: count2,
      second: u16(c2.blob, off + 2),
      first: u16(c2.blob, off),
      values,
      length
    });
  }
  return records2;
}
function modeRecords(c2) {
  const table = modeTable(c2);
  if (table === void 0) return void 0;
  const lead = c2.architecture !== void 0 && MODE_PAGE_LEAD_ARCHITECTURES.has(c2.architecture);
  const pageLength = MODE_PAGE_POINTERS + (lead ? 1 : 0);
  const out2 = [];
  for (const address of table.addresses) {
    const off = c2.blobOffsetOf(address);
    if (off === void 0 || off + MODE_ENTRY_HEADER > c2.blob.length) return void 0;
    const start = u24(c2.blob, off + 1);
    const startOff = c2.blobOffsetOf(start);
    if (startOff === void 0 || startOff >= off) return void 0;
    const list = taggedList(c2, start);
    if (list === void 0) return void 0;
    const pageCount = u16(c2.blob, off + 4);
    const entryLength = MODE_ENTRY_HEADER + 3 * pageCount;
    if (off + entryLength > c2.blob.length) return void 0;
    const pages = [];
    for (let k2 = 0; k2 < pageCount; k2 += 1) {
      const page = u24(c2.blob, off + MODE_ENTRY_HEADER + 3 * k2);
      const pageOff = c2.blobOffsetOf(page);
      if (pageOff === void 0 || pageOff + pageLength > c2.blob.length) return void 0;
      pages.push({
        address: page,
        lead: lead ? u8(c2.blob, pageOff) : void 0,
        list: u24(c2.blob, pageOff + (lead ? 1 : 0)),
        program: u24(c2.blob, pageOff + (lead ? 1 : 0) + 3),
        length: pageLength
      });
    }
    out2.push({
      address,
      start,
      kind: u8(c2.blob, off),
      entries: list.entries,
      length: list.length,
      pageCount,
      pages,
      entryLength
    });
  }
  return out2;
}
function modePages(c2) {
  return (modeRecords(c2) ?? []).flatMap((record) => record.pages);
}
var ACTION_LIST_INDEX_OPCODE = 127;
function modeProgramRoots(c2) {
  if (c2.architecture === void 0 || !MODE_PROGRAM_ARCHITECTURES.has(c2.architecture)) return [];
  return (modeRecords(c2) ?? []).map((record) => record.start + record.length);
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
function taggedList(c2, address) {
  const off = c2.blobOffsetOf(address);
  if (off === void 0) return void 0;
  const extent2 = taggedListExtent(c2.blob, off);
  if (extent2 === void 0) return void 0;
  const { wide, count: count2, length } = extent2;
  const base = wide ? off + 2 : off + 1;
  const stride = wide ? 5 : 4;
  if (off + length > c2.blob.length) return void 0;
  const entries = [];
  for (let k2 = 0; k2 < count2; k2 += 1) {
    const p = base + stride * k2;
    const at2 = p + stride - 3;
    entries.push({
      flags: wide ? u8(c2.blob, p) : void 0,
      tag: wide ? u8(c2.blob, p + 1) : u8(c2.blob, p),
      operand: u16(c2.blob, at2),
      opcode: u8(c2.blob, at2 + 2)
    });
  }
  return { entries, start: off, length, wide };
}

// packages/codec/src/tables.ts
var TOUCH_MAP_SLOT = 17;
var TOUCH_MAP_ARCHITECTURE = 12;
var TOUCH_AREA_LENGTH = 12;
var TOUCH_AREA_SELF_AT = 9;
var NUMBER_SENDER_DIGITS = 10;
var NUMBER_SENDER_TABLE_LENGTH = 3 * NUMBER_SENDER_DIGITS;
function slotOf(c2, base) {
  if (c2.architecture === void 0) return void 0;
  try {
    return archSlot(c2.architecture, base);
  } catch (error) {
    if (error instanceof GspmError) return void 0;
    throw error;
  }
}
function touchPages(c2) {
  if (c2.architecture !== TOUCH_MAP_ARCHITECTURE) return void 0;
  const slot = slotOf(c2, TOUCH_MAP_SLOT);
  if (slot === void 0) return void 0;
  const table = countedPointers(c2, slot, 1);
  if (table === void 0) return void 0;
  const pages = [];
  for (const address of table.values) {
    const off = c2.blobOffsetOf(address);
    if (off === void 0 || off >= c2.blob.length) return void 0;
    const count2 = u8(c2.blob, off);
    if (off + 1 + 3 * count2 > c2.blob.length) return void 0;
    const areas = [];
    for (let k2 = 0; k2 < count2; k2 += 1) {
      const at2 = u24(c2.blob, off + 1 + 3 * k2);
      const p = c2.blobOffsetOf(at2);
      if (p === void 0 || p + TOUCH_AREA_LENGTH > c2.blob.length) return void 0;
      if (u24(c2.blob, p + TOUCH_AREA_SELF_AT) !== at2) return void 0;
      areas.push({
        x: u16(c2.blob, p),
        width: u16(c2.blob, p + 2),
        y: u16(c2.blob, p + 4),
        height: u16(c2.blob, p + 6),
        code: u8(c2.blob, p + 8),
        self: u24(c2.blob, p + TOUCH_AREA_SELF_AT),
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
var SCREEN_TEXT_AT = 4;
var SCREEN_TEXT_INLINE = 5;
var SCREEN_SELECT_FONT = 16;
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
function screenProgram(c2, address) {
  const first = c2.blobOffsetOf(address);
  if (first === void 0) return void 0;
  let off = first;
  const limit = c2.blob.length;
  const out2 = [];
  for (; ; ) {
    if (off < 0 || off >= limit) return void 0;
    const start = off;
    const opcode = u8(c2.blob, off);
    off += 1;
    if (opcode === SCREEN_END) {
      out2.push({ opcode, operands: new Uint8Array(0), targets: [], start, length: 1 });
      return out2;
    }
    if (opcode === SCREEN_JUMP) {
      if (off + 3 > limit) return void 0;
      out2.push({
        opcode,
        operands: c2.blob.subarray(off, off + 3),
        targets: [u24(c2.blob, off)],
        start,
        length: 4
      });
      return out2;
    }
    const perArch = c2.architecture === void 0 ? void 0 : SCREEN_OPERANDS_BY_ARCHITECTURE[c2.architecture];
    const fixed2 = perArch?.[opcode] ?? SCREEN_FIXED_OPERANDS[opcode];
    if (fixed2 !== void 0) {
      if (off + fixed2 > limit) return void 0;
      const operands = c2.blob.subarray(off, off + fixed2);
      const calls = opcode === SCREEN_CALL && c2.architecture !== void 0 && SCREEN_CALL_TARGET_ARCHITECTURES.has(c2.architecture);
      out2.push({
        opcode,
        operands,
        targets: calls ? [u24(c2.blob, off + fixed2 - 3)] : [],
        start,
        length: 1 + fixed2
      });
      off += fixed2;
      continue;
    }
    if (opcode === SCREEN_TEXT_INLINE) {
      let end = off + 2;
      while (end < limit && u8(c2.blob, end) !== 0) end += u8(c2.blob, end) & 128 ? 2 : 1;
      if (end >= limit) return void 0;
      out2.push({
        opcode,
        operands: c2.blob.subarray(off, off + 2),
        glyphs: c2.blob.subarray(off + 2, end),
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
        const count2 = width === 1 ? u8(c2.blob, off) : u16(c2.blob, off);
        off += width;
        if (off + entry * count2 > limit) return void 0;
        for (let k2 = 0; k2 < count2; k2 += 1) targets.push(u24(c2.blob, off + entry * k2 + entry - 3));
        off += entry * count2;
      }
      out2.push({
        opcode,
        operands: c2.blob.subarray(body2, off),
        targets,
        start,
        length: off - start
      });
      return out2;
    }
    return void 0;
  }
}
function screenProgramRoots(c2) {
  let slot;
  try {
    if (c2.architecture === void 0) return [];
    slot = archSlot(c2.architecture, SCREEN_TABLE_SLOT);
  } catch (error) {
    if (error instanceof GspmError) return [];
    throw error;
  }
  const out2 = [...slot < c2.sections.length ? c2.pointerArray(slot) ?? [] : []];
  for (const record of valueMaps(c2) ?? []) {
    for (const [, target] of record.entries) out2.push(target);
    for (const [, , target] of record.ranges) out2.push(target);
  }
  out2.push(...modeProgramRoots(c2));
  for (const page of modePages(c2)) out2.push(page.program);
  return out2;
}
function reachablePrograms(c2, roots = screenProgramRoots(c2)) {
  const found = /* @__PURE__ */ new Map();
  const pending = [...roots];
  const seen = new Set(roots);
  while (pending.length > 0) {
    const address = pending.pop();
    const program = screenProgram(c2, address);
    if (program === void 0) continue;
    found.set(address, program);
    for (const instruction of program) {
      for (const target of instruction.targets) {
        if (target === 0 || seen.has(target)) continue;
        seen.add(target);
        pending.push(target);
      }
    }
  }
  return found;
}

// packages/codec/src/ir.ts
var IR_TABLE_SLOT = 5;
var IR_POINTER_LENGTH = 3;
var IR_HEADER_BASE = 12;
var IR_HEADER_GROUP = 9;
var IR_HEADER_LENGTH = IR_HEADER_BASE + IR_HEADER_GROUP;
function irGroups(c2) {
  if (c2.architecture === void 0) return void 0;
  let slot;
  try {
    slot = archSlot(c2.architecture, IR_TABLE_SLOT);
  } catch (error) {
    if (error instanceof GspmError) return void 0;
    throw error;
  }
  const table = slot < c2.sections.length ? c2.pointerArray(slot) : void 0;
  if (table === void 0) return void 0;
  const out2 = [];
  for (const address of table) {
    const off = c2.blobOffsetOf(address);
    if (off === void 0 || off + 3 > c2.blob.length) return void 0;
    const count2 = u16(c2.blob, off + 1);
    const length = 3 + IR_POINTER_LENGTH * count2;
    if (off + length > c2.blob.length) return void 0;
    const addresses = [];
    for (let p = off + 3; p < off + length; p += IR_POINTER_LENGTH) {
      addresses.push(u24(c2.blob, p));
    }
    out2.push({ addresses, start: off, length });
  }
  return out2;
}

// packages/codec/src/actions.ts
var STATE_WRITE_BASE = 128;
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
function fontSets(c2) {
  if (c2.architecture === void 0) return void 0;
  let slot;
  try {
    slot = archSlot(c2.architecture, IMAGE_TABLE_SLOT);
  } catch (error) {
    if (error instanceof GspmError) return void 0;
    throw error;
  }
  const section = slot < c2.sections.length ? c2.sections[slot] : void 0;
  if (section === void 0 || section.isNull) return void 0;
  const table = c2.blobOffsetOf(section.address);
  if (table === void 0 || table + FONT_TABLE_COUNT_WIDTH > c2.blob.length) return void 0;
  const count2 = u16(c2.blob, table);
  const arrayEnd = table + FONT_TABLE_COUNT_WIDTH + 3 * count2;
  if (count2 === 0 || arrayEnd > c2.blob.length) return void 0;
  const entries = [];
  for (let p = table + FONT_TABLE_COUNT_WIDTH; p < arrayEnd; p += 3) entries.push(u24(c2.blob, p));
  const out2 = [];
  for (const entry of entries) {
    const off = c2.blobOffsetOf(entry);
    if (off === void 0 || off + IMAGE_SET_HEADER > c2.blob.length) return void 0;
    const { height, first, count: count3, countAt, spare } = fontSetHeader(c2.blob, off);
    const end = off + IMAGE_SET_HEADER + 3 * count3;
    if (end > c2.blob.length) return void 0;
    const glyphs2 = [];
    for (let p = off + IMAGE_SET_HEADER; p < end; p += 3) {
      const address = u24(c2.blob, p);
      glyphs2.push(address === 0 ? void 0 : address);
    }
    out2.push({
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
  return out2;
}
function glyphAt(c2, address, limit, readAs) {
  const architecture = readAs ?? c2.architecture;
  if (architecture === void 0 || !IMAGE_ARCHITECTURES.has(architecture)) return void 0;
  const off = c2.blobOffsetOf(address);
  if (off === void 0 || off < 0 || off >= c2.blob.length) return void 0;
  const end = limit === void 0 ? c2.blob.length : Math.min(limit, c2.blob.length);
  const width = u8(c2.blob, off);
  if (width === 0) return void 0;
  if (IMAGE_PACKED_ARCHITECTURES.has(architecture)) return packedGlyph(c2, address, off, end, width);
  let at2 = off + 1;
  const rows = [];
  let row2 = [];
  while (at2 < end) {
    const op = u8(c2.blob, at2);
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
        row2.push(u8(c2.blob, at2) << 8 | u8(c2.blob, at2 + 1));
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
function packedGlyph(c2, address, off, end, width) {
  let at2 = off + 1;
  const rows = [];
  while (at2 < end) {
    const leader = u8(c2.blob, at2);
    at2 += 1;
    if (leader === IMAGE_END) {
      return rows.length === 0 ? void 0 : { address, width, rows, length: at2 - off, packed: true };
    }
    if ((leader & IMAGE_PACKED_ROW_TAG_MASK) !== IMAGE_PACKED_ROW_TAG) return void 0;
    const stop = at2 + (leader & 15);
    if (stop > end) return void 0;
    const row2 = [];
    while (at2 < stop) {
      const op = u8(c2.blob, at2);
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
          const byte = u8(c2.blob, at2 + (bit >> 3));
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
function decodedSet(c2, font4) {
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
      glyphAt(c2, address, c2.blobOffsetOf(live[i + 1]?.address ?? font4.address))
    )
  }));
}

// packages/codec/src/memo.ts
function sameBytes(a, b) {
  return a.length === b.length && Buffer.from(a.buffer, a.byteOffset, a.length).equals(b);
}
function memoOverBytes(table, c2, read) {
  const kept = table.get(c2);
  if (kept !== void 0 && sameBytes(kept.bytes, c2.blob)) return kept.value;
  const value = read(c2);
  table.set(c2, { bytes: c2.blob.slice(), value });
  return value;
}

// packages/codec/src/alphabets.ts
var ALPHABETS = [
  {
    name: "one",
    container: "one_spare_after_sync one_config harvest_one_two_devices calibration_one harvest_one_families_2 harvest_one_families_3 compiled_protocols_3 one_friend_asfound_config",
    codes: `HySunMoTeWdhFriat12:34567890/ blvsw!OKUBCcpfgL.mGIzkREDPAq\\NV?Yx,"'-j JQX`,
    shapes: {
      "11:0719081f5ac85ef9": "F",
      "11:0bb804b5018400f7": "H",
      "11:0ebe126095559656": "1",
      "11:0f5d0efe589291d4": "6",
      "11:182e18bae2435b08": "n",
      "11:1bac275455c03fca": "7",
      "11:1e43e3c63cae1844": "a",
      "11:2358d3640ed888b2": "5",
      "11:24ec5a90b32d7e5e": "5",
      "11:28eac05693997bfc": "y",
      "11:2975ba4ec68f37e4": "0",
      "11:2ae59c22e747d8f8": "s",
      "11:2b9daf8a20213be8": "s",
      "11:2cdd651c6b369d72": "a",
      "11:333ed4d6a6f657ec": "2",
      "11:360ca76a48729e48": "e",
      "11:36c04016d4bb9a5c": "0",
      "11:3f448a3e615791d4": "2",
      "11:42540d841779bba2": "a",
      "11:445e65c2373c16a8": "r",
      "11:53f9aad56a21ccdf": "4",
      "11:62b9666a741e2af0": "8",
      "11:6b248b1f147b0809": "T",
      "11:708f4712a01802a8": ":",
      "11:78d4281edfda87dc": "7",
      "11:793b52c8aa8b4296": "y",
      "11:79cdb5ba58e4f350": "d",
      "11:805da876b0bc47b4": "h",
      "11:845371ca50c1f6a0": "3",
      "11:85670aeeb9a14804": "9",
      "11:8697e28248492df0": "/",
      "11:8d58bea276177d90": "8",
      "11:92ac1aa2d858b180": "o",
      "11:97df2f0883239d2e": "g",
      "11:9a369ab6e88334e4": "M",
      "11:9e4fad9cdad06032": "1",
      "11:9e9848f26280e550": "6",
      "11:9f1d740e4a53290c": "e",
      "11:9f39e0f130d35abb": "y",
      "11:ac917a6e69dbecb4": "p",
      "11:b049e30fc7797ec1": "6",
      "11:b08e550af07fb9d0": "2",
      "11:b0e1d9aa63c05cb0": "g",
      "11:b1fea32bbcfa7be5": "0",
      "11:b2c58518035ee54e": "7",
      "11:b581f9c0c2c907b6": "3",
      "11:b724866ae0ac5758": "u",
      "11:ba4759c3e58d4d8d": "t",
      "11:bb636ab200528418": "5",
      "11:bb74cca74a9e3149": "/",
      "11:bfd7baf668d10d3c": "8",
      "11:c63fcdc301961bdd": "S",
      "11:cead3ac23132c0d0": "H",
      "11:d183fbfe00ee1d14": "9",
      "11:e0df06c4804775f2": "e",
      "11:e219559feffa9fd9": "4",
      "11:e512d8eb0b146025": "W",
      "11:e8265bb586f772b7": "4",
      "11:e9dfd451dfeb2d73": "3",
      "11:ea312c4348d5f83d": "i",
      "11:eccbc1122625e280": "1",
      "11:f1424306fd4a4884": "H",
      "11:f1d81fb0a81090fe": "p",
      "11:fe6d49a981f19b33": "9",
      "14:00210376cb14c6bc": "k",
      "14:010e3f8a59ee66d8": "P",
      "14:01161692ec4951c8": "L",
      "14:0371868a9f4c0648": "c",
      "14:03a32669c3763a13": "y",
      "14:05da2dda9637e630": "H",
      "14:0669b976f042706c": "g",
      "14:06a3a15462ad2f62": "p",
      "14:072212d85bdfe136": "h",
      "14:074c6970e77664b6": "D",
      "14:0838ec940e5d4a32": "x",
      "14:0883950a614763c8": "Y",
      "14:09390664548ea3d2": "C",
      "14:0a0eb244ff3da9a2": ".",
      "14:0a7888ea92291ab8": "1",
      "14:0a7acaf9d788d513": "n",
      "14:0ae7867a652825e8": "j",
      "14:0b2f01995d45fd8b": "t",
      "14:0c1547ba931b0408": "D",
      "14:0c9dfe50ab81d1a6": "#",
      "14:0cee23f7f0d73b19": "c",
      "14:0fa62b046f6d6c22": "w",
      "14:146ee79abacb3668": "r",
      "14:14b76c35b826aa67": "k",
      "14:151a8f3ce518d542": ")",
      "14:15ef0336197fca2c": "Y",
      "14:17d4dad238bd2e88": "t",
      "14:183fcc99acc7562b": "n",
      "14:1897213ed1d3a91c": "5",
      "14:189a2d5aa95121a0": "3",
      "14:1903b4a86a4291fe": "s",
      "14:19047c4f91eb18f1": "h",
      "14:1968db48307dfd6e": "a",
      "14:1a0190485b8a18ee": "T",
      "14:1a49e106755756fc": "i",
      "14:1ae530cc6d073a3a": "L",
      "14:1c10ddda620c11a8": "i",
      "14:1d192055cb53a83f": "Il",
      "14:1df2e9d4b9a188fa": "c",
      "14:1ec211816965ab63": "?",
      "14:1f0651fe80913e8c": "c",
      "14:1f3b54d61cee978c": "f",
      "14:1fb65c64929c3372": "t",
      "14:20e2cbbca11a6672": "A",
      "14:21b77e61b7806cc3": "A",
      "14:21c0da14747237f2": "O",
      "14:21f29f90f00cf1a6": "i",
      "14:233046b87bf4b5a6": "r",
      "14:237df468a8fea9fe": "x",
      "14:24b1d95d53f9c017": "n",
      "14:256cd692503f9a88": "O",
      "14:25e2954af89f9250": "u",
      "14:263db6909dfe52f6": "o",
      "14:2a73e14eef4adf1c": "p",
      "14:2adb03d03c8cc02e": "V",
      "14:2c889c50d7a50b0e": "c",
      "14:3052112071f65936": "8",
      "14:3261bfdca24666c2": "n",
      "14:32af42549d5d8fa2": "v",
      "14:33b2acec903e6e82": "H",
      "14:34223e986087529e": ":",
      "14:34c8ef364f945974": "8",
      "14:355fbf0de85dd9a7": "a",
      "14:3ac39f1206fb5360": "H",
      "14:3de2f7e0dcdccfc6": "9",
      "14:3f17aa7c677e91f2": "V",
      "14:406bc3c4df548e3a": "x",
      "14:4102b8a68aab43f4": "P",
      "14:411aec425f2ccca0": "n",
      "14:4136d7463b3f0684": "f",
      "14:41b3a39fd1619739": "e",
      "14:42406d91a3e5e473": "s",
      "14:42f07418234958d6": "6",
      "14:43b60ef4742854a2": "Q",
      "14:4458d4c59825db6f": "M",
      "14:451581b2377368f0": "F",
      "14:466a6935044e04b7": "u",
      "14:49fd8a2fd0821401": "(",
      "14:4a2a5e94dea225aa": "v",
      "14:4b10564eef1eaa14": "r",
      "14:4ecccb592e69a0e3": "e",
      "14:4f12fb18e068413e": "E",
      "14:4f185c11f3129ba3": "B",
      "14:4f32bebc53cf8c62": "n",
      "14:502528b84d162026": "U",
      "14:518dafe57efe3cef": "m",
      "14:51eddf0e904d301c": "i",
      "14:53460754025a05aa": "7",
      "14:545715ad5bc3ea97": "d",
      "14:55cf5870e648ab76": "o",
      "14:56195ff6944db24c": "R",
      "14:563edfe4fede01c2": "c",
      "14:5999972b73068d05": "!",
      "14:59ba5818debba616": "9",
      "14:5a3982b8699feb3e": "s",
      "14:5b472e56fd4e152c": "V",
      "14:5c56dc08bdc55ee6": "k",
      "14:5e260314881c33ca": ",",
      "14:5e9c854917d96b7b": "g",
      "14:615d2d6c19d00eba": "7",
      "14:6299765e21aababc": "a",
      "14:62f9d295ea6e5ebf": "i",
      "14:63db011022d51dd6": "o",
      "14:64e2e31ccadc3e02": ":",
      "14:64f6a5c3a58c4c95": "y",
      "14:651139e0566122d6": "H",
      "14:65f46130d395caae": "o",
      "14:66dfe7debe04f4ac": "n",
      "14:6726fe3113580ac3": "S",
      "14:6a5d2500487c986e": "H",
      "14:6aee433a0f9122d0": "t",
      "14:6b9c6de0bcec8e16": "s",
      "14:6bedffd4197f89fa": "*",
      "14:6d337b0e5955cf24": "v",
      "14:6f5bf6a4cefdd4ea": "y",
      "14:726225c39d5a433d": "-",
      "14:75d1ad12a5d93990": "q",
      "14:769d909c25be268a": "H",
      "14:76fc3ec2d0256a30": "_",
      "14:773bf23832da426e": "a",
      "14:77744df02055883e": "e",
      "14:77fd4d783257756e": "d",
      "14:79f7fdd0b443fc16": "e",
      "14:7b029e34ffbf5b1a": "v",
      "14:7b0412562a1f786c": "y",
      "14:7ea2301c966f903a": "O",
      "14:84117365653a0b67": ".",
      "14:852edc98e799a94e": "E",
      "14:879888d0784ce22e": "U",
      "14:89689f64d32e1f9a": "o",
      "14:8bb94a92fa9f8260": "-",
      "14:8c11305009c26e86": "H",
      "14:8d78f2bac28afb90": "v",
      "14:8ed7030eeb7feadc": "e",
      "14:910f24c5e8b8cf77": "\xE9",
      "14:9262e2685d9614ce": ")",
      "14:95c372d8d9fcc4fe": "L",
      "14:979871ae3005a4d4": "u",
      "14:97edcbce7b792f24": "D",
      "14:97f9638024c42fb6": "a",
      "14:991231645f56a102": "s",
      "14:9ad26524e6c7b162": "N",
      "14:9c5f4f6f06181709": "y",
      "14:9cc37993aeb16cbd": "w",
      "14:9d608268f19373ae": "X",
      "14:9e79bf503b65c606": "A",
      "14:9ed4c112f5387b60": "0",
      "14:a23ff3fe508e08ac": "S",
      "14:a24699d0eb993a16": "2",
      "14:a2f17914aa060e52": "y",
      "14:a32c5c256c9c92a7": "W",
      "14:a36765901edd53b6": "Il",
      "14:a95b54c5dcfb96ff": "p",
      "14:aa28d35aad12a648": "K",
      "14:aaaa8ed8777e976e": "1",
      "14:ab886a70b9cce32e": "i",
      "14:b062c3cb5f854045": "i",
      "14:b25a6cd31b0e2aed": "u",
      "14:b3c98bf02226c9ae": "E",
      "14:b411f2708f40aab6": "2",
      "14:b75ccaeaaf77aa70": "'",
      "14:b76773125e7a3160": "u",
      "14:b80687dae0c1cfb8": "M",
      "14:b82fa4b6fd113fac": "a",
      "14:bce006199af2807b": "X",
      "14:bcf6e2485212419e": "v",
      "14:bedf5db440e92342": "B",
      "14:bf534cace3f1a06a": "m",
      "14:c31a0dac1f1720a2": "4",
      "14:c46919943c216b32": "g",
      "14:c67e20b416358b6a": "4",
      "14:c864cc4640002184": "3",
      "14:c883c26ad6256890": "D",
      "14:cd6c45dc68e0abca": "y",
      "14:cfa9540a79f75c68": "(",
      "14:cfb05e20035db516": "/",
      "14:d049a2393a5cc06b": "t",
      "14:d0ed6a48a3fa43d6": "6",
      "14:d1e3f31641ba5da4": "J",
      "14:d2054efccbba88da": "T",
      "14:d25e5fa57f821cbf": "y",
      "14:d290cc5c05918d0a": "p",
      "14:d2bc65d3d4afa91d": "r",
      "14:d3893fc40ba75a42": "C",
      "14:d3953ce6404c034c": "o",
      "14:d4b7529ee2e6da7c": "m",
      "14:d4d3435f50c07001": "c",
      "14:d7dd551c8d8bf1fa": "Z",
      "14:d9418e9c8f4043e2": "b",
      "14:da1c7f86b743cb7c": "G",
      "14:da270143f9b5dff5": "s",
      "14:dbecc35f0659db69": "Il",
      "14:dc8b32f48e9bfd52": "b",
      "14:dd1effdedf326fa4": "H",
      "14:de1b677a68c23e90": "w",
      "14:de312e4839c599ee": "h",
      "14:de85f07a4ef63778": "Il",
      "14:df33ba9efb2bf794": "f",
      "14:e0f245a8f22d1a3e": "e",
      "14:e2cffde8499f0bbe": "O",
      "14:e2e7ce39b692216b": '"',
      "14:e37018e448caa8c2": "P",
      "14:e44454b8bdaa534e": "s",
      "14:e4a8f7a0a8bbfb6e": "e",
      "14:e54bcbfdca0ec157": "Y",
      "14:e5d0ec10203813a6": "T",
      "14:ea0f21542e2c4792": "S",
      "14:ea45f0223fdf1488": "v",
      "14:eb01c93ed838c24c": "5",
      "14:eb6962ec19e8529a": "y",
      "14:ebfa3814f7b877fa": "H",
      "14:ec34631299a098f8": "+",
      "14:ec60a5a47c750332": "0",
      "14:edea08701c0d00ce": "i",
      "14:f10d6d620b23b258": "s",
      "14:f120da3cde365d9a": "t",
      "14:f437a1a86db5fb5e": "r",
      "14:f438a68c0cfc353a": "z",
      "14:f4fed388a0572fd6": "R",
      "14:f7e14a608e60fa06": "a",
      "14:f9f02d001817afae": "L",
      "14:fcaa3269b1e7e293": "A",
      "14:fd49e0b4d03d915a": "t",
      "14:fdb44bc0518e98d6": "i",
      "14:fef01162efb42200": "M",
      "14:ff43f02348db7e5d": "A",
      "15:0443b52af704b4a8": "d",
      "15:070a10f26a5cac58": "S",
      "15:078ddfc1180e3b43": "L",
      "15:0a059ff8e588cd9e": "5",
      "15:0af1a27e196dc204": "L",
      "15:0bdd39805ffdba8e": "T",
      "15:1097e747727dda49": "n",
      "15:1522feeb05c27ec5": "w",
      "15:1863736a59af2228": "i",
      "15:19486884bcd248da": "Il",
      "15:1beda047f1ae0a71": "X",
      "15:1e2104f7de8906f9": "s",
      "15:1f1de9c94b59b8fb": ")",
      "15:2037429c0379a31a": ":",
      "15:2430563cc53b74a2": "b",
      "15:25f36563358ece1d": "R",
      "15:29c03afecf3f1fbc": "z",
      "15:29d061f383a0dd1d": "M",
      "15:371b575ddd3ca877": ".",
      "15:374da74161934053": "K",
      "15:37cb10f03927d24e": "B",
      "15:390c121a797a7b88": "H",
      "15:3bc46dc45f8085fa": "n",
      "15:3e1c1f75bbf91887": "R",
      "15:41d171584a6756b6": "(",
      "15:41ef357284e453f0": "y",
      "15:4474c3664e872604": "v",
      "15:46b5e1d618ad3614": "i",
      "15:4744e726a5b2630c": "d",
      "15:47866c16b344411c": "o",
      "15:4ab1872b7183f855": "k",
      "15:4e8caf73650b0de5": "f",
      "15:565b4cd11eeb9d2b": "a",
      "15:57d1fc3e9cb68c14": "!",
      "15:58fc5065b4546217": "g",
      "15:5cd08b4637dae83c": "0",
      "15:5edf9c838d81128d": "C",
      "15:6033216e1a6bcbdc": "W",
      "15:6194f178100a3866": "c",
      "15:61a985ba276b7968": "G",
      "15:633fb49f4d5b2551": ",",
      "15:642de90d39161157": "D",
      "15:66e87f2475aa6c6a": "Il",
      "15:6f35046375937f8d": "A",
      "15:72ca4473b3f12bad": "M",
      "15:72f0ca1cd01e0f6a": "a",
      "15:7f088d5ff05a54f1": "\xEB",
      "15:80ad137d3c183247": "V",
      "15:829eab6fc922ec99": "?",
      "15:82eed08209757e10": "n",
      "15:85794c5731af1ea1": "F",
      "15:859ee6dbca0fb81d": "D",
      "15:864e6d9695e8c284": "O",
      "15:8ad73a2e31c16f5c": "V",
      "15:8d60e31da0b18f37": "t",
      "15:8e3b9b0c4fcf363a": "p",
      "15:8ffdad6b86149dad": "e",
      "15:90721701388d49eb": "U",
      "15:927ec6d53ab19f4f": "S",
      "15:983fafa74dcb07b9": "e",
      "15:9d13d41ad1c5d8d0": "M",
      "15:9d26e7e6dd5e4ecc": "o",
      "15:9eb3195ff6a30231": "y",
      "15:a009108c6f16d122": "s",
      "15:a1b48cfa7e4cf1d8": "W",
      "15:a33c22aec7385eac": "6",
      "15:a555adf85324d16e": "7",
      "15:a726895e7370569c": "g",
      "15:a73ae42e2f5b98a4": "X",
      "15:abaa5756ade6824c": "e",
      "15:ac113f2b441d923d": '"',
      "15:ad10bee4074ba19a": "m",
      "15:aebb1997c51906c9": "S",
      "15:b05c3e045122b222": "2",
      "15:b40daa1146f96273": "f",
      "15:b914f480a1e20d0e": "L",
      "15:bcf95ac530cc07bf": "Il",
      "15:bf1b30669906efcc": "o",
      "15:c144660b998b2ca5": "/",
      "15:c2d1aaf627d5870c": "r",
      "15:c8a2ab31d3d73a6b": "P",
      "15:ca42b97238973da0": "q",
      "15:cade92c5450bbc7f": "E",
      "15:cd063ee89aa2b376": "t",
      "15:ce069e9990c28e03": "\\",
      "15:cf1edcc95df332fb": "v",
      "15:cf552190ecba697e": "c",
      "15:d45a0ae2c56f4cf0": "h",
      "15:d570b896bac4d3d4": "i",
      "15:d6a7bd98c92d04a6": "m",
      "15:d73f1e638ce1e625": "x",
      "15:d88ed22597033e57": "y",
      "15:da4eec5fd9725951": "u",
      "15:dbe8de58b6115366": "r",
      "15:df9f1ede7ddeb904": "a",
      "15:e0231c6acc2acd58": "u",
      "15:e15cba683415a00e": "Z",
      "15:e4d59bbe4d1c62cc": "s",
      "15:e65bbe8faf341131": "H",
      "15:e6c0102a546bcf00": "r",
      "15:eb309881565b2603": "(",
      "15:eb3c99b709dbed89": "N",
      "15:efe55b2e6495edb4": "h",
      "15:f01cb5989ab00b66": "t",
      "15:f20630b42bdd4efa": "u",
      "15:f300a4c018a246b6": "c",
      "15:f3bb35e9340dfd33": "H",
      "15:f59f65092021da33": "T",
      "15:f7d52949635eff63": "A",
      "15:fda04f3468a0b81a": ")",
      "16:08825ee8d626de56": "o",
      "16:3ac8e717a68af5c1": "!",
      "16:62d68ee9d5cc617b": "W",
      "16:90fea1c1f1fc9ff3": "l",
      "16:b28cca91e55cfcb3": "H",
      "16:b95d1bdaa78469a0": "c",
      "16:cf390ba1a545926b": "y",
      "16:ebdcee2b60737435": "m",
      "16:fa3e728187e4db03": "e"
    }
  },
  {
    name: "h600",
    container: "h600_config h700_config h650_test_config_clean h650_issue36_config",
    codes: "Hy/( 0sec).123456789aUthrmonupfwdAivbExSBCLIlgRTGWzkDPFMq\\NOV?Y,-+!KXj'",
    shapes: {
      "10:139f636eb35c0878": ".",
      "10:25585beac7fba5f4": "C",
      "10:25bdb7303957bcaa": "c",
      "10:2bab10de210cd720": "a",
      "10:2c26d45279691398": "h",
      "10:38404746b8dcb9d0": "H",
      "10:4324815a4c985dc4": "I",
      "10:496247c0a562256a": "y",
      "10:6d96365a998f4fec": "G",
      "10:7fc8937e3d4625c0": "m",
      "10:bdd5a974766d3a7a": "o",
      "10:ccbcee948a982aa6": "r",
      "10:d929321868c03b92": "e",
      "11:040ae0959216ea43": "p",
      "11:083a08fc3765eef6": "H",
      "11:11b20322e7dc6b18": ":",
      "11:27d719fd83c33133": "r",
      "11:3641045de05239bf": "h",
      "11:6444d41cbd3831b6": "m",
      "11:7a6b9ac40ed7aa6e": ".",
      "11:7c144ee5a9ad3f6f": "e",
      "11:8531da67b0196eb5": "n",
      "11:902cb5b3325047f5": "G",
      "11:97d664cb591e246d": "o",
      "11:987892d8b568b8f2": "t",
      "11:acbc36c0cd4f305a": "I",
      "11:c0a94a57ecadfbbd": "c",
      "11:d7503ac0637f751a": "C",
      "11:eae0a8ebc8301601": "u",
      "11:f1a20dc459689eba": "y",
      "11:f99cd909d993087b": "a",
      "13:0209910624b6e624": ":",
      "13:248d602711a03b4d": "Z",
      "14:00898a144288cffe": "D",
      "14:02b5f5e133cb7ddf": "N",
      "14:02f3875c1bfba5da": "u",
      "14:030d0ecc1d90ecea": "g",
      "14:0321b147b34b9c61": "k",
      "14:0445d293b32ee681": "Il",
      "14:04656b345e06ca76": "V",
      "14:0536ea2cd4baaed2": "C",
      "14:0671b324780846f6": ".",
      "14:073962a69117717c": "D",
      "14:07be4cb0d89fecc6": "G",
      "14:083e6c4866d93e2e": "1",
      "14:086b0866b23968a4": "V",
      "14:08ccac49b6506827": "T",
      "14:09e9ca6c1909a482": "v",
      "14:0b8ace8d66ec62fb": "s",
      "14:0b9b4e94bab12dfa": "L",
      "14:0c55f6d778d33195": "k",
      "14:0d7ef1bad1a37108": "m",
      "14:0eef32a9eaf7aa4b": "s",
      "14:0f4841f0f6e9f266": "o",
      "14:114a0414f8ff9392": "v",
      "14:12898988bbb856aa": "n",
      "14:12c911b0e6c2be6e": "0",
      "14:13b4126b902ebb91": "-",
      "14:13f7dfd98678731f": "B",
      "14:168da6f0f89a4e3e": "E",
      "14:16bcb960bdd0724e": "b",
      "14:16d869dd48453ab7": "f",
      "14:17cf86ca1258de28": "p",
      "14:1910294e936289f0": "y",
      "14:19dce46c31a97aca": "y",
      "14:1c2152ce72aa240c": "c",
      "14:1e340aa2a620d4c4": "a",
      "14:208aaac65afac604": "p",
      "14:212f7de076f1fc2a": "H",
      "14:21463308e84f7cd6": "s",
      "14:23c4ef00f06badb2": ".",
      "14:26344cca037c87c0": "n",
      "14:28cb82f8ab7fd72e": "i",
      "14:2cbfce3638bcfeec": "y",
      "14:2f8ff1d773223bcd": "G",
      "14:316b21d410f49262": "v",
      "14:348e06d49460f2e2": "i",
      "14:361d47c88c7dfc76": "o",
      "14:398e38300cab42de": "T",
      "14:3a1798bfb419d0d9": "Il",
      "14:3c520d80922dfb1e": "h",
      "14:3cb026e954adfc53": "?",
      "14:3df82ab809402c96": "j",
      "14:3e630360e03ae79a": "C",
      "14:40cdceb0198ff42a": "R",
      "14:42d31e077958399d": "4",
      "14:4445981c859e7122": "O",
      "14:4450ff156a880e47": "x",
      "14:4740d2685ae8f55e": "p",
      "14:476350b6c17d58fc": "h",
      "14:4834ebb24c9571d8": "Y",
      "14:4873189a9ed654a4": "m",
      "14:48b80bb7effab56d": "C",
      "14:49ed6e1e31ffe34c": "a",
      "14:4c7f31346ee542e6": "Il",
      "14:4d35308ef888862c": "c",
      "14:4d8526c448f0adae": "p",
      "14:518f987f1d3e51c9": "t",
      "14:53a895f60492d720": "m",
      "14:53fecba9a7656f17": "K",
      "14:559c1fce6271e8dc": "O",
      "14:5759759af968366c": "t",
      "14:586e19bf33d84a81": "D",
      "14:5b844914f24e0e02": "i",
      "14:5bd53e011e7b58b3": "u",
      "14:5d2e22dac5381968": "S",
      "14:5de7df5615c841b8": "3",
      "14:5e65696f25daa53d": "h",
      "14:61203bf8309ca6a6": "d",
      "14:63554f838426f215": "U",
      "14:6429e0ae1b8dfadc": "E",
      "14:667715efb1a5ca01": "V",
      "14:66d817635e75509d": "T",
      "14:6a39ef9adbe42618": "v",
      "14:6abfe9e5bd01b13b": "g",
      "14:6b6ed461d12dcfdb": "c",
      "14:6b71ce51c5a620f3": ",",
      "14:6c2c927eee37f768": "e",
      "14:6c2d4db8384e122e": "O",
      "14:6c710e27553d62b1": "m",
      "14:6c9e99f9a41f781f": "x",
      "14:6e4d038696d6dfe4": "m",
      "14:702e51185f901be6": ":",
      "14:71de8178661b2a7a": "h",
      "14:73751fbfa62e82a1": "t",
      "14:762f3acb38c579e1": "H",
      "14:76757aab23639189": "y",
      "14:7854a1a1f787f6d3": "w",
      "14:79cf9df8d53192de": "Z",
      "14:7a1fa39e432d5ffc": "P",
      "14:7aa3be2eadc24970": "T",
      "14:7b1cc32b2bf09f15": "H",
      "14:7bdcd9776f302871": ".",
      "14:7dcc383b0101ff75": "a",
      "14:7e219790c5df3c3e": "K",
      "14:7fcd110632d4faac": "P",
      "14:7fe827d4dfcd0c9a": "w",
      "14:84117365653a0b67": ".",
      "14:861289472b44eb79": "g",
      "14:8819e7171b08d151": "m",
      "14:888b90700bee1372": "d",
      "14:89897277e5df5ded": "t",
      "14:8addc4ff291c6cb5": "6",
      "14:8bbf9d06b4452910": "J",
      "14:8c1d58b2baef1918": "b",
      "14:8c38d5c551e63b27": "-",
      "14:8cc2315caab73966": "G",
      "14:8d8c5c70793441de": "a",
      "14:8dde96e1bdb1a35b": "h",
      "14:8e4ac820ec067d9e": "Il",
      "14:8fea15dc24ec3212": "o",
      "14:902389f8269da3ee": "r",
      "14:925036fe5a851474": "v",
      "14:935b0840fecf814e": "5",
      "14:93e60ffc0b22d50a": ":",
      "14:9573bdf05c3eb456": "j",
      "14:95c21d68168a5586": "S",
      "14:95faf0ceb11c59b4": "d",
      "14:981cbf3405baeee2": "r",
      "14:996a5618c8d3ced6": "S",
      "14:9986aa9ca2145352": "P",
      "14:9998648c9b2937e2": "d",
      "14:9b3e0f41f039c66f": "A",
      "14:9b588786b964162c": "2",
      "14:9c4fd5d3cc338519": "H",
      "14:9e0ac80ac5f03408": "M",
      "14:9fafcd0fb125fc29": "T",
      "14:a06ac128b19b913e": "i",
      "14:a16175c8dc3e92c2": "R",
      "14:a620b46489fdcec6": "n",
      "14:a6788334ad21b0da": "i",
      "14:a8c4f5e6b54c00fc": "h",
      "14:aa699768698a708e": "e",
      "14:aa70b3502d581732": "D",
      "14:ad585b2fc6ab1021": "p",
      "14:adf03a9b88cbc4cd": "W",
      "14:af22f9b4cd1d06da": "'",
      "14:afdfccf4e4b90af2": "y",
      "14:b013acb201af16f0": "Z",
      "14:b0cd56b1f9531a4b": "B",
      "14:b0cf8dc51d763af3": "g",
      "14:b5bdaa4ebaa4711c": "c",
      "14:b62bfe284cb231b6": "2",
      "14:b9901ab00d637ea2": "a",
      "14:b998166868521546": "u",
      "14:bb973558ea4aef6e": "w",
      "14:bc122a4b39a9854d": "H",
      "14:bc996cdff1d12ff1": "3",
      "14:bcfda8c05f07d49e": "y",
      "14:bd927a7ca4c5c80a": "L",
      "14:bda8ea6cddeb82d2": "B",
      "14:bddd79ee5868bd08": "u",
      "14:bed04ac86a5a6456": "M",
      "14:beecd42bc542863d": "A",
      "14:bf782b5b82540a49": ".",
      "14:c1652aa8ee6e0786": "c",
      "14:c30555c55a793687": "C",
      "14:c3186b7d79ca5b27": "6",
      "14:c359332a92dc2ec4": "T",
      "14:c384d906300c74a0": "t",
      "14:c4355ed7b25ea3a5": "n",
      "14:c4fc926a8a6daf60": "A",
      "14:c5063166dc1b1494": "s",
      "14:c62d3a7f7dc2271d": "3",
      "14:ca7a7c64d0134b2a": "x",
      "14:cb5e4edc7d5f558a": "o",
      "14:cbb91b44d44fce62": "5",
      "14:ccc6bd5c4fd1fd22": "o",
      "14:cd2b343a606cbf28": "a",
      "14:cd641e09596b159b": "e",
      "14:ce548dd232770d10": "P",
      "14:cf2efc54e347d536": "r",
      "14:d0ac8591f3a547df": "r",
      "14:d110b0863cd43694": "F",
      "14:d2f437b8c7542756": "w",
      "14:d46a6bb9e50a38db": "n",
      "14:d5d3f8047fec9dc2": "-",
      "14:d6e97cbf4b39b785": "S",
      "14:d730fca89a996c86": '"',
      "14:dabc53765064d3bc": "k",
      "14:db0c9970c2e219a6": "7",
      "14:dd5e2ef0275a17e6": "r",
      "14:ddfcf77625faaa68": "f",
      "14:de1aa9c78bbf76dd": "U",
      "14:dedb4286f0a7ba28": "G",
      "14:df8d9f14061efb1a": "!",
      "14:df91373b727e7d09": "c",
      "14:e1897f3243be6b9c": "i",
      "14:e2900ec13763100b": "N",
      "14:e294614023b7e8de": "n",
      "14:e30f113e088c9f8c": "1",
      "14:e492bcf9a22fb19b": "V",
      "14:e4ef74a85b80c3d6": "f",
      "14:e53840b8f4475402": "e",
      "14:e64d62969d05fd3c": "d",
      "14:ea8422046ce480d6": "A",
      "14:eed0b41c86dbf62a": "s",
      "14:ef4ae8dc95b39d82": "o",
      "14:f04b6b8612ca056c": "C",
      "14:f18934bda612c6cf": "e",
      "14:f67ee0a888f66cd6": "j",
      "14:f69ea3f073002ba6": "W",
      "14:f98a181dd1eb1f73": "u",
      "14:f992076afaefb060": "l",
      "14:f9abecd280110190": "p",
      "14:fa9f3a8720080a1d": "/",
      "14:fd43e84ce25a4fe6": "e",
      "14:fdd82b8d774523ff": "r",
      "14:ffc6cca25c2d29f4": "t",
      "14:ffee324a5d15c9bc": "H",
      "15:0648135f984bbea1": "U",
      "15:0b790395005e8137": "f",
      "15:0c4abe111874feab": "\\",
      "15:0de412aa636ba0e8": "h",
      "15:1003b87e6687897c": "E",
      "15:151e044a3d042f98": "5",
      "15:182f3b239d2aa55d": "g",
      "15:1c4b008e54f51434": "o",
      "15:1ed9656403e09dde": "G",
      "15:1f407e801261342e": "v",
      "15:20227dbfa9719a01": "6",
      "15:20bb8ab8e4cab90e": ".",
      "15:21aca023e4b0d355": "c",
      "15:2b83577a3928948c": "y",
      "15:364585ca49d57908": "D",
      "15:3732bc6f4cdd70d1": "a",
      "15:3d2507ae65a7944c": "S",
      "15:3fc20acec66c0ebc": "n",
      "15:4aa7177281f42500": "g",
      "15:4d223c765c03abb8": "A",
      "15:4dce014a7b3ddf00": "t",
      "15:4de8706fd5647c51": "9",
      "15:5103375df66206d3": "L",
      "15:515fcbbdecfd4887": "p",
      "15:53622feb7883a2ad": ":",
      "15:548fa389139d0dff": "v",
      "15:55aa4400c93c3bde": "n",
      "15:5c40fc0b9158a34d": "T",
      "15:6138073430b4e63a": "S",
      "15:62c453d7224586ad": "1",
      "15:65a519f8b7eef10e": "u",
      "15:65c4b6b2390c3134": "-",
      "15:68a33cd5b879c7eb": "3",
      "15:68c3ea80c5450152": "V",
      "15:69703888bb628706": "1",
      "15:6b55f1dc1681206a": "F",
      "15:71f6ce94422d6d0a": "P",
      "15:722c61cb8355c771": "H",
      "15:729e68fa464d534c": "x",
      "15:738dbb430ff3fd6d": "b",
      "15:73ababca856d7e70": "Il",
      "15:775b21c93d37af73": "4",
      "15:780827b17b1fec53": "K",
      "15:785190aa13efc058": "A",
      "15:79fa42479bba73cd": "R",
      "15:7b1fb4cd72d8cbb7": "Y",
      "15:7daafbdfe5e7392d": "Il",
      "15:7f86609ed5f32bdc": "-",
      "15:7fe9864d6e755c6f": "k",
      "15:82879b065c895034": "O",
      "15:843891e4c0d549de": "p",
      "15:87c786c6f7c220c4": "E",
      "15:890ba392cd339770": "s",
      "15:8dba9bd0883f58a6": "w",
      "15:8e7d078cad9bf316": "b",
      "15:8f9eb537a95a65c9": "a",
      "15:901d61b86d8e724e": "W",
      "15:90603e71018f144f": "w",
      "15:92509e3fa97bb83d": "s",
      "15:95ed99055df9872b": "i",
      "15:96a677eed0a628a4": "4",
      "15:97259b4642bbe3e4": "c",
      "15:9c329eca5adb5ff8": "O",
      "15:9e4f6d4501a1668f": "J",
      "15:a2676aafce93b3c1": "2",
      "15:a9fa83e0c2d970ae": "z",
      "15:ab1bb836ab1d6e3c": "x",
      "15:ac06721660e210a4": "N",
      "15:ac6929a2d508d710": "X",
      "15:adebc43a75594d08": "_",
      "15:ae9d4ed058a028d2": "Y",
      "15:af468eb54a51b7bf": "K",
      "15:afbebc93bfb9c35d": "M",
      "15:b2b54496edd55288": "e",
      "15:b335e7778338ea31": "0",
      "15:b7453b578136739d": "N",
      "15:bae00903f6e649d5": "o",
      "15:bd9bcc81b261fd33": "C",
      "15:bdf6dbf747b37025": "Z",
      "15:bf7e1f5bac27a979": "f",
      "15:c9bebe9b7192f555": "8",
      "15:ca44913dfd3ec98f": "B",
      "15:caa74e0bd35a3e55": "T",
      "15:cca73bd9f539a383": "t",
      "15:cd6f50ca859b7e58": "G",
      "15:ce368fe3ab46771d": "C",
      "15:d140805222cb2dd8": "e",
      "15:d206baee268d3640": "P",
      "15:d4d377d00233defe": "(",
      "15:d890323d26bd2287": "7",
      "15:db31bdec07e0c26a": "y",
      "15:dc3230bc589e43ea": "h",
      "15:dda795d01ad6b86e": ")",
      "15:de6b56ba543efdd0": "3",
      "15:dec75af5b0047d87": "2",
      "15:e14bddd9c80f4e83": "d",
      "15:e31fcd55f9e7dbb7": "r",
      "15:e4f4d333a64f651d": "R",
      "15:e55ad29cb62e398e": "q",
      "15:e7c94ceba60d47dd": "H",
      "15:eb5b44f91c086067": "k",
      "15:eb7b1fc4e38329e2": "Q",
      "15:edf8ff9f94918a0d": "D",
      "15:ee381c77133d0a11": "m",
      "15:f47beec192dda9bb": "+",
      "15:f57ff9c51bd059ef": "q",
      "15:f646c8f600ae30ac": "d",
      "15:f720b44d7220e9c7": "r",
      "15:f7249f1d03ce1597": "m",
      "15:f9063372f593de30": "M",
      "15:f91263e3b0a3daf5": "L",
      "15:f9c857b3ff6b7acd": "i",
      "15:fcfb4a36654d6884": "u",
      "15:fe134236c57d647c": "B",
      "15:ffa3ac0079ce1c32": "j"
    }
  },
  {
    name: "arch8",
    container: "arch8_config_a arch8_config_c arch8_config_880 arch8_config_885",
    codes: `Hy12:34567890AMPOFaBter lvow!chmingsdb."->USCNETDGWupIzLkRfq\\V?Yxj/',KJ+QXZ`,
    shapes: {
      "11:0e7339ccfe53ff12": "r",
      "11:1aa983b884c7c9be": "T",
      "11:1b7323b1cce7a8ab": "y",
      "11:24cbac16bc091afc": ":",
      "11:28f1399fc0893861": "F",
      "11:314f89cbde267e35": "1",
      "11:3841801d4433a85f": "8",
      "11:3aad68c1f00160bb": "e",
      "11:4792b45391b970e5": "n",
      "11:479a1113374822a5": "5",
      "11:4b2675c65309919c": "M",
      "11:4d46202c912ea8ba": "W",
      "11:4fff71e668679bbc": "i",
      "11:5197d601a4e356b3": "o",
      "11:6948232d7ab3015f": "7",
      "11:759a4b9d2ca71cc7": "u",
      "11:8ec354c439cb6e0a": "H",
      "11:9037a4d758ad5c21": "2",
      "11:9fa9aad7af560e59": "A",
      "11:a74b92149877987a": "P",
      "11:b27277c068ceb456": "S",
      "11:bb781cefac3864e9": "t",
      "11:bce84ce146c012db": "h",
      "11:d57434b9ead8d283": "3",
      "11:e6d93983c7e49ca5": "a",
      "11:e7064c073a232e81": "0",
      "11:f007ef7be7107395": "9",
      "11:f4098598a3fa38c6": "4",
      "11:f4a33bebf6e33085": "6",
      "11:f73d72b773d0fc99": "d",
      "13:0692078ec0e0febc": "x",
      "13:09247f50c7d20066": "u",
      "13:0fa86240a4327566": "/",
      "13:101f0e5268a8c018": "t",
      "13:145026b42b2608e2": "H",
      "13:1cc7a58d519ba59f": "2",
      "13:1d9b2c9debef278f": "w",
      "13:283daeba64272958": "C",
      "13:2e462d70de6e2aae": "'",
      "13:335260e08012dc46": "q",
      "13:33c9b815fcebc357": "E",
      "13:370710eb574d8935": "g",
      "13:3aca66136ec2de9d": "B",
      "13:3c6da786b5efe214": ":",
      "13:3d7b8f413d7dbab3": "6",
      "13:4343b13017009ab6": "3",
      "13:4a74bab4e62e4922": "<",
      "13:4b528c438cb4e65d": "s",
      "13:4be548beabca0334": "L",
      "13:4d24a8ae2d9a28ac": "v",
      "13:4f6464217be0beab": "h",
      "13:4fe25c27b0431319": "D",
      "13:50b5b1a7df32dc09": "d",
      "13:5290580f3eeaf9a1": "m",
      "13:569df51181ff1be3": "N",
      "13:575af9327c460060": "n",
      "13:580e3b44903d497a": "P",
      "13:619cd74dfdacc6d7": "j",
      "13:61f5beb388aaa205": "e",
      "13:651ccad93e26fd5b": "M",
      "13:6c18ee3e182c3d64": "5",
      "13:70e010ab7fc79505": "Q",
      "13:76f6b4f904278f3b": "K",
      "13:828d099a241b2440": "A",
      "13:84be6a6c4e60ea8a": "k",
      "13:87926a7180a66263": "9",
      "13:8f139ceaf32f92f0": "1",
      "13:9a7c725f544d06b9": "Y",
      "13:9c0349d677fa02bc": "G",
      "13:9db609229a376fc8": "+",
      "13:9e301c242b83cdaa": "c",
      "13:9e8c614c2554d6c2": "f",
      "13:a19f36a248632658": "Z",
      "13:a59f99256ea0cbbf": "4",
      "13:a6ffe34556354447": "i",
      "13:a81bb4e2841af590": "-",
      "13:a8b77a0fd7e92391": "p",
      "13:abf084e930e45e03": "(",
      "13:ac680e53cedc356d": "S",
      "13:b618c44466ff5bfa": "W",
      "13:b8be568f52436691": "R",
      "13:bdd1df35bda26e2f": "J",
      "13:c02959a8fea959d6": "8",
      "13:c3e1333f3e53bd61": "Il",
      "13:c4c3167e8b8b3f54": "o",
      "13:c748c1be46515694": "U",
      "13:d17706afae219311": "y",
      "13:d5bb65971752fcb9": "F",
      "13:d6d01f3edac593ec": "T",
      "13:d896b5952de7958f": "r",
      "13:d9c55e56c3e4d804": "X",
      "13:e601111f6557fca1": "0",
      "13:e61df6b3d514305d": "O",
      "13:e66b6667596dc441": ".",
      "13:ef350d909ce3ba06": "7",
      "13:f14afdba7bb93cf0": "a",
      "13:fbdde2a25505ff28": "b",
      "13:fd56ec0ab30c9470": "V",
      "14:02923490778921ce": "n",
      "14:030d0ecc1d90ecea": "g",
      "14:04c28a8e663d7dec": "s",
      "14:07632caa709eeb78": "Y",
      "14:07be4cb0d89fecc6": "G",
      "14:0aec3fecbc8314a2": "W",
      "14:0b9b4e94bab12dfa": "L",
      "14:0be280f069a0ce0e": "q",
      "14:0e1762e04749212e": "i",
      "14:0e8163aadbeac310": "k",
      "14:0eef32a9eaf7aa4b": "s",
      "14:13fe113d086b1417": "y",
      "14:16d869dd48453ab7": "f",
      "14:16d884e50c06f46f": "d",
      "14:17cf86ca1258de28": "p",
      "14:18d276be8084f544": "C",
      "14:1ba450cb2b881bed": "\\",
      "14:21ef8def47b71c29": "z",
      "14:26344cca037c87c0": "n",
      "14:28682d6203050d88": "Y",
      "14:2c4d264d4205e627": "e",
      "14:2f0a7f24bffc0c52": "a",
      "14:316b21d410f49262": "v",
      "14:3252697e3a421d0c": "H",
      "14:34602e54e8e113c2": "v",
      "14:348e06d49460f2e2": "i",
      "14:3683d228c1c9c836": "D",
      "14:381c1ed4218d32ba": "f",
      "14:3a1798bfb419d0d9": "Il",
      "14:3ace53a8b6b39d46": "p",
      "14:3c520d80922dfb1e": "h",
      "14:3fa0c7d83a82003e": "r",
      "14:43209ecfb8c57a59": "R",
      "14:4445981c859e7122": "O",
      "14:45b6618b1cb456f5": "d",
      "14:4cd7f1ca22073600": "M",
      "14:4fee228c787d24f2": "o",
      "14:518f987f1d3e51c9": "t",
      "14:554e431f4ad5cc99": "a",
      "14:559c1fce6271e8dc": "O",
      "14:55b13b1c83c092f2": "O",
      "14:57c47328f99f94e6": '"',
      "14:58113213a5674c25": ">",
      "14:586e19bf33d84a81": "D",
      "14:599d04599e5bde8b": "R",
      "14:5b44fc22ad0041a0": "u",
      "14:5b844914f24e0e02": "i",
      "14:5bd53e011e7b58b3": "u",
      "14:5d2e22dac5381968": "S",
      "14:5e260314881c33ca": ",",
      "14:5e31aa2c492a337a": "e",
      "14:5eb3137c9b9d8f92": "V",
      "14:608fce86f700ec14": "t",
      "14:61203bf8309ca6a6": "d",
      "14:626476e6fbfeb1fc": "v",
      "14:63554f838426f215": "U",
      "14:6429e0ae1b8dfadc": "E",
      "14:66d817635e75509d": "T",
      "14:6a39ef9adbe42618": "v",
      "14:6b6ed461d12dcfdb": "c",
      "14:6bcacff1a900b57b": "k",
      "14:6e4d038696d6dfe4": "m",
      "14:6fbcf9086f967dd6": "o",
      "14:70ef0a319124a6ab": "R",
      "14:73751fbfa62e82a1": "t",
      "14:7484bb19c6131b43": "N",
      "14:7854a1a1f787f6d3": "w",
      "14:79efa167dabc1179": "f",
      "14:7b1cc32b2bf09f15": "H",
      "14:7bdcd9776f302871": ".",
      "14:7c2f49633fd9eef5": "W",
      "14:7dcc383b0101ff75": "a",
      "14:7de70c339db0123d": "w",
      "14:7f7eccb21ed07218": "w",
      "14:802378ce94f5526c": "T",
      "14:8172bdedf5b3dabf": ">",
      "14:8191bbbc5c5c7af2": "Y",
      "14:83e4bec43c125522": "d",
      "14:84117365653a0b67": ".",
      "14:861289472b44eb79": "g",
      "14:8819e7171b08d151": "m",
      "14:88617cd06eccd456": "o",
      "14:8c1d58b2baef1918": "b",
      "14:8c38d5c551e63b27": "-",
      "14:8c9813d6070c9004": ")",
      "14:8d539edea0317464": "E",
      "14:8d9a5b5445b0b052": "c",
      "14:8dde96e1bdb1a35b": "h",
      "14:8f679c8683ba82f4": "(",
      "14:8fea15dc24ec3212": "o",
      "14:91c58ef133798d5b": "D",
      "14:969266d292ff7e68": "a",
      "14:975da92a2492a988": "l",
      "14:97eb9a8af9e063e8": "s",
      "14:981cbf3405baeee2": "r",
      "14:98c768fed9497ed4": "y",
      "14:993cd5d12faef743": "A",
      "14:9f8f16b6809a5b04": "H",
      "14:9fafcd0fb125fc29": "T",
      "14:a1d70d40d69691a6": "i",
      "14:a49110a4e096f452": ":",
      "14:a9a4142283852e58": "m",
      "14:abef56a4d27c756a": "s",
      "14:ad585b2fc6ab1021": "p",
      "14:adf03a9b88cbc4cd": "W",
      "14:afdfccf4e4b90af2": "y",
      "14:b00f57e07544ddee": "r",
      "14:b0c3dbb41f0a7aaa": "h",
      "14:b0cd56b1f9531a4b": "B",
      "14:b5bdaa4ebaa4711c": "c",
      "14:b998166868521546": "u",
      "14:bc122a4b39a9854d": "H",
      "14:bcfda8c05f07d49e": "y",
      "14:bed04ac86a5a6456": "M",
      "14:beea968aa24b2f88": "u",
      "14:beecd42bc542863d": "A",
      "14:bf3707bb7b4d0ab5": "N",
      "14:c30555c55a793687": "C",
      "14:c368fb8e845dcdec": "S",
      "14:c37c3e514415bdbb": "?",
      "14:c4fc926a8a6daf60": "A",
      "14:cbf7b1b40ec50f82": "Il",
      "14:cc77dc6ee7ddd504": "A",
      "14:cd2b343a606cbf28": "a",
      "14:cd641e09596b159b": "e",
      "14:ce548dd232770d10": "P",
      "14:ce6ce97d056c2fef": "p",
      "14:d0fe03b686662e24": "n",
      "14:d2f437b8c7542756": "w",
      "14:d46a6bb9e50a38db": "n",
      "14:d586beee486e7d74": "P",
      "14:d5dbed11bb997733": "K",
      "14:d730fca89a996c86": '"',
      "14:d7d63d46a45b924c": "c",
      "14:d7e41818e1e812fe": "e",
      "14:dabc53765064d3bc": "k",
      "14:dc2f59e9cd18cbeb": "T",
      "14:df8d9f14061efb1a": "!",
      "14:e15244b185b847bb": "F",
      "14:e219ed8b748c2fc5": "D",
      "14:e2900ec13763100b": "N",
      "14:e4ef74a85b80c3d6": "f",
      "14:e6fb3b3d44864e07": "H",
      "14:e730a79dc31e2037": "y",
      "14:e73eba5e091ccc6c": "h",
      "14:ec126f83399dc625": "m",
      "14:eed0b41c86dbf62a": "s",
      "14:ef3457b8224fcb1e": ":",
      "14:ef4ae8dc95b39d82": "o",
      "14:f18934bda612c6cf": "e",
      "14:f69ea3f073002ba6": "W",
      "14:f992076afaefb060": "Il",
      "14:fd9e7e8eb83ff214": "t",
      "14:fdd82b8d774523ff": "r",
      "15:0899ca4b5d739b6d": "T",
      "15:0931f212043a4248": "A",
      "15:205d1f924e9d3628": ")",
      "15:22cc9d67efbe4689": "h",
      "15:2387f83fbfd2b969": "C",
      "15:36004b9324ef3e15": "V",
      "15:3a20c1a2f5d6fb08": "p",
      "15:4b9580f3700f1bcd": "D",
      "15:50f46656ff6181dc": "w",
      "15:62290fb27181ce60": "t",
      "15:6b2c239717ba8619": "b",
      "15:7d2df3b3d36dc2bd": "H",
      "15:7edd424ba4fc1735": "i",
      "15:887c3b7ee3ded304": "f",
      "15:96ba1d3a5db730a8": "o",
      "15:9a0c3cee5d387064": "y",
      "15:a0d4dc723a919990": "e",
      "15:a3179383cdb3192d": "u",
      "15:a6c89c338d1d3b45": "Il",
      "15:ad74b8373aeb32e1": "r",
      "15:bbb2fc461c224fd4": "a",
      "15:bcc25f523832d8c8": "(",
      "15:bf4e87fb773cc95d": "M",
      "15:c07b1da78dc4b041": "s",
      "15:c3de8f7fe5b6a2c1": "n",
      "15:cae7c752c32ec9b0": "m",
      "15:d1e0139bafcf49c5": "?",
      "15:d61ebd1755f614b9": "N",
      "15:d963e492d56ad460": "d",
      "15:e5372cdedfdf6ab4": "P",
      "15:ff66467a433d0e88": "x",
      "8:09d0f648997834be": "y",
      "8:0c9f85055f87203f": "2",
      "8:28b8418506880eff": "7",
      "8:304b3a054c68580f": "F",
      "8:31397bfcc52a9b32": "0O",
      "8:74fc4f9be66bd8c5": "3",
      "8:7648f44b4a4dbcc5": "4",
      "8:7704afe5b0ae5bc7": "8",
      "8:a13f45d380269a15": "5",
      "8:b5730125ec5348e7": "H",
      "8:bc471b4b5b79b7ed": "1",
      "8:cd80160331960a3d": "6",
      "8:eb457a43bf1bc4c5": "9"
    }
  },
  {
    name: "h525",
    container: "h525_config h525_config_2",
    codes: "HyOFaTermint EUSBCNDpgducs0:o2flL.wGWbIzkRPhAMq\\vV-X361?Y9x+/4#5Z~",
    shapes: {
      "11:028c634f3bb21ae9": "d",
      "11:05c88fee057c197c": "c",
      "11:112757c2b0a2d048": "h",
      "11:11cc817123e6d49f": "R",
      "11:11d092e76ce3ae19": "p",
      "11:16798488d2f6c6ba": "K",
      "11:1735e47d1a3e181b": "y",
      "11:1b71cf24f1c0250e": "N",
      "11:1e583380d047aaf2": "z",
      "11:211360cae770fd50": "X",
      "11:22d377b0680d845a": ".",
      "11:28d440ad097e9d3b": "4",
      "11:299a7319d1e7c95f": ":",
      "11:2e48f3aafcf9d530": "+",
      "11:2e704c246d3efebe": "B",
      "11:2f797d701ffa012a": "m",
      "11:320e9622ab7d4628": "e",
      "11:33219cb6dfc57c34": "s",
      "11:36285d463f5625ac": "c",
      "11:368837183b96a9aa": "M",
      "11:36c92cb247f29590": "L",
      "11:38134df3eb92a385": "o",
      "11:3a71207e85e95b7c": "G",
      "11:3b11a3492dfe994f": "D",
      "11:40cce7ec2c10aab6": "P",
      "11:442b6ad33935f215": "Y",
      "11:46bf46647583774e": "K",
      "11:4ad7708327176425": "6",
      "11:4e2e1a041145769e": "H",
      "11:4e47e4f4219b858e": "S",
      "11:4f0947951a4b4393": "t",
      "11:536b31248565e69e": "E",
      "11:53da9d934012f0f5": "n",
      "11:55ebc1843885e08e": "Il",
      "11:56333877ec66fbf9": "F",
      "11:5689cf3bf5075ce5": "o",
      "11:56aec4dd8abc5e2b": "f",
      "11:57c292323ae16668": "/",
      "11:59940918f7bd69e2": "J",
      "11:5c1033260b7e67ac": "r",
      "11:6089523b9e93f7ed": "Y",
      "11:63193c688802d142": "W",
      "11:66a0ba13ec15a4ed": "3",
      "11:6818fa035d00200d": "g",
      "11:6afff90e0a4634c4": "x",
      "11:7393fdabfd188bbd": "A",
      "11:806aa521891d9a3f": "s",
      "11:843dac736100f995": "9",
      "11:855a9adfc4973491": "b",
      "11:85caa9ffdc86a571": "j",
      "11:860d172bf5b18d15": "v",
      "11:8693b2b09574940a": "U",
      "11:89391d2fe42a5539": "\xEB",
      "11:8d02f98fd303eac1": "q",
      "11:91487364e2f3145e": "T",
      "11:916bba9c1ad74526": "f",
      "11:937abfcee6d2cbcc": "9",
      "11:94839a795dec962f": "B",
      "11:9502932fa25c4519": "V",
      "11:95f824dc4e9c0f1e": "l",
      "11:966491a3714b4335": "0",
      "11:970ee7c7afa0ca61": "p",
      "11:9dc4c592afdf58e8": "y",
      "11:9e3815f093db0332": "w",
      "11:a03cfa7c2d3202f6": "k",
      "11:a384d32f46472429": "b",
      "11:a3a0a92fe7026839": "h",
      "11:a5c45332fbd2a138": "a",
      "11:a73ef1c92e45623f": "D",
      "11:add3f1de8cfb693c": "n",
      "11:b08e05d735d79411": "e",
      "11:b12030b1864eb22f": "r",
      "11:b68db8e6d3c5a5c4": "V",
      "11:b89e47e963814a47": "m",
      "11:c0615b1ad53eb8e0": "Z",
      "11:c102af24978f130e": "Z",
      "11:c1d230816f92cfbf": "x",
      "11:c97d1237f2111b69": "d",
      "11:cac9a7aff72d4b09": "w",
      "11:cb982992c1f47598": "T",
      "11:cde154f545d0203b": "W",
      "11:d24a984411f8824e": "C",
      "11:d507d82a8b542d58": "?",
      "11:d6d8f3617ad55de7": "i",
      "11:d73301722ffe3e28": "\\",
      "11:d9329c2383ae8cc5": "u",
      "11:dcac66ce64303fcc": "1",
      "11:dde948ea7ec26240": "'",
      "11:e1c400c183546c47": "A",
      "11:e3569b4ae3559d08": "O",
      "11:e3e18ef67fe44fbc": "v",
      "11:e9eac2c140c44347": "i",
      "11:f0a8ec617a3c91ff": "-",
      "11:f19a5c7e897dd23c": "G",
      "11:f208cb8b14d0684d": "2",
      "11:f23a95863c8aa51c": "u",
      "11:f339b75e35d836fc": "6",
      "11:f90fda4195354157": "#",
      "11:fa37a15cc3f5c236": ",",
      "11:fb52318ac4d32368": "a",
      "11:fb84dd4cd39513b6": "j",
      "11:fc85bc93b5dbb59d": "O",
      "11:fcafb29727d7abb9": "t",
      "11:fe3eac37d89af561": "X",
      "11:ff7a2db7580a0aa1": "~",
      "8:04b9b495f49d5a2f": "2",
      "8:21fb29a5fae5d95f": "5",
      "8:24f44a8c5dc4b84a": "0O",
      "8:3ed1fb306906ebfe": "6",
      "8:4077462cdd193192": "1",
      "8:4bd27c5d25359517": "3",
      "8:4ed7027857c81426": "y",
      "8:7e61864cab4a327a": "7",
      "8:968a4c5c6990267a": "F",
      "8:a09a13c50ccb7eaf": "8",
      "8:a25c0b656cb207af": "H",
      "8:f717d859c280c493": "4"
    }
  },
  {
    name: "ascii",
    container: "h525_safemode_ahcm",
    shapes: {
      "11:00511ec3514462ad": "s",
      "11:028c634f3bb21ae9": "d",
      "11:05c88fee057c197c": "c",
      "11:112757c2b0a2d048": "h",
      "11:1199a125bb811ac3": "y",
      "11:11cc817123e6d49f": "R",
      "11:11d092e76ce3ae19": "p",
      "11:1927428c94ffc726": "y",
      "11:1b71cf24f1c0250e": "N",
      "11:1e583380d047aaf2": "z",
      "11:22d377b0680d845a": ".",
      "11:299a7319d1e7c95f": ":",
      "11:2e704c246d3efebe": "B",
      "11:320e9622ab7d4628": "e",
      "11:33219cb6dfc57c34": "s",
      "11:36285d463f5625ac": "c",
      "11:368837183b96a9aa": "M",
      "11:36c92cb247f29590": "L",
      "11:38134df3eb92a385": "o",
      "11:3a71207e85e95b7c": "G",
      "11:3b11a3492dfe994f": "D",
      "11:40cce7ec2c10aab6": "P",
      "11:41cb0c83c6b66f9d": "g",
      "11:46bf46647583774e": "K",
      "11:4e2e1a041145769e": "H",
      "11:4e47e4f4219b858e": "S",
      "11:536b31248565e69e": "E",
      "11:53da9d934012f0f5": "n",
      "11:55ebc1843885e08e": "Il",
      "11:56333877ec66fbf9": "F",
      "11:5689cf3bf5075ce5": "o",
      "11:5d6c432c31cb38ae": "t",
      "11:6818fa035d00200d": "g",
      "11:71437e80205670d2": "W",
      "11:7eb304a2f2d38a00": "k",
      "11:8380a638b225d7ba": "v",
      "11:855a9adfc4973491": "b",
      "11:8693b2b09574940a": "U",
      "11:8d02f98fd303eac1": "q",
      "11:91487364e2f3145e": "T",
      "11:966491a3714b4335": "0",
      "11:98b145b927065c6f": "A",
      "11:a3a0a92fe7026839": "h",
      "11:a5c45332fbd2a138": "a",
      "11:a73ef1c92e45623f": "D",
      "11:a7a0f861873fb9ff": "v",
      "11:add3f1de8cfb693c": "n",
      "11:ae7aed1c2242eece": "f",
      "11:b08e05d735d79411": "e",
      "11:b12030b1864eb22f": "r",
      "11:b2034825d15359c3": "t",
      "11:b89e47e963814a47": "m",
      "11:b8b7ddc0ef52421a": "w",
      "11:bc4159a41ba5b96e": "\\",
      "11:c97d1237f2111b69": "d",
      "11:d24a984411f8824e": "C",
      "11:d6d8f3617ad55de7": "i",
      "11:e3569b4ae3559d08": "O",
      "11:e9eac2c140c44347": "i",
      "11:f23a95863c8aa51c": "u",
      "11:fb52318ac4d32368": "a",
      "11:fc85bc93b5dbb59d": "O"
    }
  },
  {
    name: "one-safemode",
    container: "one_safemode",
    codes: "HyGo tWebsiupdangUSBIlzrLckRTmCEDPhFAMfqw\\vNO.",
    shapes: {
      "14:01c233f9ff742b8b": "e",
      "14:03f4f67df46007ef": "v",
      "14:0a9e2e36b833a41c": "S",
      "14:0eef32a9eaf7aa4b": "s",
      "14:12e99d9a02378308": "T",
      "14:1c794ce40d3d7ff2": "h",
      "14:2887af301f95c9e6": "p",
      "14:3a1798bfb419d0d9": "I",
      "14:465c4213f3c8edb5": "b",
      "14:49c52ffb69365435": "L",
      "14:4c05974b1897712d": "u",
      "14:53b817aa80e784a8": "q",
      "14:559c1fce6271e8dc": "O",
      "14:586e19bf33d84a81": "D",
      "14:5af3f970ccc7af66": "l",
      "14:5b17fd207f477f86": "G",
      "14:5b844914f24e0e02": "i",
      "14:6429e0ae1b8dfadc": "E",
      "14:698225744a7dcec2": "A",
      "14:6f57545af2ea3060": ".",
      "14:71a1a5f97490ff7b": "z",
      "14:7363f928e41c9e7e": "W",
      "14:73f706a15d371ff3": "N",
      "14:7e0496e9f1df8e7b": "d",
      "14:8ae0b76a4eb55488": "r",
      "14:91a633b30a9ffc7d": "k",
      "14:9302765ea97e3cfc": "R",
      "14:95c703950a24beaf": "M",
      "14:a0ccca5e926fb554": "m",
      "14:a512590d287eb917": "\\",
      "14:aaa3d42e5aa81d24": "C",
      "14:ab41e953d17bd3ed": "g",
      "14:afd4af0dff5c066f": "t",
      "14:b0cd56b1f9531a4b": "B",
      "14:b78de86adb56bb58": "F",
      "14:bc122a4b39a9854d": "H",
      "14:c8d92fe1b8dc865b": "a",
      "14:caf74a2d0229760f": "n",
      "14:ce3c2a06169a9cbc": "o",
      "14:ce548dd232770d10": "P",
      "14:cf78f8b52c10b86f": "c",
      "14:dcc6d92eb0e54124": "U",
      "14:e096e33456d2e512": "f",
      "14:e27b6999141893d3": "y",
      "14:f8be254eacdd5294": "w"
    }
  },
  {
    name: "h700-safemode",
    container: "h700_gspm",
    codes: "HyaUpdte Sucsflgrino.LFmwGWbBIzkRTCEDPhAMq\\vNO",
    shapes: {
      "14:064c2270de3000de": "q",
      "14:078237aeff1bc624": "k",
      "14:0bd13e8ea33c117c": "f",
      "14:152d98b028dd357e": "N",
      "14:167ac1ae212e3b3c": "g",
      "14:16df00263b915e94": "y",
      "14:1d65f5cad36442f0": "E",
      "14:1de26e4645e92694": "L",
      "14:22d85be2afc76390": "S",
      "14:277420f0e23e61f6": "G",
      "14:2953de463dfe5284": "m",
      "14:2a6358a8795adcee": "F",
      "14:35eb01347fa5a5aa": "c",
      "14:38291694eafc721a": "M",
      "14:3a73cf7069b94f9e": "d",
      "14:43c5628cf49390ea": "v",
      "14:46c3c1ecf3ec57da": "r",
      "14:4bf5019a99658060": "C",
      "14:534eddae2f215f7c": "B",
      "14:612ae8c600bdec2c": "z",
      "14:61c775fcc066b8fa": "R",
      "14:62de6efe98369b04": ".",
      "14:6d3b41d0c32cdba6": "a",
      "14:6e0b9344524cec2a": "n",
      "14:79e737e2c9508f78": "P",
      "14:8b0fb318ddbf8ac6": "h",
      "14:8bb79f505421f9be": "p",
      "14:908eee12605102c8": "T",
      "14:92bad0f0358103be": "b",
      "14:a197609c06312932": "O",
      "14:a4e32b96ad2d4c3c": "t",
      "14:a586cd1cddf72bba": "U",
      "14:a67570168d087354": "s",
      "14:bac77e3c62970ad2": "D",
      "14:c1d95d3a2a7a60d0": "W",
      "14:c28a2b60ff8681fe": "i",
      "14:c3333418ffb2132e": "o",
      "14:d6e797d6b71f31dc": "w",
      "14:e0a76b146e145e0a": "u",
      "14:e7f42deecf6167f4": "Il",
      "14:e7f7fc88d86e748e": "A",
      "14:e901e2ecfc88d21a": "\\",
      "14:f68ceaf0d8810a2e": "e",
      "14:fcb8ace4e46a6bc2": "H"
    }
  }
];

// packages/codec/src/png.ts
function rgbTo565(red, green, blue) {
  for (const channel of [red, green, blue]) {
    if (!Number.isInteger(channel) || channel < 0 || channel > 255) throw new RangeError(`${channel} is not a colour channel`);
  }
  return Math.round(red * 31 / 255) << 11 | Math.round(green * 63 / 255) << 5 | Math.round(blue * 31 / 255);
}

// packages/codec/src/typeface.ts
var import_opentype = __toESM(require_opentype(), 1);
import { readFileSync } from "node:fs";

// packages/codec/src/raster.ts
var CURVE_SEGMENTS = 16;
function edgesOf(commands2) {
  const edges = [];
  let startX = 0;
  let startY = 0;
  let x = 0;
  let y = 0;
  const line = (toX, toY) => {
    if (toX !== x || toY !== y) edges.push([x, y, toX, toY]);
    x = toX;
    y = toY;
  };
  const close = () => line(startX, startY);
  for (const c2 of commands2) {
    switch (c2.type) {
      case "M":
        close();
        startX = x = c2.x;
        startY = y = c2.y;
        break;
      case "L":
        line(c2.x, c2.y);
        break;
      case "Q": {
        const [x0, y0] = [x, y];
        for (let k2 = 1; k2 <= CURVE_SEGMENTS; k2 += 1) {
          const t = k2 / CURVE_SEGMENTS;
          const u = 1 - t;
          line(u * u * x0 + 2 * u * t * c2.x1 + t * t * c2.x, u * u * y0 + 2 * u * t * c2.y1 + t * t * c2.y);
        }
        break;
      }
      case "C": {
        const [x0, y0] = [x, y];
        for (let k2 = 1; k2 <= CURVE_SEGMENTS; k2 += 1) {
          const t = k2 / CURVE_SEGMENTS;
          const u = 1 - t;
          line(
            u * u * u * x0 + 3 * u * u * t * c2.x1 + 3 * u * t * t * c2.x2 + t * t * t * c2.x,
            u * u * u * y0 + 3 * u * u * t * c2.y1 + 3 * u * t * t * c2.y2 + t * t * t * c2.y
          );
        }
        break;
      }
      case "Z":
        close();
        break;
    }
  }
  close();
  return edges;
}
function coverageOf(edges, width, height) {
  const stride = width + 2;
  const acc = new Float64Array(stride * height);
  for (const edge of edges) {
    let [x0, y0, x1, y1] = edge;
    if (y0 === y1) continue;
    let dir = 1;
    if (y0 > y1) {
      dir = -1;
      [x0, y0, x1, y1] = [x1, y1, x0, y0];
    }
    const dxdy = (x1 - x0) / (y1 - y0);
    let x = x0;
    if (y0 < 0) {
      x -= y0 * dxdy;
      y0 = 0;
    }
    const yEnd = Math.min(height, Math.ceil(y1));
    for (let row2 = Math.max(0, Math.floor(y0)); row2 < yEnd; row2 += 1) {
      const base = row2 * stride;
      const dy = Math.min(row2 + 1, y1) - Math.max(row2, y0);
      const xNext = x + dxdy * dy;
      const d = dy * dir;
      const left = Math.max(0, Math.min(x, xNext));
      const right = Math.max(0, Math.max(x, xNext));
      const leftFloor = Math.floor(left);
      const rightCeil = Math.ceil(right);
      if (rightCeil <= leftFloor + 1) {
        const mid = 0.5 * (x + xNext) - leftFloor;
        acc[base + leftFloor] = acc[base + leftFloor] + d - d * mid;
        acc[base + leftFloor + 1] = acc[base + leftFloor + 1] + d * mid;
      } else {
        const s = 1 / (right - left);
        const leftFrac = left - leftFloor;
        const a0 = 0.5 * s * (1 - leftFrac) * (1 - leftFrac);
        const rightFrac = right - rightCeil + 1;
        const am = 0.5 * s * rightFrac * rightFrac;
        acc[base + leftFloor] = acc[base + leftFloor] + d * a0;
        if (rightCeil === leftFloor + 2) {
          acc[base + leftFloor + 1] = acc[base + leftFloor + 1] + d * (1 - a0 - am);
        } else {
          const a1 = s * (1.5 - leftFrac);
          acc[base + leftFloor + 1] = acc[base + leftFloor + 1] + d * (a1 - a0);
          for (let cell = leftFloor + 2; cell < rightCeil - 1; cell += 1) acc[base + cell] = acc[base + cell] + d * s;
          const a2 = a1 + (rightCeil - leftFloor - 3) * s;
          acc[base + rightCeil - 1] = acc[base + rightCeil - 1] + d * (1 - a2 - am);
        }
        acc[base + rightCeil] = acc[base + rightCeil] + d * am;
      }
      x = xNext;
    }
  }
  const coverage2 = new Float64Array(width * height);
  for (let row2 = 0; row2 < height; row2 += 1) {
    let sum = 0;
    for (let col = 0; col < width; col += 1) {
      sum += acc[row2 * stride + col];
      coverage2[row2 * width + col] = Math.min(1, Math.abs(sum));
    }
  }
  return coverage2;
}
function spans(edges, at2, across) {
  const crossings = [];
  for (const edge of edges) {
    const [a0, b0, a1, b1] = across === "row" ? edge : [edge[1], edge[0], edge[3], edge[2]];
    if (b0 <= at2 && b1 > at2 || b1 <= at2 && b0 > at2) {
      crossings.push([a0 + (at2 - b0) * (a1 - a0) / (b1 - b0), b1 > b0 ? 1 : -1]);
    }
  }
  crossings.sort((p, q) => p[0] - q[0]);
  const out2 = [];
  let winding = 0;
  let from = 0;
  for (const [where, turn] of crossings) {
    const was = winding;
    winding += turn;
    if (was === 0 && winding !== 0) from = where;
    else if (was !== 0 && winding === 0) out2.push([from, where]);
  }
  return out2;
}
function inkOf(edges, width, height) {
  const ink = new Uint8Array(width * height);
  const set = (col, row2) => {
    if (col >= 0 && col < width && row2 >= 0 && row2 < height) ink[row2 * width + col] = 1;
  };
  for (let row2 = 0; row2 < height; row2 += 1) {
    for (const [from, to2] of spans(edges, row2 + 0.5, "row")) {
      const first = Math.ceil(from - 0.5);
      const last = Math.ceil(to2 - 0.5) - 1;
      if (last < first) set(Math.floor((from + to2) / 2), row2);
      for (let col = first; col <= last; col += 1) set(col, row2);
    }
  }
  for (let col = 0; col < width; col += 1) {
    for (const [from, to2] of spans(edges, col + 0.5, "column")) {
      if (Math.ceil(to2 - 0.5) - 1 < Math.ceil(from - 0.5)) set(col, Math.floor((from + to2) / 2));
    }
  }
  return ink;
}
function rasterise(commands2, width, height) {
  const edges = edgesOf(commands2);
  return { width, height, coverage: coverageOf(edges, width, height), ink: inkOf(edges, width, height) };
}

// packages/codec/src/typeface.ts
var GREY_LEVELS = 15;
var WINDOW_SLIDES = [0, 1, 2];
var CANVAS = 64;
var ORIGIN_X = 16;
var BASELINE_Y = 40;
var fonts = /* @__PURE__ */ new Map();
function oxanium(weight) {
  let font4 = fonts.get(weight);
  if (font4 === void 0) {
    const bytes = readFileSync(new URL(`../fonts/Oxanium/static/Oxanium-${weight}.ttf`, import.meta.url));
    font4 = import_opentype.default.parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
    fonts.set(weight, font4);
  }
  return font4;
}
function draw(font4, spec, character) {
  const path = font4.charToGlyph(character).getPath(ORIGIN_X, BASELINE_Y, spec.px);
  const raster = rasterise(spec.rows === void 0 ? path.commands : fitted(font4, spec, path.commands), CANVAS, CANVAS);
  let x0 = Infinity;
  let x1 = -Infinity;
  for (let k2 = 0; k2 < raster.ink.length; k2 += 1) {
    if (raster.ink[k2] === 0) continue;
    x0 = Math.min(x0, k2 % CANVAS);
    x1 = Math.max(x1, k2 % CANVAS);
  }
  if (x0 === Infinity) throw new Error(`${spec.weight} ${spec.px}: '${character}' draws nothing`);
  return { raster, x0, x1, top: BASELINE_Y - 1 - spec.baseline };
}
function extent(font4, character, bottom = false) {
  const box = font4.charToGlyph(character).getBoundingBox();
  return bottom ? box.y1 : box.y2;
}
function fitted(font4, spec, commands2) {
  const rows = spec.rows;
  const scale = spec.px / font4.unitsPerEm;
  const keys = [
    [extent(font4, "p", true), -rows.descender],
    [0, 0],
    [extent(font4, "x"), rows.x],
    [extent(font4, "H"), rows.cap],
    [extent(font4, "d"), rows.ascender]
  ];
  const fit = (units) => {
    let k2 = 1;
    while (k2 < keys.length - 1 && units > keys[k2][0]) k2 += 1;
    const [u0, p0] = keys[k2 - 1];
    const [u1, p1] = keys[k2];
    return p0 + (units - u0) * (p1 - p0) / (u1 - u0);
  };
  const y = (pixels) => BASELINE_Y - fit((BASELINE_Y - pixels) / scale);
  return commands2.map((c2) => {
    switch (c2.type) {
      case "M":
      case "L":
        return { ...c2, y: y(c2.y) };
      case "Q":
        return { ...c2, y1: y(c2.y1), y: y(c2.y) };
      case "C":
        return { ...c2, y1: y(c2.y1), y2: y(c2.y2), y: y(c2.y) };
      case "Z":
        return c2;
    }
  });
}
function renderLetter(font4, spec, character) {
  if (character === " ") {
    const blank2 = Array(spec.cell).fill(".".repeat(spec.space));
    return { glyph: blank2, greys: blank2 };
  }
  const { raster, x0, x1, top } = draw(font4, spec, character);
  const width = spec.lead + (x1 - x0 + 1) + 1;
  const inked = (x, y) => x >= 0 && x < CANVAS && y >= 0 && y < CANVAS && raster.ink[y * CANVAS + x] === 1;
  const level = (x, y) => x >= 0 && x < CANVAS && y >= 0 && y < CANVAS ? Math.round(raster.coverage[y * CANVAS + x] * GREY_LEVELS) : 0;
  const glyph = [];
  for (let row2 = 0; row2 < spec.cell; row2 += 1) {
    let line = "";
    for (let k2 = 0; k2 < width; k2 += 1) line += inked(x0 - spec.lead + k2, top + row2) ? "#" : ".";
    glyph.push(line);
  }
  const score = (slide) => {
    let held = 0;
    let onInk = 0;
    for (let row2 = 0; row2 < spec.cell; row2 += 1) {
      for (let k2 = 0; k2 < width; k2 += 1) {
        const x = x0 - spec.lead + k2;
        const v = level(x + slide, top + row2);
        held += v;
        if (inked(x, top + row2)) onInk += v;
      }
    }
    return [held, onInk];
  };
  let best = WINDOW_SLIDES[0];
  let bestScore = score(best);
  for (const slide of WINDOW_SLIDES.slice(1)) {
    const one = score(slide);
    if (one[0] > bestScore[0] || one[0] === bestScore[0] && one[1] > bestScore[1]) {
      best = slide;
      bestScore = one;
    }
  }
  const greys = [];
  for (let row2 = 0; row2 < spec.cell; row2 += 1) {
    let line = "";
    for (let k2 = 0; k2 < width; k2 += 1) {
      const v = level(x0 - spec.lead + best + k2, top + row2);
      line += v === 0 ? "." : v.toString(16);
    }
    greys.push(line);
  }
  return { glyph, greys };
}
function renderFace(spec, characters, font4 = oxanium(spec.weight)) {
  const glyphs2 = {};
  const greys = {};
  for (const ch of characters) {
    const one = renderLetter(font4, spec, ch);
    glyphs2[ch] = one.glyph;
    greys[ch] = one.greys;
  }
  return { glyphs: glyphs2, greys };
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
var OXANIUM_WEIGHTS = ["ExtraLight", "Light", "Regular", "Medium", "SemiBold", "Bold", "ExtraBold"];
function defaultWeight(name) {
  return OXANIUM_FACE_SPECS[name].weight;
}
var faces = /* @__PURE__ */ new Map();
function oxaniumFace(name, weight = defaultWeight(name)) {
  const key = `${name}/${weight}`;
  let face = faces.get(key);
  if (face === void 0) {
    const spec = { ...OXANIUM_FACE_SPECS[name], weight };
    const letters = renderFace(spec, LETTERING_CHARACTERS);
    face = { ...spec, glyphs: letters.glyphs, greys: letters.greys };
    faces.set(key, face);
  }
  return face;
}
function faceOf(face) {
  return typeof face === "string" ? oxaniumFace(face) : oxaniumFace(face.name, face.weight);
}
function nameOf(face) {
  return typeof face === "string" ? face : `${face.name} ${face.weight}`;
}
var LETTERING_GREY_LEVELS = 15;
function letterCoverage(face, character) {
  const greys = faceOf(face).greys[character];
  if (greys === void 0) throw new RangeError(`face ${nameOf(face)} has no letter '${character}'`);
  return greys.map((line) => [...line].map((cell) => cell === "." ? 0 : parseInt(cell, 16) / LETTERING_GREY_LEVELS));
}
function letterMask(face, character) {
  const mask = faceOf(face).glyphs[character];
  if (mask === void 0) throw new RangeError(`face ${nameOf(face)} has no letter '${character}'`);
  return mask;
}
function letterForm(rows) {
  const colours = /* @__PURE__ */ new Set();
  for (const row2 of rows) for (const p of row2) if (p !== void 0) colours.add(p);
  const maskOf = (ink2) => rows.map((row2) => row2.map((p) => p === ink2 ? "#" : ".").join("")).join("/");
  if (colours.size === 1) {
    const [ink2] = colours;
    return { form: `${rows.length}:P:${maskOf(ink2)}`, lettering: "plain", ink: ink2 };
  }
  if (colours.size !== 2) return void 0;
  const [a, b] = [...colours];
  const shadows = (ink2, shadow2) => rows.every((row2, y) => row2.every((p, x) => {
    if (p === ink2) return true;
    const under = y > 0 && x > 0 && rows[y - 1][x - 1] === ink2;
    return p === shadow2 === under;
  }));
  const readings = [[a, b], [b, a]].filter(([ink2, shadow2]) => shadows(ink2, shadow2));
  if (readings.length !== 1) return void 0;
  const [ink, shadow] = readings[0];
  return { form: `${rows.length}:S:${maskOf(ink)}`, lettering: "shadowed", ink, shadow };
}
function maskForm(face, character, lettering) {
  const mask = letterMask(face, character);
  const body2 = mask.map((line) => [...line].map((cell) => cell === "#" ? "#" : ".").join("")).join("/");
  return `${mask.length}:${lettering === "shadowed" ? "S" : "P"}:${body2}`;
}
function coverageStructure(face, character, lettering) {
  const v = letterCoverage(face, character);
  const full = lettering === "shadowed" ? "W" : "D";
  return v.map((row2, y) => row2.map((cover, x) => {
    const under = lettering === "shadowed" && y > 0 && x > 0 ? v[y - 1][x - 1] : 0;
    if (cover === 0 && under === 0) return "_";
    return cover === 1 ? full : "+";
  }).join("")).join("/");
}
function letterStructure(rows, inks) {
  const symbol = (p) => p === void 0 ? "_" : p === inks.shadowed ? "W" : p === inks.plain ? "D" : "+";
  return rows.map((row2) => row2.map(symbol).join("")).join("/");
}

// packages/codec/src/text.ts
var ASCII_FIRST_CODE = 32;
function fnv1a(text2, seed) {
  let hash = seed;
  for (let i = 0; i < text2.length; i += 1) {
    hash ^= text2.charCodeAt(i);
    hash = Math.imul(hash, 16777619) >>> 0;
  }
  return hash >>> 0;
}
function shapeKey(height, glyph) {
  const legacy = (p) => glyph.packed ? p : (p & 255) << 8 | p >> 8;
  const body2 = glyph.rows.map((row2) => row2.map((p) => p === void 0 ? "_" : legacy(p).toString(36)).join(",")).join(";");
  const low = fnv1a(body2, 2166136261).toString(16).padStart(8, "0");
  const high = fnv1a(body2, 16777619).toString(16).padStart(8, "0");
  return `${height}:${low}${high}`;
}
function isBlank(glyph) {
  const first = glyph.rows[0]?.[0];
  return glyph.rows.every((row2) => row2.every((p) => p === first));
}
function referencedStringAddress(instruction) {
  if (instruction.opcode !== SCREEN_TEXT_AT) return void 0;
  const o = instruction.operands;
  if (o.length < 5) return void 0;
  return o[2] + (o[3] << 8) + (o[4] << 16);
}
function glyphRunAt(c2, address) {
  const start = c2.blobOffsetOf(address);
  if (start === void 0 || start >= c2.blob.length) return void 0;
  let end = start;
  while (end < c2.blob.length && c2.blob[end] !== 0) end += c2.blob[end] & 128 ? 2 : 1;
  if (end >= c2.blob.length) return void 0;
  return c2.blob.subarray(start, end);
}
function drawnCodes(c2) {
  const out2 = /* @__PURE__ */ new Set();
  for (const [, program] of reachablePrograms(c2)) {
    for (const instruction of program) {
      const glyphs2 = instruction.opcode === SCREEN_TEXT_INLINE ? instruction.glyphs : glyphsReferencedBy(c2, instruction);
      if (glyphs2 === void 0) continue;
      for (const code of glyphs2) out2.add(code);
    }
  }
  return out2;
}
function glyphsReferencedBy(c2, instruction) {
  const address = referencedStringAddress(instruction);
  return address === void 0 ? void 0 : glyphRunAt(c2, address);
}
function resolveWith(alphabet, context) {
  const candidates = /* @__PURE__ */ new Map();
  const blankOnly = /* @__PURE__ */ new Map();
  const inks = alphabet.forms === void 0 ? void 0 : lettersInks(alphabet.forms, context);
  for (const shape of context.shapes) {
    const { code, blank: blank2, key } = shape;
    if (blank2) {
      if (!blankOnly.has(code)) blankOnly.set(code, true);
      continue;
    }
    blankOnly.set(code, false);
    const character = alphabet.shapes[key] ?? (alphabet.forms === void 0 ? void 0 : alphabet.forms[formOf(shape)?.form ?? ""]) ?? (alphabet.structures === void 0 || inks === void 0 ? void 0 : alphabet.structures[structureOf(shape, inks)]);
    if (character === void 0) continue;
    const had = candidates.get(code);
    candidates.set(
      code,
      had === void 0 ? new Set(character) : new Set([...had].filter((one) => character.includes(one)))
    );
  }
  for (let progress = true; progress; ) {
    progress = false;
    const settled = /* @__PURE__ */ new Set();
    for (const found of candidates.values()) if (found.size === 1) settled.add([...found][0]);
    for (const [code, found] of candidates) {
      if (found.size < 2) continue;
      const left = new Set([...found].filter((one) => !settled.has(one)));
      if (left.size === 0 || left.size === found.size) continue;
      candidates.set(code, left);
      progress = true;
    }
  }
  const codes2 = /* @__PURE__ */ new Map();
  const ambiguous = /* @__PURE__ */ new Map();
  for (const [code, found] of candidates) {
    if (found.size === 1) {
      codes2.set(code, [...found][0]);
      continue;
    }
    if (found.size === 0) continue;
    ambiguous.set(code, [...found]);
    const ascii2 = String.fromCharCode(code);
    if (context.ascii && found.has(ascii2)) {
      codes2.set(code, ascii2);
      continue;
    }
    const seeded = alphabet.codes?.[code - 1];
    if (seeded !== void 0 && found.has(seeded)) codes2.set(code, seeded);
  }
  for (const [code, blank2] of blankOnly) if (blank2 && !codes2.has(code)) codes2.set(code, " ");
  const drawn = context.drawn;
  let resolved = 0;
  for (const code of drawn) if (codes2.has(code)) resolved += 1;
  return { alphabet: alphabet.name, codes: codes2, ambiguous, drawn: { resolved, total: drawn.size } };
}
function resolveContext(c2) {
  const shapes = [];
  for (const set of fontSets(c2) ?? []) {
    for (const { index, glyph } of decodedSet(c2, set)) {
      if (glyph === void 0) continue;
      const blank2 = isBlank(glyph);
      shapes.push({ code: set.first + index, blank: blank2, key: blank2 ? "" : shapeKey(set.height, glyph), height: set.height, glyph });
    }
  }
  return { shapes, ascii: usesAscii(c2), drawn: drawnCodes(c2) };
}
function usesAscii(c2) {
  const sets2 = fontSets(c2) ?? [];
  return sets2.length > 0 && sets2.every((set) => set.first >= ASCII_FIRST_CODE);
}
function characterMap(c2) {
  return memoOverBytes(CHARACTER_MAPS, c2, readCharacterMap);
}
var CHARACTER_MAPS = /* @__PURE__ */ new WeakMap();
function readCharacterMap(c2) {
  let best;
  const context = resolveContext(c2);
  for (const alphabet of [...ALPHABETS, oxaniumAlphabet()]) {
    const found = resolveWith(alphabet, context);
    if (found.drawn.resolved === 0) continue;
    if (best === void 0 || found.drawn.resolved > best.drawn.resolved) best = found;
  }
  const extra = globalThis.__HARMONY_EXTRA_CODES;
  if (best !== void 0 && extra !== void 0) {
    const codes2 = new Map(best.codes);
    for (const [code, ch] of extra) if (!codes2.has(code) || /[֐-׿]/.test(ch)) codes2.set(code, ch);
    best = { ...best, codes: codes2 };
  }
  return best;
}
function formOf(shape) {
  if (shape.form === void 0) shape.form = letterForm(shape.glyph.rows) ?? null;
  return shape.form ?? void 0;
}
function structureOf(shape, inks) {
  shape.structure ??= `${shape.height}:${letterStructure(shape.glyph.rows, inks)}`;
  return shape.structure;
}
function lettersInks(forms, context) {
  const counts = { shadowed: /* @__PURE__ */ new Map(), plain: /* @__PURE__ */ new Map() };
  for (const shape of context.shapes) {
    if (shape.blank) continue;
    const form = formOf(shape);
    if (form === void 0 || forms[form.form] === void 0) continue;
    counts[form.lettering].set(form.ink, (counts[form.lettering].get(form.ink) ?? 0) + 1);
  }
  const most = (m) => [...m].sort((a, b) => b[1] - a[1])[0]?.[0];
  const shadowed = most(counts.shadowed);
  const plain = most(counts.plain);
  if (shadowed === void 0 && plain === void 0) return void 0;
  return { shadowed: shadowed ?? -1, plain: plain ?? -1 };
}
var oxanium2;
function oxaniumAlphabet() {
  if (oxanium2 !== void 0) return oxanium2;
  const shapes = {};
  const structures = {};
  const add = (table, key, ch) => {
    const had = table[key] ?? "";
    if (!had.includes(ch)) table[key] = had + ch;
  };
  const forms = {};
  const drawnIn = {};
  for (const name of LETTERING_FACES) {
    for (const weight of OXANIUM_WEIGHTS) {
      const face = { name, weight };
      for (const lettering of ["shadowed", "plain"]) {
        for (const ch of LETTERING_CHARACTERS) {
          const form = maskForm(face, ch, lettering);
          if (!form.includes("#")) continue;
          add(forms, form, ch);
          const where = drawnIn[form] ??= [];
          if (!where.includes(`${name}/${weight}`)) where.push(`${name}/${weight}`);
          const structure = coverageStructure(face, ch, lettering);
          add(structures, `${structure.split("/").length}:${structure}`, ch);
        }
      }
    }
  }
  oxanium2 = { name: "oxanium", container: "packages/codec/src/typeface.ts", shapes, forms, structures, drawnIn };
  return oxanium2;
}
function decode(glyphs2, map, replacement = "\xBF") {
  let out2 = "";
  for (const code of glyphs2) out2 += map.codes.get(code) ?? replacement;
  return hebrewToLogical(out2);
}
function hebrewToLogical(s) {
  return s.replace(/[א-ת]+(?: +[א-ת]+)*/g, (run2) => [...run2].reverse().join(""));
}
function screenStrings(c2, map = characterMap(c2)) {
  if (map === void 0) return [];
  const out2 = [];
  for (const [program, instructions] of reachablePrograms(c2)) {
    let font4 = -1;
    for (const instruction of instructions) {
      if (instruction.opcode === SCREEN_SELECT_FONT) font4 = instruction.operands[0] ?? -1;
      const referencedFrom = referencedStringAddress(instruction);
      const glyphs2 = instruction.opcode === SCREEN_TEXT_INLINE ? instruction.glyphs : glyphsReferencedBy(c2, instruction);
      if (glyphs2 === void 0) continue;
      let unread = 0;
      for (const code of glyphs2) if (!map.codes.has(code)) unread += 1;
      out2.push({
        program,
        at: instruction.start,
        ...referencedFrom === void 0 ? {} : { referencedFrom },
        font: font4,
        x: instruction.operands[0] ?? 0,
        y: instruction.operands[1] ?? 0,
        text: decode(glyphs2, map),
        unread
      });
    }
  }
  return out2.sort((a, b) => a.at - b.at);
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
var PANEL_TOP = 4356;
var LIST_ROW_PITCH = 872;
var SCREEN_ROW_PITCH = 54;
var PANEL_LEFT = 1257;
var PANEL_RIGHT = 3556;
function panelPoint(x, y) {
  return {
    x: PANEL_LEFT + (PANEL_RIGHT - PANEL_LEFT) / SCREEN_WIDTH * x,
    y: PANEL_TOP - LIST_ROW_PITCH / SCREEN_ROW_PITCH * y
  };
}
function touchOwner(areas, x, y, ignoreX = false) {
  const p = panelPoint(x, y);
  return areas.find(
    (a) => (ignoreX || p.x >= a.x && p.x < a.x + a.width) && p.y >= a.y && p.y < a.y + a.height
  );
}
function touchPageOf(c2, page) {
  if (page.lead === void 0) return void 0;
  const pages = touchPages(c2)?.records;
  if (pages === void 0 || page.lead >= pages.length) return void 0;
  return pages[page.lead];
}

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
function cornerLayoutOf(architecture) {
  return architecture === void 0 ? void 0 : CORNER_LAYOUTS[architecture];
}
function cornerCellAt(of, x, y) {
  const row2 = of.rowBands.findIndex((top, k2) => k2 < 2 && y >= top && y < of.rowBands[k2 + 1]);
  if (row2 < 0) return void 0;
  const column = x < of.columnSplit ? 0 : 1;
  return of.items.findIndex((one) => one.row === row2 && one.column === column);
}

// packages/codec/src/inventory.ts
var STATE_NAME_LEVEL = 1;
var ACTIVITY_STATE_NAME = "CurrentActivityState";
var DEVICE_ID = /^\d{6,}$/;
var TRAILING_COUNT = /_(\d+)$/;
function stateVariables(c2) {
  const records2 = stateRecords(c2) ?? [];
  const out2 = [];
  for (const node of nameNodes(c2) ?? []) {
    if (node.level !== STATE_NAME_LEVEL) continue;
    const tail = TRAILING_COUNT.exec(node.name);
    const parts = node.name.split("_");
    const id = parts.slice(0, -1).find((part) => DEVICE_ID.test(part));
    out2.push({
      index: node.index,
      name: node.name,
      label: tail === null ? node.name : node.name.slice(0, node.name.length - tail[0].length),
      ...tail === null ? {} : { stated: Number(tail[1]) },
      ...id === void 0 ? {} : { deviceId: Number(id) },
      ...records2[node.index] === void 0 ? {} : { record: records2[node.index] }
    });
  }
  return out2;
}
function activityVariable(c2) {
  return stateVariables(c2).find((v) => v.name.split("_")[0] === ACTIVITY_STATE_NAME);
}
var SELECT_BINDING_SET = 31;
var SELECT_BINDING_SET_MASK = 65280;
var SCAN_CODE_MASK = 63;
var KEY_EVENT_SHIFT = 6;
var KEY_EVENT_PRESS = 2;
function activityBindings(c2) {
  const variable = activityVariable(c2);
  const lists = c2.actionLists();
  const sets2 = handlerSets(c2);
  if (variable === void 0 || lists === void 0 || sets2 === void 0) return [];
  const writeOpcode = STATE_WRITE_BASE + variable.index;
  const writes = /* @__PURE__ */ new Map();
  lists.forEach((list, index) => {
    const found = list.find((i) => i.opcode === writeOpcode);
    if (found !== void 0) writes.set(index, found.operand);
  });
  const setActivity = /* @__PURE__ */ new Map();
  sets2.addresses.forEach((address, index) => {
    for (const entry of taggedList(c2, address)?.entries ?? []) {
      if (entry.opcode !== ACTION_LIST_INDEX_OPCODE) continue;
      const activity = writes.get(entry.operand);
      if (activity !== void 0) setActivity.set(index, activity);
    }
  });
  const selects = /* @__PURE__ */ new Map();
  lists.forEach((list, index) => {
    for (const i of list) {
      if (i.opcode !== SELECT_BINDING_SET) continue;
      if ((i.operand & SELECT_BINDING_SET_MASK) !== SELECT_BINDING_SET_MASK) continue;
      const set = i.operand & 255;
      const activity = setActivity.get(set);
      if (activity !== void 0) selects.set(index, { activity, set });
    }
  });
  const out2 = [];
  modePages(c2).forEach((page, index) => {
    for (const entry of taggedList(c2, page.list)?.entries ?? []) {
      if (entry.opcode !== ACTION_LIST_INDEX_OPCODE) continue;
      const hit = selects.get(entry.operand);
      if (hit === void 0) continue;
      out2.push({
        activity: hit.activity,
        page: index,
        tag: entry.tag,
        scan: entry.tag & SCAN_CODE_MASK,
        list: entry.operand,
        set: hit.set
      });
    }
  });
  return out2;
}
function idleActivityValue(c2) {
  return activityVariable(c2)?.record?.first;
}
function activityNames(c2) {
  const bindings3 = activityBindings(c2);
  if (bindings3.length === 0) return [];
  const lists = c2.actionLists() ?? [];
  const sets2 = handlerSets(c2);
  const records2 = modeRecords(c2) ?? [];
  const pages = records2.flatMap((record) => record.pages);
  const map = characterMap(c2);
  const drawn = map === void 0 ? [] : screenStrings(c2, map);
  const textOf = (program) => drawn.filter((one) => one.program === program);
  const useful = (one) => one.text.trim().length >= SHORTEST_USEFUL_LABEL;
  const specs = [];
  for (const activity of [...new Set(bindings3.map((b) => b.activity))].sort((a, b) => a - b)) {
    const mine = bindings3.filter((b) => b.activity === activity);
    const binding = mine[0];
    if (mine.some((b) => b.page !== binding.page)) continue;
    const modes = /* @__PURE__ */ new Set();
    const walked = /* @__PURE__ */ new Set();
    const walk = (index, depth) => {
      if (depth > CHAIN_DEPTH_LIMIT || walked.has(index)) return;
      walked.add(index);
      for (const i of lists[index] ?? []) {
        if (i.opcode === ENTER_MODE) modes.add(i.operand);
        if (i.opcode === ACTION_LIST_INDEX_OPCODE) walk(i.operand, depth + 1);
      }
    };
    walk(binding.list, 0);
    for (const entry of taggedList(c2, sets2?.addresses[binding.set] ?? 0)?.entries ?? []) {
      if (entry.opcode === ENTER_MODE) modes.add(entry.operand);
      if (entry.opcode === ACTION_LIST_INDEX_OPCODE) walk(entry.operand, 1);
    }
    const spoken = [];
    for (const mode of modes) {
      for (const page of records2[mode]?.pages ?? []) {
        for (const one of textOf(page.program)) if (useful(one)) spoken.push(one.text);
      }
    }
    specs.push({ binding, scans: mine.map((b) => b.scan), modes: [...modes], spoken });
  }
  const candidatesFor = (spec, wrapped2) => {
    const { binding, spoken } = spec;
    const target = pages[binding.page];
    const rows = (target === void 0 ? [] : textOf(target.program)).filter(useful);
    const exact = /* @__PURE__ */ new Map();
    const loose = /* @__PURE__ */ new Map();
    for (const one of rows) {
      for (const phrase of wrapped2 ? continuations(one, rows) : [one.text]) {
        const equal = spoken.some((said) => said === phrase);
        const related = wrapped2 ? spoken.some((said) => said.startsWith(phrase)) : spoken.some((said) => phrase.includes(said) || said.includes(phrase));
        if (!equal && !related) continue;
        const into = equal ? exact : loose;
        const key = labelKey(binding.page, { ...one, text: phrase });
        if (!into.has(key)) into.set(key, { ...one, text: phrase });
      }
    }
    return exact.size > 0 ? exact : loose;
  };
  const assigned = /* @__PURE__ */ new Map();
  const taken = /* @__PURE__ */ new Set();
  const resolve = (drafts2) => {
    const perPage = /* @__PURE__ */ new Map();
    for (const draft of drafts2) {
      const on = perPage.get(draft.binding.page) ?? [];
      on.push(draft);
      perPage.set(draft.binding.page, on);
    }
    const activityPages = new Set(drafts2.map((draft) => draft.binding.page));
    const elsewhere = /* @__PURE__ */ new Map();
    for (const page of activityPages) {
      const mode = modeOfPage(records2, page);
      const others = /* @__PURE__ */ new Set();
      for (const sibling of activityPages) {
        if (sibling === page || modeOfPage(records2, sibling) !== mode) continue;
        const program = pages[sibling]?.program;
        if (program === void 0) continue;
        for (const one of textOf(program)) {
          if (useful(one)) others.add(sameRowElsewhere(labelKey(sibling, one)));
        }
      }
      elsewhere.set(page, others);
    }
    for (const [page, on] of perPage) {
      const claims2 = /* @__PURE__ */ new Map();
      for (const draft of on) for (const key of draft.candidates.keys()) {
        claims2.set(key, (claims2.get(key) ?? 0) + 1);
      }
      const sharedElsewhere = elsewhere.get(page) ?? /* @__PURE__ */ new Set();
      for (const draft of on) {
        for (const key of [...draft.candidates.keys()]) {
          const everyone = on.length > 1 && claims2.get(key) === on.length;
          const already = taken.has(key);
          if (everyone || already || sharedElsewhere.has(sameRowElsewhere(key))) {
            draft.candidates.delete(key);
          }
        }
      }
    }
    for (let progress = true; progress; ) {
      progress = false;
      for (const draft of drafts2) {
        if (assigned.has(draft.binding.activity) || draft.candidates.size !== 1) continue;
        const [key, label] = [...draft.candidates][0];
        assigned.set(draft.binding.activity, label);
        taken.add(key);
        for (const other of drafts2) {
          if (other === draft) continue;
          other.candidates.delete(key);
        }
        progress = true;
      }
    }
  };
  for (const spec of specs) {
    const page = pages[spec.binding.page];
    if (page === void 0) continue;
    const areas = touchPageOf(c2, page)?.areas;
    if (areas === void 0 || areas.length === 0) continue;
    for (const scan of spec.scans) {
      const area = areas.find((one) => one.code === scan);
      if (area === void 0) continue;
      const inside = textOf(page.program).filter(useful).filter((one) => touchOwner(areas, one.x, one.y) === area);
      const distinct2 = [...new Map(inside.map((one) => [one.text, one])).values()];
      if (distinct2.length !== 1) continue;
      const label = distinct2[0];
      assigned.set(spec.binding.activity, label);
      taken.add(labelKey(spec.binding.page, label));
      break;
    }
  }
  const drafts = specs.map((spec) => ({
    binding: spec.binding,
    scans: spec.scans,
    modes: spec.modes,
    candidates: candidatesFor(spec, false)
  }));
  resolve(drafts);
  const drawnByMode = /* @__PURE__ */ new Map();
  records2.forEach((record, mode) => {
    for (const page of record.pages) {
      for (const one of textOf(page.program)) {
        const modes = drawnByMode.get(one.text) ?? /* @__PURE__ */ new Set();
        modes.add(mode);
        drawnByMode.set(one.text, modes);
      }
    }
  });
  let broken = false;
  for (const draft of drafts) {
    if (assigned.has(draft.binding.activity) || draft.candidates.size < 2) continue;
    const own2 = /* @__PURE__ */ new Set([modeOfPage(records2, draft.binding.page), ...draft.modes]);
    const elsewhere = [...draft.candidates].filter(([, label]) => [...drawnByMode.get(label.text) ?? []].some((mode) => !own2.has(mode)));
    if (elsewhere.length === 0 || elsewhere.length === draft.candidates.size) continue;
    for (const [key] of elsewhere) draft.candidates.delete(key);
    broken = true;
  }
  if (broken) resolve(drafts);
  const placesOf = (mode) => (records2[mode]?.pages ?? []).flatMap((page) => textOf(page.program));
  let tied = false;
  for (const draft of drafts) {
    if (assigned.has(draft.binding.activity) || draft.candidates.size < 2) continue;
    const said = (text2) => draft.modes.filter((mode) => placesOf(mode).some((one) => one.text === text2 || one.text.includes(text2))).length;
    const most = Math.max(...[...draft.candidates.values()].map((label) => said(label.text)));
    for (const [key, label] of [...draft.candidates]) if (said(label.text) < most) draft.candidates.delete(key);
    const texts = new Set([...draft.candidates.values()].map((label) => label.text));
    if (draft.candidates.size > 1 && texts.size === 1) {
      const repeated = [...draft.candidates].filter(([, label]) => draft.modes.some((mode) => placesOf(mode).some((one) => one.text === label.text && one.x === label.x && one.y === label.y)));
      if (repeated.length < draft.candidates.size) for (const [key] of repeated) draft.candidates.delete(key);
    }
    tied = true;
  }
  if (tied) resolve(drafts);
  const stuck = specs.filter((spec) => !assigned.has(spec.binding.activity));
  if (stuck.length > 0) {
    resolve(stuck.map((spec) => ({
      binding: spec.binding,
      scans: spec.scans,
      modes: spec.modes,
      candidates: candidatesFor(spec, true)
    })));
  }
  return drafts.map((draft) => {
    const base = {
      activity: draft.binding.activity,
      page: draft.binding.page,
      scans: draft.scans,
      modes: draft.modes
    };
    const label = assigned.get(draft.binding.activity);
    if (label === void 0) return base;
    return { ...base, name: label.text, at: { x: label.x, y: label.y } };
  });
}
function modeOfPage(records2, page) {
  let seen = 0;
  for (const [index, record] of records2.entries()) {
    if (page < seen + record.pages.length) return index;
    seen += record.pages.length;
  }
  return void 0;
}
function sameRowElsewhere(key) {
  return key.slice(key.indexOf(",") + 1);
}
function labelKey(page, one) {
  return `${page},${one.y},${one.text}`;
}
function continuations(one, rows) {
  const below2 = rows.filter((other) => other.y > one.y).map((other) => other.y);
  if (below2.length === 0) return [];
  const next = Math.min(...below2);
  return rows.filter((other) => other.y === next).map((other) => `${one.text} ${other.text}`);
}
var ENTER_MODE = 126;
var BEEP_OPCODE = 117;
var CHAIN_DEPTH_LIMIT = 3;
var SHORTEST_USEFUL_LABEL = 2;
var SEND_INFRARED = 125;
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
var INTER_DEVICE_DELAY_VALUES = compilerCaseOrder(Array.from({ length: 21 }, (_, value) => value));
var SEND_PRELUDE_LOADED = 1;
var SEND_PRELUDE_LOAD = BYTE_REGISTER_LOAD << 8 | SEND_PRELUDE_LOADED;
var POWER_ON_DELAY_CASES = 451;
var POWER_ON_DELAY_VALUES = compilerCaseOrder(Array.from({ length: POWER_ON_DELAY_CASES }, (_, value) => value));
var INFRARED_GROUP_SHIFT = 8;
function deviceVariables(c2) {
  const out2 = [];
  for (const variable of stateVariables(c2)) {
    const cut = variable.label.lastIndexOf("_");
    if (cut <= 0) continue;
    const property = variable.label.slice(cut + 1);
    if (property.length === 0 || /^[0-9]+$/.test(property)) continue;
    out2.push({ index: variable.index, device: variable.label.slice(0, cut), property });
  }
  return out2;
}
var DEVICE_LIST_ROW_BEEPS = { 14: false };
function isDeviceListRowShape(list, architecture) {
  if (list === void 0) return false;
  if (DEVICE_LIST_ROW_BEEPS[architecture ?? -1] === false) {
    return list.length === 2 && list[0]?.opcode === ENTER_MODE && list[1].opcode >= STATE_WRITE_BASE;
  }
  return list.length === 3 && list[0]?.opcode === BEEP_OPCODE && list[1]?.opcode === ENTER_MODE && list[2].opcode >= STATE_WRITE_BASE;
}
function deviceListRowMode(list, architecture, marker) {
  if (marker === void 0 || !isDeviceListRowShape(list, architecture)) return void 0;
  const rows = list;
  const end = rows[rows.length - 1];
  if (end.opcode !== marker.opcode || end.operand !== marker.operand) return void 0;
  return rows.find((one) => one.opcode === ENTER_MODE).operand;
}
function deviceModeMarker(c2) {
  const tally = /* @__PURE__ */ new Map();
  for (const list of c2.actionLists() ?? []) {
    if (!isDeviceListRowShape(list, c2.architecture)) continue;
    const end = list[list.length - 1];
    const key = `${end.opcode}:${end.operand}`;
    const seen = tally.get(key);
    if (seen === void 0) tally.set(key, { instruction: end, count: 1 });
    else seen.count += 1;
  }
  let marker;
  let most = 0;
  for (const { instruction, count: count2 } of tally.values()) {
    if (count2 > most) {
      most = count2;
      marker = instruction;
    }
  }
  return marker;
}
function deviceListRows(c2) {
  const marker = deviceModeMarker(c2);
  if (marker === void 0) return [];
  const lists = c2.actionLists() ?? [];
  const records2 = modeRecords(c2) ?? [];
  let best = [];
  let bestReach = 0;
  records2.forEach((record2, menu) => {
    const rows = [];
    record2.pages.forEach((page, pageIndex2) => {
      for (const entry of taggedList(c2, page.list)?.entries ?? []) {
        if (entry.opcode !== ACTION_LIST_INDEX_OPCODE) continue;
        const mode = deviceListRowMode(lists[entry.operand], c2.architecture, marker);
        if (mode === void 0) continue;
        rows.push({ menu, page: pageIndex2, scan: entry.tag & 63, mode });
      }
    });
    const reach = new Set(rows.map((row2) => row2.mode)).size;
    if (reach > bestReach) {
      bestReach = reach;
      best = rows;
    }
  });
  if (best.length === 0) return best;
  const record = records2[best[0].menu];
  const drawn = screenStrings(c2, characterMap(c2));
  const corners = cornerLayoutOf(c2.architecture);
  if (corners !== void 0) {
    labelCornerRows(best, record, drawn, corners);
    return best;
  }
  record.pages.forEach((page, pageIndex2) => {
    const onPage = best.filter((row2) => row2.page === pageIndex2).sort((a, b) => a.scan - b.scan);
    const lines2 = drawn.filter((one) => one.program === page.program && one.text.trim().length >= SHORTEST_USEFUL_LABEL).sort((a, b) => a.y - b.y);
    const labels2 = [];
    let lastY = Number.NEGATIVE_INFINITY;
    for (const line of lines2) {
      if (labels2.length > 0 && line.y - lastY < DEVICE_LIST_ROW_PITCH / 2) {
        labels2[labels2.length - 1] += ` ${line.text.trim()}`;
      } else {
        labels2.push(line.text.trim());
      }
      lastY = line.y;
    }
    if (labels2.length !== onPage.length) return;
    onPage.forEach((row2, k2) => {
      row2.label = labels2[k2];
    });
  });
  return best;
}
var DEVICE_LIST_ROW_PITCH = 54;
function labelCornerRows(rows, record, drawn, corners) {
  record.pages.forEach((page, pageIndex2) => {
    const lines2 = drawn.filter((one) => one.program === page.program && one.text.trim().length >= SHORTEST_USEFUL_LABEL);
    for (const row2 of rows) {
      if (row2.page !== pageIndex2) continue;
      const item = corners.items.findIndex((one) => one.scan === row2.scan);
      if (item < 0) continue;
      const inCell = lines2.filter((one) => cornerCellAt(corners, one.x, one.y) === item).sort((a, b) => a.y - b.y);
      if (inCell.length > 0) row2.label = inCell.map((one) => one.text.trim()).join(" ");
    }
  });
}
function devices(c2) {
  const groups = irGroups(c2) ?? [];
  const records2 = stateRecords(c2);
  const out2 = groups.map((group, index) => ({
    group: index,
    codes: group.addresses.length,
    variables: []
  }));
  const withoutInfrared = [];
  const sent = infraredGroupsPerList(c2);
  if (sent.size === 0 && groups.length === 0) return out2;
  const groupsOf = (index) => sent.get(index) ?? /* @__PURE__ */ new Set();
  const labels2 = [];
  const reaches = [];
  for (const variable of deviceVariables(c2)) {
    if (!labels2.includes(variable.device)) labels2.push(variable.device);
    const reached = /* @__PURE__ */ new Set();
    for (const value of records2?.[variable.index]?.values ?? []) {
      if (value.opcode !== ACTION_LIST_INDEX_OPCODE) continue;
      for (const group of groupsOf(value.operand)) reached.add(group);
    }
    if (reached.size !== 1) continue;
    reaches.push({ label: variable.device, group: [...reached][0] });
  }
  const { named: named2, contested } = pairLabelsToGroups(reaches);
  for (const [label, group] of named2) {
    const device = out2[group];
    if (device === void 0) continue;
    device.name = label;
    device.source = "names";
  }
  for (const variable of deviceVariables(c2)) {
    const group = named2.get(variable.device);
    if (group !== void 0) out2[group]?.variables.push(variable.index);
  }
  const freeGroups = out2.filter((device) => device.name === void 0 && !contested.has(device.group));
  const freeLabels = labels2.filter((label) => !named2.has(label));
  if (freeGroups.length === 1 && freeLabels.length === 1) {
    const device = freeGroups[0];
    device.name = freeLabels[0];
    device.source = "elimination";
    for (const variable of deviceVariables(c2)) {
      if (variable.device === device.name) device.variables.push(variable.index);
    }
  }
  const stillFree = out2.filter((device) => device.name === void 0 && device.codes > 0);
  if (stillFree.length > 0) {
    const spokenFor = new Set(activityNames(c2).map((one) => one.name));
    const titles = deviceModeTitles(c2);
    for (const device of stillFree) {
      const candidates = [...titles.get(device.group) ?? []].filter((one) => !spokenFor.has(one));
      if (candidates.length !== 1) continue;
      device.name = candidates[0];
      device.source = "screen";
    }
  }
  for (const row2 of deviceListRows(c2)) {
    const reached = /* @__PURE__ */ new Set();
    for (const page of (modeRecords(c2) ?? [])[row2.mode]?.pages ?? []) {
      for (const entry of taggedList(c2, page.list)?.entries ?? []) {
        if (entry.opcode !== ACTION_LIST_INDEX_OPCODE) continue;
        for (const group of groupsOf(entry.operand)) reached.add(group);
      }
    }
    if (reached.size === 1) {
      const device = out2[[...reached][0]];
      if (device === void 0) continue;
      if (device.mode === void 0) device.mode = row2.mode;
      if (device.name === void 0 && row2.label !== void 0) {
        device.name = row2.label;
        device.source = "list";
      }
    } else if (reached.size === 0 && !withoutInfrared.some((device) => device.mode === row2.mode)) {
      const stem = row2.label?.endsWith("..") ? row2.label.slice(0, -2) : row2.label;
      const spoken = (name) => name.replaceAll("_", " ");
      const named3 = stem === void 0 ? [] : out2.filter((device) => device.mode === void 0 && device.name !== void 0 && (spoken(device.name) === row2.label || stem !== row2.label && spoken(device.name).startsWith(stem)));
      if (named3.length === 1) {
        named3[0].mode = row2.mode;
        continue;
      }
      withoutInfrared.push({
        codes: 0,
        variables: [],
        mode: row2.mode,
        ...row2.label === void 0 ? {} : { name: row2.label, source: "list" }
      });
    }
  }
  return [...out2, ...withoutInfrared];
}
function deviceModeTitles(c2) {
  const out2 = /* @__PURE__ */ new Map();
  const sent = infraredGroupsPerList(c2);
  const drawn = screenStrings(c2, characterMap(c2));
  for (const mode of modeRecords(c2) ?? []) {
    const reached = /* @__PURE__ */ new Set();
    for (const page of mode.pages) {
      for (const entry of taggedList(c2, page.list)?.entries ?? []) {
        if (entry.opcode !== ACTION_LIST_INDEX_OPCODE) continue;
        for (const group2 of sent.get(entry.operand) ?? []) reached.add(group2);
      }
    }
    if (reached.size !== 1) continue;
    const texts = mode.pages.flatMap(
      (page) => drawn.filter(
        (one) => one.program === page.program && one.text.trim().length >= SHORTEST_USEFUL_LABEL
      )
    );
    if (texts.length === 0) continue;
    const top = Math.min(...texts.map((one) => one.y));
    const group = [...reached][0];
    const acc = out2.get(group) ?? /* @__PURE__ */ new Set();
    for (const one of texts) if (one.y === top) acc.add(one.text.trim());
    out2.set(group, acc);
  }
  return out2;
}
function infraredCodesPerList(c2) {
  const lists = c2.actionLists();
  const out2 = /* @__PURE__ */ new Map();
  if (lists === void 0) return out2;
  const walk = (index, seen) => {
    const found = [];
    if (seen.has(index) || lists[index] === void 0) return found;
    seen.add(index);
    for (const instruction of lists[index]) {
      if (instruction.opcode === SEND_INFRARED) {
        found.push({
          group: instruction.operand >> INFRARED_GROUP_SHIFT,
          code: instruction.operand & 255
        });
      } else if (instruction.opcode === ACTION_LIST_INDEX_OPCODE) {
        found.push(...walk(instruction.operand, seen));
      }
    }
    return found;
  };
  lists.forEach((_, index) => {
    const found = walk(index, /* @__PURE__ */ new Set());
    if (found.length > 0) out2.set(index, found);
  });
  return out2;
}
function infraredGroupsPerList(c2) {
  const out2 = /* @__PURE__ */ new Map();
  for (const [index, codes2] of infraredCodesPerList(c2)) {
    out2.set(index, new Set(codes2.map((one) => one.group)));
  }
  return out2;
}
function deviceModeMaps(c2) {
  const codes2 = infraredCodesPerList(c2);
  const records2 = modeRecords(c2);
  if (records2 === void 0) return [];
  const read = (list, where, index) => {
    const out3 = [];
    for (const entry of taggedList(c2, list)?.entries ?? []) {
      if (entry.opcode !== ACTION_LIST_INDEX_OPCODE) continue;
      const sent = codes2.get(entry.operand);
      if (sent === void 0) continue;
      out3.push({
        where,
        index,
        tag: entry.tag,
        event: entry.tag >> KEY_EVENT_SHIFT,
        scan: entry.tag & SCAN_CODE_MASK,
        codes: sent
      });
    }
    return out3;
  };
  const groupsOf = (bindings3) => new Set(bindings3.flatMap((one) => one.codes.map((sent) => sent.group)));
  let firstPage = 0;
  const surveyed = records2.map((record, mode) => {
    const at2 = firstPage;
    firstPage += record.pages.length;
    const keypad = read(record.start, "set", mode);
    const screen = record.pages.flatMap((page, k2) => read(page.list, "page", at2 + k2));
    return { mode, keypad, screen, groups: groupsOf([...keypad, ...screen]) };
  });
  const out2 = [];
  for (const group of irGroups(c2)?.map((_, index) => index) ?? []) {
    const mine = surveyed.filter((one) => one.keypad.length > 0 && one.groups.has(group));
    if (mine.length === 0) continue;
    const size2 = (one) => one.keypad.length + one.screen.length;
    const largest = Math.max(...mine.map(size2));
    const top = mine.filter((one) => size2(one) === largest);
    if (top.length !== 1) continue;
    const found = top[0];
    if (found.groups.size !== 1) continue;
    out2.push({
      group,
      mode: found.mode,
      keypad: found.keypad,
      screen: found.screen,
      pages: records2[found.mode].pages.length
    });
  }
  return out2;
}
function activities(c2) {
  const codes2 = infraredCodesPerList(c2);
  const sets2 = handlerSets(c2);
  const bindings3 = new Map(activityBindings(c2).map((one) => [one.activity, one.set]));
  return activityNames(c2).map((one) => {
    const set = bindings3.get(one.activity);
    const groups = /* @__PURE__ */ new Set();
    if (set !== void 0) {
      for (const entry of taggedList(c2, sets2?.addresses[set])?.entries ?? []) {
        for (const sent of codes2.get(entry.operand) ?? []) groups.add(sent.group);
      }
    }
    return { ...one, set: set ?? -1, devices: [...groups].sort((a, b) => a - b) };
  });
}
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
function inventory(c2) {
  const out2 = { devices: devices(c2), activities: activities(c2) };
  if (c2.architecture !== void 0) out2.architecture = c2.architecture;
  if (c2.builtAt !== void 0) out2.builtAt = c2.builtAt;
  const idle = idleActivityValue(c2);
  if (idle !== void 0) out2.idle = idle;
  return out2;
}
var SCREEN_ROWS = {
  8: [
    { left: 5, right: 45, from: 36, to: 62 },
    { left: 6, right: 46, from: 68, to: 94 },
    { left: 7, right: 48, from: 100, to: 126 },
    { left: 8, right: 44, from: 132, to: 158 }
  ],
  9: [
    { left: 39, right: 38, from: 8, to: 30 },
    { left: 31, right: 30, from: 30, to: 52 }
  ],
  14: [
    { left: 2, right: 8, from: 29, to: 55 },
    { left: 9, right: 34, from: 73, to: 99 }
  ]
};
var COLUMN_GAP = 24;
var LINE_GAP = 16;
function inReadingOrder(a, b) {
  return a.y === b.y ? a.x - b.x : a.y - b.y;
}
function pairLabelsToGroups(reaches) {
  const named2 = /* @__PURE__ */ new Map();
  const contested = /* @__PURE__ */ new Set();
  for (const { label, group } of reaches) {
    const already = named2.get(label);
    if (already !== void 0 && already !== group) continue;
    if (already === void 0 && [...named2.values()].includes(group)) {
      contested.add(group);
      continue;
    }
    named2.set(label, group);
  }
  for (const group of contested) {
    for (const [label, mine] of [...named2]) if (mine === group) named2.delete(label);
  }
  return { named: named2, contested };
}
function boundScans(c2, page) {
  return new Set(
    (taggedList(c2, page.list)?.entries ?? []).filter((entry) => entry.opcode === ACTION_LIST_INDEX_OPCODE).map((entry) => entry.tag & SCAN_CODE_MASK)
  );
}
function keyLabels(c2) {
  const out2 = /* @__PURE__ */ new Map();
  const pages = modePages(c2);
  const map = characterMap(c2);
  const drawn = screenStrings(c2, map);
  pages.forEach((page, index) => {
    const texts = drawn.filter((one) => one.program === page.program && one.text.trim().length > 0).sort(inReadingOrder);
    if (texts.length === 0) return;
    const areas = touchPageOf(c2, page)?.areas;
    if (areas === void 0 || areas.length === 0) return;
    const bound = boundScans(c2, page);
    if (bound.size === 0) return;
    const perArea = /* @__PURE__ */ new Map();
    for (const one of texts) {
      const inside = areas.filter((area) => panelInside(area, one));
      const nearest = nearestArea(inside, one);
      if (nearest === void 0) continue;
      const acc = perArea.get(nearest.code) ?? [];
      acc.push(one);
      perArea.set(nearest.code, acc);
    }
    for (const [scan, found] of perArea) {
      if (!bound.has(scan)) continue;
      out2.set(`${index}:${scan}`, {
        index,
        scan,
        text: found.map((one) => one.text.trim()).join(" "),
        source: "touch"
      });
    }
  });
  const rows = SCREEN_ROWS[c2.architecture ?? -1] ?? [];
  if (rows.length > 0) {
    pages.forEach((page, index) => {
      const bound = boundScans(c2, page);
      if (bound.size === 0) return;
      const texts = distinct(drawn.filter((one) => one.program === page.program && one.text.trim().length > 0));
      for (const row2 of rows) {
        if (!bound.has(row2.left) && !bound.has(row2.right)) continue;
        const on = texts.filter((one) => one.y >= row2.from && one.y < row2.to).sort(inReadingOrder);
        if (on.length === 0) continue;
        const columns = byColumn(on);
        const [first, second] = columns.map(contiguous);
        for (const [scan, found] of [[row2.left, first], [row2.right, second ?? first]]) {
          if (!bound.has(scan) || found === void 0 || found.length === 0) continue;
          const key = `${index}:${scan}`;
          if (out2.has(key)) continue;
          out2.set(key, {
            index,
            scan,
            text: found.map((one) => one.text.trim()).join(" "),
            source: "row"
          });
        }
      }
    });
  }
  return out2;
}
function contiguous(on) {
  const out2 = [];
  for (const one of on) {
    const last = out2[out2.length - 1];
    if (last !== void 0 && one.y - last.y > LINE_GAP) break;
    out2.push(one);
  }
  return out2;
}
function distinct(texts) {
  const seen = /* @__PURE__ */ new Set();
  return texts.filter((one) => {
    const key = `${one.x}:${one.y}:${one.text}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
function byColumn(on) {
  const xs = [...new Set(on.map((one) => one.x))].sort((a, b) => a - b);
  let at2 = -1;
  let widest = 0;
  for (let i = 1; i < xs.length; i += 1) {
    const gap = xs[i] - xs[i - 1];
    if (gap <= widest) continue;
    widest = gap;
    at2 = i;
  }
  if (widest < COLUMN_GAP || at2 < 0) return [[...on]];
  const split = xs[at2];
  return [on.filter((one) => one.x < split), on.filter((one) => one.x >= split)];
}
function panelInside(area, one) {
  const point = panelPoint(one.x, one.y);
  return point.x >= area.x && point.x < area.x + area.width && point.y >= area.y && point.y < area.y + area.height;
}
function nearestArea(areas, one) {
  const point = panelPoint(one.x, one.y);
  let best;
  let bestDistance = Infinity;
  for (const area of areas) {
    const dx = area.x + area.width / 2 - point.x;
    const dy = area.y + area.height / 2 - point.y;
    const distance = dx * dx + dy * dy;
    if (distance >= bestDistance) continue;
    bestDistance = distance;
    best = area;
  }
  return best;
}
var DELAY_PROPERTIES = [
  "PowerOnDelay",
  "DefaultPowerOnDelay",
  "InterDeviceDelay",
  "DefaultInterDeviceDelay"
];
var DELAY_NAME = new RegExp(`^(${DELAY_PROPERTIES.join("|")})_([0-9]+)$`);

// packages/codec/src/queue.ts
var ACTION_QUEUE_BYTES = 120;
var ACTION_QUEUE_INSTRUCTIONS = ACTION_QUEUE_BYTES / INSTRUCTION_LENGTH;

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
function activityStateVariables(activities6) {
  if (!Number.isInteger(activities6) || activities6 < 0) throw new StateTablesError(`an activity count is a whole number, not ${activities6}`);
  return [
    { stem: "CurrentActivityState_0", first: activities6, max: activities6 },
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
var write = (value) => ({ kind: "write", operand: value });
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
function chrome(title, pages, fonts2) {
  const head = title === void 0 ? [] : [font(fonts2.title), text(title, TITLE_AT[0], TITLE_AT[1])];
  const count2 = pages > 1 ? [font(fonts2.count), text(String(pages), 23, 18), text("pages", 35, 18)] : [];
  const again = title === void 0 ? [] : [...pages > 1 ? [font(fonts2.title)] : [], text(title, TITLE_AT[0], TITLE_AT[1])];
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
var usbState = (value) => owns(SET, named(write(value), "usb variable"));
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
function statusScreen(code, fonts2) {
  const rows = STATUS_LINES[code];
  if (rows === void 0) throw new ScreenRecordError(`there is no status code ${code}`);
  const top = BLOCK_CENTRE - LINE_PITCH / 2 * (rows.length - 1);
  const parts = [{ op: "chrome" }, font(fonts2.body), ...rows.map((row2, r) => centred(row2, top + LINE_PITCH * r))];
  return {
    name: `Status ${code}`,
    own: [...ARROWS, [TAG_ENTER, TIMER_START], [TAG_LEAVE, TIMER_CANCEL], [TAG_HEADER, HEADER]],
    // The chrome's count font is never selected on a screen of one page, so the title role stands in for it.
    chrome: chrome(`System Message: ${code}`, 1, { title: fonts2.title, count: fonts2.title }),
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
var setField = (field, value) => {
  const key = `${field} ${value}`;
  const made = SETTERS.get(key) ?? owns(SET, k(STATE_WRITE + field, value));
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

// mine/bridge650.ts
var [, , configPath, outPath, glyphsPath] = process.argv;
if (glyphsPath) {
  const table = JSON.parse(readFileSync2(glyphsPath, "utf8"));
  globalThis.__HARMONY_EXTRA_CODES = new Map(
    Object.entries(table).map(([code, ch]) => [Number(code), ch])
  );
}
var ACTION_LIST = 127;
var c = parse(new Uint8Array(readFileSync2(configPath)));
var inv = inventory(c);
var labels = keyLabels(c);
var codes = infraredCodesPerList(c);
function bindings2(address, where, page) {
  const list = taggedList(c, address);
  if (list === void 0) return [];
  return list.entries.flatMap((entry, k2) => {
    if (entry.opcode !== ACTION_LIST) return [];
    const sent = codes.get(entry.operand);
    if (sent === void 0 || entry.tag >> 6 === 0) return [];
    const scan = entry.tag & 63;
    return [{
      list: address,
      entry: k2,
      where,
      page,
      scan,
      event: entry.tag >> 6,
      codes: sent,
      label: where === "page" && page !== void 0 ? labels.get(`${page}:${scan}`)?.text : void 0
    }];
  });
}
var records = modeRecords(c) ?? [];
var pageIndex = [];
var n2 = 0;
for (const record of records) {
  pageIndex.push(n2);
  n2 += record.pages.length;
}
var deviceMaps = deviceModeMaps(c).map((m) => {
  const record = records[m.mode];
  return {
    group: m.group,
    mode: m.mode,
    pages: m.pages,
    keypad: bindings2(record.start, "keypad"),
    screen: record.pages.flatMap((page, k2) => bindings2(page.list, "page", pageIndex[m.mode] + k2))
  };
});
var sets = handlerSets(c);
var activities5 = inv.activities.map((a) => ({
  ...a,
  keypad: sets?.addresses[a.set] === void 0 ? [] : bindings2(sets.addresses[a.set], "set")
}));
var commands = /* @__PURE__ */ new Map();
for (const [list, sent] of codes) {
  if (sent.length !== 1) continue;
  const key = `${sent[0].group}:${sent[0].code}`;
  if (!commands.has(key)) commands.set(key, { group: sent[0].group, code: sent[0].code, list });
}
var out = {
  architecture: inv.architecture,
  builtAt: inv.builtAt,
  idle: inv.idle,
  devices: inv.devices,
  activities: activities5,
  deviceMaps,
  commands: [...commands.values()]
};
writeFileSync(outPath, JSON.stringify(out, null, 1), "utf8");
console.log(`OK: ${out.devices.length} devices, ${out.activities.length} activities, ${out.commands.length} commands -> ${outPath}`);
