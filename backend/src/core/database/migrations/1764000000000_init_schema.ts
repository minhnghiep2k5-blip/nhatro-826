import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitSchema1764000000000 implements MigrationInterface {
  name = 'InitSchema1764000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // 1. roles
    await queryRunner.query(`
      CREATE TABLE roles (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(50) NOT NULL UNIQUE,
        description VARCHAR(255) NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 2. users
    await queryRunner.query(`
      CREATE TABLE users (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        role_id BIGINT NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        phone VARCHAR(20) NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        full_name VARCHAR(100) NOT NULL,
        avatar_url VARCHAR(500) NULL,
        is_active BOOLEAN NOT NULL DEFAULT TRUE,
        last_login_at DATETIME NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        CONSTRAINT fk_users_role_id FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE RESTRICT
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    await queryRunner.query(
      `CREATE INDEX idx_users_role_id ON users(role_id);`,
    );

    // 3. refresh_tokens
    await queryRunner.query(`
      CREATE TABLE refresh_tokens (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        user_id BIGINT NOT NULL,
        token_hash VARCHAR(255) NOT NULL UNIQUE,
        device_name VARCHAR(100) NULL,
        ip_address VARCHAR(45) NULL,
        user_agent VARCHAR(255) NULL,
        expires_at DATETIME NOT NULL,
        is_revoked BOOLEAN NOT NULL DEFAULT FALSE,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_refresh_tokens_user_id FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    await queryRunner.query(
      `CREATE INDEX idx_refresh_tokens_user_id ON refresh_tokens(user_id);`,
    );
    await queryRunner.query(
      `CREATE INDEX idx_refresh_tokens_expires_at ON refresh_tokens(expires_at);`,
    );

    // 4. password_reset_tokens
    await queryRunner.query(`
      CREATE TABLE password_reset_tokens (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        user_id BIGINT NOT NULL,
        token_hash VARCHAR(255) NOT NULL UNIQUE,
        expires_at DATETIME NOT NULL,
        used_at DATETIME NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_password_reset_tokens_user_id FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 5. amenities
    await queryRunner.query(`
      CREATE TABLE amenities (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL UNIQUE,
        icon VARCHAR(50) NULL,
        is_active BOOLEAN NOT NULL DEFAULT TRUE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 6. rooms
    await queryRunner.query(`
      CREATE TABLE rooms (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        code VARCHAR(20) NOT NULL UNIQUE,
        name VARCHAR(100) NOT NULL,
        slug VARCHAR(120) NOT NULL UNIQUE,
        floor TINYINT NOT NULL,
        area DECIMAL(5,1) NOT NULL CHECK (area > 0),
        price DECIMAL(12,0) NOT NULL CHECK (price >= 0),
        deposit DECIMAL(12,0) NOT NULL DEFAULT 0,
        max_occupants TINYINT NOT NULL DEFAULT 2,
        description TEXT NULL,
        thumbnail_url VARCHAR(500) NULL,
        status VARCHAR(20) NOT NULL DEFAULT 'available',
        is_visible BOOLEAN NOT NULL DEFAULT TRUE,
        is_active BOOLEAN NOT NULL DEFAULT TRUE,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    await queryRunner.query(
      `CREATE INDEX idx_rooms_status_visible ON rooms(status, is_visible, is_active);`,
    );
    await queryRunner.query(`CREATE INDEX idx_rooms_price ON rooms(price);`);
    await queryRunner.query(`CREATE INDEX idx_rooms_area ON rooms(area);`);

    // 7. room_images
    await queryRunner.query(`
      CREATE TABLE room_images (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        room_id BIGINT NOT NULL,
        image_url VARCHAR(500) NOT NULL,
        sort_order INT NOT NULL DEFAULT 0,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_room_images_room_id FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    await queryRunner.query(
      `CREATE INDEX idx_room_images_room_id ON room_images(room_id, sort_order);`,
    );

    // 8. room_amenities
    await queryRunner.query(`
      CREATE TABLE room_amenities (
        room_id BIGINT NOT NULL,
        amenity_id BIGINT NOT NULL,
        PRIMARY KEY (room_id, amenity_id),
        CONSTRAINT fk_room_amenities_room_id FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE,
        CONSTRAINT fk_room_amenities_amenity_id FOREIGN KEY (amenity_id) REFERENCES amenities(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    await queryRunner.query(
      `CREATE INDEX idx_room_amenities_amenity_id ON room_amenities(amenity_id);`,
    );

    // 9. rental_requests
    await queryRunner.query(`
      CREATE TABLE rental_requests (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        user_id BIGINT NOT NULL,
        room_id BIGINT NOT NULL,
        full_name VARCHAR(100) NOT NULL,
        phone VARCHAR(20) NOT NULL,
        expected_move_in_date DATE NOT NULL,
        occupants TINYINT NOT NULL CHECK (occupants >= 1),
        lease_months TINYINT NULL,
        preferred_viewing_at DATETIME NULL,
        scheduled_viewing_at DATETIME NULL,
        note TEXT NULL,
        status VARCHAR(20) NOT NULL DEFAULT 'pending',
        reject_reason VARCHAR(255) NULL,
        admin_note TEXT NULL,
        handled_by BIGINT NULL,
        handled_at DATETIME NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        CONSTRAINT fk_rental_requests_user_id FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT,
        CONSTRAINT fk_rental_requests_room_id FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE RESTRICT,
        CONSTRAINT fk_rental_requests_handled_by FOREIGN KEY (handled_by) REFERENCES users(id) ON DELETE RESTRICT
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    await queryRunner.query(
      `CREATE INDEX idx_rental_requests_user_id ON rental_requests(user_id);`,
    );
    await queryRunner.query(
      `CREATE INDEX idx_rental_requests_room_status ON rental_requests(room_id, status);`,
    );
    await queryRunner.query(
      `CREATE INDEX idx_rental_requests_status_created ON rental_requests(status, created_at);`,
    );

    // 10. tenants
    await queryRunner.query(`
      CREATE TABLE tenants (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        user_id BIGINT NULL UNIQUE,
        full_name VARCHAR(100) NOT NULL,
        date_of_birth DATE NULL,
        gender VARCHAR(10) NULL,
        phone VARCHAR(20) NOT NULL,
        email VARCHAR(255) NULL,
        id_card_number VARCHAR(20) NOT NULL UNIQUE,
        id_card_issued_date DATE NULL,
        id_card_issued_place VARCHAR(255) NULL,
        id_card_front_url VARCHAR(500) NULL,
        id_card_back_url VARCHAR(500) NULL,
        permanent_address VARCHAR(255) NULL,
        occupation VARCHAR(100) NULL,
        vehicle_plate VARCHAR(20) NULL,
        note TEXT NULL,
        is_active BOOLEAN NOT NULL DEFAULT TRUE,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        CONSTRAINT fk_tenants_user_id FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    await queryRunner.query(
      `CREATE INDEX idx_tenants_phone ON tenants(phone);`,
    );

    // 11. contracts
    await queryRunner.query(`
      CREATE TABLE contracts (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        code VARCHAR(30) NOT NULL UNIQUE,
        room_id BIGINT NOT NULL,
        rental_request_id BIGINT NULL UNIQUE,
        start_date DATE NOT NULL,
        end_date DATE NOT NULL,
        monthly_rent DECIMAL(12,0) NOT NULL,
        deposit DECIMAL(12,0) NOT NULL DEFAULT 0,
        billing_day TINYINT NOT NULL DEFAULT 5 CHECK (billing_day BETWEEN 1 AND 28),
        payment_due_days TINYINT NOT NULL DEFAULT 5,
        electric_start_reading INT NOT NULL DEFAULT 0,
        water_start_reading INT NOT NULL DEFAULT 0,
        occupants TINYINT NOT NULL DEFAULT 1,
        terms TEXT NULL,
        status VARCHAR(20) NOT NULL DEFAULT 'active',
        terminated_at DATE NULL,
        deposit_refund DECIMAL(12,0) NULL,
        termination_note TEXT NULL,
        parent_contract_id BIGINT NULL,
        created_by BIGINT NOT NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        CONSTRAINT chk_contracts_dates CHECK (end_date > start_date),
        CONSTRAINT fk_contracts_room_id FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE RESTRICT,
        CONSTRAINT fk_contracts_rental_request_id FOREIGN KEY (rental_request_id) REFERENCES rental_requests(id) ON DELETE RESTRICT,
        CONSTRAINT fk_contracts_parent_contract_id FOREIGN KEY (parent_contract_id) REFERENCES contracts(id) ON DELETE RESTRICT,
        CONSTRAINT fk_contracts_created_by FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE RESTRICT
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    await queryRunner.query(
      `CREATE INDEX idx_contracts_room_status ON contracts(room_id, status);`,
    );
    await queryRunner.query(
      `CREATE INDEX idx_contracts_status_end_date ON contracts(status, end_date);`,
    );

    // 12. contract_tenants
    await queryRunner.query(`
      CREATE TABLE contract_tenants (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        contract_id BIGINT NOT NULL,
        tenant_id BIGINT NOT NULL,
        is_representative BOOLEAN NOT NULL DEFAULT FALSE,
        joined_at DATE NOT NULL,
        left_at DATE NULL,
        CONSTRAINT uq_contract_tenants_contract_tenant UNIQUE (contract_id, tenant_id),
        CONSTRAINT fk_contract_tenants_contract_id FOREIGN KEY (contract_id) REFERENCES contracts(id) ON DELETE CASCADE,
        CONSTRAINT fk_contract_tenants_tenant_id FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    await queryRunner.query(
      `CREATE INDEX idx_contract_tenants_tenant_id ON contract_tenants(tenant_id);`,
    );

    // 13. utility_prices
    await queryRunner.query(`
      CREATE TABLE utility_prices (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        type VARCHAR(20) NOT NULL,
        pricing_method VARCHAR(20) NOT NULL,
        unit_price DECIMAL(12,0) NOT NULL,
        effective_from DATE NOT NULL,
        note VARCHAR(255) NULL,
        created_by BIGINT NOT NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT uq_utility_prices_type_effective UNIQUE (type, effective_from),
        CONSTRAINT fk_utility_prices_created_by FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE RESTRICT
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    await queryRunner.query(
      `CREATE INDEX idx_utility_prices_type_effective ON utility_prices(type, effective_from);`,
    );

    // 14. services
    await queryRunner.query(`
      CREATE TABLE services (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL UNIQUE,
        unit_type VARCHAR(20) NOT NULL,
        unit_price DECIMAL(12,0) NOT NULL,
        description VARCHAR(255) NULL,
        is_active BOOLEAN NOT NULL DEFAULT TRUE,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 15. contract_services
    await queryRunner.query(`
      CREATE TABLE contract_services (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        contract_id BIGINT NOT NULL,
        service_id BIGINT NOT NULL,
        quantity INT NOT NULL DEFAULT 1,
        unit_price DECIMAL(12,0) NULL,
        CONSTRAINT uq_contract_services_contract_service UNIQUE (contract_id, service_id),
        CONSTRAINT fk_contract_services_contract_id FOREIGN KEY (contract_id) REFERENCES contracts(id) ON DELETE CASCADE,
        CONSTRAINT fk_contract_services_service_id FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE RESTRICT
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 16. meter_readings
    await queryRunner.query(`
      CREATE TABLE meter_readings (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        room_id BIGINT NOT NULL,
        contract_id BIGINT NOT NULL,
        period CHAR(7) NOT NULL,
        electric_old INT NOT NULL,
        electric_new INT NOT NULL,
        water_old INT NOT NULL,
        water_new INT NOT NULL,
        reading_date DATE NOT NULL,
        recorded_by BIGINT NOT NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        CONSTRAINT chk_meter_electric CHECK (electric_new >= electric_old),
        CONSTRAINT chk_meter_water CHECK (water_new >= water_old),
        CONSTRAINT uq_meter_readings_room_period UNIQUE (room_id, period),
        CONSTRAINT fk_meter_readings_room_id FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE RESTRICT,
        CONSTRAINT fk_meter_readings_contract_id FOREIGN KEY (contract_id) REFERENCES contracts(id) ON DELETE RESTRICT,
        CONSTRAINT fk_meter_readings_recorded_by FOREIGN KEY (recorded_by) REFERENCES users(id) ON DELETE RESTRICT
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    await queryRunner.query(
      `CREATE INDEX idx_meter_readings_period ON meter_readings(period);`,
    );

    // 17. invoices
    await queryRunner.query(`
      CREATE TABLE invoices (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        code VARCHAR(30) NOT NULL UNIQUE,
        contract_id BIGINT NOT NULL,
        room_id BIGINT NOT NULL,
        meter_reading_id BIGINT NULL,
        period CHAR(7) NOT NULL,
        type VARCHAR(20) NOT NULL DEFAULT 'monthly',
        subtotal DECIMAL(12,0) NOT NULL DEFAULT 0,
        discount_amount DECIMAL(12,0) NOT NULL DEFAULT 0,
        total_amount DECIMAL(12,0) NOT NULL DEFAULT 0,
        paid_amount DECIMAL(12,0) NOT NULL DEFAULT 0,
        status VARCHAR(20) NOT NULL DEFAULT 'draft',
        issued_at DATETIME NULL,
        due_date DATE NULL,
        note TEXT NULL,
        cancel_reason VARCHAR(255) NULL,
        created_by BIGINT NOT NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        active_flag TINYINT GENERATED ALWAYS AS (IF(status <> 'cancelled', 1, NULL)) STORED,
        CONSTRAINT uq_invoices_contract_period_type UNIQUE (contract_id, period, type, active_flag),
        CONSTRAINT fk_invoices_contract_id FOREIGN KEY (contract_id) REFERENCES contracts(id) ON DELETE RESTRICT,
        CONSTRAINT fk_invoices_room_id FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE RESTRICT,
        CONSTRAINT fk_invoices_meter_reading_id FOREIGN KEY (meter_reading_id) REFERENCES meter_readings(id) ON DELETE RESTRICT,
        CONSTRAINT fk_invoices_created_by FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE RESTRICT
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    await queryRunner.query(
      `CREATE INDEX idx_invoices_period_status ON invoices(period, status);`,
    );
    await queryRunner.query(
      `CREATE INDEX idx_invoices_status_due_date ON invoices(status, due_date);`,
    );
    await queryRunner.query(
      `CREATE INDEX idx_invoices_room_id ON invoices(room_id);`,
    );

    // 18. invoice_items
    await queryRunner.query(`
      CREATE TABLE invoice_items (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        invoice_id BIGINT NOT NULL,
        item_type VARCHAR(20) NOT NULL,
        service_id BIGINT NULL,
        description VARCHAR(255) NOT NULL,
        old_reading INT NULL,
        new_reading INT NULL,
        quantity DECIMAL(10,2) NOT NULL DEFAULT 1,
        unit_price DECIMAL(12,0) NOT NULL,
        amount DECIMAL(12,0) NOT NULL,
        sort_order INT NOT NULL DEFAULT 0,
        CONSTRAINT fk_invoice_items_invoice_id FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE,
        CONSTRAINT fk_invoice_items_service_id FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE RESTRICT
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 19. payments
    await queryRunner.query(`
      CREATE TABLE payments (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        invoice_id BIGINT NOT NULL,
        amount DECIMAL(12,0) NOT NULL CHECK (amount > 0),
        method VARCHAR(20) NOT NULL,
        paid_at DATETIME NOT NULL,
        reference_code VARCHAR(100) NULL,
        proof_url VARCHAR(500) NULL,
        note VARCHAR(255) NULL,
        recorded_by BIGINT NOT NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_payments_invoice_id FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE RESTRICT,
        CONSTRAINT fk_payments_recorded_by FOREIGN KEY (recorded_by) REFERENCES users(id) ON DELETE RESTRICT
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    await queryRunner.query(
      `CREATE INDEX idx_payments_invoice_id ON payments(invoice_id);`,
    );
    await queryRunner.query(
      `CREATE INDEX idx_payments_paid_at ON payments(paid_at);`,
    );

    // 20. knowledge_base
    await queryRunner.query(`
      CREATE TABLE knowledge_base (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        category VARCHAR(30) NOT NULL,
        title VARCHAR(255) NOT NULL,
        content TEXT NOT NULL,
        keywords VARCHAR(500) NULL,
        is_active BOOLEAN NOT NULL DEFAULT TRUE,
        created_by BIGINT NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        CONSTRAINT fk_knowledge_base_created_by FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    await queryRunner.query(
      `CREATE FULLTEXT INDEX ft_knowledge_base ON knowledge_base(title, content, keywords) WITH PARSER ngram;`,
    );

    // 21. chat_sessions
    await queryRunner.query(`
      CREATE TABLE chat_sessions (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        session_key CHAR(36) NOT NULL UNIQUE,
        user_id BIGINT NULL,
        ip_address VARCHAR(45) NULL,
        started_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        last_message_at DATETIME NULL,
        CONSTRAINT fk_chat_sessions_user_id FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    await queryRunner.query(
      `CREATE INDEX idx_chat_sessions_user_id ON chat_sessions(user_id);`,
    );

    // 22. chat_messages
    await queryRunner.query(`
      CREATE TABLE chat_messages (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        session_id BIGINT NOT NULL,
        role VARCHAR(20) NOT NULL,
        content TEXT NOT NULL,
        metadata JSON NULL,
        prompt_tokens INT NULL,
        completion_tokens INT NULL,
        latency_ms INT NULL,
        is_flagged BOOLEAN NOT NULL DEFAULT FALSE,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_chat_messages_session_id FOREIGN KEY (session_id) REFERENCES chat_sessions(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    await queryRunner.query(
      `CREATE INDEX idx_chat_messages_session_created ON chat_messages(session_id, created_at);`,
    );
    await queryRunner.query(
      `CREATE INDEX idx_chat_messages_flagged ON chat_messages(is_flagged);`,
    );

    // 23. notifications
    await queryRunner.query(`
      CREATE TABLE notifications (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        user_id BIGINT NOT NULL,
        type VARCHAR(50) NOT NULL,
        title VARCHAR(255) NOT NULL,
        content TEXT NULL,
        link VARCHAR(500) NULL,
        is_read BOOLEAN NOT NULL DEFAULT FALSE,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_notifications_user_id FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    await queryRunner.query(
      `CREATE INDEX idx_notifications_user_read ON notifications(user_id, is_read, created_at);`,
    );

    // 24. settings
    await queryRunner.query(`
      CREATE TABLE settings (
        \`key\` VARCHAR(100) PRIMARY KEY,
        value TEXT NULL,
        description VARCHAR(255) NULL,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const tables = [
      'settings',
      'notifications',
      'chat_messages',
      'chat_sessions',
      'knowledge_base',
      'payments',
      'invoice_items',
      'invoices',
      'meter_readings',
      'contract_services',
      'services',
      'utility_prices',
      'contract_tenants',
      'contracts',
      'tenants',
      'rental_requests',
      'room_amenities',
      'room_images',
      'rooms',
      'amenities',
      'password_reset_tokens',
      'refresh_tokens',
      'users',
      'roles',
    ];

    for (const table of tables) {
      await queryRunner.query(`DROP TABLE IF EXISTS \`${table}\`;`);
    }
  }
}
