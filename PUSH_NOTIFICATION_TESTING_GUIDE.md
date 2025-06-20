# Push Notification Testing Guide

## Step-by-Step Testing Instructions

### 1. Browser Setup
- Open Chrome, Firefox, or Edge (modern browsers)
- Make sure notifications are enabled in browser settings
- Go to admin dashboard push notification settings

### 2. Complete Subscription Process
1. **Step 1:** Browser support check (should show green checkmark)
2. **Step 2:** Click "Request Permission" - browser will show popup asking for notification permission
3. **Step 3:** Click "Allow" in browser popup
4. **Step 4:** Click "Subscribe to Notifications" - this registers your browser with the server
5. **Step 5:** You should see "Setup Complete!" message

### 3. Test Notifications
1. Click "Send Test Notification" button
2. You should see a notification popup on your PC screen
3. The notification will have title "🔔 Test Notification" and message "Push notifications are working correctly!"

### 4. Troubleshooting

#### No notification appears:
1. Check browser notification settings:
   - Chrome: Settings → Privacy and Security → Site Settings → Notifications
   - Firefox: Settings → Privacy & Security → Permissions → Notifications
   - Edge: Settings → Site permissions → Notifications

2. Check Windows notification settings:
   - Windows Settings → System → Notifications & actions
   - Make sure browser notifications are enabled

3. Check browser console for errors:
   - Press F12 → Console tab
   - Look for any red error messages

#### Permission denied:
1. Clear browser data for the site
2. Refresh page and try again
3. Check if notifications are blocked for this site

#### Subscription fails:
1. Make sure you're logged in as admin
2. Check internet connection
3. Try refreshing the page

### 5. How Real Notifications Work

Once subscribed, you'll automatically receive notifications for:
- **New Orders:** When users place orders
- **Fund Requests:** When users request to add funds
- **Support Tickets:** When users create support tickets

These notifications will appear even when:
- Browser is minimized
- You're on a different website
- Admin dashboard is closed (but browser is open)

### 6. Multiple Devices

You can subscribe from multiple devices/browsers:
- Each device needs separate subscription
- All subscribed devices will receive notifications
- Useful for multiple admins or backup notifications

### 7. Unsubscribing

To stop receiving notifications:
1. Go to push notification settings
2. Click "Unsubscribe" button
3. Or clear browser data for the site

## Technical Notes

- Notifications use Web Push API standard
- Works with Firebase Cloud Messaging (FCM)
- Uses VAPID keys for secure delivery
- Subscriptions are stored in server memory (restart clears them)
- Production apps should store subscriptions in database