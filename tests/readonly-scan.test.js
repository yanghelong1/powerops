'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const codec = require('../device-codec.js');

const sample = {
  id: 'abc123',
  code: 'PS-01',
  name: '1号开关电源柜',
  type: '开关电源',
  site: '盘锦移动某机房',
  location: '电源室东侧第2排',
  model: '华为 TP48300',
  params: '-48V系统，浮充53.5V',
  installDate: '2024-05-01',
  cycleDays: 30,
  note: '每月检查模块均流'
};

test('合法 payload → 只读模式并带出设备', () => {
  const payload = codec.encodeDevice(sample);
  const resolved = codec.resolveScanMode('#device=' + payload);
  assert.equal(resolved.mode, 'readonly');
  assert.deepEqual(resolved.device, sample);
});

test('无 payload → 完整工具模式', () => {
  assert.deepEqual(codec.resolveScanMode(''), { mode: 'full' });
  assert.deepEqual(codec.resolveScanMode('#'), { mode: 'full' });
  assert.deepEqual(codec.resolveScanMode('#other=abc'), { mode: 'full' });
  assert.deepEqual(codec.resolveScanMode(undefined), { mode: 'full' });
  assert.deepEqual(codec.resolveScanMode(null), { mode: 'full' });
});

test('非法 payload → 只读错误页，不暴露完整工具', () => {
  for (const hash of ['#device=', '#device=!!!', '#device=notvalidpayload', '#device=' + 'a'.repeat(codec.MAX_PAYLOAD_LENGTH + 1)]) {
    const resolved = codec.resolveScanMode(hash);
    assert.equal(resolved.mode, 'readonly-error', hash.slice(0, 30));
    assert.ok(resolved.error);
    assert.equal(resolved.device, undefined);
  }
  const wrongVersion = Buffer.from(JSON.stringify({ v: 2, c: 'X1' }), 'utf8').toString('base64url');
  assert.equal(codec.resolveScanMode('#device=' + wrongVersion).mode, 'readonly-error');
});

test('index.html 只读模式结构：渲染前判定、隐藏操作入口、无导入/打印按钮', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

  // 渲染前就给 html 加 scan-readonly 类，避免完整工具闪现
  assert.ok(html.includes("document.documentElement.classList.add('scan-readonly')"));
  assert.ok(html.indexOf("classList.add('scan-readonly')") < html.indexOf('<header>'));

  // 只读容器存在且默认隐藏
  assert.ok(html.includes('id="readonlyView"'));

  // CSS 在只读模式下隐藏导航、全部功能页、页脚、安装按钮与副标题
  const css = html.match(/html\.scan-readonly[^{]*\{[^}]*\}/g) || [];
  const hideRule = css.find(rule => rule.includes('display:none'));
  assert.ok(hideRule, '缺少只读隐藏规则');
  for (const selector of ['.tabs', '.view', 'footer', '#installApp', 'header .sub']) {
    assert.ok(hideRule.includes(selector), '只读模式未隐藏 ' + selector);
  }
  assert.ok(css.some(rule => rule.includes('#readonlyView') && rule.includes('display:block')));

  // 只读渲染函数只输出参数卡/错误提示，不含任何按钮与操作入口
  const readonlySection = html.slice(
    html.indexOf('function renderReadonlyCard'),
    html.indexOf('window.addEventListener(\'hashchange\'')
  );
  assert.ok(readonlySection.includes('设备参数卡'));
  assert.ok(readonlySection.includes('参数卡无效'));
  assert.ok(!readonlySection.includes('<button'), '只读页不应有按钮');
  assert.ok(!readonlySection.includes('importScannedDevice'));
  assert.ok(!readonlySection.includes('printDeviceLabel'));
  assert.ok(!readonlySection.includes('closeDeviceCard'));

  // 判定走 codec 的 resolveScanMode；完整模式才渲染台账列表
  assert.ok(html.includes('DeviceCodec.resolveScanMode(location.hash)'));
  assert.ok(html.includes("resolveScanMode(location.hash).mode==='full')renderDevices()"));

  // 品牌标题保留
  assert.ok(html.includes('电工运维助手'));
});

test('index.html 内联脚本无语法错误', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  assert.ok(scripts.length >= 2);
  for (const source of scripts) {
    new vm.Script(source); // 仅编译检查语法，不执行
  }
});
