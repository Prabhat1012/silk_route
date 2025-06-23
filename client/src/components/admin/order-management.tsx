import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { Search, Package, RefreshCw, Eye, Copy } from 'lucide-react';
import { formatCurrency, getStatusColor, formatDate } from '@/lib/utils';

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
  user?: {
    email: string;
    firstName?: string;
    lastName?: string;
  };
  service?: {
    name: string;
    category?: {
      name: string;
      platform?: {
        name: string;
      };
    };
  };
}

export default function OrderManagement() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrders, setSelectedOrders] = useState<number[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const { data: orders = [], isLoading } = useQuery<Order[]>({
    queryKey: ['/api/admin/orders'],
    refetchInterval: 15000, // Poll every 15 seconds for admin real-time updates
    refetchIntervalInBackground: true,
  });

  const updateOrderMutation = useMutation({
    mutationFn: async ({ orderId, status, progress }: { orderId: number; status: string; progress?: number }) => {
      return await apiRequest('PATCH', `/api/admin/orders/${orderId}/status`, { status, progress });
    },
    onSuccess: () => {
      toast({
        title: "Order updated successfully",
        description: "Order status has been updated.",
      });
      // Invalidate both admin and customer order caches
      queryClient.invalidateQueries({ queryKey: ['/api/admin/orders'] });
      queryClient.invalidateQueries({ queryKey: ['/api/orders'] });
    },
    onError: () => {
      toast({
        title: "Error updating order",
        description: "Failed to update order status.",
        variant: "destructive",
      });
    },
  });

  const bulkUpdateMutation = useMutation({
    mutationFn: async ({ orderIds, status }: { orderIds: number[]; status: string }) => {
      return await apiRequest('PATCH', '/api/admin/orders/bulk-update', { orderIds, status });
    },
    onSuccess: () => {
      toast({
        title: "Orders updated successfully",
        description: `${selectedOrders.length} orders have been updated.`,
      });
      // Invalidate both admin and customer order caches
      queryClient.invalidateQueries({ queryKey: ['/api/admin/orders'] });
      queryClient.invalidateQueries({ queryKey: ['/api/orders'] });
      setSelectedOrders([]);
    },
    onError: () => {
      toast({
        title: "Error updating orders",
        description: "Failed to update selected orders.",
        variant: "destructive",
      });
    },
  });

  const filteredOrders = (orders as Order[]).filter((order: Order) => {
    const matchesSearch = order.url.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.service?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.service?.category?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.service?.category?.platform?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.user?.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  // Pagination calculations
  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedOrders = filteredOrders.slice(startIndex, endIndex);

  const handleOrderSelect = (orderId: number) => {
    setSelectedOrders(prev => 
      prev.includes(orderId) 
        ? prev.filter(id => id !== orderId)
        : [...prev, orderId]
    );
  };

  const handleSelectAll = () => {
    if (selectedOrders.length === paginatedOrders.length) {
      setSelectedOrders([]);
    } else {
      setSelectedOrders(paginatedOrders.map((order: Order) => order.id));
    }
  };

  const handleStatusUpdate = (orderId: number, status: string) => {
    const progress = status === 'completed' ? 100 : status === 'processing' ? 50 : 0;
    updateOrderMutation.mutate({ orderId, status, progress });
  };

  const handleBulkUpdate = (status: string) => {
    if (selectedOrders.length === 0) return;
    bulkUpdateMutation.mutate({ orderIds: selectedOrders, status });
  };

  const copyToClipboard = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      toast({
        title: "URL copied!",
        description: "Order URL has been copied to clipboard.",
      });
    } catch (err) {
      toast({
        title: "Copy failed",
        description: "Failed to copy URL to clipboard.",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <Card className="bg-gray-800 border-gray-700">
        <CardContent className="p-6">
          <div className="animate-pulse">Loading orders...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-gray-800 border-gray-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
          <Package className="w-5 h-5" />
          Order Management
        </CardTitle>
        <div className="flex items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search orders by URL, service, or user..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-gray-700 border-gray-600 text-white"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40 bg-gray-700 border-gray-600 text-white">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent className="bg-gray-700 border-gray-600">
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="processing">Processing</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        {selectedOrders.length > 0 && (
          <div className="flex items-center gap-2 mt-2">
            <span className="text-sm text-gray-300">{selectedOrders.length} orders selected</span>
            <Button 
              size="sm" 
              variant="outline"
              onClick={() => handleBulkUpdate('processing')}
              disabled={bulkUpdateMutation.isPending}
            >
              Mark Processing
            </Button>
            <Button 
              size="sm" 
              variant="outline"
              onClick={() => handleBulkUpdate('completed')}
              disabled={bulkUpdateMutation.isPending}
            >
              Mark Completed
            </Button>
            <Button 
              size="sm" 
              variant="destructive"
              onClick={() => handleBulkUpdate('cancelled')}
              disabled={bulkUpdateMutation.isPending}
            >
              Cancel Orders
            </Button>
          </div>
        )}
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-gray-300">
                  <input
                    type="checkbox"
                    checked={selectedOrders.length === paginatedOrders.length && paginatedOrders.length > 0}
                    onChange={handleSelectAll}
                    className="rounded"
                  />
                </TableHead>
                <TableHead className="text-gray-300">Order ID</TableHead>
                <TableHead className="text-gray-300">Customer</TableHead>
                <TableHead className="text-gray-300">Category</TableHead>
                <TableHead className="text-gray-300">Service</TableHead>
                <TableHead className="text-gray-300">URL</TableHead>
                <TableHead className="text-gray-300">Quantity</TableHead>
                <TableHead className="text-gray-300">Amount</TableHead>
                <TableHead className="text-gray-300">Status</TableHead>
                <TableHead className="text-gray-300">Progress</TableHead>
                <TableHead className="text-gray-300">Date</TableHead>
                <TableHead className="text-gray-300">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedOrders.map((order: Order) => (
                <TableRow key={order.id} className="border-gray-700">
                  <TableCell>
                    <input
                      type="checkbox"
                      checked={selectedOrders.includes(order.id)}
                      onChange={() => handleOrderSelect(order.id)}
                      className="rounded"
                    />
                  </TableCell>
                  <TableCell className="text-white font-mono">#{order.id}</TableCell>
                  <TableCell className="text-gray-300">
                    <div>
                      <div>{order.user?.firstName} {order.user?.lastName}</div>
                      <div className="text-xs text-gray-500">{order.user?.email}</div>
                    </div>
                  </TableCell>
                  <TableCell className="text-gray-300">
                    <div>
                      <div className="text-sm">{order.service?.category?.platform?.name}</div>
                      <div className="text-xs text-gray-500">{order.service?.category?.name}</div>
                    </div>
                  </TableCell>
                  <TableCell className="text-white">{order.service?.name}</TableCell>
                  <TableCell className="text-gray-300">
                    <div className="flex items-center gap-2 max-w-32">
                      <a 
                        href={order.url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-blue-400 hover:underline truncate flex-1"
                        title={order.url}
                      >
                        {order.url}
                      </a>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-6 w-6 p-0 text-gray-400 hover:text-white"
                        onClick={() => copyToClipboard(order.url)}
                        title="Copy URL"
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                    </div>
                  </TableCell>
                  <TableCell className="text-white">{order.quantity.toLocaleString()}</TableCell>
                  <TableCell className="text-white">{formatCurrency(order.totalAmount)}</TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(order.status)}>
                      {order.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-white">{order.progress}%</TableCell>
                  <TableCell className="text-gray-300">{formatDate(order.createdAt)}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Select
                        value={order.status}
                        onValueChange={(status) => handleStatusUpdate(order.id, status)}
                      >
                        <SelectTrigger className="w-24 h-8 text-xs border-gray-600 bg-[#ffffff]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-gray-700 border-gray-600">
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="processing">Processing</SelectItem>
                          <SelectItem value="completed">Completed</SelectItem>
                          <SelectItem value="cancelled">Cancelled</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-4 px-2">
            <div className="text-sm text-gray-400">
              Showing {startIndex + 1} to {Math.min(endIndex, filteredOrders.length)} of {filteredOrders.length} orders
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="bg-gray-700 border-gray-600 text-white hover:bg-gray-600"
              >
                Previous
              </Button>
              
              <div className="flex items-center gap-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <Button
                    key={page}
                    variant={currentPage === page ? "default" : "outline"}
                    size="sm"
                    onClick={() => setCurrentPage(page)}
                    className={currentPage === page 
                      ? "bg-blue-600 text-white" 
                      : "bg-gray-700 border-gray-600 text-white hover:bg-gray-600"
                    }
                  >
                    {page}
                  </Button>
                ))}
              </div>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="bg-gray-700 border-gray-600 text-white hover:bg-gray-600"
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}