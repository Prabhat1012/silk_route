
# API Documentation

This document describes the REST API endpoints for the Silk Route Social Media Services Platform.

## Base URL
```
http://localhost:5000/api
```

## Authentication

The API uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## Response Format

Most API responses return JSON data directly. Error responses follow this format:

**Error Response:**
```json
{
  "message": "Error description"
}
```

**Success responses vary by endpoint and typically return the requested data directly.**

## Endpoints

### Authentication

#### POST /auth/register
Register a new user account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe"
}
```

**Response:**
```json
{
  "token": "jwt-token-here",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "balance": "0.00",
    "isAdmin": false
  }
}
```

#### POST /auth/login
Login with existing credentials.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "token": "jwt-token-here",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "balance": "0.00",
    "isAdmin": false
  }
}
```

#### POST /auth/admin/login
Admin login with elevated privileges.

**Request Body:**
```json
{
  "email": "admin@example.com",
  "password": "adminpassword"
}
```

**Response:** Same as regular login but with `"isAdmin": true`

#### GET /auth/me
Get current user information (requires authentication).

**Response:**
```json
{
  "id": 1,
  "email": "user@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "balance": "150.00",
  "isAdmin": false
}
```

### Platforms

#### GET /platforms
Get all available social media platforms.

**Response:**
```json
[
  {
    "id": 1,
    "name": "Instagram",
    "icon": "fab fa-instagram",
    "color": "#E4405F"
  },
  {
    "id": 2,
    "name": "Facebook",
    "icon": "fab fa-facebook",
    "color": "#1877F2"
  }
]
```

### Service Categories

#### GET /service-categories
Get all service categories with platform information.

**Query Parameters:**
- `platformId` (optional): Filter by platform ID

**Response:**
```json
[
  {
    "id": 1,
    "name": "🏆 Premium Services",
    "platformId": 1,
    "platform": {
      "id": 1,
      "name": "Instagram",
      "icon": "fab fa-instagram",
      "color": "#E4405F"
    }
  }
]
```

### Services

#### GET /services
Get all available services.

**Query Parameters:**
- `categoryId` (optional): Filter by category ID
- `platformId` (optional): Filter by platform ID

**Response:**
```json
[
  {
    "id": 1,
    "name": "Instagram Post Likes",
    "description": "High quality likes for your Instagram posts",
    "categoryId": 1,
    "pricePerThousand": "5.00",
    "minQuantity": 100,
    "maxQuantity": 10000,
    "isInstantStart": true,
    "category": {
      "id": 1,
      "name": "❤️ Likes",
      "platformId": 1
    }
  }
]
```

### Orders

#### POST /orders
Create a new order (requires authentication).

**Request Body:**
```json
{
  "serviceId": 1,
  "url": "https://instagram.com/p/example",
  "quantity": 1000
}
```

**Response:**
```json
{
  "id": 1,
  "userId": 1,
  "serviceId": 1,
  "url": "https://instagram.com/p/example",
  "quantity": 1000,
  "totalAmount": "5.00",
  "status": "pending",
  "progress": 0,
  "createdAt": "2023-12-13T10:30:00Z"
}
```

#### GET /orders
Get user's orders (requires authentication).

**Query Parameters:**
- `status` (optional): Filter by status ('pending', 'processing', 'completed', 'cancelled')
- `limit` (optional): Number of orders to return (default: 50)
- `offset` (optional): Number of orders to skip (default: 0)

**Response:**
```json
[
  {
    "id": 1,
    "serviceId": 1,
    "url": "https://instagram.com/p/example",
    "quantity": 1000,
    "totalAmount": "5.00",
    "status": "processing",
    "progress": 75,
    "createdAt": "2023-12-13T10:30:00Z",
    "service": {
      "id": 1,
      "name": "Instagram Post Likes",
      "category": {
        "name": "❤️ Likes",
        "platform": {
          "name": "Instagram"
        }
      }
    }
  }
]
```

### Fund Management

#### POST /funds/add
Add funds to user account (requires authentication).

**Request Body:**
```json
{
  "amount": "100.00",
  "paymentMethod": "UPI",
  "transactionId": "TXN123456789"
}
```

**Response:**
```json
{
  "id": 1,
  "userId": 1,
  "amount": "100.00",
  "type": "credit",
  "description": "Funds added via UPI",
  "createdAt": "2023-12-13T10:30:00Z"
}
```

#### POST /funds/request
Create a fund request for manual approval (requires authentication).

