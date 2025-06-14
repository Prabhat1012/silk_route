# Technical Specifications - Silk Route Platform

## System Requirements

### Development Environment
- **Node.js**: 18.0.0 or higher
- **npm**: 8.0.0 or higher
- **PostgreSQL**: 13.0 or higher
- **Operating System**: Windows 10+, macOS 10.15+, Ubuntu 18.04+

### Production Environment
- **Memory**: Minimum 512MB RAM, Recommended 1GB+
- **Storage**: Minimum 1GB available space
- **Database**: PostgreSQL 13+ with connection pooling
- **SSL**: HTTPS required for production deployment

## Application Architecture

### Frontend Architecture

#### Component Structure
```
client/src/
├── components/
│   ├── ui/                    # shadcn/ui base components
│   ├── add-funds.tsx          # Fund management component
│   ├── navbar.tsx             # Main navigation
│   ├── order-form.tsx         # Order placement form
│   ├── order-history.tsx      # Order tracking component
│   ├── platform-grid.tsx      # Service platform selection
│   └── support-ticket-*.tsx   # Support system components
├── hooks/
│   ├── use-auth.ts           # Authentication logic
│   ├── use-mobile.tsx        # Mobile detection
│   └── use-toast.ts          # Toast notification system
└── pages/                    # Route components
```

#### State Management
- **TanStack Query**: Server state management
- **React Hook Form**: Form state management
- **Local Storage**: JWT token persistence
- **Context API**: Global application state

#### Styling System
- **TailwindCSS**: Utility-first CSS framework
- **shadcn/ui**: Component library with Radix UI primitives
- **Custom CSS Variables**: Theme customization
- **Responsive Design**: Mobile-first approach

### Backend Architecture

#### Server Structure
```
server/
├── index.ts              # Express server setup
├── routes.ts             # API route definitions
├── storage.ts            # Data access layer
├── db.ts                 # Database connection
└── vite.ts              # Development server integration
```

#### API Design Patterns
- **RESTful Architecture**: Standard HTTP methods and status codes
- **Middleware**: Authentication, error handling, logging
- **Validation**: Zod schema validation for all inputs
- **Error Handling**: Consistent error response format

#### Database Layer
- **Drizzle ORM**: Type-safe database operations
- **Connection Pooling**: PostgreSQL connection management
- **Query Optimization**: Efficient joins and indexes
- **Transaction Support**: ACID compliance for critical operations

## Database Schema Details

### Core Tables
```sql
-- Users table with comprehensive user data
users (
  id: SERIAL PRIMARY KEY,
  email: VARCHAR(255) UNIQUE NOT NULL,
  password: VARCHAR(255) NOT NULL,
  firstName: VARCHAR(100) NOT NULL,
  lastName: VARCHAR(100) NOT NULL,
  balance: DECIMAL(10,2) DEFAULT 0.00,
  isAdmin: BOOLEAN DEFAULT false,
  createdAt: TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt: TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)

-- Platform definitions with branding
platforms (
  id: SERIAL PRIMARY KEY,
  name: VARCHAR(100) NOT NULL,
  icon: VARCHAR(255) NOT NULL,
  color: VARCHAR(7) NOT NULL,
  isActive: BOOLEAN DEFAULT true,
  createdAt: TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt: TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)

-- Service categories within platforms
service_categories (
  id: SERIAL PRIMARY KEY,
  name: VARCHAR(100) NOT NULL,
  platformId: INTEGER REFERENCES platforms(id),
  description: TEXT,
  isActive: BOOLEAN DEFAULT true,
  createdAt: TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt: TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)

-- Individual services with pricing
services (
  id: SERIAL PRIMARY KEY,
  name: VARCHAR(200) NOT NULL,
  description: TEXT,
  categoryId: INTEGER REFERENCES service_categories(id),
  pricePerThousand: DECIMAL(8,2) NOT NULL,
  minQuantity: INTEGER DEFAULT 100,
  maxQuantity: INTEGER DEFAULT 10000,
  isInstantStart: BOOLEAN DEFAULT false,
  isActive: BOOLEAN DEFAULT true,
  createdAt: TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt: TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)
```

### Relationship Mapping
```sql
-- Foreign key constraints
ALTER TABLE service_categories 
ADD CONSTRAINT fk_platform 
FOREIGN KEY (platformId) REFERENCES platforms(id) ON DELETE CASCADE;

ALTER TABLE services 
ADD CONSTRAINT fk_category 
FOREIGN KEY (categoryId) REFERENCES service_categories(id) ON DELETE CASCADE;

ALTER TABLE orders 
ADD CONSTRAINT fk_user 
FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE;

ALTER TABLE orders 
ADD CONSTRAINT fk_service 
FOREIGN KEY (serviceId) REFERENCES services(id) ON DELETE CASCADE;
```

### Performance Indexes
```sql
-- Essential indexes for query performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_orders_user_id ON orders(userId);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_services_category_id ON services(categoryId);
CREATE INDEX idx_fund_requests_user_id ON fund_requests(userId);
CREATE INDEX idx_support_tickets_user_id ON support_tickets(userId);
CREATE INDEX idx_support_tickets_status ON support_tickets(status);
```

## API Specification

