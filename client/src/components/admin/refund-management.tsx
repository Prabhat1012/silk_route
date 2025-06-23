import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { Search, RefreshCw, AlertTriangle, CheckCircle } from 'lucide-react';

interface Order {
  id: number;
  serviceId: number;
  url: string;
  quantity: number;
  totalAmount: string;
  status: string;
  progress: number;
  createdAt: string;
  user?: {
    id: number;
    email: string;
    firstName?: string;
    lastName?: string;
  };
  service?: {
    name: string;
  };
}

const formatCurrency = (amount: string) => `₹${parseFloat(amount).toFixed(2)}`;
const formatDate = (date: string) => new Date(date).toLocaleDateString();
const getStatusColor = (status: string) => {
  const colors = {
    pending: 'bg-yellow-600',
    processing: 'bg-blue-600', 
    completed: 'bg-green-600',
    cancelled: 'bg-red-600'
  };
  return colors[status as keyof typeof colors] || 'bg-gray-600';
};

export default function RefundManagement() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [refundAmount, setRefundAmount] = useState('');
  const [refundReason, setRefundReason] = useState('');
  const [showRefundDialog, setShowRefundDialog] = useState(false);

  const { data: orders = [], isLoading } = useQuery<Order[]>({
    queryKey: ['/api/admin/orders'],
  });

  const refundMutation = useMutation({
    mutationFn: async ({ orderId, userId, amount, reason }: { 
      orderId: number; 
      userId: number; 
      amount: string; 
      reason: string; 
    }) => {
      return apiRequest('POST', `/api/admin/orders/${orderId}/refund`, { 
        userId, 
        amount, 
        reason 
      });
    },
    onSuccess: () => {
      toast({
        title: "Refund processed successfully",
        description: "Order has been refunded and user balance updated.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/orders'] });
      queryClient.invalidateQueries({ queryKey: ['/api/orders'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      setShowRefundDialog(false);
      setRefundAmount('');
      setRefundReason('');
      setSelectedOrder(null);
    },
    onError: () => {
      toast({
        title: "Refund failed",
        description: "Failed to process refund. Please try again.",
        variant: "destructive",
      });
    },
  });

  const cancelledOrders = (orders as Order[]).filter((order: Order) => 
    order.status === 'cancelled'
  );

  const filteredOrders = cancelledOrders.filter((order: Order) =>
    order.user?.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.service?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.url.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.id.toString().includes(searchTerm)
  );

  const handleRefund = () => {
    if (!selectedOrder || !refundAmount || !refundReason) {
      toast({
        title: "Missing information",
        description: "Please fill all required fields.",
        variant: "destructive",
      });
      return;
    }

    if (!selectedOrder.user?.id) {
      toast({
        title: "User information missing",
        description: "Cannot process refund without user information.",
        variant: "destructive",
      });
      return;
    }

    const amount = parseFloat(refundAmount);
    const orderAmount = parseFloat(selectedOrder.totalAmount);

    if (amount <= 0 || amount > orderAmount) {
      toast({
        title: "Invalid refund amount",
        description: `Refund amount must be between ₹1 and ₹${orderAmount.toFixed(2)}`,
        variant: "destructive",
      });
      return;
    }

    refundMutation.mutate({
      orderId: selectedOrder.id,
      userId: selectedOrder.user.id,
      amount: refundAmount,
      reason: refundReason,
    });
  };

  const handleReject = () => {
    if (!selectedOrder) return;
    
    // Just close the dialog for rejection - no refund processed
    setShowRefundDialog(false);
    setRefundAmount('');
    setRefundReason('');
    setSelectedOrder(null);
    
    toast({
      title: "Order refund rejected",
      description: "No refund will be processed for this order.",
    });
  };

  if (isLoading) {
    return (
      <Card className="bg-gray-800 border-gray-700">
        <CardContent className="p-6">
          <div className="animate-pulse text-white">Loading cancelled orders...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-gray-800 border-gray-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
          <RefreshCw className="w-5 h-5" />
          Refund Management - Cancelled Orders
        </CardTitle>
        <div className="flex items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search by order ID, user email, service name, or URL..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-gray-700 border-gray-600 text-white"
            />
          </div>
          <Badge variant="outline" className="text-gray-300">
            {filteredOrders.length} cancelled orders
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-gray-300">Order ID</TableHead>
                <TableHead className="text-gray-300">Customer</TableHead>
                <TableHead className="text-gray-300">Service</TableHead>
                <TableHead className="text-gray-300">Amount</TableHead>
                <TableHead className="text-gray-300">Status</TableHead>
                <TableHead className="text-gray-300">Date</TableHead>
                <TableHead className="text-gray-300">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredOrders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-gray-400 py-8">
                    <AlertTriangle className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>No cancelled orders found</p>
                  </TableCell>
                </TableRow>
              ) : (
                filteredOrders.map((order: Order) => (
                  <TableRow key={order.id} className="border-gray-700">
                    <TableCell className="text-white font-mono">#{order.id}</TableCell>
                    <TableCell className="text-gray-300">
                      <div>
                        <div>{order.user?.firstName} {order.user?.lastName}</div>
                        <div className="text-xs text-gray-500">{order.user?.email}</div>
                      </div>
                    </TableCell>
                    <TableCell className="text-white">
                      <div>
                        <div>{order.service?.name}</div>
                        <div className="text-xs text-gray-500 truncate max-w-32">{order.url}</div>
                      </div>
                    </TableCell>
                    <TableCell className="text-white">{formatCurrency(order.totalAmount)}</TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(order.status)}>
                        {order.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-gray-300">{formatDate(order.createdAt)}</TableCell>
                    <TableCell>
                      <Dialog 
                        open={showRefundDialog && selectedOrder?.id === order.id} 
                        onOpenChange={setShowRefundDialog}
                      >
                        <DialogTrigger asChild>
                          <Button
                            size="sm"
                            variant="default"
                            onClick={() => {
                              setSelectedOrder(order);
                              setRefundAmount(order.totalAmount);
                            }}
                          >
                            <RefreshCw className="w-4 h-4 mr-1" />
                            Process
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="bg-gray-800 border-gray-700">
                          <DialogHeader>
                            <DialogTitle className="text-white">
                              Process Cancelled Order #{order.id}
                            </DialogTitle>
                          </DialogHeader>
                          
                          <div className="space-y-4">
                            <div className="bg-gray-700 rounded-lg p-4">
                              <h4 className="font-semibold text-white mb-2">Order Details</h4>
                              <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                  <span className="text-gray-400">Customer:</span>
                                  <div className="text-white">{order.user?.firstName} {order.user?.lastName}</div>
                                  <div className="text-gray-400">{order.user?.email}</div>
                                </div>
                                <div>
                                  <span className="text-gray-400">Service:</span>
                                  <div className="text-white">{order.service?.name}</div>
                                </div>
                                <div>
                                  <span className="text-gray-400">Original Amount:</span>
                                  <div className="text-white font-bold">{formatCurrency(order.totalAmount)}</div>
                                </div>
                                <div>
                                  <span className="text-gray-400">Quantity:</span>
                                  <div className="text-white">{order.quantity.toLocaleString()}</div>
                                </div>
                              </div>
                            </div>

                            <div>
                              <Label htmlFor="refundAmount" className="text-gray-300">
                                Refund Amount (₹)
                              </Label>
                              <Input
                                id="refundAmount"
                                type="number"
                                placeholder="Enter refund amount"
                                value={refundAmount}
                                onChange={(e) => setRefundAmount(e.target.value)}
                                className="bg-gray-700 border-gray-600 text-white"
                                max={order.totalAmount}
                              />
                              <p className="text-xs text-gray-400 mt-1">
                                Maximum refund: {formatCurrency(order.totalAmount)}
                              </p>
                            </div>

                            <div>
                              <Label htmlFor="refundReason" className="text-gray-300">
                                Reason / Notes
                              </Label>
                              <Textarea
                                id="refundReason"
                                placeholder="Enter reason for refund or rejection..."
                                value={refundReason}
                                onChange={(e) => setRefundReason(e.target.value)}
                                className="bg-gray-700 border-gray-600 text-white"
                                rows={3}
                              />
                            </div>

                            <div className="flex gap-2">
                              <Button 
                                onClick={handleRefund}
                                disabled={refundMutation.isPending}
                                className="flex-1"
                                variant="default"
                              >
                                {refundMutation.isPending ? "Processing..." : "Approve Refund"}
                              </Button>
                              <Button 
                                onClick={handleReject}
                                variant="destructive"
                                className="flex-1"
                              >
                                Reject Refund
                              </Button>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}