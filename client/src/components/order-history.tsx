import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { formatCurrency, getStatusColor, getProgressColor, formatDate, truncateUrl } from '@/lib/utils';

interface Order {
  id: number;
  serviceId: number;
  url: string;
  quantity: number;
  totalAmount: string;
  status: string;
  progress: number;
  createdAt: string;
  updatedAt: string;
}

interface OrderWithService extends Order {
  service?: {
    name: string;
    categoryId: number;
    category?: {
      name: string;
      platformId: number;
      platform?: {
        name: string;
        icon: string;
        color: string;
      };
    };
  };
}

export default function OrderHistory() {
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Fetch user orders with immediate refresh capability
  const { data: orders = [], isLoading, refetch } = useQuery<Order[]>({
    queryKey: ['/api/orders'],
    refetchInterval: 5000, // More frequent polling - every 5 seconds
    refetchIntervalInBackground: true,
    staleTime: 0, // Always consider data stale
    refetchOnWindowFocus: true, // Refetch when window gains focus
    refetchOnMount: true, // Always refetch on component mount
  });

  // Fetch platforms for filtering
  const { data: platforms = [] } = useQuery({
    queryKey: ['/api/platforms'],
  });

  // Fetch services to get service details
  const { data: services = [] } = useQuery({
    queryKey: ['/api/services'],
  });

  // Fetch service categories
  const { data: categories = [] } = useQuery({
    queryKey: ['/api/service-categories'],
  });

  // Enrich orders with service, category, and platform data
  const enrichedOrders: OrderWithService[] = (orders as Order[]).map((order: Order) => {
    const service = (services as any[]).find((s: any) => s.id === order.serviceId);
    const category = service ? (categories as any[]).find((c: any) => c.id === service.categoryId) : null;
    const platform = category ? (platforms as any[]).find((p: any) => p.id === category.platformId) : null;

    return {
      ...order,
      service: service ? {
        ...service,
        category: category ? {
          ...category,
          platform: platform || undefined,
        } : undefined,
      } : undefined,
    };
  });

  // Filter orders based on status and search term
  const filteredOrders = enrichedOrders.filter((order) => {
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    const matchesSearch = searchTerm === '' || 
      order.url.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.service?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.service?.category?.platform?.name.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesStatus && matchesSearch;
  });

  if (isLoading) {
    return (
      <section className="py-16 bg-gradient-to-br from-purple-50/50 to-blue-50/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent mb-2">Order History</h2>
            <p className="text-purple-700">Loading your orders...</p>
          </div>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-gradient-to-br from-purple-100 to-blue-100 animate-pulse rounded-xl p-6 h-24 shadow-lg"></div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 bg-gradient-to-br from-purple-50/50 to-blue-50/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
          <div>
            <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent mb-2">Order History</h2>
            <p className="text-purple-700">Track your orders and view delivery status</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 mt-4 md:mt-0">
            <button
              onClick={() => refetch()}
              className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white px-4 py-2 rounded-xl font-medium transition-all duration-300 shadow-lg hover:shadow-purple-500/30 disabled:bg-gray-400"
              disabled={isLoading}
            >
              {isLoading ? 'Refreshing...' : 'Refresh'}
            </button>
            <Input
              placeholder="Search orders..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-white border-purple-200 w-48 rounded-xl shadow-lg hover:shadow-purple-500/20 transition-all duration-300"
            />
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="bg-white border-purple-200 w-40 rounded-xl shadow-lg hover:shadow-purple-500/20 transition-all duration-300">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="processing">Processing</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Order Cards */}
        <div className="space-y-4">
          {filteredOrders.length === 0 ? (
            <Card className="shadow-2xl border-0 bg-white hover:shadow-purple-500/20 transition-all duration-500 rounded-2xl relative overflow-hidden">
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-purple-500/20 via-blue-500/20 to-cyan-500/20 p-[1px]">
                <div className="absolute inset-[1px] rounded-2xl bg-white"></div>
              </div>
              <CardContent className="relative z-10 py-12 text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-purple-100 to-blue-100 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <i className="fas fa-shopping-cart text-2xl text-purple-500"></i>
                </div>
                <h3 className="text-lg font-semibold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-2">No orders found</h3>
                <p className="text-purple-700">
                  {orders.length === 0
                    ? "You haven't placed any orders yet. Start by selecting a service above!"
                    : "No orders match your current filters. Try adjusting your search criteria."
                  }
                </p>
              </CardContent>
            </Card>
          ) : (
            filteredOrders.map((order) => (
              <Card key={order.id} className="shadow-2xl border-0 bg-white hover:shadow-purple-500/20 transition-all duration-500 rounded-2xl relative overflow-hidden">
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-purple-500/20 via-blue-500/20 to-cyan-500/20 p-[1px]">
                  <div className="absolute inset-[1px] rounded-2xl bg-white"></div>
                </div>
                <CardContent className="relative z-10 p-6">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between">
                    <div className="flex items-start space-x-4">
                      {order.service?.category?.platform && (
                        <div className={`w-12 h-12 ${order.service.category.platform.color} rounded-xl flex items-center justify-center shadow-lg`}>
                          <i className={`${order.service.category.platform.icon} text-white text-lg`}></i>
                        </div>
                      )}
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900 mb-1">
                          {order.service?.name || `Service ID ${order.serviceId}`}
                        </h4>
                        <p className="text-sm text-gray-600 mb-2">
                          {(order.quantity || 0).toLocaleString()} units • Order #{order.id}
                        </p>
                        <p className="text-xs text-gray-500 mb-2" title={order.url}>
                          {truncateUrl(order.url, 60)}
                        </p>
                        <div className="flex items-center space-x-4 text-xs text-gray-500">
                          <span>{formatDate(order.createdAt)}</span>
                          <span>•</span>
                          <span>{formatCurrency(order.totalAmount)}</span>
                          <span>•</span>
                          <span>{order.service?.category?.platform?.name || 'Platform'}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4 mt-4 lg:mt-0">
                      <div className="text-right">
                        <div className="text-sm font-medium text-gray-900">
                          {order.status === 'completed' ? 'Completed' : 'Progress'}
                        </div>
                        <div className="text-xs text-gray-600">
                          {order.status === 'completed' 
                            ? `${(order.quantity || 0).toLocaleString()} / ${(order.quantity || 0).toLocaleString()} delivered`
                            : `${(order.progress || 0).toLocaleString()} / ${(order.quantity || 0).toLocaleString()} delivered`
                          }
                        </div>
                        <div className="text-xs font-medium text-blue-600">
                          {order.status === 'completed' 
                            ? '100%'
                            : `${Math.round(((order.progress || 0) / (order.quantity || 1)) * 100)}%`
                          }
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          {order.status === 'completed' && '✅ Delivered'}
                          {order.status === 'processing' && '⏳ In Progress'}
                          {order.status === 'pending' && '🚀 Starting Soon'}
                          {order.status === 'failed' && '❌ Failed'}
                        </div>
                      </div>
                      <div className="w-20 h-3 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all duration-500 ${getProgressColor(order.status)} rounded-full`}
                          style={{
                            width: order.status === 'completed' 
                              ? '100%' 
                              : `${Math.min(100, ((order.progress || 0) / (order.quantity || 1)) * 100)}%`
                          }}
                        />
                      </div>
                      <Badge className={`${getStatusColor(order.status)} capitalize`}>
                        {order.status}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {/* Order Summary Stats */}
        {filteredOrders.length > 0 && (
          <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="bg-white border border-gray-200">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-gray-900">
                  {filteredOrders.length}
                </div>
                <div className="text-sm text-gray-600">Total Orders</div>
              </CardContent>
            </Card>
            <Card className="bg-green-50 border border-green-200">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-green-600">
                  {filteredOrders.filter(o => o.status === 'completed').length}
                </div>
                <div className="text-sm text-green-600">Completed</div>
              </CardContent>
            </Card>
            <Card className="bg-amber-50 border border-amber-200">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-amber-600">
                  {filteredOrders.filter(o => o.status === 'processing').length}
                </div>
                <div className="text-sm text-amber-600">Processing</div>
              </CardContent>
            </Card>
            <Card className="bg-blue-50 border border-blue-200">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {formatCurrency(
                    filteredOrders.reduce((sum, order) => sum + parseFloat(order.totalAmount), 0)
                  )}
                </div>
                <div className="text-sm text-blue-600">Total Spent</div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </section>
  );
}
