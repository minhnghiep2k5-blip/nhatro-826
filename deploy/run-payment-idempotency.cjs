const fs = require("fs"),
  path = require("path");
const root = path.resolve(__dirname, ".."),
  be = path.join(root, "backend");
const env = require("../backend/node_modules/dotenv").parse(
  fs.readFileSync(path.join(be, ".env")),
);
if (!["localhost", "127.0.0.1", "::1"].includes(env.DB_HOST || "localhost"))
  throw Error("Local only");
const db = JSON.parse(
  fs.readFileSync(path.join(root, "tasks/week10-regression-db.json")),
).database;
if (!/^nhatro826_w7_\d+$/.test(db)) throw Error("Isolated DB required");
Object.assign(process.env, env, {
  DB_NAME: db,
  NODE_ENV: "test",
  DB_SSL: "false",
  STORAGE_PROVIDER: "local",
  LLM_API_KEY: "",
  SMTP_HOST: "",
  SMTP_USER: "",
  SMTP_PASS: "",
  RESEND_API_KEY: "",
});
(async () => {
  const { DataSource } = require("../backend/node_modules/typeorm");
  const {
    PaymentIdempotency1798040000000,
  } = require("../backend/dist/core/database/migrations/1798040000000_payment_idempotency");
  const ds = new DataSource({
    type: "mysql",
    host: env.DB_HOST || "localhost",
    port: Number(env.DB_PORT || 3306),
    username: env.DB_USERNAME,
    password: env.DB_PASSWORD,
    database: db,
    migrations: [PaymentIdempotency1798040000000],
  });
  await ds.initialize();
  await ds.runMigrations();
  const q = ds.createQueryRunner();
  try {
    await new PaymentIdempotency1798040000000().up(q);
  } finally {
    await q.release();
  }
  await ds.destroy();
  const child = require("child_process").spawn(
    process.execPath,
    [
      "node_modules/jest/bin/jest.js",
      "--config",
      "test/jest-e2e.json",
      "--runInBand",
      "--testTimeout=60000",
      "--testPathPatterns=payment-idempotency",
      "--json",
      "--outputFile=../tasks/payment-idempotency-e2e.json",
    ],
    { cwd: be, env: process.env, stdio: ["ignore", "pipe", "pipe"] },
  );
  const log = fs.createWriteStream(
    path.join(root, ".local/payment-idempotency-e2e.log"),
  );
  child.stdout.pipe(log);
  child.stderr.pipe(log);
  child.on("exit", (code) => {
    console.log("Idempotency E2E exit:", code);
    process.exitCode = code || 0;
  });
})().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
