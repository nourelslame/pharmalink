#!/bin/bash

# PharmaLink DZ - Production Deployment Script
# Usage: ./deploy.sh

set -e

echo "🚀 Starting PharmaLink DZ deployment..."

# 1. Pull latest code (if using git)
# git pull origin main

# 2. Build backend
echo "📦 Building backend..."
cd backend
npm install
npm run build
cd ..

# 3. Build frontend
echo "🎨 Building frontend..."
cd frontend
npm install
npm run build
cd ..

# 4. Start/Restart services with Docker Compose
echo "🐳 Starting Docker containers..."
docker-compose -f docker-compose.prod.yml down
docker-compose -f docker-compose.prod.yml up -d --build

echo "✅ Deployment completed successfully!"
echo "🌐 Platform is now running at http://localhost (or your configured domain)"
