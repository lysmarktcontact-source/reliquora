import { sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import type { ProductImage } from "../../data/types";

export const userRole = pgEnum("user_role", ["customer", "admin"]);
export const productStatus = pgEnum("product_status", ["draft", "published", "archived"]);
export const supplierApiType = pgEnum("supplier_api_type", ["manual", "feed", "api"]);
export const promotionType = pgEnum("promotion_type", ["percentage", "fixed"]);

export const orderStatus = pgEnum("order_status", [
  "pending_payment",
  "paid",
  "fulfilled",
  "cancelled",
  "refunded",
]);

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: varchar("email", { length: 320 }).notNull().unique(),
  name: varchar("name", { length: 120 }).notNull(),
  passwordHash: text("password_hash").notNull(),
  role: userRole("role").notNull().default("customer"),
  marketingOptIn: integer("marketing_opt_in").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const sessions = pgTable(
  "sessions",
  {
    /** SHA-256 hash of the session token; the raw token only lives in the cookie. */
    id: varchar("id", { length: 64 }).primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("sessions_user_idx").on(t.userId)],
);

export interface ShippingAddress {
  name?: string | null;
  line1?: string | null;
  line2?: string | null;
  postalCode?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
}

export const orders = pgTable(
  "orders",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    /** Human-friendly order reference, e.g. HV-7K3Q9P. */
    reference: varchar("reference", { length: 16 }).notNull().unique(),
    userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
    email: varchar("email", { length: 320 }),
    status: orderStatus("status").notNull().default("pending_payment"),
    country: varchar("country", { length: 2 }).notNull(),
    currency: varchar("currency", { length: 3 }).notNull(),
    subtotal: integer("subtotal").notNull(),
    shipping: integer("shipping").notNull(),
    total: integer("total").notNull(),
    stripeSessionId: varchar("stripe_session_id", { length: 255 }).unique(),
    stripePaymentIntentId: varchar("stripe_payment_intent_id", { length: 255 }),
    shippingAddress: jsonb("shipping_address").$type<ShippingAddress>(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("orders_user_idx").on(t.userId), index("orders_email_idx").on(t.email)],
);

export const orderItems = pgTable(
  "order_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    productId: varchar("product_id", { length: 64 }).notNull(),
    sku: varchar("sku", { length: 64 }).notNull(),
    name: varchar("name", { length: 200 }).notNull(),
    unitPrice: integer("unit_price").notNull(),
    quantity: integer("quantity").notNull(),
  },
  (t) => [index("order_items_order_idx").on(t.orderId)],
);

