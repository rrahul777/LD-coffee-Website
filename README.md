# LD International Pvt. Ltd. — LD Coffee Works Website

Production-grade full-stack commercial & retail coffee supply platform built for **LD International Pvt. Ltd. (LD Coffee Works)** in Nepal.  
**Business Model:** Commercial & retail supplier of roasted coffee bean packets (`250g`, `500g`, `1kg`, plus HoReCa wholesale bulk orders) and commercial/industrial coffee machines (not a walk-in café).

---

## Visual Project Structure

```text
LDCloude-coffee-Website/
├── images-LD-coffee/                  # Original brand logo & product source photos
├── public/
│   └── media/                         # Pre-processed transparent PNG, WebP, AVIF & favicon assets
│       ├── logo-transparent.png       # High-res transparent logo (Navbar, Footer, 3D Cup, Emails)
│       ├── logo-transparent.webp
│       ├── logo-cup-decal.png
│       ├── favicon.png
│       ├── golden-yak-beans.{png,webp,avif}
│       ├── ld-commercial-brewer.{png,webp,avif}
│       └── ld-barista-frother.{png,webp,avif}
├── uploads/                           # Persistent runtime directory for /admin uploaded & processed media
├── scripts/
│   ├── process-initial-assets.mjs     # Sharp + AI background-removal asset generator
│   └── seed.ts                        # Idempotent MongoDB seeder (Settings, Products, Rates, Admin)
├── src/
│   ├── app/
│   │   ├── layout.tsx                 # Global typography (Cormorant Garamond, Plus Jakarta Sans, JetBrains Mono)
│   │   ├── globals.css                # Editorial coffee palette & responsive styling
│   │   ├── page.tsx                   # SSR Storefront entry (dynamic DB settings, products, live NPR rates)
│   │   ├── admin/
│   │   │   ├── login/page.tsx         # CAPTCHA-protected Admin Login UI
│   │   │   └── page.tsx               # Protected /admin control dashboard entry
│   │   └── api/
│   │       ├── auth/
│   │       │   ├── captcha/route.ts   # Cryptographic HMAC SVG Math CAPTCHA generator
│   │       │   ├── login/route.ts     # Rate-limited bcrypt + CAPTCHA login (HttpOnly JWT cookie)
│   │       │   ├── logout/route.ts    # Session cookie termination
│   │       │   └── me/route.ts        # Current authenticated admin inspection
│   │       ├── currency/route.ts      # Live exchange rate sync (open.er-api.com / Frankfurter) + overrides
│   │       ├── health/route.ts        # Database & service healthcheck endpoint
│   │       ├── inquiries/
│   │       │   ├── route.ts           # Rate-limited customer inquiry submission + Nodemailer dispatch
│   │       │   └── [id]/route.ts      # Admin status updates & branded HTML email replies
│   │       ├── media/[...slug]/route.ts # Hardened local upload streamer (path-traversal safe)
│   │       ├── products/
│   │       │   ├── route.ts           # Dynamic product catalog GET & admin POST
│   │       │   └── [id]/route.ts      # Admin product PUT & DELETE
│   │       ├── settings/route.ts      # Dynamic Brand, Hero, Contact, Social & SEO settings API
│   │       └── upload/route.ts        # Sharp enhancement + AI background removal upload pipeline
│   ├── components/
│   │   ├── CoffeeCup3D.tsx            # Interactive React Three Fiber 3D white cup with wrapped LD logo
│   │   ├── HeroSection.tsx            # Delta-inspired warm cocoa hero (#2B1B14) & forest-green craft chapter
│   │   ├── Navbar.tsx                 # Floating frosted-blur glass header (logo-light), pill switcher & mobile drawer
│   │   ├── ProductCatalog.tsx         # Compact product grid with category filters & live currency toggles
│   │   ├── ProductDetailModal.tsx     # Click-to-open modal with weight tiers, grinds, specs & WhatsApp/Support actions
│   │   ├── SocialIcons.tsx            # Official icon-only SVG badges (WhatsApp, Facebook, Messenger, Instagram, Gmail)
│   │   ├── SupportSection.tsx         # Icon-only social channels + In-website & Gmail email forms
│   │   ├── SupportModal.tsx           # Quick-order & wholesale Contact Support modal (Escape & backdrop dismissible)
│   │   ├── FloatingSupportWidget.tsx  # Persistent floating Contact Support launcher
│   │   ├── Footer.tsx                 # Warm cocoa footer with light logo variant & icon-only social badges
│   │   ├── StorefrontClient.tsx       # Client storefront coordinator
│   │   └── admin/
│   │       ├── AdminDashboardClient.tsx # Full zero-code /admin dashboard (5 management tabs)
│   │       └── ProductEditorModal.tsx   # Dynamic product, weight-tier & auto-image-enhancement editor
│   ├── lib/
│   │   ├── currency.ts                # Server-side NPR formatting & live FX rate caching
│   │   ├── db.ts                      # Cached Mongoose MongoDB connection
│   │   ├── email.ts                   # Nodemailer dispatcher + branded HTML templates w/ CID logo
│   │   ├── format-currency.ts         # Client-safe Nepali/Indian & international currency formatter
│   │   ├── jwt.ts                     # Edge-safe JWT session signing/verification (jose)
│   │   ├── media.ts                   # Sharp enhancement + @imgly/background-removal-node pipeline
│   │   ├── security.ts                # Rate limiting, HMAC CAPTCHA, magic-byte file verification
│   │   ├── seed.ts                    # Auto-seed logic for first boot & CLI seeding
│   │   └── support.ts                 # Pre-filled WhatsApp, Gmail Web & mailto URL builders
│   ├── models/                        # Mongoose schemas (AdminUser, ExchangeRate, Inquiry, Product, SiteSettings)
│   ├── types/coffee.ts                # Strict TypeScript DTO interfaces
│   ├── middleware.ts                  # Edge JWT route guard for /admin/* (same-origin URL redirect)
├── next.config.ts                     # CSP, X-Frame-Options, nosniff headers & external package config
├── eslint.config.mjs                  # ESLint flat configuration
├── tsconfig.json                      # Strict TypeScript configuration (strict: true)
└── package.json
```

