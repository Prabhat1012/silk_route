# 🚀 Silk Route - आसान Deployment गाइड

आपका Silk Route social media marketplace आसानी से live करने के लिए यह step-by-step गाइड है।

## 🎯 सबसे आसान तरीका (5 मिनट में)

### Railway पर Deploy करें (Free में)

1. **Railway Account बनाएं**
   - [railway.app](https://railway.app) पर जाएं
   - GitHub account से sign up करें

2. **Database Setup करें**
   - "New Project" → "Add PostgreSQL" click करें
   - Free database automatically बन जाएगा

3. **App Deploy करें**
   - "New Service" → "GitHub Repo" select करें
   - अपना GitHub repository connect करें

4. **Environment Variables Set करें**
   - Railway dashboard में अपनी service पर जाएं
   - Variables tab में ये add करें:
   ```
   DATABASE_URL=your_postgresql_url_here
   JWT_SECRET=koi-bhi-long-random-string-yahan-daalen
   NODE_ENV=production
   ```

5. **Deploy और Live हो जाएगा!**

## 🔧 दूसरा Option: Render (भी Free है)

1. **Render Account**
   - [render.com](https://render.com) पर account बनाएं

2. **Database बनाएं**
   - "New" → "PostgreSQL" select करें
   - Free tier choose करें

3. **Web Service Deploy करें**
   - "New" → "Web Service"
   - GitHub repo connect करें
   - Build Command: `npm install && npm run build`
   - Start Command: `npm start`

## 💻 अपने Computer पर चलाने के लिए

```bash
# Repository download करें
git clone https://github.com/yourusername/silk-route
cd silk-route

# Dependencies install करें
npm install

# Environment file बनाएं
cp .env.example .env
# अब .env file को edit करके अपना database URL डालें

# Database setup करें
npm run db:push

# Server start करें
npm run dev
```

## 🔐 Important Settings

### Default Admin Login
```
Email: admin@silkroute.com
Password: admin123
```
**पहली बार login के बाद तुरंत password change कर दें!**

### Environment Variables
```env
DATABASE_URL=postgresql://username:password@host:port/database
JWT_SECRET=very-long-random-secret-key-here
NODE_ENV=production
```

### JWT Secret Generate करने के लिए
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

## 🎨 Setup के बाद करें

1. **Admin Panel में Login करें**
2. **Password change करें**
3. **Payment Settings में UPI details add करें**
4. **Social media platforms add करें**
5. **Services और pricing set करें**

## 🌐 Custom Domain (Optional)

- Railway: `yourapp.railway.app`
- Render: `yourapp.onrender.com`
- अपना domain भी connect कर सकते हैं

## 🔥 Quick Commands

```bash
# Development server
npm run dev

# Production build
npm run build

# Start production server
npm start

# Database update
npm run db:push

# Easy deployment (if on your server)
chmod +x deploy.sh
./deploy.sh
```

## 🚨 Common Issues और Solutions

### Database Connection Error
- Check करें कि DATABASE_URL correctly set है
- PostgreSQL database accessible है या नहीं

### Build Errors
```bash
rm -rf node_modules package-lock.json
npm install
npm run build
```

### Admin Login Issues
- Default credentials use करें: admin@silkroute.com / admin123
- Database properly setup है check करें

## 📱 Testing Checklist

- [ ] Admin login working
- [ ] Payment settings configured
- [ ] Services added with pricing
- [ ] Test user registration
- [ ] Test order placement
- [ ] Admin order management working

## 🆘 Help और Support

अगर कोई problem आए तो:
1. Railway/Render की logs check करें
2. Environment variables properly set हैं confirm करें
3. Database connection working है verify करें
4. Local में `npm run build` काम कर रहा है check करें

## 🎉 Ready to Go!

यह सब setup के बाद आपका Silk Route marketplace completely live हो जाएगा और customers orders place कर सकेंगे!

### Quick Start Summary:
1. Railway/Render पर account बनाएं
2. PostgreSQL database setup करें
3. GitHub से app deploy करें
4. Environment variables set करें
5. Admin login करके settings configure करें
6. Test करें और live हो जाएं!

**Total Time: 10-15 minutes maximum!**