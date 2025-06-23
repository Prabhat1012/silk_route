import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { formatCurrency, formatCurrencyLarge } from '@/lib/utils';
import { apiRequest } from '@/lib/queryClient';
import { useIsMobile } from '@/hooks/use-mobile';
import { 
  Users, 
  ShoppingCart, 
  DollarSign, 
  Activity,
  CreditCard,
  Settings,
  Plus,
  Save,
  ChevronDown,
  MessageCircle,
  Bell,
  Percent
} from 'lucide-react';

// Import enhanced components
import EnhancedUserManagement from './enhanced-user-management';
import OrderManagement from './order-management';
import RefundManagement from './refund-management';
import EnhancedFundRequests from './enhanced-fund-requests';
import EnhancedSupportTickets from './enhanced-support-tickets';
import AdminManagement from './admin-management';
import { DiscountManagement } from './discount-management';
import PushNotificationTest from './push-notification-test';

export default function EnhancedDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const isMobile = useIsMobile();

  // Active tab state - default to notifications for admin setup
  const [activeTab, setActiveTab] = useState('notifications');

  // Define tabs configuration
  const tabs = [
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'payment', label: 'Payment Settings', icon: CreditCard },
    { id: 'categories', label: 'Categories', icon: Settings },
    { id: 'services', label: 'Services', icon: Settings },
    { id: 'discounts', label: 'Discounts', icon: Percent },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'orders', label: 'Orders', icon: ShoppingCart },
    { id: 'fund-requests', label: 'Fund Requests', icon: DollarSign },
    { id: 'support', label: 'Support', icon: MessageCircle },
    { id: 'admins', label: 'Admins', icon: Users }
  ];

  // Payment form states
  const [paymentFormData, setPaymentFormData] = useState({
    qrCodeImage: '',
    paymentInstructions: '',
    upiId: ''
  });

  // Initialize form with current settings
  const [isFormInitialized, setIsFormInitialized] = useState(false);

  // Tab configuration
  const tabConfig = [
    { id: 'payment', label: 'Payment Settings', icon: CreditCard },
    { id: 'notifications', label: 'Push Notifications', icon: Bell },
    { id: 'fund-requests', label: 'Fund Requests', icon: DollarSign },
    { id: 'categories', label: 'Categories', icon: Plus },
    { id: 'services', label: 'Services', icon: Settings },
    { id: 'discounts', label: 'Discounts', icon: Percent },
    { id: 'users', label: 'User Management', icon: Users },
    { id: 'orders', label: 'Order Management', icon: ShoppingCart },
    { id: 'support', label: 'Support Tickets', icon: MessageCircle },
    { id: 'admins', label: 'Admin Management', icon: Activity }
  ];

  // Category form states
  const [categoryFormData, setCategoryFormData] = useState({
    platformId: '',
    name: '',
    description: ''
  });

  // Service form states
  const [serviceFormData, setServiceFormData] = useState({
    categoryId: '',
    name: '',
    description: '',
    pricePerThousand: '',
    minQuantity: '',
    maxQuantity: '',
    isInstantStart: false
  });

  // Deletion confirmation states
  const [deletionTarget, setDeletionTarget] = useState<{type: 'category' | 'service', id: number, name: string} | null>(null);

  // Handle deletion function
  const handleDelete = async () => {
    if (!deletionTarget) return;
    
    try {
      if (deletionTarget.type === 'category') {
        await apiRequest('DELETE', `/api/service-categories/${deletionTarget.id}`);
        queryClient.invalidateQueries({ queryKey: ['/api/service-categories'] });
        queryClient.invalidateQueries({ queryKey: ['/api/services'] });
        queryClient.refetchQueries({ queryKey: ['/api/service-categories'] });
        queryClient.refetchQueries({ queryKey: ['/api/services'] });
        toast({ title: "Category deleted successfully" });
      } else {
        await apiRequest('DELETE', `/api/services/${deletionTarget.id}`);
        queryClient.invalidateQueries({ queryKey: ['/api/services'] });
        queryClient.refetchQueries({ queryKey: ['/api/services'] });
        toast({ title: "Service deleted successfully" });
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to delete item",
        variant: "destructive"
      });
    } finally {
      setDeletionTarget(null);
    }
  };

  // Fetch admin stats
  const { data: stats } = useQuery({
    queryKey: ['/api/admin/stats'],
  });

  // Fetch platforms
  const { data: platforms = [] } = useQuery({
    queryKey: ['/api/platforms'],
  });

  // Fetch categories
  const { data: categories = [] } = useQuery({
    queryKey: ['/api/service-categories'],
  });

  // Fetch services
  const { data: services = [] } = useQuery({
    queryKey: ['/api/services'],
  });

  // Fetch payment settings
  const { data: paymentSettings } = useQuery({
    queryKey: ['/api/payment-settings'],
  });

  // Load payment settings into form when data is available
  useEffect(() => {
    if (paymentSettings) {
      setPaymentFormData({
        qrCodeImage: (paymentSettings as any).qrCodeImage || '',
        paymentInstructions: (paymentSettings as any).paymentInstructions || '',
        upiId: (paymentSettings as any).upiId || ''
      });
      if (!isFormInitialized) {
        setIsFormInitialized(true);
      }
    }
  }, [paymentSettings]);

  // Payment settings mutation
  const updatePaymentMutation = useMutation({
    mutationFn: async (data: any) => {
      try {
        console.log('Updating payment settings with data:', data);
        const response = await apiRequest('PUT', '/api/payment-settings', data);
        const result = await response.json();
        console.log('Payment settings update response:', result);
        return result;
      } catch (error) {
        console.error('API request failed:', error);
        throw error;
      }
    },
    onSuccess: (data) => {
      console.log('Payment settings update successful:', data);
      toast({
        title: "Success",
        description: "Payment settings updated successfully"
      });
      // Invalidate both admin and customer-facing payment settings queries
      queryClient.invalidateQueries({ queryKey: ['/api/payment-settings'] });
      // Force refetch to ensure immediate UI update
      queryClient.refetchQueries({ queryKey: ['/api/payment-settings'] });
    },
    onError: (error: any) => {
      console.error('Payment settings update error:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to update payment settings",
        variant: "destructive"
      });
    }
  });

  // Category creation mutation
  const createCategoryMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest('POST', '/api/service-categories', data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Category created successfully"
      });
      setCategoryFormData({ platformId: '', name: '', description: '' });
      queryClient.invalidateQueries({ queryKey: ['/api/service-categories'] });
      queryClient.refetchQueries({ queryKey: ['/api/service-categories'] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create category",
        variant: "destructive"
      });
    }
  });

  // Service creation mutation
  const createServiceMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest('POST', '/api/services', data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Service created successfully"
      });
      setServiceFormData({
        categoryId: '',
        name: '',
        description: '',
        pricePerThousand: '',
        minQuantity: '',
        maxQuantity: '',
        isInstantStart: false
      });
      queryClient.invalidateQueries({ queryKey: ['/api/services'] });
      queryClient.refetchQueries({ queryKey: ['/api/services'] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create service",
        variant: "destructive"
      });
    }
  });

  // Form submit handlers
  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Submitting payment form with data:', paymentFormData);
    updatePaymentMutation.mutate(paymentFormData);
  };

  const handleCategorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryFormData.platformId || !categoryFormData.name) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive"
      });
      return;
    }
    createCategoryMutation.mutate({
      platformId: parseInt(categoryFormData.platformId),
      name: categoryFormData.name,
      description: categoryFormData.description
    });
  };

  const handleServiceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!serviceFormData.categoryId || !serviceFormData.name || !serviceFormData.pricePerThousand) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive"
      });
      return;
    }
    createServiceMutation.mutate({
      categoryId: parseInt(serviceFormData.categoryId),
      name: serviceFormData.name,
      description: serviceFormData.description,
      pricePerThousand: serviceFormData.pricePerThousand,
      minQuantity: parseInt(serviceFormData.minQuantity) || 1,
      maxQuantity: parseInt(serviceFormData.maxQuantity) || 10000,
      isInstantStart: serviceFormData.isInstantStart
    });
  };

  if (!user?.isAdmin) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <h2 className="text-2xl font-bold mb-2">Access Denied</h2>
            <p className="text-muted-foreground">You don't have permission to access the admin dashboard.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="border-b border-gray-700 pb-6">
          <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            Admin Dashboard
          </h1>
          <p className="text-gray-400 mt-2 text-sm sm:text-base">
            Comprehensive control panel for your social media service marketplace
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-6">
          <Card className="bg-gradient-to-br from-blue-600 to-blue-700 border-blue-500 text-white">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100 text-xs sm:text-sm font-medium">Total Orders</p>
                  <p className="text-2xl sm:text-3xl font-bold">{(stats as any)?.totalOrders || 0}</p>
                </div>
                <div className="bg-blue-500/20 p-2 sm:p-3 rounded-full">
                  <ShoppingCart className="w-6 h-6 sm:w-8 sm:h-8" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-amber-600 to-amber-700 border-amber-500 text-white">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-amber-100 text-xs sm:text-sm font-medium">Pending Orders</p>
                  <p className="text-2xl sm:text-3xl font-bold">{(stats as any)?.pendingOrders || 0}</p>
                </div>
                <div className="bg-amber-500/20 p-2 sm:p-3 rounded-full">
                  <Activity className="w-6 h-6 sm:w-8 sm:h-8" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-600 to-green-700 border-green-500 text-white">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-100 text-xs sm:text-sm font-medium">Revenue</p>
                  <p className="text-xl sm:text-2xl lg:text-3xl font-bold">{formatCurrencyLarge((stats as any)?.revenue || '0')}</p>
                </div>
                <div className="bg-green-500/20 p-2 sm:p-3 rounded-full">
                  <DollarSign className="w-6 h-6 sm:w-8 sm:h-8" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-600 to-purple-700 border-purple-500 text-white">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-100 text-xs sm:text-sm font-medium">Active Users</p>
                  <p className="text-2xl sm:text-3xl font-bold">{(stats as any)?.activeUsers || 0}</p>
                </div>
                <div className="bg-purple-500/20 p-2 sm:p-3 rounded-full">
                  <Users className="w-6 h-6 sm:w-8 sm:h-8" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-600 to-orange-700 border-orange-500 text-white">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-orange-100 text-xs sm:text-sm font-medium">Active Services</p>
                  <p className="text-2xl sm:text-3xl font-bold">{(stats as any)?.activeServices || 0}</p>
                </div>
                <div className="bg-orange-500/20 p-2 sm:p-3 rounded-full">
                  <Settings className="w-6 h-6 sm:w-8 sm:h-8" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Navigation Tabs */}
        <div className="border-b border-gray-700">
          {isMobile ? (
            <Select value={activeTab} onValueChange={setActiveTab}>
              <SelectTrigger className="w-full bg-gray-800 border-gray-600 text-white">
                <SelectValue placeholder="Select a tab">
                  {tabs.find(tab => tab.id === activeTab)?.label}
                </SelectValue>
              </SelectTrigger>
              <SelectContent className="bg-gray-800 border-gray-600">
                {tabs.map((tab) => {
                  const IconComponent = tab.icon;
                  return (
                    <SelectItem key={tab.id} value={tab.id} className="text-white">
                      <div className="flex items-center gap-2">
                        <IconComponent className="w-4 h-4" />
                        {tab.label}
                      </div>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          ) : (
            <div className="flex overflow-x-auto scrollbar-hide">
              {tabs.map((tab) => {
                const IconComponent = tab.icon;
                return (
                  <Button
                    key={tab.id}
                    variant={activeTab === tab.id ? "default" : "ghost"}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2 text-xs lg:text-sm px-3 lg:px-4 h-auto py-3 rounded-none border-b-2 ${
                      activeTab === tab.id 
                        ? "border-blue-500 bg-blue-600/10 text-blue-400" 
                        : "border-transparent text-gray-400 hover:text-white hover:bg-gray-800"
                    }`}
                  >
                    <IconComponent className="w-3 h-3 lg:w-4 lg:h-4" />
                    <span className="hidden sm:inline whitespace-nowrap">{tab.label}</span>
                  </Button>
                );
              })}
            </div>
          )}
        </div>

        {/* Tab Content */}
        <div className="space-y-6">

        {/* Tab Content */}
        {activeTab === 'payment' && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="w-5 h-5" />
                Payment Settings
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handlePaymentSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="qrCodeImage">QR Code Image URL</Label>
                  <Input
                    id="qrCodeImage"
                    type="url"
                    placeholder="https://example.com/qr-code.png"
                    value={paymentFormData.qrCodeImage}
                    onChange={(e) => setPaymentFormData(prev => ({ ...prev, qrCodeImage: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="upiId">UPI ID</Label>
                  <Input
                    id="upiId"
                    type="text"
                    placeholder="yourname@paytm"
                    value={paymentFormData.upiId}
                    onChange={(e) => setPaymentFormData(prev => ({ ...prev, upiId: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="paymentInstructions">Payment Instructions</Label>
                  <Textarea
                    id="paymentInstructions"
                    placeholder="Enter payment instructions for customers..."
                    rows={6}
                    value={paymentFormData.paymentInstructions}
                    onChange={(e) => setPaymentFormData(prev => ({ ...prev, paymentInstructions: e.target.value }))}
                  />
                </div>
                <Button 
                  type="submit" 
                  disabled={updatePaymentMutation.isPending}
                  className="flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  {updatePaymentMutation.isPending ? 'Updating...' : 'Update Payment Settings'}
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        {activeTab === 'notifications' && (
          <PushNotificationTest />
        )}

        {activeTab === 'fund-requests' && (
          <FundRequestsManagement />
        )}

        {activeTab === 'categories' && (
          <div className="space-y-6">
            {/* Add New Category */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plus className="w-5 h-5" />
                  Add New Category
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCategorySubmit} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="platform">Platform *</Label>
                    <Select
                      value={categoryFormData.platformId}
                      onValueChange={(value) => setCategoryFormData(prev => ({ ...prev, platformId: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select a platform" />
                      </SelectTrigger>
                      <SelectContent>
                        {(platforms as any[]).map((platform: any) => (
                          <SelectItem key={platform.id} value={platform.id.toString()}>
                            {platform.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="categoryName">Category Name *</Label>
                    <Input
                      id="categoryName"
                      placeholder="e.g., Likes & Followers"
                      value={categoryFormData.name}
                      onChange={(e) => setCategoryFormData(prev => ({ ...prev, name: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="categoryDescription">Description</Label>
                    <Textarea
                      id="categoryDescription"
                      placeholder="Brief description of this category..."
                      value={categoryFormData.description}
                      onChange={(e) => setCategoryFormData(prev => ({ ...prev, description: e.target.value }))}
                    />
                  </div>
                  <Button 
                    type="submit" 
                    disabled={createCategoryMutation.isPending}
                    className="flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    {createCategoryMutation.isPending ? 'Creating...' : 'Create Category'}
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Existing Categories */}
            <Card>
              <CardHeader>
                <CardTitle>Existing Categories</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {(categories as any[]).map((category: any) => {
                    const platform = (platforms as any[]).find((p: any) => p.id === category.platformId);
                    return (
                      <div key={category.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-3">
                          {platform && (
                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${platform.color}`}>
                              <i className={`${platform.icon} text-white text-lg`}></i>
                            </div>
                          )}
                          <div>
                            <h4 className="font-medium">{category.name}</h4>
                            <p className="text-sm text-muted-foreground">{category.description}</p>
                            <p className="text-xs text-muted-foreground">
                              Platform: {platform?.name}
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setCategoryFormData({
                                platformId: category.platformId.toString(),
                                name: category.name,
                                description: category.description || ''
                              });
                            }}
                          >
                            Edit
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setDeletionTarget({type: 'category', id: category.id, name: category.name})}
                              >
                                Delete
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete Category</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to delete the category "{category.name}"? This will permanently delete the category and ALL services within it. This action cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === 'services' && (
          <div className="space-y-6">
            {/* Add New Service */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="w-5 h-5" />
                  Add New Service
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleServiceSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="category">Category *</Label>
                      <Select
                        value={serviceFormData.categoryId}
                        onValueChange={(value) => setServiceFormData(prev => ({ ...prev, categoryId: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select a category" />
                        </SelectTrigger>
                        <SelectContent>
                          {(categories as any[]).map((category: any) => (
                            <SelectItem key={category.id} value={category.id.toString()}>
                              {category.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="serviceName">Service Name *</Label>
                      <Input
                        id="serviceName"
                        placeholder="e.g., Instagram Post Likes"
                        value={serviceFormData.name}
                        onChange={(e) => setServiceFormData(prev => ({ ...prev, name: e.target.value }))}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="serviceDescription">Description</Label>
                    <Textarea
                      id="serviceDescription"
                      placeholder="Detailed description of the service..."
                      value={serviceFormData.description}
                      onChange={(e) => setServiceFormData(prev => ({ ...prev, description: e.target.value }))}
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="pricePerThousand">Price per 1000 (₹) *</Label>
                      <Input
                        id="pricePerThousand"
                        type="number"
                        step="0.01"
                        placeholder="10.00"
                        value={serviceFormData.pricePerThousand}
                        onChange={(e) => setServiceFormData(prev => ({ ...prev, pricePerThousand: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="minQuantity">Min Quantity</Label>
                      <Input
                        id="minQuantity"
                        type="number"
                        placeholder="100"
                        value={serviceFormData.minQuantity}
                        onChange={(e) => setServiceFormData(prev => ({ ...prev, minQuantity: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="maxQuantity">Max Quantity</Label>
                      <Input
                        id="maxQuantity"
                        type="number"
                        placeholder="10000"
                        value={serviceFormData.maxQuantity}
                        onChange={(e) => setServiceFormData(prev => ({ ...prev, maxQuantity: e.target.value }))}
                      />
                    </div>
                  </div>
                  <Button 
                    type="submit" 
                    disabled={createServiceMutation.isPending}
                    className="flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    {createServiceMutation.isPending ? 'Creating...' : 'Create Service'}
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Existing Services */}
            <Card>
              <CardHeader>
                <CardTitle>Existing Services</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {(services as any[]).map((service: any) => {
                    const category = (categories as any[]).find((c: any) => c.id === service.categoryId);
                    const platform = (platforms as any[]).find((p: any) => p.id === category?.platformId);
                    return (
                      <div key={service.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-3">
                          {platform && (
                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${platform.color}`}>
                              <i className={`${platform.icon} text-white text-lg`}></i>
                            </div>
                          )}
                          <div>
                            <h4 className="font-medium">{service.name}</h4>
                            <p className="text-sm text-muted-foreground">{service.description}</p>
                            <div className="flex gap-4 text-xs text-muted-foreground mt-1">
                              <span>Price: ₹{service.pricePerThousand}/1000</span>
                              <span>Min: {service.minQuantity}</span>
                              <span>Max: {service.maxQuantity}</span>
                              <span>Category: {category?.name}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setServiceFormData({
                                categoryId: service.categoryId.toString(),
                                name: service.name,
                                description: service.description || '',
                                pricePerThousand: service.pricePerThousand,
                                minQuantity: service.minQuantity.toString(),
                                maxQuantity: service.maxQuantity.toString(),
                                isInstantStart: service.isInstantStart
                              });
                            }}
                          >
                            Edit
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setDeletionTarget({type: 'service', id: service.id, name: service.name})}
                              >
                                Delete
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete Service</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to delete the service "{service.name}"? This action cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === 'discounts' && (
          <DiscountManagement />
        )}

        {activeTab === 'users' && (
          <EnhancedUserManagement />
        )}

        {activeTab === 'notifications' && (
          <PushNotificationTest />
        )}

        {activeTab === 'orders' && (
          <OrderManagement />
        )}

        {activeTab === 'fund-requests' && (
          <EnhancedFundRequests />
        )}

        {activeTab === 'support' && (
          <EnhancedSupportTickets />
        )}

        {activeTab === 'admins' && (
          <AdminManagement />
        )}
        </div>
      </div>
    </div>
  );
}