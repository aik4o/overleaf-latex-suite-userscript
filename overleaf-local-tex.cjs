/*
yauzl

The MIT License (MIT)

Copyright (c) 2014 Josh Wolfe

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.


pend

The MIT License (Expat)

Copyright (c) 2014 Andrew Kelley

Permission is hereby granted, free of charge, to any person
obtaining a copy of this software and associated documentation files
(the "Software"), to deal in the Software without restriction,
including without limitation the rights to use, copy, modify, merge,
publish, distribute, sublicense, and/or sell copies of the Software,
and to permit persons to whom the Software is furnished to do so,
subject to the following conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS
BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN
ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.


fflate

MIT License

Copyright (c) 2023 Arjun Barrett

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// node_modules/pend/index.js
var require_pend = __commonJS({
  "node_modules/pend/index.js"(exports2, module2) {
    module2.exports = Pend;
    function Pend() {
      this.pending = 0;
      this.max = Infinity;
      this.listeners = [];
      this.waiting = [];
      this.error = null;
    }
    Pend.prototype.go = function(fn) {
      if (this.pending < this.max) {
        pendGo(this, fn);
      } else {
        this.waiting.push(fn);
      }
    };
    Pend.prototype.wait = function(cb) {
      if (this.pending === 0) {
        cb(this.error);
      } else {
        this.listeners.push(cb);
      }
    };
    Pend.prototype.hold = function() {
      return pendHold(this);
    };
    function pendHold(self) {
      self.pending += 1;
      var called = false;
      return onCb;
      function onCb(err2) {
        if (called) throw new Error("callback called twice");
        called = true;
        self.error = self.error || err2;
        self.pending -= 1;
        if (self.waiting.length > 0 && self.pending < self.max) {
          pendGo(self, self.waiting.shift());
        } else if (self.pending === 0) {
          var listeners = self.listeners;
          self.listeners = [];
          listeners.forEach(cbListener);
        }
      }
      function cbListener(listener) {
        listener(self.error);
      }
    }
    function pendGo(self, fn) {
      fn(pendHold(self));
    }
  }
});

// node_modules/yauzl/fd-slicer.js
var require_fd_slicer = __commonJS({
  "node_modules/yauzl/fd-slicer.js"(exports2) {
    var fs = require("fs");
    var util = require("util");
    var stream = require("stream");
    var Readable = stream.Readable;
    var PassThrough = stream.PassThrough;
    var Pend = require_pend();
    var EventEmitter = require("events").EventEmitter;
    exports2.BufferSlicer = BufferSlicer;
    exports2.FdSlicer = FdSlicer;
    util.inherits(FdSlicer, EventEmitter);
    function FdSlicer(fd2) {
      EventEmitter.call(this);
      this.fd = fd2;
      this.pend = new Pend();
      this.pend.max = 1;
      this.refCount = 0;
    }
    FdSlicer.prototype.read = function(buffer, offset, length, position, callback) {
      var self = this;
      self.pend.go(function(cb) {
        fs.read(self.fd, buffer, offset, length, position, function(err2, bytesRead, buffer2) {
          cb();
          callback(err2, bytesRead, buffer2);
        });
      });
    };
    FdSlicer.prototype.createReadStream = function(options2) {
      return new ReadStream(this, options2);
    };
    FdSlicer.prototype.ref = function() {
      this.refCount += 1;
    };
    FdSlicer.prototype.unref = function() {
      var self = this;
      self.refCount -= 1;
      if (self.refCount < 0) throw new Error("invalid unref");
      if (self.refCount > 0) return;
      fs.close(self.fd, onCloseDone);
      function onCloseDone(err2) {
        if (err2) {
          self.emit("error", err2);
        } else {
          self.emit("close");
        }
      }
    };
    util.inherits(ReadStream, Readable);
    function ReadStream(context, options2) {
      options2 = options2 || {};
      Readable.call(this, options2);
      this.context = context;
      this.context.ref();
      this.start = options2.start || 0;
      this.endOffset = options2.end;
      this.pos = this.start;
    }
    ReadStream.prototype._read = function(n) {
      var self = this;
      var toRead = Math.min(self._readableState.highWaterMark, n);
      if (self.endOffset != null) {
        toRead = Math.min(toRead, self.endOffset - self.pos);
      }
      if (toRead <= 0) {
        self.push(null);
        this._cleanup();
        return;
      }
      self.context.pend.go(function(cb) {
        var buffer = Buffer.allocUnsafe(toRead);
        fs.read(self.context.fd, buffer, 0, toRead, self.pos, function(err2, bytesRead) {
          if (err2) {
            self.destroy(err2);
          } else if (bytesRead === 0) {
            self.push(null);
            self._cleanup();
          } else {
            self.pos += bytesRead;
            self.push(buffer.slice(0, bytesRead));
          }
          cb();
        });
      });
    };
    ReadStream.prototype._destroy = function(err2, cb) {
      this._cleanup();
      cb(err2);
    };
    ReadStream.prototype._cleanup = function() {
      if (this.context != null) {
        this.context.unref();
        this.context = null;
      }
    };
    util.inherits(BufferSlicer, EventEmitter);
    function BufferSlicer(buffer) {
      EventEmitter.call(this);
      this.refCount = 0;
      this.buffer = buffer;
    }
    BufferSlicer.prototype.read = function(buffer, offset, length, position, callback) {
      if (!(0 <= offset && offset <= buffer.length)) throw new RangeError("offset outside buffer: 0 <= " + offset + " <= " + buffer.length);
      if (position < 0) throw new RangeError("position is negative: " + position);
      if (offset + length > buffer.length) {
        length = buffer.length - offset;
      }
      if (position + length > this.buffer.length) {
        length = this.buffer.length - position;
      }
      if (length <= 0) {
        setImmediate(function() {
          callback(null, 0);
        });
        return;
      }
      this.buffer.copy(buffer, offset, position, position + length);
      setImmediate(function() {
        callback(null, length);
      });
    };
    BufferSlicer.prototype.createReadStream = function(options2) {
      options2 = options2 || {};
      var readStream = new PassThrough(options2);
      readStream.start = options2.start || 0;
      readStream.endOffset = options2.end;
      readStream.pos = readStream.endOffset || this.buffer.length;
      var entireSlice = this.buffer.slice(readStream.start, readStream.pos);
      var maxChunkSize = 65536;
      var offset = 0;
      while (true) {
        var nextOffset = offset + maxChunkSize;
        if (nextOffset >= entireSlice.length) {
          if (offset < entireSlice.length) {
            readStream.write(entireSlice.slice(offset, entireSlice.length));
          }
          break;
        }
        readStream.write(entireSlice.slice(offset, nextOffset));
        offset = nextOffset;
      }
      readStream.end();
      return readStream;
    };
    BufferSlicer.prototype.ref = function() {
      this.refCount += 1;
    };
    BufferSlicer.prototype.unref = function() {
      this.refCount -= 1;
      if (this.refCount < 0) {
        throw new Error("invalid unref");
      }
    };
  }
});

// node_modules/yauzl/crc32.js
var require_crc32 = __commonJS({
  "node_modules/yauzl/crc32.js"(exports2, module2) {
    var CRC_TABLE = new Int32Array([
      0,
      1996959894,
      3993919788,
      2567524794,
      124634137,
      1886057615,
      3915621685,
      2657392035,
      249268274,
      2044508324,
      3772115230,
      2547177864,
      162941995,
      2125561021,
      3887607047,
      2428444049,
      498536548,
      1789927666,
      4089016648,
      2227061214,
      450548861,
      1843258603,
      4107580753,
      2211677639,
      325883990,
      1684777152,
      4251122042,
      2321926636,
      335633487,
      1661365465,
      4195302755,
      2366115317,
      997073096,
      1281953886,
      3579855332,
      2724688242,
      1006888145,
      1258607687,
      3524101629,
      2768942443,
      901097722,
      1119000684,
      3686517206,
      2898065728,
      853044451,
      1172266101,
      3705015759,
      2882616665,
      651767980,
      1373503546,
      3369554304,
      3218104598,
      565507253,
      1454621731,
      3485111705,
      3099436303,
      671266974,
      1594198024,
      3322730930,
      2970347812,
      795835527,
      1483230225,
      3244367275,
      3060149565,
      1994146192,
      31158534,
      2563907772,
      4023717930,
      1907459465,
      112637215,
      2680153253,
      3904427059,
      2013776290,
      251722036,
      2517215374,
      3775830040,
      2137656763,
      141376813,
      2439277719,
      3865271297,
      1802195444,
      476864866,
      2238001368,
      4066508878,
      1812370925,
      453092731,
      2181625025,
      4111451223,
      1706088902,
      314042704,
      2344532202,
      4240017532,
      1658658271,
      366619977,
      2362670323,
      4224994405,
      1303535960,
      984961486,
      2747007092,
      3569037538,
      1256170817,
      1037604311,
      2765210733,
      3554079995,
      1131014506,
      879679996,
      2909243462,
      3663771856,
      1141124467,
      855842277,
      2852801631,
      3708648649,
      1342533948,
      654459306,
      3188396048,
      3373015174,
      1466479909,
      544179635,
      3110523913,
      3462522015,
      1591671054,
      702138776,
      2966460450,
      3352799412,
      1504918807,
      783551873,
      3082640443,
      3233442989,
      3988292384,
      2596254646,
      62317068,
      1957810842,
      3939845945,
      2647816111,
      81470997,
      1943803523,
      3814918930,
      2489596804,
      225274430,
      2053790376,
      3826175755,
      2466906013,
      167816743,
      2097651377,
      4027552580,
      2265490386,
      503444072,
      1762050814,
      4150417245,
      2154129355,
      426522225,
      1852507879,
      4275313526,
      2312317920,
      282753626,
      1742555852,
      4189708143,
      2394877945,
      397917763,
      1622183637,
      3604390888,
      2714866558,
      953729732,
      1340076626,
      3518719985,
      2797360999,
      1068828381,
      1219638859,
      3624741850,
      2936675148,
      906185462,
      1090812512,
      3747672003,
      2825379669,
      829329135,
      1181335161,
      3412177804,
      3160834842,
      628085408,
      1382605366,
      3423369109,
      3138078467,
      570562233,
      1426400815,
      3317316542,
      2998733608,
      733239954,
      1555261956,
      3268935591,
      3050360625,
      752459403,
      1541320221,
      2607071920,
      3965973030,
      1969922972,
      40735498,
      2617837225,
      3943577151,
      1913087877,
      83908371,
      2512341634,
      3803740692,
      2075208622,
      213261112,
      2463272603,
      3855990285,
      2094854071,
      198958881,
      2262029012,
      4057260610,
      1759359992,
      534414190,
      2176718541,
      4139329115,
      1873836001,
      414664567,
      2282248934,
      4279200368,
      1711684554,
      285281116,
      2405801727,
      4167216745,
      1634467795,
      376229701,
      2685067896,
      3608007406,
      1308918612,
      956543938,
      2808555105,
      3495958263,
      1231636301,
      1047427035,
      2932959818,
      3654703836,
      1088359270,
      936918e3,
      2847714899,
      3736837829,
      1202900863,
      817233897,
      3183342108,
      3401237130,
      1404277552,
      615818150,
      3134207493,
      3453421203,
      1423857449,
      601450431,
      3009837614,
      3294710456,
      1567103746,
      711928724,
      3020668471,
      3272380065,
      1510334235,
      755167117
    ]);
    function crc32(buf) {
      let crc2 = -1;
      for (let x2 of buf) {
        crc2 = CRC_TABLE[(crc2 ^ x2) & 255] ^ crc2 >>> 8;
      }
      return (crc2 ^ -1) >>> 0;
    }
    module2.exports = crc32;
  }
});

// node_modules/yauzl/index.js
var require_yauzl = __commonJS({
  "node_modules/yauzl/index.js"(exports2) {
    var fs = require("fs");
    var zlib = require("zlib");
    var fd_slicer = require_fd_slicer();
    var util = require("util");
    var EventEmitter = require("events").EventEmitter;
    var Transform = require("stream").Transform;
    var PassThrough = require("stream").PassThrough;
    var Writable = require("stream").Writable;
    var crc32 = typeof zlib.crc32 === "function" ? zlib.crc32 : require_crc32();
    exports2.open = open2;
    exports2.fromFd = fromFd;
    exports2.fromBuffer = fromBuffer;
    exports2.fromRandomAccessReader = fromRandomAccessReader;
    exports2.openPromise = openPromise;
    exports2.fromFdPromise = fromFdPromise;
    exports2.fromBufferPromise = fromBufferPromise;
    exports2.fromRandomAccessReaderPromise = fromRandomAccessReaderPromise;
    exports2.dosDateTimeToDate = dosDateTimeToDate;
    exports2.getFileNameLowLevel = getFileNameLowLevel;
    exports2.validateFileName = validateFileName;
    exports2.parseExtraFields = parseExtraFields;
    exports2.ZipFile = ZipFile;
    exports2.Entry = Entry;
    exports2.LocalFileHeader = LocalFileHeader;
    exports2.RandomAccessReader = RandomAccessReader;
    function openPromise(path3, options2) {
      return new Promise((resolve, reject) => {
        open2(path3, { ...options2, lazyEntries: true }, function(err2, zipfile) {
          if (err2) return reject(err2);
          resolve(zipfile);
        });
      });
    }
    function fromFdPromise(fd2, options2) {
      return new Promise((resolve, reject) => {
        fromFd(fd2, { ...options2, lazyEntries: true }, function(err2, zipfile) {
          if (err2) return reject(err2);
          resolve(zipfile);
        });
      });
    }
    function fromBufferPromise(buffer, options2) {
      return new Promise((resolve, reject) => {
        fromBuffer(buffer, { ...options2, lazyEntries: true }, function(err2, zipfile) {
          if (err2) return reject(err2);
          resolve(zipfile);
        });
      });
    }
    function fromRandomAccessReaderPromise(reader, totalSize, options2) {
      return new Promise((resolve, reject) => {
        fromRandomAccessReader(reader, totalSize, { ...options2, lazyEntries: true }, function(err2, zipfile) {
          if (err2) return reject(err2);
          resolve(zipfile);
        });
      });
    }
    function open2(path3, options2, callback) {
      if (typeof options2 === "function") {
        callback = options2;
        options2 = null;
      }
      if (options2 == null) options2 = {};
      if (options2.autoClose == null) options2.autoClose = true;
      if (options2.lazyEntries == null) options2.lazyEntries = false;
      if (options2.decodeStrings == null) options2.decodeStrings = true;
      if (options2.validateEntrySizes == null) options2.validateEntrySizes = true;
      if (options2.strictFileNames == null) options2.strictFileNames = false;
      if (callback == null) callback = defaultCallback;
      fs.open(path3, "r", function(err2, fd2) {
        if (err2) return callback(err2);
        fromFd(fd2, options2, function(err3, zipfile) {
          if (err3) fs.close(fd2, defaultCallback);
          callback(err3, zipfile);
        });
      });
    }
    function fromFd(fd2, options2, callback) {
      if (typeof options2 === "function") {
        callback = options2;
        options2 = null;
      }
      if (options2 == null) options2 = {};
      if (options2.autoClose == null) options2.autoClose = false;
      if (options2.lazyEntries == null) options2.lazyEntries = false;
      if (options2.decodeStrings == null) options2.decodeStrings = true;
      if (options2.validateEntrySizes == null) options2.validateEntrySizes = true;
      if (options2.strictFileNames == null) options2.strictFileNames = false;
      if (callback == null) callback = defaultCallback;
      fs.fstat(fd2, function(err2, stats) {
        if (err2) return callback(err2);
        var reader = new fd_slicer.FdSlicer(fd2);
        fromRandomAccessReader(reader, stats.size, options2, callback);
      });
    }
    function fromBuffer(buffer, options2, callback) {
      if (typeof options2 === "function") {
        callback = options2;
        options2 = null;
      }
      if (options2 == null) options2 = {};
      options2.autoClose = false;
      if (options2.lazyEntries == null) options2.lazyEntries = false;
      if (options2.decodeStrings == null) options2.decodeStrings = true;
      if (options2.validateEntrySizes == null) options2.validateEntrySizes = true;
      if (options2.strictFileNames == null) options2.strictFileNames = false;
      var reader = new fd_slicer.BufferSlicer(buffer);
      fromRandomAccessReader(reader, buffer.length, options2, callback);
    }
    function fromRandomAccessReader(reader, totalSize, options2, callback) {
      if (typeof options2 === "function") {
        callback = options2;
        options2 = null;
      }
      if (options2 == null) options2 = {};
      if (options2.autoClose == null) options2.autoClose = true;
      if (options2.lazyEntries == null) options2.lazyEntries = false;
      if (options2.decodeStrings == null) options2.decodeStrings = true;
      var decodeStrings = !!options2.decodeStrings;
      if (options2.validateEntrySizes == null) options2.validateEntrySizes = true;
      if (options2.strictFileNames == null) options2.strictFileNames = false;
      if (callback == null) callback = defaultCallback;
      if (typeof totalSize !== "number") throw new Error("expected totalSize parameter to be a number");
      if (totalSize > Number.MAX_SAFE_INTEGER) {
        throw new Error("zip file too large. only file sizes up to 2^52 are supported due to JavaScript's Number type being an IEEE 754 double.");
      }
      reader.ref();
      var eocdrWithoutCommentSize = 22;
      var zip64EocdlSize = 20;
      var maxCommentSize = 65535;
      var bufferSize = Math.min(zip64EocdlSize + eocdrWithoutCommentSize + maxCommentSize, totalSize);
      var buffer = newBuffer(bufferSize);
      var bufferReadStart = totalSize - buffer.length;
      readAndAssertNoEof(reader, buffer, 0, bufferSize, bufferReadStart, function(err2) {
        if (err2) return callback(err2);
        for (var i2 = bufferSize - eocdrWithoutCommentSize; i2 >= 0; i2 -= 1) {
          if (buffer.readUInt32LE(i2) !== 101010256) continue;
          var eocdrBuffer = buffer.subarray(i2);
          var diskNumber = eocdrBuffer.readUInt16LE(4);
          var entryCount = eocdrBuffer.readUInt16LE(10);
          var centralDirectoryOffset = eocdrBuffer.readUInt32LE(16);
          var commentLength = eocdrBuffer.readUInt16LE(20);
          var expectedCommentLength = eocdrBuffer.length - eocdrWithoutCommentSize;
          if (commentLength !== expectedCommentLength) {
            return callback(new Error("Invalid comment length. Expected: " + expectedCommentLength + ". Found: " + commentLength + ". Are there extra bytes at the end of the file? Or is the end of central dir signature `PK\u263A\u263B` in the comment?"));
          }
          var comment = decodeStrings ? decodeBuffer(eocdrBuffer.subarray(22), false) : eocdrBuffer.subarray(22);
          if (i2 - zip64EocdlSize >= 0 && buffer.readUInt32LE(i2 - zip64EocdlSize) === 117853008) {
            var zip64EocdlBuffer = buffer.subarray(i2 - zip64EocdlSize, i2 - zip64EocdlSize + zip64EocdlSize);
            var zip64EocdrOffset = readUInt64LE(zip64EocdlBuffer, 8);
            var zip64EocdrBuffer = newBuffer(56);
            return readAndAssertNoEof(reader, zip64EocdrBuffer, 0, zip64EocdrBuffer.length, zip64EocdrOffset, function(err3) {
              if (err3) return callback(err3);
              if (zip64EocdrBuffer.readUInt32LE(0) !== 101075792) {
                return callback(new Error("invalid zip64 end of central directory record signature"));
              }
              diskNumber = zip64EocdrBuffer.readUInt32LE(16);
              if (diskNumber !== 0) {
                return callback(new Error("multi-disk zip files are not supported: found disk number: " + diskNumber));
              }
              entryCount = readUInt64LE(zip64EocdrBuffer, 32);
              centralDirectoryOffset = readUInt64LE(zip64EocdrBuffer, 48);
              return callback(null, new ZipFile(reader, centralDirectoryOffset, totalSize, entryCount, comment, options2.autoClose, options2.lazyEntries, decodeStrings, options2.validateEntrySizes, options2.strictFileNames));
            });
          }
          if (diskNumber !== 0) {
            return callback(new Error("multi-disk zip files are not supported: found disk number: " + diskNumber));
          }
          return callback(null, new ZipFile(reader, centralDirectoryOffset, totalSize, entryCount, comment, options2.autoClose, options2.lazyEntries, decodeStrings, options2.validateEntrySizes, options2.strictFileNames));
        }
        callback(new Error("End of central directory record signature not found. Either not a zip file, or file is truncated."));
      });
    }
    util.inherits(ZipFile, EventEmitter);
    function ZipFile(reader, centralDirectoryOffset, fileSize, entryCount, comment, autoClose, lazyEntries, decodeStrings, validateEntrySizes, strictFileNames) {
      var self = this;
      EventEmitter.call(self);
      self.reader = reader;
      self.reader.on("error", function(err2) {
        emitError(self, err2);
      });
      self.reader.once("close", function() {
        self.emit("close");
      });
      self.readEntryCursor = centralDirectoryOffset;
      self.fileSize = fileSize;
      self.entryCount = entryCount;
      self.comment = comment;
      self.entriesRead = 0;
      self.autoClose = !!autoClose;
      self.lazyEntries = !!lazyEntries;
      self.decodeStrings = !!decodeStrings;
      self.validateEntrySizes = !!validateEntrySizes;
      self.strictFileNames = !!strictFileNames;
      self.isOpen = true;
      self.emittedError = false;
      self.hasEachEntryBeenCalled = false;
      if (!self.lazyEntries) self._readEntry();
    }
    ZipFile.prototype.close = function() {
      if (!this.isOpen) return;
      this.isOpen = false;
      this.reader.unref();
    };
    function emitErrorAndAutoClose(self, err2) {
      if (self.autoClose) self.close();
      emitError(self, err2);
    }
    function emitError(self, err2) {
      if (self.emittedError) return;
      self.emittedError = true;
      self.emit("error", err2);
    }
    ZipFile.prototype.readEntry = function() {
      if (!this.lazyEntries) throw new Error("readEntry() called without lazyEntries:true");
      this._readEntry();
    };
    ZipFile.prototype._readEntry = function() {
      var self = this;
      if (self.entryCount === self.entriesRead) {
        setImmediate(function() {
          if (self.autoClose) self.close();
          if (self.emittedError) return;
          self.emit("end");
        });
        return;
      }
      if (self.emittedError) return;
      var buffer = newBuffer(46);
      readAndAssertNoEof(self.reader, buffer, 0, buffer.length, self.readEntryCursor, function(err2) {
        if (err2) return emitErrorAndAutoClose(self, err2);
        if (self.emittedError) return;
        var entry = new Entry();
        var signature = buffer.readUInt32LE(0);
        if (signature !== 33639248) return emitErrorAndAutoClose(self, new Error("invalid central directory file header signature: 0x" + signature.toString(16)));
        entry.versionMadeBy = buffer.readUInt16LE(4);
        entry.versionNeededToExtract = buffer.readUInt16LE(6);
        entry.generalPurposeBitFlag = buffer.readUInt16LE(8);
        entry.compressionMethod = buffer.readUInt16LE(10);
        entry.lastModFileTime = buffer.readUInt16LE(12);
        entry.lastModFileDate = buffer.readUInt16LE(14);
        entry.crc32 = buffer.readUInt32LE(16);
        entry.compressedSize = buffer.readUInt32LE(20);
        entry.uncompressedSize = buffer.readUInt32LE(24);
        entry.fileNameLength = buffer.readUInt16LE(28);
        entry.extraFieldLength = buffer.readUInt16LE(30);
        entry.fileCommentLength = buffer.readUInt16LE(32);
        entry.internalFileAttributes = buffer.readUInt16LE(36);
        entry.externalFileAttributes = buffer.readUInt32LE(38);
        entry.relativeOffsetOfLocalHeader = buffer.readUInt32LE(42);
        if (entry.generalPurposeBitFlag & 64) return emitErrorAndAutoClose(self, new Error("strong encryption is not supported"));
        self.readEntryCursor += 46;
        buffer = newBuffer(entry.fileNameLength + entry.extraFieldLength + entry.fileCommentLength);
        readAndAssertNoEof(self.reader, buffer, 0, buffer.length, self.readEntryCursor, function(err3) {
          if (err3) return emitErrorAndAutoClose(self, err3);
          if (self.emittedError) return;
          entry.fileNameRaw = buffer.subarray(0, entry.fileNameLength);
          var fileCommentStart = entry.fileNameLength + entry.extraFieldLength;
          entry.extraFieldRaw = buffer.subarray(entry.fileNameLength, fileCommentStart);
          entry.fileCommentRaw = buffer.subarray(fileCommentStart, fileCommentStart + entry.fileCommentLength);
          try {
            entry.extraFields = parseExtraFields(entry.extraFieldRaw);
          } catch (err4) {
            return emitErrorAndAutoClose(self, err4);
          }
          if (self.decodeStrings) {
            var isUtf8 = (entry.generalPurposeBitFlag & 2048) !== 0;
            entry.fileComment = decodeBuffer(entry.fileCommentRaw, isUtf8);
            entry.fileName = getFileNameLowLevel(entry.generalPurposeBitFlag, entry.fileNameRaw, entry.extraFields, self.strictFileNames);
            var errorMessage = validateFileName(entry.fileName);
            if (errorMessage != null) return emitErrorAndAutoClose(self, new Error(errorMessage));
          } else {
            entry.fileComment = entry.fileCommentRaw;
            entry.fileName = entry.fileNameRaw;
          }
          entry.comment = entry.fileComment;
          self.readEntryCursor += buffer.length;
          self.entriesRead += 1;
          for (var i2 = 0; i2 < entry.extraFields.length; i2++) {
            var extraField = entry.extraFields[i2];
            if (extraField.id !== 1) continue;
            var zip64EiefBuffer = extraField.data;
            var index = 0;
            if (entry.uncompressedSize === 4294967295) {
              if (index + 8 > zip64EiefBuffer.length) {
                return emitErrorAndAutoClose(self, new Error("zip64 extended information extra field does not include uncompressed size"));
              }
              entry.uncompressedSize = readUInt64LE(zip64EiefBuffer, index);
              index += 8;
            }
            if (entry.compressedSize === 4294967295) {
              if (index + 8 > zip64EiefBuffer.length) {
                return emitErrorAndAutoClose(self, new Error("zip64 extended information extra field does not include compressed size"));
              }
              entry.compressedSize = readUInt64LE(zip64EiefBuffer, index);
              index += 8;
            }
            if (entry.relativeOffsetOfLocalHeader === 4294967295) {
              if (index + 8 > zip64EiefBuffer.length) {
                return emitErrorAndAutoClose(self, new Error("zip64 extended information extra field does not include relative header offset"));
              }
              entry.relativeOffsetOfLocalHeader = readUInt64LE(zip64EiefBuffer, index);
              index += 8;
            }
            break;
          }
          if (self.validateEntrySizes && entry.compressionMethod === 0) {
            var expectedCompressedSize = entry.uncompressedSize;
            if (entry.isEncrypted()) {
              expectedCompressedSize += 12;
            }
            if (entry.compressedSize !== expectedCompressedSize) {
              var msg = "compressed/uncompressed size mismatch for stored file: " + entry.compressedSize + " != " + entry.uncompressedSize;
              return emitErrorAndAutoClose(self, new Error(msg));
            }
          }
          self.emit("entry", entry);
          if (!self.lazyEntries) self._readEntry();
        });
      });
    };
    ZipFile.prototype.eachEntry = function() {
      const self = this;
      if (!self.lazyEntries) throw new Error("eachEntry() requires lazyEntries: true");
      if (self.hasEachEntryBeenCalled) throw new Error("eachEntry() must only be called once per ZipFile");
      self.hasEachEntryBeenCalled = true;
      let pendingResolveReject = null;
      self.on("entry", onEntry);
      self.on("end", onEnd);
      self.on("error", onError);
      function cleanup() {
        self.removeListener("entry", onEntry);
        self.removeListener("end", onEnd);
        self.removeListener("error", onError);
        if (self.autoClose) self.close();
      }
      function onEntry(entry) {
        let { resolve } = pendingResolveReject;
        pendingResolveReject = null;
        resolve({ value: entry });
      }
      function onEnd() {
        let { resolve } = pendingResolveReject;
        pendingResolveReject = null;
        cleanup();
        resolve({ done: true });
      }
      function onError(err2) {
        let { reject } = pendingResolveReject;
        pendingResolveReject = null;
        cleanup();
        reject(err2);
      }
      return {
        [Symbol.asyncIterator]() {
          return this;
        },
        next() {
          const promise = new Promise((resolve, reject) => {
            if (pendingResolveReject != null) throw new Error("next() called before previous Promise was resolved.");
            pendingResolveReject = { resolve, reject };
          });
          self.readEntry();
          return promise;
        },
        return(value) {
          cleanup();
          return Promise.resolve({ done: true, value });
        },
        throw(value) {
          cleanup();
          return Promise.reject(value);
        }
      };
    };
    ZipFile.prototype.openReadStream = function(entry, options2, callback) {
      var self = this;
      var relativeStart = 0;
      var relativeEnd = entry.compressedSize;
      if (callback == null) {
        callback = options2;
        options2 = null;
      }
      if (options2 == null) {
        options2 = {};
      } else {
        if (options2.decodeFileData === false) {
          if (options2.decrypt != null) {
            throw new Error("cannot use options.decrypt when options.decodeFileData === false");
          }
          if (options2.decompress != null) {
            throw new Error("cannot use options.decompress when options.decodeFileData === false");
          }
        } else {
          if (options2.decrypt != null) {
            if (!entry.isEncrypted()) {
              throw new Error("options.decrypt can only be specified for encrypted entries. See also option decodeFileData.");
            }
            if (options2.decrypt !== false) throw new Error("invalid options.decrypt value: " + options2.decrypt);
            if (entry.isCompressed()) {
              if (options2.decompress !== false) throw new Error("entry is encrypted and compressed, and options.decompress !== false. See also option decodeFileData.");
            }
          }
          if (options2.decompress != null) {
            if (!entry.isCompressed()) {
              throw new Error("options.decompress can only be specified for compressed entries. See also option decodeFileData.");
            }
            if (!(options2.decompress === false || options2.decompress === true)) {
              throw new Error("invalid options.decompress value: " + options2.decompress);
            }
            decompress = options2.decompress;
          }
        }
        if (options2.start != null) {
          relativeStart = options2.start;
          if (relativeStart < 0) throw new Error("options.start < 0");
          if (relativeStart > entry.compressedSize) throw new Error("options.start > entry.compressedSize");
        }
        if (options2.end != null) {
          relativeEnd = options2.end;
          if (relativeEnd < 0) throw new Error("options.end < 0");
          if (relativeEnd > entry.compressedSize) throw new Error("options.end > entry.compressedSize");
          if (relativeEnd < relativeStart) throw new Error("options.end < options.start");
        }
      }
      var rawMode = options2.decodeFileData === false || // Explicitly requested raw.
      (entry.compressionMethod === 0 || // Naturally without compression.
      entry.compressionMethod === 8 && options2.decompress === false) && (!entry.isEncrypted() || // Naturally without encryption.
      options2.decrypt === false);
      if (options2.start != null || options2.end != null) {
        if (!rawMode) throw new Error("start/end range require options.decodeFileData === false for non-trivial encoded entries.");
      }
      if (!self.isOpen) return callback(new Error("closed"));
      if (entry.isEncrypted() && !rawMode) {
        if (options2.decrypt !== false) return callback(new Error("entry is encrypted, and options.decodeFileData !== false"));
      }
      var decompress;
      if (rawMode) {
        decompress = false;
      } else if (entry.compressionMethod === 8) {
        decompress = options2.decodeFileData !== true;
      } else {
        return callback(new Error("unsupported compression method: " + entry.compressionMethod));
      }
      self.readLocalFileHeader(entry, { minimal: true }, function(err2, localFileHeader) {
        if (err2) return callback(err2);
        self.openReadStreamLowLevel(
          localFileHeader.fileDataStart,
          entry.compressedSize,
          relativeStart,
          relativeEnd,
          decompress,
          entry.uncompressedSize,
          callback
        );
      });
    };
    ZipFile.prototype.openReadStreamLowLevel = function(fileDataStart, compressedSize, relativeStart, relativeEnd, decompress, uncompressedSize, callback) {
      var self = this;
      var fileDataEnd = fileDataStart + compressedSize;
      var readStream = self.reader.createReadStream({
        start: fileDataStart + relativeStart,
        end: fileDataStart + relativeEnd
      });
      var endpointStream = readStream;
      if (decompress) {
        var destroyed = false;
        var inflateFilter = zlib.createInflateRaw();
        readStream.on("error", function(err2) {
          setImmediate(function() {
            if (!destroyed) inflateFilter.emit("error", err2);
          });
        });
        readStream.pipe(inflateFilter);
        if (self.validateEntrySizes) {
          endpointStream = new AssertByteCountStream(uncompressedSize);
          inflateFilter.on("error", function(err2) {
            setImmediate(function() {
              if (!destroyed) endpointStream.emit("error", err2);
            });
          });
          inflateFilter.pipe(endpointStream);
        } else {
          endpointStream = inflateFilter;
        }
        installDestroyFn(endpointStream, function() {
          destroyed = true;
          if (inflateFilter !== endpointStream) inflateFilter.unpipe(endpointStream);
          readStream.unpipe(inflateFilter);
          readStream.destroy();
        });
      }
      callback(null, endpointStream);
    };
    ZipFile.prototype.readLocalFileHeader = function(entry, options2, callback) {
      var self = this;
      if (callback == null) {
        callback = options2;
        options2 = null;
      }
      if (options2 == null) options2 = {};
      self.reader.ref();
      var buffer = newBuffer(30);
      readAndAssertNoEof(self.reader, buffer, 0, buffer.length, entry.relativeOffsetOfLocalHeader, function(err2) {
        try {
          if (err2) return callback(err2);
          var signature = buffer.readUInt32LE(0);
          if (signature !== 67324752) {
            return callback(new Error("invalid local file header signature: 0x" + signature.toString(16)));
          }
          var fileNameLength = buffer.readUInt16LE(26);
          var extraFieldLength = buffer.readUInt16LE(28);
          var fileDataStart = entry.relativeOffsetOfLocalHeader + 30 + fileNameLength + extraFieldLength;
          if (fileDataStart + entry.compressedSize > self.fileSize) {
            return callback(new Error("file data overflows file bounds: " + fileDataStart + " + " + entry.compressedSize + " > " + self.fileSize));
          }
          if (options2.minimal) {
            return callback(null, { fileDataStart });
          }
          var localFileHeader = new LocalFileHeader();
          localFileHeader.fileDataStart = fileDataStart;
          localFileHeader.versionNeededToExtract = buffer.readUInt16LE(4);
          localFileHeader.generalPurposeBitFlag = buffer.readUInt16LE(6);
          localFileHeader.compressionMethod = buffer.readUInt16LE(8);
          localFileHeader.lastModFileTime = buffer.readUInt16LE(10);
          localFileHeader.lastModFileDate = buffer.readUInt16LE(12);
          localFileHeader.crc32 = buffer.readUInt32LE(14);
          localFileHeader.compressedSize = buffer.readUInt32LE(18);
          localFileHeader.uncompressedSize = buffer.readUInt32LE(22);
          localFileHeader.fileNameLength = fileNameLength;
          localFileHeader.extraFieldLength = extraFieldLength;
          buffer = newBuffer(fileNameLength + extraFieldLength);
          self.reader.ref();
          readAndAssertNoEof(self.reader, buffer, 0, buffer.length, entry.relativeOffsetOfLocalHeader + 30, function(err3) {
            try {
              if (err3) return callback(err3);
              localFileHeader.fileName = buffer.subarray(0, fileNameLength);
              localFileHeader.extraField = buffer.subarray(fileNameLength);
              return callback(null, localFileHeader);
            } finally {
              self.reader.unref();
            }
          });
        } finally {
          self.reader.unref();
        }
      });
    };
    ZipFile.prototype.openReadStreamPromise = function(entry, options2) {
      return new Promise((resolve, reject) => {
        this.openReadStream(entry, options2, function(err2, readStream) {
          if (err2) return reject(err2);
          resolve(readStream);
        });
      });
    };
    ZipFile.prototype.openReadStreamLowLevelPromise = function(fileDataStart, compressedSize, relativeStart, relativeEnd, decompress, uncompressedSize) {
      return new Promise((resolve, reject) => {
        this.openReadStream(fileDataStart, compressedSize, relativeStart, relativeEnd, decompress, uncompressedSize, function(err2, readStream) {
          if (err2) return reject(err2);
          resolve(readStream);
        });
      });
    };
    ZipFile.prototype.readLocalFileHeaderPromise = function(entry, options2) {
      return new Promise((resolve, reject) => {
        this.readLocalFileHeader(entry, options2, function(err2, localFileHeader) {
          if (err2) return reject(err2);
          resolve(localFileHeader);
        });
      });
    };
    function Entry() {
    }
    Entry.prototype.getLastModDate = function(options2) {
      if (options2 == null) options2 = {};
      if (!options2.forceDosFormat) {
        for (var i2 = 0; i2 < this.extraFields.length; i2++) {
          var extraField = this.extraFields[i2];
          if (extraField.id === 21589) {
            var data = extraField.data;
            if (data.length < 5) continue;
            var flags = data[0];
            var HAS_MTIME = 1;
            if (!(flags & HAS_MTIME)) continue;
            var posixTimestamp = data.readInt32LE(1);
            return new Date(posixTimestamp * 1e3);
          } else if (extraField.id === 10) {
            var data = extraField.data;
            if (data.length !== 32) continue;
            if (data.readUInt16LE(4) !== 1) continue;
            if (data.readUInt16LE(6) !== 24) continue;
            var hundredNanoSecondsSince1601 = data.readUInt32LE(8) + 4294967296 * data.readInt32LE(12);
            var millisecondsSince1970 = hundredNanoSecondsSince1601 / 1e4 - 116444736e5;
            return new Date(millisecondsSince1970);
          }
        }
      }
      return dosDateTimeToDate(this.lastModFileDate, this.lastModFileTime, options2.timezone);
    };
    Entry.prototype.canDecodeFileData = function() {
      return !this.isEncrypted() && (this.compressionMethod === 0 || this.compressionMethod === 8);
    };
    Entry.prototype.isEncrypted = function() {
      return (this.generalPurposeBitFlag & 1) !== 0;
    };
    Entry.prototype.isCompressed = function() {
      return this.compressionMethod === 8;
    };
    function LocalFileHeader() {
    }
    function dosDateTimeToDate(date, time, timezone) {
      var day = date & 31;
      var month = (date >> 5 & 15) - 1;
      var year = (date >> 9 & 127) + 1980;
      var millisecond = 0;
      var second = (time & 31) * 2;
      var minute = time >> 5 & 63;
      var hour = time >> 11 & 31;
      if (timezone == null || timezone === "local") {
        return new Date(year, month, day, hour, minute, second, millisecond);
      } else if (timezone === "UTC") {
        return new Date(Date.UTC(year, month, day, hour, minute, second, millisecond));
      } else {
        throw new Error("unrecognized options.timezone: " + options.timezone);
      }
    }
    function getFileNameLowLevel(generalPurposeBitFlag, fileNameBuffer, extraFields, strictFileNames) {
      var fileName = null;
      for (var i2 = 0; i2 < extraFields.length; i2++) {
        var extraField = extraFields[i2];
        if (extraField.id === 28789) {
          if (extraField.data.length < 6) {
            continue;
          }
          if (extraField.data.readUInt8(0) !== 1) {
            continue;
          }
          var oldNameCrc32 = extraField.data.readUInt32LE(1);
          if (crc32(fileNameBuffer) !== oldNameCrc32) {
            continue;
          }
          fileName = decodeBuffer(extraField.data.subarray(5), true);
          break;
        }
      }
      if (fileName == null) {
        var isUtf8 = (generalPurposeBitFlag & 2048) !== 0;
        fileName = decodeBuffer(fileNameBuffer, isUtf8);
      }
      if (!strictFileNames) {
        fileName = fileName.replace(/\\/g, "/");
      }
      return fileName;
    }
    function validateFileName(fileName) {
      if (fileName.indexOf("\\") !== -1) {
        return "invalid characters in fileName: " + fileName;
      }
      if (/^[a-zA-Z]:/.test(fileName) || /^\//.test(fileName)) {
        return "absolute path: " + fileName;
      }
      if (fileName.split("/").indexOf("..") !== -1) {
        return "invalid relative path: " + fileName;
      }
      return null;
    }
    function parseExtraFields(extraFieldBuffer) {
      var extraFields = [];
      var i2 = 0;
      while (i2 < extraFieldBuffer.length - 3) {
        var headerId = extraFieldBuffer.readUInt16LE(i2 + 0);
        var dataSize = extraFieldBuffer.readUInt16LE(i2 + 2);
        var dataStart = i2 + 4;
        var dataEnd = dataStart + dataSize;
        if (dataEnd > extraFieldBuffer.length) throw new Error("extra field length exceeds extra field buffer size");
        var dataBuffer = extraFieldBuffer.subarray(dataStart, dataEnd);
        extraFields.push({
          id: headerId,
          data: dataBuffer
        });
        i2 = dataEnd;
      }
      return extraFields;
    }
    function readAndAssertNoEof(reader, buffer, offset, length, position, callback) {
      if (length === 0) {
        return setImmediate(function() {
          callback(null, newBuffer(0));
        });
      }
      reader.read(buffer, offset, length, position, function(err2, bytesRead) {
        if (err2) return callback(err2);
        if (bytesRead < length) {
          return callback(new Error("unexpected EOF"));
        }
        callback();
      });
    }
    util.inherits(AssertByteCountStream, Transform);
    function AssertByteCountStream(byteCount) {
      Transform.call(this);
      this.actualByteCount = 0;
      this.expectedByteCount = byteCount;
    }
    AssertByteCountStream.prototype._transform = function(chunk, encoding, cb) {
      this.actualByteCount += chunk.length;
      if (this.actualByteCount > this.expectedByteCount) {
        var msg = "too many bytes in the stream. expected " + this.expectedByteCount + ". got at least " + this.actualByteCount;
        return cb(new Error(msg));
      }
      cb(null, chunk);
    };
    AssertByteCountStream.prototype._flush = function(cb) {
      if (this.actualByteCount < this.expectedByteCount) {
        var msg = "not enough bytes in the stream. expected " + this.expectedByteCount + ". got only " + this.actualByteCount;
        return cb(new Error(msg));
      }
      cb();
    };
    util.inherits(RandomAccessReader, EventEmitter);
    function RandomAccessReader() {
      EventEmitter.call(this);
      this.refCount = 0;
    }
    RandomAccessReader.prototype.ref = function() {
      this.refCount += 1;
    };
    RandomAccessReader.prototype.unref = function() {
      var self = this;
      self.refCount -= 1;
      if (self.refCount > 0) return;
      if (self.refCount < 0) throw new Error("invalid unref");
      self.close(onCloseDone);
      function onCloseDone(err2) {
        if (err2) return self.emit("error", err2);
        self.emit("close");
      }
    };
    RandomAccessReader.prototype.createReadStream = function(options2) {
      if (options2 == null) options2 = {};
      var start = options2.start;
      var end = options2.end;
      if (start === end) {
        var emptyStream = new PassThrough();
        setImmediate(function() {
          emptyStream.end();
        });
        return emptyStream;
      }
      var stream = this._readStreamForRange(start, end);
      var destroyed = false;
      var refUnrefFilter = new RefUnrefFilter(this);
      stream.on("error", function(err2) {
        setImmediate(function() {
          if (!destroyed) refUnrefFilter.emit("error", err2);
        });
      });
      installDestroyFn(refUnrefFilter, function() {
        stream.unpipe(refUnrefFilter);
        refUnrefFilter.unref();
        stream.destroy();
      });
      var byteCounter = new AssertByteCountStream(end - start);
      refUnrefFilter.on("error", function(err2) {
        setImmediate(function() {
          if (!destroyed) byteCounter.emit("error", err2);
        });
      });
      installDestroyFn(byteCounter, function() {
        destroyed = true;
        refUnrefFilter.unpipe(byteCounter);
        refUnrefFilter.destroy();
      });
      return stream.pipe(refUnrefFilter).pipe(byteCounter);
    };
    RandomAccessReader.prototype._readStreamForRange = function(start, end) {
      throw new Error("not implemented");
    };
    RandomAccessReader.prototype.read = function(buffer, offset, length, position, callback) {
      var readStream = this.createReadStream({ start: position, end: position + length });
      var writeStream = new Writable();
      var written = 0;
      writeStream._write = function(chunk, encoding, cb) {
        chunk.copy(buffer, offset + written, 0, chunk.length);
        written += chunk.length;
        cb();
      };
      writeStream.on("finish", callback);
      readStream.on("error", function(error) {
        callback(error);
      });
      readStream.pipe(writeStream);
    };
    RandomAccessReader.prototype.close = function(callback) {
      setImmediate(callback);
    };
    util.inherits(RefUnrefFilter, PassThrough);
    function RefUnrefFilter(context) {
      PassThrough.call(this);
      this.context = context;
      this.context.ref();
      this.unreffedYet = false;
    }
    RefUnrefFilter.prototype._flush = function(cb) {
      this.unref();
      cb();
    };
    RefUnrefFilter.prototype.unref = function(cb) {
      if (this.unreffedYet) return;
      this.unreffedYet = true;
      this.context.unref();
    };
    var cp437 = "\0\u263A\u263B\u2665\u2666\u2663\u2660\u2022\u25D8\u25CB\u25D9\u2642\u2640\u266A\u266B\u263C\u25BA\u25C4\u2195\u203C\xB6\xA7\u25AC\u21A8\u2191\u2193\u2192\u2190\u221F\u2194\u25B2\u25BC !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~\u2302\xC7\xFC\xE9\xE2\xE4\xE0\xE5\xE7\xEA\xEB\xE8\xEF\xEE\xEC\xC4\xC5\xC9\xE6\xC6\xF4\xF6\xF2\xFB\xF9\xFF\xD6\xDC\xA2\xA3\xA5\u20A7\u0192\xE1\xED\xF3\xFA\xF1\xD1\xAA\xBA\xBF\u2310\xAC\xBD\xBC\xA1\xAB\xBB\u2591\u2592\u2593\u2502\u2524\u2561\u2562\u2556\u2555\u2563\u2551\u2557\u255D\u255C\u255B\u2510\u2514\u2534\u252C\u251C\u2500\u253C\u255E\u255F\u255A\u2554\u2569\u2566\u2560\u2550\u256C\u2567\u2568\u2564\u2565\u2559\u2558\u2552\u2553\u256B\u256A\u2518\u250C\u2588\u2584\u258C\u2590\u2580\u03B1\xDF\u0393\u03C0\u03A3\u03C3\xB5\u03C4\u03A6\u0398\u03A9\u03B4\u221E\u03C6\u03B5\u2229\u2261\xB1\u2265\u2264\u2320\u2321\xF7\u2248\xB0\u2219\xB7\u221A\u207F\xB2\u25A0\xA0";
    function decodeBuffer(buffer, isUtf8) {
      if (isUtf8) {
        return buffer.toString("utf8");
      } else {
        var result = "";
        for (var i2 = 0; i2 < buffer.length; i2++) {
          result += cp437[buffer[i2]];
        }
        return result;
      }
    }
    function readUInt64LE(buffer, offset) {
      var lower32 = buffer.readUInt32LE(offset);
      var upper32 = buffer.readUInt32LE(offset + 4);
      return upper32 * 4294967296 + lower32;
    }
    var newBuffer;
    if (typeof Buffer.allocUnsafe === "function") {
      newBuffer = function(len) {
        return Buffer.allocUnsafe(len);
      };
    } else {
      newBuffer = function(len) {
        return new Buffer(len);
      };
    }
    function installDestroyFn(stream, fn) {
      if (typeof stream.destroy === "function") {
        stream._destroy = function(err2, cb) {
          fn();
          if (cb != null) cb(err2);
        };
      } else {
        stream.destroy = fn;
      }
    }
    function defaultCallback(err2) {
      if (err2) throw err2;
    }
  }
});

// local-tex/server.mjs
var import_node_crypto = require("node:crypto");
var import_node_fs2 = require("node:fs");
var import_promises3 = require("node:fs/promises");
var import_node_http = __toESM(require("node:http"), 1);
var import_promises4 = require("node:stream/promises");

// node_modules/fflate/esm/index.mjs
var import_module = require("module");
var require2 = (0, import_module.createRequire)("/");
var Worker;
try {
  Worker = require2("worker_threads").Worker;
} catch (e) {
}
var u8 = Uint8Array;
var u16 = Uint16Array;
var i32 = Int32Array;
var fleb = new u8([
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  1,
  1,
  1,
  1,
  2,
  2,
  2,
  2,
  3,
  3,
  3,
  3,
  4,
  4,
  4,
  4,
  5,
  5,
  5,
  5,
  0,
  /* unused */
  0,
  0,
  /* impossible */
  0
]);
var fdeb = new u8([
  0,
  0,
  0,
  0,
  1,
  1,
  2,
  2,
  3,
  3,
  4,
  4,
  5,
  5,
  6,
  6,
  7,
  7,
  8,
  8,
  9,
  9,
  10,
  10,
  11,
  11,
  12,
  12,
  13,
  13,
  /* unused */
  0,
  0
]);
var clim = new u8([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]);
var freb = function(eb, start) {
  var b = new u16(31);
  for (var i2 = 0; i2 < 31; ++i2) {
    b[i2] = start += 1 << eb[i2 - 1];
  }
  var r = new i32(b[30]);
  for (var i2 = 1; i2 < 30; ++i2) {
    for (var j = b[i2]; j < b[i2 + 1]; ++j) {
      r[j] = j - b[i2] << 5 | i2;
    }
  }
  return { b, r };
};
var _a = freb(fleb, 2);
var fl = _a.b;
var revfl = _a.r;
fl[28] = 258, revfl[258] = 28;
var _b = freb(fdeb, 0);
var fd = _b.b;
var revfd = _b.r;
var rev = new u16(32768);
for (i = 0; i < 32768; ++i) {
  x = (i & 43690) >> 1 | (i & 21845) << 1;
  x = (x & 52428) >> 2 | (x & 13107) << 2;
  x = (x & 61680) >> 4 | (x & 3855) << 4;
  rev[i] = ((x & 65280) >> 8 | (x & 255) << 8) >> 1;
}
var x;
var i;
var hMap = (function(cd, mb, r) {
  var s = cd.length;
  var i2 = 0;
  var l = new u16(mb);
  for (; i2 < s; ++i2) {
    if (cd[i2])
      ++l[cd[i2] - 1];
  }
  var le = new u16(mb);
  for (i2 = 1; i2 < mb; ++i2) {
    le[i2] = le[i2 - 1] + l[i2 - 1] << 1;
  }
  var co;
  if (r) {
    co = new u16(1 << mb);
    var rvb = 15 - mb;
    for (i2 = 0; i2 < s; ++i2) {
      if (cd[i2]) {
        var sv = i2 << 4 | cd[i2];
        var r_1 = mb - cd[i2];
        var v = le[cd[i2] - 1]++ << r_1;
        for (var m = v | (1 << r_1) - 1; v <= m; ++v) {
          co[rev[v] >> rvb] = sv;
        }
      }
    }
  } else {
    co = new u16(s);
    for (i2 = 0; i2 < s; ++i2) {
      if (cd[i2]) {
        co[i2] = rev[le[cd[i2] - 1]++] >> 15 - cd[i2];
      }
    }
  }
  return co;
});
var flt = new u8(288);
for (i = 0; i < 144; ++i)
  flt[i] = 8;
