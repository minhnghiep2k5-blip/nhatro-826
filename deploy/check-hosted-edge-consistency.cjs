const fs = require("fs"),
  assert = require("assert/strict"),
  mysql = require("../backend/node_modules/mysql2/promise"),
  dotenv = require("../backend/node_modules/dotenv"),
  { databaseSsl } = require("../backend/dist/core/database/database-ssl");
(async () => {
  const e = dotenv.parse(fs.readFileSync(".local/hosting-week7.env")),
    s = JSON.parse(fs.readFileSync(".local/hosted-edge-dec23-state.json"));
  const c = await mysql.createConnection({
    host: e.DB_HOST,
    port: Number(e.DB_PORT),
    user: e.DB_USERNAME,
    password: e.DB_PASSWORD,
    database: e.DB_NAME,
    ssl: databaseSsl({ DB_SSL: "true" }),
  });
  try {
    await c.query("START TRANSACTION READ ONLY");
    const [invoices] = await c.query(
      "SELECT id,status,total_amount,paid_amount,replaces_invoice_id FROM invoices WHERE contract_id=? ORDER BY id",
      [s.contract.id],
    );
    const [payments] = await c.query(
      "SELECT id,amount,reversed_at FROM payments WHERE invoice_id=?",
      [s.invoice.id],
    );
    const [[events]] = await c.query(
      "SELECT COUNT(*) n FROM financial_events WHERE contract_id=? AND event_kind='payment_reversed'",
      [s.contract.id],
    );
    const [[room]] = await c.query("SELECT is_visible FROM rooms WHERE id=?", [
      s.room.id,
    ]);
    assert.equal(invoices.length, 2);
    assert.ok(
      invoices.every(
        (i) => i.status === "cancelled" && Number(i.paid_amount) === 0,
      ),
    );
    assert.equal(
      Number(invoices[1].replaces_invoice_id),
      Number(invoices[0].id),
    );
    assert.equal(payments.length, 1);
    assert.ok(payments[0].reversed_at);
    assert.equal(events.n, 1);
    assert.equal(Number(room.is_visible), 0);
    const r = {
      checkedAt: new Date().toISOString(),
      status: "passed",
      invoices: invoices.map((x) => ({
        id: x.id,
        status: x.status,
        total: Number(x.total_amount),
        paid: Number(x.paid_amount),
        replacesInvoiceId: x.replaces_invoice_id,
      })),
      paymentCount: 1,
      reversedPaymentCount: 1,
      reversalEventCount: 1,
      roomHidden: true,
      netReceipt: 0,
    };
    fs.writeFileSync(
      "tasks/hosted-edge-consistency-dec23.json",
      JSON.stringify(r, null, 2),
    );
    console.log(JSON.stringify(r));
    await c.rollback();
  } finally {
    await c.end();
  }
})().catch((e) => {
  console.error(e.code || e.name);
  process.exitCode = 1;
});
