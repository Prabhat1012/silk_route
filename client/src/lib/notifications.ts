// Push Notifications Service for Frontend
import { apiRequest } from './queryClient';

interface PushSubscription {
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
}

export const notificationService = {
  // Check if notifications are supported
  isSupported(): boolean {
    return 'serviceWorker' in navigator && 'PushManager' in window;
  },

  // Check current permission status
  getPermissionStatus(): NotificationPermission {
    return Notification.permission;
  },

  // Request notification permission
  async requestPermission(): Promise<NotificationPermission> {
    if (!this.isSupported()) {
      throw new Error('Push notifications are not supported');
    }

    const permission = await Notification.requestPermission();
    console.log('Notification permission:', permission);
    return permission;
  },

  // Register service worker
  async registerServiceWorker(): Promise<ServiceWorkerRegistration> {
    if (!('serviceWorker' in navigator)) {
      throw new Error('Service Worker not supported');
    }

    const registration = await navigator.serviceWorker.register('/sw.js', {
      scope: '/'
    });

    console.log('Service Worker registered:', registration);
    return registration;
  },

  // Get VAPID public key from server
  async getVapidPublicKey(): Promise<string> {
    const response = await fetch('/api/push/vapid-key');
    const data = await response.json();
    return data.publicKey;
  },

  // Convert VAPID key to Uint8Array
  urlBase64ToUint8Array(base64String: string): Uint8Array {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding)
      .replace(/-/g, '+')
      .replace(/_/g, '/');

    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);

    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
  },

  // Subscribe to push notifications
  async subscribeToPush(): Promise<PushSubscription | null> {
    try {
      // Check permission
      const permission = await this.requestPermission();
      if (permission !== 'granted') {
        throw new Error('Notification permission denied');
      }

      // Register service worker
      const registration = await this.registerServiceWorker();

      // Get VAPID public key
      const vapidPublicKey = await this.getVapidPublicKey();
      const applicationServerKey = this.urlBase64ToUint8Array(vapidPublicKey);

      // Subscribe to push
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: applicationServerKey
      });

      // Send subscription to server
      await fetch('/api/push/subscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(subscription.toJSON())
      });

      console.log('Push subscription successful:', subscription);
      return subscription.toJSON() as PushSubscription;

    } catch (error) {
      console.error('Error subscribing to push notifications:', error);
      return null;
    }
  },

  // Unsubscribe from push notifications
  async unsubscribeFromPush(): Promise<boolean> {
    try {
      const registration = await navigator.serviceWorker.getRegistration();
      if (!registration) return false;

      const subscription = await registration.pushManager.getSubscription();
      if (!subscription) return false;

      // Unsubscribe on client
      const success = await subscription.unsubscribe();

      // Notify server
      if (success) {
        await fetch('/api/push/unsubscribe', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(subscription.toJSON())
        });
      }

      console.log('Push unsubscription successful:', success);
      return success;

    } catch (error) {
      console.error('Error unsubscribing from push notifications:', error);
      return false;
    }
  },

  // Check if already subscribed
  async isSubscribed(): Promise<boolean> {
    try {
      const registration = await navigator.serviceWorker.getRegistration();
      if (!registration) return false;

      const subscription = await registration.pushManager.getSubscription();
      return !!subscription;

    } catch (error) {
      console.error('Error checking subscription status:', error);
      return false;
    }
  },

  // Send test notification
  async sendTestNotification(): Promise<void> {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/push/test', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to send test notification');
      }
      
      console.log('Test notification sent');
    } catch (error) {
      console.error('Error sending test notification:', error);
      throw error;
    }
  },

  // Auto-subscribe for admin users
  async autoSubscribeForAdmin(): Promise<void> {
    if (!this.isSupported()) {
      console.log('Push notifications not supported');
      return;
    }

    const isAlreadySubscribed = await this.isSubscribed();
    if (!isAlreadySubscribed) {
      console.log('Auto-subscribing admin to push notifications...');
      await this.subscribeToPush();
    } else {
      console.log('Admin already subscribed to push notifications');
    }
  }
};