const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const web = require('../device-codec.js');
const mini = require('../miniprogram/utils/device-codec.js');
const qrcode = require('../miniprogram/utils/qrcode.js');

const device = {
  id: 'dtest1', code: 'PS-01', name: '1号开关电源', type: '开关电源',
  site: '盘锦传输机房', location: '电源室 A列', model: 'ZXDU58',
  params: '-48V/600A，浮充53.5V，均充56.4V，一次下电46.0V，二次下电43.2V',
  installDate: '2024-05-01', cycleDays: 30, note: '含两组500Ah蓄电池'
};

test('小程序编码与网页版编码完全一致', () => {
  assert.equal(mini.encodeDevice(device), web.encodeDevice(device));
});

test('双向互通：小程序编码网页解、网页编码小程序解', () => {
  assert.deepEqual(web.decodeDevice(mini.encodeDevice(device)), web.sanitizeDevice(device));
  assert.deepEqual(mini.decodeDevice(web.encodeDevice(device)), mini.sanitizeDevice(device));
});

test('中文与特殊字符往返', () => {
  const d = { code: 'BAT-😀', name: '蓄电池组「二」', type: '蓄电池组', params: '2V×24只，≤1%极差', note: '温度 25℃\n通风良好' };
  assert.deepEqual(mini.decodeDevice(mini.encodeDevice(d)), mini.sanitizeDevice(d));
  assert.equal(mini.encodeDevice(d), web.encodeDevice(d));
});

test('二维码链接格式与网页版一致且不超长', () => {
  const a = mini.buildDeviceUrl(mini.WEB_BASE_URL, device);
  const b = web.buildDeviceUrl('https://yanghelong1.github.io/powerops/', device);
  assert.equal(a.url, b.url);
  assert.match(a.url, /^https:\/\/yanghelong1\.github\.io\/powerops\/#device=[A-Za-z0-9_-]+$/);
  assert.equal(a.tooLong, false);
});

test('超长参数提示 tooLong', () => {
  const d = { code: 'X1', name: '长参数设备', params: '参'.repeat(1000), note: '注'.repeat(500) };
  assert.equal(mini.buildDeviceUrl(mini.WEB_BASE_URL, d).tooLong, true);
});

test('extractPayload 兼容完整链接与纯载荷，拒绝无关文本', () => {
  const payload = mini.encodeDevice(device);
  assert.equal(mini.extractPayload('https://yanghelong1.github.io/powerops/#device=' + payload), payload);
  assert.equal(mini.extractPayload(payload), payload);
  assert.equal(mini.extractPayload('https://example.com/hello'), null);
  assert.equal(mini.extractPayload(''), null);
});

test('非法 payload 友好报错', () => {
  assert.throws(() => mini.decodeDevice(''), /为空/);
  assert.throws(() => mini.decodeDevice('!!!'), /格式无效/);
  assert.throws(() => mini.decodeDevice('a'.repeat(6001)), /过长/);
  assert.throws(() => mini.decodeDevice(mini.encodeDevice({ code: '', name: '' })), /缺少设备编号或名称/);
  // 合法 base64url 但内容不是设备 JSON
  assert.throws(() => mini.decodeDevice('aGVsbG8td29ybGQ'), /无法解析|版本不支持/);
});

test('白名单清洗：未知字段丢弃、非法类型纠正', () => {
  const clean = mini.sanitizeDevice({ code: 'A1', name: 'x', type: '不存在的类型', installDate: '2024/01/01', evil: 'drop', cycleDays: 99999 });
  assert.equal(clean.type, '其他');
  assert.equal(clean.installDate, '');
  assert.equal(clean.cycleDays, 3650);
  assert.equal('evil' in clean, false);
});

test('二维码矩阵可生成（典型设备链接）', () => {
  const url = mini.buildDeviceUrl(mini.WEB_BASE_URL, device).url;
  const qr = qrcode(0, 'M');
  qr.addData(url);
  qr.make();
  const count = qr.getModuleCount();
  assert.ok(count >= 21 && count <= 177);
  assert.equal(qr.isDark(0, 0), true); // 左上定位图案
});

test('小程序页面含台账标签与扫码/保存逻辑，脚本语法正常', () => {
  const root = path.join(__dirname, '..', 'miniprogram');
  const js = fs.readFileSync(path.join(root, 'pages/index/index.js'), 'utf8');
  const wxml = fs.readFileSync(path.join(root, 'pages/index/index.wxml'), 'utf8');
  new Function(js.replace(/require\([^)]*\)/g, '({})')); // 仅编译检查语法
  assert.match(js, /id:'devices',name:'设备台账'/);
  assert.match(js, /wx\.scanCode/);
  assert.match(js, /wx\.saveImageToPhotosAlbum/);
  assert.match(js, /powerops_devices_v1/);
  assert.match(js, /id:'battery',name:'电池后备时间'/); // 用户上传版功能保留
  assert.match(wxml, /active==='devices'/);
  assert.match(wxml, /canvas-id="qrCanvas"/);
  const appJson = JSON.parse(fs.readFileSync(path.join(root, 'app.json'), 'utf8'));
  assert.ok(appJson.permission['scope.writePhotosAlbum']);
});
