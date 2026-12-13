
export const CURRENCY = {
  "NAIRA": "₦",
} as const;

export const ModalSelections = {
  books: 'books',
  users: 'users',
  orders: 'orders',
  overview: 'overview',
  homepage: 'homepage',
  settings: 'settings',
  stockpiles: 'stockpiles',
} as const;

export const UserRole = {
  admin: "1155",
  user: "1140",
} as const;

export const StorageKey = {
  deviceKey: "wandyte-sales::unique_id",
  userKey: "wandyte-sales::user",
  passwordResetKey: "wandyte-sales::reset_password_timestamp",
} as const;

export const StorageModels = {
  users: "users",
  books: "books",
  carts: "carts",
  orders: "orders",
  siteConfig: "siteConfig",
  stockpiles: "stockpiles",
  // Tiny pointer docs (keyed by userId) used to make "does this user already
  // have an active pile" check-and-create atomic via a Firestore transaction.
  stockpileSlots: "stockpileSlots",
} as const;

export const OrderStatusEnum: Record<OrderStatus, OrderStatus> = {
  pending: "pending",
  processing: "processing",
  shipped: "shipped",
  delivered: "delivered",
  cancelled: "cancelled",
};

// Fixed hold window: a stockpile expires 4 weeks after its first item was added,
// regardless of later additions.
export const STOCKPILE_HOLD_DAYS = 28;
// Piles with this many days or fewer remaining are flagged as "closing in" for admins.
export const STOCKPILE_EXPIRY_WARNING_DAYS = 7;
