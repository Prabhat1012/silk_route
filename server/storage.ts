import {
  users,
  platforms,
  serviceCategories,
  services,
  orders,
  paymentSettings,
  fundTransactions,
  fundRequests,
  type User,
  type InsertUser,
  type Platform,
  type InsertPlatform,
  type ServiceCategory,
  type InsertServiceCategory,
  type Service,
  type InsertService,
  type Order,
  type InsertOrder,
  type CreateOrder,
  type PaymentSettings,
  type InsertPaymentSettings,
  type FundTransaction,
  type InsertFundTransaction,
  type FundRequest,
  type InsertFundRequest,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserBalance(userId: number, amount: string): Promise<void>;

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
  getFundRequestById(id: number): Promise<FundRequest | undefined>;
  updateFundRequestStatus(id: number, status: string, adminNotes?: string): Promise<void>;

  // Admin operations
  getOrderStats(): Promise<{ totalOrders: number; activeUsers: number; revenue: string; activeServices: number }>;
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
    await db.delete(serviceCategories).where(eq(serviceCategories.id, id));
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
    await db.delete(services).where(eq(services.id, id));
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

  async createOrder(insertOrder: InsertOrder & { totalAmount: string; status?: string; progress?: number }): Promise<Order> {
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

  async getFundRequests(): Promise<FundRequest[]> {
    return await db
      .select()
      .from(fundRequests)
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
  async getOrderStats(): Promise<{ totalOrders: number; activeUsers: number; revenue: string; activeServices: number }> {
    const [orderCount] = await db.select({ count: sql<number>`count(*)` }).from(orders);
    const [userCount] = await db.select({ count: sql<number>`count(*)` }).from(users).where(eq(users.isAdmin, false));
    const [revenueSum] = await db.select({ sum: sql<string>`coalesce(sum(total_amount), '0')` }).from(orders);
    const [serviceCount] = await db.select({ count: sql<number>`count(*)` }).from(services).where(eq(services.isActive, true));

    return {
      totalOrders: orderCount.count,
      activeUsers: userCount.count,
      revenue: revenueSum.sum,
      activeServices: serviceCount.count,
    };
  }
}

export const storage = new DatabaseStorage();
