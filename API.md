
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

All API responses follow this format:

**Success Response:**
```json
{
  "data": {...},
  "status": "success"
}
```

**Error Response:**
```json
{
  "message": "Error description",
  "status": "error"
}
```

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

### Fund Requests

#### POST /fund-requests
Create a new fund request (requires authentication).

**Request Body:**
```json
{
  "amount": 100.00,
  "paymentMethod": "Bank Transfer",
  "transactionId": "TXN123456789"
}
```

**Response:**
```json
{
  "id": 1,
  "userId": 1,
  "amount": "100.00",
  "paymentMethod": "Bank Transfer",
  "transactionId": "TXN123456789",
  "status": "pending",
  "createdAt": "2023-12-13T10:30:00Z"
}
```

#### GET /fund-requests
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
    "createdAt": "2023-12-13T10:30:00Z",
    "updatedAt": "2023-12-13T11:00:00Z"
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

### Admin Orders

#### GET /admin/orders
Get all orders (admin only).

**Query Parameters:**
- `status` (optional): Filter by status
- `userId` (optional): Filter by user ID
- `limit` (optional): Number of orders to return (default: 50)
- `offset` (optional): Number of orders to skip (default: 0)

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
      "name": "Instagram Post Likes"
    }
  }
]
```

#### PUT /admin/orders/:id/status
Update order status (admin only).

**Request Body:**
```json
{
  "status": "processing",
  "progress": 50
}
```

**Response:**
```json
{
  "id": 1,
  "status": "processing",
  "progress": 50,
  "updatedAt": "2023-12-13T12:00:00Z"
}
```

### Admin Fund Requests

#### GET /admin/fund-requests
Get all fund requests (admin only).

**Query Parameters:**
- `status` (optional): Filter by status
- `limit` (optional): Number of requests to return (default: 50)
- `offset` (optional): Number of requests to skip (default: 0)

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

#### PUT /admin/fund-requests/:id/approve
Approve or reject a fund request (admin only).

**Request Body:**
```json
{
  "approved": true,
  "adminNotes": "Payment verified successfully"
}
```

**Response:**
```json
{
  "id": 1,
  "status": "approved",
  "adminNotes": "Payment verified successfully",
  "updatedAt": "2023-12-13T12:00:00Z"
}
```

#### GET /admin/stats
Get platform statistics (admin only).

**Response:**
```json
{
  "totalUsers": 150,
  "totalOrders": 1250,
  "totalRevenue": "15750.00",
  "pendingOrders": 25,
  "completedOrders": 1180,
  "pendingFundRequests": 8,
  "recentOrders": [...],
  "recentFundRequests": [...]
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
