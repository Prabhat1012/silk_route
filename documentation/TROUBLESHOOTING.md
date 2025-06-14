# Troubleshooting Guide - Silk Route Platform

## Common Issues and Solutions

### Database Connection Issues

#### Problem: "DATABASE_URL must be set" Error
**Symptoms**: Application fails to start with database connection error
**Solution**:
1. Verify PostgreSQL database is provisioned
2. Check environment variables are set correctly
3. Run `npm run db:push` to apply schema
4. Restart the application workflow

#### Problem: Database Schema Not Applied
**Symptoms**: Tables not found or schema mismatch errors
**Solution**:
```bash
# Apply database schema
npm run db:push

# Verify schema applied correctly
# Check database tables through admin interface
```

#### Problem: Connection Pool Exhausted
**Symptoms**: Database connection timeout errors
**Solution**:
- Monitor concurrent database connections
- Optimize query performance
- Adjust connection pool settings if necessary
- Check for connection leaks in application code

### Authentication Issues

#### Problem: JWT Token Expired
**Symptoms**: Users automatically logged out, authentication errors
**Solution**:
- Users should log in again
- Check token expiration settings
- Implement automatic token refresh if needed

#### Problem: Admin Login Not Working
**Symptoms**: Cannot access admin dashboard with default credentials
**Solution**:
1. Verify default admin user exists in database
2. Check admin user creation in server startup logs
3. Try password reset if available
4. Create new admin user through database if necessary

#### Problem: Password Hash Validation Failing
**Symptoms**: Correct passwords rejected during login
**Solution**:
- Check bcrypt configuration and salt rounds
- Verify password hashing during user creation
- Compare stored hash with expected format

### Order Processing Issues

#### Problem: Orders Stuck in Pending Status
**Symptoms**: Orders not progressing to processing state
**Solution**:
1. **Admin Action Required**:
   - Access Admin Dashboard → Order Management
   - Select pending orders
   - Update status to "Processing" manually
   - Set progress percentage as appropriate

2. **Check Order Requirements**:
   - Verify social media URL is accessible
   - Confirm account has sufficient balance
   - Check service quantity limits

#### Problem: Order Progress Not Updating
**Symptoms**: Progress bar stuck at 0% or specific percentage
**Solution**:
- Admin should manually update progress in Order Management
- Check if service provider API is responding
- Verify order processing workflow is functioning

#### Problem: "Insufficient Balance" Despite Having Funds
**Symptoms**: Order placement fails with balance error
**Solution**:
1. Check actual user balance in database
2. Verify fund transactions are properly recorded
3. Refresh user session/logout and login again
4. Contact admin to manually adjust balance if necessary

### Payment Processing Issues

#### Problem: Fund Requests Not Appearing for Admin
**Symptoms**: Users submit fund requests but admin cannot see them
**Solution**:
1. Check database for fund_requests table entries
2. Verify admin interface is querying correct data
3. Refresh admin dashboard
4. Check for filtering issues in admin interface

#### Problem: UPI QR Code Not Displaying
**Symptoms**: Payment QR code missing or not loading
**Solution**:
1. **Admin Configuration**:
   - Navigate to Payment Management
   - Update UPI settings with correct UPI ID
   - Regenerate QR code if necessary
   - Test QR code functionality

2. **User Side**:
   - Refresh the add funds page
   - Clear browser cache
   - Try different browser or device

#### Problem: Payment Verification Delays
**Symptoms**: Approved fund requests not reflected in user balance
**Solution**:
- Check fund_transactions table for completion
- Verify balance update logic in admin approval process
- Manually update user balance if transaction confirmed

### User Interface Issues

#### Problem: Mobile Interface Not Responsive
**Symptoms**: Interface elements overlapping or unusable on mobile
**Solution**:
- Clear browser cache and reload
- Check if specific components have mobile responsiveness issues
- Try different mobile browser
- Report specific UI elements that are problematic

#### Problem: Form Submission Failures
**Symptoms**: Forms not submitting or showing validation errors
**Solution**:
1. **Check Form Validation**:
   - Verify all required fields are completed
   - Check field format requirements (email, numbers, etc.)
   - Look for validation error messages

2. **Browser Issues**:
   - Disable browser extensions temporarily
   - Clear cookies and local storage
   - Try incognito/private browsing mode

#### Problem: Real-time Updates Not Working
**Symptoms**: Order status or notifications not updating automatically
**Solution**:
- Refresh the page manually
- Check browser console for JavaScript errors
- Verify WebSocket connection if applicable
- Clear browser cache and reload

### Support System Issues

