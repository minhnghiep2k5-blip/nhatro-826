export const ERROR_CODES = {
  // Auth
  AUTH_001: 'AUTH_001', // Invalid credentials
  AUTH_002: 'AUTH_002', // Token expired
  AUTH_003: 'AUTH_003', // Token invalid
  AUTH_004: 'AUTH_004', // Insufficient permissions
  AUTH_005: 'AUTH_005', // Email already exists
  AUTH_006: 'AUTH_006', // Phone already exists
  AUTH_007: 'AUTH_007', // Account is locked
  AUTH_008: 'AUTH_008', // Reset token invalid or expired
  AUTH_009: 'AUTH_009', // Current password incorrect

  // User
  USER_001: 'USER_001', // User not found
  USER_002: 'USER_002', // Cannot lock yourself

  // Room
  ROOM_001: 'ROOM_001', // Room not found
  ROOM_002: 'ROOM_002', // Room code already exists
  ROOM_003: 'ROOM_003', // Room is not available
  ROOM_004: 'ROOM_004', // Invalid status transition
  ROOM_005: 'ROOM_005', // Cannot delete room with contracts/invoices
  ROOM_006: 'ROOM_006', // Room image not found
  ROOM_007: 'ROOM_007', // Amenity not found

  // Rental Request
  REQ_001: 'REQ_001', // Rental request not found
  REQ_002: 'REQ_002', // Already has an open request for this room
  REQ_003: 'REQ_003', // Invalid status transition
  REQ_004: 'REQ_004', // Occupants exceed room capacity
  REQ_005: 'REQ_005', // Reject reason is required

  // Tenant
  TEN_001: 'TEN_001', // Tenant not found
  TEN_002: 'TEN_002', // ID card number already exists
  TEN_003: 'TEN_003', // User already linked to another tenant
  TEN_004: 'TEN_004', // Cannot delete tenant with contracts
  TEN_005: 'TEN_005', // Current user has no tenant profile

  // Contract
  CON_001: 'CON_001', // Contract not found
  CON_002: 'CON_002', // Room already has an active contract
  CON_003: 'CON_003', // End date must be after start date
  CON_004: 'CON_004', // Exactly one representative required
  CON_005: 'CON_005', // Contract is not active
  CON_006: 'CON_006', // Occupants exceed room capacity
  CON_007: 'CON_007', // Rental request must be approved
  CON_008: 'CON_008', // Unpaid invoices exist (cannot terminate)

  // Meter
  MTR_001: 'MTR_001', // New reading less than old reading
  MTR_002: 'MTR_002', // Reading already invoiced (locked)
  MTR_003: 'MTR_003', // Room has no active contract in period

  // Billing / Invoice
  INV_001: 'INV_001', // Invoice not found
  INV_002: 'INV_002', // Invoice already exists for this period
  INV_003: 'INV_003', // Missing meter reading for period
  INV_004: 'INV_004', // Invoice is not editable (not draft)
  INV_005: 'INV_005', // Invalid status transition
  INV_006: 'INV_006', // No utility price configured

  // Service
  SRV_001: 'SRV_001', // Service not found
  SRV_002: 'SRV_002', // Service name already exists

  // Payment
  PAY_001: 'PAY_001', // Amount exceeds remaining balance
  PAY_002: 'PAY_002', // Invoice not payable (draft/cancelled/paid)
  PAY_003: 'PAY_003', // Payment not found
  PAY_004: 'PAY_004', // Idempotency key reused with different payment content

  // Chatbot
  CHAT_001: 'CHAT_001', // Chat session not found
  CHAT_002: 'CHAT_002', // Too many messages
  CHAT_003: 'CHAT_003', // Message too long (> 1000 chars)
  CHAT_004: 'CHAT_004', // AI service unavailable
  KB_001: 'KB_001', // Knowledge base entry not found

  // File
  FILE_001: 'FILE_001', // Invalid file type
  FILE_002: 'FILE_002', // File too large
  FILE_003: 'FILE_003', // File not found

  // System
  SYS_001: 'SYS_001', // Internal server error
  SYS_002: 'SYS_002', // Validation error
  SYS_003: 'SYS_003', // Resource not found
  SYS_004: 'SYS_004', // Too many requests
} as const;

export type ErrorCode = (typeof ERROR_CODES)[keyof typeof ERROR_CODES];
