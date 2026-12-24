const path = require("path");
const fs = require("fs");
const assert = require("assert/strict");
const root = path.resolve(__dirname, "..");
const be = path.join(root, "backend");
require("../backend/node_modules/dotenv").config({
  path: path.join(be, ".env"),
  quiet: true,
});
const recovery = JSON.parse(
  fs.readFileSync(path.join(root, ".local/recovery-runtime.json")),
);
const db = recovery.database;
assert.match(db, /^nhatro826_restore_w9_\d+$/);
assert.ok(
  ["localhost", "127.0.0.1", "::1"].includes(
    process.env.DB_HOST || "localhost",
  ),
);
Object.assign(process.env, {
  DB_NAME: db,
  NODE_ENV: "test",
  DB_SSL: "false",
  COOKIE_SECURE: "false",
  COOKIE_SAME_SITE: "lax",
  LLM_API_KEY: "",
  SMTP_HOST: "",
  SMTP_USER: "",
  SMTP_PASS: "",
  RESEND_API_KEY: "",
  CORS_ORIGIN: "http://127.0.0.1:5183",
  STORAGE_PROVIDER: "local",
  SUPABASE_URL: "",
  SUPABASE_SECRET_KEY: "",
  UPLOAD_PUBLIC_DIR: recovery.publicDir,
  UPLOAD_PRIVATE_DIR: recovery.privateDir,
});
const { NestFactory } = require("../backend/node_modules/@nestjs/core");
const {
  SchedulerRegistry,
} = require("../backend/node_modules/@nestjs/schedule");
const { AppModule } = require("../backend/dist/app.module");
const {
  AppValidationPipe,
} = require("../backend/dist/shared/pipes/validation.pipe");
const {
  HttpExceptionFilter,
} = require("../backend/dist/shared/filters/http-exception.filter");
const {
  TransformInterceptor,
} = require("../backend/dist/shared/interceptors/transform.interceptor");
(async () => {
  const app = await NestFactory.create(AppModule, { logger: false });
  app.use(require("../backend/node_modules/cookie-parser")());
  app.use(
    "/uploads",
    require("../backend/node_modules/express").static(recovery.publicDir),
  );
  app.enableCors({ origin: "http://127.0.0.1:5183", credentials: true });
  app.setGlobalPrefix("api/v1");
  app.useGlobalPipes(new AppValidationPipe());
  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalInterceptors(new TransformInterceptor());
  await app.init();
  for (const job of app.get(SchedulerRegistry).getCronJobs().values())
    job.stop();
  await app.listen(3013, "127.0.0.1");
  console.log(
    "Isolated demo API ready on 127.0.0.1:3013; AI provider/email disabled, schedules stopped.",
  );
})().catch((e) => {
  console.error(
    JSON.stringify({
      name: e.name,
      code: e.code,
      syscall: e.syscall,
      address: e.address,
      port: e.port,
    }),
  );
  process.exitCode = 1;
});