#### Problem: Support Tickets Not Sending
**Symptoms**: Ticket submission appears successful but no ticket created
**Solution**:
1. Check support_tickets table in database
2. Verify form validation and submission logic
3. Check for JavaScript errors in browser console
4. Try submitting with minimal information first

#### Problem: Admin Cannot Respond to Tickets
**Symptoms**: Admin interface shows tickets but cannot reply
**Solution**:
- Check support_ticket_messages table permissions
- Verify admin user has correct privileges
- Check for form submission errors in browser console
- Refresh admin dashboard and try again

### Performance Issues

#### Problem: Slow Page Loading
**Symptoms**: Pages take excessive time to load
**Solution**:
1. **Database Optimization**:
   - Check for slow queries in logs
   - Optimize database indexes if necessary
   - Monitor database connection pool usage

2. **Frontend Optimization**:
   - Clear browser cache
   - Check network connectivity
   - Monitor browser console for errors

#### Problem: High Server Resource Usage
**Symptoms**: Server becoming unresponsive or slow
**Solution**:
- Monitor server CPU and memory usage
- Check for memory leaks in application
- Optimize database queries
- Consider scaling resources if needed

### Service Management Issues

#### Problem: New Services Not Appearing
**Symptoms**: Services created by admin not visible to users
**Solution**:
1. **Admin Verification**:
   - Check service "Active" status is enabled
   - Verify service category is active
   - Confirm platform is active
   - Check service quantity and pricing settings

2. **User Side**:
   - Refresh the platform selection page
   - Clear browser cache
   - Check if accessing correct platform category

#### Problem: Service Pricing Calculations Wrong
**Symptoms**: Total order amount calculated incorrectly
**Solution**:
- Verify service price per thousand setting
- Check quantity calculation logic
- Test with simple numbers (e.g., 1000 quantity)
- Update service pricing if necessary

## Error Code Reference

### HTTP Status Codes
- **400 Bad Request**: Invalid input data or malformed request
- **401 Unauthorized**: Authentication required or invalid credentials
- **403 Forbidden**: Insufficient permissions for requested action
- **404 Not Found**: Resource not found (user, order, service, etc.)
- **409 Conflict**: Duplicate data or conflicting state
- **500 Internal Server Error**: Server-side application error

### Application-Specific Errors
- **INSUFFICIENT_BALANCE**: User balance too low for order
- **SERVICE_INACTIVE**: Selected service is disabled
- **INVALID_URL**: Social media URL format incorrect
- **QUANTITY_LIMIT**: Order quantity outside service limits
- **DUPLICATE_ORDER**: Similar order already in progress

## Diagnostic Steps

### For Users
1. **Check Browser Console**:
   - Press F12 to open developer tools
   - Look for red error messages in Console tab
   - Screenshot errors for support ticket

2. **Try Different Browser**:
   - Test in Chrome, Firefox, Safari, or Edge
   - Use incognito/private mode
   - Disable browser extensions

3. **Clear Browser Data**:
   - Clear cookies and cache
   - Reset browser settings if necessary
   - Try different device or network

### For Admins
1. **Check Server Logs**:
   - Monitor application workflow console for errors
   - Look for database connection issues
   - Check for authentication problems

2. **Database Verification**:
   - Verify table structure matches schema
   - Check data integrity and relationships
   - Monitor for connection issues

3. **Configuration Review**:
   - Verify environment variables
   - Check payment settings configuration
   - Review service and platform settings

## Getting Additional Help

### Creating Effective Support Tickets
1. **Include Specific Details**:
   - Exact error messages
   - Steps taken before error occurred
   - Browser and device information
   - Screenshots of error conditions

2. **Provide Context**:
   - Order IDs for order-related issues
   - User account information
   - Timestamp of when issue occurred
   - Expected vs. actual behavior

### Admin Escalation
For issues requiring developer intervention:
- Database corruption or schema problems
- Security vulnerabilities
- Integration failures with third-party services
- Performance issues requiring code changes

### Emergency Procedures
For critical issues affecting all users:
1. Document the issue immediately
2. Notify all administrators
3. Consider temporary service suspension if necessary
4. Communicate with users about known issues
5. Implement workarounds while permanent fix is developed

## Prevention Best Practices

### Regular Maintenance
- Monitor system performance metrics
- Review error logs regularly
- Test critical functionality periodically
- Keep software dependencies updated

### User Education
- Provide clear instructions for common tasks
- Maintain updated help documentation
- Share troubleshooting tips proactively
- Collect feedback on user experience issues

### Monitoring and Alerts
- Set up automated monitoring for critical issues
- Configure alerts for system performance problems
- Monitor user activity patterns for anomalies
- Track error rates and response times

This troubleshooting guide should be updated regularly as new issues are discovered and resolved.