import webpush from 'web-push';
import { storage } from './storage';

// VAPID keys for push notifications
const VAPID_PUBLIC_KEY = 'BElboMuFmRtFZVw6oYkMLvU0S5P4ROm44hyuYfG0WWyAlMhG-s8GVVAqPneTKXVVkXz_5HMFOpU1Gtf7her9ljI';
const VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY || 'NKC05Qo7UiwF_ldbCIv2pph372kI99V9Inr6-goqsjU';

console.log('Push service initialized with VAPID keys');
console.log('Public key:', VAPID_PUBLIC_KEY.substring(0, 20) + '...');

// Configure web-push
webpush.setVapidDetails(
  'mailto:admin@silkroute.online',
  VAPID_PUBLIC_KEY,
  VAPID_PRIVATE_KEY
);

interface PushSubscription {
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
}

interface NotificationPayload {
  title: string;
  body: string;
  url?: string;
  tag?: string;
  id?: string;
}

// Store admin subscriptions (in production, store in database)
const adminSubscriptions = new Set<PushSubscription>();

export const pushService = {
  // Get VAPID public key for frontend
  getPublicKey(): string {
    return VAPID_PUBLIC_KEY;
  },

  // Add admin subscription
  addAdminSubscription(subscription: PushSubscription): void {
    // Check if subscription already exists
    const existingSubscription = Array.from(adminSubscriptions).find(
      sub => sub.endpoint === subscription.endpoint
    );
    
    if (existingSubscription) {
      console.log('Admin subscription already exists for endpoint:', subscription.endpoint.substring(0, 50) + '...');
      return;
    }
    
    adminSubscriptions.add(subscription);
    console.log('Admin subscription added:', subscription.endpoint.substring(0, 50) + '...');
    console.log('Total admin subscriptions:', adminSubscriptions.size);
  },

  // Remove admin subscription
  removeAdminSubscription(subscription: PushSubscription): void {
    adminSubscriptions.delete(subscription);
    console.log('Admin subscription removed');
  },

  // Send notification to all admin subscribers
  async sendToAdmins(payload: NotificationPayload): Promise<void> {
    console.log(`Attempting to send notification to ${adminSubscriptions.size} subscribers`);
    
    if (adminSubscriptions.size === 0) {
      console.log('No admin subscriptions found. Notification not sent.');
      return;
    }

    const validSubscriptions = [];
    const invalidSubscriptions = [];

    const notifications = Array.from(adminSubscriptions).map(async (subscription) => {
      try {
        // Skip mock/test subscriptions that have invalid keys
        if (subscription.endpoint.includes('test-endpoint') || 
            !subscription.keys || 
            !subscription.keys.p256dh || 
            !subscription.keys.auth) {
          console.log('Skipping invalid/mock subscription:', subscription.endpoint.substring(0, 50) + '...');
          invalidSubscriptions.push(subscription);
          return;
        }

        console.log('Sending push notification to:', subscription.endpoint.substring(0, 50) + '...');
        await webpush.sendNotification(
          subscription,
          JSON.stringify(payload)
        );
        console.log('Push notification sent successfully to:', subscription.endpoint.substring(0, 50) + '...');
        validSubscriptions.push(subscription);
      } catch (error: any) {
        console.error('Error sending push notification:', error.message || error);
        console.error('Subscription endpoint:', subscription.endpoint.substring(0, 50) + '...');
        // Remove invalid subscriptions
        if (error.statusCode === 410 || error.statusCode === 404 || error.message.includes('bytes long')) {
          console.log('Removing invalid subscription');
          adminSubscriptions.delete(subscription);
          invalidSubscriptions.push(subscription);
        }
      }
    });

    await Promise.allSettled(notifications);
    
    // Clean up mock/test subscriptions
    invalidSubscriptions.forEach(sub => adminSubscriptions.delete(sub));
    
    console.log(`Finished sending notifications. Valid: ${validSubscriptions.length}, Invalid: ${invalidSubscriptions.length}`);
  },

  // Send notification for new order
  async notifyNewOrder(orderId: number, serviceTitle: string, amount: string): Promise<void> {
    const payload: NotificationPayload = {
      title: '🛍️ New Order Received!',
      body: `Order #${orderId} - ${serviceTitle} (₹${amount})`,
      url: '/admin/orders',
      tag: 'new-order',
      id: `order-${orderId}`
    };

    await this.sendToAdmins(payload);
  },

  // Send notification for fund request
  async notifyFundRequest(requestId: number, amount: string, userName: string): Promise<void> {
    const payload: NotificationPayload = {
      title: '💰 New Fund Request!',
      body: `${userName} requested ₹${amount}`,
      url: '/admin/fund-requests',
      tag: 'fund-request',
      id: `fund-${requestId}`
    };

    await this.sendToAdmins(payload);
  },

  // Send notification for support ticket
  async notifySupportTicket(ticketId: number, subject: string, userName: string): Promise<void> {
    const payload: NotificationPayload = {
      title: '🎫 New Support Ticket!',
      body: `${userName}: ${subject}`,
      url: '/admin/support-tickets',
      tag: 'support-ticket',
      id: `ticket-${ticketId}`
    };

    await this.sendToAdmins(payload);
  },

  // Test notification
  async sendTestNotification(): Promise<void> {
    console.log('Preparing test notification...');
    const payload: NotificationPayload = {
      title: '🔔 Test Notification',
      body: 'Push notifications are working correctly!',
      url: '/admin',
      tag: 'test',
      id: 'test-notification'
    };

    console.log('Test notification payload:', payload);
    await this.sendToAdmins(payload);
  },

  // Get subscription count for debugging
  getSubscriptionCount(): number {
    return adminSubscriptions.size;
  }
};