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
    const [renewalKeys] = await db.query(`SELECT CONSTRAINT_NAME AS name FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA=DATABASE() AND CONSTRAINT_NAME IN ('uq_contract_active_room','uq_contract_successor')`);
    const [events] = await db.query("SELECT COUNT(*) AS count FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='meter_events'");
    const [opening] = await db.query("SELECT IS_NULLABLE AS nullable FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='contracts' AND COLUMN_NAME='electric_start_reading'");
    const [activeDuplicates] = await db.query("SELECT room_id,COUNT(*) AS count FROM contracts WHERE status='active' GROUP BY room_id HAVING COUNT(*)>1");
    const [successorDuplicates] = await db.query("SELECT parent_contract_id,COUNT(*) AS count FROM contracts WHERE parent_contract_id IS NOT NULL GROUP BY parent_contract_id HAVING COUNT(*)>1");
    const renewalReady=renewalKeys.length===2 && Number(events[0].count)===1 && opening[0]?.nullable==='YES';
    const [waterTables] = await db.query("SELECT TABLE_NAME AS name FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME IN ('room_month_charges','room_month_allocations')");
    const [waterKeys] = await db.query("SELECT CONSTRAINT_NAME AS name FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA=DATABASE() AND CONSTRAINT_NAME IN ('uq_room_month_charge','uq_month_allocation_contract')");
    const waterReady=waterTables.length===2 && waterKeys.length===2;
    const ready = waterReady && columns.length === 3 && keys.length === 2 && duplicates.length === 0 && renewalReady && activeDuplicates.length === 0 && successorDuplicates.length === 0;
    console.log(JSON.stringify({
      readOnly: true, waterReady, renewalReady, activeDuplicates, successorDuplicates, duplicateOpenRequests: duplicates,
      columns, constraints: keys, reservedRooms: Number(legacy[0].count),
      migrationPreflight: duplicates.length || activeDuplicates.length || successorDuplicates.length ? 'blocked' : 'passed',
      backendSchemaReady: ready,
      note: 'Preflight does not apply migration. Legacy reserved rooms remain manual; do not infer ownership.',
    }, null, 2));
    if (duplicates.length || activeDuplicates.length || successorDuplicates.length) process.exitCode = 2;
  } finally { await db.end(); }
})().catch(e => { console.error(e.code || 'PREFLIGHT_FAILED'); process.exitCode = 1; });