var i;
for (i = 144; i < 256; ++i)
  flt[i] = 9;
var i;
for (i = 256; i < 280; ++i)
  flt[i] = 7;
var i;
for (i = 280; i < 288; ++i)
  flt[i] = 8;
var i;
var fdt = new u8(32);
for (i = 0; i < 32; ++i)
  fdt[i] = 5;
var i;
var flm = /* @__PURE__ */ hMap(flt, 9, 0);
var fdm = /* @__PURE__ */ hMap(fdt, 5, 0);
var shft = function(p) {
  return (p + 7) / 8 | 0;
};
var slc = function(v, s, e) {
  if (s == null || s < 0)
    s = 0;
  if (e == null || e > v.length)
    e = v.length;
  return new u8(v.subarray(s, e));
};
var ec = [
  "unexpected EOF",
  "invalid block type",
  "invalid length/literal",
  "invalid distance",
  "stream finished",
  "no stream handler",
  ,
  "no callback",
  "invalid UTF-8 data",
  "extra field too long",
  "date not in range 1980-2099",
  "filename too long",
  "stream finishing",
  "invalid zip data"
  // determined by unknown compression method
];
var err = function(ind, msg, nt) {
  var e = new Error(msg || ec[ind]);
  e.code = ind;
  if (Error.captureStackTrace)
    Error.captureStackTrace(e, err);
  if (!nt)
    throw e;
  return e;
};
var wbits = function(d, p, v) {
  v <<= p & 7;
  var o = p / 8 | 0;
  d[o] |= v;
  d[o + 1] |= v >> 8;
};
var wbits16 = function(d, p, v) {
  v <<= p & 7;
  var o = p / 8 | 0;
  d[o] |= v;
  d[o + 1] |= v >> 8;
  d[o + 2] |= v >> 16;
};
var hTree = function(d, mb) {
  var t = [];
  for (var i2 = 0; i2 < d.length; ++i2) {
    if (d[i2])
      t.push({ s: i2, f: d[i2] });
  }
  var s = t.length;
  var t2 = t.slice();
  if (!s)
    return { t: et, l: 0 };
  if (s == 1) {
    var v = new u8(t[0].s + 1);
    v[t[0].s] = 1;
    return { t: v, l: 1 };
  }
  t.sort(function(a, b) {
    return a.f - b.f;
  });
  t.push({ s: -1, f: 25001 });
  var l = t[0], r = t[1], i0 = 0, i1 = 1, i22 = 2;
  t[0] = { s: -1, f: l.f + r.f, l, r };
  while (i1 != s - 1) {
    l = t[t[i0].f < t[i22].f ? i0++ : i22++];
    r = t[i0 != i1 && t[i0].f < t[i22].f ? i0++ : i22++];
    t[i1++] = { s: -1, f: l.f + r.f, l, r };
  }
  var maxSym = t2[0].s;
  for (var i2 = 1; i2 < s; ++i2) {
    if (t2[i2].s > maxSym)
      maxSym = t2[i2].s;
  }
  var tr = new u16(maxSym + 1);
  var mbt = ln(t[i1 - 1], tr, 0);
  if (mbt > mb) {
    var i2 = 0, dt = 0;
    var lft = mbt - mb, cst = 1 << lft;
    t2.sort(function(a, b) {
      return tr[b.s] - tr[a.s] || a.f - b.f;
    });
    for (; i2 < s; ++i2) {
      var i2_1 = t2[i2].s;
      if (tr[i2_1] > mb) {
        dt += cst - (1 << mbt - tr[i2_1]);
        tr[i2_1] = mb;
      } else
        break;
    }
    dt >>= lft;
    while (dt > 0) {
      var i2_2 = t2[i2].s;
      if (tr[i2_2] < mb)
        dt -= 1 << mb - tr[i2_2]++ - 1;
      else
        ++i2;
    }
    for (; i2 >= 0 && dt; --i2) {
      var i2_3 = t2[i2].s;
      if (tr[i2_3] == mb) {
        --tr[i2_3];
        ++dt;
      }
    }
    mbt = mb;
  }
  return { t: new u8(tr), l: mbt };
};
var ln = function(n, l, d) {
  return n.s == -1 ? Math.max(ln(n.l, l, d + 1), ln(n.r, l, d + 1)) : l[n.s] = d;
};
var lc = function(c) {
  var s = c.length;
  while (s && !c[--s])
    ;
  var cl = new u16(++s);
  var cli = 0, cln = c[0], cls = 1;
  var w = function(v) {
    cl[cli++] = v;
  };
  for (var i2 = 1; i2 <= s; ++i2) {
    if (c[i2] == cln && i2 != s)
      ++cls;
    else {
      if (!cln && cls > 2) {
        for (; cls > 138; cls -= 138)
          w(32754);
        if (cls > 2) {
          w(cls > 10 ? cls - 11 << 5 | 28690 : cls - 3 << 5 | 12305);
          cls = 0;
        }
      } else if (cls > 3) {
        w(cln), --cls;
        for (; cls > 6; cls -= 6)
          w(8304);
        if (cls > 2)
          w(cls - 3 << 5 | 8208), cls = 0;
      }
      while (cls--)
        w(cln);
      cls = 1;
      cln = c[i2];
    }
  }
  return { c: cl.subarray(0, cli), n: s };
};
var clen = function(cf, cl) {
  var l = 0;
  for (var i2 = 0; i2 < cl.length; ++i2)
    l += cf[i2] * cl[i2];
  return l;
};
var wfblk = function(out, pos, dat) {
  var s = dat.length;
  var o = shft(pos + 2);
  out[o] = s & 255;
  out[o + 1] = s >> 8;
  out[o + 2] = out[o] ^ 255;
  out[o + 3] = out[o + 1] ^ 255;
  for (var i2 = 0; i2 < s; ++i2)
    out[o + i2 + 4] = dat[i2];
  return (o + 4 + s) * 8;
};
var wblk = function(dat, out, final, syms, lf, df, eb, li, bs, bl, p) {
  wbits(out, p++, final);
  ++lf[256];
  var _a2 = hTree(lf, 15), dlt = _a2.t, mlb = _a2.l;
  var _b2 = hTree(df, 15), ddt = _b2.t, mdb = _b2.l;
  var _c = lc(dlt), lclt = _c.c, nlc = _c.n;
  var _d = lc(ddt), lcdt = _d.c, ndc = _d.n;
  var lcfreq = new u16(19);
  for (var i2 = 0; i2 < lclt.length; ++i2)
    ++lcfreq[lclt[i2] & 31];
  for (var i2 = 0; i2 < lcdt.length; ++i2)
    ++lcfreq[lcdt[i2] & 31];
  var _e = hTree(lcfreq, 7), lct = _e.t, mlcb = _e.l;
  var nlcc = 19;
  for (; nlcc > 4 && !lct[clim[nlcc - 1]]; --nlcc)
    ;
  var flen = bl + 5 << 3;
  var ftlen = clen(lf, flt) + clen(df, fdt) + eb;
  var dtlen = clen(lf, dlt) + clen(df, ddt) + eb + 14 + 3 * nlcc + clen(lcfreq, lct) + 2 * lcfreq[16] + 3 * lcfreq[17] + 7 * lcfreq[18];
  if (bs >= 0 && flen <= ftlen && flen <= dtlen)
    return wfblk(out, p, dat.subarray(bs, bs + bl));
  var lm, ll, dm, dl;
  wbits(out, p, 1 + (dtlen < ftlen)), p += 2;
  if (dtlen < ftlen) {
    lm = hMap(dlt, mlb, 0), ll = dlt, dm = hMap(ddt, mdb, 0), dl = ddt;
    var llm = hMap(lct, mlcb, 0);
    wbits(out, p, nlc - 257);
    wbits(out, p + 5, ndc - 1);
    wbits(out, p + 10, nlcc - 4);
    p += 14;
    for (var i2 = 0; i2 < nlcc; ++i2)
      wbits(out, p + 3 * i2, lct[clim[i2]]);
    p += 3 * nlcc;
    var lcts = [lclt, lcdt];
    for (var it = 0; it < 2; ++it) {
      var clct = lcts[it];
      for (var i2 = 0; i2 < clct.length; ++i2) {
        var len = clct[i2] & 31;
        wbits(out, p, llm[len]), p += lct[len];
        if (len > 15)
          wbits(out, p, clct[i2] >> 5 & 127), p += clct[i2] >> 12;
      }
    }
  } else {
    lm = flm, ll = flt, dm = fdm, dl = fdt;
  }
  for (var i2 = 0; i2 < li; ++i2) {
    var sym = syms[i2];
    if (sym > 255) {
      var len = sym >> 18 & 31;
      wbits16(out, p, lm[len + 257]), p += ll[len + 257];
      if (len > 7)
        wbits(out, p, sym >> 23 & 31), p += fleb[len];
      var dst = sym & 31;
      wbits16(out, p, dm[dst]), p += dl[dst];
      if (dst > 3)
        wbits16(out, p, sym >> 5 & 8191), p += fdeb[dst];
    } else {
      wbits16(out, p, lm[sym]), p += ll[sym];
    }
  }
  wbits16(out, p, lm[256]);
  return p + ll[256];
};
var deo = /* @__PURE__ */ new i32([65540, 131080, 131088, 131104, 262176, 1048704, 1048832, 2114560, 2117632]);
var et = /* @__PURE__ */ new u8(0);
var dflt = function(dat, lvl, plvl, pre, post, st) {
  var s = st.z || dat.length;
  var o = new u8(pre + s + 5 * (1 + Math.ceil(s / 7e3)) + post);
  var w = o.subarray(pre, o.length - post);
  var lst = st.l;
  var pos = (st.r || 0) & 7;
  if (lvl) {
    if (pos)
      w[0] = st.r >> 3;
    var opt = deo[lvl - 1];
    var n = opt >> 13, c = opt & 8191;
    var msk_1 = (1 << plvl) - 1;
    var prev = st.p || new u16(32768), head = st.h || new u16(msk_1 + 1);
    var bs1_1 = Math.ceil(plvl / 3), bs2_1 = 2 * bs1_1;
    var hsh = function(i3) {
      return (dat[i3] ^ dat[i3 + 1] << bs1_1 ^ dat[i3 + 2] << bs2_1) & msk_1;
    };
    var syms = new i32(25e3);
    var lf = new u16(288), df = new u16(32);
    var lc_1 = 0, eb = 0, i2 = st.i || 0, li = 0, wi = st.w || 0, bs = 0;
    for (; i2 + 2 < s; ++i2) {
      var hv = hsh(i2);
      var imod = i2 & 32767, pimod = head[hv];
      prev[imod] = pimod;
      head[hv] = imod;
      if (wi <= i2) {
        var rem = s - i2;
        if ((lc_1 > 7e3 || li > 24576) && (rem > 423 || !lst)) {
          pos = wblk(dat, w, 0, syms, lf, df, eb, li, bs, i2 - bs, pos);
          li = lc_1 = eb = 0, bs = i2;
          for (var j = 0; j < 286; ++j)
            lf[j] = 0;
          for (var j = 0; j < 30; ++j)
            df[j] = 0;
        }
        var l = 2, d = 0, ch_1 = c, dif = imod - pimod & 32767;
        if (rem > 2 && hv == hsh(i2 - dif)) {
          var maxn = Math.min(n, rem) - 1;
          var maxd = Math.min(32767, i2);
          var ml = Math.min(258, rem);
          while (dif <= maxd && --ch_1 && imod != pimod) {
            if (dat[i2 + l] == dat[i2 + l - dif]) {
              var nl = 0;
              for (; nl < ml && dat[i2 + nl] == dat[i2 + nl - dif]; ++nl)
                ;
              if (nl > l) {
                l = nl, d = dif;
                if (nl > maxn)
                  break;
                var mmd = Math.min(dif, nl - 2);
                var md = 0;
                for (var j = 0; j < mmd; ++j) {
                  var ti = i2 - dif + j & 32767;
                  var pti = prev[ti];
                  var cd = ti - pti & 32767;
                  if (cd > md)
                    md = cd, pimod = ti;
                }
              }
            }
            imod = pimod, pimod = prev[imod];
            dif += imod - pimod & 32767;
          }
        }
        if (d) {
          syms[li++] = 268435456 | revfl[l] << 18 | revfd[d];
          var lin = revfl[l] & 31, din = revfd[d] & 31;
          eb += fleb[lin] + fdeb[din];
          ++lf[257 + lin];
          ++df[din];
          wi = i2 + l;
          ++lc_1;
        } else {
          syms[li++] = dat[i2];
          ++lf[dat[i2]];
        }
      }
    }
    for (i2 = Math.max(i2, wi); i2 < s; ++i2) {
      syms[li++] = dat[i2];
      ++lf[dat[i2]];
    }
    pos = wblk(dat, w, lst, syms, lf, df, eb, li, bs, i2 - bs, pos);
    if (!lst) {
      st.r = pos & 7 | w[pos / 8 | 0] << 3;
      pos -= 7;
      st.h = head, st.p = prev, st.i = i2, st.w = wi;
    }
  } else {
    for (var i2 = st.w || 0; i2 < s + lst; i2 += 65535) {
      var e = i2 + 65535;
      if (e >= s) {
        w[pos / 8 | 0] = lst;
        e = s;
      }
      pos = wfblk(w, pos + 1, dat.subarray(i2, e));
    }
    st.i = s;
  }
  return slc(o, 0, pre + shft(pos) + post);
};
var crct = /* @__PURE__ */ (function() {
  var t = new Int32Array(256);
  for (var i2 = 0; i2 < 256; ++i2) {
    var c = i2, k = 9;
    while (--k)
      c = (c & 1 && -306674912) ^ c >>> 1;
    t[i2] = c;
  }
  return t;
})();
var crc = function() {
  var c = -1;
  return {
    p: function(d) {
      var cr = c;
      for (var i2 = 0; i2 < d.length; ++i2)
        cr = crct[cr & 255 ^ d[i2]] ^ cr >>> 8;
      c = cr;
    },
    d: function() {
      return ~c;
    }
  };
};
var dopt = function(dat, opt, pre, post, st) {
  if (!st) {
    st = { l: 1 };
    if (opt.dictionary) {
      var dict = opt.dictionary.subarray(-32768);
      var newDat = new u8(dict.length + dat.length);
      newDat.set(dict);
      newDat.set(dat, dict.length);
      dat = newDat;
      st.w = dict.length;
    }
  }
  return dflt(dat, opt.level == null ? 6 : opt.level, opt.mem == null ? st.l ? Math.ceil(Math.max(8, Math.min(13, Math.log(dat.length))) * 1.5) : 20 : 12 + opt.mem, pre, post, st);
};
var mrg = function(a, b) {
  var o = {};
  for (var k in a)
    o[k] = a[k];
  for (var k in b)
    o[k] = b[k];
  return o;
};
var wbytes = function(d, b, v) {
  for (; v; ++b)
    d[b] = v, v >>>= 8;
};
function deflateSync(data, opts) {
  return dopt(data, opts || {}, 0, 0);
}
var fltn = function(d, p, t, o) {
  for (var k in d) {
    var val = d[k], n = p + k, op = o;
    if (Array.isArray(val))
      op = mrg(o, val[1]), val = val[0];
    if (val instanceof u8)
      t[n] = [val, op];
    else {
      t[n += "/"] = [new u8(0), op];
      fltn(val, n, t, o);
    }
  }
};
var te = typeof TextEncoder != "undefined" && /* @__PURE__ */ new TextEncoder();
var td = typeof TextDecoder != "undefined" && /* @__PURE__ */ new TextDecoder();
var tds = 0;
try {
  td.decode(et, { stream: true });
  tds = 1;
} catch (e) {
}
function strToU8(str, latin1) {
  if (latin1) {
    var ar_1 = new u8(str.length);
    for (var i2 = 0; i2 < str.length; ++i2)
      ar_1[i2] = str.charCodeAt(i2);
    return ar_1;
  }
  if (te)
    return te.encode(str);
  var l = str.length;
  var ar = new u8(str.length + (str.length >> 1));
  var ai = 0;
  var w = function(v) {
    ar[ai++] = v;
  };
  for (var i2 = 0; i2 < l; ++i2) {
    if (ai + 5 > ar.length) {
      var n = new u8(ai + 8 + (l - i2 << 1));
      n.set(ar);
      ar = n;
    }
    var c = str.charCodeAt(i2);
    if (c < 128 || latin1)
      w(c);
    else if (c < 2048)
      w(192 | c >> 6), w(128 | c & 63);
    else if (c > 55295 && c < 57344)
      c = 65536 + (c & 1023 << 10) | str.charCodeAt(++i2) & 1023, w(240 | c >> 18), w(128 | c >> 12 & 63), w(128 | c >> 6 & 63), w(128 | c & 63);
    else
      w(224 | c >> 12), w(128 | c >> 6 & 63), w(128 | c & 63);
  }
  return slc(ar, 0, ai);
}
var exfl = function(ex) {
  var le = 0;
  if (ex) {
    for (var k in ex) {
      var l = ex[k].length;
      if (l > 65535)
        err(9);
      le += l + 4;
    }
  }
  return le;
};
var wzh = function(d, b, f, fn, u, c, ce, co) {
  var fl2 = fn.length, ex = f.extra, col = co && co.length;
  var exl = exfl(ex);
  wbytes(d, b, ce != null ? 33639248 : 67324752), b += 4;
  if (ce != null)
    d[b++] = 20, d[b++] = f.os;
  d[b] = 20, b += 2;
  d[b++] = f.flag << 1 | (c < 0 && 8), d[b++] = u && 8;
  d[b++] = f.compression & 255, d[b++] = f.compression >> 8;
  var dt = new Date(f.mtime == null ? Date.now() : f.mtime), y = dt.getFullYear() - 1980;
  if (y < 0 || y > 119)
    err(10);
  wbytes(d, b, y << 25 | dt.getMonth() + 1 << 21 | dt.getDate() << 16 | dt.getHours() << 11 | dt.getMinutes() << 5 | dt.getSeconds() >> 1), b += 4;
  if (c != -1) {
    wbytes(d, b, f.crc);
    wbytes(d, b + 4, c < 0 ? -c - 2 : c);
    wbytes(d, b + 8, f.size);
  }
  wbytes(d, b + 12, fl2);
  wbytes(d, b + 14, exl), b += 16;
  if (ce != null) {
    wbytes(d, b, col);
    wbytes(d, b + 6, f.attrs);
    wbytes(d, b + 10, ce), b += 14;
  }
  d.set(fn, b);
  b += fl2;
  if (exl) {
    for (var k in ex) {
      var exf = ex[k], l = exf.length;
      wbytes(d, b, +k);
      wbytes(d, b + 2, l);
      d.set(exf, b + 4), b += 4 + l;
    }
  }
  if (col)
    d.set(co, b), b += col;
  return b;
};
var wzf = function(o, b, c, d, e) {
  wbytes(o, b, 101010256);
  wbytes(o, b + 8, c);
  wbytes(o, b + 10, c);
  wbytes(o, b + 12, d);
  wbytes(o, b + 16, e);
};
function zipSync(data, opts) {
  if (!opts)
    opts = {};
  var r = {};
  var files = [];
  fltn(data, "", r, opts);
  var o = 0;
  var tot = 0;
  for (var fn in r) {
    var _a2 = r[fn], file = _a2[0], p = _a2[1];
    var compression = p.level == 0 ? 0 : 8;
    var f = strToU8(fn), s = f.length;
    var com = p.comment, m = com && strToU8(com), ms = m && m.length;
    var exl = exfl(p.extra);
    if (s > 65535)
      err(11);
    var d = compression ? deflateSync(file, p) : file, l = d.length;
    var c = crc();
    c.p(file);
    files.push(mrg(p, {
      size: file.length,
      crc: c.d(),
      c: d,
      f,
      m,
      u: s != fn.length || m && com.length != ms,
      o,
      compression
    }));
    o += 30 + s + exl + l;
    tot += 76 + 2 * (s + exl) + (ms || 0) + l;
  }
  var out = new u8(tot + 22), oe = o, cdl = tot - o;
  for (var i2 = 0; i2 < files.length; ++i2) {
    var f = files[i2];
    wzh(out, f.o, f, f.f, f.u, f.c.length);
    var badd = 30 + f.f.length + exfl(f.extra);
    out.set(f.c, f.o + badd);
    wzh(out, o, f, f.f, f.u, f.c.length, f.o, f.m), o += 16 + badd + (f.m ? f.m.length : 0);
  }
  wzf(out, o, files.length, cdl, oe);
  return out;
}

