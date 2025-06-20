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
        {/* Browser Support Status */}
        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center gap-2">
            <Smartphone className="w-5 h-5 text-gray-600" />
            <span className="font-medium text-gray-700">Browser Support</span>
          </div>
          {isSupported ? (
            <Badge className="bg-green-100 text-green-800">
              <CheckCircle className="w-3 h-3 mr-1" />
              Supported
            </Badge>
          ) : (
            <Badge className="bg-red-100 text-red-800">
              <XCircle className="w-3 h-3 mr-1" />
              Not Supported
            </Badge>
          )}
        </div>

        {/* Permission Status */}
        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-gray-600" />
            <span className="font-medium text-gray-700">Permission Status</span>
          </div>
          {getPermissionBadge()}
        </div>

        {/* Subscription Status */}
        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center gap-2">
            <BellRing className="w-5 h-5 text-gray-600" />
            <span className="font-medium text-gray-700">Subscription Status</span>
          </div>
          {isSubscribed ? (
            <Badge className="bg-green-100 text-green-800">
              <CheckCircle className="w-3 h-3 mr-1" />
              Subscribed
            </Badge>
          ) : (
            <Badge className="bg-gray-100 text-gray-800">Not Subscribed</Badge>
          )}
        </div>

        {/* Setup Steps */}
        <div className="space-y-4">
          <h3 className="font-semibold text-gray-800">Setup Instructions:</h3>
          
          <div className="space-y-3">
            {/* Step 1 */}
            <div className={`flex items-center gap-3 p-3 rounded-lg ${isSupported ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${isSupported ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
                1
              </div>
              <span className="text-sm">Browser support check</span>
              {isSupported ? (
                <CheckCircle className="w-4 h-4 text-green-600 ml-auto" />
              ) : (
                <XCircle className="w-4 h-4 text-red-600 ml-auto" />
              )}
            </div>

            {/* Step 2 */}
            <div className={`flex items-center gap-3 p-3 rounded-lg ${permission === 'granted' ? 'bg-green-50 border border-green-200' : permission === 'denied' ? 'bg-red-50 border border-red-200' : 'bg-yellow-50 border border-yellow-200'}`}>
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${permission === 'granted' ? 'bg-green-500 text-white' : permission === 'denied' ? 'bg-red-500 text-white' : 'bg-yellow-500 text-white'}`}>
                2
              </div>
              <span className="text-sm">Request notification permission</span>
              {permission === 'granted' ? (
                <CheckCircle className="w-4 h-4 text-green-600 ml-auto" />
              ) : permission === 'denied' ? (
                <XCircle className="w-4 h-4 text-red-600 ml-auto" />
              ) : (
                <span className="text-xs text-yellow-700 ml-auto">Pending</span>
              )}
            </div>

            {/* Step 3 */}
            <div className={`flex items-center gap-3 p-3 rounded-lg ${isSubscribed ? 'bg-green-50 border border-green-200' : 'bg-gray-50 border border-gray-200'}`}>
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${isSubscribed ? 'bg-green-500 text-white' : 'bg-gray-500 text-white'}`}>
                3
              </div>
              <span className="text-sm">Subscribe to push notifications</span>
              {isSubscribed ? (
                <CheckCircle className="w-4 h-4 text-green-600 ml-auto" />
              ) : (
                <span className="text-xs text-gray-600 ml-auto">Pending</span>
              )}
            </div>
          </div>
        </div>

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
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-sm text-green-700 font-medium">
                  ✓ Setup Complete! You're now subscribed to push notifications.
                </p>
              </div>
              
              <Button
                onClick={handleTestNotification}
                disabled={isLoading}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white flex items-center justify-center gap-2"
              >
                {isLoading ? "Sending..." : (
                  <>
                    <TestTube className="w-4 h-4" />
                    Send Test Notification
                  </>
                )}
              </Button>
              
              <Button
                onClick={handleUnsubscribe}
                disabled={isLoading}
                variant="outline"
                className="w-full"
              >
                {isLoading ? "Unsubscribing..." : "Unsubscribe"}
              </Button>
            </div>
          )}

          {/* Help Text */}
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-xs text-blue-700">
              <strong>Note:</strong> Once subscribed, you'll receive notifications for new orders, fund requests, and support tickets even when the admin dashboard is closed.
            </p>
          </div>

          {/* Testing Instructions */}
          <div className="mt-3 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <h4 className="text-sm font-medium text-yellow-800 mb-2">📱 How to Test Notifications:</h4>
            <div className="text-xs text-yellow-700 space-y-2">
              <div><strong>Step 1:</strong> Complete all 3 steps above (Browser Support → Permission → Subscribe)</div>
              <div><strong>Step 2:</strong> Make sure your browser notifications are enabled in system settings</div>
              <div><strong>Step 3:</strong> Click "Send Test Notification" - notification will appear on your PC</div>
              <div><strong>Step 4:</strong> If no notification appears, check browser notification settings</div>
            </div>
          </div>

          {/* Current Status */}
          <div className="mt-3 p-3 bg-gray-50 border border-gray-200 rounded-lg">
            <h4 className="text-sm font-medium text-gray-800 mb-2">Current Status:</h4>
            <div className="text-xs text-gray-600 space-y-1">
              <div>• Browser Support: {isSupported ? 'Yes' : 'No'}</div>
              <div>• Permission: {permission}</div>
              <div>• Subscribed: {isSubscribed ? 'Yes' : 'No'}</div>
              <div>• Ready for notifications: {isSupported && permission === 'granted' && isSubscribed ? 'Yes' : 'No'}</div>
            </div>
          </div>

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