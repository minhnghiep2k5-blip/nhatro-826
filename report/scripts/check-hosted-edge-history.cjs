const fs = require("fs"),
  assert = require("assert/strict"),
  dotenv = require("../../backend/node_modules/dotenv"),
  {
    chromium,
  } = require("D:/ĐATN Phòng trọ/.tmp-h01-tools/node_modules/playwright-core");
(async () => {
  const e = dotenv.parse(fs.readFileSync(".local/hosting-admin-check.env")),
    s = JSON.parse(fs.readFileSync(".local/hosted-edge-dec23-state.json")),
    b = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
    await p.goto("https://nhatro-826.vercel.app/login");
    await p.getByLabel("Email", { exact: true }).fill(e.ADMIN_EMAIL);
    await p.getByLabel("Mật khẩu", { exact: true }).fill(e.ADMIN_PASSWORD);
    await p.getByRole("button", { name: "Đăng nhập", exact: true }).click();
    await p.waitForURL("**/admin", { timeout: 60000 });
    await p.goto(
      "https://nhatro-826.vercel.app/admin/invoices?keyword=MP-EDGE-DEC23",
    );
    const row = p.getByRole("row").filter({ hasText: s.invoice.code });
    await row.getByText("Đã hủy", { exact: true }).waitFor();
    await row.getByRole("button", { name: "Lịch sử thu", exact: true }).click();
    await p.getByText("Đã hoàn tác", { exact: true }).waitFor();
    await p
      .getByRole("region", { name: "Lịch sử thay thế hóa đơn" })
      .getByRole("button", { name: "Xem hóa đơn thay thế", exact: true })
      .waitFor();
    fs.mkdirSync("report/images/hosted-edge-dec23", { recursive: true });
    await p.screenshot({
      path: "report/images/hosted-edge-dec23/history-desktop.png",
      fullPage: true,
    });
    await p.setViewportSize({ width: 360, height: 900 });
    assert.ok(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await p.screenshot({
      path: "report/images/hosted-edge-dec23/history-mobile.png",
      fullPage: true,
    });
    await p
      .getByRole("button", { name: "Xem hóa đơn thay thế", exact: true })
      .click();
    await p
      .getByRole("heading", {
        name: "Lịch sử hóa đơn " + s.replacement.code,
        exact: true,
      })
      .waitFor();
    await p
      .getByRole("button", { name: "Xem hóa đơn trước", exact: true })
      .click();
    await p.getByText("Đã hoàn tác", { exact: true }).waitFor();
    const r = {
      checkedAt: new Date().toISOString(),
      status: "passed",
      scope: "Readback UI of real hosted API edge tests; no UI mutations",
      reversedPaymentVisible: true,
      replacementLinkVisible: true,
      noMobilePageOverflow: true,
    };
    fs.writeFileSync(
      "tasks/hosted-edge-browser-dec23.json",
      JSON.stringify(r, null, 2),
    );
    console.log(JSON.stringify(r));
  } finally {
    await b.close();
  }
})().catch(() => {
  console.error(
    "Hosted history browser check failed; inspect saved fixture, no automatic retries.",
  );
  process.exitCode = 1;
});
