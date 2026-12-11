// Logic checks with DOM stubs; deliberately not a browser/layout/E2E test.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const file = path.resolve(__dirname, '../weekly/TUAN_5_MOCKUP.html');
const html = fs.readFileSync(file, 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
new vm.Script(script);
const nodes = Object.fromEntries([...html.matchAll(/id="([^"]+)"/g)].map(([, id]) => [id, {
  value: '', hidden: true, textContent: '', innerHTML: '', disabled: false,
  setAttribute() {}, scrollIntoView() {}, reportValidity() { return true; },
}]));
for (const [id, value] of Object.entries({ 'load-state': 'ready', budget: 'any', people: '2',
  'ai-state': 'ready', 'auth-state': 'signed', 'contract-state': 'active',
  'invoice-state': 'unpaid', 'customer-name': 'Khách mô phỏng', count: '2', 'move-in': '2027-01-01' })) nodes[id].value = value;
const context = vm.createContext({ Intl, Date, document: {
  getElementById: id => { assert.ok(nodes[id], `Missing element ${id}`); return nodes[id]; },
  querySelector: () => ({ innerHTML: '' }), addEventListener() {},
}, window: { addEventListener() {} } });
vm.runInContext(script.replace("window.addEventListener('hashchange',render);render();", ''), context);
let passed = 0;
function check(name, fn) { fn(); passed++; console.log(`PASS ${name}`); }
const run = source => vm.runInContext(source, context);
check('Six H01 screens', () => assert.equal([...html.matchAll(/<section id=/g)].length, 6));
check('Room images resolve', () => { for (const [, name] of script.matchAll(/image:'([^']+)'/g)) assert.ok(fs.existsSync(path.resolve(path.dirname(file), '../../backend/uploads/public/rooms', name))); });
check('Strict budget excludes equal price', () => { nodes.budget.value = 'strict'; run('list()'); assert.match(nodes.rooms.innerHTML, /P103/); assert.doesNotMatch(nodes.rooms.innerHTML, /P201/); });
check('Inclusive budget includes equal price', () => { nodes.budget.value = 'inclusive'; run('list()'); assert.match(nodes.rooms.innerHTML, /P201/); });
check('Capacity can produce empty state', () => { nodes.budget.value = 'strict'; nodes.people.value = '3'; run('list()'); assert.equal(nodes.none.hidden, false); });
check('Error and retry', () => { nodes['load-state'].value = 'error'; run('list()'); assert.equal(nodes.retry.hidden, false); nodes.retry.onclick(); assert.equal(nodes.rooms.hidden, false); });
check('Guest cannot submit', () => { nodes['auth-state'].value = 'guest'; run('states()'); assert.equal(nodes['submit-request'].disabled, true); nodes.request.onsubmit({ preventDefault() {} }); assert.equal(nodes.sent.hidden, true); });
check('One request shared with landlord view', () => { nodes['auth-state'].value = 'signed'; nodes.request.onsubmit({ preventDefault() {} }); assert.match(nodes['admin-request'].textContent, /P103.*Chờ xử lý/); nodes.schedule.onclick(); assert.match(nodes.sent.textContent, /Đã hẹn xem/); });
check('Partial payment leaves 295000', () => { nodes['invoice-state'].value = 'partial'; run('states()'); assert.equal(nodes.balance.textContent, '295.000 ₫'); });
check('Paid invoice hides QR', () => { nodes['invoice-state'].value = 'paid'; run('states()'); assert.equal(nodes.balance.textContent, '0 ₫'); assert.equal(nodes['qr-info'].hidden, true); });
check('Unfinalized water has no payable amount', () => { nodes['invoice-state'].value = 'water'; run('states()'); assert.equal(nodes.balance.textContent, 'Chưa chốt'); assert.equal(nodes['qr-info'].hidden, true); });
check('Future contract states labelled proposal', () => { for (const state of ['planned','closing']) { nodes['contract-state'].value = state; run('states()'); assert.match(nodes['contract-note'].textContent, /Thiết kế đề xuất/); } });
check('AI failure clears stale cards', () => { run("chat('inclusive')"); assert.match(nodes.suggestions.innerHTML, /P201/); nodes['ai-state'].value = 'error'; run("chat('inclusive')"); assert.equal(nodes.suggestions.innerHTML, ''); });
console.log(`${passed} logic checks passed. Browser rendering, native validation and keyboard remain unverified.`);