**Request Body:**
```json
{
  "amount": "100.00",
  "paymentMethod": "Bank Transfer",
  "transactionId": "TXN123456789",
  "notes": "Payment screenshot attached"
}
```

#### GET /funds/requests
Get user's fund requests (requires authentication).

**Response:**
```json
[
  {
    "id": 1,
    "amount": "100.00",
    "paymentMethod": "Bank Transfer",
    "transactionId": "TXN123456789",
    "status": "approved",
    "adminNotes": "Payment verified",
    "createdAt": "2023-12-13T10:30:00Z"
  }
]
```

#### GET /funds/transactions
Get user's fund transaction history (requires authentication).

**Response:**
```json
[
  {
    "id": 1,
    "amount": "100.00",
    "type": "credit",
    "description": "Funds added via UPI",
    "createdAt": "2023-12-13T10:30:00Z"
  }
]
```

### Payment Settings

#### GET /payment-settings
Get payment configuration for the platform.

**Response:**
```json
{
  "id": 1,
  "qrCodeImage": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA...",
  "paymentInstructions": "Please send payment to the QR code above and include your transaction ID when submitting a fund request."
}
```

## Admin Endpoints

All admin endpoints require authentication with admin privileges (`isAdmin: true`).

### Admin Dashboard

#### GET /admin/stats
Get comprehensive dashboard statistics (admin only).

**Response:**
```json
{
  "totalOrders": 1250,
  "activeUsers": 150,
  "revenue": "15750.00",
  "activeServices": 45
}
```

#### GET /admin/analytics/revenue
Get revenue analytics for specified period (admin only).

**Query Parameters:**
- `days` (optional): Number of days (default: 30)

**Response:**
```json
[
  {
    "date": "2023-12-13",
    "revenue": "250.00",
    "orders": 15
  }
]
```

#### GET /admin/analytics/orders  
Get order analytics (admin only).

**Query Parameters:**
- `days` (optional): Number of days (default: 30)

#### GET /admin/analytics/services
Get service performance analytics (admin only).

### Admin Orders

#### GET /admin/orders
Get all orders with detailed information (admin only).

**Response:**
```json
[
  {
    "id": 1,
    "url": "https://instagram.com/p/example",
    "quantity": 1000,
    "totalAmount": "5.00",
    "status": "pending",
    "progress": 0,
    "createdAt": "2023-12-13T10:30:00Z",
    "user": {
      "id": 1,
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe"
    },
    "service": {
      "id": 1,
      "name": "Instagram Post Likes",
      "category": {
        "name": "❤️ Likes",
        "platform": {
          "name": "Instagram"
        }
      }
    }
  }
]
```

#### PATCH /admin/orders/:id/status
Update order status and progress (admin only).

**Request Body:**
```json
{
  "status": "processing",
  "progress": 50
}
```

#### POST /admin/orders/bulk-update
Update multiple orders at once (admin only).

**Request Body:**
```json
{
  "orderIds": [1, 2, 3],
  "status": "completed"
}
```

#### POST /admin/orders/:id/refund
Refund an order (admin only).

**Request Body:**
```json
{
  "userId": 1,
  "amount": "5.00"
}
```

### Admin Fund Management

#### GET /admin/fund-requests
Get all fund requests (admin only).

**Response:**
```json
[
  {
    "id": 1,
    "amount": "100.00",
    "paymentMethod": "Bank Transfer",
    "transactionId": "TXN123456789",
    "status": "pending",
    "createdAt": "2023-12-13T10:30:00Z",
    "user": {
      "id": 1,
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe"
    }
  }
]
```

#### PUT /admin/fund-requests/:id
Update fund request status (admin only).

**Request Body:**
```json
{
  "status": "approved",
  "adminNotes": "Payment verified successfully"
}
```

### Admin User Management

#### GET /admin/users
Get all users (admin only).

**Response:**
```json
[
  {
    "id": 1,
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "balance": "150.00",
    "isAdmin": false,
    "createdAt": "2023-12-13T10:30:00Z"
  }
]
```

#### POST /admin/users
Create new admin user (admin only).

**Request Body:**
```json
{
  "email": "newadmin@example.com",
  "password": "securepassword",
  "firstName": "Admin",
  "lastName": "User",
  "isAdmin": true
}
```

#### PATCH /admin/users/:id/admin-status
Update user admin status (admin only).

**Request Body:**
```json
{
  "isAdmin": true
}
```

#### PUT /admin/users/:id/password
Update user password (admin only).

**Request Body:**
```json
{
  "password": "newpassword"
}
```

#### DELETE /admin/users/:id
Delete user account (admin only).

