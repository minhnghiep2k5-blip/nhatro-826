const fs = require("fs"),
  path = require("path"),
  assert = require("assert/strict"),
  crypto = require("crypto");
const root = path.resolve(__dirname, "..");
const dotenv = require("../backend/node_modules/dotenv"),
  mysql = require("../backend/node_modules/mysql2/promise");
(async () => {
  const evidence = JSON.parse(
    fs.readFileSync("tasks/recovery-db-20261224.json"),
  );
  assert.ok(evidence.restoreCompleted && evidence.countsMatch);
  assert.match(evidence.destination, /^nhatro826_restore_w9_\d+$/);
  const env = dotenv.parse(fs.readFileSync("backend/.env")),
    storage = dotenv.parse(fs.readFileSync(".local/supabase-storage.env"));
  assert.ok(
    ["localhost", "127.0.0.1", "::1"].includes(env.DB_HOST || "localhost"),
  );
  const bundle = path.join(root, ".local", "recovery-" + evidence.destination);
  fs.mkdirSync(bundle, { recursive: true });
  const backup = path.join(bundle, "backup"),
    restored = path.join(bundle, "restored");
  assert.ok(!fs.existsSync(restored), "Fresh restore directory required");
  const db = await mysql.createConnection({
    host: env.DB_HOST || "localhost",
    port: Number(env.DB_PORT || 3306),
    user: env.DB_USERNAME,
    password: env.DB_PASSWORD,
    database: evidence.destination,
  });
  try {
    const assets = [];
    for (const [table, column, kind] of [
      ["room_images", "image_url", "public"],
      ["tenants", "id_card_front_url", "private"],
      ["tenants", "id_card_back_url", "private"],
      ["payments", "proof_url", "private"],
    ]) {
      const [rows] = await db.query(
        `SELECT id,\`${column}\` AS ref FROM \`${table}\` WHERE \`${column}\` IS NOT NULL AND \`${column}\`<>''`,
      );
      for (const row of rows) assets.push({ table, column, kind, ...row });
    }
    let count = 0;
    const manifest = [];
    const origin = new URL(storage.SUPABASE_URL).origin;
    assert.ok(new URL(origin).hostname.endsWith(".supabase.co"));
    for (const a of assets) {
      let url,
        headers = {};
      if (a.ref.startsWith("supabase:")) {
        const name = a.ref.slice(9);
        assert.ok(name.split("/").every((p) => p && p !== "." && p !== ".."));
        const bucket = storage.SUPABASE_PRIVATE_BUCKET || "nhatro-private";
        url =
          origin +
          "/storage/v1/object/authenticated/" +
          encodeURIComponent(bucket) +
          "/" +
          name.split("/").map(encodeURIComponent).join("/");
        headers = {
          apikey: storage.SUPABASE_SECRET_KEY,
          Authorization: "Bearer " + storage.SUPABASE_SECRET_KEY,
        };
      } else if (a.ref.startsWith("/uploads/"))
        url = "https://nhatro-826-api.onrender.com" + a.ref;
      else if (a.ref.startsWith(origin + "/storage/v1/object/public/"))
        url = a.ref;
      else throw Error("Unsupported reference; stop without rewriting source");
      const response = await fetch(url, {
        headers,
        signal: AbortSignal.timeout(30000),
      });
      assert.equal(response.status, 200, "Linked asset download failed");
      const bytes = Buffer.from(await response.arrayBuffer());
      assert.ok(bytes.length > 0);
      const rel = "recovered/" + ++count + ".webp";
      const target = path.join(backup, a.kind, rel);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, bytes);
      manifest.push({
        ...a,
        rel,
        bytes: bytes.length,
        sha256: crypto.createHash("sha256").update(bytes).digest("hex"),
      });
    }
    fs.writeFileSync(
      path.join(bundle, "manifest.json"),
      JSON.stringify(manifest, null, 2),
    );
    fs.cpSync(backup, restored, { recursive: true, errorOnExist: true });
    await db.beginTransaction();
    try {
      for (const a of manifest) {
        const bytes = fs.readFileSync(path.join(restored, a.kind, a.rel));
        assert.equal(
          crypto.createHash("sha256").update(bytes).digest("hex"),
          a.sha256,
        );
        await db.query(
          `UPDATE \`${a.table}\` SET \`${a.column}\`=? WHERE id=?`,
          [a.kind === "public" ? "/uploads/" + a.rel : a.rel, a.id],
        );
      }
      await db.commit();
    } catch (e) {
      await db.rollback();
      throw e;
    }
    const config = {
      database: evidence.destination,
      publicDir: path.join(restored, "public"),
      privateDir: path.join(restored, "private"),
      bundle,
    };
    fs.mkdirSync(config.publicDir, { recursive: true });
    fs.mkdirSync(config.privateDir, { recursive: true });
    fs.writeFileSync(
      ".local/recovery-runtime.json",
      JSON.stringify(config, null, 2),
    );
    const result = {
      checkedAt: new Date().toISOString(),
      database: evidence.destination,
      linkedAssets: manifest.length,
      publicAssets: manifest.filter((x) => x.kind === "public").length,
      privateAssets: manifest.filter((x) => x.kind === "private").length,
      bytesVerified: true,
      referenceChanges: "Only isolated restored DB remapped to local files",
      productionWrites: false,
      scope: "DB-linked assets only; not unreferenced bucket objects",
      status: "passed",
    };
    fs.writeFileSync(
      "tasks/recovery-assets-20261224.json",
      JSON.stringify(result, null, 2),
    );
    console.log(JSON.stringify(result));
  } finally {
    await db.end();
  }
})().catch((e) => {
  console.error(e.code || e.message);
  process.exitCode = 1;
});
