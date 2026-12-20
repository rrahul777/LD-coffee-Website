# LD International Pvt. Ltd. — LD Coffee Works Website

Full-stack commercial & retail coffee supply platform built for **LD International Pvt. Ltd. (LD Coffee Works)** in Nepal, cleanly separated into **`frontend/`** and **`backend/`** applications.

---

## Project Folder Structure

```text
LDCloude-coffee-Website/
├── backend/                           # Express + TypeScript + MongoDB REST API (Port 5000, nodemon dev)
│   ├── nodemon.json                   # Auto-restart config watching src/**/*.ts via tsx
│   ├── src/
│   │   ├── config/env.ts              # Environment configuration loader
│   │   ├── db/connect.ts              # Cached Mongoose MongoDB connection (Atlas DNS fallback)
│   │   ├── middleware/auth.ts         # JWT cookie auth guard
│   │   ├── models/                    # Product, SiteSettings, Inquiry, ExchangeRate, AdminUser
│   │   ├── routes/                    # auth, currency, health, inquiries, media, products, settings, storefront, upload
│   │   ├── services/                  # email (Nodemailer), media (Sharp + BG removal), currency, security, seed, storefront-cache, validation
│   │   └── index.ts                   # Express API server, global rate limit & security headers
│   ├── scripts/                       # optimize-ui-images.mjs, prepare-hero-video.mjs, process-initial-assets.mjs, seed.ts
│   ├── uploads/                       # Persistent directory for /admin uploaded & optimized media (/api/media/*)
│   ├── .env.example
│   └── package.json
├── frontend/                          # Next.js 15 App Router Storefront & Admin UI (Port 3000)
│   ├── images-LD-coffee/              # Original logos, product photos & raw hero video
│   ├── public/media/                  # Processed logos, hero loop video, WebP/AVIF/PNG product & journey assets
│   ├── src/
│   │   ├── app/                       # page.tsx, layout.tsx, globals.css, robots.ts, sitemap.ts, admin/page.tsx, admin/login/page.tsx
│   │   ├── components/                # BrandIntroOverlay, CoffeeJourneySection, Footer, HeroSection, HeroVideoBackground,
│   │   │                              # Navbar, ProductCatalog, ProductDetailModal, ScrollRevealObserver,
│   │   │                              # SmoothScrollProvider, SocialIcons, StorefrontClient, SupportModal, SupportSection, admin/*
│   │   ├── lib/                       # backend.ts, coffee-stages.ts, format-currency.ts, jwt.ts, support.ts
│   │   ├── types/coffee.ts
│   │   └── middleware.ts              # Edge JWT guard for /admin/*
│   ├── next.config.ts                 # Proxies /api/* to backend, disabled prod source maps, CSP & security headers
│   ├── .env.example
│   └── package.json
├── context-prompt.txt                 # Complete project continuity & architecture specification
├── package.json                       # Root workspace orchestrator scripts
└── README.md
```

---

## Storefront & Key Features

- **Full-Viewport Video Hero & Scroll-Aware Navbar:** Full-screen looping hero video (`HeroVideoBackground`) with `Explore Catalog` CTA and bottom chapter cards; pill navbar hides cleanly when scrolling down and stays hidden when scrolling back up until Page 1 returns into view.
- **Synchronized Collection Showcase (`#craft-cup`):** Auto-looping showcase (every `3s`) cycling smoothly across all product visuals (`bg-transparent` floating cutouts over warm coffee lighting) paired with animated product details, pricing, and instant modal inspection (`ProductDetailModal`).
- **Dark Botanical Coffee Journey (`#journey`):** Sticky 6-stage orbital showcase (`Origin` → `Pour`) with GSAP ScrollTrigger transitions.
- **Mobile-Swipeable Product Catalog (`#beans` & `#machines`):** Responsive coffee-brown (`#593A29` / `#6A4632`) and creamy latte card (`#F4E6D6`) theme with horizontal touch-swipe tracks on mobile (`< 640px`), multi-column grids on tablet/desktop, multi-currency conversion (`NPR`, `USD`, `EUR`, `INR`), and dynamic pagination.
- **Direct Inquiries & Gmail Delivery (`#support`):** Clean contact card and inquiry form (WhatsApp, Facebook, Instagram, Gmail) without email underlines, plus MongoDB inquiry logging and instant Gmail SMTP HTML email dispatch.

---

## Seeded Product Catalog & Pricing

