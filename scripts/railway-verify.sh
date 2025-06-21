#!/bin/bash

echo "Verifying Railway deployment readiness..."

# Check required files
FILES=("railway.json" "nixpacks.toml" "build.js" "start-production.js" "Procfile")
for file in "${FILES[@]}"; do
    if [ -f "$file" ]; then
        echo "✓ $file found"
    else
        echo "✗ $file missing"
        exit 1
    fi
done

# Check package.json scripts
if grep -q '"start"' package.json; then
    echo "✓ Start script configured"
else
    echo "✗ Start script not properly configured"
    exit 1
fi

# Check health endpoint response
if curl -s http://localhost:5000/api/health | grep -q "healthy"; then
    echo "✓ Health endpoint responding"
else
    echo "✗ Health endpoint not responding"
    exit 1
fi

echo "🚀 Ready for Railway deployment!"