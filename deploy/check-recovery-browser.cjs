const fs = require("fs"),
  assert = require("assert/strict");
const {
  chromium,
} = require("D:/ĐATN Phòng trọ/.tmp-h01-tools/node_modules/playwright-core");
(async () => {
  const c = require("../backend/node_modules/dotenv").parse(
    fs.readFileSync(".local/hosting-admin-check.env"),
  );
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const page = await browser.newPage({
      viewport: { width: 1280, height: 900 },
    });
    page.setDefaultTimeout(30000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("http://127.0.0.1:5183/login");
    await page.getByLabel("Email", { exact: true }).fill(c.ADMIN_EMAIL);
    await page.getByLabel("Mật khẩu", { exact: true }).fill(c.ADMIN_PASSWORD);
    await page.getByRole("button", { name: "Đăng nhập", exact: true }).click();
    await page.waitForURL("**/admin");
    await page.goto("http://127.0.0.1:5183/admin/invoices?keyword=MP-UI-DEC21");
    await page
      .getByRole("button", { name: "Lịch sử thu", exact: true })
      .click();
    await page.getByText("Khoản thu hợp lệ", { exact: true }).first().waitFor();
    assert.equal(
      await page.getByText("Khoản thu hợp lệ", { exact: true }).count(),
      2,
    );
    fs.mkdirSync("report/images/recovery-20261224", { recursive: true });
    await page.screenshot({
      path: "report/images/recovery-20261224/history-desktop.png",
      fullPage: true,
    });
    await page.setViewportSize({ width: 360, height: 800 });
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await page.screenshot({
      path: "report/images/recovery-20261224/history-mobile.png",
      fullPage: true,
    });
    assert.deepEqual(errors, []);
    const result = {
      checkedAt: new Date().toISOString(),
      environment: "Local restored DB and local restored files",
      login: true,
      invoice22TwoReceiptsVisible: true,
      mobile360NoPageOverflow: true,
      pageErrors: 0,
      businessWrites: false,
      status: "passed",
    };
    fs.writeFileSync(
      "tasks/recovery-browser-20261224.json",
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
