/*
 * PowerOps 设备台账编解码（小程序版）
 * 与网页版 device-codec.js 使用完全相同的格式：设备参数以紧凑 JSON
 * （短键名）编码为 base64url，放入二维码链接的 #device= 参数中，
 * 网页版与小程序生成的二维码可互扫互通。
 * 小程序无 DOM/btoa/TextEncoder，故 UTF-8 与 base64 均为纯 JS 实现。
 */
'use strict';

var DEVICE_TYPES = ['开关电源', '蓄电池组', '整流模块', '断路器', 'UPS', '变压器', '空调', '其他'];

var LIMITS = {
  id: 64, code: 64, name: 128, type: 32, site: 128, location: 128,
  model: 128, params: 1000, installDate: 10, note: 500
};

var QR_URL_LIMIT = 1600;
var MAX_PAYLOAD_LENGTH = 6000;
var WEB_BASE_URL = 'https://yanghelong1.github.io/powerops/';

var KEY_MAP = {
  id: 'i', code: 'c', name: 'n', type: 't', site: 's', location: 'l',
  model: 'm', params: 'p', installDate: 'd', cycleDays: 'y', note: 'o'
};

function cleanString(value, limit) {
  if (value == null) return '';
  return String(value).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, limit);
}

function cleanCycle(value) {
  var num = parseInt(value, 10);
  if (!isFinite(num) || num < 1) return '';
  return Math.min(num, 3650);
}

function sanitizeDevice(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
  function pick(field) {
    return input[field] !== undefined ? input[field] : input[KEY_MAP[field]];
  }
  var type = cleanString(pick('type'), LIMITS.type);
  if (DEVICE_TYPES.indexOf(type) < 0) type = '其他';
  var installDate = cleanString(pick('installDate'), LIMITS.installDate);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(installDate)) installDate = '';
  var id = cleanString(pick('id'), LIMITS.id).replace(/[^A-Za-z0-9_-]/g, '');
  return {
    id: id,
    code: cleanString(pick('code'), LIMITS.code),
    name: cleanString(pick('name'), LIMITS.name),
    type: type,
    site: cleanString(pick('site'), LIMITS.site),
    location: cleanString(pick('location'), LIMITS.location),
    model: cleanString(pick('model'), LIMITS.model),
    params: cleanString(pick('params'), LIMITS.params),
    installDate: installDate,
    cycleDays: cleanCycle(pick('cycleDays')),
    note: cleanString(pick('note'), LIMITS.note)
  };
}

// ---- 纯 JS UTF-8 编解码 ----
function utf8ToBytes(text) {
  var bytes = [];
  for (var i = 0; i < text.length; i++) {
    var code = text.charCodeAt(i);
    if (code < 0x80) {
      bytes.push(code);
    } else if (code < 0x800) {
      bytes.push(0xC0 | (code >> 6), 0x80 | (code & 0x3F));
    } else if (code >= 0xD800 && code <= 0xDBFF && i + 1 < text.length) {
      var next = text.charCodeAt(i + 1);
      if (next >= 0xDC00 && next <= 0xDFFF) {
        var cp = 0x10000 + ((code - 0xD800) << 10) + (next - 0xDC00);
        bytes.push(0xF0 | (cp >> 18), 0x80 | ((cp >> 12) & 0x3F), 0x80 | ((cp >> 6) & 0x3F), 0x80 | (cp & 0x3F));
        i++;
      } else {
        bytes.push(0xEF, 0xBF, 0xBD); // 孤立代理项 -> U+FFFD
      }
    } else if (code >= 0xDC00 && code <= 0xDFFF) {
      bytes.push(0xEF, 0xBF, 0xBD);
    } else {
      bytes.push(0xE0 | (code >> 12), 0x80 | ((code >> 6) & 0x3F), 0x80 | (code & 0x3F));
    }
  }
  return bytes;
}

