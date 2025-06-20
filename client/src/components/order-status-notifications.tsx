import { useEffect, useState } from 'react';
import { useToast } from "@/hooks/use-toast";
import { Bell, Package, CreditCard, AlertCircle } from 'lucide-react';
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from '@tanstack/react-query';

interface Notification {
  id: string;
  type: 'new_order' | 'new_fund_request' | 'order_update' | 'fund_request_update';
  message: string;
  data: any;
  timestamp: string;
  read: boolean;
}

export default function OrderStatusNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [socket, setSocket] = useState<WebSocket | null>(null);
  const { toast } = useToast();

  // Get current user to check if admin
  const { data: user } = useQuery({
    queryKey: ['/api/auth/me'],
  });

  const isAdmin = (user as any)?.isAdmin;

  useEffect(() => {
    if (!isAdmin) return;

    // WebSocket connection for admin notifications
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    
    const ws = new WebSocket(wsUrl);
    
    ws.onopen = () => {
      console.log('WebSocket connected for admin notifications');
      setIsConnected(true);
      setSocket(ws);
      
      // Get token from localStorage and authenticate
      const token = localStorage.getItem('auth_token');
      if (token) {
        ws.send(JSON.stringify({
          type: 'auth',
          token: token
        }));
      } else {
        console.error('No authentication token found');
        setIsConnected(false);
      }
    };

    ws.onmessage = (event) => {
      try {
        const notification = JSON.parse(event.data);
        
        // Add notification to list
        const newNotification: Notification = {
          id: Date.now().toString(),
          ...notification,
          timestamp: notification.timestamp || new Date().toISOString(),
          read: false
        };
        
        setNotifications(prev => [newNotification, ...prev.slice(0, 9)]); // Keep last 10
        
        // Show toast notification
        toast({
          title: getNotificationTitle(notification.type),
          description: notification.message,
          duration: 5000,
        });

        // Browser notification if permission granted
        if (Notification.permission === 'granted') {
          new Notification(getNotificationTitle(notification.type), {
            body: notification.message,
            icon: '/favicon.svg'
          });
        }
        
      } catch (error) {
        console.error('Error parsing WebSocket message:', error);
      }
    };

    ws.onclose = () => {
      console.log('WebSocket disconnected');
      setIsConnected(false);
      setSocket(null);
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
      setIsConnected(false);
    };

    return () => {
      ws.close();
    };
  }, [isAdmin, user, toast]);

  // Request notification permission
  useEffect(() => {
    if (isAdmin && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, [isAdmin]);

  const getNotificationTitle = (type: string) => {
    switch (type) {
      case 'new_order': return '🛒 New Order Received';
      case 'new_fund_request': return '💰 New Fund Request';
      case 'order_update': return '📦 Order Updated';
      case 'fund_request_update': return '💳 Fund Request Updated';
      default: return '🔔 New Notification';
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'new_order': return <Package className="w-4 h-4 text-blue-600" />;
      case 'new_fund_request': return <CreditCard className="w-4 h-4 text-green-600" />;
      case 'order_update': return <Package className="w-4 h-4 text-orange-600" />;
      case 'fund_request_update': return <CreditCard className="w-4 h-4 text-purple-600" />;
      default: return <Bell className="w-4 h-4 text-gray-600" />;
    }
  };

  const markAsRead = (id: string) => {
    setNotifications(prev => 
      prev.map(notification => 
        notification.id === id 
          ? { ...notification, read: true }
          : notification
      )
    );
  };

  const clearAll = () => {
    setNotifications([]);
  };

  if (!isAdmin) {
    return null;
  }

  return (
    <Card className="shadow-2xl border-0 bg-white hover:shadow-purple-500/20 transition-all duration-500 rounded-2xl relative overflow-hidden">
      {/* 3D Border Effect */}
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-purple-500/20 via-blue-500/20 to-cyan-500/20 p-[1px]">
        <div className="absolute inset-[1px] rounded-2xl bg-white"></div>
      </div>
      
      <CardHeader className="relative z-10">
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2 text-xl font-bold bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent">
            <Bell className="w-5 h-5 text-purple-600" />
            Real-time Notifications
          </span>
          <div className="flex items-center gap-2">
            <Badge variant={isConnected ? "default" : "destructive"} className="text-xs">
              {isConnected ? "Connected" : "Disconnected"}
            </Badge>
            {notifications.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={clearAll}
                className="text-xs bg-white hover:bg-purple-50 border-purple-200 hover:border-purple-300 rounded-xl shadow-lg hover:shadow-purple-500/20 transition-all duration-300"
              >
                Clear All
              </Button>
            )}
          </div>
        </CardTitle>
        <CardDescription className="text-purple-700">
          Live updates for new orders and fund requests
        </CardDescription>
      </CardHeader>

      <CardContent className="relative z-10">
        {!isConnected && (
          <div className="flex items-center gap-2 p-4 bg-orange-50 rounded-xl border border-orange-200 mb-4">
            <AlertCircle className="w-4 h-4 text-orange-600" />
            <span className="text-sm text-orange-700">
              Connecting to notification service...
            </span>
          </div>
        )}

        {notifications.length === 0 ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-gradient-to-br from-purple-100 to-blue-100 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
              <Bell className="w-8 h-8 text-purple-500" />
            </div>
            <p className="text-purple-700 font-medium">No new notifications</p>
            <p className="text-sm text-purple-600 mt-1">New orders and fund requests will appear here</p>
          </div>
        ) : (
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {notifications.map((notification) => (
              <div
                key={notification.id}
                className={`p-3 rounded-xl border transition-all duration-300 cursor-pointer hover:shadow-lg ${
                  notification.read
                    ? 'bg-gray-50 border-gray-200 opacity-75'
                    : 'bg-gradient-to-r from-purple-50 to-blue-50 border-purple-200 shadow-md hover:shadow-purple-500/20'
                }`}
                onClick={() => markAsRead(notification.id)}
              >
                <div className="flex items-start gap-3">
                  {getNotificationIcon(notification.type)}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-purple-800">
                      {notification.message}
                    </p>
                    {notification.data && (
                      <div className="mt-1 text-xs text-purple-600">
                        {notification.type === 'new_order' && notification.data.serviceName && (
                          <span>Service: {notification.data.serviceName}</span>
                        )}
                        {notification.type === 'new_fund_request' && notification.data.amount && (
                          <span>Amount: ₹{notification.data.amount}</span>
                        )}
                      </div>
                    )}
                    <p className="text-xs text-purple-500 mt-1">
                      {new Date(notification.timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                  {!notification.read && (
                    <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 mt-1"></div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}