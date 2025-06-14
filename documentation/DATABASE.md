
# Database Schema Documentation

This document describes the database schema for the Silk Route Social Media Services Platform.

## Overview

The platform uses PostgreSQL with Drizzle ORM for type-safe database operations. The schema is defined in `shared/schema.ts` and uses Zod for validation.

## Tables

### Users Table

Stores user account information and authentication data.

```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  "firstName" VARCHAR(100) NOT NULL,
  "lastName" VARCHAR(100) NOT NULL,
  balance DECIMAL(10,2) DEFAULT 0.00,
  "isAdmin" BOOLEAN DEFAULT false,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Fields:**
- `id`: Primary key, auto-increment
- `email`: Unique email address for login
- `password`: Bcrypt hashed password
- `firstName`, `lastName`: User's display name
- `balance`: User's wallet balance in decimal format
- `isAdmin`: Boolean flag for admin privileges
- `createdAt`, `updatedAt`: Automatic timestamps

### Platforms Table

Defines social media platforms available on the platform.

```sql
CREATE TABLE platforms (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  icon VARCHAR(255) NOT NULL,
  color VARCHAR(7) NOT NULL,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Fields:**
- `id`: Primary key
- `name`: Platform name (e.g., "Instagram", "Facebook")
- `icon`: FontAwesome icon class (e.g., "fab fa-instagram")
- `color`: Hex color code for platform branding

**Sample Data:**
```sql
INSERT INTO platforms (name, icon, color) VALUES 
('Instagram', 'fab fa-instagram', '#E4405F'),
('Facebook', 'fab fa-facebook', '#1877F2'),
('TikTok', 'fab fa-tiktok', '#000000'),
('YouTube', 'fab fa-youtube', '#FF0000'),
('Twitter', 'fab fa-twitter', '#1DA1F2');
```

### Service Categories Table

Groups services within each platform for better organization.

```sql
CREATE TABLE service_categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  "platformId" INTEGER REFERENCES platforms(id) ON DELETE CASCADE,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Fields:**
- `id`: Primary key
- `name`: Category name with emoji (e.g., "🏆 Premium Services")
- `platformId`: Foreign key to platforms table

**Sample Data:**
```sql
INSERT INTO service_categories (name, "platformId") VALUES 
('🏆 Premium Services', 1),
('👥 Followers', 1),
('❤️ Likes', 1),
('👀 Views', 1),
('💬 Comments', 1);
```

### Services Table

Individual services that users can purchase.

```sql
CREATE TABLE services (
  id SERIAL PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  description TEXT,
  "categoryId" INTEGER REFERENCES service_categories(id) ON DELETE CASCADE,
  "pricePerThousand" DECIMAL(8,2) NOT NULL,
  "minQuantity" INTEGER DEFAULT 100,
  "maxQuantity" INTEGER DEFAULT 10000,
  "isInstantStart" BOOLEAN DEFAULT false,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Fields:**
- `id`: Primary key
- `name`: Service name
- `description`: Detailed service description
- `categoryId`: Foreign key to service_categories
- `pricePerThousand`: Price per 1000 units in decimal format
- `minQuantity`, `maxQuantity`: Order limits
- `isInstantStart`: Whether service starts immediately

**Sample Data:**
```sql
INSERT INTO services (name, description, "categoryId", "pricePerThousand", "minQuantity", "maxQuantity", "isInstantStart") VALUES 
('Instagram Post Likes', 'High quality likes for your Instagram posts', 3, '5.00', 100, 10000, true),
('Instagram Followers', 'Real Instagram followers from active accounts', 2, '15.00', 100, 5000, false),
('Instagram Reel Views', 'Boost your Instagram Reel views', 4, '3.00', 1000, 50000, true);
```

### Orders Table

Tracks all user orders and their status.

```sql
CREATE TABLE orders (
  id SERIAL PRIMARY KEY,
  "userId" INTEGER REFERENCES users(id) ON DELETE CASCADE,
  "serviceId" INTEGER REFERENCES services(id) ON DELETE CASCADE,
  url VARCHAR(500) NOT NULL,
  quantity INTEGER NOT NULL,
  "totalAmount" DECIMAL(10,2) NOT NULL,
  status VARCHAR(20) DEFAULT 'pending',
  progress INTEGER DEFAULT 0,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Fields:**
- `id`: Primary key
- `userId`: Foreign key to users table
- `serviceId`: Foreign key to services table
- `url`: Target URL for the service
- `quantity`: Number of units ordered
- `totalAmount`: Total cost calculated from service price
- `status`: Order status ('pending', 'processing', 'completed', 'cancelled')
- `progress`: Completion percentage (0-100)

**Status Values:**
- `pending`: Order placed, awaiting processing
- `processing`: Order is being fulfilled
- `completed`: Order successfully completed
- `cancelled`: Order cancelled by admin

### Fund Transactions Table

Records all fund-related transactions for users.

```sql
CREATE TABLE fund_transactions (
  id SERIAL PRIMARY KEY,
  "userId" INTEGER REFERENCES users(id) ON DELETE CASCADE,
  amount DECIMAL(10,2) NOT NULL,
  type VARCHAR(20) NOT NULL,
  description TEXT,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Fields:**
- `id`: Primary key
- `userId`: Foreign key to users table
- `amount`: Transaction amount (positive for credits, negative for debits)
- `type`: Transaction type ('credit', 'debit', 'refund')
- `description`: Description of the transaction

### Fund Requests Table

Manages user requests to add funds to their account.

```sql
CREATE TABLE fund_requests (
  id SERIAL PRIMARY KEY,
  "userId" INTEGER REFERENCES users(id) ON DELETE CASCADE,
  amount DECIMAL(10,2) NOT NULL,
  "paymentMethod" VARCHAR(100) NOT NULL,
  "transactionId" VARCHAR(255),
  notes TEXT,
  status VARCHAR(20) DEFAULT 'pending',
  "adminNotes" TEXT,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Fields:**
- `id`: Primary key
- `userId`: Foreign key to users table
- `amount`: Requested amount to add
- `paymentMethod`: Payment method used
- `transactionId`: Payment reference/transaction ID
- `notes`: User notes with the request
- `status`: Request status ('pending', 'approved', 'rejected')
- `adminNotes`: Admin comments on the request

### Support Tickets Table

Manages customer support tickets.

```sql
CREATE TABLE support_tickets (
  id SERIAL PRIMARY KEY,
  "userId" INTEGER REFERENCES users(id) ON DELETE CASCADE,
  category VARCHAR(100) NOT NULL,
  subject VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  "orderId" INTEGER REFERENCES orders(id) ON DELETE SET NULL,
  priority VARCHAR(20) DEFAULT 'medium',
  status VARCHAR(20) DEFAULT 'open',
  "adminNotes" TEXT,
  "assignedAdminId" INTEGER REFERENCES users(id) ON DELETE SET NULL,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Fields:**
- `id`: Primary key
- `userId`: Foreign key to users table
- `category`: Support category (e.g., "Order Issue", "Payment Issue")
- `subject`: Brief description of the issue
- `description`: Detailed description
- `orderId`: Optional reference to related order
- `priority`: Priority level ('low', 'medium', 'high', 'urgent')
- `status`: Ticket status ('open', 'in_progress', 'resolved', 'closed')
- `adminNotes`: Internal admin notes
- `assignedAdminId`: Admin assigned to handle the ticket

### Support Ticket Messages Table

Stores messages within support tickets.

```sql
CREATE TABLE support_ticket_messages (
  id SERIAL PRIMARY KEY,
  "ticketId" INTEGER REFERENCES support_tickets(id) ON DELETE CASCADE,
  "userId" INTEGER REFERENCES users(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  "isFromAdmin" BOOLEAN DEFAULT false,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Fields:**
- `id`: Primary key
- `ticketId`: Foreign key to support_tickets table
- `userId`: User who sent the message
- `message`: Message content
- `isFromAdmin`: Whether message is from admin or customer

### Payment Settings Table

Stores platform payment configuration.

```sql
CREATE TABLE payment_settings (
  id SERIAL PRIMARY KEY,
  "qrCodeImage" TEXT,
  "paymentInstructions" TEXT,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Fields:**
- `id`: Primary key (typically only one record)
- `qrCodeImage`: Base64 encoded QR code for payments
- `paymentInstructions`: Text instructions for users

## Relationships

```
users (1) -----> (*) orders
users (1) -----> (*) fund_requests
users (1) -----> (*) fund_transactions
users (1) -----> (*) support_tickets
users (1) -----> (*) support_ticket_messages
platforms (1) -----> (*) service_categories
service_categories (1) -----> (*) services
services (1) -----> (*) orders
support_tickets (1) -----> (*) support_ticket_messages
orders (1) -----> (*) support_tickets (optional)
users (admin) (1) -----> (*) support_tickets (assignedAdminId)
```

## Indexes

The following indexes are recommended for performance:

```sql
-- User email lookup
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- Order lookups by user
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders("userId");

-- Service lookups by category
CREATE INDEX IF NOT EXISTS idx_services_category_id ON services("categoryId");

-- Fund request lookups by user
CREATE INDEX IF NOT EXISTS idx_fund_requests_user_id ON fund_requests("userId");

-- Order status queries
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
```

## Data Types and Constraints

### Decimal Precision
- All monetary values use `DECIMAL(10,2)` for precise currency handling
- Balance and amounts support up to 99,999,999.99

### String Lengths
- Email: 255 characters
- Names: 100 characters  
- URLs: 500 characters
- Descriptions: TEXT (unlimited)

### Boolean Defaults
- `isAdmin`: false (regular users by default)
- `isInstantStart`: false (manual start by default)

## Sample Queries

### Get User Orders with Service Details
```sql
SELECT 
  o.id,
  o.url,
  o.quantity,
  o."totalAmount",
  o.status,
  o.progress,
  s.name as service_name,
  p.name as platform_name
FROM orders o
JOIN services s ON o."serviceId" = s.id
JOIN service_categories sc ON s."categoryId" = sc.id
JOIN platforms p ON sc."platformId" = p.id
WHERE o."userId" = $1
ORDER BY o."createdAt" DESC;
```

### Get Platform Services
```sql
SELECT 
  s.id,
  s.name,
  s.description,
  s."pricePerThousand",
  s."minQuantity",
  s."maxQuantity",
  s."isInstantStart",
  sc.name as category_name
FROM services s
JOIN service_categories sc ON s."categoryId" = sc.id
WHERE sc."platformId" = $1
ORDER BY sc.name, s.name;
```

### Calculate Total Revenue
```sql
SELECT 
  SUM(o."totalAmount") as total_revenue,
  COUNT(*) as total_orders,
  COUNT(CASE WHEN o.status = 'completed' THEN 1 END) as completed_orders
FROM orders o;
```

## Backup and Restore

### Backup Database
```bash
pg_dump -h hostname -U username -d database_name > backup.sql
```

### Restore Database
```bash
psql -h hostname -U username -d database_name < backup.sql
```

## Migration Notes

When updating the schema:

1. Modify `shared/schema.ts`
2. Run `npm run db:push` for development
3. For production, generate migrations:
   ```bash
   npx drizzle-kit generate:pg
   ```

## Performance Considerations

- Use appropriate indexes for frequently queried columns
- Consider partitioning the orders table for large datasets
- Regular VACUUM and ANALYZE operations for PostgreSQL
- Monitor slow queries with pg_stat_statements

## Security Notes

- All passwords are hashed with bcrypt
- Use prepared statements (handled by Drizzle ORM)
- Implement proper authentication middleware
- Validate all inputs with Zod schemas
- Use connection pooling for production deployments
