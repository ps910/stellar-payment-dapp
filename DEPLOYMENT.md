# Deployment Guide

## Deploy to Vercel (Recommended — Free)

### Option 1: One-click via Vercel Dashboard
1. Push your code to a **public GitHub repository**
2. Go to [vercel.com](https://vercel.com) and sign in with GitHub
3. Click **"Add New Project"** → Import your repo
4. Vercel auto-detects Next.js — click **Deploy**
5. Your app is live at `https://your-project.vercel.app` 🎉

### Option 2: Vercel CLI
```bash
npm install -g vercel
vercel login
vercel --prod
```

---

## Deploy to Netlify (Alternative)

```bash
npm run build
# Upload the .next folder via Netlify dashboard
# Or use: netlify deploy --prod --dir=.next
```

---

## GitHub Pages (Static Export)

Add to `next.config.js`:
```js
output: 'export'
```

Then:
```bash
npm run build
# Push /out directory to gh-pages branch
```

---

## Environment Variables

This project uses **no API keys** — all Stellar Testnet calls are public.
No `.env` file needed for deployment.

---

## Post-Deploy Checklist

- [ ] App loads at your deployment URL
- [ ] Freighter wallet connects successfully  
- [ ] Balance displays after connecting
- [ ] Can send a testnet XLM transaction
- [ ] Transaction hash shown after success
- [ ] Screenshots taken for README
- [ ] GitHub repo set to **Public**
