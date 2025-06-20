import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Bell, BellRing, Smartphone, TestTube, CheckCircle, XCircle } from 'lucide-react';
import { notificationService } from '@/lib/notifications';

export default function PushNotificationTest() {
  const [isSupported, setIsSupported] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    // Check browser support and current status
    setIsSupported(notificationService.isSupported());
    setPermission(notificationService.getPermissionStatus());
    
    // Check if already subscribed
    notificationService.isSubscribed().then(setIsSubscribed);
  }, []);

  const handleRequestPermission = async () => {
    setIsLoading(true);
    try {
      const newPermission = await notificationService.requestPermission();
      setPermission(newPermission);
      
      if (newPermission === 'granted') {
        toast({
          title: "Permission granted!",
          description: "You can now receive push notifications."
        });
      } else {
        toast({
          title: "Permission denied",
          description: "Push notifications won't work without permission.",
          variant: "destructive"
        });
      }
    } catch (error) {
      toast({
        title: "Error requesting permission",
        description: "Failed to request notification permission.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubscribe = async () => {
    setIsLoading(true);
    try {
      console.log('Starting push notification subscription...');
      await notificationService.autoSubscribeForAdmin();
      console.log('Subscription successful, checking status...');
      
      // Refresh subscription status
      const subscribed = await notificationService.isSubscribed();
      setIsSubscribed(subscribed);
      
      toast({
        title: "Subscribed successfully!",
        description: "You'll now receive admin notifications on this device."
      });
    } catch (error) {
      console.error('Subscription error:', error);
      toast({
        title: "Subscription failed",
        description: error.message || "Failed to subscribe to push notifications.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleUnsubscribe = async () => {
    setIsLoading(true);
    try {
      await notificationService.unsubscribeFromPush();
      setIsSubscribed(false);
      toast({
        title: "Unsubscribed",
        description: "You won't receive push notifications anymore."
      });
    } catch (error) {
      toast({
        title: "Unsubscribe failed",
        description: "Failed to unsubscribe from push notifications.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleTestNotification = async () => {
    setIsLoading(true);
    try {
      console.log('Sending test notification...');
      
      // Check if user is still logged in
      const token = localStorage.getItem('auth_token');
      if (!token) {
        throw new Error('Please log in again to send test notifications');
      }
      
      await notificationService.sendTestNotification();
      console.log('Test notification sent successfully');
      toast({
        title: "Test notification sent!",
        description: "Check your device for the notification."
      });
    } catch (error) {
      console.error('Test notification error:', error);
      toast({
        title: "Test failed",
        description: error.message || "Failed to send test notification.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getPermissionBadge = () => {
    switch (permission) {
      case 'granted':
        return <Badge className="bg-green-100 text-green-800"><CheckCircle className="w-3 h-3 mr-1" />Granted</Badge>;
      case 'denied':
        return <Badge className="bg-red-100 text-red-800"><XCircle className="w-3 h-3 mr-1" />Denied</Badge>;
      default:
        return <Badge className="bg-yellow-100 text-yellow-800">Not Requested</Badge>;
    }
  };

  return (
    <Card className="shadow-lg border-0 bg-white rounded-xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg font-bold text-gray-800">
          <BellRing className="w-5 h-5 text-purple-600" />
          Push Notification Settings
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Quick Status */}
        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
          <span className="text-sm font-medium">Admin Notification Status</span>
          <div className="flex gap-2">
            {isSupported && <Badge variant="outline" className="text-xs">Browser ✓</Badge>}
            {permission === 'granted' && <Badge variant="outline" className="text-xs">Permission ✓</Badge>}
            {isSubscribed && <Badge variant="outline" className="text-xs">Ready ✓</Badge>}
            {!isSupported && <Badge variant="destructive" className="text-xs">No Support</Badge>}
            {permission === 'denied' && <Badge variant="destructive" className="text-xs">Blocked</Badge>}
          </div>
        </div>

        {/* Status Message */}
        {isSupported && permission === 'granted' && isSubscribed && (
          <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-sm text-green-700">
              ✅ <strong>Ready!</strong> You'll receive notifications for new orders, fund requests, and support tickets.
            </p>
          </div>
        )}
        
        {permission === 'default' && (
          <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-sm text-yellow-700">
              ⏳ Setting up notifications automatically...
            </p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="space-y-3">
          {!isSupported && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-700">
                Push notifications are not supported in this browser. Please use a modern browser like Chrome, Firefox, or Safari.
              </p>
            </div>
          )}

          {isSupported && permission === 'denied' && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-700">
                Notification permission was denied. Please enable notifications in your browser settings and refresh the page.
              </p>
            </div>
          )}

          {isSupported && permission === 'default' && (
            <Button
              onClick={handleRequestPermission}
              disabled={isLoading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white"
            >
              {isLoading ? "Requesting..." : "Step 2: Request Permission"}
            </Button>
          )}

          {isSupported && permission === 'granted' && !isSubscribed && (
            <Button
              onClick={handleSubscribe}
              disabled={isLoading}
              className="w-full bg-green-600 hover:bg-green-700 text-white"
            >
              {isLoading ? "Subscribing..." : "Step 3: Subscribe to Notifications"}
            </Button>
          )}

          {isSupported && permission === 'granted' && isSubscribed && (
            <div className="space-y-3">
              <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-sm text-green-700 font-medium">
                  ✅ Notifications enabled! You'll receive alerts for:
                </p>
                <ul className="text-xs text-green-600 mt-1 space-y-1">
                  <li>• New fund requests</li>
                  <li>• New orders</li>
                  <li>• Support tickets</li>
                </ul>
              </div>
              
              <div className="grid grid-cols-2 gap-2">
                <Button
                  onClick={handleTestNotification}
                  disabled={isLoading}
                  className="bg-purple-600 hover:bg-purple-700 text-white"
                >
                  <TestTube className="w-4 h-4 mr-1" />
                  Test
                </Button>
                
                <Button
                  onClick={handleUnsubscribe}
                  disabled={isLoading}
                  variant="outline"
                  className="text-xs"
                >
                  Disable
                </Button>
              </div>
            </div>
          )}

          {/* Debug Info */}
          {isSupported && permission === 'granted' && !isSubscribed && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-700">⚠️ Browser permission granted but not subscribed yet. Click "Subscribe" button above.</p>
            </div>
          )}



          {permission === 'denied' && (
            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-sm text-yellow-700">
                Notifications are blocked. Please enable them in your browser settings and refresh the page.
              </p>
            </div>
          )}
        </div>

        {/* Information */}
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <h4 className="font-medium text-blue-800 mb-2">How it works:</h4>
          <ul className="text-sm text-blue-700 space-y-1">
            <li>• You'll receive notifications for new orders and fund requests</li>
            <li>• Notifications work even when the app is closed</li>
            <li>• Each device needs to be subscribed separately</li>
            <li>• You can unsubscribe anytime</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}