function bytesToUtf8(bytes) {
  var out = '';
  var i = 0;
  while (i < bytes.length) {
    var b = bytes[i];
    var cp, extra;
    if (b < 0x80) { cp = b; extra = 0; }
    else if ((b & 0xE0) === 0xC0) { cp = b & 0x1F; extra = 1; }
    else if ((b & 0xF0) === 0xE0) { cp = b & 0x0F; extra = 2; }
    else if ((b & 0xF8) === 0xF0) { cp = b & 0x07; extra = 3; }
    else throw new Error('invalid utf8');
    if (i + extra >= bytes.length + (extra ? 0 : 0) && i + extra > bytes.length - 1) throw new Error('invalid utf8');
    for (var j = 1; j <= extra; j++) {
      var cb = bytes[i + j];
      if ((cb & 0xC0) !== 0x80) throw new Error('invalid utf8');
      cp = (cp << 6) | (cb & 0x3F);
    }
    // 拒绝过长编码与代理项范围
    if ((extra === 1 && cp < 0x80) || (extra === 2 && cp < 0x800) ||
        (extra === 3 && cp < 0x10000) || cp > 0x10FFFF ||
        (cp >= 0xD800 && cp <= 0xDFFF)) throw new Error('invalid utf8');
    if (cp > 0xFFFF) {
      cp -= 0x10000;
      out += String.fromCharCode(0xD800 + (cp >> 10), 0xDC00 + (cp & 0x3FF));
    } else {
      out += String.fromCharCode(cp);
    }
    i += extra + 1;
  }
  return out;
}

// ---- 纯 JS base64url ----
var B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
var B64_REV = {};
for (var k = 0; k < B64.length; k++) B64_REV[B64[k]] = k;

function bytesToBase64Url(bytes) {
  var out = '';
  for (var i = 0; i < bytes.length; i += 3) {
    var a = bytes[i];
    var b = i + 1 < bytes.length ? bytes[i + 1] : 0;
    var c = i + 2 < bytes.length ? bytes[i + 2] : 0;
    out += B64[a >> 2];
    out += B64[((a & 3) << 4) | (b >> 4)];
    if (i + 1 < bytes.length) out += B64[((b & 15) << 2) | (c >> 6)];
    if (i + 2 < bytes.length) out += B64[c & 63];
  }
  return out.replace(/\+/g, '-').replace(/\//g, '_');
}

function base64UrlToBytes(payload) {
  var s = payload.replace(/-/g, '+').replace(/_/g, '/');
  var bytes = [];
  var buffer = 0, bits = 0;
  for (var i = 0; i < s.length; i++) {
    var v = B64_REV[s[i]];
    if (v === undefined) throw new Error('invalid base64');
    buffer = (buffer << 6) | v;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      bytes.push((buffer >> bits) & 0xFF);
    }
  }
  return bytes;
}

function encodeDevice(device) {
  var clean = sanitizeDevice(device);
  if (!clean) throw new Error('设备数据无效');
  var compact = { v: 1 };
  Object.keys(KEY_MAP).forEach(function (field) {
    var value = clean[field];
    if (value !== '' && value != null) compact[KEY_MAP[field]] = value;
  });
  return bytesToBase64Url(utf8ToBytes(JSON.stringify(compact)));
}

function decodeDevice(payload) {
  if (typeof payload !== 'string' || !payload) throw new Error('二维码数据为空');
  if (payload.length > MAX_PAYLOAD_LENGTH) throw new Error('二维码数据过长');
  if (!/^[A-Za-z0-9_-]+$/.test(payload)) throw new Error('二维码数据格式无效');
  var parsed;
  try {
    parsed = JSON.parse(bytesToUtf8(base64UrlToBytes(payload)));
  } catch (e) {
    throw new Error('二维码数据无法解析');
  }
  if (!parsed || typeof parsed !== 'object' || parsed.v !== 1) {
    throw new Error('二维码数据版本不支持');
  }
  var device = sanitizeDevice(parsed);
  if (!device || (!device.code && !device.name)) throw new Error('二维码中缺少设备编号或名称');
  return device;
}

function buildDeviceUrl(baseUrl, device) {
  var url = String(baseUrl || WEB_BASE_URL).split('#')[0] + '#device=' + encodeDevice(device);
  return { url: url, length: url.length, tooLong: url.length > QR_URL_LIMIT, limit: QR_URL_LIMIT };
}

function extractPayload(text) {
  if (typeof text !== 'string') return null;
  var match = text.match(/#device=([A-Za-z0-9_-]+)/);
  if (match) return match[1];
  if (/^[A-Za-z0-9_-]{20,}$/.test(text.trim())) return text.trim();
  return null;
}

module.exports = {
  DEVICE_TYPES: DEVICE_TYPES,
  LIMITS: LIMITS,
  QR_URL_LIMIT: QR_URL_LIMIT,
  MAX_PAYLOAD_LENGTH: MAX_PAYLOAD_LENGTH,
  WEB_BASE_URL: WEB_BASE_URL,
  sanitizeDevice: sanitizeDevice,
  encodeDevice: encodeDevice,
  decodeDevice: decodeDevice,
  buildDeviceUrl: buildDeviceUrl,
  extractPayload: extractPayload
};
