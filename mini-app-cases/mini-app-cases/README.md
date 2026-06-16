# MergeVerse - Telegram Mini App

A Telegram Mini App for collecting, crafting, and trading digital gifts with giveaways and marketplace features.

## 🌟 Features

- **Gift Collection System** - Collect and manage digital gifts
- **Crafting Mechanism** - Combine gifts to create higher-level items
- **Marketplace** - Trade gifts with other users
- **Giveaways** - Participate in regular giveaways
- **Referral System** - Earn rewards by inviting friends
- **Payment Integration** - Support for TON and NowPayments
- **Admin Panel** - Comprehensive admin dashboard

## 🏗️ Architecture

This project consists of three main components:

### 1. Backend (NestJS)
- RESTful API with Swagger documentation
- PostgreSQL database with Prisma ORM
- JWT authentication
- Telegram bot integration
- Payment processing (TON, NowPayments)
- Email notifications

**Tech Stack:**
- NestJS 10
- Prisma 6
- PostgreSQL
- JWT, Passport
- Grammy (Telegram Bot)

### 2. Frontend (Next.js)
- Telegram Mini App interface
- React 19 with Next.js 16
- TailwindCSS for styling
- Telegram SDK integration
- Real-time updates

**Tech Stack:**
- Next.js 16
- React 19
- TailwindCSS 4
- Telegram Apps SDK
- Axios, React Query

### 3. Admin Panel (Next.js)
- User management
- Gift management
- Giveaway management
- Analytics and statistics
- Settings configuration

**Tech Stack:**
- Next.js 16
- React 19
- TailwindCSS 4
- React Query

## 🚀 Quick Start

### Local Development

#### Prerequisites
- Node.js 20+
- PostgreSQL 16+
- Yarn or npm
- Telegram Bot Token

#### Backend Setup

```bash
cd BACKEND

# Install dependencies
yarn install

# Configure environment variables
cp .env.production .env
# Edit .env with your values

# Run database migrations
npx prisma migrate dev

# Seed database
npx prisma db seed

# Start development server
yarn start:dev
```

Backend will run on http://localhost:6001
API docs available at http://localhost:6001/docs

#### Frontend Setup

```bash
cd FRONTEND

# Install dependencies
yarn install

# Start development server
yarn dev
```

Frontend will run on http://localhost:3000

#### Admin Panel Setup

```bash
cd ADMINPANEL

# Install dependencies
npm install

# Start development server
npm run dev
```

Admin panel will run on http://localhost:3001

### Production Deployment

For production deployment with Docker and automatic HTTPS, see **[DEPLOYMENT.md](./DEPLOYMENT.md)**

## 🌐 Production URLs

When deployed to `testappdgsg.sbs`:

- **Main App:** https://testappdgsg.sbs
- **API:** https://api.testappdgsg.sbs
- **Admin Panel:** https://admin.testappdgsg.sbs

## 📁 Project Structure

```
mini-app-cases/
├── BACKEND/                 # NestJS Backend API
│   ├── src/
│   │   ├── auth/           # Authentication module
│   │   ├── user/           # User management
│   │   ├── gift/           # Gift management
│   │   ├── giveaway/       # Giveaway system
│   │   ├── payment/        # Payment processing
│   │   ├── collection/     # Collection & crafting
│   │   ├── pack/           # Pack system
│   │   └── shared/         # Shared services (bot, email)
│   ├── prisma/
│   │   ├── schema.prisma   # Database schema
│   │   └── migrations/     # Database migrations
│   └── Dockerfile
│
├── FRONTEND/               # Next.js Frontend (Mini App)
│   ├── src/
│   │   ├── app/           # Next.js app directory
│   │   ├── components/    # React components
│   │   ├── hooks/         # Custom hooks
│   │   ├── lib/           # Utilities & API client
│   │   └── data/          # Mock data & constants
│   └── Dockerfile
│
├── ADMINPANEL/            # Next.js Admin Panel
│   ├── app/              # Next.js app directory
│   ├── lib/              # API client
│   ├── hooks/            # Custom hooks
│   └── Dockerfile
│
├── docker-compose.yml     # Docker orchestration
├── Caddyfile             # Caddy reverse proxy config
├── .env.example          # Environment variables template
└── DEPLOYMENT.md         # Deployment guide
```

