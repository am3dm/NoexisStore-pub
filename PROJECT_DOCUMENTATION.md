# Tulsa E-Commerce Platform — Project Documentation

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Architecture](#2-architecture)
3. [Technology Stack](#3-technology-stack)
4. [Project Structure](#4-project-structure)
5. [Database Schema](#5-database-schema)
6. [Features](#6-features)
7. [API Reference](#7-api-reference)
8. [Deployment Guide](#8-deployment-guide)
9. [Environment Variables](#9-environment-variables)
10. [Fixed Issues & Improvements](#10-fixed-issues--improvements)

---

## 1. Project Overview

**Tulsa** is a modern, Arabic-language e-commerce storefront built for the Iraqi market. It provides a complete shopping experience including product browsing, category filtering, shopping cart management, checkout with Iraqi phone validation, and a full admin panel for store management.

### Key Capabilities

- Product catalog with category filtering
- Volume-based discount system
- Shopping cart with real-time total calculation
- Checkout flow with Iraqi phone number validation (`07XXXXXXXXX`)
- WhatsApp confirmation integration
- Admin panel with HTTP Basic Auth protection
- Telegram notifications for new orders
- Product image upload to local filesystem
- Dockerized deployment with PostgreSQL

---

## 2. Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Next.js 14 (App Router)               │
│                                                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │  Server       │  │  Client      │  │  API         │  │
│  │  Components   │  │  Components  │  │  Routes      │  │
│  │              │  │              │  │              │  │
│  │  - Home      │  │  - ProductGrid│  │  - /api/    │  │
│  │  - Product   │  │  - Cart      │  │    upload   │  │
│  │    Detail    │  │  - Checkout  │  │              │  │
│  │  - Layout    │  │  - Admin     │  │              │  │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘  │
│         │                 │                  │          │
│  ┌──────┴─────────────────┴──────────────────┴───────┐  │
│  │              Server Actions                        │  │
│  │  - getProducts  - createOrder  - updateSettings   │  │
│  │  - getCategories  - checkoutAction  - CRUD        │  │
│  └──────────────────────┬────────────────────────────┘  │
│                         │                               │
│  ┌──────────────────────┴────────────────────────────┐  │
│  │              Prisma ORM                            │  │
│  └──────────────────────┬────────────────────────────┘  │
│                         │                               │
└─────────────────────────┼───────────────────────────────┘
                          │
                 ┌────────┴────────┐
                 │   PostgreSQL    │
                 │   (Docker)      │
                 └─────────────────┘
```

### Data Flow

1. **Page Load**: Server Components fetch data via Server Actions → Prisma → PostgreSQL
2. **User Interaction**: Client Components manage local state (cart via Zustand)
3. **Form Submission**: Client → Server Action → Prisma Transaction → PostgreSQL
4. **File Upload**: Client → Server Action (direct fs write, no HTTP roundtrip)
5. **Notifications**: Checkout → Telegram API (async, non-blocking)

---

## 3. Technology Stack

| Layer              | Technology                          |
|--------------------|-------------------------------------|
| Framework          | Next.js 14.2.35 (App Router)        |
| Language           | TypeScript 5                        |
| UI Library         | React 18                            |
| Styling            | Tailwind CSS 3.4.1                  |
| Animations         | Framer Motion 11                    |
| State Management   | Zustand 4 (client-side cart)        |
| Database           | PostgreSQL 15                       |
| ORM                | Prisma 5                            |
| Auth               | HTTP Basic Auth (middleware)        |
| Notifications      | Telegram Bot API                    |
| Icons              | lucide-react 0.400                  |
| Containerization   | Docker, Docker Compose 3.8          |
| Reverse Proxy      | Nginx (setup script included)       |
| Fonts              | Geist Sans + Mono (local)           |

---

## 4. Project Structure

```
tulsa/
├── docker-compose.yml          # Docker orchestration (PostgreSQL + App)
├── Dockerfile                  # Multi-stage build (deps → builder → runner)
├── .env                        # Environment variables (local dev)
├── .env.example                # Environment template
├── .eslintrc.json              # ESLint configuration
├── next.config.mjs             # Next.js config (standalone output)
├── middleware.ts               # HTTP Basic Auth for /admin routes
├── package.json                # Dependencies and scripts
├── tsconfig.json               # TypeScript configuration
├── tailwind.config.ts          # Tailwind theme (primary color palette)
├── postcss.config.mjs          # PostCSS configuration
├── setup_nginx.sh              # Nginx reverse proxy setup script
│
├── prisma/
│   ├── schema.prisma           # Database schema (4 models + 1 enum)
│   └── seed.ts                 # Seed data (12 products, 3 categories)
│
├── public/
│   └── uploads/                # Product image uploads directory
│
└── src/
    ├── app/
    │   ├── layout.tsx          # Root layout (fonts, theme, navbar)
    │   ├── page.tsx            # Home page (hero + product grid)
    │   ├── globals.css         # Global styles + CSS variables
    │   ├── favicon.ico
    │   ├── fonts/              # Geist font files
    │   │
    │   ├── product/[id]/
    │   │   └── page.tsx        # Product detail page (server component)
    │   │
    │   ├── cart/
    │   │   └── page.tsx        # Shopping cart (client component)
    │   │
    │   ├── checkout/
    │   │   ├── page.tsx        # Checkout form wrapper
    │   │   └── success/
    │   │       └── page.tsx    # Order success page
    │   │
    │   ├── admin/
    │   │   ├── page.tsx        # Admin panel (CRUD for all entities)
    │   │   └── products/
    │   │       └── new/
    │   │           └── page.tsx  # New product form with image upload
    │   │
    │   └── api/
    │       └── upload/
    │           └── route.ts    # File upload endpoint
    │
    ├── components/
    │   ├── BackgroundGradient.tsx  # Animated gradient background
    │   ├── Navbar.tsx              # Sticky nav with cart badge
    │   ├── ProductCard.tsx         # Product card with add-to-cart
    │   ├── ProductGrid.tsx         # Category-filtered product grid
    │   ├── ProductDetail.tsx       # Full product detail view
    │   └── CheckoutForm.tsx        # Checkout form with validation
    │
    ├── lib/
    │   └── db.ts               # Prisma client singleton
    │
    ├── server/
    │   ├── actions.ts          # Server actions (CRUD operations)
    │   ├── checkout.ts         # Checkout logic + Telegram notification
    │   └── productActions.ts   # Product creation with image upload
    │
    └── store/
        └── cartStore.ts        # Zustand cart state management
```

---

## 5. Database Schema

### Models

#### StoreSettings
| Field              | Type      | Default     |
|--------------------|-----------|-------------|
| id                 | String    | cuid()      |
| primaryColor       | String    | "#EC4899"   |
| isWhatsAppRequired | Boolean   | false       |
| createdAt          | DateTime  | now()       |
| updatedAt          | DateTime  | updatedAt   |

#### Category
| Field     | Type      | Default     |
|-----------|-----------|-------------|
| id        | String    | cuid()      |
| name      | String    | unique      |
| imageUrl  | String    |             |
| products  | Product[] | relation    |
| createdAt | DateTime  | now()       |
| updatedAt | DateTime  | updatedAt   |

#### Product
| Field                       | Type      | Default     |
|-----------------------------|-----------|-------------|
| id                          | String    | cuid()      |
| name                        | String    |             |
| description                 | String?   | null        |
| price                       | Float     |             |
| stockQuantity               | Int       | 0           |
| imageUrl                    | String?   | null        |
| categoryId                  | String    |             |
| category                    | Category  | Cascade     |
| requiredQuantityForDiscount | Int?      | null        |
| discountAmount              | Float?    | null        |
| createdAt                   | DateTime  | now()       |
| updatedAt                   | DateTime  | updatedAt   |

**Indexes**: `categoryId`, `createdAt`

#### Order
| Field           | Type        | Default     |
|-----------------|-------------|-------------|
| id              | String      | cuid()      |
| customerName    | String      |             |
| customerPhone   | String      |             |
| customerAddress | String?     | null        |
| totalAmount     | Float       |             |
| status          | OrderStatus | PENDING     |
| items           | Json        |             |
| createdAt       | DateTime    | now()       |
| updatedAt       | DateTime    | updatedAt   |

**Indexes**: `status`, `createdAt`

#### OrderStatus (Enum)
- `PENDING` — Order received, awaiting confirmation
- `CONFIRMED` — Order confirmed by admin
- `SHIPPED` — Order shipped to customer
- `DELIVERED` — Order delivered successfully
- `CANCELLED` — Order cancelled

### Entity Relationship Diagram

```
┌──────────────┐     1:N     ┌──────────────┐
│  Category    │────────────▶│   Product    │
└──────────────┘             └──────────────┘

┌──────────────┐             ┌──────────────┐
│  Order       │             │ StoreSettings │
│  (JSON items)│             │  (singleton)  │
└──────────────┘             └──────────────┘
```

---

## 6. Features

### Customer-Facing

| Feature                  | Description                                          |
|--------------------------|------------------------------------------------------|
| Product Catalog          | Grid display with category filtering                 |
| Product Details          | Full view with images, stock status, discounts       |
| Shopping Cart            | Add/remove items, quantity management, real-time total|
| Volume Discounts         | Automatic discount when quantity threshold is met    |
| Checkout                 | Arabic RTL form with Iraqi phone validation          |
| WhatsApp Confirmation    | Checkbox confirmation for WhatsApp-enabled number    |
| Order Success            | Animated confirmation with order ID                  |

### Admin Panel (`/admin`)

| Feature              | Description                                          |
|----------------------|------------------------------------------------------|
| Products Management  | Create (with image upload), edit, delete products    |
| Orders Management    | View orders, update status (PENDING→CONFIRMED→SHIPPED→DELIVERED→CANCELLED), delete |
| Categories Management| Create and delete categories (cascade deletes products)|
| Store Settings       | Primary color picker, WhatsApp requirement toggle    |

### System Features

| Feature              | Description                                          |
|----------------------|------------------------------------------------------|
| Telegram Notifications| Automatic notification on new order                  |
| Image Upload         | Local filesystem upload with type/size validation    |
| HTTP Basic Auth      | Middleware-protected admin routes                    |
| Responsive Design    | Mobile-first, works on all screen sizes              |
| Dark Mode Support    | Automatic via `prefers-color-scheme`                 |

---

## 7. API Reference

### Server Actions

#### Product Operations
```
getProducts(categoryId?: string) → Product[]
getProductById(id: string) → Product & { category }
adminCreateProduct(data) → Product
adminUpdateProduct(id, data) → Product
adminDeleteProduct(id) → void
```

#### Category Operations
```
getCategories() → Category[] (with _count.products)
createCategory({ name, imageUrl }) → Category
deleteCategory(id) → void
```

#### Order Operations
```
getOrders() → Order[]
getOrderById(id: → Order
createOrder({ customerName, customerPhone, totalAmount, items }) → Order
updateOrderStatus(id, status: OrderStatus) → Order
deleteOrder(id) → void
```

#### Checkout
```
checkoutAction({ customerName, customerPhone, customerAddress, items: [{ productId, quantity }] })
  → { orderId, total }
  - Validates stock availability
  - Decrements stock atomically (transaction)
  - Sends Telegram notification
```

#### Settings
```
getStoreSettings() → { primaryColor, isWhatsAppRequired }
updateStoreSettings({ primaryColor?, isWhatsAppRequired? }) → StoreSettings
```

### REST API

#### POST `/api/upload`
Upload an image file to the server.

**Request**: `multipart/form-data` with `file` field

**Constraints**:
- Allowed types: JPEG, PNG, WEBP, GIF
- Max size: 5MB

**Response**:
```json
{ "url": "/uploads/1234567890-abc123.png" }
```

---

## 8. Deployment Guide

### Prerequisites
- Docker 20+
- Docker Compose 2+

### Quick Start

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd tulsa
   ```

2. **Configure environment**
   ```bash
   cp .env.example .env
   # Edit .env with your credentials
   ```

3. **Launch with Docker Compose**
   ```bash
   docker compose up -d
   ```

4. **Initialize the database**
   ```bash
   docker compose exec app npx prisma db push
   docker compose exec app npm run db:seed
   ```

5. **Access the application**
   - Store: `http://localhost:3000`
   - Admin: `http://localhost:3000/admin`

### Production Deployment

1. Set strong `ADMIN_PASS` and `DB_PASSWORD` in environment
2. Configure `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` for notifications
3. Set `BASE_URL` to your public domain/IP
4. Use Nginx reverse proxy (see `setup_nginx.sh`)
5. Enable HTTPS with Let's Encrypt

### Nginx Setup
```bash
sudo bash setup_nginx.sh
```

### Useful Commands
```bash
# View logs
docker compose logs -f app

# Database studio
docker compose exec app npx prisma studio

# Rebuild after changes
docker compose up -d --build

# Stop everything
docker compose down

# Full reset (removes data)
docker compose down -v
```

---

## 9. Environment Variables

| Variable              | Required | Default                    | Description                    |
|-----------------------|----------|----------------------------|--------------------------------|
| `DATABASE_URL`        | Yes      | —                          | PostgreSQL connection string   |
| `ADMIN_USER`          | Yes      | `admin`                    | Admin panel username           |
| `ADMIN_PASS`          | Yes      | —                          | Admin panel password           |
| `NEXT_PUBLIC_BASE_URL`| No       | `http://localhost:3000`    | Public base URL                |
| `TELEGRAM_BOT_TOKEN`  | No       | —                          | Telegram bot token             |
| `TELEGRAM_CHAT_ID`    | No       | —                          | Telegram chat ID for alerts    |
| `DB_USER`             | No       | `tulsa`                    | PostgreSQL username            |
| `DB_PASSWORD`         | No       | —                          | PostgreSQL password            |
| `DB_NAME`             | No       | `tulsa_store`              | PostgreSQL database name       |

---

## 10. Fixed Issues & Improvements

### Critical Fixes

| #  | Issue | Impact | Fix |
|----|-------|--------|-----|
| 1  | Missing `"use server"` directive in `actions.ts` | **Admin panel completely non-functional** — all CRUD operations failed silently | Added `"use server"` directive at top of file |
| 2  | No error handling in admin `loadData()` | Admin page stuck on loading spinner when any fetch failed | Added try/catch with error state and retry button |
| 3  | Stock not decremented on order | Overselling — stock could go negative with concurrent orders | Wrapped order creation + stock decrement in `$transaction` |
| 4  | ProductGrid fetched data client-side | Slow initial page load, loading spinner on every visit | Converted to server-side data fetching, passed as props |
| 5  | Navbar fetched settings client-side | Extra API call on every page load, color flash | Moved to layout-level server fetch |

### Security Fixes

| #  | Issue | Fix |
|----|-------|-----|
| 6  | No file type validation on upload | Added strict MIME type whitelist (JPEG, PNG, WEBP, GIF) |
| 7  | No file size limit on upload | Added 5MB max file size enforcement |
| 8  | Synchronous `fs.writeFile` in async handler | Changed to async `fs.promises.writeFile` |
| 9  | Hardcoded passwords in docker-compose | Removed defaults, now requires explicit env vars |
| 10 | Middleware crashes when auth vars not set | Added proper validation with 500 error response |
| 11 | Prisma `any` types in admin page | Added proper `OrderStatus` enum typing |

### Performance Improvements

| #  | Issue | Fix |
|----|-------|-----|
| 12 | Product image upload via HTTP self-call | Changed to direct filesystem write in server action |
| 13 | No database indexes on frequently queried fields | Added indexes on `Product.categoryId`, `Product.createdAt`, `Order.status`, `Order.createdAt` |
| 14 | No unique constraint on category name | Added `@@unique` on `Category.name` |
| 15 | Order status stored as free-text String | Changed to `OrderStatus` enum for type safety |

### Code Quality

| #  | Issue | Fix |
|----|-------|-----|
| 16 | Empty `src/server/actions/` directory | Removed |
| 17 | Unused `axios` dependency | Removed from package.json |
| 18 | Duplicate `noexisStore/` project copy | Removed |
| 19 | No `customerAddress` in admin order display | Added address field to Order interface and UI |
| 20 | Admin product form state not reset on close | Added `editingProduct = null` reset |
| 21 | No default empty option in category select | Added "Select category" placeholder option |
| 22 | External images blocked by Next.js | Added `images.remotePatterns` for Unsplash |
| 23 | `.env` committed to repository | Added to `.gitignore` |
| 24 | No healthcheck on app container | Added HTTP healthcheck endpoint |

---

## License

Proprietary — Tulsa E-Commerce Platform
