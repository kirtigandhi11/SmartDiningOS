#!/bin/bash

# SmartDiningOS Setup Script
echo "🚀 Setting up SmartDiningOS..."

# Check if .env exists
if [ ! -f .env ]; then
  echo "📝 Creating .env file from .env.example..."
  cp .env.example .env
  echo "⚠️  Please update .env with your configuration"
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Generate Prisma client
echo "🔧 Generating Prisma client..."
npm run db:generate

echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Update .env with your database URL and other configuration"
echo "2. Run 'npm run db:migrate' to set up your database"
echo "3. Run 'npm run dev' to start the development server"

