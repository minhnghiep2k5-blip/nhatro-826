export const ROUTES = {
  // Public
  HOME: '/',
  ROOMS: '/rooms',
  ROOM_DETAIL: '/rooms/:slug',

  // Auth
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',

  // Customer & Tenant
  PROFILE: '/profile',
  NOTIFICATIONS: '/notifications',
  MY_REQUESTS: '/my/requests',
  MY_TENANT_PROFILE: '/my/tenant-profile',
  MY_CONTRACTS: '/my/contracts',
  MY_CONTRACT_DETAIL: '/my/contracts/:id',
  MY_INVOICES: '/my/invoices',
  MY_INVOICE_DETAIL: '/my/invoices/:id',
  MY_METER_READINGS: '/my/meter-readings',

  // Admin
  ADMIN_DASHBOARD: '/admin',
  ADMIN_ROOMS: '/admin/rooms',
  ADMIN_REQUESTS: '/admin/requests',
  ADMIN_TENANTS: '/admin/tenants',
  ADMIN_CONTRACTS: '/admin/contracts',
  ADMIN_METER_READINGS: '/admin/meter-readings',
  ADMIN_INVOICES: '/admin/invoices',
  ADMIN_PRICING: '/admin/pricing',
  ADMIN_KNOWLEDGE_BASE: '/admin/knowledge-base',
  ADMIN_CHAT_LOGS: '/admin/chat-logs',
  ADMIN_USERS: '/admin/users',
  ADMIN_SETTINGS: '/admin/settings',
} as const;
