import {
  users,
  platforms,
  serviceCategories,
  services,
  serviceDiscounts,
  orders,
  paymentSettings,
  fundTransactions,
  fundRequests,
  supportTickets,
  supportTicketMessages,
  type User,
  type InsertUser,
  type Platform,
  type InsertPlatform,
  type ServiceCategory,
  type InsertServiceCategory,
  type Service,
  type InsertService,
  type ServiceDiscount,
  type InsertServiceDiscount,
  type Order,
  type InsertOrder,
  type CreateOrder,
  type PaymentSettings,
  type InsertPaymentSettings,
  type FundTransaction,
  type InsertFundTransaction,
  type FundRequest,
  type InsertFundRequest,
  type SupportTicket,
  type InsertSupportTicket,
  type SupportTicketMessage,
  type InsertSupportTicketMessage,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql, not, ne, or, isNull, gte, lte } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserBalance(userId: number, amount: string): Promise<void>;
  getAllUsers(): Promise<User[]>;
  updateUserAdminStatus(userId: number, isAdmin: boolean): Promise<void>;
  updateUserAdminNotes(userId: number, adminNotes: string): Promise<void>;

  // Platform operations
  getPlatforms(): Promise<Platform[]>;
  createPlatform(platform: InsertPlatform): Promise<Platform>;
  updatePlatform(id: number, platform: Partial<InsertPlatform>): Promise<Platform>;
  deletePlatform(id: number): Promise<void>;

  // Service category operations
  getServiceCategories(platformId?: number): Promise<ServiceCategory[]>;
  createServiceCategory(category: InsertServiceCategory): Promise<ServiceCategory>;
  updateServiceCategory(id: number, category: Partial<InsertServiceCategory>): Promise<ServiceCategory>;
  deleteServiceCategory(id: number): Promise<void>;

  // Service operations
  getServices(categoryId?: number): Promise<Service[]>;
  getServiceById(id: number): Promise<Service | undefined>;
  createService(service: InsertService): Promise<Service>;
  updateService(id: number, service: Partial<InsertService>): Promise<Service>;
  deleteService(id: number): Promise<void>;

  // Service discount operations
  getServiceDiscounts(serviceId?: number): Promise<ServiceDiscount[]>;
  getServiceDiscountById(id: number): Promise<ServiceDiscount | undefined>;
  createServiceDiscount(discount: InsertServiceDiscount): Promise<ServiceDiscount>;
  updateServiceDiscount(id: number, discount: Partial<InsertServiceDiscount>): Promise<ServiceDiscount>;
  deleteServiceDiscount(id: number): Promise<void>;
  getApplicableDiscounts(serviceId: number, quantity: number): Promise<ServiceDiscount[]>;

  // Order operations
  getOrders(userId?: number): Promise<Order[]>;
  getOrderById(id: number): Promise<Order | undefined>;
  createOrder(order: CreateOrder): Promise<Order>;
  updateOrderStatus(id: number, status: string, progress?: number): Promise<void>;

  // Payment settings operations
  getPaymentSettings(): Promise<PaymentSettings | undefined>;
  updatePaymentSettings(settings: InsertPaymentSettings): Promise<PaymentSettings>;

  // Fund transaction operations
  createFundTransaction(transaction: InsertFundTransaction): Promise<FundTransaction>;
  getFundTransactions(userId: number): Promise<FundTransaction[]>;

  // Fund request operations
  createFundRequest(request: InsertFundRequest): Promise<FundRequest>;
  getFundRequests(): Promise<FundRequest[]>;
  getUserFundRequests(userId: number): Promise<FundRequest[]>;
  getFundRequestById(id: number): Promise<FundRequest | undefined>;
  updateFundRequestStatus(id: number, status: string, adminNotes?: string): Promise<void>;

  // Support ticket operations
  createSupportTicket(ticket: InsertSupportTicket): Promise<SupportTicket>;
  getSupportTickets(userId?: number): Promise<SupportTicket[]>;
  getSupportTicketById(id: number): Promise<SupportTicket | undefined>;
  updateSupportTicketStatus(id: number, status: string, adminNotes?: string, assignedAdminId?: number): Promise<void>;
  createSupportTicketMessage(message: InsertSupportTicketMessage): Promise<SupportTicketMessage>;
  getSupportTicketMessages(ticketId: number): Promise<SupportTicketMessage[]>;

  // Admin operations
  getOrderStats(): Promise<{ totalOrders: number; pendingOrders: number; activeUsers: number; revenue: string; activeServices: number }>;
  getAllOrdersWithDetails(): Promise<any[]>;
  bulkUpdateOrderStatus(orderIds: number[], status: string): Promise<void>;
  getRevenueAnalytics(days: number): Promise<any[]>;
  getOrderAnalytics(days: number): Promise<any[]>;
  getServiceAnalytics(): Promise<any[]>;
  getAdminUsers(): Promise<User[]>;
  updateUserPassword(userId: number, hashedPassword: string): Promise<void>;
  updateUserProfile(userId: number, profile: { firstName?: string; lastName?: string; phone?: string; dateOfBirth?: string }): Promise<void>;
  changeUserPassword(userId: number, currentPassword: string, newPassword: string): Promise<void>;
  getUserProfile(userId: number): Promise<User | undefined>;
  deleteUser(userId: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async updateUserBalance(userId: number, amount: string): Promise<void> {
    await db
      .update(users)
      .set({ 
        balance: sql`balance + ${amount}`,
        updatedAt: new Date()
      })
      .where(eq(users.id, userId));
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(desc(users.createdAt));
  }

  async updateUserAdminStatus(userId: number, isAdmin: boolean): Promise<void> {
    await db
      .update(users)
      .set({ 
        isAdmin,
        updatedAt: new Date()
      })
      .where(eq(users.id, userId));
  }

  async updateUserAdminNotes(userId: number, adminNotes: string): Promise<void> {
    await db
      .update(users)
      .set({ 
        adminNotes,
        updatedAt: new Date()
      })
      .where(eq(users.id, userId));
  }

  // Platform operations
  async getPlatforms(): Promise<Platform[]> {
    return await db.select().from(platforms).where(eq(platforms.isActive, true));
  }

  async createPlatform(insertPlatform: InsertPlatform): Promise<Platform> {
    const [platform] = await db
      .insert(platforms)
      .values(insertPlatform)
      .returning();
    return platform;
  }

  async updatePlatform(id: number, updatePlatform: Partial<InsertPlatform>): Promise<Platform> {
    const [platform] = await db
      .update(platforms)
      .set(updatePlatform)
      .where(eq(platforms.id, id))
      .returning();
    return platform;
  }

  async deletePlatform(id: number): Promise<void> {
    await db.delete(platforms).where(eq(platforms.id, id));
  }

  // Service category operations
  async getServiceCategories(platformId?: number): Promise<ServiceCategory[]> {
    if (platformId) {
      return await db.select().from(serviceCategories).where(
        and(eq(serviceCategories.isActive, true), eq(serviceCategories.platformId, platformId))
      );
    }
    
    return await db.select().from(serviceCategories).where(eq(serviceCategories.isActive, true));
  }

  async createServiceCategory(insertCategory: InsertServiceCategory): Promise<ServiceCategory> {
    const [category] = await db
      .insert(serviceCategories)
      .values(insertCategory)
      .returning();
    return category;
  }

  async updateServiceCategory(id: number, updateCategory: Partial<InsertServiceCategory>): Promise<ServiceCategory> {
    const [category] = await db
      .update(serviceCategories)
      .set(updateCategory)
      .where(eq(serviceCategories.id, id))
      .returning();
    return category;
  }

  async deleteServiceCategory(id: number): Promise<void> {
    // Get all services in this category
    const categoryServices = await db
      .select()
      .from(services)
      .where(eq(services.categoryId, id));

    // Check if any services have orders with active status
    for (const service of categoryServices) {
      const activeOrders = await db
        .select()
        .from(orders)
        .where(
          and(
            eq(orders.serviceId, service.id),
            sql`${orders.status} IN ('pending', 'processing')`
          )
        )
        .limit(1);

      if (activeOrders.length > 0) {
        throw new Error('Cannot delete category: Some services have active orders. Please complete or cancel all pending/processing orders first.');
      }
    }

    // Soft delete all services in this category first
    if (categoryServices.length > 0) {
      await db
        .update(services)
        .set({ isActive: false })
        .where(eq(services.categoryId, id));
    }

    // Soft delete the category
    await db
      .update(serviceCategories)
      .set({ isActive: false })
      .where(eq(serviceCategories.id, id));
  }

  // Service operations
  async getServices(categoryId?: number): Promise<Service[]> {
    if (categoryId) {
      return await db.select().from(services).where(
        and(eq(services.isActive, true), eq(services.categoryId, categoryId))
      );
    }
    
    return await db.select().from(services).where(eq(services.isActive, true));
  }

  async getServiceById(id: number): Promise<Service | undefined> {
    const [service] = await db.select().from(services).where(eq(services.id, id));
    return service || undefined;
  }

  async createService(insertService: InsertService): Promise<Service> {
    const [service] = await db
      .insert(services)
      .values(insertService)
      .returning();
    return service;
  }

  async updateService(id: number, updateService: Partial<InsertService>): Promise<Service> {
    const [service] = await db
      .update(services)
      .set(updateService)
      .where(eq(services.id, id))
      .returning();
    return service;
  }

  async deleteService(id: number): Promise<void> {
    // Check if there are any active orders referencing this service
    const activeOrders = await db
      .select()
      .from(orders)
      .where(and(
        eq(orders.serviceId, id),
        ne(orders.status, 'completed'),
        ne(orders.status, 'cancelled')
      ))
      .limit(1);

    if (activeOrders.length > 0) {
      throw new Error('Cannot delete service: There are active orders using this service. Please complete or cancel all active orders first.');
    }

    // Soft delete: Mark service as inactive instead of deleting
    await db
      .update(services)
      .set({ isActive: false })
      .where(eq(services.id, id));
  }

  // Service discount operations
  async getServiceDiscounts(serviceId?: number): Promise<ServiceDiscount[]> {
    let query = db.select().from(serviceDiscounts);
    
    if (serviceId) {
      query = query.where(
        or(
          eq(serviceDiscounts.serviceId, serviceId),
          isNull(serviceDiscounts.serviceId) // Global discounts
        )
      );
    }
    
    return await query.orderBy(desc(serviceDiscounts.priority), desc(serviceDiscounts.createdAt));
  }

  async getServiceDiscountById(id: number): Promise<ServiceDiscount | undefined> {
    const [discount] = await db
      .select()
      .from(serviceDiscounts)
      .where(eq(serviceDiscounts.id, id));
    return discount;
  }

  async createServiceDiscount(insertDiscount: InsertServiceDiscount): Promise<ServiceDiscount> {
    const [discount] = await db
      .insert(serviceDiscounts)
      .values(insertDiscount)
      .returning();
    return discount;
  }

  async updateServiceDiscount(id: number, updateDiscount: Partial<InsertServiceDiscount>): Promise<ServiceDiscount> {
    const [discount] = await db
      .update(serviceDiscounts)
      .set({ ...updateDiscount, updatedAt: new Date() })
      .where(eq(serviceDiscounts.id, id))
      .returning();
    return discount;
  }

  async deleteServiceDiscount(id: number): Promise<void> {
    await db
      .delete(serviceDiscounts)
      .where(eq(serviceDiscounts.id, id));
  }

  async getApplicableDiscounts(serviceId: number, quantity: number): Promise<ServiceDiscount[]> {
    const now = new Date();
    
    return await db
      .select()
      .from(serviceDiscounts)
      .where(
        and(
          or(
            eq(serviceDiscounts.serviceId, serviceId),
            isNull(serviceDiscounts.serviceId) // Global discounts
          ),
          eq(serviceDiscounts.isActive, true),
          or(
            // Quantity-based discounts
            and(
              eq(serviceDiscounts.discountType, 'quantity'),
              or(
                isNull(serviceDiscounts.minQuantity),
                gte(sql`${quantity}`, serviceDiscounts.minQuantity)
              ),
              or(
                isNull(serviceDiscounts.maxQuantity),
                lte(sql`${quantity}`, serviceDiscounts.maxQuantity)
              )
            ),
            // Time-limited promotional discounts
            and(
              eq(serviceDiscounts.discountType, 'promotional'),
              or(
                isNull(serviceDiscounts.startDate),
                lte(serviceDiscounts.startDate, now)
              ),
              or(
                isNull(serviceDiscounts.endDate),
                gte(serviceDiscounts.endDate, now)
              )
            )
          )
        )
      )
      .orderBy(desc(serviceDiscounts.priority), desc(serviceDiscounts.discountPercentage));
  }

  // Order operations
  async getOrders(userId?: number): Promise<Order[]> {
    const query = db.select().from(orders).orderBy(desc(orders.createdAt));
    
    if (userId) {
      return await query.where(eq(orders.userId, userId));
    }
    
    return await query;
  }

  async getOrderById(id: number): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order || undefined;
  }

  async createOrder(insertOrder: CreateOrder): Promise<Order> {
    const [order] = await db
      .insert(orders)
      .values(insertOrder)
      .returning();
    return order;
  }

  async updateOrderStatus(id: number, status: string, progress?: number): Promise<void> {
    const updateData: any = { 
      status,
      updatedAt: new Date()
    };
    
    if (progress !== undefined) {
      updateData.progress = progress;
    }

    await db
      .update(orders)
      .set(updateData)
      .where(eq(orders.id, id));
  }

  // Payment settings operations
  async getPaymentSettings(): Promise<PaymentSettings | undefined> {
    const [settings] = await db.select().from(paymentSettings).limit(1);
    return settings || undefined;
  }

  async updatePaymentSettings(insertSettings: InsertPaymentSettings): Promise<PaymentSettings> {
    const existingSettings = await this.getPaymentSettings();
    
    if (existingSettings) {
      const [settings] = await db
        .update(paymentSettings)
        .set({ ...insertSettings, updatedAt: new Date() })
        .where(eq(paymentSettings.id, existingSettings.id))
        .returning();
      return settings;
    } else {
      const [settings] = await db
        .insert(paymentSettings)
        .values(insertSettings)
        .returning();
      return settings;
    }
  }

  // Fund transaction operations
  async createFundTransaction(insertTransaction: InsertFundTransaction): Promise<FundTransaction> {
    const [transaction] = await db
      .insert(fundTransactions)
      .values(insertTransaction)
      .returning();
    return transaction;
  }

  async getFundTransactions(userId: number): Promise<FundTransaction[]> {
    return await db
      .select()
      .from(fundTransactions)
      .where(eq(fundTransactions.userId, userId))
      .orderBy(desc(fundTransactions.createdAt));
  }

  // Fund request operations
  async createFundRequest(insertRequest: InsertFundRequest): Promise<FundRequest> {
    const [request] = await db
      .insert(fundRequests)
      .values(insertRequest)
      .returning();
    return request;
  }

  async getFundRequests(): Promise<any[]> {
    return await db.select({
      id: fundRequests.id,
      userId: fundRequests.userId,
      amount: fundRequests.amount,
      referenceNumber: fundRequests.referenceNumber,
      status: fundRequests.status,
      adminNotes: fundRequests.adminNotes,
      createdAt: fundRequests.createdAt,
      updatedAt: fundRequests.updatedAt,
      user: {
        email: users.email,
        firstName: users.firstName,
        lastName: users.lastName,
      }
    })
    .from(fundRequests)
    .leftJoin(users, eq(fundRequests.userId, users.id))
    .orderBy(desc(fundRequests.createdAt));
  }

  async getUserFundRequests(userId: number): Promise<FundRequest[]> {
    return await db
      .select()
      .from(fundRequests)
      .where(eq(fundRequests.userId, userId))
      .orderBy(desc(fundRequests.createdAt));
  }

  async getFundRequestById(id: number): Promise<FundRequest | undefined> {
    const [request] = await db
      .select()
      .from(fundRequests)
      .where(eq(fundRequests.id, id));
    return request;
  }

  async updateFundRequestStatus(id: number, status: string, adminNotes?: string): Promise<void> {
    await db
      .update(fundRequests)
      .set({ 
        status, 
        adminNotes,
        updatedAt: new Date() 
      })
      .where(eq(fundRequests.id, id));
  }

  // Admin operations
  async getOrderStats(): Promise<{ totalOrders: number; pendingOrders: number; activeUsers: number; revenue: string; activeServices: number }> {
    const [orderCount] = await db.select({ count: sql<number>`count(*)` }).from(orders);
    const [pendingOrderCount] = await db.select({ count: sql<number>`count(*)` }).from(orders).where(eq(orders.status, 'pending'));
    const [userCount] = await db.select({ count: sql<number>`count(*)` }).from(users).where(eq(users.isAdmin, false));
    const [revenueSum] = await db.select({ sum: sql<string>`coalesce(sum(total_amount), '0')` }).from(orders);
    const [serviceCount] = await db.select({ count: sql<number>`count(*)` }).from(services).where(eq(services.isActive, true));

    return {
      totalOrders: orderCount.count,
      pendingOrders: pendingOrderCount.count,
      activeUsers: userCount.count,
      revenue: revenueSum.sum,
      activeServices: serviceCount.count,
    };
  }

  async getAllOrdersWithDetails(): Promise<any[]> {
    return await db.select({
      id: orders.id,
      serviceId: orders.serviceId,
      url: orders.url,
      quantity: orders.quantity,
      totalAmount: orders.totalAmount,
      status: orders.status,
      progress: orders.progress,
      createdAt: orders.createdAt,
      updatedAt: orders.updatedAt,
      user: {
        email: users.email,
        firstName: users.firstName,
        lastName: users.lastName,
      },
      service: {
        name: services.name,
      }
    })
    .from(orders)
    .leftJoin(users, eq(orders.userId, users.id))
    .leftJoin(services, eq(orders.serviceId, services.id))
    .orderBy(desc(orders.createdAt));
  }

  async bulkUpdateOrderStatus(orderIds: number[], status: string): Promise<void> {
    const progress = status === 'completed' ? 100 : status === 'processing' ? 50 : 0;
    
    for (const orderId of orderIds) {
      await db
        .update(orders)
        .set({ 
          status,
          progress,
          updatedAt: new Date()
        })
        .where(eq(orders.id, orderId));
    }
  }

  async getRevenueAnalytics(days: number): Promise<any[]> {
    const result = await db.execute(sql`
      SELECT 
        DATE(created_at) as date,
        COALESCE(SUM(total_amount), 0) as amount
      FROM orders 
      WHERE created_at >= NOW() - INTERVAL ${days} DAY
        AND status = 'completed'
      GROUP BY DATE(created_at)
      ORDER BY date DESC
    `);
    
    return result.rows.map((row: any) => ({
      date: row.date,
      amount: parseFloat(row.amount) || 0
    }));
  }

  async getOrderAnalytics(days: number): Promise<any[]> {
    const result = await db.execute(sql`
      SELECT 
        DATE(created_at) as date,
        COUNT(*) as count
      FROM orders 
      WHERE created_at >= NOW() - INTERVAL ${days} DAY
      GROUP BY DATE(created_at)
      ORDER BY date DESC
    `);
    
    return result.rows.map((row: any) => ({
      date: row.date,
      count: parseInt(row.count) || 0
    }));
  }

  async getServiceAnalytics(): Promise<any[]> {
    const result = await db.execute(sql`
      SELECT 
        s.name,
        COUNT(o.id) as value
      FROM services s
      LEFT JOIN orders o ON s.id = o.service_id
      WHERE s.is_active = true
      GROUP BY s.id, s.name
      ORDER BY value DESC
      LIMIT 10
    `);
    
    return result.rows.map((row: any) => ({
      name: row.name,
      value: parseInt(row.value) || 0
    }));
  }

  async getAdminUsers(): Promise<User[]> {
    const result = await db
      .select()
      .from(users)
      .where(eq(users.isAdmin, true));
    return result;
  }

  async updateUserPassword(userId: number, hashedPassword: string): Promise<void> {
    await db
      .update(users)
      .set({ password: hashedPassword })
      .where(eq(users.id, userId));
  }

  async updateUserProfile(userId: number, profile: { firstName?: string; lastName?: string; phone?: string; dateOfBirth?: string }): Promise<void> {
    await db.update(users).set(profile).where(eq(users.id, userId));
  }

  async getUserProfile(userId: number): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, userId));
    return result[0];
  }

  async changeUserPassword(userId: number, currentPassword: string, newPassword: string): Promise<void> {
    // Get user
    const user = await this.getUser(userId);
    if (!user) {
      throw new Error('User not found');
    }

    // Check if password change is locked
    const now = new Date();
    if (user.passwordChangeAttempts && user.passwordChangeAttempts >= 3 && user.lastPasswordChangeAttempt) {
      const lockTime = new Date(user.lastPasswordChangeAttempt);
      lockTime.setHours(lockTime.getHours() + 24);
      
      if (now < lockTime) {
        const remainingMs = lockTime.getTime() - now.getTime();
        const remainingHours = Math.floor(remainingMs / (1000 * 60 * 60));
        const remainingMinutes = Math.floor((remainingMs % (1000 * 60 * 60)) / (1000 * 60));
        throw new Error(`Password change locked. Try again in ${remainingHours}h ${remainingMinutes}m`);
      }
    }

    // Verify current password
    const bcrypt = (await import('bcrypt')).default;
    const isValidPassword = await bcrypt.compare(currentPassword, user.password);
    
    if (!isValidPassword) {
      // Increment failed attempts
      const newAttempts = (user.passwordChangeAttempts || 0) + 1;
      await db.update(users).set({
        passwordChangeAttempts: newAttempts,
        lastPasswordChangeAttempt: now
      }).where(eq(users.id, userId));
      
      const remainingAttempts = 3 - newAttempts;
      if (remainingAttempts > 0) {
        throw new Error(`Invalid current password. ${remainingAttempts} attempts remaining before 24-hour lockout.`);
      } else {
        throw new Error('Invalid current password. Password change locked for 24 hours due to too many failed attempts.');
      }
    }

    // Reset attempts on successful password change
    const hashedNewPassword = await bcrypt.hash(newPassword, 10);
    await db.update(users).set({
      password: hashedNewPassword,
      passwordChangeAttempts: 0,
      lastPasswordChangeAttempt: null
    }).where(eq(users.id, userId));
  }

  async deleteUser(userId: number): Promise<void> {
    await db
      .delete(users)
      .where(eq(users.id, userId));
  }

  // Support ticket operations
  async createSupportTicket(insertTicket: InsertSupportTicket): Promise<SupportTicket> {
    const [ticket] = await db
      .insert(supportTickets)
      .values(insertTicket)
      .returning();
    return ticket;
  }

  async getSupportTickets(userId?: number): Promise<SupportTicket[]> {
    if (userId) {
      return await db.select().from(supportTickets).where(eq(supportTickets.userId, userId)).orderBy(desc(supportTickets.createdAt));
    }
    return await db.select().from(supportTickets).orderBy(desc(supportTickets.createdAt));
  }

  async getSupportTicketById(id: number): Promise<SupportTicket | undefined> {
    const [ticket] = await db.select().from(supportTickets).where(eq(supportTickets.id, id));
    return ticket || undefined;
  }

  async updateSupportTicketStatus(id: number, status: string, adminNotes?: string, assignedAdminId?: number): Promise<void> {
    const updateData: any = { status, updatedAt: new Date() };
    if (adminNotes !== undefined) updateData.adminNotes = adminNotes;
    if (assignedAdminId !== undefined) updateData.assignedAdminId = assignedAdminId;
    
    await db
      .update(supportTickets)
      .set(updateData)
      .where(eq(supportTickets.id, id));
  }

  async createSupportTicketMessage(insertMessage: InsertSupportTicketMessage): Promise<SupportTicketMessage> {
    const [message] = await db
      .insert(supportTicketMessages)
      .values(insertMessage)
      .returning();
    return message;
  }

  async getSupportTicketMessages(ticketId: number): Promise<SupportTicketMessage[]> {
    return await db.select().from(supportTicketMessages).where(eq(supportTicketMessages.ticketId, ticketId)).orderBy(supportTicketMessages.createdAt);
  }
}

export const storage = new DatabaseStorage();
