import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { formatCurrency, formatCurrencyLarge } from '@/lib/utils';
import { 
  Users, 
  ShoppingCart, 
  DollarSign, 
  TrendingUp, 
  Activity,
  CreditCard,
  Settings,
  BarChart3,
  PieChart,
  Calendar,
  Clock
} from 'lucide-react';

// Import enhanced components
import EnhancedUserManagement from './enhanced-user-management';
import OrderManagement from './order-management';
import RefundManagement from './refund-management';
import AnalyticsChart from './analytics-chart';

export default function EnhancedDashboard() {
  const { user } = useAuth();
  const [timeFilter, setTimeFilter] = useState('30');

  // Fetch admin stats
  const { data: stats } = useQuery({
    queryKey: ['/api/admin/stats'],
  });

  // Fetch analytics data
  const { data: revenueData = [] } = useQuery({
    queryKey: ['/api/admin/analytics/revenue', timeFilter],
  });

  const { data: orderData = [] } = useQuery({
    queryKey: ['/api/admin/analytics/orders', timeFilter],
  });

  const { data: serviceData = [] } = useQuery({
    queryKey: ['/api/admin/analytics/services'],
  });

  const { data: recentOrders = [] } = useQuery({
    queryKey: ['/api/admin/orders'],
  });

  const recentOrdersSlice = recentOrders.slice(0, 5);

  return (
    <div className="space-y-8">
      {/* Enhanced Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-blue-600 to-blue-700 border-blue-500 text-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm font-medium">Total Orders</p>
                <p className="text-3xl font-bold">{stats?.totalOrders || 0}</p>
                <p className="text-blue-200 text-sm flex items-center mt-1">
                  <TrendingUp className="w-4 h-4 mr-1" />
                  +12% this month
                </p>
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
                <p className="text-3xl font-bold">{formatCurrencyLarge(stats?.revenue || '0')}</p>
                <p className="text-green-200 text-sm flex items-center mt-1">
                  <TrendingUp className="w-4 h-4 mr-1" />
                  +8% this month
                </p>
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
                <p className="text-3xl font-bold">{stats?.activeUsers || 0}</p>
                <p className="text-purple-200 text-sm flex items-center mt-1">
                  <TrendingUp className="w-4 h-4 mr-1" />
                  +15% this month
                </p>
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
                <p className="text-3xl font-bold">{stats?.activeServices || 0}</p>
                <p className="text-orange-200 text-sm flex items-center mt-1">
                  <Activity className="w-4 h-4 mr-1" />
                  Services running
                </p>
              </div>
              <div className="bg-orange-500/20 p-3 rounded-full">
                <Settings className="w-8 h-8" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Analytics Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <AnalyticsChart
            type="revenue"
            data={revenueData}
            title="Revenue Analytics"
            description="Revenue trends over the selected period"
          />
        </div>
        <div>
          <AnalyticsChart
            type="services"
            data={serviceData}
            title="Popular Services"
            description="Most ordered services"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <AnalyticsChart
            type="orders"
            data={orderData}
            title="Order Analytics"
            description="Order trends over time"
          />
        </div>
        
        {/* Recent Activity */}
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Clock className="w-5 h-5" />
              Recent Orders
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentOrdersSlice.length === 0 ? (
                <p className="text-gray-400 text-center py-8">No recent orders</p>
              ) : (
                recentOrdersSlice.map((order: any) => (
                  <div key={order.id} className="flex items-center justify-between p-3 bg-gray-700 rounded-lg">
                    <div>
                      <p className="text-white font-medium">Order #{order.id}</p>
                      <p className="text-gray-400 text-sm">{order.user?.email}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-white font-bold">{formatCurrency(order.totalAmount)}</p>
                      <Badge 
                        variant="outline" 
                        className={
                          order.status === 'completed' ? 'border-green-500 text-green-500' :
                          order.status === 'processing' ? 'border-yellow-500 text-yellow-500' :
                          'border-gray-500 text-gray-500'
                        }
                      >
                        {order.status}
                      </Badge>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Management Tabs */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <BarChart3 className="w-6 h-6" />
            Administration Panel
          </CardTitle>
          <p className="text-gray-400">Comprehensive management tools for your platform</p>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="users" className="space-y-6">
            <TabsList className="bg-gray-700 border-gray-600 p-1 h-auto">
              <TabsTrigger value="users" className="flex items-center gap-2 data-[state=active]:bg-blue-600">
                <Users className="w-4 h-4" />
                User Management
              </TabsTrigger>
              <TabsTrigger value="orders" className="flex items-center gap-2 data-[state=active]:bg-green-600">
                <ShoppingCart className="w-4 h-4" />
                Order Management
              </TabsTrigger>
              <TabsTrigger value="refunds" className="flex items-center gap-2 data-[state=active]:bg-orange-600">
                <CreditCard className="w-4 h-4" />
                Refund Management
              </TabsTrigger>
              <TabsTrigger value="analytics" className="flex items-center gap-2 data-[state=active]:bg-purple-600">
                <PieChart className="w-4 h-4" />
                Analytics
              </TabsTrigger>
              <TabsTrigger value="settings" className="flex items-center gap-2 data-[state=active]:bg-gray-600">
                <Settings className="w-4 h-4" />
                Settings
              </TabsTrigger>
            </TabsList>

            <TabsContent value="users" className="space-y-6">
              <EnhancedUserManagement />
            </TabsContent>

            <TabsContent value="orders" className="space-y-6">
              <OrderManagement />
            </TabsContent>

            <TabsContent value="refunds" className="space-y-6">
              <RefundManagement />
            </TabsContent>

            <TabsContent value="analytics" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="bg-gray-700 border-gray-600">
                  <CardHeader>
                    <CardTitle className="text-white">Revenue Insights</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-300">Today's Revenue</span>
                        <span className="text-white font-bold">₹2,450</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-300">This Week</span>
                        <span className="text-white font-bold">₹18,750</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-300">This Month</span>
                        <span className="text-white font-bold">₹75,200</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-300">Average Order Value</span>
                        <span className="text-white font-bold">₹87.50</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gray-700 border-gray-600">
                  <CardHeader>
                    <CardTitle className="text-white">Platform Performance</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-300">Completion Rate</span>
                        <span className="text-green-400 font-bold">98.5%</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-300">Avg. Processing Time</span>
                        <span className="text-white font-bold">2.3 hours</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-300">Customer Satisfaction</span>
                        <span className="text-yellow-400 font-bold">4.8/5</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-300">Refund Rate</span>
                        <span className="text-red-400 font-bold">1.2%</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="settings" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="bg-gray-700 border-gray-600">
                  <CardHeader>
                    <CardTitle className="text-white">Platform Settings</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="text-white font-medium">Auto-approve orders</p>
                        <p className="text-gray-400 text-sm">Automatically approve orders under ₹100</p>
                      </div>
                      <Button variant="outline" size="sm">Configure</Button>
                    </div>
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="text-white font-medium">Email notifications</p>
                        <p className="text-gray-400 text-sm">Send order updates to customers</p>
                      </div>
                      <Button variant="outline" size="sm">Configure</Button>
                    </div>
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="text-white font-medium">Payment gateway</p>
                        <p className="text-gray-400 text-sm">Configure payment methods</p>
                      </div>
                      <Button variant="outline" size="sm">Configure</Button>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gray-700 border-gray-600">
                  <CardHeader>
                    <CardTitle className="text-white">Security Settings</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="text-white font-medium">Two-factor authentication</p>
                        <p className="text-gray-400 text-sm">Enable 2FA for admin accounts</p>
                      </div>
                      <Button variant="outline" size="sm">Enable</Button>
                    </div>
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="text-white font-medium">Session timeout</p>
                        <p className="text-gray-400 text-sm">Auto logout after inactivity</p>
                      </div>
                      <Button variant="outline" size="sm">Configure</Button>
                    </div>
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="text-white font-medium">Access logs</p>
                        <p className="text-gray-400 text-sm">Monitor admin access logs</p>
                      </div>
                      <Button variant="outline" size="sm">View</Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}