#### GET /admin/user-transactions/:id
Get user's transaction history (admin only).

### Admin Platform Management

#### GET /admin/platforms
Get all platforms (admin only).

#### POST /admin/platforms
Create new platform (admin only).

**Request Body:**
```json
{
  "name": "TikTok",
  "icon": "fab fa-tiktok",
  "color": "#000000",
  "isActive": true
}
```

#### PATCH /admin/platforms/:id
Update platform (admin only).

#### DELETE /admin/platforms/:id
Delete platform (admin only).

### Admin Service Categories

#### GET /admin/service-categories
Get all service categories (admin only).

#### POST /admin/service-categories
Create new service category (admin only).

**Request Body:**
```json
{
  "name": "❤️ Likes",
  "platformId": 1,
  "description": "Likes for posts",
  "isActive": true
}
```

#### PATCH /admin/service-categories/:id
Update service category (admin only).

#### DELETE /admin/service-categories/:id
Delete service category (admin only).

### Admin Services

#### GET /admin/services
Get all services (admin only).

#### POST /admin/services
Create new service (admin only).

**Request Body:**
```json
{
  "name": "Instagram Post Likes",
  "description": "High quality likes for Instagram posts",
  "categoryId": 1,
  "pricePerThousand": "5.00",
  "minQuantity": 100,
  "maxQuantity": 10000,
  "isInstantStart": true,
  "isActive": true
}
```

#### PATCH /admin/services/:id
Update service (admin only).

#### DELETE /admin/services/:id
Delete service (admin only).

### Admin Payment Settings

#### GET /admin/payment-settings
Get payment settings (admin only).

#### PUT /admin/payment-settings
Update payment settings (admin only).

**Request Body:**
```json
{
  "qrCodeImage": "data:image/png;base64,...",
  "paymentInstructions": "Send payment to QR code and include transaction ID"
}
```

### Support Tickets

#### POST /support-tickets
Create new support ticket (requires authentication).

**Request Body:**
```json
{
  "category": "Order Issue",
  "subject": "Order not completed",
  "description": "My order has been stuck for 2 days",
  "orderId": 123,
  "priority": "medium"
}
```

#### GET /support-tickets
Get user's support tickets (requires authentication).

#### GET /support-tickets/:id
Get specific support ticket details (requires authentication).

#### POST /support-tickets/:id/messages
Add message to support ticket (requires authentication).

**Request Body:**
```json
{
  "message": "I have attached the screenshot"
}
```

#### GET /support-tickets/:id/messages
Get support ticket messages (requires authentication).

### Admin Support Tickets

#### GET /admin/support-tickets
Get all support tickets (admin only).

#### PATCH /admin/support-tickets/:id/status
Update support ticket status (admin only).

**Request Body:**
```json
{
  "status": "resolved",
  "adminNotes": "Issue resolved by refunding the order",
  "assignedAdminId": 1
}
```

## Error Codes

| Status Code | Description |
|-------------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request - Invalid input data |
| 401 | Unauthorized - Missing or invalid token |
| 403 | Forbidden - Insufficient privileges |
| 404 | Not Found - Resource doesn't exist |
| 409 | Conflict - Resource already exists |
| 500 | Internal Server Error |

## Rate Limiting

The API implements basic rate limiting:
- 100 requests per minute for regular endpoints
- 50 requests per minute for authentication endpoints
- 200 requests per minute for admin endpoints

## Example Usage

### JavaScript/Fetch
```javascript
// Login
const loginResponse = await fetch('/api/auth/login', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    email: 'user@example.com',
    password: 'password123'
  })
});

const { token } = await loginResponse.json();

// Create order
const orderResponse = await fetch('/api/orders', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    serviceId: 1,
    url: 'https://instagram.com/p/example',
    quantity: 1000
  })
});
```

### cURL Examples
```bash
# Register user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123","firstName":"John","lastName":"Doe"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}'

# Get orders (with token)
curl -X GET http://localhost:5000/api/orders \
  -H "Authorization: Bearer your-jwt-token-here"

# Create order
curl -X POST http://localhost:5000/api/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-jwt-token-here" \
  -d '{"serviceId":1,"url":"https://instagram.com/p/example","quantity":1000}'
```

## Webhooks (Future Enhancement)

The platform can be extended to support webhooks for real-time notifications:

- Order status updates
- Payment confirmations
- Account balance changes

## API Versioning

Currently using v1 (implicit). Future versions will be prefixed:
- `/api/v1/...` (current)
- `/api/v2/...` (future)
