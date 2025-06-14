# Developer Guide - Silk Route Platform

## Getting Started

### Prerequisites
- Node.js 18+ installed
- PostgreSQL database access
- Git for version control
- Code editor (VS Code recommended)

### Initial Setup
```bash
# Clone the repository
git clone <repository-url>
cd silk-route

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your database URL and JWT secret

# Initialize database
npm run db:push

# Start development server
npm run dev
```

## Project Structure

### Directory Overview
```
silk-route/
├── client/               # React frontend application
│   ├── src/
│   │   ├── components/   # Reusable UI components
│   │   ├── hooks/        # Custom React hooks
│   │   ├── pages/        # Route-based page components
│   │   └── lib/          # Utility functions and configurations
├── server/               # Node.js backend application
│   ├── index.ts          # Express server entry point
│   ├── routes.ts         # API route definitions
│   ├── storage.ts        # Database abstraction layer
│   ├── db.ts             # Database connection setup
│   └── vite.ts           # Development server integration
├── shared/               # Shared code between frontend and backend
│   └── schema.ts         # Database schema and TypeScript types
├── docs/                 # Documentation files
└── public/               # Static assets
```

### Key Files Explained

#### `shared/schema.ts`
Contains all database table definitions, Zod validation schemas, and TypeScript types. This ensures type safety across the entire application.

```typescript
// Example table definition
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  password: varchar("password", { length: 255 }).notNull(),
  firstName: varchar("firstName", { length: 100 }).notNull(),
  lastName: varchar("lastName", { length: 100 }).notNull(),
  balance: decimal("balance", { precision: 10, scale: 2 }).default("0.00"),
  isAdmin: boolean("isAdmin").default(false),
  createdAt: timestamp("createdAt").defaultNow(),
  updatedAt: timestamp("updatedAt").defaultNow()
});
```

#### `server/storage.ts`
Implements the data access layer with a clean interface that abstracts database operations.

```typescript
export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  // ... other methods
}
```

#### `server/routes.ts`
Defines all API endpoints with proper authentication, validation, and error handling.

```typescript
app.post('/api/orders', authenticateToken, async (req: any, res) => {
  try {
    const orderData = insertOrderSchema.parse(req.body);
    const order = await storage.createOrder({
      ...orderData,
      userId: req.user.id
    });
    res.json(order);
  } catch (error) {
    res.status(400).json({ message: 'Invalid order data' });
  }
});
```

## Development Workflow

### Adding New Features

#### 1. Database Schema Changes
When adding new features that require database changes:

```typescript
// 1. Update shared/schema.ts
export const newTable = pgTable("new_table", {
  id: serial("id").primaryKey(),
  // ... other fields
});

// 2. Add to schema relationships
export const newTableRelations = relations(newTable, ({ one }) => ({
  user: one(users, {
    fields: [newTable.userId],
    references: [users.id],
  }),
}));

// 3. Create Zod schemas
export const insertNewTableSchema = createInsertSchema(newTable);
export type NewTable = typeof newTable.$inferSelect;
export type InsertNewTable = z.infer<typeof insertNewTableSchema>;
```

#### 2. Update Storage Interface
```typescript
// Add methods to IStorage interface in server/storage.ts
export interface IStorage {
  // ... existing methods
  createNewRecord(data: InsertNewTable): Promise<NewTable>;
  getNewRecords(): Promise<NewTable[]>;
}

// Implement in DatabaseStorage class
async createNewRecord(data: InsertNewTable): Promise<NewTable> {
  const [record] = await this.db.insert(newTable).values(data).returning();
  return record;
}
```

#### 3. Add API Routes
```typescript
// Add routes in server/routes.ts
app.post('/api/new-endpoint', authenticateToken, async (req: any, res) => {
  try {
    const data = insertNewTableSchema.parse(req.body);
    const record = await storage.createNewRecord({
      ...data,
      userId: req.user.id
    });
    res.json(record);
  } catch (error) {
    res.status(400).json({ message: 'Invalid data' });
  }
});
```

#### 4. Create Frontend Components
```typescript
// Create component in client/src/components/
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

export default function NewFeatureComponent() {
  const queryClient = useQueryClient();
  
  const { data, isLoading } = useQuery({
    queryKey: ['/api/new-endpoint'],
    queryFn: () => fetch('/api/new-endpoint').then(res => res.json())
  });

  const mutation = useMutation({
    mutationFn: (data: NewRecordData) => 
      fetch('/api/new-endpoint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      }).then(res => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/new-endpoint'] });
    }
  });

  // Component JSX
}
```

### Testing Your Changes

#### Database Testing
```bash
# Apply schema changes
npm run db:push

# Verify tables were created
# Connect to your PostgreSQL database and check tables
```

#### API Testing
```bash
# Test API endpoints with curl
curl -X POST http://localhost:5000/api/new-endpoint \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{"field": "value"}'
```

#### Frontend Testing
- Start the development server with `npm run dev`
- Navigate to your new feature in the browser
- Check browser console for any errors
- Test the complete user flow

