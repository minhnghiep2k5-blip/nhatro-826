const fs = require("fs"),
  assert = require("assert/strict");
const { DataSource } = require("../backend/node_modules/typeorm");
const {
  DashboardService,
} = require("../backend/dist/features/dashboard/services/dashboard.service");
(async () => {
  const env = require("../backend/node_modules/dotenv").parse(
    fs.readFileSync("backend/.env"),
  );
  const db = JSON.parse(
    fs.readFileSync(".local/recovery-runtime.json"),
  ).database;
  assert.match(db, /^nhatro826_restore_w9_\d+$/);
  assert.ok(
    ["localhost", "127.0.0.1", "::1"].includes(env.DB_HOST || "localhost"),
  );
  const ds = new DataSource({
    type: "mysql",
    host: env.DB_HOST || "localhost",
    port: Number(env.DB_PORT || 3306),
    username: env.DB_USERNAME,
    password: env.DB_PASSWORD,
    database: db,
  });
  await ds.initialize();
  const q = ds.createQueryRunner();
  await q.connect();
  try {
    // Connection-local temporary tables shadow restored tables; no original rows are edited.
    await q.query(
      "CREATE TEMPORARY TABLE rooms (id INT,code VARCHAR(20),name VARCHAR(50))",
    );
    await q.query("INSERT INTO rooms VALUES (1,'TEST','Synthetic room')");
    await q.query(
      "CREATE TEMPORARY TABLE invoices (id INT,code VARCHAR(20),period VARCHAR(7),status VARCHAR(20),due_date DATE,room_id INT,total_amount DECIMAL(12,0),paid_amount DECIMAL(12,0),subtotal DECIMAL(12,0),discount_amount DECIMAL(12,0))",
    );
    await q.query(
      "CREATE TEMPORARY TABLE invoice_items (invoice_id INT,amount DECIMAL(12,0))",
    );
    await q.query(
      "CREATE TEMPORARY TABLE payments (invoice_id INT,amount DECIMAL(12,0),reversed_at DATETIME NULL)",
    );
    for (let id = 1; id <= 7; id++)
      await q.query(
        "INSERT INTO invoices VALUES (?,?,?, ?,?,1,1000,200,1100,100)",
        [
          id,
          "TEST-" + id,
          "2026-12",
          id === 6 ? "cancelled" : id === 7 ? "draft" : "partially_paid",
          "2026-12-25",
        ],
      );
    await q.query(
      "INSERT INTO invoice_items VALUES (1,600),(1,500),(3,1000),(4,1100),(5,1100),(6,1100),(7,1100)",
    );
    await q.query(
      "INSERT INTO payments VALUES (1,200,NULL),(1,50,'2026-12-20'),(3,200,NULL),(4,100,NULL),(5,1000,NULL)",
    );
    await q.query("UPDATE invoices SET paid_amount=1000 WHERE id=5");
    const service = new DashboardService({
      query: (...args) => q.query(...args),
    });
    const rows = await service.getDebtReport();
    assert.equal(rows.length, 5);
    const byId = (id) => rows.find((r) => r.id === id);
    assert.equal(byId(1).needsReview, false);
    assert.equal(byId(1).remainingAmount, 800);
    assert.ok(byId(2).reviewReasons.includes("Thiếu chi tiết hóa đơn"));
    assert.ok(byId(3).reviewReasons.includes("Tổng tiền không khớp chi tiết"));
    assert.ok(byId(4).reviewReasons.includes("Số đã thu không khớp phiếu thu"));
    assert.ok(
      byId(5).reviewReasons.includes("Trạng thái chưa thu không khớp số dư"),
    );
    const result = {
      checkedAt: new Date().toISOString(),
      scope:
        "Real MySQL connection-local temporary tables; no production writes",
      checks: [
        "Valid multi-line discounted invoice and non-reversed receipts qualify",
        "Missing items flagged",
        "Total mismatch flagged",
        "Receipt mismatch flagged",
        "Zero-balance unpaid status flagged",
        "Draft/cancelled excluded",
        "Reversed receipt ignored",
      ],
      status: "passed",
    };
    fs.writeFileSync(
      "tasks/dashboard-debt-quality-test.json",
      JSON.stringify(result, null, 2),
    );
    console.log(JSON.stringify(result));
  } finally {
    await q.release();
    await ds.destroy();
  }
})().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