// local-tex/compile.mjs
var import_node_child_process = require("node:child_process");
var import_node_fs = require("node:fs");
var import_promises = require("node:fs/promises");
var import_node_os = __toESM(require("node:os"), 1);
var import_node_path = __toESM(require("node:path"), 1);
var import_promises2 = require("node:stream/promises");
var import_yauzl = __toESM(require_yauzl(), 1);
var windows = process.platform === "win32";
var engines = { pdflatex: "-pdf", xelatex: "-pdfxe", latex: "-pdfdvi", lualatex: "-pdflua" };
var maximumExtractedSize = 512 * 1024 * 1024;
var maximumPdfSize = 256 * 1024 * 1024;
var CompileError = class extends Error {
  constructor(message, { status = 422, log, choices, compileStatus = "failure" } = {}) {
    super(message);
    this.status = status;
    this.log = log;
    this.choices = choices;
    this.compileStatus = compileStatus;
  }
};
async function extractProject(archive, folder) {
  const names = [];
  let totalSize = 0;
  let zip;
  try {
    zip = await import_yauzl.default.fromBufferPromise(archive, { strictFileNames: true, validateEntrySizes: true });
    if (zip.entryCount > 1e4) throw new CompileError("\u9879\u76EE ZIP \u4E2D\u7684\u6587\u4EF6\u8FC7\u591A\u3002");
    for await (const entry of zip.eachEntry()) {
      const { fileName } = entry;
      const parts = fileName.replace(/\/$/, "").split("/");
      if (parts.some((part) => /[<>:"|?*\x00-\x1f]|[ .]$/.test(part) || !part || /^(?:CON|PRN|AUX|NUL|COM[0-9¹²³]|LPT[0-9¹²³])(?:\.|$)/i.test(part))) {
        throw new CompileError("\u9879\u76EE ZIP \u5305\u542B\u65E0\u6CD5\u5B89\u5168\u89E3\u538B\u7684\u6587\u4EF6\u540D\u3002");
      }
      const mode = entry.externalFileAttributes >>> 16 & 61440;
      if (mode && mode !== 32768 && mode !== 16384) throw new CompileError("\u9879\u76EE ZIP \u542B\u6709\u7B26\u53F7\u94FE\u63A5\u6216\u7279\u6B8A\u6587\u4EF6\u3002");
      totalSize += entry.uncompressedSize;
      if (totalSize > maximumExtractedSize) throw new CompileError("\u9879\u76EE\u89E3\u538B\u540E\u8D85\u8FC7 512 MB\u3002");
      if (fileName.endsWith("/") || /\.(?:exe|com|cmd|bat|dll|so|dylib)$/i.test(fileName)) continue;
      const destination = import_node_path.default.join(folder, ...parts);
      await (0, import_promises.mkdir)(import_node_path.default.dirname(destination), { recursive: true });
      await (0, import_promises2.pipeline)(await zip.openReadStreamPromise(entry), (0, import_node_fs.createWriteStream)(destination, { flags: "wx" }));
      names.push(fileName);
    }
    return names;
  } catch (error) {
    if (error instanceof CompileError) throw error;
    throw new CompileError("\u65E0\u6CD5\u89E3\u538B\u9879\u76EE ZIP\uFF0C\u8BF7\u786E\u8BA4\u5F52\u6863\u5B8C\u6574\u4E14\u6587\u4EF6\u540D\u6CA1\u6709\u51B2\u7A81\u3002");
  } finally {
    zip?.close();
  }
}
async function selectMain(folder, names, requested) {
  const texFiles = names.filter((name) => /\.(?:tex|ltx)$/i.test(name)).sort();
  if (!texFiles.length) throw new CompileError("\u9879\u76EE ZIP \u4E2D\u6CA1\u6709 .tex \u6216 .ltx \u6587\u4EF6\u3002");
  if (requested && !texFiles.includes(requested)) {
    throw new CompileError("\u627E\u4E0D\u5230\u6307\u5B9A\u7684\u4E3B\u6587\u4EF6\uFF0C\u8BF7\u4ECE\u9879\u76EE\u4E2D\u7684 TeX \u6587\u4EF6\u9009\u62E9\u3002", { choices: texFiles });
  }
  let file = requested;
  if (!file) {
    const candidates = [];
    for (const name of texFiles) {
      const header2 = await readHeader(import_node_path.default.join(folder, name));
      if (/\\documentclass\b/.test(header2.replace(/(?<!\\)%[^\r\n]*/g, ""))) candidates.push(name);
    }
    const possible = candidates.length ? candidates : texFiles;
    file = possible.find((name) => /^main\.tex$/i.test(name)) ?? (possible.length === 1 ? possible[0] : "");
    if (!file) throw new CompileError("\u9879\u76EE\u5305\u542B\u591A\u4E2A\u53EF\u80FD\u7684\u4E3B\u6587\u4EF6\uFF0C\u8BF7\u9009\u62E9\u540E\u91CD\u65B0\u7F16\u8BD1\u3002", { choices: possible });
  }
  if (/[%!'"]/.test(file)) throw new CompileError("\u4E3B\u6587\u4EF6\u8DEF\u5F84\u4E0D\u80FD\u5305\u542B %\u3001! \u6216\u5F15\u53F7\u3002");
  const header = await readHeader(import_node_path.default.join(folder, file));
  const program = /^\s*%\s*!\s*TeX\s+(?:program|TS-program)\s*=\s*(pdf(?:latex)|xelatex|lualatex|latex)\b/im.exec(header)?.[1];
  const needsXeTeX = /\\(?:usepackage|RequirePackage)(?:\[[^\]]*\])?\s*\{[^}]*\b(?:fontspec|xeCJK|unicode-math)\b/.test(
    header.replace(/(?<!\\)%[^\r\n]*/g, "")
  );
  return { file, engine: program?.toLowerCase() ?? (needsXeTeX ? "xelatex" : "pdflatex") };
}
async function readHeader(file) {
  const handle = await (0, import_promises.open)(file, "r");
  try {
    const bytes = Buffer.alloc(32 * 1024);
    const { bytesRead } = await handle.read(bytes, 0, bytes.length, 0);
    return bytes.toString("utf8", 0, bytesRead);
  } finally {
    await handle.close();
  }
}
async function executable(directories, name) {
  for (const directory of directories) {
    const file = import_node_path.default.join(directory, name + (windows ? ".exe" : ""));
    try {
      await (0, import_promises.access)(file, import_node_fs.constants.X_OK);
      return file;
    } catch {
    }
  }
}
async function findTeX() {
  const env = { ...process.env };
  const key = Object.keys(env).find((name) => name.toUpperCase() === "PATH") ?? "PATH";
  const directories = (env[key] ?? "").split(import_node_path.default.delimiter).map((dir2) => dir2.replace(/^"|"$/g, "")).filter((dir2) => import_node_path.default.isAbsolute(dir2));
  let binary = await executable(directories, "latexmk");
  if (!binary) {
    if (windows) {
      const drive = (process.env.SystemDrive || "C:") + "\\";
      for (const root of [import_node_path.default.join(drive, "texlive"), import_node_path.default.join(import_node_os.default.homedir(), "texlive")]) {
        const versions = (await (0, import_promises.readdir)(root).catch(() => [])).filter((name) => /^\d{4}$/.test(name)).sort().reverse();
        for (const version of versions) {
          for (const platform of ["windows", "win32"]) directories.push(import_node_path.default.join(root, version, "bin", platform));
        }
      }
      for (const root of [
        process.env.ProgramFiles,
        process.env["ProgramFiles(x86)"],
        process.env.LOCALAPPDATA && import_node_path.default.join(process.env.LOCALAPPDATA, "Programs")
      ].filter(Boolean)) {
        directories.push(import_node_path.default.join(root, "MiKTeX", "miktex", "bin", "x64"), import_node_path.default.join(root, "MiKTeX", "miktex", "bin"));
      }
    } else {
      directories.push("/Library/TeX/texbin", "/usr/local/bin", "/usr/bin");
    }
    binary = await executable(directories, "latexmk");
  }
  if (!binary) throw new CompileError("\u6CA1\u6709\u627E\u5230\u672C\u673A latexmk\u3002\u8BF7\u68C0\u67E5 TeX \u5B89\u88C5\uFF0C\u6216\u5C06\u5176 bin \u76EE\u5F55\u52A0\u5165 PATH\u3002");
  const dir = import_node_path.default.dirname(binary);
  const search = [dir, ...directories.filter((entry) => entry !== dir)];
  env[key] = search.join(import_node_path.default.delimiter);
  for (const key2 of Object.keys(env)) {
    if (/^SYNCTEX_(?:VIEWER|EDITOR)$/i.test(key2)) delete env[key2];
  }
  return { binary, sync: await executable(search, "synctex"), env, directory: dir };
}
function runLatexmk(binary, args, cwd, env, signal) {
  return new Promise((resolve, reject) => {
    signal?.throwIfAborted();
    const child = (0, import_node_child_process.spawn)(binary, args, {
      cwd,
      env,
      detached: !windows,
      windowsHide: true,
      stdio: ["ignore", "pipe", "pipe"]
    });
    let log = "";
    let timedOut = false;
    let killing;
    const capture = (stream) => stream.setEncoding("utf8").on("data", (text) => {
      log = (log + text).slice(-64e3);
    });
    capture(child.stdout);
    capture(child.stderr);
    function stop() {
      if (!child.pid || child.exitCode !== null || child.signalCode || killing) return;
      if (windows) {
        killing = new Promise((done) => (0, import_node_child_process.execFile)(
          import_node_path.default.join(process.env.SystemRoot || "C:\\Windows", "System32", "taskkill.exe"),
          ["/PID", String(child.pid), "/T", "/F"],
          { windowsHide: true, timeout: 5e3 },
          () => {
            if (child.exitCode === null) child.kill();
            done();
          }
        ));
      } else {
        try {
          process.kill(-child.pid, "SIGKILL");
        } catch {
          child.kill();
        }
      }
    }
    const deadline = setTimeout(() => {
      timedOut = true;
      stop();
    }, 8 * 60 * 1e3);
    signal?.addEventListener("abort", stop, { once: true });
    function finish() {
      clearTimeout(deadline);
      signal?.removeEventListener("abort", stop);
    }
    child.once("error", (error) => {
      finish();
      reject(new CompileError("\u65E0\u6CD5\u542F\u52A8 latexmk\u3002", { log: error.message }));
    });
    child.once("close", async (code) => {
      finish();
      await killing;
      if (signal?.aborted) reject(new CompileError("\u5DF2\u505C\u6B62\u672C\u5730\u7F16\u8BD1\u3002", { compileStatus: "terminated" }));
      else if (timedOut) reject(new CompileError("\u672C\u5730\u7F16\u8BD1\u8D85\u8FC7 8 \u5206\u949F\uFF0C\u5DF2\u505C\u6B62\u3002", { log, compileStatus: "timedout" }));
      else resolve({ code, log });
    });
  });
}
async function removeBuild(workspace) {
  if (import_node_path.default.dirname(workspace) === import_node_path.default.resolve(import_node_os.default.tmpdir()) && import_node_path.default.basename(workspace).startsWith("overleaf-local-tex-")) {
    await (0, import_promises.rm)(workspace, { recursive: true, force: true, maxRetries: 4, retryDelay: 100 });
  }
}
async function buildFiles(output) {
  const outputFiles = /* @__PURE__ */ new Map();
  for (const entry of await (0, import_promises.readdir)(output, { withFileTypes: true, recursive: true })) {
    if (!entry.isFile()) continue;
    const file = import_node_path.default.join(entry.parentPath, entry.name);
    const name = import_node_path.default.relative(output, file).split(import_node_path.default.sep).join("/");
    const { size } = await (0, import_promises.stat)(file);
    outputFiles.set(name, { file, size, type: name.endsWith(".synctex.gz") ? "synctex.gz" : import_node_path.default.extname(name).slice(1) });
  }
  return outputFiles;
}
async function readPdf(file) {
  const handle = await (0, import_promises.open)(file, "r").catch(() => null);
  if (!handle) return null;
  try {
    const { size } = await handle.stat();
    if (size < 5 || size > maximumPdfSize) throw new CompileError("\u751F\u6210\u7684 PDF \u4E3A\u7A7A\u6216\u8D85\u8FC7 256 MB\u3002");
    const pdf = await handle.readFile();
    if (pdf.subarray(0, 5).toString("ascii") !== "%PDF-") throw new CompileError("\u672C\u5730 TeX \u7684\u8F93\u51FA\u4E0D\u662F\u6709\u6548\u7684 PDF\u3002");
    return pdf;
  } finally {
    await handle.close();
  }
}
async function compileProject(archive, { main, engine, draft = false, stopOnFirstError = true, keepBuild = false, signal }) {
  if (engine !== "auto" && !Object.hasOwn(engines, engine)) {
    throw new CompileError("\u672A\u77E5\u7684\u7F16\u8BD1\u5668\u3002", { status: 400 });
  }
  const { binary, sync, env } = await findTeX();
  const temp = import_node_path.default.resolve(import_node_os.default.tmpdir());
  const workspace = await (0, import_promises.mkdtemp)(import_node_path.default.join(temp, "overleaf-local-tex-"));
  let retained = false;
  try {
    const source = import_node_path.default.join(workspace, "source");
    await (0, import_promises.mkdir)(source);
    const names = await extractProject(archive, source);
    const selection = await selectMain(source, names, main);
    engine = engine === "auto" ? selection.engine : engine;
    const cwd = keepBuild ? import_node_path.default.dirname(import_node_path.default.join(source, selection.file)) : source;
    const output = await (0, import_promises.mkdtemp)(import_node_path.default.join(cwd, "ols-output-"));
    const args = [
      "-norc",
      engines[engine],
      "-cd-",
      "-bibfudge-",
      "-interaction=nonstopmode",
      "-file-line-error",
      stopOnFirstError ? "-halt-on-error" : "-f",
      "-latexoption=-no-shell-escape",
      "-synctex=1",
      "-jobname=output",
      "-outdir=" + import_node_path.default.basename(output)
    ];
    if (engine === "latex") args.push("-e", "$dvipdf = q/dvipdfmx %O -o %D %S/;");
    if (engine === "lualatex") args.push("-latexoption=--safer", "-latexoption=--nosocket");
    let entry = "./" + import_node_path.default.relative(cwd, import_node_path.default.join(source, selection.file)).split(import_node_path.default.sep).join("/");
    if (draft) {
      const wrapper = import_node_path.default.join(output, "ols-draft.tex");
      await (0, import_promises.writeFile)(wrapper, '\\PassOptionsToPackage{draft}{graphicx}\\PassOptionsToPackage{draft}{graphics}\n\\input{"' + entry + '"}\n');
      entry = "./" + import_node_path.default.relative(cwd, wrapper).split(import_node_path.default.sep).join("/");
    }
    const { code, log } = await runLatexmk(binary, [...args, entry], cwd, {
      ...env,
      openin_any: "p",
      openout_any: "p",
      shell_escape: "f",
      NoDefaultCurrentDirectoryInExePath: "1"
    }, signal);
    const pdfPath = import_node_path.default.join(output, "output.pdf");
    const pdf = code === 0 || !stopOnFirstError ? await readPdf(pdfPath) : null;
    if (keepBuild) {
      const files = await buildFiles(output);
      files.delete("ols-draft.tex");
      if (!pdf) files.delete("output.pdf");
      if (!files.has("output.log")) {
        const file = import_node_path.default.join(output, "output.log");
        const text = "! \u672C\u5730 TeX \u7F16\u8BD1\u5931\u8D25\u3002\n" + log;
        await (0, import_promises.writeFile)(file, text);
        files.set("output.log", { file, type: "log", size: Buffer.byteLength(text) });
      } else if (!pdf && engine === "lualatex") {
        const { file } = files.get("output.log");
        await (0, import_promises.appendFile)(file, "\n! \u672C\u5730 LuaLaTeX \u4EE5\u53D7\u9650\u6A21\u5F0F\u8FD0\u884C\u3002\u9700\u8981\u5B8C\u6574 Lua \u529F\u80FD\u7684\u9879\u76EE\u53EF\u5207\u56DE\u4E91\u7AEF\u7F16\u8BD1\u3002\n");
        files.get("output.log").size = (await (0, import_promises.stat)(file)).size;
      }
      const status = pdf ? "success" : stopOnFirstError && code !== 0 ? "stopped-on-first-error" : "failure";
      retained = true;
      return { status, files, main: selection.file, engine, workspace, source, cwd, names: new Set(names), pdfPath, sync, env };
    }
    if (!pdf) throw new CompileError(code === 0 ? "\u672C\u5730 TeX \u6CA1\u6709\u751F\u6210 PDF\u3002" : "\u672C\u5730 TeX \u7F16\u8BD1\u5931\u8D25\uFF0C\u8BF7\u67E5\u770B\u65E5\u5FD7\u3002", { log });
    return { pdf, main: selection.file, engine };
  } finally {
    if (!retained) await removeBuild(workspace);
  }
}

// local-tex/synctex.mjs
var import_node_child_process2 = require("node:child_process");
var import_node_path2 = __toESM(require("node:path"), 1);
var import_node_util = require("node:util");
var exec = (0, import_node_util.promisify)(import_node_child_process2.execFile);
var fields = { Page: "page", h: "h", v: "v", W: "width", H: "height", Line: "line", Column: "column" };
var slash = (file) => file.replaceAll("\\", "/");
function parse(output) {
  const records = [];
  let record;
  for (const line of output.split(/\r?\n/)) {
    const colon = line.indexOf(":");
    if (colon < 0) continue;
    const name = line.slice(0, colon);
    const value = line.slice(colon + 1).trim();
    if (name === "Output" || name === "SyncTeX result begin") {
      if (record && Object.keys(record).length) records.push(record);
      record = {};
    } else if (record && name === "Input") {
      record.file = value;
    } else if (record && Object.hasOwn(fields, name) && Number.isFinite(Number(value))) {
      if (name === "Page" && record.page !== void 0) {
        records.push(record);
        record = {};
      }
      record[fields[name]] = Number(value);
    }
  }
  if (record && Object.keys(record).length) records.push(record);
  return records;
}
function sourceName(build, value, relativeTo = build.source) {
  if (!value) return null;
  const relative = slash(import_node_path2.default.relative(build.source, import_node_path2.default.resolve(relativeTo, value)));
  const candidate = import_node_path2.default.posix.normalize(relative);
  if (build.names.has(candidate)) return candidate;
  if (process.platform === "win32") {
    const lower = candidate.toLowerCase();
    return [...build.names].find((name) => name.toLowerCase() === lower) ?? null;
  }
  return null;
}
async function syncBuild(build, direction, params) {
  const result = direction === "code" ? { pdf: [] } : { code: [] };
  if (!build.sync || build.status !== "success") return result;
  const pdf = slash(import_node_path2.default.relative(build.cwd, build.pdfPath));
  const positive = (key) => /^\d{1,8}$/.test(params.get(key) ?? "") ? Number(params.get(key)) : null;
  const numeric = (key) => /^-?\d{1,8}(?:\.\d{1,8})?$/.test(params.get(key) ?? "") ? Number(params.get(key)) : null;
  let args;
  if (direction === "code") {
    const requested = params.get("file")?.replace(/^\/+/, "");
    const name = sourceName(build, requested);
    const line = positive("line"), column = positive("column");
    if (!name || !line || column === null) return result;
    const relative = slash(import_node_path2.default.relative(build.cwd, import_node_path2.default.join(build.source, name)));
    const input = relative.startsWith("../") ? relative : "./" + relative;
    args = ["view", "-i", line + ":" + column + ":" + input, "-o", pdf];
  } else {
    const page = positive("page"), h = numeric("h"), v = numeric("v");
    if (!page || h === null || v === null) return result;
    args = ["edit", "-o", page + ":" + h + ":" + v + ":" + pdf];
  }
  let records;
  try {
    const { stdout } = await exec(build.sync, args, {
      cwd: build.cwd,
      env: build.env,
      windowsHide: true,
      timeout: 5e3,
      maxBuffer: 1024 * 1024
    });
    records = parse(stdout);
  } catch {
    return result;
  }
  if (direction === "code") {
    const locations = /* @__PURE__ */ new Map();
    for (const row of records) {
      const { page, h, v, width, height } = row;
      if (Number.isInteger(page) && [h, v, width, height].every(Number.isFinite)) {
        locations.set([page, h, v, width, height].join(":"), { page, h, v, width, height });
      }
    }
    result.pdf = [...locations.values()];
  } else {
    result.code = records.map((row) => ({
      file: sourceName(build, row.file, build.cwd),
      line: row.line,
      column: row.column
    })).filter((row) => row.file && Number.isInteger(row.line));
  }
  return result;
}

// src/local-tex-protocol.js
var localTexOrigin = "http://127.0.0.1:8766";
var maxProjectZip = 128 * 1024 * 1024;
var localBridgeVersion = "2";
var isLocalBuild = (id) => /^ols-[a-f\d-]{36}$/.test(id ?? "");
function isOverleafOrigin(origin) {
  return origin === "https://www.overleaf.com" || origin === "https://overleaf.com" || origin === "https://cn.overleaf.com";
}

// local-tex/server.mjs
var { hostname, host, port } = new URL(localTexOrigin);
var token = (0, import_node_crypto.randomBytes)(32).toString("hex");
var tokenBytes = Buffer.from(token);
var assets = {
  "/": ["text/html; charset=utf-8", '<!doctype html>\n<html lang="zh-CN">\n<head>\n    <meta charset="utf-8">\n    <meta name="viewport" content="width=device-width, initial-scale=1">\n    <meta name="ols-token" content="@@TOKEN@@">\n    <title>Overleaf \u672C\u5730 TeX \u7F16\u8BD1</title>\n    <link rel="stylesheet" href="/style.css">\n    <script src="/app.js" defer></script>\n</head>\n<body>\n    <main>\n        <h1>Overleaf \u672C\u5730 TeX \u7F16\u8BD1</h1>\n        <form id="compile-form">\n            <label>\u9879\u76EE ZIP <input id="archive" type="file" accept=".zip,application/zip"></label>\n            <label>\u4E3B\u6587\u4EF6 <input id="main" list="main-options" placeholder="\u81EA\u52A8\u8BC6\u522B" spellcheck="false"></label>\n            <datalist id="main-options"></datalist>\n            <label>\u7F16\u8BD1\u5668\n                <select id="engine">\n                    <option value="auto">\u81EA\u52A8</option>\n                    <option value="pdflatex">pdfLaTeX</option>\n                    <option value="xelatex">XeLaTeX</option>\n                </select>\n            </label>\n            <button id="compile" disabled>\u7F16\u8BD1</button>\n        </form>\n        <p id="status" role="status">\u4ECE Overleaf \u9879\u76EE\u9875\u70B9\u51FB\u300C\u672C\u5730\u7F16\u8BD1\u300D\uFF0C\u6216\u5728\u8FD9\u91CC\u9009\u62E9\u9879\u76EE ZIP\u3002</p>\n        <details id="log-container" hidden>\n            <summary>\u7F16\u8BD1\u65E5\u5FD7</summary>\n            <pre id="log"></pre>\n        </details>\n        <section id="result" aria-label="\u672C\u5730\u7F16\u8BD1\u7ED3\u679C" hidden>\n            <a id="download" download="output.pdf">\u4E0B\u8F7D PDF</a>\n            <iframe id="pdf" title="\u672C\u5730\u7F16\u8BD1\u7684 PDF"></iframe>\n        </section>\n    </main>\n</body>\n</html>\n'.replace("@@TOKEN@@", token)],
  "/style.css": ["text/css; charset=utf-8", ":root {\n    font: 15px/1.5 system-ui, sans-serif;\n    color-scheme: light dark;\n    color: light-dark(#182522, #e2ebe8);\n    background: light-dark(#f4f7f6, #172220);\n}\n\nbody { margin: 0; }\nmain { max-width: 1300px; margin: auto; padding: 24px clamp(16px, 4vw, 52px); }\nh1 { margin: 0 0 18px; font-size: clamp(23px, 3vw, 29px); }\nform { display: flex; flex-wrap: wrap; gap: 12px 18px; align-items: end; }\nlabel { display: grid; gap: 5px; font-weight: 600; }\ninput, select, button { box-sizing: border-box; min-height: 36px; font: inherit; }\ninput:not([type=file]), select {\n    padding: 6px 10px;\n    border: 1px solid light-dark(#8a9f96, #668278);\n    border-radius: 5px;\n}\ninput[type=file] { max-width: min(270px, 80vw); }\nbutton { border: 0; border-radius: 5px; padding: 6px 22px; color: #fff; background: #18674c; cursor: pointer; }\nbutton:disabled { opacity: .6; cursor: default; }\n#status { color: light-dark(#3b5e51, #afd3c5); }\n#status[data-error] { color: light-dark(#a02c20, #ffad9d); }\nsummary { cursor: pointer; }\npre { white-space: pre-wrap; overflow-wrap: anywhere; max-height: 270px; overflow: auto; }\n#result:not([hidden]) { display: grid; gap: 8px; }\na { color: light-dark(#165e49, #9ccdbb); width: fit-content; }\niframe {\n    box-sizing: border-box;\n    width: 100%;\n    height: max(62vh, 330px);\n    border: 1px solid light-dark(#b7c9c1, #465f56);\n    border-radius: 6px;\n    background: white;\n}\n"],
  "/app.js": ["text/javascript; charset=utf-8", `(() => {
  // src/local-tex-protocol.js
  var maxProjectZip = 128 * 1024 * 1024;
  var localTexReady = "ols-local-tex:ready";
  var localTexProject = "ols-local-tex:project";
  function isOverleafOrigin(origin2) {
    return origin2 === "https://www.overleaf.com" || origin2 === "https://overleaf.com" || origin2 === "https://cn.overleaf.com";
  }

  // local-tex/app.js
  var field = (id) => document.getElementById(id);
  var [form, picker, main, engine, compile, status, log, logContainer, result, download, pdf] = ["compile-form", "archive", "main", "engine", "compile", "status", "log", "log-container", "result", "download", "pdf"].map(field);
  var token = document.querySelector('meta[name="ols-token"]').content;
  var fragment = new URLSearchParams(location.hash.slice(1));
  var session = fragment.get("session");
  var origin = fragment.get("origin");
  var archive;
  var projectKey;
  var pdfUrl;
  var running;
  function tell(message, error = false) {
    status.textContent = message;
    status.toggleAttribute("data-error", error);
  }
  picker.addEventListener("change", () => {
    archive = picker.files[0];
    projectKey = void 0;
    main.value = "";
    engine.value = "auto";
    field("main-options").replaceChildren();
    main.placeholder = "\\u81EA\\u52A8\\u8BC6\\u522B";
    logContainer.hidden = result.hidden = true;
    pdf.removeAttribute("src");
    download.removeAttribute("href");
    if (pdfUrl) URL.revokeObjectURL(pdfUrl);
    pdfUrl = void 0;
    compile.disabled = running || !archive;
    if (archive && !running) tell(archive.name + " \\u5DF2\\u5C31\\u7EEA\\u3002");
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    buildPdf();
  });
  async function buildPdf() {
    if (!archive || running) return;
    if (archive.size > maxProjectZip) {
      tell("\\u9879\\u76EE ZIP \\u8D85\\u8FC7 128 MB\\u3002", true);
      return;
    }
    const options = { main: main.value.trim(), engine: engine.value };
    let chooseMain = false;
    running = true;
    compile.disabled = picker.disabled = main.disabled = engine.disabled = true;
    logContainer.hidden = true;
    tell("\\u6B63\\u5728\\u4F7F\\u7528\\u672C\\u673A TeX \\u7F16\\u8BD1\\u2026");
    try {
      const query = new URLSearchParams(options);
      const response = await fetch("/compile?" + query, {
        method: "POST",
        headers: { "Content-Type": "application/zip", "X-OLS-Token": token },
        body: archive
      });
      if (!response.ok) {
        const failure = await response.json();
        if (failure.choices) {
          const entries = failure.choices.map((file2) => new Option(file2, file2));
          field("main-options").replaceChildren(...entries);
          main.value = "";
          main.placeholder = failure.choices[0];
          chooseMain = true;
        }
        if (failure.log) {
          log.textContent = failure.log;
          logContainer.hidden = false;
          logContainer.open = true;
        }
        tell(failure.error, true);
        return;
      }
      const file = decodeURIComponent(response.headers.get("x-ols-main") ?? "");
      const compiler = response.headers.get("x-ols-engine");
      if (projectKey) {
        try {
          localStorage.setItem(projectKey, JSON.stringify(options));
        } catch {
        }
      }
      const current = URL.createObjectURL(await response.blob());
      pdf.src = download.href = current;
      download.download = file.split("/").at(-1).replace(/\\.(?:tex|ltx)$/i, ".pdf");
      if (pdfUrl) URL.revokeObjectURL(pdfUrl);
      pdfUrl = current;
      result.hidden = false;
      tell("\\u7F16\\u8BD1\\u5B8C\\u6210 \\xB7 " + compiler + " \\xB7 " + file);
    } catch {
      tell("\\u672A\\u80FD\\u8BFB\\u53D6\\u7F16\\u8BD1\\u7ED3\\u679C\\u3002\\u8BF7\\u786E\\u8BA4\\u672C\\u5730\\u52A9\\u624B\\u4ECD\\u5728\\u8FD0\\u884C\\u3002", true);
    } finally {
      running = false;
      compile.disabled = picker.disabled = main.disabled = engine.disabled = false;
      if (chooseMain) main.focus();
    }
  }
  if (/^[a-f0-9-]{36}$/i.test(session ?? "") && isOverleafOrigin(origin) && window.opener) {
    let receive = function(event) {
      const data = event.data;
      if (event.origin !== origin || event.source !== parent || data?.type !== localTexProject || data.session !== session) return;
      window.removeEventListener("message", receive);
      clearTimeout(timer);
      if (archive) return;
      if (data.error || !(data.zip instanceof ArrayBuffer) || data.zip.byteLength > maxProjectZip || !/^[a-f\\d]{24}$/i.test(data.project)) {
        tell(typeof data.error === "string" ? data.error : "\\u6536\\u5230\\u7684\\u9879\\u76EE\\u6E90\\u7801\\u65E0\\u6548\\u3002", true);
        return;
      }
      archive = new Blob([data.zip], { type: "application/zip" });
      projectKey = "overleaf-local-tex:" + origin + "/" + data.project;
      try {
        const stored = JSON.parse(localStorage.getItem(projectKey));
        if (typeof stored?.main === "string") main.value = stored.main;
        if (Array.from(engine.options).some((option) => option.value === stored?.engine)) engine.value = stored.engine;
      } catch {
      }
      buildPdf();
    };
    const parent = window.opener;
    const timer = setTimeout(() => {
      window.removeEventListener("message", receive);
      if (!archive) tell("\\u672A\\u6536\\u5230\\u9879\\u76EE\\u6E90\\u7801\\u3002\\u53EF\\u4EE5\\u91CD\\u65B0\\u70B9\\u51FB Overleaf \\u7684\\u672C\\u5730\\u7F16\\u8BD1\\uFF0C\\u6216\\u9009\\u62E9\\u9879\\u76EE ZIP\\u3002", true);
    }, 125e3);
    tell("\\u6B63\\u5728\\u63A5\\u6536 Overleaf \\u9879\\u76EE\\u6E90\\u7801\\u2026");
    window.addEventListener("message", receive);
    parent.postMessage({ type: localTexReady, session }, origin);
  } else if (session) {
    tell("\\u6D4F\\u89C8\\u5668\\u672A\\u8FDE\\u63A5\\u5230 Overleaf \\u9879\\u76EE\\u9875\\u3002\\u53EF\\u4EE5\\u9009\\u62E9\\u4E0B\\u8F7D\\u7684\\u9879\\u76EE ZIP\\u3002", true);
  }
})();
`]
};
var compiling;
var nativeBuilds = /* @__PURE__ */ new Map();
function sendJson(response, status, payload) {
  response.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(payload));
}
async function readArchive(request) {
  if (Number(request.headers["content-length"]) > maxProjectZip) {
    throw new CompileError("\u9879\u76EE ZIP \u8D85\u8FC7 128 MB\u3002", { status: 413 });
  }
  const chunks = [];
  let size = 0;
  for await (const chunk of request.iterator({ destroyOnReturn: false })) {
    size += chunk.length;
    if (size > maxProjectZip) throw new CompileError("\u9879\u76EE ZIP \u8D85\u8FC7 128 MB\u3002", { status: 413 });
    chunks.push(chunk);
  }
  return Buffer.concat(chunks, size);
}
function authorized(request) {
  const supplied = Buffer.from(request.headers["x-ols-token"] ?? "");
  return supplied.length === tokenBytes.length && (0, import_node_crypto.timingSafeEqual)(supplied, tokenBytes);
}
async function compile(request, response, options2, id) {
  if (request.headers["content-type"] !== "application/zip") {
    throw new CompileError("\u8BF7\u9009\u62E9 Overleaf \u9879\u76EE ZIP\u3002", { status: 415 });
  }
  if (compiling) throw new CompileError("\u672C\u5730\u52A9\u624B\u6B63\u5728\u7F16\u8BD1\u53E6\u4E00\u4EFD\u9879\u76EE\u3002\u8BF7\u7A0D\u5019\u518D\u8BD5\u3002", { status: 409 });
  const controller = new AbortController();
  compiling = { id, controller };
  function onClose() {
    if (!response.writableFinished) controller.abort();
  }
  response.once("close", onClose);
  try {
    const archive = await readArchive(request);
    return await compileProject(archive, { ...options2, signal: controller.signal });
  } finally {
    response.removeListener("close", onClose);
    compiling = void 0;
  }
}
async function compileAsset(response, build, name) {
  if (name === "output.zip") {
    const files = [...build.files].filter(([name2]) => !["output.fls", "output.fdb_latexmk", "output.pdf"].includes(name2));
    if (files.reduce((size, [, file]) => size + file.size, 0) > 256 * 1024 * 1024) {
      throw new CompileError("\u672C\u5730\u7F16\u8BD1\u8F93\u51FA\u8FC7\u5927\uFF0C\u8BF7\u4E0B\u8F7D\u5355\u4E2A\u8F93\u51FA\u6587\u4EF6\u3002", { status: 413 });
    }
    const data = /* @__PURE__ */ Object.create(null);
    for (const [name2, { file }] of files) data[name2] = await (0, import_promises3.readFile)(file);
    const archive = zipSync(data, { level: 1 });
    response.writeHead(200, { "Content-Type": "application/zip", "Content-Length": archive.length });
    response.end(archive);
    return;
  }
  const entry = build.files.get(name);
  if (!entry) return sendJson(response, 404, { error: "\u627E\u4E0D\u5230\u672C\u5730\u7F16\u8BD1\u8F93\u51FA\u3002" });
  const type = entry.type === "pdf" ? "application/pdf" : "application/octet-stream";
  response.writeHead(200, { "Content-Type": type, "Content-Length": entry.size });
  await (0, import_promises4.pipeline)((0, import_node_fs2.createReadStream)(entry.file), response);
}
async function bridge(request, response, url) {
  const origin = request.headers.origin;
  if (request.headers["x-ols-client"] !== localBridgeVersion || origin && !isOverleafOrigin(origin) && !/^(?:chrome|moz)-extension:\/\/[^/]+$/.test(origin)) {
    return sendJson(response, 403, { error: "\u8BF7\u901A\u8FC7 LaTeX Suite \u8FDE\u63A5\u672C\u5730\u52A9\u624B\u3002" });
  }
  if (request.method === "GET" && url.pathname === "/ide/status") {
    const { directory, sync } = await findTeX();
    if (!sync) throw new CompileError("\u672C\u673A TeX \u73AF\u5883\u7F3A\u5C11 synctex\uFF0C\u8BF7\u68C0\u67E5 TeX \u5B89\u88C5\u3002");
    return sendJson(response, 200, { version: localBridgeVersion, directory, token });
  }
  if (!authorized(request)) return sendJson(response, 403, { error: "\u672C\u5730\u52A9\u624B\u5DF2\u91CD\u542F\uFF0C\u8BF7\u91CD\u8BD5\u3002" });
  const id = url.searchParams.get("request");
  if (request.method === "POST" && url.pathname === "/ide/stop") {
    if (id && compiling?.id === id) compiling.controller.abort();
    return sendJson(response, 200, {});
  }
  if (request.method === "POST" && url.pathname === "/ide/compile" && isLocalBuild(id)) {
    const build = await compile(request, response, {
      main: url.searchParams.get("main") ?? "",
      engine: url.searchParams.get("engine") ?? "auto",
      draft: url.searchParams.get("draft") === "1",
      stopOnFirstError: url.searchParams.get("halt") === "1",
      keepBuild: true
    }, id);
    nativeBuilds.set(id, build);
    if (nativeBuilds.size > 8) {
      const oldest = nativeBuilds.keys().next().value;
      const previous = nativeBuilds.get(oldest);
      nativeBuilds.delete(oldest);
      removeBuild(previous.workspace).catch((error) => console.error(error.message));
    }
    const files = [...build.files].map(([path3, { size, type }]) => ({ path: path3, size, type }));
    return sendJson(response, 200, { status: build.status, main: build.main, engine: build.engine, files });
  }
  const match = /^\/ide\/build\/(ols-[a-f\d-]{36})\/(file|sync\/(code|pdf))$/.exec(url.pathname);
  if (request.method === "GET" && match) {
    const build = nativeBuilds.get(match[1]);
    if (!build) return sendJson(response, 404, { error: "\u672C\u5730\u7F16\u8BD1\u7ED3\u679C\u5DF2\u8FC7\u671F\uFF0C\u8BF7\u91CD\u65B0\u7F16\u8BD1\u3002" });
    if (match[3]) return sendJson(response, 200, await syncBuild(build, match[3], url.searchParams));
    return compileAsset(response, build, url.searchParams.get("name"));
  }
  return sendJson(response, 404, { error: "\u6CA1\u6709\u6B64\u5730\u5740\u3002" });
}
var server = import_node_http.default.createServer({ requestTimeout: 12e4, headersTimeout: 15e3 }, async (request, response) => {
  response.setHeader("Cache-Control", "no-store");
  response.setHeader("X-Content-Type-Options", "nosniff");
  response.setHeader("Cross-Origin-Resource-Policy", "same-origin");
  response.setHeader("Referrer-Policy", "no-referrer");
  response.setHeader("Content-Security-Policy", "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; frame-src blob:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
  if (request.headers.host !== host) {
    sendJson(response, 403, { error: "\u8BF7\u4F7F\u7528\u672C\u5730\u52A9\u624B\u7684\u56DE\u73AF\u5730\u5740\u3002" });
    return;
  }
  let url;
  try {
    url = new URL(request.url, localTexOrigin);
  } catch {
    sendJson(response, 400, { error: "\u65E0\u6548\u7684\u672C\u5730\u8BF7\u6C42\u5730\u5740\u3002" });
    return;
  }
  if (url.origin !== localTexOrigin) {
    sendJson(response, 403, { error: "\u8BF7\u4F7F\u7528\u672C\u5730\u52A9\u624B\u7684\u56DE\u73AF\u5730\u5740\u3002" });
    return;
  }
  const asset = Object.hasOwn(assets, url.pathname) && assets[url.pathname];
  if (request.method === "GET" && asset) {
    response.writeHead(200, { "Content-Type": asset[0] });
    response.end(asset[1]);
    return;
  }
  try {
    if (url.pathname.startsWith("/ide/")) {
      await bridge(request, response, url);
      return;
    }
    if (request.method !== "POST" || url.pathname !== "/compile") {
      return sendJson(response, 404, { error: "\u6CA1\u6709\u6B64\u5730\u5740\u3002" });
    }
    if (request.headers.origin !== localTexOrigin || !authorized(request)) {
      return sendJson(response, 403, { error: "\u8BF7\u4ECE\u672C\u5730\u7F16\u8BD1\u52A9\u624B\u9875\u9762\u53D1\u8D77\u7F16\u8BD1\u3002" });
    }
    const { pdf, main, engine } = await compile(request, response, {
      main: url.searchParams.get("main") ?? "",
      engine: url.searchParams.get("engine") ?? "auto"
    });
    response.writeHead(200, {
      "Content-Type": "application/pdf",
      "Content-Length": pdf.length,
      "X-OLS-Main": encodeURIComponent(main),
      "X-OLS-Engine": engine
    });
    response.end(pdf);
  } catch (error) {
    if (response.destroyed || response.headersSent) return;
    if (error instanceof CompileError) {
      if (error.status === 413) {
        response.setHeader("Connection", "close");
        request.resume();
      }
      sendJson(response, error.status, { error: error.message, log: error.log, choices: error.choices, compileStatus: error.compileStatus });
    } else {
      console.error(error.message);
      sendJson(response, 500, { error: "\u672C\u5730\u52A9\u624B\u9047\u5230\u9519\u8BEF\u3002\u8BF7\u68C0\u67E5\u542F\u52A8\u7A97\u53E3\u7684\u8F93\u51FA\u3002" });
    }
  }
});
for (const signal of ["SIGINT", "SIGTERM"]) {
  process.once(signal, () => {
    compiling?.controller.abort();
    server.close(async () => {
      await Promise.allSettled([...nativeBuilds.values()].map((build) => removeBuild(build.workspace)));
      process.exit();
    });
  });
}
server.once("error", (error) => {
  console.error(error.code === "EADDRINUSE" ? "\u672C\u5730\u7F16\u8BD1\u7AEF\u53E3 " + port + " \u5DF2\u88AB\u5360\u7528\u3002" : error.message);
  process.exitCode = 1;
});
server.listen(Number(port), hostname, () => console.log("Overleaf \u672C\u5730 TeX \u7F16\u8BD1\u52A9\u624B\uFF1A" + localTexOrigin));
