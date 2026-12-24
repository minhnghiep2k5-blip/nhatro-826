const fs = require("fs"),
  assert = require("assert/strict");
const {
  chromium,
} = require("D:/ĐATN Phòng trọ/.tmp-h01-tools/node_modules/playwright-core");
const hosted = process.argv.includes("--hosting"),
  tag = hosted ? "hosting" : "local",
  web = hosted ? "https://nhatro-826.vercel.app" : "http://127.0.0.1:5183",
  api = hosted
    ? "https://nhatro-826-api.onrender.com/api/v1"
    : "http://127.0.0.1:3013/api/v1";
(async () => {
  if (hosted) {
    const h = await fetch(api + "/health", {
      signal: AbortSignal.timeout(45000),
    });
    assert.equal(h.status, 200);
    assert.equal((await h.json()).data.revision, process.env.EXPECTED_REVISION);
  }
  const c = require("../backend/node_modules/dotenv").parse(
    fs.readFileSync(".local/hosting-admin-check.env"),
  );
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const page = await browser.newPage({
      viewport: { width: 1280, height: 1000 },
    });
    page.setDefaultTimeout(45000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(web + "/login");
    await page.getByLabel("Email", { exact: true }).fill(c.ADMIN_EMAIL);
    await page.getByLabel("Mật khẩu", { exact: true }).fill(c.ADMIN_PASSWORD);
    const summaryPromise = page.waitForResponse(
      (r) => r.url().endsWith("/admin/dashboard/summary") && r.status() === 200,
    );
    await page.getByRole("button", { name: "Đăng nhập", exact: true }).click();
    await page.waitForURL("**/admin");
    const summary = (await (await summaryPromise).json()).data;
    assert.equal(summary.debts.totalRemaining, 18150000);
    assert.equal(summary.debts.readyAmount, 0);
    assert.equal(summary.debts.reviewAmount, 18150000);
    assert.equal(summary.debts.reviewCount, 9);
    await page.getByText("Cần thu · đủ dữ liệu", { exact: true }).waitFor();
    await page
      .getByRole("button", { name: "Chờ kiểm tra (9)", exact: true })
      .click();
    assert.equal(
      await page.getByText("Thiếu chi tiết hóa đơn", { exact: true }).count(),
      9,
    );
    const dir = "report/images/dashboard-quality-" + tag;
    fs.mkdirSync(dir, { recursive: true });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForFunction(() => scrollY === 0);
    await page.screenshot({
      path: dir + "/desktop.png",
      fullPage: true,
      animations: "disabled",
    });
    await page.setViewportSize({ width: 360, height: 800 });
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await page.waitForFunction(
      () => document.querySelector("aside").getBoundingClientRect().right <= 1,
    );
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({
      path: dir + "/mobile.png",
      fullPage: true,
      animations: "disabled",
    });
    await page
      .getByRole("link", { name: "Mở hóa đơn", exact: true })
      .first()
      .click();
    await page.waitForURL("**/admin/invoices?keyword=*");
    let errorState = false;
    if (!hosted) {
      await page.route("**/admin/reports/debts", (route) =>
        route.fulfill({
          status: 500,
          contentType: "application/json",
          body: JSON.stringify({
            success: false,
            error: { message: "Synthetic test failure" },
          }),
        }),
      );
      await page.goto(web + "/admin");
      await page
        .getByText("Chưa tải được công nợ. Không thể kết luận số dư bằng 0.", {
          exact: true,
        })
        .waitFor();
      errorState = true;
    }
    assert.deepEqual(errors, []);
    const result = {
      checkedAt: new Date().toISOString(),
      scope: tag,
      originalRecordedDebt: 18150000,
      readyAmount: 0,
      reviewAmount: 18150000,
      reviewInvoiceCount: 9,
      allReviewReasonsVisible: true,
      mobile360NoPageOverflow: true,
      invoiceLinkWorks: true,
      errorStateTested: errorState,
      pageErrors: 0,
      businessWrites: false,
      status: "passed",
    };
    fs.writeFileSync(
      "tasks/dashboard-quality-" + tag + ".json",
      JSON.stringify(result, null, 2),
    );
    console.log(JSON.stringify(result));
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
