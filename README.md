# Finance Dashboard (Portfolio Project)

A secure, serverless personal finance tracker built with Vanilla JS, Tailwind CSS, and Supabase.

## Architecture

- **Frontend:** Static HTML/JS (GitHub Pages ready).
- **Backend:** Supabase (PostgreSQL).
- **Security:**
  - Authentication via Supabase Auth (Email/Password).
  - Data access controlled strictly by PostgreSQL Row Level Security (RLS).
  - No sensitive keys exposed on the client (Anon key only).

## Features

- **Auth:** Signup, Login, Persistent Sessions.
- **Dashboard:** Real-time KPI cards (Balance, Income, Expense).
- **Visualization:** Monthly Cash Flow chart using Chart.js.
- **CRUD:** Add, view, and delete transactions.

## Setup

1. **Database:**
   Run the content of `schema.sql` in your Supabase SQL Editor.

2. **Deploy:**
   - Push this repository to GitHub.
   - Enable GitHub Pages (Source: `root` or `docs`).
   - Done!

## Local Development

Just open `index.html` in your browser. No build step required.
