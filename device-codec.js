/*
 * PowerOps 设备台账编解码
 * 设备参数以紧凑 JSON（短键名）编码为 base64url，放入二维码链接的
 * #device= 参数中。扫码打开页面即可解析出参数卡，不依赖服务器。
 * 本文件同时供浏览器（window.DeviceCodec）和 Node 测试（module.exports）使用。
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DeviceCodec = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var DEVICE_TYPES = ['开关电源', '蓄电池组', '整流模块', '断路器', 'UPS', '变压器', '空调', '其他'];

  // 字段长度上限（字符数）：防止异常超长数据撑爆二维码或页面
  var LIMITS = {
    id: 64, code: 64, name: 128, type: 32, site: 128, location: 128,
    model: 128, params: 1000, installDate: 10, note: 500
  };

  // 二维码链接长度上限。QR 码 M 级纠错理论容量约 2331 字节，
  // 但过密的二维码在现场（光线差、标签磨损）很难扫出，故取更保守的值。
  var QR_URL_LIMIT = 1600;
  // 解析 hash 时允许的最大载荷长度（base64url 字符数）
  var MAX_PAYLOAD_LENGTH = 6000;

  // 长字段名 -> 紧凑短键名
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

  // 白名单清洗：只保留已知字段，强制类型与长度。接受长键名或短键名输入。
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

  function utf8ToBytes(text) {
    if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(text);
    var encoded = unescape(encodeURIComponent(text));
    var bytes = new Uint8Array(encoded.length);
    for (var i = 0; i < encoded.length; i++) bytes[i] = encoded.charCodeAt(i);
    return bytes;
  }

  function bytesToUtf8(bytes) {
    if (typeof TextDecoder !== 'undefined') return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    var binary = '';
    for (var i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
    return decodeURIComponent(escape(binary));
  }

  function bytesToBase64Url(bytes) {
    var binary = '';
    var chunk = 0x8000;
    for (var i = 0; i < bytes.length; i += chunk) {
      binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    var base64 = typeof btoa !== 'undefined'
      ? btoa(binary)
      : Buffer.from(bytes).toString('base64');
    return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function base64UrlToBytes(payload) {
    var base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4) base64 += '=';
    if (typeof atob !== 'undefined') {
      var binary = atob(base64);
      var bytes = new Uint8Array(binary.length);
      for (var i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      return bytes;
    }
    return new Uint8Array(Buffer.from(base64, 'base64'));
  }

  // 设备对象 -> base64url 载荷（紧凑短键名，空字段省略）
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

  // base64url 载荷 -> 清洗后的设备对象；无效时抛错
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

  // 拼出扫码链接，并判断是否超出二维码可承载长度
  function buildDeviceUrl(baseUrl, device) {
    var url = String(baseUrl || '').split('#')[0] + '#device=' + encodeDevice(device);
    return { url: url, length: url.length, tooLong: url.length > QR_URL_LIMIT, limit: QR_URL_LIMIT };
  }

  // 从任意文本（完整链接 / #device= 片段 / 纯载荷）中提取设备载荷
  function extractPayload(text) {
    if (typeof text !== 'string') return null;
    var match = text.match(/#device=([A-Za-z0-9_-]+)/);
    if (match) return match[1];
    if (/^[A-Za-z0-9_-]{20,}$/.test(text.trim())) return text.trim();
    return null;
  }

  // 扫码只读判定：链接带 #device=（哪怕数据损坏）一律只读，
  // 陌生人扫码只能看参数卡；无 #device= 的直接访问才是完整工具。
  // 返回 {mode:'full'} | {mode:'readonly', device} | {mode:'readonly-error', error}
  function resolveScanMode(hash) {
    if (typeof hash !== 'string' || hash.indexOf('#device=') < 0) return { mode: 'full' };
    var payload = extractPayload(hash);
    if (!payload) return { mode: 'readonly-error', error: '二维码数据为空' };
    try {
      return { mode: 'readonly', device: decodeDevice(payload) };
    } catch (e) {
      return { mode: 'readonly-error', error: e.message || '二维码数据无法解析' };
    }
  }

  return {
    DEVICE_TYPES: DEVICE_TYPES,
    LIMITS: LIMITS,
    QR_URL_LIMIT: QR_URL_LIMIT,
    MAX_PAYLOAD_LENGTH: MAX_PAYLOAD_LENGTH,
    sanitizeDevice: sanitizeDevice,
    encodeDevice: encodeDevice,
    decodeDevice: decodeDevice,
    buildDeviceUrl: buildDeviceUrl,
    extractPayload: extractPayload,
    resolveScanMode: resolveScanMode
  };
});