### Authentication Flow
```javascript
// Registration
POST /api/auth/register
{
  "email": "user@example.com",
  "password": "securepassword",
  "firstName": "John",
  "lastName": "Doe"
}

// Login
POST /api/auth/login
{
  "email": "user@example.com",
  "password": "securepassword"
}

// Token validation
GET /api/auth/me
Headers: { Authorization: "Bearer <jwt-token>" }
```

### Order Processing Flow
```javascript
// 1. Get available services
GET /api/services?categoryId=1

// 2. Create order
POST /api/orders
{
  "serviceId": 1,
  "url": "https://instagram.com/p/example",
  "quantity": 1000
}

// 3. Track order status
GET /api/orders
```

### Fund Management Flow
```javascript
// 1. Create fund request
POST /api/funds/request
{
  "amount": "100.00",
  "paymentMethod": "UPI",
  "transactionId": "TXN123456"
}

// 2. Admin approval (admin only)
PUT /api/admin/fund-requests/1
{
  "status": "approved",
  "adminNotes": "Payment verified"
}
```

## Security Implementation

### Authentication Security
- **JWT Tokens**: Stateless authentication with configurable expiration
- **Password Hashing**: bcrypt with salt rounds for secure storage
- **Token Validation**: Middleware for protected route access
- **Role-Based Access**: Admin and user role separation

### Input Validation
```typescript
// Zod schema validation example
const orderSchema = z.object({
  serviceId: z.number().positive(),
  url: z.string().url(),
  quantity: z.number().min(100).max(10000)
});
```

### Database Security
- **Prepared Statements**: Drizzle ORM prevents SQL injection
- **Connection Encryption**: SSL/TLS for database connections
- **Access Control**: Database user with minimal required permissions
- **Environment Variables**: Secure credential management

## Performance Optimizations

### Frontend Optimizations
- **Code Splitting**: Dynamic imports for route-based splitting
- **Asset Optimization**: Vite bundling with tree shaking
- **Image Optimization**: Responsive images with proper formats
- **Caching**: TanStack Query for intelligent data caching

### Backend Optimizations
- **Database Pooling**: Connection pool management
- **Query Optimization**: Efficient joins and selective loading
- **Response Compression**: Gzip compression for API responses
- **Static Asset Serving**: Optimized static file delivery

### Database Optimizations
```sql
-- Query optimization examples
-- Efficient order retrieval with service details
SELECT 
  o.*,
  s.name as service_name,
  sc.name as category_name,
  p.name as platform_name
FROM orders o
JOIN services s ON o.serviceId = s.id
JOIN service_categories sc ON s.categoryId = sc.id
JOIN platforms p ON sc.platformId = p.id
WHERE o.userId = $1
ORDER BY o.createdAt DESC
LIMIT 50;

-- Aggregate statistics for admin dashboard
SELECT 
  COUNT(*) as total_orders,
  SUM(totalAmount) as total_revenue,
  COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_orders
FROM orders
WHERE createdAt >= NOW() - INTERVAL '30 days';
```

## Development Guidelines

### Code Style
- **TypeScript**: Strict type checking enabled
- **ESLint**: Code quality and consistency rules
- **Prettier**: Automated code formatting
- **Naming Conventions**: camelCase for variables, PascalCase for components

### Component Architecture
```typescript
// Component structure example
interface ComponentProps {
  data: ServiceData;
  onUpdate: (id: number) => void;
}

export default function ServiceComponent({ 
  data, 
  onUpdate 
}: ComponentProps) {
  // Component implementation
}
```

### API Route Structure
```typescript
// Route handler example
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

## Testing Strategy

### Unit Testing
- **Frontend**: React Testing Library for component tests
- **Backend**: Jest for API endpoint testing
- **Database**: Test database with migrations

### Integration Testing
- **API Testing**: End-to-end API workflow testing
- **Database Testing**: Data integrity and relationship testing
- **Authentication Testing**: Token generation and validation

### Performance Testing
- **Load Testing**: API endpoint performance under load
- **Database Testing**: Query performance optimization
- **Frontend Testing**: Bundle size and loading performance

## Deployment Architecture

### Production Environment
```yaml
# Docker Compose example
version: '3.8'
services:
  app:
    build: .
    environment:
      - NODE_ENV=production
      - DATABASE_URL=${DATABASE_URL}
      - JWT_SECRET=${JWT_SECRET}
    ports:
      - "5000:5000"
  
  db:
    image: postgres:15
    environment:
      - POSTGRES_DB=silkroute
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
```

### Environment Configuration
```env
# Production environment variables
NODE_ENV=production
DATABASE_URL=postgresql://user:pass@host:5432/db
JWT_SECRET=your-ultra-secure-secret-key-here
PORT=5000

# Optional configuration
ADMIN_EMAIL=admin@yoursite.com
ADMIN_PASSWORD=secure-admin-password
LOG_LEVEL=info
```

## Monitoring and Maintenance

### Application Monitoring
- **Health Checks**: Endpoint monitoring for uptime
- **Error Tracking**: Application error logging and alerting
- **Performance Metrics**: Response time and throughput monitoring

### Database Monitoring
- **Connection Monitoring**: Pool utilization and connection health
- **Query Performance**: Slow query identification and optimization
- **Storage Monitoring**: Database size and growth tracking

### Security Monitoring
- **Authentication Monitoring**: Failed login attempt tracking
- **API Usage Monitoring**: Rate limiting and abuse detection
- **Data Access Monitoring**: Sensitive operation logging