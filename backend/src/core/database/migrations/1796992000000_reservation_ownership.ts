import { MigrationInterface, QueryRunner } from 'typeorm';

export class ReservationOwnership1796992000000 implements MigrationInterface {
  async up(q: QueryRunner): Promise<void> {
    const raw: unknown = await q.query(
      `SELECT user_id,room_id,COUNT(*) n FROM rental_requests WHERE status IN ('pending','scheduled','approved') GROUP BY user_id,room_id HAVING COUNT(*)>1`,
    );
    const duplicates = raw as Array<{
      user_id: string;
      room_id: string;
      n: string;
    }>;
    if (duplicates.length)
      throw new Error(
        'Reservation migration blocked: duplicate open requests. Reconcile explicitly before retry: ' +
          JSON.stringify(duplicates),
      );
    // MySQL DDL auto-commits. Each step is restartable; never delete business rows.
    if (!(await q.hasColumn('rental_requests', 'open_flag'))) {
      await q.query(
        `ALTER TABLE rental_requests ADD open_flag TINYINT GENERATED ALWAYS AS (IF(status IN ('pending','scheduled','approved'),1,NULL)) STORED, ADD UNIQUE KEY uq_request_open (user_id,room_id,open_flag)`,
      );
    }
    if (!(await q.hasColumn('rooms', 'reserved_request_id'))) {
      await q.query(
        `ALTER TABLE rooms ADD reserved_request_id BIGINT NULL, ADD reservation_note VARCHAR(500) NULL, ADD CONSTRAINT fk_room_reserved_request FOREIGN KEY (reserved_request_id) REFERENCES rental_requests(id) ON DELETE RESTRICT`,
      );
    }
  }
  async down(q: QueryRunner): Promise<void> {
    await q.query(
      'ALTER TABLE rooms DROP FOREIGN KEY fk_room_reserved_request, DROP COLUMN reserved_request_id, DROP COLUMN reservation_note',
    );
    await q.query(
      'ALTER TABLE rental_requests DROP INDEX uq_request_open, DROP COLUMN open_flag',
    );
  }
}
