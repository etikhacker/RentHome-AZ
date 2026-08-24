# 🏠 RentHome AZ

> A real estate rental platform for Azerbaijan — browse, list, and message about rental homes, in three languages.

🔗 **Live demo:** [rent-home-az.vercel.app](https://rent-home-az.vercel.app)

<!-- 📸 Add screenshots/GIF: listing browse page, listing detail, real-time chat, admin panel -->
<!-- ![screenshot](./docs/screenshot-1.png) -->

---

## 🧩 Problem

Renters in Azerbaijan often rely on scattered social media posts to find housing. RentHome AZ centralizes rental listings with real-time messaging between landlords and tenants, multilingual support, and an admin panel to keep listings moderated.

## ✨ Features

- 🌍 **Multilingual UI** — Azerbaijani, English, and Russian via `next-intl`
- 🛠️ **Admin panel** — manage listings, users, and moderation
- 🔔 **Push notifications** — real-time alerts for new messages or listing activity
- 💬 **Real-time messaging** — landlords and tenants chat directly in-app
- ❤️ **Favorites** — save listings to revisit later

## 🏗️ Architecture

```
┌─────────────────┐      ┌──────────────────────┐
│  Next.js 14 App    │ ───▶ │  Supabase (Postgres,  │
│  (App Router)        │      │  Auth, Realtime)        │
└─────────────────┘      └──────────────────────┘
        │                              │
        ▼                              ▼
┌─────────────────┐      ┌──────────────────────┐
│  next-intl           │      │  Realtime channels      │
│  (AZ / EN / RU)      │      │  (chat, notifications)  │
└─────────────────┘      └──────────────────────┘
```

- **Frontend:** Next.js 14 (App Router)
- **Backend/DB:** Supabase — schema managed via Supabase MCP migrations
- **Realtime:** Supabase Realtime powers live chat and notifications
- **i18n:** `next-intl` for AZ/EN/RU translations

## 🛠️ Tech Stack

![Next.js](https://img.shields.io/badge/-Next.js-000000?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/-TypeScript-007ACC?style=flat-square&logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/-Supabase-3ECF8E?style=flat-square&logo=supabase&logoColor=white)
![Vercel](https://img.shields.io/badge/-Vercel-000000?style=flat-square&logo=vercel)

## 🚀 Getting Started

```bash
# 1. Clone the repo
git clone https://github.com/etikhacker/RentHome-AZ.git
cd RentHome-AZ

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env.local
```

Fill in `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

```bash
# 4. Apply database schema (via Supabase CLI/MCP migrations)
supabase db push

# 5. Run the dev server
npm run dev
```

App runs at `http://localhost:3000`.

## 📌 Status

Actively maintained. Recently shipped — multilingual support and real-time messaging are the newest additions.

## 📄 License

MIT