export const contactMessages = pgTable("contact_messages", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 120 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  topic: varchar("topic", { length: 40 }).notNull(),
  orderReference: varchar("order_reference", { length: 32 }),
  message: text("message").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const categories = pgTable("categories", {
  slug: varchar("slug", { length: 160 }).primaryKey(),
  name: varchar("name", { length: 200 }).notNull(),
  description: text("description"),
  image: jsonb("image").$type<ProductImage>(),
  sortOrder: integer("sort_order").notNull().default(0),
  active: integer("active").notNull().default(1),
});

export const suppliers = pgTable("suppliers", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 200 }).notNull(),
  contactEmail: varchar("contact_email", { length: 320 }),
  notes: text("notes"),
  apiType: supplierApiType("api_type").notNull().default("manual"),
  status: varchar("status", { length: 32 }).notNull().default("active"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const products = pgTable("products", {
  id: varchar("id", { length: 64 }).primaryKey(),
  sku: varchar("sku", { length: 64 }).notNull().unique(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  name: varchar("name", { length: 200 }).notNull(),
  category: varchar("category", { length: 160 }).notNull().references(() => categories.slug, { onUpdate: "cascade" }),
  franchise: text("franchise"),
  description: jsonb("description").$type<string[]>().notNull().default([]),
  summary: text("summary"),
  status: productStatus("status").notNull().default("draft"),
  retailPriceEur: integer("retail_price_eur").notNull(),
  supplierCost: integer("supplier_cost"),
  supplierCurrency: varchar("supplier_currency", { length: 3 }),
  supplierId: uuid("supplier_id").references(() => suppliers.id, { onDelete: "set null" }),
  supplierSku: text("supplier_sku"),
  stock: integer("stock").notNull().default(0),
  availability: varchar("availability", { length: 32 }).notNull().default("out_of_stock"),
  condition: text("condition"),
  manufacturer: text("manufacturer"),
  editionSize: integer("edition_size"),
  editionNumber: text("edition_number"),
  rarity: text("rarity"),
  gradingCompany: text("grading_company"),
  grade: text("grade"),
  certificationId: text("certification_id"),
  weightGrams: integer("weight_grams"),
  dimensionsCm: jsonb("dimensions_cm").$type<Record<string, number>>(),
  processingDays: integer("processing_days"),
  shippingInsuranceAvailable: integer("shipping_insurance_available").notNull().default(0),
  seoTitle: text("seo_title"),
  seoDescription: text("seo_description"),
  brand: text("brand"),
  gtin: text("gtin"),
  mpn: text("mpn"),
  googleProductCategory: text("google_product_category"),
  featured: integer("featured").notNull().default(0),
  isNew: integer("is_new").notNull().default(0),
  isDemo: integer("is_demo").notNull().default(0),
  images: jsonb("images").$type<ProductImage[]>().notNull().default([]),
  details: jsonb("details").$type<{ label: string; value: string }[]>().notNull().default([]),
  specifications: jsonb("specifications").$type<Record<string, string>>().notNull().default({}),
  priceOverrides: jsonb("price_overrides").$type<Record<string, number>>().notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
}, (t) => [
  index("products_category_status_idx").on(t.category, t.status),
  index("products_supplier_idx").on(t.supplierId),
  check("products_nonnegative_inventory", sql`${t.stock} >= 0 AND ${t.retailPriceEur} >= 0 AND ${t.supplierCost} >= 0`),
  check("products_insurance_flag", sql`${t.shippingInsuranceAvailable} IN (0, 1)`),
]);

export const newsletterSubscribers = pgTable("newsletter_subscribers", {
  email: varchar("email", { length: 320 }).primaryKey(),
  locale: varchar("locale", { length: 35 }),
  country: varchar("country", { length: 2 }),
  optedInAt: timestamp("opted_in_at", { withTimezone: true }).notNull().defaultNow(),
  unsubscribedAt: timestamp("unsubscribed_at", { withTimezone: true }),
});

export const wishlists = pgTable("wishlists", {
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  productId: varchar("product_id", { length: 64 }).notNull().references(() => products.id, { onDelete: "cascade" }),
}, (t) => [primaryKey({ columns: [t.userId, t.productId] })]);

export const addresses = pgTable("addresses", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  label: text("label"),
  name: text("name").notNull(),
  line1: text("line1").notNull(),
  line2: text("line2"),
  postalCode: text("postal_code").notNull(),
  city: text("city").notNull(),
  state: text("state"),
  country: varchar("country", { length: 2 }).notNull(),
}, (t) => [index("addresses_user_idx").on(t.userId)]);

export const adminAuditLog = pgTable("admin_audit_log", {
  id: uuid("id").primaryKey().defaultRandom(),
  adminUserId: uuid("admin_user_id").references(() => users.id, { onDelete: "set null" }),
  action: text("action").notNull(),
  entityType: text("entity_type").notNull(),
  entityId: text("entity_id").notNull(),
  meta: jsonb("meta").$type<Record<string, unknown>>(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("admin_audit_entity_idx").on(t.entityType, t.entityId)]);

export const passwordResetTokens = pgTable("password_reset_tokens", {
  tokenHash: varchar("token_hash", { length: 64 }).primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
}, (t) => [index("password_reset_user_idx").on(t.userId)]);

export const promotions = pgTable("promotions", {
  code: varchar("code", { length: 64 }).primaryKey(),
  type: promotionType("type").notNull(),
  /** Whole percent or EUR minor units, according to type. */
  value: integer("value").notNull(),
  active: integer("active").notNull().default(1),
  startsAt: timestamp("starts_at", { withTimezone: true }),
  endsAt: timestamp("ends_at", { withTimezone: true }),
}, (t) => [
  check("promotions_valid_value", sql`${t.value} > 0 AND (${t.type} <> 'percentage' OR ${t.value} <= 100)`),
  check("promotions_valid_dates", sql`${t.endsAt} > ${t.startsAt}`),
]);

export type User = typeof users.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type OrderItem = typeof orderItems.$inferSelect;
