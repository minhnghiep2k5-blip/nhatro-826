// Read-only: uses the configured DB connection, never runs migrations or seeds.
require('ts-node/register');
const mysql = require('mysql2/promise');
const { AppDataSource } = require('../src/core/database/data-source');

(async () => {
  const o = AppDataSource.options;
  const db = await mysql.createConnection({
    host: o.host, port: o.port, user: o.username, password: o.password,
    database: o.database, ssl: o.ssl, connectTimeout: 10000,
  });
  try {
    const [duplicates] = await db.query(`SELECT user_id, room_id, COUNT(*) AS count
      FROM rental_requests WHERE status IN ('pending','scheduled','approved')
      GROUP BY user_id, room_id HAVING COUNT(*) > 1`);
    const [columns] = await db.query(`SELECT TABLE_NAME AS tableName, COLUMN_NAME AS columnName
      FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE()
      AND ((TABLE_NAME='rooms' AND COLUMN_NAME IN ('reserved_request_id','reservation_note'))
      OR (TABLE_NAME='rental_requests' AND COLUMN_NAME='open_flag'))`);
    const [keys] = await db.query(`SELECT CONSTRAINT_NAME AS name, CONSTRAINT_TYPE AS type
      FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA=DATABASE()
      AND CONSTRAINT_NAME IN ('uq_request_open','fk_room_reserved_request')`);
    const [legacy] = await db.query(`SELECT COUNT(*) AS count FROM rooms WHERE status='reserved'`);
    const ready = columns.length === 3 && keys.length === 2 && duplicates.length === 0;
    console.log(JSON.stringify({
      readOnly: true, duplicateOpenRequests: duplicates,
      columns, constraints: keys, reservedRooms: Number(legacy[0].count),
      migrationPreflight: duplicates.length ? 'blocked' : 'passed',
      backendSchemaReady: ready,
      note: 'Preflight does not apply migration. Legacy reserved rooms remain manual; do not infer ownership.',
    }, null, 2));
    if (duplicates.length) process.exitCode = 2;
  } finally { await db.end(); }
})().catch(e => { console.error(e.code || 'PREFLIGHT_FAILED'); process.exitCode = 1; });
