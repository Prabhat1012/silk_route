# API Documentation

## Base URL
`http://localhost:5000` (development)
`https://your-app.replit.app` (production)

## Authentication

All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <jwt_token>
```

## Order Management Endpoints

### Get User Orders
**GET** `/api/orders`

Returns orders for the authenticated user.

**Headers:**
- `Authorization: Bearer <token>`

**Response:**
```json
[
  {
    "id": 1,
    "serviceId": 5,
    "url": "https://instagram.com/example",
    "quantity": 1000,
    "totalAmount": "25.00",
    "status": "processing",
    "progress": 250,
    "createdAt": "2024-01-15T10:30:00Z",
    "updatedAt": "2024-01-15T11:00:00Z"
  }
]
```

### Get All Orders (Admin)
**GET** `/api/admin/orders`

Returns all orders with user and service details for admin users.

**Headers:**
- `Authorization: Bearer <admin_token>`

**Response:**
```json
[
  {
    "id": 1,
    "serviceId": 5,
    "url": "https://instagram.com/example",
    "quantity": 1000,
    "totalAmount": "25.00",
    "status": "processing",
    "progress": 250,
    "createdAt": "2024-01-15T10:30:00Z",
    "updatedAt": "2024-01-15T11:00:00Z",
    "user": {
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe"
    },
    "service": {
      "name": "Instagram Followers"
    }
  }
]
```

### Create New Order
**POST** `/api/orders`

Creates a new order for the authenticated user.

**Headers:**
- `Authorization: Bearer <token>`
- `Content-Type: application/json`

**Request Body:**
```json
{
  "serviceId": 5,
  "url": "https://instagram.com/example",
  "quantity": 1000
}
```

**Response:**
```json
{
  "id": 1,
  "serviceId": 5,
  "url": "https://instagram.com/example",
  "quantity": 1000,
  "totalAmount": "25.00",
  "status": "pending",
  "progress": 0,
  "createdAt": "2024-01-15T10:30:00Z",
  "updatedAt": "2024-01-15T10:30:00Z"
}
```

### Update Order Status (Admin)
**PATCH** `/api/admin/orders/:id/status`

Updates the status and progress of a specific order.

**Headers:**
- `Authorization: Bearer <admin_token>`
- `Content-Type: application/json`

**Request Body:**
```json
{
  "status": "processing",
  "progress": 500
}
```

**Response:**
```json
{
  "message": "Order status updated successfully"
}
```

**Status Values:**
- `pending` - Order is awaiting processing
- `processing` - Order is being fulfilled
- `completed` - Order has been completed
- `failed` - Order processing failed
- `refunded` - Order has been refunded

### Bulk Update Order Status (Admin)
**PATCH** `/api/admin/orders/bulk-update`

Updates the status of multiple orders at once.

**Headers:**
- `Authorization: Bearer <admin_token>`
- `Content-Type: application/json`

**Request Body:**
```json
{
  "orderIds": [1, 2, 3],
  "status": "completed"
}
```

**Response:**
```json
{
  "message": "Orders updated successfully"
}
```

### Process Order Refund (Admin)
**POST** `/api/admin/orders/:id/refund`

Processes a refund for a completed order.

**Headers:**
- `Authorization: Bearer <admin_token>`
- `Content-Type: application/json`

**Request Body:**
```json
{
  "userId": 123,
  "amount": "25.00",
  "reason": "Customer request"
}
```

**Response:**
```json
{
  "message": "Order refunded successfully"
}
```

## Real-time Synchronization

### Cache Invalidation
When orders are updated through admin endpoints, the following caches are automatically invalidated:
- `/api/orders` (customer cache)
- `/api/admin/orders` (admin cache)
- `/api/auth/me` (user balance updates)

### Polling Intervals
- Customer order pages: 30 seconds
- Admin order pages: 15 seconds
- Background polling continues when tabs are inactive

### Notification System
Customers receive real-time toast notifications when:
- Order status changes
- Order progress updates
- Refunds are processed

## Error Responses

### 400 Bad Request
```json
{
  "message": "Invalid order data"
}
```

### 401 Unauthorized
```json
{
  "message": "Authentication required"
}
```

### 403 Forbidden
```json
{
  "message": "Admin access required"
}
```

### 404 Not Found
```json
{
  "message": "Order not found"
}
```

### 500 Internal Server Error
```json
{
  "message": "Failed to update order status"
}
```

## Rate Limiting

API endpoints are subject to rate limiting:
- Authentication endpoints: 5 requests per minute
- Order creation: 10 requests per minute
- Order updates: 60 requests per minute

## Data Types

### Order Object
```typescript
interface Order {
  id: number;
  serviceId: number;
  url: string;
  quantity: number;
  totalAmount: string;
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'refunded';
  progress: number;
  createdAt: string;
  updatedAt: string;
  user?: {
    email: string;
    firstName?: string;
    lastName?: string;
  };
  service?: {
    name: string;
  };
}
```