# 🚀 Silk Route Deployment Guide

This guide will help you deploy the Silk Route social media marketplace on any hosting platform.

## 📋 Prerequisites

Before deployment, make sure you have:
- Node.js 18+ installed
- A PostgreSQL database (we'll show you how to get a free one)
- A domain name (optional, most platforms provide free subdomain)

## 🌟 Recommended Hosting Platforms

### Option 1: Railway (Easiest & Free)
**Best for beginners - Free tier available**

1. **Create Railway Account**
   - Go to [railway.app](https://railway.app)
   - Sign up with GitHub account

2. **Deploy Database**
   - Click "New Project" → "Add PostgreSQL"
   - Note down the connection details

3. **Deploy Application**
   - Click "New Service" → "GitHub Repo"
   - Connect your GitHub account and select your repository
   - Railway will auto-detect and deploy

4. **Set Environment Variables**
   - In Railway dashboard, go to your service
   - Add these variables:
     ```
     DATABASE_URL=postgresql://username:password@host:port/database
     JWT_SECRET=your-secret-key-here-make-it-long-and-random
     NODE_ENV=production
     ```

### Option 2: Render (Simple & Reliable)
**Good balance of features and simplicity**

1. **Create Render Account**
   - Go to [render.com](https://render.com)
   - Sign up with GitHub

2. **Create PostgreSQL Database**
   - Dashboard → "New" → "PostgreSQL"
   - Choose free tier
   - Save the External Database URL

3. **Deploy Web Service**
   - Dashboard → "New" → "Web Service"
   - Connect GitHub repository
   - Configure:
     - **Build Command**: `npm install && npm run build`
     - **Start Command**: `npm start`
     - **Environment**: Add variables from step 4 above

### Option 3: Vercel + PlanetScale (Advanced)
**For those who want separate database hosting**

1. **Database Setup (PlanetScale)**
   - Go to [planetscale.com](https://planetscale.com)
   - Create free database
   - Get connection string

2. **Application Deploy (Vercel)**
   - Go to [vercel.com](https://vercel.com)
   - Import GitHub repository
   - Add environment variables

## 🔧 Local Development Setup

If you want to run this locally before deployment:

1. **Clone Repository**
   ```bash
   git clone https://github.com/yourusername/silk-route
   cd silk-route
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Setup Environment**
   Create `.env` file:
   ```env
   DATABASE_URL=your_database_url_here
   JWT_SECRET=your-jwt-secret-here
   NODE_ENV=development
   ```

4. **Setup Database**
   ```bash
   npm run db:push
   ```

5. **Start Development Server**
   ```bash
   npm run dev
   ```

## 📊 Database Migration

When deploying for the first time, run:
```bash
npm run db:push
```

This will:
- Create all necessary tables
- Set up the admin user (admin@silkroute.com / admin123)
- Add sample platform data

## 🔐 Security Setup

### 1. Change Default Admin Password
After deployment:
- Login with admin@silkroute.com / admin123
- Go to Admin Panel → Admin Management
- Change the default password immediately

### 2. Environment Variables
Always set these in production:
```env
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=super-long-random-string-here
NODE_ENV=production
```

### 3. Generate Strong JWT Secret
```bash
# On your computer, run:
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

## 🌐 Domain Setup

### Custom Domain (Optional)
1. Purchase domain from any registrar
2. In hosting platform, add custom domain
3. Update DNS records as instructed
4. SSL certificate will be auto-generated

### Free Subdomain
All platforms provide free subdomains:
- Railway: `yourapp.railway.app`
- Render: `yourapp.onrender.com`
- Vercel: `yourapp.vercel.app`

## 📱 Post-Deployment Setup

### 1. Admin Configuration
- Login to admin panel
- Update payment settings (QR code, UPI details)
- Add your social media platforms
- Create service categories
- Add services with pricing

### 2. Testing
- Create a test user account
- Add test funds
- Place a test order
- Verify admin can manage orders

## 🔍 Troubleshooting

### Database Connection Issues
```bash
# Test database connection
npm run db:push
```

### Build Failures
```bash
# Clear node modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Environment Variables
- Double-check all environment variables are set
- Ensure DATABASE_URL is correctly formatted
- JWT_SECRET should be at least 32 characters

## 📞 Support

If you face any issues:
1. Check the deployment logs in your hosting platform
2. Verify all environment variables are set correctly
3. Ensure database is accessible
4. Check that npm run build works locally

## 🎯 Quick Deploy Checklist

- [ ] Create hosting account (Railway/Render/Vercel)
- [ ] Setup PostgreSQL database
- [ ] Connect GitHub repository
- [ ] Set environment variables
- [ ] Deploy application
- [ ] Run database migration
- [ ] Change default admin password
- [ ] Configure payment settings
- [ ] Add platforms and services
- [ ] Test with sample order

Your Silk Route marketplace will be live and ready to use! 🎉