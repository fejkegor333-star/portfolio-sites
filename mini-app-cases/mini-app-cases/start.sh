#!/bin/bash

# MergeVerse Deployment Script
# This script helps you deploy the application quickly

set -e

echo "🚀 MergeVerse Deployment Script"
echo "================================"
echo ""

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

# Check if Docker Compose is installed (v2 or v1)
if ! docker compose version &> /dev/null && ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

# Determine which docker compose command to use
if docker compose version &> /dev/null; then
    DOCKER_COMPOSE="docker compose"
else
    DOCKER_COMPOSE="docker-compose"
fi

# Check if .env file exists
if [ ! -f .env ]; then
    echo "⚠️  .env file not found!"
    echo "📝 Creating .env from .env.example..."
    cp .env.example .env
    echo ""
    echo "⚠️  IMPORTANT: Please edit .env file with your actual values before continuing!"
    echo "   Required variables:"
    echo "   - POSTGRES_PASSWORD"
    echo "   - JWT_SECRET"
    echo "   - BOT_TOKEN"
    echo ""
    read -p "Press Enter after you've configured .env file..."
fi

echo "🔍 Checking environment variables..."
source .env

if [ -z "$JWT_SECRET" ] || [ "$JWT_SECRET" == "your_jwt_secret_here_change_this_to_random_string" ]; then
    echo "❌ JWT_SECRET is not set or using default value!"
    echo "   Generate one with: openssl rand -base64 64"
    exit 1
fi

if [ -z "$BOT_TOKEN" ] || [ "$BOT_TOKEN" == "your_telegram_bot_token_here" ]; then
    echo "❌ BOT_TOKEN is not set or using default value!"
    echo "   Get your bot token from @BotFather on Telegram"
    exit 1
fi

if [ -z "$POSTGRES_PASSWORD" ] || [ "$POSTGRES_PASSWORD" == "your_secure_password_here" ]; then
    echo "❌ POSTGRES_PASSWORD is not set or using default value!"
    echo "   Generate one with: openssl rand -base64 32"
    exit 1
fi

echo "✅ Environment variables configured"
echo ""

# Ask user what to do
echo "What would you like to do?"
echo "1) Build and start all services"
echo "2) Start existing services"
echo "3) Stop all services"
echo "4) View logs"
echo "5) Rebuild and restart"
echo "6) Clean everything (WARNING: deletes all data)"
echo ""
read -p "Enter your choice (1-6): " choice

case $choice in
    1)
        echo "🏗️  Building Docker images..."
        $DOCKER_COMPOSE build
        echo ""
        echo "🚀 Starting services..."
        $DOCKER_COMPOSE up -d
        echo ""
        echo "⏳ Waiting for services to be ready..."
        sleep 10
        echo ""
        echo "📊 Service status:"
        $DOCKER_COMPOSE ps
        echo ""
        echo "✅ Deployment complete!"
        echo ""
        echo "🌐 Your application should be available at:"
        echo "   - Frontend: https://testappdgsg.sbs"
        echo "   - API: https://api.testappdgsg.sbs"
        echo "   - Admin: https://admin.testappdgsg.sbs"
        echo ""
        echo "📝 View logs with: $DOCKER_COMPOSE logs -f"
        ;;
    2)
        echo "🚀 Starting services..."
        $DOCKER_COMPOSE up -d
        echo ""
        $DOCKER_COMPOSE ps
        ;;
    3)
        echo "🛑 Stopping services..."
        $DOCKER_COMPOSE down
        echo "✅ Services stopped"
        ;;
    4)
        echo "📋 Showing logs (Ctrl+C to exit)..."
        $DOCKER_COMPOSE logs -f
        ;;
    5)
        echo "🔄 Rebuilding and restarting..."
        $DOCKER_COMPOSE down
        $DOCKER_COMPOSE build
        $DOCKER_COMPOSE up -d
        echo ""
        $DOCKER_COMPOSE ps
        echo "✅ Services rebuilt and restarted"
        ;;
    6)
        echo "⚠️  WARNING: This will delete all data including database!"
        read -p "Are you sure? (yes/no): " confirm
        if [ "$confirm" == "yes" ]; then
            echo "🗑️  Cleaning everything..."
            $DOCKER_COMPOSE down -v
            echo "✅ All data cleaned"
        else
            echo "❌ Cancelled"
        fi
        ;;
    *)
        echo "❌ Invalid choice"
        exit 1
        ;;
esac
