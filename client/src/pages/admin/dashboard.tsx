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
import EnhancedUserManagement from '@/components/admin/enhanced-user-management';

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // State for management
  const [selectedPlatformId, setSelectedPlatformId] = useState<number | null>(null);
  const [showServiceForm, setShowServiceForm] = useState(false);
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [editingService, setEditingService] = useState<any>(null);
  const [editingCategory, setEditingCategory] = useState<any>(null);
  const [newService, setNewService] = useState({
    name: '',
    description: '',
    pricePerThousand: '',
    minQuantity: '',
    maxQuantity: '',
    categoryId: ''
  });
  const [newCategory, setNewCategory] = useState({
    name: '',
    description: '',
    platformId: ''
  });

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

  // Category management mutations
  const createCategoryMutation = useMutation({
    mutationFn: async (categoryData: any) => {
      await apiRequest('POST', '/api/service-categories', categoryData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/service-categories'] });
      setShowCategoryForm(false);
      setNewCategory({
        name: '',
        description: '',
        platformId: ''
      });
      toast({
        title: "Category created",
        description: "New category has been created successfully.",
      });
    },
  });

  const updateCategoryMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: any }) => {
      await apiRequest('PATCH', `/api/service-categories/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/service-categories'] });
      setEditingCategory(null);
      toast({
        title: "Category updated",
        description: "Category has been updated successfully.",
      });
    },
  });

  const deleteCategoryMutation = useMutation({
    mutationFn: async (categoryId: number) => {
      await apiRequest('DELETE', `/api/service-categories/${categoryId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/service-categories'] });
      toast({
        title: "Category deleted",
        description: "Category has been deleted successfully.",
      });
    },
  });

  // Service management mutations
  const createServiceMutation = useMutation({
    mutationFn: async (serviceData: any) => {
      await apiRequest('POST', '/api/services', serviceData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/services'] });
      setShowServiceForm(false);
      setNewService({
        name: '',
        description: '',
        pricePerThousand: '',
        minQuantity: '',
        maxQuantity: '',
        categoryId: ''
      });
      toast({
        title: "Service created",
        description: "New service has been created successfully.",
      });
    },
  });

  const updateServiceMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: any }) => {
      await apiRequest('PATCH', `/api/services/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/services'] });
      setEditingService(null);
      toast({
        title: "Service updated",
        description: "Service has been updated successfully.",
      });
    },
  });

  const deleteServiceMutation = useMutation({
    mutationFn: async (serviceId: number) => {
      await apiRequest('DELETE', `/api/services/${serviceId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/services'] });
      toast({
        title: "Service deleted",
        description: "Service has been deleted successfully.",
      });
    },
  });

  // Service management handlers
  const handleCreateService = (e: React.FormEvent) => {
    e.preventDefault();
    const serviceData = {
      ...newService,
      pricePerThousand: parseFloat(newService.pricePerThousand),
      minQuantity: parseInt(newService.minQuantity),
      maxQuantity: parseInt(newService.maxQuantity),
      categoryId: parseInt(newService.categoryId),
    };
    createServiceMutation.mutate(serviceData);
  };

  const handleEditService = (service: any) => {
    setEditingService(service);
    setNewService({
      name: service.name,
      description: service.description || '',
      pricePerThousand: service.pricePerThousand.toString(),
      minQuantity: service.minQuantity.toString(),
      maxQuantity: service.maxQuantity.toString(),
      categoryId: service.categoryId.toString()
    });
    setShowServiceForm(true);
  };

  const handleUpdateService = (e: React.FormEvent) => {
    e.preventDefault();
    const serviceData = {
      ...newService,
      pricePerThousand: parseFloat(newService.pricePerThousand),
      minQuantity: parseInt(newService.minQuantity),
      maxQuantity: parseInt(newService.maxQuantity),
      categoryId: parseInt(newService.categoryId),
    };
    updateServiceMutation.mutate({ id: editingService.id, data: serviceData });
  };

  const handleDeleteService = (serviceId: number) => {
    if (confirm('Are you sure you want to delete this service?')) {
      deleteServiceMutation.mutate(serviceId);
    }
  };

  // Category management handlers
  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const categoryData = {
      ...newCategory,
      platformId: parseInt(newCategory.platformId),
    };
    createCategoryMutation.mutate(categoryData);
  };

  const handleEditCategory = (category: any) => {
    setEditingCategory(category);
    setNewCategory({
      name: category.name,
      description: category.description || '',
      platformId: category.platformId.toString()
    });
    setShowCategoryForm(true);
  };

  const handleUpdateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const categoryData = {
      ...newCategory,
      platformId: parseInt(newCategory.platformId),
    };
    updateCategoryMutation.mutate({ id: editingCategory.id, data: categoryData });
  };

  const handleDeleteCategory = (categoryId: number) => {
    if (confirm('Are you sure you want to delete this category?')) {
      deleteCategoryMutation.mutate(categoryId);
    }
  };

  const resetCategoryForm = () => {
    setShowCategoryForm(false);
    setEditingCategory(null);
    setNewCategory({
      name: '',
      description: '',
      platformId: ''
    });
  };

  const resetServiceForm = () => {
    setShowServiceForm(false);
    setEditingService(null);
    setNewService({
      name: '',
      description: '',
      pricePerThousand: '',
      minQuantity: '',
      maxQuantity: '',
      categoryId: ''
    });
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
        <Tabs defaultValue="users" className="space-y-6">
          <TabsList className="bg-gray-800 border-gray-700">
            <TabsTrigger value="users">User Management</TabsTrigger>
            <TabsTrigger value="orders">Order Management</TabsTrigger>
            <TabsTrigger value="fund-requests">Fund Requests</TabsTrigger>
            <TabsTrigger value="platforms">Platform Management</TabsTrigger>
            <TabsTrigger value="categories">Category Management</TabsTrigger>
            <TabsTrigger value="services">Service Management</TabsTrigger>
            <TabsTrigger value="payments">Payment Settings</TabsTrigger>
          </TabsList>

          {/* Users Tab */}
          <TabsContent value="users">
            <EnhancedUserManagement />
          </TabsContent>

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
                <CardTitle>Service Management</CardTitle>
                <p className="text-gray-400">Add, edit, and manage services for each platform</p>
              </CardHeader>
              <CardContent>
                {!selectedPlatformId && !showServiceForm ? (
                  <>
                    <div className="mb-6">
                      <h3 className="text-lg font-semibold mb-4">Select Platform to Manage Services</h3>
                      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {platforms.map((platform: any) => (
                          <div key={platform.id} className="bg-gray-700 rounded-lg p-4 cursor-pointer hover:bg-gray-600 transition-colors"
                               onClick={() => setSelectedPlatformId(platform.id)}>
                            <div className="flex items-center space-x-3 mb-3">
                              <div className={`w-10 h-10 ${platform.color} rounded-lg flex items-center justify-center`}>
                                <i className={`${platform.icon} text-white`}></i>
                              </div>
                              <div>
                                <h4 className="font-semibold text-white">{platform.name}</h4>
                                <p className="text-xs text-gray-400">
                                  {categories.filter((cat: any) => cat.platformId === platform.id).length} categories
                                </p>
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
                    </div>
                  </>
                ) : showServiceForm ? (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold">
                        {editingService ? 'Edit Service' : 'Add New Service'}
                      </h3>
                      <Button variant="outline" onClick={resetServiceForm}>
                        Cancel
                      </Button>
                    </div>
                    
                    <form onSubmit={editingService ? handleUpdateService : handleCreateService} className="space-y-4">
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-300 mb-2">
                            Service Name
                          </label>
                          <Input
                            value={newService.name}
                            onChange={(e) => setNewService({...newService, name: e.target.value})}
                            placeholder="e.g., Instagram Followers"
                            className="bg-gray-700 border-gray-600 text-white"
                            required
                          />
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium text-gray-300 mb-2">
                            Category
                          </label>
                          <Select value={newService.categoryId} onValueChange={(value) => setNewService({...newService, categoryId: value})}>
                            <SelectTrigger className="bg-gray-700 border-gray-600 text-white">
                              <SelectValue placeholder="Select category" />
                            </SelectTrigger>
                            <SelectContent>
                              {categories.filter((cat: any) => selectedPlatformId ? cat.platformId === selectedPlatformId : true)
                                .map((category: any) => (
                                <SelectItem key={category.id} value={category.id.toString()}>
                                  {category.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Description
                        </label>
                        <Textarea
                          value={newService.description}
                          onChange={(e) => setNewService({...newService, description: e.target.value})}
                          placeholder="Service description..."
                          className="bg-gray-700 border-gray-600 text-white"
                        />
                      </div>
                      
                      <div className="grid md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-300 mb-2">
                            Price per 1000 (₹)
                          </label>
                          <Input
                            type="number"
                            step="0.01"
                            value={newService.pricePerThousand}
                            onChange={(e) => setNewService({...newService, pricePerThousand: e.target.value})}
                            placeholder="0.00"
                            className="bg-gray-700 border-gray-600 text-white"
                            required
                          />
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium text-gray-300 mb-2">
                            Min Quantity
                          </label>
                          <Input
                            type="number"
                            value={newService.minQuantity}
                            onChange={(e) => setNewService({...newService, minQuantity: e.target.value})}
                            placeholder="100"
                            className="bg-gray-700 border-gray-600 text-white"
                            required
                          />
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium text-gray-300 mb-2">
                            Max Quantity
                          </label>
                          <Input
                            type="number"
                            value={newService.maxQuantity}
                            onChange={(e) => setNewService({...newService, maxQuantity: e.target.value})}
                            placeholder="10000"
                            className="bg-gray-700 border-gray-600 text-white"
                            required
                          />
                        </div>
                      </div>
                      
                      <div className="flex space-x-4">
                        <Button 
                          type="submit" 
                          className="bg-green-600 hover:bg-green-700"
                          disabled={createServiceMutation.isPending || updateServiceMutation.isPending}
                        >
                          {editingService ? 'Update Service' : 'Create Service'}
                        </Button>
                        <Button type="button" variant="outline" onClick={resetServiceForm}>
                          Cancel
                        </Button>
                      </div>
                    </form>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <Button variant="outline" size="sm" onClick={() => setSelectedPlatformId(null)}>
                          ← Back to Platforms
                        </Button>
                        {selectedPlatformId && (
                          <div className="flex items-center space-x-2">
                            {(() => {
                              const platform = platforms.find((p: any) => p.id === selectedPlatformId);
                              return platform ? (
                                <>
                                  <div className={`w-8 h-8 ${platform.color} rounded-lg flex items-center justify-center`}>
                                    <i className={`${platform.icon} text-white text-sm`}></i>
                                  </div>
                                  <h3 className="text-lg font-semibold">{platform.name} Services</h3>
                                </>
                              ) : null;
                            })()}
                          </div>
                        )}
                      </div>
                      <Button onClick={() => setShowServiceForm(true)} className="bg-blue-600 hover:bg-blue-700">
                        Add New Service
                      </Button>
                    </div>
                    
                    <div className="space-y-4">
                      {services
                        .filter((service: any) => {
                          const category = categories.find((cat: any) => cat.id === service.categoryId);
                          return category && category.platformId === selectedPlatformId;
                        })
                        .map((service: any) => {
                          const category = categories.find((cat: any) => cat.id === service.categoryId);
                          return (
                            <div key={service.id} className="bg-gray-700 rounded-lg p-4 border border-gray-600">
                              <div className="flex flex-col lg:flex-row lg:items-center justify-between">
                                <div className="flex-1">
                                  <div className="flex items-center space-x-3 mb-2">
                                    <h4 className="text-lg font-semibold text-white">{service.name}</h4>
                                    <Badge variant="secondary">{category?.name}</Badge>
                                  </div>
                                  {service.description && (
                                    <p className="text-sm text-gray-400 mb-2">{service.description}</p>
                                  )}
                                  <div className="flex items-center space-x-4 text-sm text-gray-300">
                                    <span>Rate: {formatCurrency(service.pricePerThousand)}/1000</span>
                                    <span>•</span>
                                    <span>Min: {service.minQuantity}</span>
                                    <span>•</span>
                                    <span>Max: {service.maxQuantity}</span>
                                  </div>
                                </div>
                                <div className="flex items-center space-x-2 mt-4 lg:mt-0">
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleEditService(service)}
                                  >
                                    Edit
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="destructive"
                                    onClick={() => handleDeleteService(service.id)}
                                    disabled={deleteServiceMutation.isPending}
                                  >
                                    Delete
                                  </Button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      
                      {services.filter((service: any) => {
                        const category = categories.find((cat: any) => cat.id === service.categoryId);
                        return category && category.platformId === selectedPlatformId;
                      }).length === 0 && (
                        <div className="text-center py-8">
                          <p className="text-gray-400 mb-4">No services found for this platform</p>
                          <Button onClick={() => setShowServiceForm(true)} className="bg-blue-600 hover:bg-blue-700">
                            Add First Service
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Category Management Tab */}
          <TabsContent value="categories">
            <Card className="bg-gray-800 border-gray-700">
              <CardHeader>
                <CardTitle>Category Management</CardTitle>
                <p className="text-gray-400">Create and manage service categories for each platform</p>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-semibold">Service Categories</h3>
                    <Button onClick={() => setShowCategoryForm(true)} className="bg-blue-600 hover:bg-blue-700">
                      Add Category
                    </Button>
                  </div>

                  {showCategoryForm && (
                    <Card className="bg-gray-700 border-gray-600">
                      <CardHeader>
                        <CardTitle className="text-lg">
                          {editingCategory ? 'Edit Category' : 'Add New Category'}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <form onSubmit={editingCategory ? handleUpdateCategory : handleCreateCategory} className="space-y-4">
                          <div className="grid md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-300 mb-2">
                                Category Name
                              </label>
                              <Input
                                value={newCategory.name}
                                onChange={(e) => setNewCategory({...newCategory, name: e.target.value})}
                                placeholder="e.g., Followers"
                                className="bg-gray-600 border-gray-500 text-white"
                                required
                              />
                            </div>
                            
                            <div>
                              <label className="block text-sm font-medium text-gray-300 mb-2">
                                Platform
                              </label>
                              <Select value={newCategory.platformId} onValueChange={(value) => setNewCategory({...newCategory, platformId: value})}>
                                <SelectTrigger className="bg-gray-600 border-gray-500 text-white">
                                  <SelectValue placeholder="Select platform" />
                                </SelectTrigger>
                                <SelectContent>
                                  {(platforms as any[]).map((platform: any) => (
                                    <SelectItem key={platform.id} value={platform.id.toString()}>
                                      <div className="flex items-center space-x-2">
                                        <i className={`${platform.icon} text-sm`}></i>
                                        <span>{platform.name}</span>
                                      </div>
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">
                              Description (Optional)
                            </label>
                            <Textarea
                              value={newCategory.description}
                              onChange={(e) => setNewCategory({...newCategory, description: e.target.value})}
                              placeholder="Description of this category..."
                              className="bg-gray-600 border-gray-500 text-white"
                              rows={3}
                            />
                          </div>
                          
                          <div className="flex justify-end space-x-2">
                            <Button type="button" variant="outline" onClick={resetCategoryForm}>
                              Cancel
                            </Button>
                            <Button 
                              type="submit" 
                              className="bg-blue-600 hover:bg-blue-700"
                              disabled={createCategoryMutation.isPending || updateCategoryMutation.isPending}
                            >
                              {editingCategory ? 'Update' : 'Create'} Category
                            </Button>
                          </div>
                        </form>
                      </CardContent>
                    </Card>
                  )}

                  <div className="space-y-4">
                    {(categories as any[]).map((category: any) => {
                      const platform = (platforms as any[]).find((p: any) => p.id === category.platformId);
                      return (
                        <div key={category.id} className="bg-gray-700 rounded-lg p-4 border border-gray-600">
                          <div className="flex flex-col lg:flex-row lg:items-center justify-between">
                            <div className="flex-1">
                              <div className="flex items-center space-x-3 mb-2">
                                {platform && (
                                  <div className={`w-8 h-8 ${platform.color} rounded-lg flex items-center justify-center`}>
                                    <i className={`${platform.icon} text-white text-sm`}></i>
                                  </div>
                                )}
                                <div>
                                  <h4 className="text-lg font-semibold text-white">{category.name}</h4>
                                  <p className="text-sm text-gray-400">{platform?.name || 'Unknown Platform'}</p>
                                </div>
                              </div>
                              {category.description && (
                                <p className="text-sm text-gray-400 mb-2">{category.description}</p>
                              )}
                              <div className="text-sm text-gray-300">
                                {(services as any[]).filter((s: any) => s.categoryId === category.id).length} services
                              </div>
                            </div>
                            <div className="flex items-center space-x-2 mt-4 lg:mt-0">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleEditCategory(category)}
                              >
                                Edit
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleDeleteCategory(category.id)}
                                disabled={deleteCategoryMutation.isPending}
                              >
                                Delete
                              </Button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                    
                    {(categories as any[]).length === 0 && (
                      <div className="text-center py-8">
                        <p className="text-gray-400 mb-4">No categories found</p>
                        <Button onClick={() => setShowCategoryForm(true)} className="bg-blue-600 hover:bg-blue-700">
                          Add First Category
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Service Management Tab */}
          <TabsContent value="services">
            <Card className="bg-gray-800 border-gray-700">
              <CardHeader>
                <CardTitle>Service Management</CardTitle>
                <p className="text-gray-400">Create and manage individual services</p>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-semibold">All Services</h3>
                    <Button onClick={() => setShowServiceForm(true)} className="bg-blue-600 hover:bg-blue-700">
                      Add Service
                    </Button>
                  </div>

                  {showServiceForm && (
                    <Card className="bg-gray-700 border-gray-600">
                      <CardHeader>
                        <CardTitle className="text-lg">
                          {editingService ? 'Edit Service' : 'Add New Service'}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <form onSubmit={editingService ? handleUpdateService : handleCreateService} className="space-y-4">
                          <div className="grid md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-300 mb-2">
                                Service Name
                              </label>
                              <Input
                                value={newService.name}
                                onChange={(e) => setNewService({...newService, name: e.target.value})}
                                placeholder="e.g., Instagram Followers"
                                className="bg-gray-600 border-gray-500 text-white"
                                required
                              />
                            </div>
                            
                            <div>
                              <label className="block text-sm font-medium text-gray-300 mb-2">
                                Category
                              </label>
                              <Select value={newService.categoryId} onValueChange={(value) => setNewService({...newService, categoryId: value})}>
                                <SelectTrigger className="bg-gray-600 border-gray-500 text-white">
                                  <SelectValue placeholder="Select category" />
                                </SelectTrigger>
                                <SelectContent>
                                  {(categories as any[]).map((category: any) => {
                                    const platform = (platforms as any[]).find((p: any) => p.id === category.platformId);
                                    return (
                                      <SelectItem key={category.id} value={category.id.toString()}>
                                        <div className="flex items-center space-x-2">
                                          {platform && <i className={`${platform.icon} text-sm`}></i>}
                                          <span>{platform?.name} - {category.name}</span>
                                        </div>
                                      </SelectItem>
                                    );
                                  })}
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">
                              Description (Optional)
                            </label>
                            <Textarea
                              value={newService.description}
                              onChange={(e) => setNewService({...newService, description: e.target.value})}
                              placeholder="Description of this service..."
                              className="bg-gray-600 border-gray-500 text-white"
                              rows={3}
                            />
                          </div>

                          <div className="grid md:grid-cols-3 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-300 mb-2">
                                Price per 1000
                              </label>
                              <Input
                                type="number"
                                step="0.01"
                                value={newService.pricePerThousand}
                                onChange={(e) => setNewService({...newService, pricePerThousand: e.target.value})}
                                placeholder="10.00"
                                className="bg-gray-600 border-gray-500 text-white"
                                required
                              />
                            </div>
                            
                            <div>
                              <label className="block text-sm font-medium text-gray-300 mb-2">
                                Minimum Quantity
                              </label>
                              <Input
                                type="number"
                                value={newService.minQuantity}
                                onChange={(e) => setNewService({...newService, minQuantity: e.target.value})}
                                placeholder="100"
                                className="bg-gray-600 border-gray-500 text-white"
                                required
                              />
                            </div>
                            
                            <div>
                              <label className="block text-sm font-medium text-gray-300 mb-2">
                                Maximum Quantity
                              </label>
                              <Input
                                type="number"
                                value={newService.maxQuantity}
                                onChange={(e) => setNewService({...newService, maxQuantity: e.target.value})}
                                placeholder="10000"
                                className="bg-gray-600 border-gray-500 text-white"
                                required
                              />
                            </div>
                          </div>
                          
                          <div className="flex justify-end space-x-2">
                            <Button type="button" variant="outline" onClick={resetServiceForm}>
                              Cancel
                            </Button>
                            <Button 
                              type="submit" 
                              className="bg-blue-600 hover:bg-blue-700"
                              disabled={createServiceMutation.isPending || updateServiceMutation.isPending}
                            >
                              {editingService ? 'Update' : 'Create'} Service
                            </Button>
                          </div>
                        </form>
                      </CardContent>
                    </Card>
                  )}

                  <div className="space-y-4">
                    {(services as any[]).map((service: any) => {
                      const category = (categories as any[]).find((c: any) => c.id === service.categoryId);
                      const platform = category ? (platforms as any[]).find((p: any) => p.id === category.platformId) : null;
                      return (
                        <div key={service.id} className="bg-gray-700 rounded-lg p-4 border border-gray-600">
                          <div className="flex flex-col lg:flex-row lg:items-center justify-between">
                            <div className="flex-1">
                              <div className="flex items-center space-x-3 mb-2">
                                {platform && (
                                  <div className={`w-8 h-8 ${platform.color} rounded-lg flex items-center justify-center`}>
                                    <i className={`${platform.icon} text-white text-sm`}></i>
                                  </div>
                                )}
                                <div>
                                  <h4 className="text-lg font-semibold text-white">{service.name}</h4>
                                  <p className="text-sm text-gray-400">
                                    {platform?.name || 'Unknown'} - {category?.name || 'Unknown Category'}
                                  </p>
                                </div>
                              </div>
                              {service.description && (
                                <p className="text-sm text-gray-400 mb-2">{service.description}</p>
                              )}
                              <div className="flex items-center space-x-4 text-sm text-gray-300">
                                <span>Rate: {formatCurrency(service.pricePerThousand)}/1000</span>
                                <span>•</span>
                                <span>Min: {service.minQuantity}</span>
                                <span>•</span>
                                <span>Max: {service.maxQuantity}</span>
                              </div>
                            </div>
                            <div className="flex items-center space-x-2 mt-4 lg:mt-0">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleEditService(service)}
                              >
                                Edit
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleDeleteService(service.id)}
                                disabled={deleteServiceMutation.isPending}
                              >
                                Delete
                              </Button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                    
                    {(services as any[]).length === 0 && (
                      <div className="text-center py-8">
                        <p className="text-gray-400 mb-4">No services found</p>
                        <Button onClick={() => setShowServiceForm(true)} className="bg-blue-600 hover:bg-blue-700">
                          Add First Service
                        </Button>
                      </div>
                    )}
                  </div>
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
