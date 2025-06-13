import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { formatCurrency, formatCurrencyLarge, getStatusColor, formatDate } from '@/lib/utils';
import { CompassIcon } from '@/components/ui/icons';

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch admin stats
  const { data: stats } = useQuery({
    queryKey: ['/api/admin/stats'],
  });

  // Fetch platforms
  const { data: platforms = [] } = useQuery({
    queryKey: ['/api/platforms'],
  });

  // Fetch orders
  const { data: orders = [] } = useQuery({
    queryKey: ['/api/orders'],
  });

  // Fetch services
  const { data: services = [] } = useQuery({
    queryKey: ['/api/services'],
  });

  // Fetch service categories
  const { data: categories = [] } = useQuery({
    queryKey: ['/api/service-categories'],
  });

  // Fetch payment settings
  const { data: paymentSettings } = useQuery({
    queryKey: ['/api/payment-settings'],
  });

  // Fetch fund requests
  const { data: fundRequests = [] } = useQuery({
    queryKey: ['/api/admin/fund-requests'],
  });

  // Update order status mutation
  const updateOrderStatusMutation = useMutation({
    mutationFn: async ({ orderId, status, progress }: { orderId: number; status: string; progress?: number }) => {
      await apiRequest('PATCH', `/api/orders/${orderId}/status`, { status, progress });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/orders'] });
      toast({
        title: "Order updated",
        description: "Order status has been updated successfully.",
      });
    },
  });

  // Update payment settings mutation
  const updatePaymentSettingsMutation = useMutation({
    mutationFn: async (settings: { upiId?: string; paymentInstructions?: string; qrCodeImage?: string }) => {
      await apiRequest('POST', '/api/payment-settings', settings);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/payment-settings'] });
      toast({
        title: "Settings updated",
        description: "Payment settings have been updated successfully.",
      });
    },
  });

  // Fund request approval/rejection mutation
  const fundRequestMutation = useMutation({
    mutationFn: async ({ id, status, adminNotes }: { id: number; status: string; adminNotes?: string }) => {
      await apiRequest('PATCH', `/api/admin/fund-requests/${id}`, { status, adminNotes });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/fund-requests'] });
      toast({
        title: "Fund request updated",
        description: "Fund request has been processed successfully.",
      });
    },
  });

  const handleUpdateOrderStatus = (orderId: number, status: string, progress?: number) => {
    updateOrderStatusMutation.mutate({ orderId, status, progress });
  };

  const handleUpdatePaymentSettings = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    updatePaymentSettingsMutation.mutate({
      upiId: formData.get('upiId') as string,
      paymentInstructions: formData.get('paymentInstructions') as string,
      qrCodeImage: formData.get('qrCodeImage') as string,
    });
  };

  const handleFundRequestAction = (id: number, status: string, adminNotes?: string) => {
    fundRequestMutation.mutate({ id, status, adminNotes });
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Navigation */}
      <nav className="bg-gray-800 border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-yellow-600 to-yellow-800 rounded-full flex items-center justify-center">
                <CompassIcon className="text-white text-lg" />
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-bold text-white tracking-wide">SILK ROUTE</span>
                <span className="text-xs text-gray-400 -mt-1">Admin Dashboard</span>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-300">Welcome, {user?.firstName}</span>
              <Button onClick={logout} variant="secondary" size="sm">
                Logout
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-4">Admin Dashboard</h1>
          <p className="text-gray-400">Comprehensive control panel for service management</p>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="bg-gray-800 border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-silk-blue rounded-lg flex items-center justify-center">
                  <i className="fas fa-shopping-cart text-white"></i>
                </div>
                <span className="text-2xl font-bold">{stats?.totalOrders || 0}</span>
              </div>
              <h4 className="font-semibold text-gray-200">Total Orders</h4>
              <p className="text-sm text-green-400">+12% from last month</p>
            </CardContent>
          </Card>

          <Card className="bg-gray-800 border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-silk-purple rounded-lg flex items-center justify-center">
                  <i className="fas fa-users text-white"></i>
                </div>
                <span className="text-2xl font-bold">{stats?.activeUsers || 0}</span>
              </div>
              <h4 className="font-semibold text-gray-200">Active Users</h4>
              <p className="text-sm text-green-400">+8% from last month</p>
            </CardContent>
          </Card>

          <Card className="bg-gray-800 border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-silk-red rounded-lg flex items-center justify-center">
                  <i className="fas fa-rupee-sign text-white"></i>
                </div>
                <span className="text-2xl font-bold">{formatCurrencyLarge(stats?.revenue || '0')}</span>
              </div>
              <h4 className="font-semibold text-gray-200">Revenue</h4>
              <p className="text-sm text-green-400">+23% from last month</p>
            </CardContent>
          </Card>

          <Card className="bg-gray-800 border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-yellow-500 rounded-lg flex items-center justify-center">
                  <i className="fas fa-cogs text-white"></i>
                </div>
                <span className="text-2xl font-bold">{stats?.activeServices || 0}</span>
              </div>
              <h4 className="font-semibold text-gray-200">Services</h4>
              <p className="text-sm text-gray-400">Across {platforms.length} platforms</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="orders" className="space-y-6">
          <TabsList className="bg-gray-800 border-gray-700">
            <TabsTrigger value="orders">Order Management</TabsTrigger>
            <TabsTrigger value="fund-requests">Fund Requests</TabsTrigger>
            <TabsTrigger value="platforms">Platform Management</TabsTrigger>
            <TabsTrigger value="payments">Payment Settings</TabsTrigger>
          </TabsList>

          {/* Orders Tab */}
          <TabsContent value="orders">
            <Card className="bg-gray-800 border-gray-700">
              <CardHeader>
                <CardTitle>Order Management</CardTitle>
                <p className="text-gray-400">View and manage all customer orders</p>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {orders.length === 0 ? (
                    <p className="text-center text-gray-400 py-8">No orders found</p>
                  ) : (
                    orders.map((order: any) => {
                      // Find the service details for this order
                      const service = services.find((service: any) => service.id === order.serviceId);
                      const category = service ? categories.find((cat: any) => cat.id === service.categoryId) : null;
                      const platform = category ? platforms.find((plat: any) => plat.id === category.platformId) : null;
                      
                      return (
                        <div key={order.id} className="bg-gray-700 rounded-lg p-6 border border-gray-600">
                          <div className="space-y-4">
                            {/* Order Header */}
                            <div className="flex flex-col lg:flex-row lg:items-start justify-between">
                              <div className="flex-1">
                                <div className="flex items-center space-x-3 mb-3">
                                  <h4 className="text-xl font-semibold text-white">Order #{order.id}</h4>
                                  <Badge className={getStatusColor(order.status)}>
                                    {order.status}
                                  </Badge>
                                </div>
                                
                                {/* Platform & Service Information */}
                                <div className="bg-gray-600 rounded-lg p-4 mb-3">
                                  {platform && (
                                    <div className="flex items-center space-x-3 mb-3">
                                      <div className={`w-8 h-8 ${platform.color} rounded-lg flex items-center justify-center`}>
                                        <i className={`${platform.icon} text-white text-sm`}></i>
                                      </div>
                                      <div>
                                        <span className="text-sm font-medium text-purple-400">Platform:</span>
                                        <span className="text-sm text-white ml-2">{platform.name}</span>
                                      </div>
                                    </div>
                                  )}
                                  
                                  {category && (
                                    <div className="flex items-center space-x-2 mb-2">
                                      <span className="text-sm font-medium text-orange-400">Category:</span>
                                      <span className="text-sm text-white">{category.name}</span>
                                    </div>
                                  )}
                                  
                                  {service && (
                                    <>
                                      <div className="flex items-center space-x-2 mb-2">
                                        <span className="text-sm font-medium text-blue-400">Service:</span>
                                        <span className="text-sm text-white">{service.name}</span>
                                      </div>
                                      <div className="flex items-center space-x-4 text-xs text-gray-300">
                                        <span>Rate: {formatCurrency(service.pricePerThousand)}/1000</span>
                                        <span>•</span>
                                        <span>Min: {service.minQuantity}</span>
                                        <span>•</span>
                                        <span>Max: {service.maxQuantity}</span>
                                      </div>
                                    </>
                                  )}
                                </div>
                                
                                {/* Target URL */}
                                <div className="bg-gray-800 rounded-lg p-3 mb-3">
                                  <div className="flex items-center space-x-2 mb-2">
                                    <span className="text-sm font-medium text-green-400">Target Link:</span>
                                  </div>
                                  <div className="flex items-center space-x-2">
                                    <a 
                                      href={order.url} 
                                      target="_blank" 
                                      rel="noopener noreferrer"
                                      className="text-blue-400 hover:text-blue-300 underline text-sm font-mono break-all"
                                    >
                                      {order.url}
                                    </a>
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      className="h-6 px-2 text-xs"
                                      onClick={() => window.open(order.url, '_blank')}
                                    >
                                      Open
                                    </Button>
                                  </div>
                                </div>
                                
                                {/* Order Details */}
                                <div className="flex flex-wrap items-center gap-4 text-sm text-gray-300">
                                  <div className="flex items-center space-x-1">
                                    <span className="text-gray-400">Date:</span>
                                    <span>{formatDate(order.createdAt)}</span>
                                  </div>
                                  <div className="flex items-center space-x-1">
                                    <span className="text-gray-400">Amount:</span>
                                    <span className="font-semibold text-green-400">{formatCurrency(order.totalAmount)}</span>
                                  </div>
                                  <div className="flex items-center space-x-1">
                                    <span className="text-gray-400">Quantity:</span>
                                    <span className="font-semibold">{order.quantity.toLocaleString()}</span>
                                  </div>
                                  <div className="flex items-center space-x-1">
                                    <span className="text-gray-400">Progress:</span>
                                    <span className="font-semibold">{order.progress || 0}%</span>
                                  </div>
                                </div>
                              </div>
                              
                              {/* Actions */}
                              <div className="flex flex-col space-y-2 mt-4 lg:mt-0 lg:ml-4">
                                <Select
                                  value={order.status}
                                  onValueChange={(value) => handleUpdateOrderStatus(order.id, value)}
                                >
                                  <SelectTrigger className="w-40 bg-gray-600 border-gray-500">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="pending">Pending</SelectItem>
                                    <SelectItem value="processing">Processing</SelectItem>
                                    <SelectItem value="completed">Completed</SelectItem>
                                    <SelectItem value="failed">Failed</SelectItem>
                                  </SelectContent>
                                </Select>
                                
                                {order.status === 'processing' && (
                                  <div className="flex items-center space-x-2">
                                    <Input
                                      type="number"
                                      placeholder="Progress %"
                                      min="0"
                                      max="100"
                                      className="w-24 h-8 text-xs bg-gray-600 border-gray-500"
                                      onBlur={(e) => {
                                        const progress = parseInt(e.target.value);
                                        if (progress >= 0 && progress <= 100) {
                                          handleUpdateOrderStatus(order.id, 'processing', progress);
                                        }
                                      }}
                                    />
                                    <span className="text-xs text-gray-400">%</span>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Fund Requests Tab */}
          <TabsContent value="fund-requests">
            <Card className="bg-gray-800 border-gray-700">
              <CardHeader>
                <CardTitle>Fund Requests</CardTitle>
                <p className="text-gray-400">Review and approve customer fund requests</p>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {(fundRequests as any[]).length === 0 ? (
                    <p className="text-center text-gray-400 py-8">No fund requests found</p>
                  ) : (
                    (fundRequests as any[]).map((request: any) => (
                      <div key={request.id} className="bg-gray-700 rounded-lg p-4">
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between">
                          <div className="flex-1">
                            <h4 className="font-semibold text-white mb-1">Request #{request.id}</h4>
                            <p className="text-sm text-gray-300 mb-2">Amount: {formatCurrency(request.amount)}</p>
                            <div className="flex items-center space-x-4 text-xs text-gray-400">
                              <span>{formatDate(request.createdAt)}</span>
                              <span>•</span>
                              <span>UTR: {request.referenceNumber}</span>
                            </div>
                            {request.adminNotes && (
                              <p className="text-xs text-gray-500 mt-2">
                                Admin Notes: {request.adminNotes}
                              </p>
                            )}
                          </div>
                          <div className="flex items-center space-x-4 mt-4 lg:mt-0">
                            <Badge 
                              className={
                                request.status === 'pending' ? 'bg-yellow-600' :
                                request.status === 'approved' ? 'bg-green-600' : 'bg-red-600'
                              }
                            >
                              {request.status}
                            </Badge>
                            {request.status === 'pending' && (
                              <div className="flex space-x-2">
                                <Button
                                  size="sm"
                                  className="bg-green-600 hover:bg-green-700"
                                  onClick={() => handleFundRequestAction(request.id, 'approved', 'Payment verified and approved')}
                                  disabled={fundRequestMutation.isPending}
                                >
                                  Approve
                                </Button>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={() => handleFundRequestAction(request.id, 'rejected', 'Payment could not be verified')}
                                  disabled={fundRequestMutation.isPending}
                                >
                                  Reject
                                </Button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Platforms Tab */}
          <TabsContent value="platforms">
            <Card className="bg-gray-800 border-gray-700">
              <CardHeader>
                <CardTitle>Platform Management</CardTitle>
                <p className="text-gray-400">Manage social media platforms and services</p>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {platforms.map((platform: any) => (
                    <div key={platform.id} className="bg-gray-700 rounded-lg p-4">
                      <div className="flex items-center space-x-3 mb-3">
                        <div className={`w-10 h-10 ${platform.color} rounded-lg flex items-center justify-center`}>
                          <i className={`${platform.icon} text-white`}></i>
                        </div>
                        <div>
                          <h4 className="font-semibold text-white">{platform.name}</h4>
                          <p className="text-xs text-gray-400">Active platform</p>
                        </div>
                      </div>
                      <div className="flex justify-between items-center">
                        <Badge variant="secondary">Active</Badge>
                        <Button size="sm" variant="outline">
                          Manage Services
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Payment Settings Tab */}
          <TabsContent value="payments">
            <Card className="bg-gray-800 border-gray-700">
              <CardHeader>
                <CardTitle>Payment Settings</CardTitle>
                <p className="text-gray-400">Configure payment methods and instructions</p>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleUpdatePaymentSettings} className="space-y-6">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        UPI ID
                      </label>
                      <Input
                        name="upiId"
                        defaultValue={(paymentSettings as any)?.upiId || ''}
                        placeholder="your-upi@provider"
                        className="bg-gray-700 border-gray-600 text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        QR Code Image URL
                      </label>
                      <Input
                        name="qrCodeImage"
                        defaultValue={(paymentSettings as any)?.qrCodeImage || ''}
                        placeholder="https://example.com/qr-code.png"
                        className="bg-gray-700 border-gray-600 text-white"
                      />
                      <div className="text-xs text-gray-400 mt-1">
                        Upload your QR code image to an image hosting service and paste the URL here
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Payment Instructions
                      </label>
                      <Textarea
                        name="paymentInstructions"
                        defaultValue={(paymentSettings as any)?.paymentInstructions || ''}
                        placeholder="Enter payment instructions for customers"
                        className="bg-gray-700 border-gray-600 text-white min-h-[100px]"
                      />
                    </div>
                  </div>
                  <Separator className="bg-gray-600" />
                  <Button
                    type="submit"
                    className="bg-silk-red hover:bg-silk-red/90"
                    disabled={updatePaymentSettingsMutation.isPending}
                  >
                    {updatePaymentSettingsMutation.isPending ? 'Updating...' : 'Update Settings'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* FontAwesome for icons */}
      <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
    </div>
  );
}
