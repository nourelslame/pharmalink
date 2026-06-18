# PharmaLink DZ

PharmaLink DZ is a production-grade healthcare SaaS platform targeting the Algerian market. It provides a complete ecosystem for patients, pharmacies, and suppliers.

## Features
- **Patients:** Browse medicines, locate pharmacies via map, and reserve medicines.
- **Pharmacies:** Manage inventory, accept reservations, and create purchase orders to suppliers.
- **Suppliers:** Manage product catalogue, fulfill pharmacy orders, and generate PDF invoices.
- **Admin:** Manage users, approve pharmacies/suppliers, and view analytics.
- **Bilingual:** Full Arabic (RTL) and French (LTR) support.
- **Algerian Localization:** 58 Wilayas, DZD currency (DA), +213 phone format.

## Technology Stack
- **Frontend:** React 18, Vite, TypeScript, Tailwind CSS, TanStack Query, Zustand, Framer Motion.
- **Backend:** Node.js 20, Express, TypeScript, Mongoose, Socket.io.
- **Database/Cache:** MongoDB Atlas, Redis 7.
- **Infrastructure:** Docker Compose, Nginx.

## Getting Started

1. Clone the repository.
2. Copy `.env.example` to `.env` and fill in the required values (MongoDB URI, Cloudinary, Email credentials, JWT Keys).
   ```bash
   cp .env.example .env
   ```
3. Generate RSA keys for JWT in your `.env` file:
   ```bash
   openssl genrsa -out private.key 2048
   openssl rsa -in private.key -pubout -out public.key
   ```
4. Start the development environment:
   ```bash
   docker-compose up --build
   ```

## Seed the Database
To populate the database with an admin user or sample data:
```bash
docker-compose exec backend npm run seed:admin
docker-compose exec backend npm run seed:full
```

## Architecture
See the implementation plan for full architecture details.
