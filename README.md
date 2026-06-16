<p align="center">
  <img src="https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge&logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Prisma-5-2D3748?style=for-the-badge&logo=prisma" alt="Prisma" />
  <img src="https://img.shields.io/badge/PostgreSQL-15-336791?style=for-the-badge&logo=postgresql" alt="PostgreSQL" />
  <img src="https://img.shields.io/badge/Docker-Ready-2496ED?style=for-the-badge&logo=docker" alt="Docker" />
</p>

<h1 align="center">Tulsa E-Commerce Platform</h1>

<p align="center">
  A modern, production-ready e-commerce storefront built for the Iraqi market.<br/>
  Arabic-first RTL interface • Volume discounts • Telegram notifications • Docker deployment
</p>

<p align="center">
  <a href="#features">Features</a> •
  <a href="#quick-start">Quick Start</a> •
  <a href="#architecture">Architecture</a> •
  <a href="#deployment">Deployment</a> •
  <a href="#api">API</a>
</p>

---

## Features

### Customer-Facing
- **Product Catalog** — Responsive grid with category filtering
- **Volume Discounts** — Automatic discounts when quantity thresholds are met
- **Shopping Cart** — Real-time total calculation with Zustand state management
- **Checkout Flow** — Arabic RTL form with Iraqi phone validation (`07XXXXXXXXX`)
- **WhatsApp Confirmation** — Built-in WhatsApp number verification
- **Order Tracking** — Animated success page with order ID

### Admin Panel (`/admin`)
- **Product Management** — Full CRUD with image upload
- **Order Management** — Status workflow: Pending → Confirmed → Shipped → Delivered → Cancelled
- **Category Management** — Create/delete with cascade
- **Store Settings** — Live color picker, WhatsApp requirement toggle

### System
- **Telegram Notifications** — Instant order alerts to admin
- **HTTP Basic Auth** — Middleware-protected admin routes
- **Atomic Transactions** — Stock decrement + order creation in single transaction
- **Image Upload** — Type-safe, size-limited local filesystem upload
- **Dark Mode** — Automatic via `prefers-color-scheme`

---

## Quick Start

### Prerequisites
- [Docker](https://docker.com) 20+ & Docker Compose 2+
- [Node.js](https://nodejs.org) 20+ (for local development)

### Docker (Recommended)

```bash
# Clone the repository
git clone https://github.com/am3dm/NoexisStore-pub.git
cd NoexisStore-pub

# Configure environment
cp .env.example .env
# Edit .env with your credentials

# Launch
docker compose up -d

# Initialize database
docker compose exec app npx prisma db push
docker compose exec app npm run db:seed
```

**Access:**
- 🛒 Store: `http://localhost:3000`
- 🔐 Admin: `http://localhost:3000/admin`

### Local Development

```bash
cp .env.example .env
npm install
npm run db:push
npm run db:seed
npm run dev
```

---

## Architecture

```
┌─────────────────────────────────────────────────┐
│              Next.js 14 (App Router)             │
│                                                 │
│  Server Components ←→ Server Actions ←→ Prisma  │
│  Client Components ←→ Zustand Store             │
│  API Routes (upload)                            │
└──────────────────────┬──────────────────────────┘
                       │
              ┌────────┴────────┐
              │   PostgreSQL    │
              │   (Docker)      │
              └─────────────────┘
```

### Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14.2.35 (App Router, Standalone) |
| Language | TypeScript 5 (strict mode) |
| UI | React 18, Tailwind CSS 3.4, Framer Motion 11 |
| State | Zustand 4 (client cart) |
| Database | PostgreSQL 15 via Prisma 5 |
| Auth | HTTP Basic Auth (middleware) |
| Notifications | Telegram Bot API |
| Deployment | Docker Compose, Nginx reverse proxy |

---

## Database Schema

```
StoreSettings (singleton)
  ├── primaryColor: String
  └── isWhatsAppRequired: Boolean

Category (1:N) → Product
  ├── name: String (unique)
  └── imageUrl: String

Product
  ├── name, description, price, stockQuantity
  ├── imageUrl, categoryId (→ Category, Cascade)
  └── requiredQuantityForDiscount?, discountAmount?

Order
  ├── customerName, customerPhone, customerAddress
  ├── totalAmount, status (OrderStatus enum)
  └── items (JSON)
```

---

## API Reference

### Server Actions

| Action | Description |
|--------|-------------|
| `getProducts(categoryId?)` | List products, optionally filtered |
| `getProductById(id)` | Single product with category |
| `getCategories()` | All categories with product count |
| `getOrders()` | All orders, newest first |
| `adminCreateProduct(data)` | Create product |
| `adminUpdateProduct(id, data)` | Update product |
| `adminDeleteProduct(id)` | Delete product |
| `createCategory(data)` | Create category |
| `deleteCategory(id)` | Delete category (cascade) |
| `updateOrderStatus(id, status)` | Change order status |
| `deleteOrder(id)` | Delete order |
| `checkoutAction(data)` | Process order + decrement stock + notify |
| `getStoreSettings()` | Get store configuration |
| `updateStoreSettings(data)` | Update store configuration |

### REST Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| `POST` | `/api/upload` | Upload image (max 5MB, JPEG/PNG/WEBP/GIF) |

---

## Deployment

### Production Checklist

- [ ] Set strong `ADMIN_PASS` and `DB_PASSWORD`
- [ ] Configure `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID`
- [ ] Set `BASE_URL` to your public domain
- [ ] Enable HTTPS (Let's Encrypt + Nginx)
- [ ] Run `npx prisma db push` for schema
- [ ] Run `npm run db:seed` for initial data

### Nginx Setup

```bash
sudo bash setup_nginx.sh
```

### Useful Commands

```bash
docker compose logs -f app      # View logs
docker compose exec app npx prisma studio  # Database UI
docker compose up -d --build    # Rebuild & restart
docker compose down -v          # Full reset
```

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `ADMIN_USER` | Yes | Admin panel username |
| `ADMIN_PASS` | Yes | Admin panel password |
| `NEXT_PUBLIC_BASE_URL` | No | Public URL (default: `http://localhost:3000`) |
| `TELEGRAM_BOT_TOKEN` | No | Telegram bot token for notifications |
| `TELEGRAM_CHAT_ID` | No | Telegram chat ID for alerts |

See `.env.example` for full configuration template.

---

## Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── layout.tsx          # Root layout (fonts, theme, navbar)
│   ├── page.tsx            # Home page
│   ├── product/[id]/       # Product detail
│   ├── cart/               # Shopping cart
│   ├── checkout/           # Checkout flow
│   ├── admin/              # Admin panel
│   └── api/upload/         # Image upload endpoint
├── components/             # React components
├── lib/                    # Prisma client singleton
├── server/                 # Server actions
│   ├── actions.ts          # CRUD operations
│   ├── checkout.ts         # Checkout + notifications
│   └── productActions.ts   # Product creation
└── store/                  # Zustand cart store
```

---

## License

Proprietary — Tulsa E-Commerce Platform © 2026
