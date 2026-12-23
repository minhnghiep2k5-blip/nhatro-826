const fs = require("fs"),
  assert = require("assert/strict"),
  dotenv = require("../../backend/node_modules/dotenv"),
  {
    chromium,
  } = require("D:/ĐATN Phòng trọ/.tmp-h01-tools/node_modules/playwright-core");
(async () => {
  const e = dotenv.parse(fs.readFileSync(".local/hosting-admin-check.env")),
    b = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const p = await b.newPage({ viewport: { width: 360, height: 900 } });
    let writes = 0;
    await p.route("**/invoices/*/payments", async (r) => {
      if (r.request().method() === "POST") {
        writes++;
        await r.abort();
      } else await r.continue();
    });
    await p.goto("https://nhatro-826.vercel.app/login");
    await p.getByLabel("Email", { exact: true }).fill(e.ADMIN_EMAIL);
    await p.getByLabel("Mật khẩu", { exact: true }).fill(e.ADMIN_PASSWORD);
    await p.getByRole("button", { name: "Đăng nhập", exact: true }).click();
    await p.waitForURL("**/admin", { timeout: 60000 });
    await p.goto(
      "https://nhatro-826.vercel.app/admin/invoices?keyword=HDN-2026-003",
    );
    const row = p.getByRole("row").filter({ hasText: "HDN-2026-003" });
    await row.getByRole("button", { name: "Thu tiền", exact: true }).click();
    const input = p.getByLabel("Số tiền thu (VNĐ)", { exact: true }),
      button = p.getByRole("button", {
        name: "Xác nhận thu tiền",
        exact: true,
      });
    await input.fill("1.5");
    await p
      .getByText("Nhập số tiền nguyên đồng, không dùng phần thập phân", {
        exact: true,
      })
      .waitFor();
    assert.ok(await button.isDisabled());
    await input.fill("1");
    assert.ok(await button.isEnabled());
    await input.fill("1.5");
    assert.ok(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await p.screenshot({
      path: "report/images/hosted-edge-dec23/fractional-blocked-mobile.png",
      fullPage: true,
    });
    assert.equal(writes, 0);
    const out = {
      checkedAt: new Date().toISOString(),
      status: "passed",
      fractionalBlocked: true,
      integerEnabled: true,
      noMobilePageOverflow: true,
      paymentWrites: 0,
      scope: "Deployed UI validation only; confirmation never clicked",
    };
    fs.writeFileSync(
      "tasks/payment-input-browser-dec23.json",
      JSON.stringify(out, null, 2),
    );
    console.log(JSON.stringify(out));
  } finally {
    await b.close();
  }
})().catch(() => {
  console.error(
    "Payment UI verification failed; no payment confirmation attempted",
  );
  process.exitCode = 1;
});
