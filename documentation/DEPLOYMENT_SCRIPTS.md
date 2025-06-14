# Deployment Scripts Documentation

This document explains all available deployment scripts in the `documentation/scripts/` directory.

## Available Scripts

### Auto Deploy Script
**File**: `auto-deploy.sh`
**Purpose**: Fully automated deployment with environment detection

```bash
./documentation/scripts/auto-deploy.sh
```

**Features**:
- Automatically detects hosting environment
- Sets up database connections
- Configures environment variables
- Deploys application
- Runs post-deployment checks

### Platform-Specific Scripts

#### Railway Deployment
**File**: `deploy-railway.sh`
**Purpose**: Deploy to Railway platform

```bash
./documentation/scripts/deploy-railway.sh
```

**Requirements**:
- Railway CLI installed
- GitHub repository connected
- PostgreSQL addon configured

#### Render Deployment
**File**: `deploy-render.sh`
**Purpose**: Deploy to Render platform

```bash
./documentation/scripts/deploy-render.sh
```

**Requirements**:
- Render account
- GitHub repository access
- Environment variables configured

#### Vercel Deployment
**File**: `deploy-vercel.sh`
**Purpose**: Deploy to Vercel platform

```bash
./documentation/scripts/deploy-vercel.sh
```

**Requirements**:
- Vercel CLI installed
- External database (PlanetScale/Neon)
- Environment variables set

### Local Setup Script
**File**: `local-setup.sh`
**Purpose**: Complete local development environment setup

```bash
./documentation/scripts/local-setup.sh
```

**Features**:
- Installs dependencies
- Sets up environment variables
- Initializes database
- Starts development server

## Script Usage Guidelines

### Prerequisites
Before running any deployment script:
1. Ensure Node.js 18+ is installed
2. Have a PostgreSQL database ready
3. Set up GitHub repository
4. Configure hosting platform account

### Environment Variables
All scripts require these environment variables:
```env
DATABASE_URL=postgresql://username:password@host:port/database
JWT_SECRET=32-character-random-string
NODE_ENV=production
```

### Running Scripts
Make scripts executable before running:
```bash
chmod +x documentation/scripts/*.sh
```

### Error Handling
All scripts include:
- Error checking and validation
- Rollback mechanisms
- Detailed logging
- Success/failure notifications

## Customization

### Modifying Scripts
To customize deployment scripts:
1. Copy the original script
2. Modify according to your needs
3. Test in development environment
4. Update documentation

### Adding New Platforms
To add support for new hosting platforms:
1. Create new script in `documentation/scripts/`
2. Follow naming convention: `deploy-[platform].sh`
3. Include error handling and validation
4. Update this documentation

## Troubleshooting

### Common Issues
- **Permission denied**: Run `chmod +x script-name.sh`
- **Command not found**: Install required CLI tools
- **Environment variables**: Verify all variables are set
- **Database connection**: Check DATABASE_URL format

### Getting Help
1. Check script output for specific error messages
2. Verify all prerequisites are met
3. Review platform-specific documentation
4. Check hosting platform status pages

## Script Maintenance

### Regular Updates
- Update scripts when platform APIs change
- Test scripts with new Node.js versions
- Review security best practices
- Update documentation accordingly

### Version Control
- Keep scripts in version control
- Tag stable versions
- Document breaking changes
- Maintain backward compatibility when possible