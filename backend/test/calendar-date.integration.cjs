// Read-only integration check: requires the configured MySQL, never mutates data.
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');

if (!process.env.CALENDAR_DATE_CHILD) {
  for (const timezone of ['UTC', 'Asia/Ho_Chi_Minh']) {
    const result = spawnSync(process.execPath, [__filename], {
      env: { ...process.env, TZ: timezone, CALENDAR_DATE_CHILD: '1' },
      stdio: 'inherit',
    });
    if (result.status !== 0) process.exit(result.status || 1);
  }
} else {
  require('ts-node/register');
  const mysql = require('mysql2/promise');
  const { DateUtils } = require('typeorm/util/DateUtils');
  const { AppDataSource } = require('../src/core/database/data-source');
  const options = AppDataSource.options;
  (async () => {
    const connection = await mysql.createConnection({
      host: options.host, port: options.port,
      user: options.username, password: options.password,
      database: options.database, timezone: options.timezone,
      dateStrings: options.dateStrings, ssl: options.ssl, connectTimeout: 10000,
    });
    try {
      for (const day of ['2026-12-11', '2027-01-01', '2028-02-29', '2026-12-31']) {
        const [rows] = await connection.query(
          'SELECT CAST(? AS DATE) AS calendar_day, CAST(? AS DATETIME) AS event_time',
          [day, day + ' 12:00:00'],
        );
        assert.equal(rows[0].calendar_day, day);
        assert.equal(DateUtils.mixedDateToDateString(rows[0].calendar_day), day);
        assert.ok(rows[0].event_time instanceof Date, 'DATETIME must remain a Date');
      }
      console.log(`PASS ${process.env.TZ}: four calendar dates unchanged; DATETIME remains Date`);
    } finally {
      await connection.end();
    }
  })().catch((error) => {
    console.error(error.code || error.message);
    process.exitCode = 1;
  });
}

