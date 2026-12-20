const fs = require('node:fs');
const path = require('node:path');
const dotenv = require('../backend/node_modules/dotenv');
const root = path.resolve(__dirname, '..');
const base = 'https://nhatro-826-api.onrender.com/api/v1';
async function run() {
  const env = dotenv.parse(fs.readFileSync(path.join(root, '.local/hosting-customer-check.env')));
  if (!env.CUSTOMER_EMAIL || !env.CUSTOMER_PASSWORD) {
    console.log('Waiting for CUSTOMER_EMAIL and CUSTOMER_PASSWORD in private local file.');
    process.exitCode = 2;
    return;
  }
  // One login attempt only. No password guessing or reset, no credential output.
  const login = await fetch(base + '/auth/login', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: env.CUSTOMER_EMAIL, password: env.CUSTOMER_PASSWORD }),
    signal: AbortSignal.timeout(45000),
  });
  const result = { checkedAt: new Date().toISOString(), loginStatus: login.status,
    targetTenantId: 21, customerRoleVerified: false, customerForbiddenVerified: false };
  if (login.ok) {
    const body = await login.json();
    result.customerRoleVerified = body.data?.user?.role === 'customer';
    if (result.customerRoleVerified && body.data?.accessToken) {
      const response = await fetch(base + '/admin/tenants/21/id-card/front', {
        headers: { Authorization: 'Bearer ' + body.data.accessToken },
        signal: AbortSignal.timeout(20000),
      });
      result.downloadStatus = response.status;
      result.customerForbiddenVerified = response.status === 403;
      // Never persist private image bytes, even if access is unexpectedly granted.
      await response.body?.cancel();
    }
  }
  fs.writeFileSync(path.join(root, 'tasks/week9-private-hosting-customer.json'), JSON.stringify(result, null, 2) + '\n');
  console.log(JSON.stringify(result));
  if (!result.customerForbiddenVerified) process.exitCode = 1;
}
run().catch(() => { console.error('Check failed; credentials and response bodies omitted.'); process.exitCode = 1; });