---

## Tech Stack & Security Architecture

- **Framework:** Next.js 15 (App Router) + React 19 + TypeScript (`strict: true`)
- **UI, Motion & 3D:** Tailwind CSS v4, GSAP (`ScrollTrigger` + responsive `matchMedia()`), Framer Motion, Three.js / React Three Fiber
- **Database:** MongoDB + Mongoose (`SiteSettings`, `Product`, `ExchangeRate`, `Inquiry`, `AdminUser`)
- **Media Engine:** `sharp` + `@imgly/background-removal-node` generating responsive PNG, WebP, and AVIF variants with automatic aspect-ratio binding
- **Email Service:** `nodemailer` with responsive HTML templates embedding the high-resolution transparent-background LD Coffee Works logo (`CID` + preview data URI)
- **Security Hardening:**
  - `bcryptjs` password hashing (cost 12)
  - `HttpOnly`, `SameSite=Strict`, `Secure` (on HTTPS production) JWT session cookies (`jose`)
  - Self-contained cryptographic HMAC-SHA256 SVG Math CAPTCHA (single-use nonce + 5-min expiry; optional Cloudflare Turnstile support)
  - `zod` schema validation on every API route
  - IP-based sliding rate limiters on `/api/auth/login`, `/api/auth/captcha`, `/api/inquiries`, and `/api/upload`
  - Magic-byte file validation on uploads & strict path-traversal guards on `/api/media/[...slug]`
  - HTTP Security Headers (`Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`)

---

## Environment Variables Reference (`.env.example`)

Copy `.env.example` to `.env.local` (for local development) or `.env.production` / `.env` (for production server):

```env
MONGODB_URI=mongodb://127.0.0.1:27017/ld_coffee_works
JWT_SECRET=replace-with-64-char-cryptographic-jwt-secret
CAPTCHA_SECRET=replace-with-64-char-cryptographic-captcha-secret

ADMIN_EMAIL=admin@ldcoffeeworks.com
ADMIN_PASSWORD=LdCoffee@2026!
ADMIN_NAME=LD Coffee Administrator

NEXT_PUBLIC_SITE_URL=https://yourdomain.com

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=ldcoffeeworks@gmail.com
SMTP_PASS=your-gmail-app-password
SMTP_FROM_NAME=LD International Pvt. Ltd. (LD Coffee Works)
SMTP_FROM_EMAIL=ldcoffeeworks@gmail.com
SUPPORT_INBOX_EMAIL=ldcoffeeworks@gmail.com

NEXT_PUBLIC_TURNSTILE_SITE_KEY=
TURNSTILE_SECRET_KEY=
EXCHANGE_RATE_API_URL=https://open.er-api.com/v6/latest/NPR
```

---

## Local Development & Verification

Ensure **MongoDB** is running locally on `127.0.0.1:27017` and **Node.js 22+** is installed.

```bash
# 1. Install dependencies
npm install --legacy-peer-deps

# 2. Process local images into transparent logo & WebP/AVIF product assets
npm run process-assets

# 3. Seed MongoDB with initial catalog, NPR 17,00,000 flagship machine, and admin user
npm run seed

# 4. Run development server
npm run dev

# 5. Typecheck, lint, and verify production build
npm run typecheck
npm run lint
npm run build
npm run start
```

Open:
- Storefront: `http://localhost:3000`
- Protected Admin Dashboard: `http://localhost:3000/admin`

---

## Ubuntu Server Production Deployment (PM2 + Nginx)

Run these commands directly on your Ubuntu 22.04/24.04 VPS:

```bash
# 1. Install Node.js 22 LTS & PM2
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y nodejs mongodb-org nginx
sudo npm install -g pm2

# 2. Clone repository & configure production environment
git clone <your-repo-url> /var/www/ld-coffee
cd /var/www/ld-coffee
cp .env.example .env.local
nano .env.local   # Set strong JWT_SECRET, CAPTCHA_SECRET, ADMIN_PASSWORD, and Gmail App Password

# 3. Install, process assets, seed database, and build
npm install --legacy-peer-deps
npm run process-assets
npm run seed
npm run build

# 4. Launch under PM2 with auto-restart on server boot
pm2 start npm --name "ld-coffee-web" -- start
pm2 save
pm2 startup
```

### Nginx Reverse Proxy Configuration (`/etc/nginx/sites-available/ld-coffee`)

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    client_max_body_size 15M;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable the site and provision SSL with Certbot:

```bash
sudo ln -s /etc/nginx/sites-available/ld-coffee /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
sudo apt-get install -y certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```