- **Golden Yak — 100% Arabica (Whole Beans):** 250g (`NPR 950`), 500g (`NPR 1,800`), 1kg (`NPR 3,400`)
- **Golden Yak — 100% Arabica (Ground Beans):** 250g (`NPR 980`), 500g (`NPR 1,850`), 1kg (`NPR 3,500`)
- **Golden Yak — Aluminium Coffee Capsules:** 15 pcs (`NPR 1,000`), 30 pcs (`NPR 2,000`), 60 pcs (`NPR 4,000`)
- **Commercial Beans (Happy Day):** 250g (`NPR 650`), 500g (`NPR 1,250`), 1kg (`NPR 2,000`)
- **LD Signature Commercial Coffee Brewer** (*La San Marco • LD Coffee Works*): **`NPR 25,000`**
- **LD Multi-Brew 3-in-1 Coffee Machine** (*La Cimbali • LD Coffee Works*): **`NPR 35,000`**
- **Automated Espresso Machine with Milk Dispenser** (*LD Coffee Works • `LDC-M01`*): **`NPR 35,000`**
- **4-in-1 Smart Milk Frother** (*LD Coffee Works • `LDC-B01`*): **`NPR 5,000`**

---

## Security Highlights

- **Admin Portal Protection (`/admin/login`):** HttpOnly `SameSite=Strict` JWT auth cookies, Edge middleware protection, password show/hide eye toggle, and a **6-character case-sensitive mixed alphanumeric SVG CAPTCHA** (uppercase + lowercase + numbers, single-use HMAC tokens).
- **Rate Limiting & Bot Protection:** Global per-IP Express rate limit (`180` req/min on `/api/*`), stricter auth/inquiry/upload limits, and silent honeypot validation blocking automated inquiry spam bots before DB or email dispatch.
- **Browser & Response Hardening:** `poweredByHeader: false`, `productionBrowserSourceMaps: false`, `Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Resource-Policy: same-site`, `Referrer-Policy`, `Permissions-Policy`, `X-DNS-Prefetch-Control: off`, and production `Strict-Transport-Security`.

---

## Why MongoDB Is Used

1. **Live Catalog & Pricing (`products`):** Add/edit/hide beans, capsules, and machines (with `/admin` image uploads immediately available on the public site) without changing code.
2. **Customer Inquiry Inbox (`inquiries`):** Safely saves every inquiry alongside Gmail SMTP dispatch logs.
3. **Settings, Exchange Rates & Auth (`sitesettings`, `exchangerates`, `adminusers`):** Persists editable business details, multi-currency FX rates, and bcrypt-hashed admin credentials.

---

## Quick Start (Development)

Ensure **MongoDB** (local or MongoDB Atlas URI in `backend/.env`) and **Node.js 22+** are installed.

```bash
# 1. Install dependencies
npm run install:all

# 2. Seed products, settings, exchange rates & admin account (from backend/.env)
npm run seed

# 3. Run backend (nodemon on port 5000) + frontend (Next.js on port 3000)
npm run dev
```

- **Storefront:** `http://localhost:3000`
- **Admin Login:** `http://localhost:3000/admin/login` (credentials configured in `backend/.env`)

---

## Direct Email Delivery Setup (Gmail SMTP)

1. Open Google Account → **Security** → enable **2-Step Verification** and generate a 16-character **App password**.
2. Set `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM_EMAIL`, and `SUPPORT_INBOX_EMAIL` inside `backend/.env`.
3. Restart the backend terminal once if already running, then test from `/admin` → **Brand, Hero & Contact** → **Send Live Test Email**.

---

## Production VPS Deployment Checklist

1. Stop any running dev server (`npm run dev`), then build cleanly:
   ```bash
   npm run build
   ```
2. Configure production secrets & origins in `backend/.env` & `frontend/.env.local` (`NODE_ENV=production`, `FRONTEND_URL`, `CORS_ORIGIN`, `NEXT_PUBLIC_SITE_URL`, real `SMTP_PASS`, and strong 64+ character `JWT_SECRET` / `CAPTCHA_SECRET`).
3. Ensure `backend/uploads/` sits on persistent storage so admin-uploaded images remain available across restarts/deploys.
4. Run both processes under PM2 / systemd (`npm --prefix backend run start` on Port `5000`, `npm --prefix frontend run start` on Port `3000`) behind Nginx or Caddy with TLS + Gzip/Brotli.