## 🔧 Environment Variables

### Backend

```env
NODE_ENV=production
DATABASE_URL=postgresql://user:password@localhost:5432/mergeverse
PORT=6001
JWT_SECRET=your_jwt_secret
BOT_TOKEN=your_telegram_bot_token
NOWPAYMENTS_API_KEY=optional
TON_API_KEY=optional
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email
EMAIL_PASSWORD=your_password
```

### Frontend

```env
NEXT_PUBLIC_API_URL=https://api.testappdgsg.sbs/api
```

### Admin Panel

```env
NEXT_PUBLIC_API_URL=https://api.testappdgsg.sbs
```

## 📊 Database Schema

The application uses PostgreSQL with Prisma ORM. Key models include:

- **User** - User accounts with Telegram integration
- **Gift** - Gift items with rarity levels
- **Item** - User inventory items
- **CraftItem** - Items on crafting table
- **Giveaway** - Giveaway events
- **Entry** - Giveaway entries
- **Winner** - Giveaway winners
- **Payment** - Payment transactions
- **Auction** - Marketplace auctions
- **Bid** - Auction bids

See `BACKEND/prisma/schema.prisma` for full schema.

## 🔐 Authentication

- **Telegram Mini App Auth** - Uses Telegram initData for authentication
- **JWT Tokens** - Secure API access with JWT
- **Admin Auth** - Separate admin authentication

## 💳 Payment Integration

### Supported Payment Methods

1. **TON Blockchain**
   - Native TON payments
   - Wallet integration

2. **NowPayments**
   - Multiple cryptocurrencies
   - Fiat payment options

## 🎮 Features in Detail

### Gift System
- Multiple rarity levels: Common, Rare, Epic, Legendary, Mythic
- 11 levels per gift (L0-L10)
- Tradeable and non-tradeable variants

### Crafting System
- 4x4 crafting grid
- Combine two identical gifts to level up
- Visual crafting interface

### Giveaway System
- Scheduled giveaways
- Entry requirements
- Automatic winner selection
- Prize distribution

### Referral System
- Multi-level referral rewards
- Percentage-based or fixed rewards
- Full collection bonuses

### Marketplace
- Auction system
- Bid management
- Automatic settlement

## 🛠️ Development

### Database Management

```bash
# Create migration
npx prisma migrate dev --name migration_name

# Apply migrations
npx prisma migrate deploy

# Open Prisma Studio
npx prisma studio

# Reset database
npx prisma migrate reset
```

### Testing

```bash
# Backend tests
cd BACKEND
yarn test
yarn test:e2e
yarn test:cov

# Frontend tests
cd FRONTEND
yarn test
```

### Code Quality

```bash
# Linting
yarn lint

# Format code
yarn format
```

## 📱 Telegram Bot Setup

1. Create bot with [@BotFather](https://t.me/BotFather)
2. Get bot token
3. Set menu button to your mini app URL
4. Configure bot commands and description

## 🐳 Docker Deployment

The project includes complete Docker setup:

- **Multi-stage builds** for optimized images
- **Docker Compose** for orchestration
- **Caddy** for automatic HTTPS
- **PostgreSQL** for database
- **Health checks** for all services

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed instructions.

## 🔒 Security

- HTTPS enforced via Caddy
- CORS properly configured
- JWT token authentication
- SQL injection protection via Prisma
- Input validation with class-validator
- Environment variable isolation

## 📈 Monitoring

- Docker container health checks
- Caddy access logs
- Application logs via Docker
- Database connection pooling

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Commit changes
4. Push to branch
5. Create Pull Request

## 📄 License

This project is private and proprietary.

## 🆘 Support

For deployment issues, see [DEPLOYMENT.md](./DEPLOYMENT.md)

For development questions, check the code documentation and API docs.

## 🎯 Roadmap

- [ ] WebSocket support for real-time updates
- [ ] Advanced analytics dashboard
- [ ] Mobile app versions
- [ ] Additional payment providers
- [ ] NFT integration
- [ ] Social features

---

**Built with ❤️ for Telegram Mini Apps**
