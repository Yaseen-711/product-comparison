# CompareKart — Product Comparison Platform

Compare product specifications, multi-retailer prices, 90-day price history, and value scores side-by-side. Built with **HTML5, CSS3, JavaScript, React, Vite, and Supabase**.

## Features
- **Side-by-Side Spec Matrix** (2–4 products): Highlight differences, hide identical rows, automatic row winners (`Best` / `Lowest`), pros & cons, and canonical shareable URLs.
- **Dynamic Category Browse & Filtering**: Filter Smartphones, Laptops, and Headphones by brand, max price, minimum score, and category-specific features.
- **Product Detail & Price Insights**: Live multi-store pricing, 90-day SVG price history chart, buy-now verdict, and price drop alerts.
- **Find Your Match Quiz**: Guided 3-step wizard ranking top matches by budget and priority.
- **Supabase Integration**: PostgreSQL schema (`tsvector` search), Row Level Security (RLS), Auth, Saved Comparisons, and Price Alerts—with automatic local seed fallback if env vars are absent.

## Deploying to Vercel with Supabase
1. Import this GitHub repository into **Vercel** (Framework Preset: **Vite**, Build Command: `npm run build`, Output Directory: `dist`).
2. Add these **Environment Variables** in Vercel Project Settings:
   - `VITE_SUPABASE_URL` = `https://tubuypjuubkuzdvgmjfd.supabase.co`
   - `VITE_SUPABASE_ANON_KEY` = *(your Supabase Project Settings → API → `anon` `public` key)*
3. In **Supabase Dashboard → Authentication → URL Configuration**, add your Vercel deployment URL (e.g. `https://your-app.vercel.app/**`) to **Redirect URLs**.
4. Redeploy on Vercel. `vercel.json` handles client-side route rewrites automatically.

## Local Development
```bash
npm install
cp .env.local.example .env.local
# Add VITE_SUPABASE_ANON_KEY to .env.local (optional; local fallback data works immediately)
npm run dev
```
