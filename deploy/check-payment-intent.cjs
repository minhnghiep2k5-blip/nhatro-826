const assert = require("assert/strict"),
  path = require("path"),
  fs = require("fs");
(async () => {
  const m = await import(
    require("url").pathToFileURL(
      path.resolve(
        __dirname,
        "../frontend/src/features/billing/services/payment-intent.ts",
      ),
    )
  );
  const map = new Map();
  const store = {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => map.set(k, v),
    removeItem: (k) => map.delete(k),
  };
  const p = { amount: 100000, method: "cash" },
    a = m.getOrCreatePaymentIntent(1, 1, p, store);
  assert.deepEqual(
    m.getOrCreatePaymentIntent(
      1,
      1,
      { amount: 200000, method: "bank_transfer" },
      store,
    ),
    a,
  );
  assert.deepEqual(m.readPaymentIntent(1, 1, store), a);
  assert.notEqual(
    m.getOrCreatePaymentIntent(2, 1, p, store).idempotencyKey,
    a.idempotencyKey,
  );
  assert.notEqual(
    m.getOrCreatePaymentIntent(1, 2, p, store).idempotencyKey,
    a.idempotencyKey,
  );
  m.clearPaymentIntent(1, 1, store);
  assert.notEqual(
    m.getOrCreatePaymentIntent(1, 1, p, store).idempotencyKey,
    a.idempotencyKey,
  );
  const broken = {
    ...store,
    setItem: () => {
      throw Error("storage disabled");
    },
  };
  assert.throws(() => m.getOrCreatePaymentIntent(9, 9, p, broken));
  map.set("nhatro826:payment-intent:8:8", '{"amount":-1}');
  assert.throws(() => m.getOrCreatePaymentIntent(8, 8, p, store));
  fs.writeFileSync(
    path.resolve(__dirname, "../tasks/payment-intent-check.json"),
    JSON.stringify(
      {
        checkedAt: new Date().toISOString(),
        passed: 7,
        checks: [
          "same key and frozen payload",
          "reload readback",
          "owner isolation",
          "invoice isolation",
          "new key after confirmed success",
          "storage failure stops submission",
          "invalid cache fails closed",
        ],
      },
      null,
      2,
    ),
  );
  console.log("7 intent checks passed");
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
