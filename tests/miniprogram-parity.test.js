const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { computeBattery } = require('../battery-calc.js');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

test('battery: miniprogram default example 2x500Ah, 100A, 90%, 85%', () => {
  const r = computeBattery({ load: 100, groups: 2, ah: 500, health: 90, factor: 85, target: 8 });
  assert.strictEqual(r.ok, true);
  assert.strictEqual(r.rated, 1000);
  assert.strictEqual(r.available, 765);
  assert.strictEqual(r.runtime.toFixed(2), '7.65');
  assert.strictEqual(r.enough, false);
  assert.strictEqual(r.requiredTotal.toFixed(1), '1045.8');
  assert.strictEqual(r.neededGroups, 3);
  assert.match(r.result, /预计后备时间：7\.65 小时/);
});

test('battery: single group enough case', () => {
  const r = computeBattery({ load: 50, groups: 1, ah: 500, health: 100, factor: 100, target: 8 });
  assert.strictEqual(r.runtime, 10);
  assert.strictEqual(r.enough, true);
  assert.strictEqual(r.neededGroups, 1);
});

test('battery: validation matches miniprogram', () => {
  assert.strictEqual(computeBattery({ load: 0, groups: 2, ah: 500, health: 90, factor: 85, target: 8 }).ok, false);
  assert.strictEqual(computeBattery({ load: 100, groups: 2, ah: 500, health: 101, factor: 85, target: 8 }).ok, false);
  const r = computeBattery({ load: 100, groups: 1.5, ah: 500, health: 90, factor: 85, target: 8 });
  assert.strictEqual(r.ok, false);
  assert.match(r.error, /整数/);
});

test('parity: tabs, fault items, check items, defaults present in web version', () => {
  for (const tab of ['功率电流', '电压降', '电阻线损', '电池后备时间', '计算历史', '现场记录', '故障排查', '工程验收', '设备台账']) {
    assert.ok(html.includes('>' + tab + '</button>'), tab);
  }
  const faultNames = html.match(/const faultNames=\[(.*?)\];/s)[1];
  assert.strictEqual(faultNames.split("','").length, 14);
  const items = html.match(/const items=\[(.*?)\];/s)[1];
  assert.strictEqual((items.match(/'/g) || []).length / 2, 35);
  assert.ok(html.includes('value=".0175">铜（Cu）')); // cable rho aligned with miniprogram
  assert.ok(html.includes('id="rTemperature" type="number" step="any" value="70"'));
  assert.ok(html.includes('id="bLoad" type="number" step="any" value="100"'));
  assert.ok(html.includes('开发者：盘锦移动无线动力中心'));
  assert.ok(html.includes('battery-calc.js'));
});

test('parity: inline scripts compile', () => {
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  assert.ok(scripts.length >= 1);
  for (const code of scripts) new Function(code); // syntax check only
});

test('parity: service worker caches battery module', () => {
  const sw = fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8');
  assert.ok(sw.includes('battery-calc.js'));
});
