# 🚀 Get Started with Silk Route

## Quick Start Options

### Option 1: Run Locally (5 minutes)
```bash
# Run the automated setup
./documentation/scripts/local-setup.sh

# Start development server
npm run dev

# Access at http://localhost:5000
```

### Option 2: Deploy to Cloud (2 minutes)
```bash
# Choose your platform and run:
./documentation/scripts/deploy-railway.sh    # Railway (recommended)
./documentation/scripts/deploy-render.sh     # Render
./documentation/scripts/deploy-vercel.sh     # Vercel
```

### Option 3: Manual Setup
1. Install Node.js 18+ and PostgreSQL
2. Set up environment variables in `.env`
3. Run `npm install && npm run db:push && npm run dev`

## Default Access
- Frontend: `http://localhost:5000` or your deployed URL
- Admin Panel: `/admin/login`
- Credentials: `admin@silkroute.com` / `admin123`

## Complete Documentation
All detailed guides are in the `documentation/` folder:
- Setup guides
- API documentation  
- Deployment instructions
- Developer guides

## Need Help?
Check `documentation/README.md` for the complete documentation index.