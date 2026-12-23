const fs = require("fs"),
  path = require("path"),
  assert = require("assert/strict"),
  { spawn } = require("child_process");
const root = path.resolve(__dirname, ".."),
  be = path.join(root, "backend");
const env = require("../backend/node_modules/dotenv").parse(
  fs.readFileSync(path.join(be, ".env")),
);
assert.ok(
  ["localhost", "127.0.0.1", "::1"].includes(env.DB_HOST || "localhost"),
);
const db = JSON.parse(
  fs.readFileSync(path.join(root, "tasks/week10-regression-db.json")),
).database;
assert.match(db, /^nhatro826_w7_\d+$/);
const child = spawn(
  process.execPath,
  [
    "node_modules/jest/bin/jest.js",
    "--config",
    "test/jest-e2e.json",
    "--runInBand",
    "--testTimeout=60000",
    "--testPathPatterns=week7-",
    "--json",
    "--outputFile=../tasks/week10-finance-regression.json",
  ],
  {
    cwd: be,
    env: {
      ...process.env,
      ...env,
      DB_NAME: db,
      NODE_ENV: "test",
      DB_SSL: "false",
      STORAGE_PROVIDER: "local",
      LLM_API_KEY: "",
      SMTP_HOST: "",
      SMTP_USER: "",
      SMTP_PASS: "",
      RESEND_API_KEY: "",
    },
    stdio: ["ignore", "pipe", "pipe"],
  },
);
const log = fs.createWriteStream(
  path.join(root, ".local/week10-finance-regression.log"),
);
child.stdout.pipe(log);
child.stderr.pipe(log);
child.on("exit", (code) => {
  console.log("Finance regression exit code:", code);
  process.exitCode = code || 0;
});
