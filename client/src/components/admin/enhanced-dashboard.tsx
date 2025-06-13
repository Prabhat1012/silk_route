import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { formatCurrency, formatCurrencyLarge } from '@/lib/utils';
import { apiRequest } from '@/lib/queryClient';
import { 
  Users, 
  ShoppingCart, 
  DollarSign, 
  Activity,
  CreditCard,
  Settings,
  Plus,
  Save
} from 'lucide-react';

// Import enhanced components
import EnhancedUserManagement from './enhanced-user-management';
import OrderManagement from './order-management';
import RefundManagement from './refund-management';
import FundRequestsManagement from './fund-requests-management';
import AdminManagement from './admin-management';

export default function EnhancedDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Payment form states
  const [paymentFormData, setPaymentFormData] = useState({
    qrCodeImage: '',
    paymentInstructions: '',
    upiId: ''
  });

  // Initialize form with current settings
  const [isFormInitialized, setIsFormInitialized] = useState(false);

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

  // Active section state
  const [activeSection, setActiveSection] = useState<string | null>(null);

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

  // Fetch payment settings
  const { data: paymentSettings } = useQuery({
    queryKey: ['/api/payment-settings'],
  });

  // Load payment settings into form when data is available
  useEffect(() => {
    if (paymentSettings && !isFormInitialized) {
      setPaymentFormData({
        qrCodeImage: (paymentSettings as any).qrCodeImage || '',
        paymentInstructions: (paymentSettings as any).paymentInstructions || '',
        upiId: (paymentSettings as any).upiId || ''
      });
      setIsFormInitialized(true);
    }
  }, [paymentSettings, isFormInitialized]);

  // Payment settings mutation
  const updatePaymentMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest('PUT', '/api/admin/payment-settings', data);
    },
    onSuccess: () => {
      toast({ title: "Payment settings updated successfully!" });
      queryClient.invalidateQueries({ queryKey: ['/api/payment-settings'] });
    },
    onError: () => {
      toast({ title: "Failed to update payment settings", variant: "destructive" });
    }
  });

  // Category creation mutation
  const createCategoryMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest('POST', '/api/service-categories', data);
    },
    onSuccess: () => {
      toast({ title: "Category created successfully!" });
      queryClient.invalidateQueries({ queryKey: ['/api/service-categories'] });
      setCategoryFormData({ platformId: '', name: '', description: '' });
    },
    onError: () => {
      toast({ title: "Failed to create category", variant: "destructive" });
    }
  });

  // Service creation mutation
  const createServiceMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest('POST', '/api/services', data);
    },
    onSuccess: () => {
      toast({ title: "Service created successfully!" });
      queryClient.invalidateQueries({ queryKey: ['/api/services'] });
      setServiceFormData({
        categoryId: '',
        name: '',
        description: '',
        pricePerThousand: '',
        minQuantity: '',
        maxQuantity: '',
        isInstantStart: false
      });
    },
    onError: () => {
      toast({ title: "Failed to create service", variant: "destructive" });
    }
  });

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updatePaymentMutation.mutate(paymentFormData);
  };

  const handleCategorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryFormData.platformId || !categoryFormData.name) {
      toast({ title: "Please fill all required fields", variant: "destructive" });
      return;
    }
    createCategoryMutation.mutate({
      ...categoryFormData,
      platformId: parseInt(categoryFormData.platformId)
    });
  };

  const handleServiceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!serviceFormData.categoryId || !serviceFormData.name || !serviceFormData.pricePerThousand) {
      toast({ title: "Please fill all required fields", variant: "destructive" });
      return;
    }
    createServiceMutation.mutate({
      ...serviceFormData,
      categoryId: parseInt(serviceFormData.categoryId),
      pricePerThousand: serviceFormData.pricePerThousand,
      minQuantity: parseInt(serviceFormData.minQuantity) || 100,
      maxQuantity: parseInt(serviceFormData.maxQuantity) || 10000
    });
  };

  return (
    <div className="space-y-8">
      {/* Administration Panel Header */}
      <Card className="bg-gradient-to-r from-purple-600 to-blue-600 border-purple-500">
        <CardHeader>
          <CardTitle className="text-white text-2xl font-bold flex items-center gap-3">
            <Settings className="w-8 h-8" />
            Administration Panel
          </CardTitle>
        </CardHeader>
      </Card>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-blue-600 to-blue-700 border-blue-500 text-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm font-medium">Total Orders</p>
                <p className="text-3xl font-bold">{(stats as any)?.totalOrders || 0}</p>
              </div>
              <div className="bg-blue-500/20 p-3 rounded-full">
                <ShoppingCart className="w-8 h-8" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-600 to-green-700 border-green-500 text-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm font-medium">Revenue</p>
                <p className="text-3xl font-bold">{formatCurrencyLarge((stats as any)?.revenue || '0')}</p>
              </div>
              <div className="bg-green-500/20 p-3 rounded-full">
                <DollarSign className="w-8 h-8" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-600 to-purple-700 border-purple-500 text-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100 text-sm font-medium">Active Users</p>
                <p className="text-3xl font-bold">{(stats as any)?.activeUsers || 0}</p>
              </div>
              <div className="bg-purple-500/20 p-3 rounded-full">
                <Users className="w-8 h-8" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-600 to-orange-700 border-orange-500 text-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-100 text-sm font-medium">Active Services</p>
                <p className="text-3xl font-bold">{(stats as any)?.activeServices || 0}</p>
              </div>
              <div className="bg-orange-500/20 p-3 rounded-full">
                <Settings className="w-8 h-8" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Management Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {/* Payment Settings Card */}
        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setActiveSection('payment')}>
          <CardContent className="p-6 text-center">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CreditCard className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="font-semibold text-lg mb-2">Payment Settings</h3>
            <p className="text-gray-600 text-sm">Configure payment methods and QR codes</p>
          </CardContent>
        </Card>

        {/* Fund Requests Card */}
        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setActiveSection('fund-requests')}>
          <CardContent className="p-6 text-center">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <DollarSign className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="font-semibold text-lg mb-2">Fund Requests</h3>
            <p className="text-gray-600 text-sm">Approve or reject user fund requests</p>
          </CardContent>
        </Card>

        {/* Categories Card */}
        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setActiveSection('categories')}>
          <CardContent className="p-6 text-center">
            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Plus className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="font-semibold text-lg mb-2">Categories</h3>
            <p className="text-gray-600 text-sm">Manage service categories</p>
          </CardContent>
        </Card>

        {/* Services Card */}
        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setActiveSection('services')}>
          <CardContent className="p-6 text-center">
            <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Settings className="w-6 h-6 text-orange-600" />
            </div>
            <h3 className="font-semibold text-lg mb-2">Services</h3>
            <p className="text-gray-600 text-sm">Add and manage services</p>
          </CardContent>
        </Card>

        {/* User Management Card */}
        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setActiveSection('users')}>
          <CardContent className="p-6 text-center">
            <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Users className="w-6 h-6 text-indigo-600" />
            </div>
            <h3 className="font-semibold text-lg mb-2">User Management</h3>
            <p className="text-gray-600 text-sm">Manage users and their accounts</p>
          </CardContent>
        </Card>

        {/* Order Management Card */}
        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setActiveSection('orders')}>
          <CardContent className="p-6 text-center">
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <ShoppingCart className="w-6 h-6 text-red-600" />
            </div>
            <h3 className="font-semibold text-lg mb-2">Order Management</h3>
            <p className="text-gray-600 text-sm">Track and manage orders</p>
          </CardContent>
        </Card>

        {/* Admin Management Card */}
        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setActiveSection('admins')}>
          <CardContent className="p-6 text-center">
            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Activity className="w-6 h-6 text-gray-600" />
            </div>
            <h3 className="font-semibold text-lg mb-2">Admin Management</h3>
            <p className="text-gray-600 text-sm">Create and manage admin users</p>
          </CardContent>
        </Card>
      </div>

      {/* Back Button */}
      {activeSection && (
        <div className="mb-6">
          <Button 
            variant="outline" 
            onClick={() => setActiveSection(null)}
            className="flex items-center gap-2"
          >
            ← Back to Dashboard
          </Button>
        </div>
      )}

      {/* Conditional Section Rendering */}
      {activeSection === 'payment' && (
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
        </TabsContent>

        {/* Fund Requests Management Tab */}
        <TabsContent value="fund-requests">
          <FundRequestsManagement />
        </TabsContent>

        {/* Category Management Tab */}
        <TabsContent value="categories">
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
                    placeholder="e.g., Instagram Likes"
                    value={categoryFormData.name}
                    onChange={(e) => setCategoryFormData(prev => ({ ...prev, name: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="categoryDescription">Description</Label>
                  <Textarea
                    id="categoryDescription"
                    placeholder="Enter category description..."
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
        </TabsContent>

        {/* Service Management Tab */}
        <TabsContent value="services">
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
                    placeholder="Enter service description..."
                    value={serviceFormData.description}
                    onChange={(e) => setServiceFormData(prev => ({ ...prev, description: e.target.value }))}
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="pricePerThousand">Price per 1000 *</Label>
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
        </TabsContent>

        {/* User Management Tab */}
        <TabsContent value="users">
          <EnhancedUserManagement />
        </TabsContent>

        {/* Order Management Tab */}
        <TabsContent value="orders">
          <OrderManagement />
        </TabsContent>

        {/* Admin Management Tab */}
        <TabsContent value="admins">
          <AdminManagement />
        </TabsContent>
      </Tabs>
    </div>
  );
}