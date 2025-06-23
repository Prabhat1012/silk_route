import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { insertUserSchema, insertAdminUserSchema, insertOrderSchema, insertPlatformSchema, insertServiceCategorySchema, insertServiceSchema, insertServiceDiscountSchema, insertPaymentSettingsSchema, insertFundTransactionSchema, insertFundRequestSchema, insertSupportTicketSchema, insertSupportTicketMessageSchema } from "@shared/schema";
import { pushService } from "./push-service";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

// Store admin WebSocket connections
const adminConnections = new Set<WebSocket>();

// Function to broadcast notifications to all connected admins
const broadcastToAdmins = (notification: any) => {
  const message = JSON.stringify(notification);
  adminConnections.forEach((ws) => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(message);
    }
  });
};

// Middleware to verify JWT token
const authenticateToken = async (req: any, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    const user = await storage.getUser(decoded.userId);
    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }
    req.user = user;
    next();
  } catch (error) {
    console.error('JWT verification error:', error);
    return res.status(403).json({ message: 'Token validation failed' });
  }
};

// Middleware to verify admin access
const requireAdmin = (req: any, res: any, next: any) => {
  if (!req.user?.isAdmin) {
    return res.status(403).json({ message: 'Admin access required' });
  }
  next();
};

export async function registerRoutes(app: Express): Promise<Server> {
  // For Railway: Start server first, then initialize data in background
  let isInitialized = false;
  
  // Background initialization for Railway deployment
  const initializeInBackground = async () => {
    try {
      await initializeDefaultData();
      isInitialized = true;
      console.log('Default data initialization completed');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.warn('Default data initialization failed:', errorMessage);
      console.warn('Error details:', error);
      // Retry in 30 seconds for Railway
      setTimeout(() => {
        initializeInBackground().catch((retryError) => {
          console.error('Retry initialization failed:', retryError);
        });
      }, 30000);
    }
  };

  // Start initialization in background for Railway
  if (process.env.NODE_ENV === 'production' || process.env.RAILWAY_ENVIRONMENT) {
    setTimeout(() => {
      initializeInBackground().catch((error) => {
        console.error('Background initialization failed:', error);
      });
    }, 5000); // Increased delay for Railway
  } else {
    // For development, try initialization but don't block server startup
    initializeInBackground().catch((error) => {
      console.error('Initial data setup failed, continuing without it:', error);
    });
  }

  // Simple health check endpoint for Railway (no database dependency)
  app.get('/api/health', (req, res) => {
    try {
      res.status(200).json({ 
        status: 'healthy', 
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: process.env.NODE_ENV || 'development',
        version: '1.0.0',
        port: process.env.PORT || process.env.RAILWAY_PORT || '5000',
        service: 'silk-route-api',
        initialized: isInitialized,
        database: process.env.DATABASE_URL ? 'configured' : 'not configured'
      });
    } catch (error) {
      console.error('Health check error:', error);
      res.status(500).json({ 
        status: 'unhealthy', 
        error: error instanceof Error ? error.message : 'Health check failed',
        timestamp: new Date().toISOString()
      });
    }
  });

  // Root health check for Railway
  app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  // Basic ping endpoint
  app.get('/ping', (req, res) => {
    res.status(200).send('pong');
  });

  // Detailed health check with database (separate endpoint)
  app.get('/api/health/detailed', async (req, res) => {
    try {
      await storage.getPaymentSettings();
      res.status(200).json({ 
        status: 'healthy', 
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: process.env.NODE_ENV || 'development',
        database: 'connected',
        version: '1.0.0'
      });
    } catch (error) {
      console.error('Detailed health check failed:', error);
      res.status(503).json({ 
        status: 'unhealthy', 
        timestamp: new Date().toISOString(),
        error: 'Database connection failed'
      });
    }
  });

  // Auth routes
  app.post('/api/auth/register', async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.status(400).json({ message: 'User already exists' });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      
      const user = await storage.createUser({
        ...userData,
        password: hashedPassword,
      });

      const token = jwt.sign({ userId: user.id }, JWT_SECRET);
      
      res.json({ 
        token, 
        user: { 
          id: user.id, 
          email: user.email, 
          firstName: user.firstName, 
          lastName: user.lastName,
          balance: user.balance,
        } 
      });
    } catch (error) {
      res.status(400).json({ message: 'Invalid user data' });
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    try {
      const { email, password } = req.body;
      
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      const validPassword = await bcrypt.compare(password, user.password);
      if (!validPassword) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      const token = jwt.sign({ userId: user.id }, JWT_SECRET);
      
      res.json({ 
        token, 
        user: { 
          id: user.id, 
          email: user.email, 
          firstName: user.firstName, 
          lastName: user.lastName,
          balance: user.balance,
          isAdmin: user.isAdmin,
        } 
      });
    } catch (error) {
      res.status(500).json({ message: 'Server error' });
    }
  });

  app.get('/api/auth/me', authenticateToken, async (req: any, res) => {
    res.json({ 
      id: req.user.id, 
      email: req.user.email, 
      firstName: req.user.firstName, 
      lastName: req.user.lastName,
      balance: req.user.balance,
      isAdmin: req.user.isAdmin,
    });
  });

  // Platform routes
  app.get('/api/platforms', async (req, res) => {
    try {
      const platforms = await storage.getPlatforms();
      res.json(platforms);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch platforms' });
    }
  });

  app.post('/api/platforms', authenticateToken, requireAdmin, async (req, res) => {
    try {
      const platformData = insertPlatformSchema.parse(req.body);
      const platform = await storage.createPlatform(platformData);
      res.json(platform);
    } catch (error) {
      res.status(400).json({ message: 'Invalid platform data' });
    }
  });

  // Service category routes
  app.get('/api/service-categories', async (req, res) => {
    try {
      const platformId = req.query.platformId ? parseInt(req.query.platformId as string) : undefined;
      const categories = await storage.getServiceCategories(platformId);
      res.json(categories);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch service categories' });
    }
  });

  app.post('/api/service-categories', authenticateToken, requireAdmin, async (req, res) => {
    try {
      console.log('Creating category with data:', req.body);
      
      const categoryData = {
        platformId: parseInt(req.body.platformId),
        name: req.body.name,
        description: req.body.description || null,
        isActive: req.body.isActive !== false
      };
      
      const validatedData = insertServiceCategorySchema.parse(categoryData);
      const category = await storage.createServiceCategory(validatedData);
      res.json(category);
    } catch (error) {
      console.error('Category creation error:', error);
      res.status(400).json({ message: 'Invalid category data', error: error instanceof Error ? error.message : 'Unknown error' });
    }
  });

  app.patch('/api/service-categories/:id', authenticateToken, requireAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const categoryData = {
        ...req.body,
        platformId: req.body.platformId ? parseInt(req.body.platformId) : undefined
      };
      
      const validatedData = insertServiceCategorySchema.partial().parse(categoryData);
      const category = await storage.updateServiceCategory(id, validatedData);
      res.json(category);
    } catch (error) {
      console.error('Category update error:', error);
      res.status(400).json({ message: 'Invalid category data', error: error instanceof Error ? error.message : 'Unknown error' });
    }
  });

  app.delete('/api/service-categories/:id', authenticateToken, requireAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      
      if (isNaN(id)) {
        return res.status(400).json({ message: 'Invalid category ID' });
      }

      await storage.deleteServiceCategory(id);
      res.json({ message: 'Category and all associated services deleted successfully' });
    } catch (error) {
      console.error('Category deletion error:', error);
      res.status(500).json({ 
        message: 'Failed to delete category',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });



  // Service routes
  app.get('/api/services', async (req, res) => {
    try {
      const categoryId = req.query.categoryId ? parseInt(req.query.categoryId as string) : undefined;
      const services = await storage.getServices(categoryId);
      res.json(services);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch services' });
    }
  });

  app.get('/api/services/:id', async (req, res) => {
    try {
      const service = await storage.getServiceById(parseInt(req.params.id));
      if (!service) {
        return res.status(404).json({ message: 'Service not found' });
      }
      res.json(service);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch service' });
    }
  });

  app.post('/api/services', authenticateToken, requireAdmin, async (req, res) => {
    try {
      console.log('Creating service with data:', req.body);
      
      // Convert and validate the data
      const serviceData = {
        categoryId: parseInt(req.body.categoryId),
        name: req.body.name,
        description: req.body.description || null,
        pricePerThousand: req.body.pricePerThousand.toString(),
        minQuantity: parseInt(req.body.minQuantity) || 100,
        maxQuantity: parseInt(req.body.maxQuantity) || 10000,
        isInstantStart: req.body.isInstantStart || false,
        isActive: req.body.isActive !== false
      };
      
      // Validate with schema
      const validatedData = insertServiceSchema.parse(serviceData);
      const service = await storage.createService(validatedData);
      res.json(service);
    } catch (error) {
      console.error('Service creation error:', error);
      res.status(400).json({ message: 'Invalid service data', error: error instanceof Error ? error.message : 'Unknown error' });
    }
  });

  app.patch('/api/services/:id', authenticateToken, requireAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const serviceData = insertServiceSchema.partial().parse(req.body);
      const service = await storage.updateService(id, serviceData);
      res.json(service);
    } catch (error) {
      res.status(400).json({ message: 'Invalid service data' });
    }
  });

  app.delete('/api/services/:id', authenticateToken, requireAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      
      if (isNaN(id)) {
        return res.status(400).json({ message: 'Invalid service ID' });
      }

      // Check if service exists
      const service = await storage.getServiceById(id);
      if (!service) {
        return res.status(404).json({ message: 'Service not found' });
      }

      // Check if service has active orders
      const orders = await storage.getOrders();
      const hasActiveOrders = orders.some(order => 
        order.serviceId === id && ['pending', 'processing'].includes(order.status)
      );

      if (hasActiveOrders) {
        return res.status(400).json({ 
          message: 'Cannot delete service with active orders. Please complete or cancel all pending/processing orders first.' 
        });
      }

      await storage.deleteService(id);
      res.json({ message: 'Service deleted successfully' });
    } catch (error) {
      console.error('Service deletion error:', error);
      res.status(500).json({ 
        message: 'Failed to delete service',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Service Discounts routes
  app.get("/api/service-discounts", async (req, res) => {
    try {
      const serviceId = req.query.serviceId ? parseInt(req.query.serviceId as string) : undefined;
      const discounts = await storage.getServiceDiscounts(serviceId);
      res.json(discounts);
    } catch (error) {
      console.error("Error fetching service discounts:", error);
      res.status(500).json({ error: "Failed to fetch service discounts" });
    }
  });

  app.get("/api/service-discounts/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const discount = await storage.getServiceDiscountById(id);
      if (!discount) {
        return res.status(404).json({ error: "Service discount not found" });
      }
      res.json(discount);
    } catch (error) {
      console.error("Error fetching service discount:", error);
      res.status(500).json({ error: "Failed to fetch service discount" });
    }
  });

  app.post("/api/service-discounts", authenticateToken, requireAdmin, async (req, res) => {
    try {
      const discountData = insertServiceDiscountSchema.parse(req.body);
      const discount = await storage.createServiceDiscount(discountData);
      res.status(201).json(discount);
    } catch (error) {
      console.error("Error creating service discount:", error);
      res.status(500).json({ error: "Failed to create service discount" });
    }
  });

  app.put("/api/service-discounts/:id", authenticateToken, requireAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const discountData = insertServiceDiscountSchema.partial().parse(req.body);
      const discount = await storage.updateServiceDiscount(id, discountData);
      res.json(discount);
    } catch (error) {
      console.error("Error updating service discount:", error);
      res.status(500).json({ error: "Failed to update service discount" });
    }
  });

  app.delete("/api/service-discounts/:id", authenticateToken, requireAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteServiceDiscount(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting service discount:", error);
      res.status(500).json({ error: "Failed to delete service discount" });
    }
  });

  app.get("/api/services/:id/applicable-discounts", async (req, res) => {
    try {
      const serviceId = parseInt(req.params.id);
      const quantity = parseInt(req.query.quantity as string) || 1;
      const discounts = await storage.getApplicableDiscounts(serviceId, quantity);
      res.json(discounts);
    } catch (error) {
      console.error("Error fetching applicable discounts:", error);
      res.status(500).json({ error: "Failed to fetch applicable discounts" });
    }
  });

  // Get all discounts for a specific service
  app.get("/api/services/:id/discounts", async (req, res) => {
    try {
      const serviceId = parseInt(req.params.id);
      const discounts = await storage.getServiceDiscounts(serviceId);
      res.json(discounts);
    } catch (error) {
      console.error("Error fetching service discounts:", error);
      res.status(500).json({ error: "Failed to fetch service discounts" });
    }
  });

  // Order routes
  app.get('/api/orders', authenticateToken, async (req: any, res) => {
    try {
      // If admin, get all orders; if regular user, get only their orders
      const userId = req.user.isAdmin ? undefined : req.user.id;
      const orders = await storage.getOrders(userId);
      res.json(orders);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch orders' });
    }
  });

  app.post('/api/orders', authenticateToken, async (req: any, res) => {
    try {
      // Validate and parse order data
      const orderData = insertOrderSchema.parse({
        serviceId: Number(req.body.serviceId),
        url: req.body.url,
        quantity: Number(req.body.quantity),
        userId: req.user.id
      });

      // Check if user has sufficient balance
      const service = await storage.getServiceById(orderData.serviceId);
      if (!service) {
        return res.status(404).json({ message: 'Service not found' });
      }

      // Check minimum quantity requirement
      if (orderData.quantity < service.minQuantity) {
        return res.status(400).json({ 
          message: `Minimum quantity required: ${service.minQuantity.toLocaleString()}` 
        });
      }

      // Check maximum quantity limit
      if (orderData.quantity > service.maxQuantity) {
        return res.status(400).json({ 
          message: `Maximum quantity allowed: ${service.maxQuantity.toLocaleString()}` 
        });
      }

      // Calculate base amount
      const pricePerThousand = parseFloat(service.pricePerThousand);
      if (isNaN(pricePerThousand)) {
        return res.status(400).json({ message: 'Invalid service pricing' });
      }
      
      const baseAmount = Math.round(((orderData.quantity / 1000) * pricePerThousand) * 100) / 100;
      
      // Get applicable discounts for this service and quantity
      const applicableDiscounts = await storage.getApplicableDiscounts(orderData.serviceId, orderData.quantity);
      
      // Find the best discount (highest percentage)
      let bestDiscount = null;
      let maxDiscountPercentage = 0;
      
      for (const discount of applicableDiscounts) {
        const discountPercentage = parseFloat(discount.discountPercentage.toString());
        if (discountPercentage > maxDiscountPercentage) {
          maxDiscountPercentage = discountPercentage;
          bestDiscount = discount;
        }
      }
      
      // Calculate final amount after discount
      let totalAmount = baseAmount;
      let discountAmount = 0;
      
      if (bestDiscount) {
        const discountPercentage = parseFloat(bestDiscount.discountPercentage.toString());
        discountAmount = Math.round((baseAmount * (discountPercentage / 100)) * 100) / 100;
        totalAmount = Math.round((baseAmount - discountAmount) * 100) / 100;
      }
      
      const userBalance = parseFloat(req.user.balance);

      if (userBalance < totalAmount) {
        return res.status(400).json({ message: 'Insufficient balance' });
      }

      // Create order with calculated total amount and default values
      const order = await storage.createOrder({
        userId: orderData.userId,
        serviceId: orderData.serviceId,
        url: orderData.url,
        quantity: orderData.quantity,
        totalAmount: totalAmount.toFixed(2),
        status: 'pending',
        progress: 0
      });

      // Deduct amount from user balance
      await storage.updateUserBalance(req.user.id, (-totalAmount).toFixed(2));

      // Create fund transaction record with discount info
      let transactionDescription = `Order payment for ${service.name}`;
      if (bestDiscount) {
        const discountPercentage = parseFloat(bestDiscount.discountPercentage.toString());
        transactionDescription += ` (${discountPercentage}% discount applied, saved ₹${discountAmount.toFixed(2)})`;
      }
      
      await storage.createFundTransaction({
        userId: req.user.id,
        amount: (-totalAmount).toFixed(2),
        type: 'deduct',
        description: transactionDescription
      });

      // Send notification to all connected admins (WebSocket)
      broadcastToAdmins({
        type: 'new_order',
        message: 'New order received',
        data: {
          orderId: order.id,
          serviceName: service.name,
          amount: totalAmount.toFixed(2),
          quantity: orderData.quantity,
          userEmail: req.user.email,
          timestamp: new Date().toISOString()
        }
      });

      // Send push notification to admin's phone
      await pushService.notifyNewOrder(
        order.id,
        service.name,
        totalAmount.toFixed(2)
      );

      res.json(order);
    } catch (error) {
      console.error('Order creation error:', error);
      if (error instanceof Error) {
        res.status(400).json({ message: error.message });
      } else {
        res.status(400).json({ message: 'Invalid order data' });
      }
    }
  });

  app.patch('/api/orders/:id/status', authenticateToken, requireAdmin, async (req, res) => {
    try {
      const { status, progress } = req.body;
      const orderId = parseInt(req.params.id);
      
      // Get order details to set proper progress
      const order = await storage.getOrderById(orderId);
      if (!order) {
        return res.status(404).json({ message: 'Order not found' });
      }
      
      // If status is completed, set progress to full quantity
      let finalProgress = progress;
      if (status === 'completed') {
        finalProgress = order.quantity;
      }
      
      await storage.updateOrderStatus(orderId, status, finalProgress);
      res.json({ message: 'Order status updated' });
    } catch (error) {
      res.status(500).json({ message: 'Failed to update order status' });
    }
  });

  // Admin order status update route
  app.patch('/api/admin/orders/:id/status', authenticateToken, requireAdmin, async (req, res) => {
    try {
      const { status, progress } = req.body;
      const orderId = parseInt(req.params.id);
      
      // Get order details to set proper progress
      const order = await storage.getOrderById(orderId);
      if (!order) {
        return res.status(404).json({ message: 'Order not found' });
      }
      
      // If status is completed, set progress to full quantity
      let finalProgress = progress;
      if (status === 'completed') {
        finalProgress = order.quantity;
      }
      
      await storage.updateOrderStatus(orderId, status, finalProgress);
      res.json({ message: 'Order status updated successfully' });
    } catch (error) {
      res.status(500).json({ message: 'Failed to update order status' });
    }
  });

  // Bulk order status update route
  app.patch('/api/admin/orders/bulk-update', authenticateToken, requireAdmin, async (req, res) => {
    try {
      const { orderIds, status } = req.body;
      
      if (!orderIds || !Array.isArray(orderIds) || orderIds.length === 0) {
        return res.status(400).json({ message: 'Order IDs are required' });
      }
      
      await storage.bulkUpdateOrderStatus(orderIds, status);
      res.json({ message: 'Orders updated successfully' });
    } catch (error) {
      res.status(500).json({ message: 'Failed to bulk update orders' });
    }
  });

  // Payment settings routes
  app.get('/api/payment-settings', async (req, res) => {
    try {
      const settings = await storage.getPaymentSettings();
      res.json(settings);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch payment settings' });
    }
  });

  app.post('/api/payment-settings', authenticateToken, requireAdmin, async (req, res) => {
    try {
      const settingsData = insertPaymentSettingsSchema.parse(req.body);
      const settings = await storage.updatePaymentSettings(settingsData);
      res.json(settings);
    } catch (error) {
      console.error('Payment settings POST error:', error);
      res.status(400).json({ message: 'Invalid payment settings data' });
    }
  });

  app.put('/api/payment-settings', authenticateToken, requireAdmin, async (req, res) => {
    try {
      console.log('Received payment settings update request:', req.body);
      const settingsData = insertPaymentSettingsSchema.parse(req.body);
      console.log('Parsed settings data:', settingsData);
      const settings = await storage.updatePaymentSettings(settingsData);
      console.log('Updated settings result:', settings);
      res.json(settings);
    } catch (error) {
      console.error('Payment settings PUT error:', error);
      res.status(400).json({ 
        message: 'Invalid payment settings data',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Fund request routes (for manual approval)
  app.post('/api/funds/request', authenticateToken, async (req: any, res) => {
    try {
      const requestData = insertFundRequestSchema.parse({
        ...req.body,
        userId: req.user.id
      });

      const request = await storage.createFundRequest(requestData);
      
      // Send notification to all connected admins (WebSocket)
      broadcastToAdmins({
        type: 'new_fund_request',
        message: 'New fund request received',
        data: {
          requestId: request.id,
          amount: request.amount,
          userEmail: req.user.email,
          referenceNumber: request.referenceNumber,
          timestamp: new Date().toISOString()
        }
      });

      // Send push notification to admin's phone
      await pushService.notifyFundRequest(
        request.id,
        request.amount,
        req.user.email || 'Unknown User'
      );

      res.json(request);
    } catch (error) {
      res.status(400).json({ message: 'Invalid fund request data' });
    }
  });

  // Get user's fund requests
  app.get('/api/funds/requests', authenticateToken, async (req: any, res) => {
    try {
      const requests = await storage.getUserFundRequests(req.user.id);
      res.json(requests);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch fund requests' });
    }
  });

  // Get fund requests for admin
  app.get('/api/admin/fund-requests', authenticateToken, requireAdmin, async (req, res) => {
    try {
      const requests = await storage.getFundRequests();
      res.json(requests);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch fund requests' });
    }
  });

  // Approve/reject fund request
  app.put('/api/admin/fund-requests/:id', authenticateToken, requireAdmin, async (req, res) => {
    try {
      const { status, adminNotes } = req.body;
      const requestId = parseInt(req.params.id);
      
      if (!['approved', 'rejected'].includes(status)) {
        return res.status(400).json({ message: 'Invalid status' });
      }

      const fundRequest = await storage.getFundRequestById(requestId);
      if (!fundRequest) {
        return res.status(404).json({ message: 'Fund request not found' });
      }

      if (fundRequest.status !== 'pending') {
        return res.status(400).json({ message: 'Fund request already processed' });
      }

      // Update request status
      await storage.updateFundRequestStatus(requestId, status, adminNotes);

      // If approved, add funds to user balance
      if (status === 'approved') {
        await storage.updateUserBalance(fundRequest.userId, fundRequest.amount);
        
        await storage.createFundTransaction({
          userId: fundRequest.userId,
          amount: fundRequest.amount,
          type: 'add',
          description: `Funds added via manual approval - Ref: ${fundRequest.referenceNumber}`
        });
      }

      res.json({ message: `Fund request ${status} successfully` });
    } catch (error) {
      res.status(500).json({ message: 'Failed to update fund request' });
    }
  });

  // Legacy direct add funds (keeping for backward compatibility)
  app.post('/api/funds/add', authenticateToken, async (req: any, res) => {
    try {
      const { amount } = req.body;
      const amountNum = parseFloat(amount);
      
      if (amountNum <= 0) {
        return res.status(400).json({ message: 'Amount must be positive' });
      }

      // In a real app, this would integrate with payment gateway
      // For now, we'll simulate adding funds directly
      await storage.updateUserBalance(req.user.id, amount);
      
      await storage.createFundTransaction({
        userId: req.user.id,
        amount: amount,
        type: 'add',
        description: 'Funds added via payment'
      });

      res.json({ message: 'Funds added successfully' });
    } catch (error) {
      res.status(500).json({ message: 'Failed to add funds' });
    }
  });

  app.get('/api/funds/transactions', authenticateToken, async (req: any, res) => {
    try {
      const transactions = await storage.getFundTransactions(req.user.id);
      res.json(transactions);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch transactions' });
    }
  });

  // Admin routes
  app.get('/api/admin/stats', authenticateToken, requireAdmin, async (req, res) => {
    try {
      const stats = await storage.getOrderStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch admin stats' });
    }
  });

  // Admin user management
  app.get('/api/admin/users', authenticateToken, requireAdmin, async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      // Include password data for admin users viewing user management
      const usersWithPasswords = users.map(user => ({
        ...user,
        password: user.password // Include the actual password for admin view
      }));
      res.json(usersWithPasswords);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch users' });
    }
  });

  app.patch('/api/admin/users/:id/balance', authenticateToken, requireAdmin, async (req, res) => {
    try {
      const userId = parseInt(req.params.id);
      const { amount } = req.body;
      
      if (isNaN(userId) || !amount) {
        return res.status(400).json({ message: 'Invalid user ID or amount' });
      }

      await storage.updateUserBalance(userId, amount);
      res.json({ message: 'Balance updated successfully' });
    } catch (error) {
      res.status(500).json({ message: 'Failed to update balance' });
    }
  });

  app.patch('/api/admin/users/:id/admin', authenticateToken, requireAdmin, async (req, res) => {
    try {
      const userId = parseInt(req.params.id);
      const { isAdmin } = req.body;
      
      if (isNaN(userId) || typeof isAdmin !== 'boolean') {
        return res.status(400).json({ message: 'Invalid user ID or admin status' });
      }

      await storage.updateUserAdminStatus(userId, isAdmin);
      res.json({ message: 'Admin status updated successfully' });
    } catch (error) {
      res.status(500).json({ message: 'Failed to update admin status' });
    }
  });

  // Update user admin notes
  app.patch('/api/admin/users/:id/notes', authenticateToken, requireAdmin, async (req, res) => {
    try {
      const userId = parseInt(req.params.id);
      const { adminNotes } = req.body;
      
      if (isNaN(userId)) {
        return res.status(400).json({ message: 'Invalid user ID' });
      }

      await storage.updateUserAdminNotes(userId, adminNotes);
      res.json({ message: 'Admin notes updated successfully' });
    } catch (error) {
      res.status(500).json({ message: 'Failed to update admin notes' });
    }
  });

  // User profile endpoints
  app.get('/api/user/profile', authenticateToken, async (req, res) => {
    try {
      const user = await storage.getUserProfile(req.user.id);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      // Don't send password in response
      const { password, ...userProfile } = user;
      res.json(userProfile);
    } catch (error) {
      console.error('Get profile error:', error);
      res.status(500).json({ message: 'Failed to get user profile' });
    }
  });

  app.patch('/api/user/profile', authenticateToken, async (req, res) => {
    try {
      const { firstName, lastName, phone, dateOfBirth } = req.body;
      
      await storage.updateUserProfile(req.user.id, {
        firstName,
        lastName,
        phone,
        dateOfBirth
      });
      
      res.json({ message: 'Profile updated successfully' });
    } catch (error) {
      console.error('Update profile error:', error);
      res.status(500).json({ message: 'Failed to update profile' });
    }
  });

  app.patch('/api/user/change-password', authenticateToken, async (req, res) => {
    try {
      const { currentPassword, newPassword } = req.body;
      
      if (!currentPassword || !newPassword) {
        return res.status(400).json({ message: 'Current password and new password are required' });
      }

      if (newPassword.length < 6) {
        return res.status(400).json({ message: 'New password must be at least 6 characters long' });
      }

      await storage.changeUserPassword(req.user.id, currentPassword, newPassword);
      res.json({ message: 'Password changed successfully' });
    } catch (error: any) {
      console.error('Change password error:', error);
      res.status(400).json({ message: error.message || 'Failed to change password' });
    }
  });

  app.get('/api/user/transactions', authenticateToken, async (req, res) => {
    try {
      const transactions = await storage.getFundTransactions(req.user.id);
      res.json(transactions);
    } catch (error) {
      console.error('Get transactions error:', error);
      res.status(500).json({ message: 'Failed to get transactions' });
    }
  });

  // Reset user password (admin only)
  app.patch('/api/admin/users/:id/password', authenticateToken, requireAdmin, async (req, res) => {
    try {
      const userId = parseInt(req.params.id);
      const { password } = req.body;
      
      if (isNaN(userId) || !password) {
        return res.status(400).json({ message: 'Invalid user ID or password' });
      }

      if (password.length < 6) {
        return res.status(400).json({ message: 'Password must be at least 6 characters long' });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      await storage.updateUserPassword(userId, hashedPassword);
      
      res.json({ 
        message: 'Password reset successfully',
        newPassword: password // Return the plain text password for admin reference
      });
    } catch (error) {
      console.error('Password reset error:', error);
      res.status(500).json({ message: 'Failed to reset password' });
    }
  });

  // Delete user account (admin only)
  app.delete('/api/admin/users/:id', authenticateToken, requireAdmin, async (req, res) => {
    try {
      const userId = parseInt(req.params.id);
      
      if (isNaN(userId)) {
        return res.status(400).json({ message: 'Invalid user ID' });
      }

      // Prevent deletion of admin users
      const user = await storage.getUser(userId);
      if (user?.isAdmin) {
        return res.status(400).json({ message: 'Cannot delete admin users' });
      }

      await storage.deleteUser(userId);
      res.json({ message: 'User deleted successfully' });
    } catch (error) {
      console.error('User deletion error:', error);
      res.status(500).json({ message: 'Failed to delete user' });
    }
  });

  // Enhanced balance operations with admin and customer notes
  app.post('/api/admin/users/:id/balance-operation', authenticateToken, requireAdmin, async (req, res) => {
    try {
      const userId = parseInt(req.params.id);
      const { operation, amount, description, adminNotes } = req.body;
      
      if (isNaN(userId) || !operation || !amount || !description) {
        return res.status(400).json({ message: 'Invalid parameters' });
      }

      const amountNum = parseFloat(amount);
      if (isNaN(amountNum) || amountNum <= 0) {
        return res.status(400).json({ message: 'Invalid amount' });
      }

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      let finalAmount = amount;
      let transactionType = operation;

      switch (operation) {
        case 'add':
          await storage.updateUserBalance(userId, amount);
          break;
        case 'subtract':
          const currentBalance = parseFloat(user.balance || '0');
          if (currentBalance < amountNum) {
            return res.status(400).json({ message: 'Insufficient balance' });
          }
          await storage.updateUserBalance(userId, `-${amount}`);
          finalAmount = `-${amount}`;
          break;
        case 'set':
          const newBalance = amountNum - parseFloat(user.balance || '0');
          await storage.updateUserBalance(userId, newBalance.toString());
          finalAmount = newBalance.toString();
          transactionType = newBalance >= 0 ? 'add' : 'subtract';
          break;
        default:
          return res.status(400).json({ message: 'Invalid operation' });
      }

      // Record transaction with both customer notes (description) and admin notes
      await storage.createFundTransaction({
        userId,
        amount: finalAmount,
        type: transactionType,
        description: description, // Customer-visible notes
        adminNotes: adminNotes || `Admin ${operation} operation by ${req.user.email}` // Internal admin notes
      });

      res.json({ message: 'Balance operation completed successfully' });
    } catch (error) {
      console.error('Balance operation error:', error);
      res.status(500).json({ message: 'Failed to perform balance operation' });
    }
  });

  // Get user transactions
  app.get('/api/admin/user-transactions/:id', authenticateToken, requireAdmin, async (req, res) => {
    try {
      const userId = parseInt(req.params.id);
      
      if (isNaN(userId)) {
        return res.status(400).json({ message: 'Invalid user ID' });
      }

      const transactions = await storage.getFundTransactions(userId);
      res.json(transactions);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch user transactions' });
    }
  });

  // Refund order
  app.post('/api/admin/orders/:id/refund', authenticateToken, requireAdmin, async (req, res) => {
    try {
      const orderId = parseInt(req.params.id);
      const { userId, amount } = req.body;
      
      if (isNaN(orderId) || !userId || !amount) {
        return res.status(400).json({ message: 'Invalid parameters' });
      }

      const order = await storage.getOrderById(orderId);
      if (!order) {
        return res.status(404).json({ message: 'Order not found' });
      }

      // Update order status to refunded
      await storage.updateOrderStatus(orderId, 'refunded', 0);

      // Add refund amount to user balance
      await storage.updateUserBalance(userId, amount);

      // Record refund transaction
      await storage.createFundTransaction({
        userId,
        amount,
        type: 'refund',
        description: `Refund for order #${orderId}`
      });

      res.json({ message: 'Order refunded successfully' });
    } catch (error) {
      res.status(500).json({ message: 'Failed to process refund' });
    }
  });

  // Admin order management
  app.get('/api/admin/orders', authenticateToken, requireAdmin, async (req, res) => {
    try {
      const orders = await storage.getAllOrdersWithDetails();
      res.json(orders);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch orders' });
    }
  });

  app.patch('/api/admin/orders/:id/status', authenticateToken, requireAdmin, async (req, res) => {
    try {
      const orderId = parseInt(req.params.id);
      const { status, progress } = req.body;
      
      if (isNaN(orderId) || !status) {
        return res.status(400).json({ message: 'Invalid order ID or status' });
      }

      await storage.updateOrderStatus(orderId, status, progress);
      res.json({ message: 'Order status updated successfully' });
    } catch (error) {
      res.status(500).json({ message: 'Failed to update order status' });
    }
  });

  app.patch('/api/admin/orders/bulk-update', authenticateToken, requireAdmin, async (req, res) => {
    try {
      const { orderIds, status } = req.body;
      
      if (!Array.isArray(orderIds) || !status) {
        return res.status(400).json({ message: 'Invalid order IDs or status' });
      }

      await storage.bulkUpdateOrderStatus(orderIds, status);
      res.json({ message: 'Orders updated successfully' });
    } catch (error) {
      res.status(500).json({ message: 'Failed to update orders' });
    }
  });

  // Admin management endpoints
  app.get('/api/admin/admins', authenticateToken, requireAdmin, async (req, res) => {
    try {
      const admins = await storage.getAdminUsers();
      res.json(admins);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch admin users' });
    }
  });

  app.post('/api/admin/admins', authenticateToken, requireAdmin, async (req, res) => {
    try {
      const { email, firstName, lastName, password } = req.body;
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ message: 'User with this email already exists' });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const adminUserData = insertAdminUserSchema.parse({
        email,
        firstName,
        lastName,
        password: hashedPassword,
        isAdmin: true,
      });
      const adminUser = await storage.createUser(adminUserData);

      res.json({ message: 'Admin user created successfully', admin: adminUser });
    } catch (error) {
      res.status(500).json({ message: 'Failed to create admin user' });
    }
  });

  app.patch('/api/admin/admins/:id/password', authenticateToken, requireAdmin, async (req, res) => {
    try {
      const adminId = parseInt(req.params.id);
      const { newPassword } = req.body;
      
      if (!newPassword || newPassword.length < 6) {
        return res.status(400).json({ message: 'Password must be at least 6 characters long' });
      }

      const hashedPassword = await bcrypt.hash(newPassword, 10);
      await storage.updateUserPassword(adminId, hashedPassword);
      
      res.json({ message: 'Admin password updated successfully' });
    } catch (error) {
      res.status(500).json({ message: 'Failed to update admin password' });
    }
  });

  app.delete('/api/admin/admins/:id', authenticateToken, requireAdmin, async (req: any, res) => {
    try {
      const adminId = parseInt(req.params.id);
      
      // Prevent deleting yourself
      if (adminId === req.user.id) {
        return res.status(400).json({ message: 'Cannot delete your own admin account' });
      }

      await storage.deleteUser(adminId);
      res.json({ message: 'Admin user deleted successfully' });
    } catch (error) {
      res.status(500).json({ message: 'Failed to delete admin user' });
    }
  });

  // Analytics endpoints
  app.get('/api/admin/analytics/revenue', authenticateToken, requireAdmin, async (req, res) => {
    try {
      const { period = '30' } = req.query;
      const analytics = await storage.getRevenueAnalytics(parseInt(period as string));
      res.json(analytics);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch revenue analytics' });
    }
  });

  app.get('/api/admin/analytics/orders', authenticateToken, requireAdmin, async (req, res) => {
    try {
      const { period = '30' } = req.query;
      const analytics = await storage.getOrderAnalytics(parseInt(period as string));
      res.json(analytics);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch order analytics' });
    }
  });

  app.get('/api/admin/analytics/services', authenticateToken, requireAdmin, async (req, res) => {
    try {
      const analytics = await storage.getServiceAnalytics();
      res.json(analytics);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch service analytics' });
    }
  });

  // Support Ticket Routes

  // User routes - Create and view own tickets
  app.post('/api/support/tickets', authenticateToken, async (req: any, res) => {
    try {
      console.log('Support ticket request:', req.body);
      console.log('User:', req.user);
      
      // Parse orderId properly and validate if exists
      const requestData = { ...req.body };
      if (requestData.orderId && requestData.orderId !== '') {
        const orderIdNum = parseInt(requestData.orderId);
        
        // Check if order exists and belongs to user
        const order = await storage.getOrderById(orderIdNum);
        if (!order || order.userId !== req.user.id) {
          return res.status(400).json({ 
            message: 'Invalid order ID. Please enter a valid order ID from your order history.' 
          });
        }
        
        requestData.orderId = orderIdNum;
      } else {
        delete requestData.orderId; // Remove empty orderId
      }
      
      const ticketData = insertSupportTicketSchema.parse({
        ...requestData,
        userId: req.user.id
      });
      
      console.log('Parsed ticket data:', ticketData);
      
      const ticket = await storage.createSupportTicket(ticketData);
      console.log('Created ticket:', ticket);
      
      res.json(ticket);
    } catch (error) {
      console.error('Create ticket error:', error);
      if (error instanceof Error) {
        res.status(400).json({ message: error.message });
      } else {
        res.status(500).json({ message: 'Failed to create support ticket' });
      }
    }
  });

  app.get('/api/support/tickets', authenticateToken, async (req: any, res) => {
    try {
      const tickets = await storage.getSupportTickets(req.user.id);
      res.json(tickets);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch support tickets' });
    }
  });

  app.get('/api/support/tickets/:id', authenticateToken, async (req: any, res) => {
    try {
      const ticketId = parseInt(req.params.id);
      const ticket = await storage.getSupportTicketById(ticketId);
      
      if (!ticket) {
        return res.status(404).json({ message: 'Ticket not found' });
      }

      // Users can only view their own tickets, admins can view all
      if (!req.user.isAdmin && ticket.userId !== req.user.id) {
        return res.status(403).json({ message: 'Access denied' });
      }

      const messages = await storage.getSupportTicketMessages(ticketId);
      res.json({ ticket, messages });
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch ticket details' });
    }
  });

  app.post('/api/support/tickets/:id/messages', authenticateToken, async (req: any, res) => {
    try {
      const ticketId = parseInt(req.params.id);
      const ticket = await storage.getSupportTicketById(ticketId);
      
      if (!ticket) {
        return res.status(404).json({ message: 'Ticket not found' });
      }

      // Users can only message their own tickets, admins can message all
      if (!req.user.isAdmin && ticket.userId !== req.user.id) {
        return res.status(403).json({ message: 'Access denied' });
      }

      const messageData = insertSupportTicketMessageSchema.parse({
        ...req.body,
        ticketId,
        userId: req.user.id,
        isAdmin: req.user.isAdmin
      });
      
      const message = await storage.createSupportTicketMessage(messageData);

      // Update ticket status based on who sent the message
      if (req.user.isAdmin && ticket.status === 'waiting_user') {
        await storage.updateSupportTicketStatus(ticketId, 'in_progress');
      } else if (!req.user.isAdmin && ticket.status === 'in_progress') {
        await storage.updateSupportTicketStatus(ticketId, 'waiting_user');
      }

      res.json(message);
    } catch (error) {
      console.error('Add message error:', error);
      res.status(500).json({ message: 'Failed to add message to ticket' });
    }
  });

  // Admin routes - Manage all tickets
  app.get('/api/admin/support/tickets', authenticateToken, requireAdmin, async (req, res) => {
    try {
      const tickets = await storage.getSupportTickets();
      res.json(tickets);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch all support tickets' });
    }
  });

  app.patch('/api/admin/support/tickets/:id/status', authenticateToken, requireAdmin, async (req: any, res) => {
    try {
      const ticketId = parseInt(req.params.id);
      const { status, adminNotes, assignedAdminId } = req.body;
      
      if (!status) {
        return res.status(400).json({ message: 'Status is required' });
      }

      await storage.updateSupportTicketStatus(ticketId, status, adminNotes, assignedAdminId);
      res.json({ message: 'Ticket status updated successfully' });
    } catch (error) {
      res.status(500).json({ message: 'Failed to update ticket status' });
    }
  });

  const httpServer = createServer(app);
  
  // Setup WebSocket server for admin notifications
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  
  wss.on('connection', (ws, req) => {
    console.log('New WebSocket connection established');
    
    ws.on('message', async (message) => {
      try {
        const data = JSON.parse(message.toString());
        
        // Handle admin authentication
        if (data.type === 'auth' && data.token) {
          try {
            const decoded = jwt.verify(data.token, JWT_SECRET) as any;
            const user = await storage.getUser(decoded.userId);
            
            if (user && user.isAdmin) {
              adminConnections.add(ws);
              ws.send(JSON.stringify({ type: 'auth_success', message: 'Admin authenticated successfully' }));
              console.log('Admin authenticated for notifications:', user.email);
            } else {
              ws.send(JSON.stringify({ type: 'auth_error', message: 'Admin access required' }));
              ws.close();
            }
          } catch (error) {
            ws.send(JSON.stringify({ type: 'auth_error', message: 'Invalid token' }));
            ws.close();
          }
        }
      } catch (error) {
        console.error('WebSocket message error:', error);
      }
    });
    
    ws.on('close', () => {
      adminConnections.delete(ws);
      console.log('Admin WebSocket connection closed');
    });
    
    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
      adminConnections.delete(ws);
    });
  });
  
  // Push notification routes
  app.get('/api/push/vapid-key', (req, res) => {
    try {
      res.json({ publicKey: pushService.getPublicKey() });
    } catch (error) {
      console.error('Error getting VAPID key:', error);
      res.status(500).json({ message: 'Failed to get VAPID key' });
    }
  });

  app.post('/api/push/subscribe', authenticateToken, requireAdmin, (req, res) => {
    try {
      const subscription = req.body;
      console.log('Subscribing admin to push notifications:', req.user.email);
      console.log('Subscription data received:', {
        endpoint: subscription.endpoint?.substring(0, 50) + '...',
        hasKeys: !!subscription.keys,
        hasP256dh: !!subscription.keys?.p256dh,
        hasAuth: !!subscription.keys?.auth
      });
      
      pushService.addAdminSubscription(subscription);
      res.json({ 
        success: true, 
        message: 'Subscribed to push notifications',
        subscriptionCount: pushService.getSubscriptionCount()
      });
    } catch (error) {
      console.error('Push subscription error:', error);
      res.status(500).json({ message: 'Failed to subscribe to push notifications' });
    }
  });

  app.post('/api/push/unsubscribe', authenticateToken, requireAdmin, (req, res) => {
    try {
      const subscription = req.body;
      console.log('Unsubscribing admin from push notifications:', req.user.email);
      pushService.removeAdminSubscription(subscription);
      res.json({ success: true, message: 'Unsubscribed from push notifications' });
    } catch (error) {
      console.error('Push unsubscribe error:', error);
      res.status(500).json({ message: 'Failed to unsubscribe from push notifications' });
    }
  });

  app.post('/api/push/test', authenticateToken, requireAdmin, async (req, res) => {
    try {
      console.log('Test notification request from admin:', req.user.email);
      console.log('Current subscription count:', pushService.getSubscriptionCount());
      
      await pushService.sendTestNotification();
      
      res.json({ 
        success: true, 
        message: 'Test notification sent successfully',
        subscriptionCount: pushService.getSubscriptionCount()
      });
    } catch (error) {
      console.error('Test notification error:', error);
      res.status(500).json({ 
        message: 'Failed to send test notification', 
        error: error.message,
        subscriptionCount: pushService.getSubscriptionCount()
      });
    }
  });

  // Order refund endpoint
  app.post('/api/admin/orders/:orderId/refund', authenticateToken, requireAdmin, async (req, res) => {
    try {
      const { orderId } = req.params;
      const { userId, amount, reason } = req.body;

      if (!userId || !amount || !reason) {
        return res.status(400).json({ message: 'Missing required fields: userId, amount, reason' });
      }

      const refundAmount = parseFloat(amount);
      if (isNaN(refundAmount) || refundAmount <= 0) {
        return res.status(400).json({ message: 'Invalid refund amount' });
      }

      // Get the order to validate
      const order = await storage.getOrderById(parseInt(orderId));
      if (!order) {
        return res.status(404).json({ message: 'Order not found' });
      }

      if (order.userId !== userId) {
        return res.status(400).json({ message: 'Order does not belong to specified user' });
      }

      if (order.status !== 'cancelled') {
        return res.status(400).json({ message: 'Only cancelled orders can be refunded' });
      }

      const orderAmount = parseFloat(order.totalAmount);
      if (refundAmount > orderAmount) {
        return res.status(400).json({ message: 'Refund amount cannot exceed order amount' });
      }

      // Get current user balance
      const user = await storage.getUserById(userId);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      const currentBalance = parseFloat(user.balance);
      const newBalance = (currentBalance + refundAmount).toFixed(2);

      // Update user balance
      await storage.updateUserBalance(userId, newBalance);

      // Create transaction record
      await storage.createTransaction({
        userId: userId,
        type: 'credit',
        amount: refundAmount.toFixed(2),
        description: `Refund for cancelled order #${orderId} - ${reason}`,
        status: 'completed'
      });

      res.json({ 
        success: true, 
        message: 'Refund processed successfully',
        refundAmount: refundAmount.toFixed(2),
        newBalance: newBalance
      });
    } catch (error) {
      console.error('Refund processing error:', error);
      res.status(500).json({ message: 'Failed to process refund' });
    }
  });

  // Test notification endpoint for debugging
  app.post('/api/admin/test-notification', authenticateToken, requireAdmin, async (req, res) => {
    try {
      broadcastToAdmins({
        type: 'new_order',
        message: 'Test notification - New order received',
        data: {
          orderId: 999,
          serviceName: 'Test Service',
          amount: '10.00',
          quantity: 1000,
          userEmail: 'test@example.com',
          timestamp: new Date().toISOString()
        }
      });
      
      res.json({ message: 'Test notification sent successfully' });
    } catch (error) {
      res.status(500).json({ message: 'Failed to send test notification' });
    }
  });

  return httpServer;
}

