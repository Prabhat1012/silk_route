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
      console.log('Starting push subscription process...');
      
      // Check permission
      const permission = await this.requestPermission();
      console.log('Permission status:', permission);
      if (permission !== 'granted') {
        throw new Error('Notification permission denied');
      }

      // Register service worker
      console.log('Registering service worker...');
      const registration = await this.registerServiceWorker();
      console.log('Service worker registered successfully');

      // Wait for service worker to be ready
      await registration.ready;
      console.log('Service worker is ready');

      // Get VAPID public key
      console.log('Getting VAPID public key...');
      const vapidPublicKey = await this.getVapidPublicKey();
      console.log('VAPID key received:', vapidPublicKey.substring(0, 20) + '...');
      const applicationServerKey = this.urlBase64ToUint8Array(vapidPublicKey);

      // Subscribe to push
      console.log('Creating push subscription...');
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: applicationServerKey
      });
      console.log('Push subscription created successfully');

      // Send subscription to server
      const token = localStorage.getItem('auth_token');
      console.log('Token for subscription:', token ? 'Present' : 'Missing');
      console.log('Token preview:', token ? token.substring(0, 20) + '...' : 'None');
      
      if (!token) {
        throw new Error('Authentication token not found. Please log in again.');
      }
      
      console.log('Sending subscription to server...');
      const response = await fetch('/api/push/subscribe', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(subscription.toJSON())
      });

      if (!response.ok) {
        const errorData = await response.text();
        console.error('Server subscription error:', errorData);
        throw new Error(`Failed to register subscription with server: ${response.status}`);
      }

      const responseData = await response.json();
      console.log('Server response:', responseData);
      console.log('Successfully registered subscription with server');
      console.log('Push subscription successful:', subscription.toJSON());
      
      // Set subscription status in localStorage for consistent tracking
      localStorage.setItem('push_subscribed', 'true');
      
      // Show success message to user
      console.log('✓ Subscription successful! Admin will now receive notifications.');
      
      // Force browser to show notification permission if needed
      if (Notification.permission === 'granted') {
        try {
          new Notification('Silk Route Admin', {
            body: 'Notifications are now enabled for this device',
            icon: '/favicon-96x96.png',
            tag: 'setup-complete'
          });
        } catch (error) {
          console.log('Setup notification skipped');
        }
      }
      
      return subscription.toJSON() as PushSubscription;

    } catch (error) {
      console.error('Error subscribing to push notifications:', error);
      throw error;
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
        const token = localStorage.getItem('auth_token');
        await fetch('/api/push/unsubscribe', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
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
      const token = localStorage.getItem('auth_token');
      console.log('Token for test notification:', token ? 'Present' : 'Missing');
      
      if (!token) {
        throw new Error('Authentication token not found. Please log in again.');
      }
      
      const response = await fetch('/api/push/test', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        console.error('Test notification failed:', errorData);
        throw new Error(errorData.message || 'Failed to send test notification');
      }
      
      const responseData = await response.json();
      console.log('Test notification response:', responseData);
      console.log('Test notification sent');
    } catch (error) {
      console.error('Error sending test notification:', error);
      throw error;
    }
  },

  // Auto-subscribe for admin users
  async autoSubscribeForAdmin(): Promise<PushSubscription | null> {
    if (!this.isSupported()) {
      console.log('Push notifications not supported');
      throw new Error('Push notifications not supported in this browser');
    }

    const isAlreadySubscribed = await this.isSubscribed();
    if (!isAlreadySubscribed) {
      console.log('Auto-subscribing admin to push notifications...');
      const subscription = await this.subscribeToPush();
      if (!subscription) {
        throw new Error('Failed to create push subscription');
      }
      return subscription;
    } else {
      console.log('Admin already subscribed to push notifications');
      return null;
    }
  }
};