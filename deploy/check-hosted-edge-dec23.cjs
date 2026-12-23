const fs = require("fs"),
  assert = require("assert/strict"),
  { randomUUID } = require("crypto"),
  dotenv = require("../backend/node_modules/dotenv");
const base = "https://nhatro-826-api.onrender.com/api/v1",
  file = ".local/hosted-edge-dec23-state.json";
const s = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file)) : {};
const save = () => fs.writeFileSync(file, JSON.stringify(s, null, 2));
const result = {
  checkedAt: new Date().toISOString(),
  scope: "Real hosted API, separate hidden synthetic fixture; no browser claim",
  checks: [],
  resumed: Object.keys(s).length > 0,
};
async function call(route, method = "GET", body, token) {
  const r = await fetch(base + route, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: "Bearer " + token } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(60000),
  });
  const b = await r.json();
  return { status: r.status, data: b.data, code: b.error?.code };
}
async function ok(route, method, body, token) {
  const r = await call(route, method, body, token);
  assert.ok(
    r.status >= 200 && r.status < 300,
    route + " HTTP " + r.status + " " + r.code,
  );
  return r.data;
}
async function rejected(name, route, method, body, token, status, code) {
  const r = await call(route, method, body, token);
  assert.equal(r.status, status, name);
  if (code) assert.equal(r.code, code, name);
  result.checks.push({ name, status: r.status, code: r.code, passed: true });
}
(async () => {
  const a = dotenv.parse(fs.readFileSync(".local/hosting-admin-check.env")),
    u = dotenv.parse(fs.readFileSync(".local/hosting-customer-check.env"));
  const admin = (
    await ok("/auth/login", "POST", {
      email: a.ADMIN_EMAIL,
      password: a.ADMIN_PASSWORD,
    })
  ).accessToken;
  const customer = (
    await ok("/auth/login", "POST", {
      email: u.CUSTOMER_EMAIL,
      password: u.CUSTOMER_PASSWORD,
    })
  ).accessToken;
  const list = async () =>
    await ok("/admin/invoices?limit=100", "GET", undefined, admin);
  const headers = (rows) =>
    rows
      .map((x) => ({
        id: x.id,
        totalAmount: x.totalAmount,
        paidAmount: x.paidAmount,
        status: x.status,
      }))
      .sort((a, b) => Number(a.id) - Number(b.id));
  if (!s.baseline) {
    s.baseline = headers(await list());
    save();
  }
  if (!s.room) {
    s.room = await ok(
      "/admin/rooms",
      "POST",
      {
        code: "MP-EDGE-DEC23",
        name: "MO PHONG KIEM NGOAI LE - KHONG CHO THUE",
        floor: 1,
        area: 20,
        price: 1500000,
        deposit: 0,
        maxOccupants: 1,
        isVisible: false,
        description: "Du lieu mo phong kiem thu, khong phai doanh thu thuc.",
      },
      admin,
    );
    save();
  }
  if (!s.tenant) {
    s.tenant = await ok(
      "/admin/tenants",
      "POST",
      {
        fullName: "MO PHONG NGOAI LE DEC23",
        phone: "0900000000",
        idCardNumber: "TEST-EDGE-DEC23",
      },
      admin,
    );
    save();
  }
  if (!s.contract) {
    s.contract = await ok(
      "/admin/contracts",
      "POST",
      {
        roomId: Number(s.room.id),
        startDate: "2026-12-01",
        endDate: "2026-12-31",
        monthlyRent: 1500000,
        deposit: 0,
        occupants: 1,
        electricStartReading: 0,
        tenants: [{ tenantId: Number(s.tenant.id), isRepresentative: true }],
        services: [],
        terms: "MO PHONG KIEM THU NGOAI LE - KHONG PHAI HOP DONG THUC",
      },
      admin,
    );
    save();
  }
  if (!s.meter) {
    await ok(
      "/admin/meter-readings/bulk",
      "PUT",
      {
        period: "2026-12",
        readingDate: "2026-12-31",
        readings: [
          { roomId: Number(s.room.id), electricOld: 0, electricNew: 40 },
        ],
      },
      admin,
    );
    s.meter = true;
    save();
  }
  const generate = () =>
    ok(
      "/admin/invoices/generate",
      "POST",
      { period: "2026-12", contractIds: [Number(s.contract.id)] },
      admin,
    );
  if (!s.invoice) {
    const g = await generate();
    assert.equal(g.generated.length, 1);
    s.invoice = g.generated[0];
    save();
  }
  const url = "/admin/invoices/" + s.invoice.id;
  const payment = {
    amount: 1655000,
    method: "cash",
    referenceCode: "MO-PHONG-EDGE-DEC23",
    note: "Thu mo phong de kiem thu; hoan tac sau phep kiem",
  };
  if (!s.prechecks) {
    await rejected(
      "Anonymous cannot record payment",
      url + "/payments",
      "POST",
      payment,
      undefined,
      401,
    );
    await rejected(
      "Customer cannot record payment",
      url + "/payments",
      "POST",
      payment,
      customer,
      403,
    );
    await rejected(
      "Draft invoice rejects payment",
      url + "/payments",
      "POST",
      payment,
      admin,
      400,
      "PAY_002",
    );
    const g = await generate();
    assert.equal(g.generated.length, 0);
    assert.ok(g.skipped.some((x) => x.reason === "INV_002"));
    result.checks.push({ name: "Duplicate generation skipped", passed: true });
    s.prechecks = result.checks.slice();
    save();
  } else result.checks.push(...s.prechecks);
  if (!s.issued) {
    await ok(url + "/issue", "POST", {}, admin);
    s.issued = true;
    save();
  }
  if (!s.amountChecks) {
    await rejected(
      "Zero amount rejected",
      url + "/payments",
      "POST",
      { ...payment, amount: 0 },
      admin,
      400,
    );
    await rejected(
      "Negative amount rejected",
      url + "/payments",
      "POST",
      { ...payment, amount: -1 },
      admin,
      400,
    );
    await rejected(
      "Overpayment rejected",
      url + "/payments",
      "POST",
      { ...payment, amount: 1655001 },
      admin,
      400,
      "PAY_001",
    );
    s.amountChecks = result.checks.slice(-3);
    save();
  } else result.checks.push(...s.amountChecks);
  if (!s.payment) {
    const rs = await Promise.all([
      call(url + "/payments", "POST", payment, admin),
      call(url + "/payments", "POST", payment, admin),
    ]);
    s.concurrentStatuses = rs.map((x) => x.status).sort();
    s.payment = rs.find((x) => x.status === 201)?.data?.payment;
    save();
    assert.deepEqual(s.concurrentStatuses, [201, 400]);
    assert.ok(s.payment);
  }
  result.checks.push({
    name: "Concurrent full-debt receipts accepted once",
    statuses: s.concurrentStatuses,
    passed: true,
    limitation: "Does not prove idempotency for repeated partial payments",
  });
  if (!s.blockCancel) {
    await rejected(
      "Paid invoice cannot be cancelled",
      url + "/cancel",
      "POST",
      { cancelReason: "MO PHONG kiem chan huy da thu" },
      admin,
      400,
      "INV_005",
    );
    s.blockCancel = true;
    save();
  } else
    result.checks.push({
      name: "Paid invoice cannot be cancelled",
      passed: true,
    });
  if (!s.reverseBody) {
    s.reverseBody = {
      idempotencyKey: randomUUID(),
      note: "MO PHONG hoan tac khoan thu kiem thu DEC23",
    };
    save();
  }
  if (!s.reversed) {
    await ok(
      "/admin/payments/" + s.payment.id + "/reverse",
      "POST",
      s.reverseBody,
      admin,
    );
    s.reversed = true;
    save();
  }
  const replay = await ok(
    "/admin/payments/" + s.payment.id + "/reverse",
    "POST",
    s.reverseBody,
    admin,
  );
  assert.ok(replay);
  result.checks.push({
    name: "Payment reversal retry returns successfully",
    passed: true,
  });
  await rejected(
    "Second reversal with different key rejected",
    "/admin/payments/" + s.payment.id + "/reverse",
    "POST",
    { ...s.reverseBody, idempotencyKey: randomUUID() },
    admin,
    409,
  );
  if (!s.cancelled) {
    await ok(
      url + "/cancel",
      "POST",
      { cancelReason: "MO PHONG da hoan tac, kiem lap lai" },
      admin,
    );
    s.cancelled = true;
    save();
  }
  if (!s.replacement) {
    const g = await generate();
    assert.equal(g.generated.length, 1);
    s.replacement = g.generated[0];
    save();
  }
  const detail = await ok(
    "/admin/invoices/" + s.replacement.id,
    "GET",
    undefined,
    admin,
  );
  assert.equal(Number(detail.replacesInvoiceId), Number(s.invoice.id));
  assert.equal(Number(detail.totalAmount), 1655000);
  result.checks.push({
    name: "Regeneration links cancelled predecessor and preserves amount",
    passed: true,
  });
  if (!s.finished) {
    await ok(
      "/admin/invoices/" + s.replacement.id + "/cancel",
      "POST",
      { cancelReason: "MO PHONG ket thuc kiem, khong de cong no thu" },
      admin,
    );
    s.finished = true;
    save();
  }
  const old = await ok(url, "GET", undefined, admin),
    last = await ok(
      "/admin/invoices/" + s.replacement.id,
      "GET",
      undefined,
      admin,
    );
  assert.equal(old.status, "cancelled");
  assert.equal(last.status, "cancelled");
  assert.equal(Number(old.paidAmount), 0);
  assert.equal(Number(last.paidAmount), 0);
  const rows = await list();
  assert.deepEqual(
    headers(
      rows.filter((x) => s.baseline.some((b) => Number(b.id) === Number(x.id))),
    ),
    s.baseline,
  );
  result.checks.push({
    name: "Prior invoice headers unchanged; synthetic invoices cancelled with zero paid",
    passed: true,
  });
  result.existingInvoiceCount = s.baseline.length;
  result.ids = {
    room: s.room.id,
    contract: s.contract.id,
    invoice: s.invoice.id,
    replacement: s.replacement.id,
    payment: s.payment.id,
  };
  result.status = "passed";
  result.syntheticNetReceipt = 0;
})()
  .catch((e) => {
    result.status = "failed";
    result.error = e.message;
    console.error(e.message);
    process.exitCode = 1;
  })
  .finally(() => {
    fs.writeFileSync(
      "tasks/hosted-edge-dec23.json",
      JSON.stringify(result, null, 2),
    );
    console.log(JSON.stringify(result));
  });
