const fs = require("fs"),
  path = require("path"),
  assert = require("assert/strict"),
  crypto = require("crypto");
const base = "http://127.0.0.1:3013/api/v1",
  dotenv = require("../backend/node_modules/dotenv"),
  mysql = require("../backend/node_modules/mysql2/promise");
(async () => {
  const cfg = JSON.parse(fs.readFileSync(".local/recovery-runtime.json"));
  assert.match(cfg.database, /^nhatro826_restore_w9_\d+$/);
  const env = dotenv.parse(fs.readFileSync("backend/.env"));
  assert.ok(
    ["localhost", "127.0.0.1", "::1"].includes(env.DB_HOST || "localhost"),
  );
  const db = await mysql.createConnection({
    host: env.DB_HOST || "localhost",
    port: Number(env.DB_PORT || 3306),
    user: env.DB_USERNAME,
    password: env.DB_PASSWORD,
    database: cfg.database,
  });
  try {
    const snapshot = async () => ({
      invoices: await db
        .query(
          "SELECT id,total_amount,paid_amount,status FROM invoices ORDER BY id",
        )
        .then((r) => r[0]),
      payments: await db
        .query(
          "SELECT id,amount,reversed_at,idempotency_key,request_hash FROM payments ORDER BY id",
        )
        .then((r) => r[0]),
    });
    const before = await snapshot();
    async function login(file, prefix) {
      const c = dotenv.parse(fs.readFileSync(file));
      const r = await fetch(base + "/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: c[prefix + "_EMAIL"],
          password: c[prefix + "_PASSWORD"],
        }),
        signal: AbortSignal.timeout(30000),
      });
      assert.equal(r.status, 200);
      return (await r.json()).data.accessToken;
    }
    const admin = await login(".local/hosting-admin-check.env", "ADMIN"),
      customer = await login(".local/hosting-customer-check.env", "CUSTOMER");
    async function api(route, token) {
      return fetch(base + route, {
        headers: token ? { Authorization: "Bearer " + token } : {},
        signal: AbortSignal.timeout(20000),
      });
    }
    const checks = [
      "Restored admin and customer credentials authenticate locally",
    ];
    for (const [id, status, paid] of [
      [22, "paid", 1655000],
      [25, "cancelled", 0],
    ]) {
      const r = await api("/admin/invoices/" + id, admin);
      assert.equal(r.status, 200);
      const d = (await r.json()).data;
      assert.equal(d.status, status);
      assert.equal(Number(d.paidAmount), paid);
      assert.equal(d.payments.length, 2);
    }
    checks.push(
      "Restored invoices 22 and 25 keep amounts, statuses and receipts",
    );
    assert.equal((await api("/admin/invoices/22", customer)).status, 403);
    assert.equal((await api("/admin/invoices/22")).status, 401);
    checks.push("Invoice admin routes retain 401/403 authorization");
    const manifest = JSON.parse(
      fs.readFileSync(path.join(cfg.bundle, "manifest.json")),
    );
    let publicCount = 0,
      privateCount = 0;
    for (const a of manifest) {
      const hash = (bytes) =>
        crypto.createHash("sha256").update(bytes).digest("hex");
      if (a.kind === "public") {
        const r = await fetch("http://127.0.0.1:3013/uploads/" + a.rel);
        assert.equal(r.status, 200);
        assert.equal(hash(Buffer.from(await r.arrayBuffer())), a.sha256);
        publicCount++;
      } else {
        const url =
          a.table === "payments"
            ? "/admin/payments/" + a.id + "/proof"
            : "/admin/tenants/" +
              a.id +
              "/id-card/" +
              (a.column === "id_card_front_url" ? "front" : "back");
        for (const [role, token, status] of [
          ["admin", admin, 200],
          ["customer", customer, 403],
          ["anonymous", null, 401],
        ]) {
          const r = await api(url, token);
          assert.equal(r.status, status, role + " restored private file");
          if (role === "admin")
            assert.equal(hash(Buffer.from(await r.arrayBuffer())), a.sha256);
        }
        assert.equal(
          (await fetch("http://127.0.0.1:3013/uploads/" + a.rel)).status,
          404,
        );
        privateCount++;
      }
    }
    checks.push(
      "All linked restored images served locally with matching bytes; private permissions retained",
    );
    const [rows] = await db.query(
      "SELECT idempotency_key FROM payments WHERE invoice_id=25 AND amount=200000",
    );
    assert.equal(rows.length, 1);
    const replay = await fetch(base + "/admin/invoices/25/payments", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + admin,
      },
      body: JSON.stringify({
        amount: 200000,
        method: "cash",
        idempotencyKey: rows[0].idempotency_key,
        referenceCode: "MO-PHONG-IDEMP",
      }),
    });
    assert.equal(replay.status, 201);
    const d = (await replay.json()).data;
    assert.equal(d.replayed, true);
    assert.ok(d.payment.reversedAt);
    assert.equal(d.invoice.paidAmount, 0);
    checks.push(
      "Retry identity survives SQL restore; reversed receipt never charged again",
    );
    assert.deepEqual(await snapshot(), before);
    checks.push(
      "All restored invoice and receipt amounts/statuses unchanged by checks",
    );
    const result = {
      checkedAt: new Date().toISOString(),
      environment: "Isolated local application on restored cloud snapshot",
      database: cfg.database,
      checks,
      publicImagesVerified: publicCount,
      privateImagesVerified: privateCount,
      productionWrites: false,
      externalProvidersDisabled: true,
      status: "passed",
      limitations: [
        "DB-linked files only, not unreferenced bucket objects",
        "20 historical invoices remain without original detail",
        "Local recovery rehearsal, not disaster recovery to new cloud providers",
      ],
    };
    fs.writeFileSync(
      "tasks/recovery-app-20261224.json",
      JSON.stringify(result, null, 2),
    );
    console.log(JSON.stringify(result));
  } finally {
    await db.end();
  }
})().catch((e) => {
  console.error(e.code || e.message);
  process.exitCode = 1;
});
