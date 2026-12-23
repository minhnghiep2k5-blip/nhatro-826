const fs = require("fs"),
  path = require("path"),
  assert = require("assert/strict");
const root = path.resolve(__dirname, "..");
(async () => {
  const backup = JSON.parse(
    fs.readFileSync(path.join(root, "tasks/payment-idempotency-backup.json")),
  );
  assert.ok(backup.restoreCompleted && backup.countsMatch);
  assert.ok(Date.now() - Date.parse(backup.checkedAt) < 3600000);
  const env = require("../backend/node_modules/dotenv").parse(
    fs.readFileSync(path.join(root, ".local/hosting-week7.env")),
  );
  const { DataSource } = require("../backend/node_modules/typeorm");
  const { databaseSsl } = require("../backend/dist/core/database/database-ssl");
  const {
    PaymentIdempotency1798040000000,
  } = require("../backend/dist/core/database/migrations/1798040000000_payment_idempotency");
  const ds = new DataSource({
    type: "mysql",
    host: env.DB_HOST,
    port: Number(env.DB_PORT),
    username: env.DB_USERNAME,
    password: env.DB_PASSWORD,
    database: env.DB_NAME,
    ssl: databaseSsl({ DB_SSL: "true" }),
    migrations: [PaymentIdempotency1798040000000],
  });
  await ds.initialize();
  try {
    const snapshot = async () => ({
      invoices: await ds.query(
        "SELECT id,total_amount,paid_amount,status FROM invoices ORDER BY id",
      ),
      payments: await ds.query(
        "SELECT id,invoice_id,amount,reversed_at FROM payments ORDER BY id",
      ),
    });
    const before = await snapshot();
    const migrated = await ds.runMigrations();
    const after = await snapshot();
    assert.deepEqual(after, before);
    const q = ds.createQueryRunner();
    try {
      const table = await q.getTable("payments");
      assert.ok(
        table.columns.some((c) => c.name === "idempotency_key" && c.isNullable),
      );
      assert.ok(
        table.columns.some((c) => c.name === "request_hash" && c.isNullable),
      );
      assert.ok(
        table.indices.some(
          (i) => i.name === "uq_payments_invoice_idempotency" && i.isUnique,
        ),
      );
    } finally {
      await q.release();
    }
    assert.equal((await ds.runMigrations()).length, 0);
    fs.writeFileSync(
      path.join(root, "tasks/payment-idempotency-migration.json"),
      JSON.stringify(
        {
          checkedAt: new Date().toISOString(),
          migrations: migrated.map((m) => m.name),
          oldInvoicesUnchanged: before.invoices.length,
          oldPaymentsUnchanged: before.payments.length,
          nullableColumns: true,
          uniqueIndex: true,
          secondRunNoop: true,
          backup: "tasks/payment-idempotency-backup.json",
        },
        null,
        2,
      ),
    );
    console.log(
      "Hosting additive migration verified; existing financial records unchanged",
    );
  } finally {
    await ds.destroy();
  }
})().catch((e) => {
  console.error(e.code || e.name);
  process.exitCode = 1;
});
