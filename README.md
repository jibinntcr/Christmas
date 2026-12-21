# Christmas Connect • Secret Santa 2026 (Next.js + MongoDB)

An unofficial community Secret Santa web application built with **Next.js (App Router)** and **MongoDB (Mongoose)**.

## Features

- **Minimal 1-Minute Registration:** Just `NAME`, `OFFICIAL MAIL ID`, `Password`, `DELIVERY Address (For GIFT)`, and optional `Wishlist within budget`.
- **Login & Custom Welcome Banner:** Secure `bcrypt` + HTTP-only JWT session login that greets each participant by name along with an organizer-customizable welcome message.
- **Backend Profile Dashboard (`My Profile`):** Upload or update a profile photograph and add optional details anytime (city, state, department, courier phone, favorite colors/authors/shirt size, hobbies, and a short festive note).
- **Festive Mini-Games & Confidential Friend Reveal:** Santa’s Gift Dash, Christmas Magic Wheel, Christmas Memory Match, mandatory *Skip game & reveal my friend*, and permanent 1-to-1 MongoDB Secret Santa matching.
- **Organizer View:** Customize the login welcome message, monitor reveal stats, download the roster CSV, and generate/lock the Secret Santa draw without exposing confidential matches.

## Run Locally

1. Install packages:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and set `MONGODB_URI`, `AUTH_SECRET`, and `ADMIN_EMAIL` (or set `USE_IN_MEMORY_DB="true"` for local testing).
3. Start the server:
   ```bash
   npm run dev
   ```
   Open **http://localhost:8080**.