## Common Development Patterns

### Authentication Patterns
```typescript
// Protecting API routes
app.get('/api/protected', authenticateToken, async (req: any, res) => {
  // req.user contains the authenticated user
  res.json({ user: req.user });
});

// Admin-only routes
app.get('/api/admin-only', authenticateToken, requireAdmin, async (req, res) => {
  // Only admin users can access this route
});
```

### Error Handling
```typescript
// Consistent error handling
try {
  const result = await someOperation();
  res.json(result);
} catch (error) {
  console.error('Operation failed:', error);
  res.status(500).json({ message: 'Internal server error' });
}
```

### Data Validation
```typescript
// Always validate input data
const validatedData = insertOrderSchema.parse(req.body);
// Use validatedData instead of req.body
```

### Query Optimization
```typescript
// Use efficient database queries
const ordersWithDetails = await this.db
  .select()
  .from(orders)
  .leftJoin(services, eq(orders.serviceId, services.id))
  .leftJoin(users, eq(orders.userId, users.id))
  .where(eq(orders.userId, userId));
```

## Common Tasks

### Adding a New Platform
1. Use the admin panel to add the platform
2. Or add via API:
```bash
curl -X POST http://localhost:5000/api/admin/platforms \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ADMIN_JWT_TOKEN" \
  -d '{
    "name": "LinkedIn",
    "icon": "fab fa-linkedin",
    "color": "#0077B5",
    "isActive": true
  }'
```

### Creating Service Categories
```bash
curl -X POST http://localhost:5000/api/admin/service-categories \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ADMIN_JWT_TOKEN" \
  -d '{
    "name": "👥 Connections",
    "platformId": 6,
    "description": "LinkedIn connections",
    "isActive": true
  }'
```

### Adding Services
```bash
curl -X POST http://localhost:5000/api/admin/services \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ADMIN_JWT_TOKEN" \
  -d '{
    "name": "LinkedIn Profile Connections",
    "description": "High-quality LinkedIn connections",
    "categoryId": 6,
    "pricePerThousand": "25.00",
    "minQuantity": 50,
    "maxQuantity": 1000,
    "isInstantStart": false,
    "isActive": true
  }'
```

## Debugging Tips

### Backend Debugging
```typescript
// Add logging to routes
console.log('Request data:', req.body);
console.log('User:', req.user);

// Check database queries
console.log('Query result:', result);
```

### Frontend Debugging
```typescript
// Debug React Query
const { data, isLoading, error } = useQuery({
  queryKey: ['/api/orders'],
  queryFn: () => fetch('/api/orders').then(res => res.json()),
  onSuccess: (data) => console.log('Orders loaded:', data),
  onError: (error) => console.error('Failed to load orders:', error)
});

// Debug form submissions
const onSubmit = (data) => {
  console.log('Form data:', data);
  mutation.mutate(data);
};
```

### Database Debugging
```sql
-- Check recent orders
SELECT o.*, s.name as service_name, u.email 
FROM orders o 
JOIN services s ON o."serviceId" = s.id 
JOIN users u ON o."userId" = u.id 
ORDER BY o."createdAt" DESC 
LIMIT 10;

-- Check user balances
SELECT email, balance, "createdAt" 
FROM users 
ORDER BY balance DESC;
```

## Performance Considerations

### Frontend Performance
- Use React.memo for expensive components
- Implement proper loading states
- Optimize TanStack Query cache configurations
- Use React.lazy for code splitting

### Backend Performance
- Use database indexes for frequently queried fields
- Implement proper error handling to avoid crashes
- Use connection pooling for database connections
- Cache frequently accessed data

### Database Performance
```sql
-- Create indexes for common queries
CREATE INDEX idx_orders_user_status ON orders(userId, status);
CREATE INDEX idx_services_category_active ON services(categoryId, isActive);
```

## Deployment Preparation

### Environment Variables
Ensure all required environment variables are set:
```env
DATABASE_URL=postgresql://...
JWT_SECRET=your-secure-secret
NODE_ENV=production
```

### Build Process
```bash
# Test production build locally
npm run build
npm start

# Check for TypeScript errors
npx tsc --noEmit
```

### Database Migration
```bash
# Apply schema changes to production
npm run db:push
```

## Troubleshooting

### Common Issues

#### "Module not found" errors
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

#### Database connection issues
- Check DATABASE_URL format
- Verify database is running and accessible
- Check firewall settings

#### TypeScript errors
- Check import paths
- Verify type definitions
- Run `npx tsc --noEmit` to see all errors

#### Build failures
- Check for missing dependencies
- Verify environment variables
- Check for syntax errors

### Getting Help
- Check application logs for detailed error messages
- Use browser developer tools for frontend issues
- Check database logs for query issues
- Review API documentation for endpoint specifications

This guide covers the essential development patterns and workflows for the Silk Route platform. For specific implementation details, refer to the existing codebase and API documentation.