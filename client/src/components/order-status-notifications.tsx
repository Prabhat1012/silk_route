import React, { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { Bell, CheckCircle, Clock, AlertCircle, XCircle } from 'lucide-react';

interface Order {
  id: number;
  status: string;
  progress: number;
  quantity: number;
  updatedAt: string;
  service?: {
    name: string;
  };
}

export default function OrderStatusNotifications() {
  const { toast } = useToast();
  const [lastChecked, setLastChecked] = useState<string>(() => {
    return localStorage.getItem('lastOrderCheck') || new Date().toISOString();
  });

  // Poll for order updates every 30 seconds
  const { data: orders = [] } = useQuery<Order[]>({
    queryKey: ['/api/orders'],
    refetchInterval: 30000,
    refetchIntervalInBackground: true,
  });

  useEffect(() => {
    if (orders.length === 0) return;

    const now = new Date().toISOString();
    const lastCheckTime = new Date(lastChecked);

    // Check for orders updated since last check
    const updatedOrders = orders.filter(order => {
      const orderUpdatedAt = new Date(order.updatedAt);
      return orderUpdatedAt > lastCheckTime;
    });

    // Show notifications for updated orders
    updatedOrders.forEach(order => {
      const getStatusIcon = (status: string) => {
        switch (status) {
          case 'completed':
            return '✅';
          case 'processing':
            return '⏳';
          case 'pending':
            return '🚀';
          case 'failed':
            return '❌';
          case 'refunded':
            return '💰';
          default:
            return '📦';
        }
      };

      const getStatusMessage = (status: string) => {
        switch (status) {
          case 'completed':
            return 'Order completed successfully!';
          case 'processing':
            return 'Order is now being processed';
          case 'pending':
            return 'Order is pending approval';
          case 'failed':
            return 'Order has failed';
          case 'refunded':
            return 'Order has been refunded';
          default:
            return 'Order status updated';
        }
      };

      const progressPercentage = Math.round(((order.progress || 0) / (order.quantity || 1)) * 100);

      toast({
        title: `${getStatusIcon(order.status)} ${getStatusMessage(order.status)}`,
        description: `${order.service?.name || 'Service'} - ${progressPercentage}% complete`,
        duration: 5000,
      });
    });

    // Update last checked time
    setLastChecked(now);
    localStorage.setItem('lastOrderCheck', now);
  }, [orders, lastChecked, toast]);

  return null; // This component only handles notifications
}