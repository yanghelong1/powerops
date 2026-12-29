const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function createPage(overrides = {}) {
  let page;
  const toasts = [];
  const wx = {
    getStorageSync: () => [],
    setStorageSync: () => {},
    showToast: toast => toasts.push(toast)
  };
  const source = fs.readFileSync(path.join(__dirname, '../pages/index/index.js'), 'utf8');
  vm.runInNewContext(source, { Page: value => { page = value; }, wx });
  page.setData = function (values) { Object.assign(this.data, values); };
  page.data.active = 'battery';
  Object.assign(page.data.form, overrides);
  page.setTabTitle('battery');
  return { page, toasts };
}

test('default battery example calculates runtime and required capacity', () => {
  const { page, toasts } = createPage();
  page.calculate();
  assert.match(page.data.result, /7\.65 小时/);
  assert.match(page.data.result, /1045\.8 Ah/);
  assert.match(page.data.result, /至少需要：3 组/);
  assert.equal(page.data.history.length, 1);
  assert.equal(toasts.length, 0);
});

test('a target exactly met is reported as met', () => {
  const { page } = createPage({ bLoad: '100', bGroups: '2', bAh: '400', bHealth: '100', bFactor: '100', bTarget: '8' });
  page.calculate();
  assert.match(page.data.result, /满足目标时间/);
  assert.match(page.data.result, /至少需要：2 组/);
});

test('invalid or overflowing inputs do not save history', () => {
  for (const values of [
    { bGroups: '1.5' }, { bHealth: '101' }, { bFactor: '0' },
    { bLoad: '' }, { bAh: 'Infinity' }, { bLoad: '1e308', bTarget: '1e308' }
  ]) {
    const { page, toasts } = createPage(values);
    page.calculate();
    assert.equal(page.data.result, '');
    assert.equal(page.data.history.length, 0);
    assert.equal(toasts.length, 1);
  }
});
