# Mergeverse Admin Panel

Administrative dashboard for managing Mergeverse game.

## Features

- 📊 **Dashboard** - Overview of key metrics
- 👥 **User Management** - Manage players and accounts
- 🎮 **Game Items** - Create and manage in-game items
- 🎯 **Level Management** - Configure game levels
- 📈 **Analytics** - Track game performance and user engagement
- ⚙️ **Settings** - Configure application settings

## Tech Stack

- **Next.js 16** with App Router
- **TypeScript**
- **Tailwind CSS**
- **React 19**

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Project Structure

```
mergeverse-admin-panel/
├── app/
│   ├── page.tsx              # Login page
│   ├── dashboard/
│   │   ├── layout.tsx        # Dashboard layout with sidebar
│   │   ├── page.tsx          # Main dashboard
│   │   ├── users/            # User management
│   │   ├── items/            # Game items management
│   │   ├── levels/           # Level management
│   │   ├── analytics/        # Analytics page
│   │   └── settings/         # Settings page
│   └── layout.tsx            # Root layout
└── public/                   # Static files
```

## Routes

- `/` - Login page
- `/dashboard` - Main dashboard
- `/dashboard/users` - User management
- `/dashboard/items` - Game items
- `/dashboard/levels` - Level configuration
- `/dashboard/analytics` - Analytics and reports
- `/dashboard/settings` - Application settings

## Future Enhancements

- [ ] Authentication with JWT
- [ ] Backend API integration
- [ ] Real-time data updates
- [ ] Charts and graphs (Chart.js/Recharts)
- [ ] Image upload for game items
- [ ] Role-based access control
- [ ] Export data functionality
- [ ] Dark mode toggle

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.
