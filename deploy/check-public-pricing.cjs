// Read-only post-deploy check. No credentials or admin mutations.
const assert = require('node:assert/strict');
const base = (process.env.API_BASE_URL || 'https://nhatro-826-api.onrender.com/api/v1').replace(/\/$/, '');
async function get(path) {
  const response = await fetch(base + path, { signal: AbortSignal.timeout(30000) });
  assert.ok(response.ok, `${path}: HTTP ${response.status}`);
  const json = await response.json();
  assert.equal(json.success, true);
  return json.data;
}
function checkWater(water, checkDate = false) {
  assert.ok(water, 'Missing effective water tariff');
  assert.equal(water.pricingMethod, 'per_room');
  assert.equal(Number(water.unitPrice), 15000);
  if (checkDate && process.env.EXPECTED_WATER_DATE) {
    assert.equal(water.effectiveFrom, process.env.EXPECTED_WATER_DATE);
  }
}
(async () => {
  checkWater((await get('/pricing')).water, true);
  const rooms = await get('/rooms?limit=1');
  assert.ok(rooms.length > 0, 'No public room available for detail verification');
  checkWater((await get('/rooms/' + encodeURIComponent(rooms[0].slug))).pricing.water);
  console.log('PASS public pricing and room detail: 15000 VND/room/month');
  if (process.env.EXPECTED_WATER_DATE) console.log('PASS effective date:', process.env.EXPECTED_WATER_DATE);
})().catch(error => { console.error(error.message); process.exitCode = 1; });
