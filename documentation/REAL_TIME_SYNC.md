# Real-time Order Synchronization Documentation

## Overview

The Silk Route platform implements a comprehensive real-time synchronization system that ensures admin and customer order pages remain connected and updated. This system provides instant visibility of order changes across all user interfaces.

## Architecture

### Core Components

1. **TanStack Query Cache Management**
   - Centralized cache for order data
   - Automatic background refetching
   - Query invalidation strategies

2. **Polling System**
   - Admin panels: 15-second intervals
   - Customer pages: 30-second intervals
   - Background polling continues when tabs are inactive

3. **Cache Invalidation Strategy**
   - Cross-cache invalidation between admin and customer views
   - Immediate updates when mutations occur
   - Optimistic updates for better UX

4. **Real-time Notifications**
   - Toast notifications for order status changes
   - Persistent notification tracking via localStorage
   - Status-specific messaging and icons

## Implementation Details

### Query Configuration

#### Customer Order Queries
```typescript
const { data: orders = [], isLoading } = useQuery<Order[]>({
  queryKey: ['/api/orders'],
  refetchInterval: 30000, // 30 seconds
  refetchIntervalInBackground: true,
});
```

#### Admin Order Queries
```typescript
const { data: orders = [], isLoading } = useQuery<Order[]>({
  queryKey: ['/api/admin/orders'],
  refetchInterval: 15000, // 15 seconds
  refetchIntervalInBackground: true,
});
```

### Cache Invalidation Patterns

#### Order Status Updates
When admin updates order status:
```typescript
onSuccess: () => {
  // Invalidate both admin and customer caches
  queryClient.invalidateQueries({ queryKey: ['/api/admin/orders'] });
  queryClient.invalidateQueries({ queryKey: ['/api/orders'] });
}
```

#### New Order Creation
When customer creates new order:
```typescript
onSuccess: () => {
  // Ensure admin sees new orders immediately
  queryClient.invalidateQueries({ queryKey: ['/api/orders'] });
  queryClient.invalidateQueries({ queryKey: ['/api/admin/orders'] });
  queryClient.invalidateQueries({ queryKey: ['/api/auth/me'] });
}
```

## API Endpoints

### Order Management
- `GET /api/orders` - Customer order retrieval
- `GET /api/admin/orders` - Admin order retrieval with user details
- `PATCH /api/admin/orders/:id/status` - Single order status update
- `PATCH /api/admin/orders/bulk-update` - Bulk order status updates
- `POST /api/admin/orders/:id/refund` - Process order refunds

## Performance Optimizations

### Efficient Polling
- Staggered polling intervals (15s admin, 30s customer)
- Background polling preserves resources
- Query deduplication prevents duplicate requests

### Smart Cache Management
- Only invalidates relevant caches
- Preserves other unrelated cached data
- Optimistic updates reduce perceived latency

## Configuration Options

### Polling Intervals
```typescript
// Customizable polling intervals
const ADMIN_POLL_INTERVAL = 15000; // 15 seconds
const CUSTOMER_POLL_INTERVAL = 30000; // 30 seconds
```

### Notification Settings
```typescript
// Notification duration and persistence
const NOTIFICATION_DURATION = 5000; // 5 seconds
const LAST_CHECK_STORAGE_KEY = 'lastOrderCheck';
```