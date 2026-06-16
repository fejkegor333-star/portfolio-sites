# 🚀 Quick Start Guide

Get your Telegram Mini App running in 5 minutes!

## Step 1: Prepare Your Server

```bash
# SSH into your server
ssh user@your-server-ip

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Install Docker Compose
sudo apt install docker-compose -y
```

## Step 2: Configure DNS

Point these domains to your server IP:
- `testappdgsg.sbs`
- `api.testappdgsg.sbs`
- `admin.testappdgsg.sbs`

## Step 3: Upload Project

```bash
# On your local machine
cd /path/to/mini-app-cases
tar -czf mergeverse.tar.gz --exclude='node_modules' --exclude='.next' --exclude='dist' .

# Upload to server
scp mergeverse.tar.gz user@your-server-ip:/home/user/

# On server
cd /home/user
tar -xzf mergeverse.tar.gz
cd mini-app-cases
```

## Step 4: Configure Environment

```bash
# Copy example
cp .env.example .env

# Generate secrets
echo "JWT_SECRET=$(openssl rand -base64 64)" >> .env
echo "POSTGRES_PASSWORD=$(openssl rand -base64 32)" >> .env

# Edit .env and add your Telegram bot token
nano .env
# Set BOT_TOKEN=your_bot_token_here
```

## Step 5: Deploy

```bash
# Make start script executable
chmod +x start.sh

# Run deployment
./start.sh
# Choose option 1 (Build and start all services)
```

## Step 6: Verify

Visit these URLs:
- ✅ https://testappdgsg.sbs (Frontend)
- ✅ https://api.testappdgsg.sbs (API)
- ✅ https://admin.testappdgsg.sbs (Admin)

## Step 7: Configure Telegram Bot

1. Open [@BotFather](https://t.me/BotFather)
2. Send `/setmenubutton`
3. Select your bot
4. Set URL: `https://testappdgsg.sbs`

## 🎉 Done!

Your Telegram Mini App is now live with automatic HTTPS!

## Common Commands

```bash
# View logs
docker-compose logs -f

# Restart services
docker-compose restart

# Stop everything
docker-compose down

# Backup database
docker-compose exec postgres pg_dump -U mergeverse mergeverse > backup.sql
```

## Need Help?

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed documentation.