// Initialize default data for the application
async function initializeDefaultData() {
  // Test database connection first
  try {
    console.log('Testing database connection...');
    await storage.getAllUsers(); // Simple test query
    console.log('Database connection successful');
  } catch (error) {
    console.error('Database connection failed:', error);
    throw new Error('Database not ready');
  }

  try {
    // Check if admin user exists
    console.log('Checking for admin user...');
    const adminUser = await storage.getUserByEmail('admin@silkroute.com');
    if (!adminUser) {
      console.log('Creating admin user...');
      const hashedPassword = await bcrypt.hash('admin123', 10);
      const adminUserData = insertAdminUserSchema.parse({
        email: 'admin@silkroute.com',
        password: hashedPassword,
        firstName: 'Admin',
        lastName: 'User',
        isAdmin: true,
      });
      await storage.createUser(adminUserData);
      console.log('Admin user created successfully');
    } else {
      console.log('Admin user already exists');
    }

    // Check if platforms exist
    console.log('Checking for platforms...');
    const platforms = await storage.getPlatforms();
    if (platforms.length === 0) {
      console.log('Creating default platforms...');
      // Create default platforms
      const defaultPlatforms = [
        { name: 'Facebook', icon: 'fab fa-facebook', color: 'bg-blue-500' },
        { name: 'Twitter', icon: 'fab fa-twitter', color: 'bg-sky-500' },
        { name: 'YouTube', icon: 'fab fa-youtube', color: 'bg-red-500' },
        { name: 'TikTok', icon: 'fab fa-tiktok', color: 'bg-black' },
        { name: 'Instagram', icon: 'fab fa-instagram', color: 'bg-gradient-to-br from-purple-500 to-pink-500' },
        { name: 'Spotify', icon: 'fab fa-spotify', color: 'bg-green-500' },
        { name: 'Pinterest', icon: 'fab fa-pinterest', color: 'bg-red-600' },
        { name: 'LinkedIn', icon: 'fab fa-linkedin', color: 'bg-blue-600' },
        { name: 'Twitch', icon: 'fab fa-twitch', color: 'bg-purple-600' },
        { name: 'Telegram', icon: 'fab fa-telegram', color: 'bg-blue-400' },
      ];

      for (const platform of defaultPlatforms) {
        const createdPlatform = await storage.createPlatform(platform);
        
        // Create default categories for each platform
        if (platform.name === 'Instagram') {
          const category = await storage.createServiceCategory({
            platformId: createdPlatform.id,
            name: '🏆 Best Recommended Instagram Service 🏆',
            description: 'Our most popular and reliable Instagram services'
          });

          // Create default services
          await storage.createService({
            categoryId: category.id,
            name: 'Instagram Post Views | Image/Sidecard',
            description: 'You can view the number of views on your Instagram posts by going to your profile and tapping View Insights below a post.',
            pricePerThousand: '0.9468',
            minQuantity: 100,
            maxQuantity: 10000,
            isInstantStart: true
          });

          await storage.createService({
            categoryId: category.id,
            name: 'Instagram Likes | High Quality',
            description: 'High quality Instagram likes from real accounts',
            pricePerThousand: '1.2500',
            minQuantity: 100,
            maxQuantity: 10000,
            isInstantStart: true
          });
        }
      }
    }

    // Initialize payment settings
    const paymentSettings = await storage.getPaymentSettings();
    if (!paymentSettings) {
      await storage.updatePaymentSettings({
        upiId: 'silk.route@paytm',
        paymentInstructions: 'Scan the QR code or use the UPI ID to make payment. Contact support after payment completion.'
      });
    }

  } catch (error) {
    console.error('Failed to initialize default data:', error);
  }
}
