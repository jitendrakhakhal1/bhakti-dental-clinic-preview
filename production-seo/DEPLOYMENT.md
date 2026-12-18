# Bhakti Dental Clinic & Implant Centre — Static Website Deployment Guide

This is a 100% static HTML/CSS/JavaScript website (no backend, no database, no build step required). It can be hosted for free on **Cloudflare Pages**, **Netlify**, **Vercel**, or **GitHub Pages**.

## 1. Review Deployment (Default State)
By default, this package is configured with **`noindex, nofollow`** so preview/staging links are not indexed by Google before clinic approval:
- `index.html` contains `<meta name="robots" content="noindex, nofollow">`
- `robots.txt` contains `Disallow: /`

## 2. Going Live on Your Final Production Domain
Once approved for the final production domain (for example `https://www.bhaktidentalclinic.in`), run the included helper script or apply the changes manually:

### Option A — Automated Script
```bash
bash production-seo/enable-production-seo.sh https://your-final-domain.com YOUR_GOOGLE_SEARCH_CONSOLE_TOKEN
```

### Option B — Manual Checklist
1. In `index.html`:
   - Change `<meta name="robots" content="noindex, nofollow">` to `<meta name="robots" content="index, follow">`.
   - Uncomment `<meta name="google-site-verification" content="...">` and paste your Google Search Console verification token.
   - Replace `https://bhaktidentalclinic.example/` in `<link rel="canonical">`, `og:url`, and JSON-LD `url` (and update `og:image` / JSON-LD `image`/`logo` to absolute `https://your-final-domain.com/assets/images/...` URLs).
2. Copy `production-seo/robots.txt` and `production-seo/sitemap.xml` to the site root and replace `https://bhaktidentalclinic.example` with your final domain.
3. Submit `https://your-final-domain.com/sitemap.xml` in Google Search Console.
