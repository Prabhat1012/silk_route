# 🛠️ Deployment Scripts

Automated scripts for quick setup and deployment of the Silk Route platform.

## Local Development

### `local-setup.sh`
Complete automated setup for local development:
```bash
chmod +x local-setup.sh
./local-setup.sh
```

Features:
- Checks prerequisites (Node.js, npm)
- Installs dependencies
- Creates environment configuration
- Sets up database connection
- Builds application
- Creates helper scripts

### `auto-deploy.sh`
Advanced deployment script with multiple options:
```bash
./auto-deploy.sh deploy      # Full local deployment
./auto-deploy.sh railway     # Railway guide
./auto-deploy.sh render      # Render guide
./auto-deploy.sh vercel      # Vercel guide
```

## Cloud Platform Scripts

### `deploy-railway.sh`
One-click Railway deployment:
```bash
./deploy-railway.sh
```
- Installs Railway CLI
- Creates project with PostgreSQL
- Sets environment variables
- Deploys application

### `deploy-render.sh`
Render deployment helper:
```bash
./deploy-render.sh
```
- Creates render.yaml configuration
- Provides manual setup instructions
- Configures build and start commands

### `deploy-vercel.sh`
Vercel deployment setup:
```bash
./deploy-vercel.sh
```
- Creates vercel.json configuration
- Installs Vercel CLI
- Provides database setup guidance

## Usage Tips

1. **Make scripts executable**: `chmod +x *.sh`
2. **For Windows**: Use Git Bash or WSL to run shell scripts
3. **Check prerequisites**: Ensure Node.js 18+ is installed
4. **Database required**: Set up PostgreSQL database before deployment

## Support

All scripts include:
- Prerequisite checking
- Error handling
- Detailed progress information
- Help instructions
- Troubleshooting guidance