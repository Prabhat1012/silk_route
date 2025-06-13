# Deployment Guide - Silk Route Platform

This guide covers different deployment options for the Silk Route Social Media Services Platform.

## 🚀 Replit Deployment (Recommended)

### Prerequisites
- Replit account
- Forked copy of this project

### Steps
1. Open your Replit project
2. Ensure the application runs locally by clicking "Run"
3. Click the "Deploy" button in the Replit interface
4. Choose deployment type:
   - **Reserved VM**: For consistent performance
   - **Autoscale**: For variable traffic (recommended for production)
5. Configure custom domain (optional)
6. Deploy!

### Environment Variables
Replit automatically provides:
- `DATABASE_URL` - PostgreSQL connection string
- `PGHOST`, `PGPORT`, `PGUSER`, `PGPASSWORD`, `PGDATABASE` - Database credentials

### Post-Deployment
- Your app will be available at `https://your-app-name.replit.app`
- Admin panel accessible at `https://your-app-name.replit.app/admin/login`
- Use default credentials: `admin@silkroute.com` / `admin123`

## 🌐 Manual Cloud Deployment

### Heroku Deployment

#### Prerequisites
- Heroku CLI installed
- Heroku account
- PostgreSQL addon or external database

#### Steps
1. **Prepare the application**
   ```bash
   # Create Procfile
   echo "web: npm start" > Procfile
   
   # Ensure build script exists in package.json
   npm run build
   ```

2. **Create Heroku app**
   ```bash
   heroku create silk-route-app
   heroku addons:create heroku-postgresql:mini
   ```

3. **Set environment variables**
   ```bash
   heroku config:set NODE_ENV=production
   heroku config:set JWT_SECRET=$(openssl rand -base64 32)
   ```

4. **Deploy**
   ```bash
   git add .
   git commit -m "Deploy to Heroku"
   git push heroku main
   ```

5. **Initialize database**
   ```bash
   heroku run npm run db:push
   ```

### Vercel Deployment

#### Prerequisites
- Vercel account
- External PostgreSQL database (Neon, Supabase, etc.)

#### Steps
1. **Install Vercel CLI**
   ```bash
   npm i -g vercel
   ```

2. **Configure vercel.json**
   ```json
   {
     "version": 2,
     "builds": [
       {
         "src": "server/index.ts",
         "use": "@vercel/node"
       },
       {
         "src": "client/**/*",
         "use": "@vercel/static-build",
         "config": {
           "distDir": "dist"
         }
       }
     ],
     "routes": [
       {
         "src": "/api/(.*)",
         "dest": "/server/index.ts"
       },
       {
         "src": "/(.*)",
         "dest": "/client/$1"
       }
     ]
   }
   ```

3. **Deploy**
   ```bash
   vercel --prod
   ```

### Railway Deployment

#### Steps
1. **Connect Repository**
   - Sign up at [Railway](https://railway.app)
   - Connect your GitHub repository

2. **Add PostgreSQL Service**
   - Add PostgreSQL database service
   - Note the connection variables

3. **Configure Environment Variables**
   ```
   DATABASE_URL=${{Postgres.DATABASE_URL}}
   JWT_SECRET=your-jwt-secret
   NODE_ENV=production
   ```

4. **Deploy**
   - Railway automatically deploys on git push

## 🐳 Docker Deployment

### Dockerfile
```dockerfile
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY tsconfig.json ./

# Install dependencies
RUN npm ci --only=production

# Copy source code
COPY . .

# Build application
RUN npm run build

# Expose port
EXPOSE 5000

# Start application
CMD ["npm", "start"]
```

### Docker Compose
```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "5000:5000"
    environment:
      - DATABASE_URL=postgresql://postgres:password@db:5432/silkroute
      - JWT_SECRET=your-jwt-secret
      - NODE_ENV=production
    depends_on:
      - db

  db:
    image: postgres:15
    environment:
      - POSTGRES_DB=silkroute
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=password
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

volumes:
  postgres_data:
```

### Deploy with Docker
```bash
# Build and run
docker-compose up --build -d

# Initialize database
docker-compose exec app npm run db:push
```

## 🔧 Environment Variables

### Required Variables
```env
DATABASE_URL=postgresql://user:pass@host:port/db
JWT_SECRET=your-super-secure-secret-key
NODE_ENV=production
```

### Optional Variables
```env
PORT=5000
ADMIN_EMAIL=admin@silkroute.com
ADMIN_PASSWORD=admin123
```

## 🛡️ Production Considerations

### Security
- Change default admin credentials immediately
- Use strong JWT secret (32+ characters)
- Enable HTTPS (most platforms handle this automatically)
- Regularly update dependencies

### Performance
- Enable database connection pooling
- Configure CDN for static assets
- Monitor database query performance
- Set up error tracking (Sentry, LogRocket)

### Monitoring
- Set up health checks
- Monitor database connections
- Track API response times
- Set up alerts for downtime

### Backup
- Regular database backups
- Environment variable backup
- Code repository backup

## 🔄 CI/CD Pipeline

### GitHub Actions Example
```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
    
    - name: Install dependencies
      run: npm ci
    
    - name: Run tests
      run: npm test
    
    - name: Build application
      run: npm run build
    
    - name: Deploy to Heroku
      uses: akhileshns/heroku-deploy@v3.12.12
      with:
        heroku_api_key: ${{secrets.HEROKU_API_KEY}}
        heroku_app_name: "silk-route-app"
        heroku_email: "your-email@example.com"
```

## 📋 Post-Deployment Checklist

- [ ] Application loads successfully
- [ ] Database connection working
- [ ] Admin login functional
- [ ] User registration working
- [ ] Order placement working
- [ ] Payment system functional
- [ ] SSL certificate active
- [ ] Custom domain configured (if applicable)
- [ ] Monitoring set up
- [ ] Backup strategy implemented
- [ ] Performance optimized
- [ ] Security hardened

## 🐛 Common Deployment Issues

### Database Connection Errors
- Verify DATABASE_URL format
- Check firewall settings
- Ensure database is accessible from deployment platform

### Build Failures
- Verify all dependencies in package.json
- Check TypeScript configuration
- Ensure environment variables are set

### Runtime Errors
- Check server logs
- Verify JWT_SECRET is set
- Ensure database schema is up to date

### Performance Issues
- Enable database query logging
- Check for N+1 queries
- Optimize database indexes
- Enable caching where appropriate

For specific deployment platform issues, consult their respective documentation or support channels.