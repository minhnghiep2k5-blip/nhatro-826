export enum InvoiceStatus {
  DRAFT = 'draft',
  UNPAID = 'unpaid',
  PARTIALLY_PAID = 'partially_paid',
  PAID = 'paid',
  OVERDUE = 'overdue',
  CANCELLED = 'cancelled',
}

export enum InvoiceType {
  MONTHLY = 'monthly',
  SETTLEMENT = 'settlement',
}

export enum InvoiceItemType {
  RENT = 'rent',
  ELECTRIC = 'electric',
  WATER = 'water',
  SERVICE = 'service',
  EXTRA = 'extra',
  DISCOUNT = 'discount',
}
