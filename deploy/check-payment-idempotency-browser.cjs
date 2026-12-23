const fs = require("fs"),
  assert = require("assert/strict"),
  { randomUUID } = require("crypto");
const {
  chromium,
} = require("D:/ĐATN Phòng trọ/.tmp-h01-tools/node_modules/playwright-core");
const hosted = process.argv.includes("--hosting"),
  tag = hosted ? "hosting" : "local";
const base = hosted
    ? "https://nhatro-826-api.onrender.com/api/v1"
    : "http://127.0.0.1:3011/api/v1",
  web = hosted ? "https://nhatro-826.vercel.app" : "http://127.0.0.1:5181";
const cred = hosted
  ? require("../backend/node_modules/dotenv").parse(
      fs.readFileSync(".local/hosting-admin-check.env"),
    )
  : { ADMIN_EMAIL: "admin@nhatro826.vn", ADMIN_PASSWORD: "Admin@826" };
let token, browser;
const evidence = {
  checkedAt: new Date().toISOString(),
  scope: tag,
  checks: [],
};
async function call(url, method = "GET", body) {
  const r = await fetch(base + url, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: "Bearer " + token } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(60000),
  });
  const b = await r.json();
  return { status: r.status, ...b };
}
async function ok(url, method, body) {
  const r = await call(url, method, body);
  assert.ok(r.status >= 200 && r.status < 300, url + " " + r.status);
  return r.data;
}
(async () => {
  if (hosted) {
    const h = await ok("/health");
    evidence.revision = h.revision;
    assert.equal(
      h.revision,
      process.env.EXPECTED_REVISION,
      "Deploy revision required",
    );
  }
  token = (
    await ok("/auth/login", "POST", {
      email: cred.ADMIN_EMAIL,
      password: cred.ADMIN_PASSWORD,
    })
  ).accessToken;
  const baseline = (await ok("/admin/invoices?limit=100")).map((x) => ({
    id: x.id,
    totalAmount: x.totalAmount,
    paidAmount: x.paidAmount,
    status: x.status,
  }));
  const room = await ok("/admin/rooms", "POST", {
    code: "ID-" + tag + "-" + Date.now().toString().slice(-7),
    name: "MO PHONG GUI LAP - KHONG CHO THUE",
    floor: 1,
    area: 20,
    price: 1500000,
    deposit: 0,
    maxOccupants: 1,
    isVisible: false,
  });
  const tenant = await ok("/admin/tenants", "POST", {
    fullName: "MO PHONG IDEMPOTENCY",
    phone: "0900000000",
    idCardNumber: "ID-" + Date.now(),
  });
  const contract = await ok("/admin/contracts", "POST", {
    roomId: Number(room.id),
    startDate: "2026-12-01",
    endDate: "2026-12-31",
    monthlyRent: 1500000,
    deposit: 0,
    occupants: 1,
    electricStartReading: 0,
    tenants: [{ tenantId: Number(tenant.id), isRepresentative: true }],
    services: [],
    terms: "MO PHONG KIEM THU KHONG PHAI DOANH THU THUC",
  });
  await ok("/admin/meter-readings/bulk", "PUT", {
    period: "2026-12",
    readingDate: "2026-12-31",
    readings: [{ roomId: Number(room.id), electricOld: 0, electricNew: 40 }],
  });
  const invoice = (
    await ok("/admin/invoices/generate", "POST", {
      period: "2026-12",
      contractIds: [Number(contract.id)],
    })
  ).generated[0];
  const url = "/admin/invoices/" + invoice.id;
  fs.writeFileSync(
    ".local/idempotency-" + tag + "-fixture.json",
    JSON.stringify(
      {
        roomId: room.id,
        contractId: contract.id,
        invoiceId: invoice.id,
        baseline,
      },
      null,
      2,
    ),
  );
  await ok(url + "/issue", "POST", {});
  browser = await chromium.launch({ channel: "chrome", headless: true });
  const page = await browser.newPage({
    viewport: { width: 1280, height: 900 },
  });
  page.setDefaultTimeout(30000);
  await page.goto(web + "/login");
  await page.getByLabel("Email", { exact: true }).fill(cred.ADMIN_EMAIL);
  await page.getByLabel("Mật khẩu", { exact: true }).fill(cred.ADMIN_PASSWORD);
  await page.getByRole("button", { name: "Đăng nhập", exact: true }).click();
  await page.waitForURL("**/admin");
  await page.goto(
    web + "/admin/invoices?keyword=" + encodeURIComponent(room.code),
  );
  await page.getByRole("button", { name: "Thu tiền", exact: true }).click();
  await page.getByLabel("Số tiền thu (VNĐ)").fill("100000");
  let lost,
    key,
    posts = 0,
    done;
  const dropped = new Promise((resolve) => (done = resolve));
  await page.route(
    "**/admin/invoices/" + invoice.id + "/payments",
    async (route) => {
      if (route.request().method() !== "POST") return route.continue();
      posts++;
      key = route.request().postDataJSON().idempotencyKey;
      const response = await route.fetch();
      lost = await response.json();
      assert.equal(response.status(), 201);
      await route.abort("failed");
      done();
    },
  );
  await page
    .getByRole("button", { name: "Xác nhận thu tiền", exact: true })
    .click();
  await Promise.race([
    dropped,
    new Promise((_, reject) =>
      setTimeout(() => reject(Error("Dropped-response timeout")), 30000),
    ),
  ]);
  assert.ok(lost.data.payment.id);
  assert.equal(lost.data.replayed, false);
  assert.equal(posts, 1);
  evidence.checks.push(
    "Real server committed; response deliberately dropped; no automatic retry",
  );
  await page.unroute("**/admin/invoices/" + invoice.id + "/payments");
  await page.reload();
  await page
    .getByRole("button", { name: "Kiểm tra khoản thu", exact: true })
    .click();
  assert.equal(
    await page.getByLabel("Số tiền thu (VNĐ)").inputValue(),
    "100000",
  );
  assert.equal(await page.getByLabel("Số tiền thu (VNĐ)").isDisabled(), true);
  const dir = "report/images/payment-idempotency-" + tag;
  fs.mkdirSync(dir, { recursive: true });
  await page.screenshot({ path: dir + "/pending-reload.png", fullPage: true });
  const response = page.waitForResponse(
    (r) =>
      r.url().endsWith(url + "/payments") && r.request().method() === "POST",
  );
  await page
    .getByRole("button", { name: "Xác nhận lại khoản thu", exact: true })
    .click();
  const rr = await response;
  const replay = (await rr.json()).data;
  assert.equal(rr.request().postDataJSON().idempotencyKey, key);
  assert.equal(replay.replayed, true);
  assert.equal(replay.payment.id, lost.data.payment.id);
  assert.equal(replay.invoice.paidAmount, 100000);
  evidence.checks.push(
    "Reload and explicit UI retry uses original key and returns same receipt",
  );
  const p = {
    amount: 200000,
    method: "cash",
    idempotencyKey: randomUUID(),
    referenceCode: "MO-PHONG-IDEMP",
  };
  const rs = await Promise.all([
    call(url + "/payments", "POST", p),
    call(url + "/payments", "POST", p),
    call(url + "/payments", "POST", p),
  ]);
  assert.ok(rs.every((r) => r.status === 201));
  assert.equal(new Set(rs.map((r) => r.data.payment.id)).size, 1);
  assert.equal(rs.filter((r) => !r.data.replayed).length, 1);
  evidence.checks.push(
    "Three concurrent partial requests create one additional receipt",
  );
  const conflict = await call(url + "/payments", "POST", {
    ...p,
    amount: 200001,
  });
  assert.equal(conflict.status, 409);
  assert.equal(conflict.error.code, "PAY_004");
  evidence.checks.push("Changed payload under same key rejected");
  for (const id of [lost.data.payment.id, rs[0].data.payment.id])
    await ok("/admin/payments/" + id + "/reverse", "POST", {
      idempotencyKey: randomUUID(),
      note: "Hoan tac thu mo phong kiem gui lap",
    });
  await ok(url + "/cancel", "POST", {
    cancelReason: "Ket thuc kiem thu mo phong gui lap",
  });
  const after = await ok(url + "/payments", "POST", p);
  assert.equal(after.replayed, true);
  assert.ok(after.payment.reversedAt);
  assert.equal(after.invoice.paidAmount, 0);
  evidence.checks.push(
    "Replay after reversal and cancellation never charges again",
  );
  const detail = await ok(url);
  assert.equal(detail.payments.length, 2);
  assert.ok(detail.payments.every((p) => p.reversedAt));
  const final = await ok("/admin/invoices?limit=100");
  for (const old of baseline) {
    const row = final.find((x) => Number(x.id) === Number(old.id));
    assert.deepEqual(
      {
        id: row.id,
        totalAmount: row.totalAmount,
        paidAmount: row.paidAmount,
        status: row.status,
      },
      old,
    );
  }
  evidence.checks.push("Existing invoice amounts and statuses unchanged");
  evidence.fixture = {
    roomId: room.id,
    contractId: contract.id,
    invoiceId: invoice.id,
    receipts: 2,
    netPaid: 0,
    cancelled: true,
  };
  evidence.oldInvoicesUnchanged = baseline.length;
  evidence.status = "passed";
  fs.writeFileSync(
    "tasks/payment-idempotency-" + tag + "-browser.json",
    JSON.stringify(evidence, null, 2),
  );
  console.log(JSON.stringify(evidence));
})()
  .catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (browser) await browser.close();
  });
