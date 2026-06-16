# Deployment Guide for testappdgsg.sbs

This guide will help you deploy the Telegram Mini App (MergeVerse) on your server with automatic HTTPS via Caddy.

## 🚀 Quick Start

### Prerequisites

1. **Server Requirements:**
   - Ubuntu 20.04+ or similar Linux distribution
   - Minimum 2GB RAM, 2 CPU cores
   - 20GB+ disk space
   - Docker and Docker Compose installed
   - Domain `testappdgsg.sbs` pointed to your server's IP address

2. **DNS Configuration:**
   Configure the following DNS A records pointing to your server IP:
   ```
   testappdgsg.sbs          → Your Server IP
   api.testappdgsg.sbs      → Your Server IP
   admin.testappdgsg.sbs    → Your Server IP
   ```

3. **Telegram Bot:**
   - Create a bot via [@BotFather](https://t.me/BotFather)
   - Get your bot token
   - Configure the bot's menu button to open your mini app URL

### Installation Steps

#### 1. Install Docker and Docker Compose

```bash
# Update system packages
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Install Docker Compose
sudo apt install docker-compose -y

# Add your user to docker group
sudo usermod -aG docker $USER

# Log out and log back in for group changes to take effect
```

#### 2. Upload Project to Server

```bash
# On your local machine, create a tarball (excluding node_modules)
cd /path/to/mini-app-cases
tar -czf mergeverse.tar.gz \
  --exclude='node_modules' \
  --exclude='.next' \
  --exclude='dist' \
  --exclude='.git' \
  .

# Upload to server
scp mergeverse.tar.gz user@your-server-ip:/home/user/

# On the server, extract
cd /home/user
tar -xzf mergeverse.tar.gz
cd mini-app-cases
```

#### 3. Configure Environment Variables

```bash
# Copy the example environment file
cp .env.example .env

# Edit the .env file with your actual values
nano .env
```

**Required Environment Variables:**

```env
# Database
POSTGRES_USER=mergeverse
POSTGRES_PASSWORD=YOUR_SECURE_PASSWORD_HERE
POSTGRES_DB=mergeverse

# Backend
JWT_SECRET=YOUR_RANDOM_JWT_SECRET_HERE
BOT_TOKEN=YOUR_TELEGRAM_BOT_TOKEN

# Optional: Payment providers
NOWPAYMENTS_API_KEY=your_key_if_using_nowpayments
NOWPAYMENTS_IPN_SECRET=your_secret_if_using_nowpayments
TON_API_KEY=your_ton_api_key_if_using_ton

# Optional: Email configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_app_password
EMAIL_FROM=noreply@testappdgsg.sbs
```

**Generate Secure Secrets:**

```bash
# Generate JWT secret
openssl rand -base64 64

# Generate PostgreSQL password
openssl rand -base64 32
```

#### 4. Build and Start Services

```bash
# Build all Docker images
docker-compose build

# Start all services
docker-compose up -d

# Check if all services are running
docker-compose ps

# View logs
docker-compose logs -f
```

#### 5. Initialize Database

The database will be automatically initialized on first startup. The `docker-compose.yml` includes commands to:
- Run Prisma migrations
- Seed the database with initial data

To manually run migrations or seed:

```bash
# Run migrations
docker-compose exec backend npx prisma migrate deploy

# Seed database
docker-compose exec backend npx prisma db seed
```

#### 6. Verify Deployment

Check that all services are accessible:

```bash
# Check frontend
curl -I https://testappdgsg.sbs

# Check API
curl -I https://api.testappdgsg.sbs/api/health

# Check admin panel
curl -I https://admin.testappdgsg.sbs
```

Visit in your browser:
- **Frontend (Mini App):** https://testappdgsg.sbs
- **Admin Panel:** https://admin.testappdgsg.sbs
- **API Docs:** https://api.testappdgsg.sbs/docs (only in development mode)

## 🔧 Configuration Details

### Service Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Internet (HTTPS)                      │
└───────────────────┬─────────────────────────────────────┘
                    │
        ┌───────────┴───────────┐
        │   Caddy (Port 80/443) │  ← Auto HTTPS/SSL
        └───────────┬───────────┘
                    │
        ┌───────────┴───────────────────────┐
        │                                   │
┌───────▼────────┐  ┌──────▼──────┐  ┌─────▼──────┐
│   Frontend     │  │   Backend   │  │   Admin    │
│  (Next.js)     │  │  (NestJS)   │  │  (Next.js) │
│   Port 3000    │  │  Port 6001  │  │  Port 3001 │
└────────────────┘  └──────┬──────┘  └────────────┘
                           │
                    ┌──────▼──────┐
                    │  PostgreSQL │
                    │  Port 5432  │
                    └─────────────┘
```

### Domain Mapping

- `testappdgsg.sbs` → Frontend (Telegram Mini App)
- `api.testappdgsg.sbs` → Backend API
- `admin.testappdgsg.sbs` → Admin Panel

### Ports

- **80** - HTTP (auto-redirects to HTTPS)
- **443** - HTTPS (Caddy)
- **3000** - Frontend (internal)
- **3001** - Admin Panel (internal)
- **6001** - Backend API (internal)
- **5432** - PostgreSQL (internal)

## 📱 Telegram Bot Configuration

### 1. Set Bot Menu Button

Use [@BotFather](https://t.me/BotFather) to configure your bot:

```
/setmenubutton
[Select your bot]
[Provide button text]: Play MergeVerse
[Provide Web App URL]: https://testappdgsg.sbs
```

### 2. Set Bot Commands (Optional)

```
/setcommands
[Select your bot]

start - Launch the app
help - Get help
```

### 3. Configure Bot Description

```
/setdescription
[Select your bot]
[Enter description of your bot]
```

## 🔄 Maintenance Commands

### View Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f caddy
docker-compose logs -f postgres
```

### Restart Services

```bash
# Restart all services
docker-compose restart

# Restart specific service
docker-compose restart backend
docker-compose restart frontend
```

### Update Application

```bash
# Pull latest changes (if using git)
git pull

# Rebuild and restart
docker-compose down
docker-compose build
docker-compose up -d
```

### Database Backup

```bash
# Create backup
docker-compose exec postgres pg_dump -U mergeverse mergeverse > backup_$(date +%Y%m%d_%H%M%S).sql

# Restore backup
docker-compose exec -T postgres psql -U mergeverse mergeverse < backup_20240331_120000.sql
```

### Database Migrations

```bash
# Create new migration
docker-compose exec backend npx prisma migrate dev --name migration_name

# Apply migrations in production
docker-compose exec backend npx prisma migrate deploy

# Reset database (WARNING: deletes all data)
docker-compose exec backend npx prisma migrate reset
```

## 🛡️ Security Considerations

1. **Firewall Configuration:**
   ```bash
   # Allow only necessary ports
   sudo ufw allow 22/tcp    # SSH
   sudo ufw allow 80/tcp    # HTTP
   sudo ufw allow 443/tcp   # HTTPS
   sudo ufw enable
   ```

2. **SSL/TLS:**
   - Caddy automatically obtains and renews Let's Encrypt certificates
   - Certificates are stored in Docker volume `caddy_data`

3. **Environment Variables:**
   - Never commit `.env` file to version control
   - Use strong, random passwords
   - Rotate secrets regularly

4. **Database Security:**
   - PostgreSQL is only accessible within Docker network
   - Use strong database password
   - Regular backups

## 🐛 Troubleshooting

### Services Not Starting

```bash
# Check service status
docker-compose ps

# Check logs for errors
docker-compose logs backend
docker-compose logs frontend
```

### Database Connection Issues

```bash
# Check if PostgreSQL is running
docker-compose ps postgres

# Check database logs
docker-compose logs postgres

# Test database connection
docker-compose exec backend npx prisma db push
```

### SSL Certificate Issues

```bash
# Check Caddy logs
docker-compose logs caddy

# Ensure DNS is properly configured
dig testappdgsg.sbs
dig api.testappdgsg.sbs
dig admin.testappdgsg.sbs

# Restart Caddy
docker-compose restart caddy
```

### Frontend/Backend Not Communicating

1. Check CORS settings in `BACKEND/src/main.ts`
2. Verify API URL in frontend environment variables
3. Check network connectivity between containers:
   ```bash
   docker-compose exec frontend ping backend
   ```

### Clear All Data and Restart

```bash
# WARNING: This will delete all data
docker-compose down -v
docker-compose up -d
```

## 📊 Monitoring

### Check Service Health

```bash
# Check all containers
docker-compose ps

# Check resource usage
docker stats

# Check disk usage
docker system df
```

### Application Logs

Caddy logs are stored in:
- Frontend: `/var/log/caddy/frontend.log`
- Backend: `/var/log/caddy/backend.log`
- Admin: `/var/log/caddy/admin.log`

Access logs:
```bash
docker-compose exec caddy cat /var/log/caddy/frontend.log
```

## 🔐 Admin Panel Access

1. Navigate to https://admin.testappdgsg.sbs
2. Login with admin credentials
3. Default admin user should be created via database seed

To create admin user manually:
```bash
docker-compose exec backend npx prisma studio
# Then update user role to ADMIN in the UI
```

## 📝 Environment Variables Reference

### Backend (.env)

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `NODE_ENV` | Environment mode | Yes | production |
| `DATABASE_URL` | PostgreSQL connection string | Yes | - |
| `PORT` | Backend port | No | 6001 |
| `JWT_SECRET` | JWT signing secret | Yes | - |
| `BOT_TOKEN` | Telegram bot token | Yes | - |
| `NOWPAYMENTS_API_KEY` | NowPayments API key | No | - |
| `NOWPAYMENTS_IPN_SECRET` | NowPayments IPN secret | No | - |
| `TON_API_KEY` | TON API key | No | - |
| `EMAIL_HOST` | SMTP host | No | - |
| `EMAIL_PORT` | SMTP port | No | 587 |
| `EMAIL_USER` | SMTP username | No | - |
| `EMAIL_PASSWORD` | SMTP password | No | - |
| `EMAIL_FROM` | From email address | No | - |

### Frontend

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `NEXT_PUBLIC_API_URL` | Backend API URL | No | https://api.testappdgsg.sbs/api |

### Admin Panel

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `NEXT_PUBLIC_API_URL` | Backend API URL | No | https://api.testappdgsg.sbs |

## 🚀 Performance Optimization

### Production Build Optimization

The Docker images are optimized for production:
- Multi-stage builds to reduce image size
- Production dependencies only
- Gzip compression enabled in Caddy
- Static asset caching

### Scaling

To scale services:
```bash
# Scale frontend to 3 instances
docker-compose up -d --scale frontend=3

# Scale backend to 2 instances
docker-compose up -d --scale backend=2
```

Note: You'll need to configure Caddy load balancing for multiple instances.

## 📞 Support

For issues or questions:
1. Check the logs: `docker-compose logs -f`
2. Review this documentation
3. Check Docker and Caddy documentation
4. Verify DNS and firewall settings

## 🎉 Success Checklist

- [ ] Server has Docker and Docker Compose installed
- [ ] DNS records configured for all subdomains
- [ ] `.env` file created with all required variables
- [ ] Telegram bot created and configured
- [ ] Services built and started: `docker-compose up -d`
- [ ] All services showing as healthy: `docker-compose ps`
- [ ] HTTPS certificates obtained automatically by Caddy
- [ ] Frontend accessible at https://testappdgsg.sbs
- [ ] API accessible at https://api.testappdgsg.sbs
- [ ] Admin panel accessible at https://admin.testappdgsg.sbs
- [ ] Telegram mini app opens correctly in Telegram
- [ ] Database seeded with initial data
- [ ] Firewall configured to allow only necessary ports

---

**Congratulations! Your Telegram Mini App is now deployed and running with automatic HTTPS! 🎊**
