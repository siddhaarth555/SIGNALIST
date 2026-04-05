# Signalist — Smart Stock Alerts & Market Dashboard

A full-stack Next.js 14 stock market app with real-time data, watchlists, price alerts, and email notifications.

## Tech Stack

- **Framework**: Next.js 14 (App Router) + TypeScript
- **Database**: MongoDB Atlas + Mongoose
- **Auth**: NextAuth.js (JWT + Credentials)
- **Charts**: TradingView Lightweight Charts + Recharts
- **Styling**: Tailwind CSS
- **Email**: Resend + React Email
- **Market Data**: Polygon.io

---

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Set up environment variables

Copy the example file and fill in your values:

```bash
cp .env.local.example .env.local
```

Edit `.env.local`:

```env
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster0.mongodb.net/signalist
NEXTAUTH_SECRET=any-random-string-32-chars-min
NEXTAUTH_URL=http://localhost:3000
POLYGON_API_KEY=your_polygon_api_key
RESEND_API_KEY=your_resend_api_key
```

### 3. Get your API keys

| Service | Free Tier | Link |
|---|---|---|
| MongoDB Atlas | 512MB free | https://mongodb.com/atlas |
| Polygon.io | 5 calls/min free | https://polygon.io |
| Resend | 100 emails/day free | https://resend.com |

### 4. Run the dev server

```bash
npm run dev
```

Open http://localhost:3000

---

## Project Structure

```
signalist/
├── app/
│   ├── auth/
│   │   ├── login/          # Login page
│   │   └── signup/         # Signup + onboarding
│   ├── dashboard/          # Main market dashboard
│   ├── search/             # Stock search
│   ├── watchlist/          # Watchlist + alerts management
│   ├── stock/[ticker]/     # Stock detail page
│   └── api/
│       ├── auth/           # NextAuth handler
│       ├── register/       # User registration
│       ├── watchlist/      # Watchlist CRUD
│       ├── alerts/         # Alert CRUD
│       ├── market/         # Market data proxy
│       ├── news/           # Financial news
│       └── search/         # Ticker search
├── components/
│   ├── layout/             # Navbar, AppLayout
│   ├── charts/             # MarketChart, TradingChart
│   ├── ui/                 # StockCard, StockTable, NewsCard
│   ├── alerts/             # AlertModal
│   └── watchlist/          # WatchlistButton
├── models/                 # Mongoose schemas (User, Watchlist, Alert)
├── lib/                    # DB connection, auth options, utils, polygon API
├── emails/                 # React Email templates
└── types/                  # TypeScript types
```

---

## Features

- ✅ Sign up with investment preferences (country, goals, risk tolerance)
- ✅ Secure login with JWT sessions
- ✅ Market dashboard with live chart + index overview
- ✅ Top stocks table with price, change, market cap
- ✅ Stock detail page with TradingView candlestick chart
- ✅ Technical analysis overview (buy/sell/neutral signals)
- ✅ Watchlist — add/remove stocks
- ✅ Price alerts — set above/below targets
- ✅ Financial news feed (via Polygon.io)
- ✅ Email templates (onboarding, price alerts)
- ✅ Route protection via NextAuth middleware
- ✅ Fully dark themed UI

---

## Pages

| Route | Description |
|---|---|
| `/auth/signup` | Registration with investment profile |
| `/auth/login` | Login |
| `/dashboard` | Market overview, top stocks, news |
| `/search` | Search stocks, add to watchlist |
| `/watchlist` | Manage watchlist + alerts |
| `/stock/[ticker]` | Stock detail with chart |

---

## MongoDB Collections

| Collection | Purpose |
|---|---|
| `users` | Auth + investment preferences |
| `watchlists` | Per-user stock watchlist items |
| `alerts` | Price/volume alert configurations |

---

## Deployment (Vercel)

1. Push to GitHub
2. Import to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

```bash
npm run build   # test build locally first
```
