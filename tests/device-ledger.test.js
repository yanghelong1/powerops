'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const codec = require('../device-codec.js');
const qrcode = require('../vendor/qrcode.min.js');

const sample = {
  id: 'abc123',
  code: 'PS-01',
  name: '1号开关电源柜',
  type: '开关电源',
  site: '盘锦移动某机房',
  location: '电源室东侧第2排',
  model: '华为 TP48300',
  params: '-48V系统，整流模块 50A×6，浮充53.5V，一次下电46.0V，二次下电43.2V',
  installDate: '2024-05-01',
  cycleDays: 30,
  note: '每月检查模块均流'
};

test('设备 JSON 编解码往返（含中文）', () => {
  const payload = codec.encodeDevice(sample);
  assert.match(payload, /^[A-Za-z0-9_-]+$/);
  assert.deepEqual(codec.decodeDevice(payload), sample);
});

test('空字段省略，解码后补空', () => {
  const device = codec.decodeDevice(codec.encodeDevice({ code: 'BR-01', type: '断路器' }));
  assert.equal(device.code, 'BR-01');
  assert.equal(device.type, '断路器');
  assert.equal(device.name, '');
  assert.equal(device.cycleDays, '');
});

test('白名单清洗：未知字段丢弃、非法类型与日期纠正、长度截断', () => {
  const dirty = Object.assign({}, sample, {
    type: '<script>alert(1)</script>',
    installDate: '2024/05/01',
    cycleDays: 99999,
    note: 'x'.repeat(2000),
    evil: 'drop me',
    __proto__: { polluted: true }
  });
  const clean = codec.sanitizeDevice(dirty);
  assert.equal(clean.type, '其他');
  assert.equal(clean.installDate, '');
  assert.equal(clean.cycleDays, 3650);
  assert.equal(clean.note.length, codec.LIMITS.note);
  assert.equal('evil' in clean, false);
  // 经二维码往返后同样干净
  const roundTripped = codec.decodeDevice(codec.encodeDevice(dirty));
  assert.equal(roundTripped.type, '其他');
  assert.equal({}.polluted, undefined);
});

test('无效载荷被拒绝', () => {
  assert.throws(() => codec.decodeDevice(''), /为空/);
  assert.throws(() => codec.decodeDevice('!!!not-base64!!!'), /格式无效/);
  assert.throws(() => codec.decodeDevice('a'.repeat(codec.MAX_PAYLOAD_LENGTH + 1)), /过长/);
  const noIdentity = Buffer.from(JSON.stringify({ v: 1, t: 'UPS' }), 'utf8').toString('base64url');
  assert.throws(() => codec.decodeDevice(noIdentity), /缺少设备编号或名称/);
  const wrongVersion = Buffer.from(JSON.stringify({ v: 2, c: 'X1' }), 'utf8').toString('base64url');
  assert.throws(() => codec.decodeDevice(wrongVersion), /版本不支持/);
});

test('二维码链接长度与超长提示逻辑', () => {
  const normal = codec.buildDeviceUrl('https://example.com/powerops/index.html', sample);
  assert.equal(normal.tooLong, false);
  assert.ok(normal.url.startsWith('https://example.com/powerops/index.html#device='));
  assert.equal(codec.extractPayload(normal.url), normal.url.split('#device=')[1]);

  const longDevice = Object.assign({}, sample, {
    params: '参数'.repeat(400),
    note: '备注'.repeat(200)
  });
  const tooLong = codec.buildDeviceUrl('https://example.com/powerops/index.html', longDevice);
  assert.equal(tooLong.tooLong, true);
  assert.ok(tooLong.length > codec.QR_URL_LIMIT);
});

test('典型设备链接可生成二维码 SVG，超长内容会溢出报错', () => {
  const { url } = codec.buildDeviceUrl('https://example.com/powerops/index.html', sample);
  const qr = qrcode(0, 'M');
  qr.addData(url);
  qr.make();
  const svg = qr.createSvgTag({ cellSize: 5, margin: 20, scalable: true });
  assert.ok(svg.startsWith('<svg'));
  assert.ok(qr.getModuleCount() > 0);

  assert.throws(() => {
    const big = qrcode(0, 'M');
    big.addData('x'.repeat(3000));
    big.make();
  }, /overflow/);
});

test('extractPayload 支持完整链接、片段与纯载荷', () => {
  const payload = codec.encodeDevice(sample);
  assert.equal(codec.extractPayload('https://a.b/index.html#device=' + payload), payload);
  assert.equal(codec.extractPayload('#device=' + payload), payload);
  assert.equal(codec.extractPayload(payload), payload);
  assert.equal(codec.extractPayload('https://example.com/other'), null);
  assert.equal(codec.extractPayload(null), null);
});

test('index.html 内联脚本无语法错误且包含台账入口', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  assert.ok(html.includes('data-tab="devices"'));
  assert.ok(html.includes('id="devices"'));
  assert.ok(html.includes('./vendor/qrcode.min.js'));
  assert.ok(html.includes('./device-codec.js'));
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  assert.ok(scripts.length >= 1);
  for (const source of scripts) {
    new vm.Script(source); // 仅编译检查语法，不执行
  }
});

test('sw.js 缓存列表包含新文件', () => {
  const sw = fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8');
  assert.ok(sw.includes('./device-codec.js'));
  assert.ok(sw.includes('./vendor/qrcode.min.js'));
  new vm.Script(sw);
});
