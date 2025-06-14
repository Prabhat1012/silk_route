# 🌟 Silk Route - Social Media Service Marketplace

A complete SMM (Social Media Marketing) panel built with React, Node.js, and PostgreSQL. Users can purchase social media services like likes, followers, views with Indian Rupee pricing.

## ✨ Features

### For Customers
- **Platform Selection**: Instagram, Facebook, TikTok, YouTube, Twitter
- **Service Categories**: Likes, Followers, Views, Comments, etc.
- **Wallet System**: Add funds via UPI/bank transfer
- **Order Tracking**: Real-time progress updates
- **Responsive Design**: Works on all devices

### For Admins
- **Dashboard Analytics**: Revenue, orders, user statistics
- **Order Management**: Update status, progress tracking
- **User Management**: View users, manage balances
- **Fund Request Management**: Approve/reject funding requests
- **Service Management**: Add platforms, categories, services
- **Admin Management**: Create/manage admin users
- **Payment Settings**: Configure UPI details, QR codes

## 🚀 Quick Deploy (5 Minutes)

### Railway (Recommended - Free)
1. Fork this repository
2. Go to [railway.app](https://railway.app) and connect GitHub
3. Create new project → Add PostgreSQL
4. Deploy web service from GitHub
5. Set environment variables:
   ```
   DATABASE_URL=your_postgresql_url
   JWT_SECRET=generate_random_string
   NODE_ENV=production
   ```

### Render (Alternative - Free)
1. Create account at [render.com](https://render.com)
2. Create PostgreSQL database
3. Create web service from GitHub
4. Set build command: `npm install && npm run build`
5. Set start command: `npm start`

## 💻 Local Development

```bash
# Clone repository
git clone https://github.com/yourusername/silk-route
cd silk-route

# Install dependencies
npm install

# Setup environment
cp .env.example .env
# Edit .env with your database URL and JWT secret

# Setup database
npm run db:push

# Start development server
npm run dev
```

## 🔐 Default Admin Credentials

```
Email: admin@silkroute.com
Password: admin123
```

**Important**: Change these credentials immediately after first login!

## 🌟 Key Features Overview

### Customer Features
- **Multi-platform Support**: Instagram, Facebook, TikTok, YouTube, Twitter
- **Service Variety**: Likes, followers, views, comments, shares
- **Wallet System**: Add funds via multiple payment methods
- **Real-time Tracking**: Live order progress updates
- **Support System**: Built-in ticket system for customer support
- **Mobile Responsive**: Works perfectly on all devices

### Admin Features
- **Comprehensive Dashboard**: Revenue analytics, user statistics, order metrics
- **Order Management**: Bulk status updates, progress tracking, refund system
- **User Management**: Create admins, manage balances, view transaction history
- **Platform Management**: Add/edit social media platforms and their services
- **Service Configuration**: Flexible pricing, quantity limits, instant start options
- **Payment Integration**: QR code payments, manual fund approval system
- **Support Management**: Ticket system with priority levels and assignment
- **Analytics**: Revenue trends, service performance, user activity tracking

## 🛠️ Tech Stack

- **Frontend**: React 18, TailwindCSS, shadcn/ui, TanStack Query, Wouter Router
- **Backend**: Node.js, Express, TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: JWT tokens with bcrypt password hashing
- **Real-time Updates**: WebSocket support for order status notifications
- **Forms**: React Hook Form with Zod validation
- **UI Components**: Radix UI primitives with custom styling
- **Deployment**: Railway, Render, Replit, Vercel compatible

## 📱 Screenshots

### Customer Interface
- Clean platform selection grid
- Service browsing with pricing
- Wallet and order management

### Admin Dashboard
- Comprehensive analytics
- Order and user management
- Service configuration
- Payment settings

## 🔧 Environment Variables

```env
DATABASE_URL=postgresql://username:password@host:port/database
JWT_SECRET=your-super-long-random-string-here
NODE_ENV=production
PORT=5000
```

## 📊 Database Schema

- **Users**: Customer and admin accounts with balance tracking
- **Platforms**: Social media platforms with branding (Instagram, Facebook, etc.)
- **Service Categories**: Platform-specific categories with emoji icons
- **Services**: Individual services with flexible pricing and quantity limits
- **Orders**: Customer orders with real-time status and progress tracking
- **Fund Requests**: Customer funding requests with admin approval workflow
- **Fund Transactions**: Complete transaction history for all users
- **Support Tickets**: Customer support system with messaging
- **Support Ticket Messages**: Threaded conversations for support tickets
- **Payment Settings**: Admin payment QR codes and instructions

## 🚀 Production Deployment

1. **Build the application**:
   ```bash
   npm run build
   ```

2. **Start production server**:
   ```bash
   npm start
   ```

3. **Database migration**:
   ```bash
   npm run db:push
   ```

## 📄 API Documentation

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Orders
- `GET /api/orders` - Get user orders
- `POST /api/orders` - Create new order

### Admin
- `GET /api/admin/stats` - Dashboard statistics
- `GET /api/admin/orders` - All orders management
- `GET /api/admin/users` - User management

## 🔒 Security Features

- JWT authentication
- Password hashing with bcrypt
- Input validation with Zod
- SQL injection protection with Drizzle ORM
- Environment-based configuration

## 📈 Scalability

- Database indexing for performance
- Query optimization
- Caching with TanStack Query
- Production-ready build configuration

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Commit changes
4. Push to branch
5. Create pull request

## 📄 License

MIT License - see LICENSE file for details

## 🆘 Support

For deployment help, see:
- `DEPLOYMENT_GUIDE.md` (English)
- `HINDI_DEPLOYMENT_GUIDE.md` (Hindi)

Run `./deploy.sh` for automated local deployment.

---

Built with ❤️ for SMM panel operators worldwide