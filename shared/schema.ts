import { pgTable, text, serial, integer, boolean, decimal, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  firstName: text("first_name"),
  lastName: text("last_name"),
  balance: decimal("balance", { precision: 10, scale: 2 }).default("0.00").notNull(),
  isAdmin: boolean("is_admin").default(false),
  adminNotes: text("admin_notes"), // Internal admin notes about the user
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Platforms table
export const platforms = pgTable("platforms", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  icon: text("icon").notNull(), // CSS class or icon identifier
  color: text("color").notNull(), // Background color for platform icon
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Service categories table
export const serviceCategories = pgTable("service_categories", {
  id: serial("id").primaryKey(),
  platformId: integer("platform_id").notNull().references(() => platforms.id),
  name: text("name").notNull(),
  description: text("description"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Services table
export const services = pgTable("services", {
  id: serial("id").primaryKey(),
  categoryId: integer("category_id").notNull().references(() => serviceCategories.id),
  name: text("name").notNull(),
  description: text("description"),
  pricePerThousand: decimal("price_per_thousand", { precision: 10, scale: 4 }).notNull(),
  minQuantity: integer("min_quantity").default(100),
  maxQuantity: integer("max_quantity").default(10000),
  isInstantStart: boolean("is_instant_start").default(false),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Service Discounts table - handles both quantity-based and time-limited offers
export const serviceDiscounts = pgTable("service_discounts", {
  id: serial("id").primaryKey(),
  serviceId: integer("service_id").references(() => services.id, { onDelete: "cascade" }), // null means applies to all services
  title: text("title").notNull(), // "Bulk Discount" or "Diwali Special"
  description: text("description"), // Optional description
  discountType: text("discount_type").notNull(), // "quantity" or "promotional"
  discountPercentage: decimal("discount_percentage", { precision: 5, scale: 2 }).notNull(),
  minQuantity: integer("min_quantity"), // For quantity-based discounts
  maxQuantity: integer("max_quantity"), // For quantity-based discounts (null = no limit)
  startDate: timestamp("start_date"), // For time-limited offers
  endDate: timestamp("end_date"), // For time-limited offers
  isActive: boolean("is_active").default(true),
  priority: integer("priority").default(1), // Higher priority overrides lower (promotional > quantity)
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Orders table
export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  serviceId: integer("service_id").notNull().references(() => services.id),
  url: text("url").notNull(),
  quantity: integer("quantity").notNull(),
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }).notNull(),
  discountApplied: decimal("discount_applied", { precision: 10, scale: 2 }).default("0.00"), // Amount discounted
  discountPercentage: decimal("discount_percentage", { precision: 5, scale: 2 }).default("0.00"), // Percentage applied
  status: text("status").notNull().default("pending"), // pending, processing, completed, failed
  progress: integer("progress").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Payment settings table
export const paymentSettings = pgTable("payment_settings", {
  id: serial("id").primaryKey(),
  qrCodeImage: text("qr_code_image"),
  paymentInstructions: text("payment_instructions"),
  upiId: text("upi_id"),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Fund transactions table
export const fundTransactions = pgTable("fund_transactions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  type: text("type").notNull(), // add, deduct
  description: text("description"), // Customer-visible description
  adminNotes: text("admin_notes"), // Internal admin notes for this transaction
  createdAt: timestamp("created_at").defaultNow(),
});

// Fund requests table for manual approval system
export const fundRequests = pgTable("fund_requests", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  referenceNumber: text("reference_number").notNull(), // UTR/Transaction ID
  status: text("status").notNull().default("pending"), // pending, approved, rejected
  adminNotes: text("admin_notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Support tickets table
export const supportTickets = pgTable("support_tickets", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  category: text("category").notNull(), // refill, refund, payment, technical, other
  subject: text("subject").notNull(),
  description: text("description").notNull(),
  orderId: integer("order_id").references(() => orders.id),
  priority: text("priority").default("medium"), // low, medium, high, urgent
  status: text("status").default("open"), // open, in_progress, waiting_user, resolved, closed
  screenshots: text("screenshots").array(), // Array of screenshot URLs/paths
  adminNotes: text("admin_notes"),
  assignedAdminId: integer("assigned_admin_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Support ticket messages table for conversation tracking
export const supportTicketMessages = pgTable("support_ticket_messages", {
  id: serial("id").primaryKey(),
  ticketId: integer("ticket_id").notNull().references(() => supportTickets.id),
  userId: integer("user_id").notNull().references(() => users.id),
  message: text("message").notNull(),
  isAdmin: boolean("is_admin").default(false),
  attachments: text("attachments").array(), // Array of attachment URLs/paths
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  balance: true,
  isAdmin: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAdminUserSchema = createInsertSchema(users).omit({
  id: true,
  balance: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPlatformSchema = createInsertSchema(platforms).omit({
  id: true,
  createdAt: true,
});

export const insertServiceCategorySchema = createInsertSchema(serviceCategories).omit({
  id: true,
  createdAt: true,
});

export const insertServiceSchema = createInsertSchema(services).omit({
  id: true,
  createdAt: true,
});

export const insertServiceDiscountSchema = createInsertSchema(serviceDiscounts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  startDate: z.union([z.string(), z.date(), z.null()]).transform((val) => {
    if (val === null || val === undefined || val === '') return null;
    return typeof val === 'string' ? new Date(val) : val;
  }).nullable(),
  endDate: z.union([z.string(), z.date(), z.null()]).transform((val) => {
    if (val === null || val === undefined || val === '') return null;
    return typeof val === 'string' ? new Date(val) : val;
  }).nullable(),
});

export const insertOrderSchema = createInsertSchema(orders).omit({
  id: true,
  totalAmount: true, // Calculated server-side
  discountApplied: true, // Calculated server-side
  discountPercentage: true, // Calculated server-side
  status: true, // Set to default value
  progress: true, // Set to default value
  createdAt: true,
  updatedAt: true,
});

export const insertPaymentSettingsSchema = createInsertSchema(paymentSettings).omit({
  id: true,
  updatedAt: true,
});

export const insertFundTransactionSchema = createInsertSchema(fundTransactions).omit({
  id: true,
  createdAt: true,
});

export const insertFundRequestSchema = createInsertSchema(fundRequests).omit({
  id: true,
  status: true,
  adminNotes: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSupportTicketSchema = createInsertSchema(supportTickets).omit({
  id: true,
  priority: true,
  status: true,
  adminNotes: true,
  assignedAdminId: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSupportTicketMessageSchema = createInsertSchema(supportTicketMessages).omit({
  id: true,
  isAdmin: true,
  createdAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertAdminUser = z.infer<typeof insertAdminUserSchema>;
export type Platform = typeof platforms.$inferSelect;
export type InsertPlatform = z.infer<typeof insertPlatformSchema>;
export type ServiceCategory = typeof serviceCategories.$inferSelect;
export type InsertServiceCategory = z.infer<typeof insertServiceCategorySchema>;
export type Service = typeof services.$inferSelect;
export type InsertService = z.infer<typeof insertServiceSchema>;
export type Order = typeof orders.$inferSelect;
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type CreateOrder = InsertOrder & {
  totalAmount: string;
  status?: string;
  progress?: number;
};
export type PaymentSettings = typeof paymentSettings.$inferSelect;
export type InsertPaymentSettings = z.infer<typeof insertPaymentSettingsSchema>;
export type FundTransaction = typeof fundTransactions.$inferSelect;
export type InsertFundTransaction = z.infer<typeof insertFundTransactionSchema>;
export type FundRequest = typeof fundRequests.$inferSelect;
export type InsertFundRequest = z.infer<typeof insertFundRequestSchema>;
export type SupportTicket = typeof supportTickets.$inferSelect;
export type InsertSupportTicket = z.infer<typeof insertSupportTicketSchema>;
export type SupportTicketMessage = typeof supportTicketMessages.$inferSelect;

export type InsertServiceDiscount = z.infer<typeof insertServiceDiscountSchema>;
export type ServiceDiscount = typeof serviceDiscounts.$inferSelect;
export type InsertSupportTicketMessage = z.infer<typeof insertSupportTicketMessageSchema>;
