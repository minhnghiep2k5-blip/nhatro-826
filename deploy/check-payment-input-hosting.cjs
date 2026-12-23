const fs = require("fs"),
  assert = require("assert/strict"),
  dotenv = require("../backend/node_modules/dotenv");
(async () => {
  const base = "https://nhatro-826-api.onrender.com/api/v1",
    e = dotenv.parse(fs.readFileSync(".local/hosting-admin-check.env")),
    s = JSON.parse(fs.readFileSync(".local/hosted-edge-dec23-state.json"));
  const health = await fetch(base + "/health", {
    signal: AbortSignal.timeout(60000),
  });
  const h = await health.json();
  console.log("Revision", h.data?.revision || h.revision);
  const auth = await fetch(base + "/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: e.ADMIN_EMAIL, password: e.ADMIN_PASSWORD }),
    signal: AbortSignal.timeout(60000),
  });
  assert.equal(auth.status, 200);
  const token = (await auth.json()).data.accessToken;
  const checks = [];
  for (const [amount, code] of [
    [1.5, "SYS_002"],
    ["1.5", "SYS_002"],
    [1000000000000, "SYS_002"],
    [1, "PAY_002"],
  ]) {
    const r = await fetch(
      base + "/admin/invoices/" + s.invoice.id + "/payments",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token,
        },
        body: JSON.stringify({
          amount,
          method: "cash",
          note: "Validation probe on already-cancelled synthetic invoice; no payment allowed",
        }),
        signal: AbortSignal.timeout(60000),
      },
    );
    const b = await r.json();
    checks.push({ amount, status: r.status, code: b.error?.code });
    assert.equal(r.status, 400);
    assert.equal(b.error?.code, code);
  }
  const out = {
    checkedAt: new Date().toISOString(),
    status: "passed",
    revision: h.data?.revision || h.revision,
    invoiceId: s.invoice.id,
    scope:
      "Validation probes on cancelled synthetic invoice, no payment writes",
    checks,
  };
  fs.writeFileSync(
    "tasks/payment-input-hosting-dec23.json",
    JSON.stringify(out, null, 2),
  );
  console.log(JSON.stringify(out));
})().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
