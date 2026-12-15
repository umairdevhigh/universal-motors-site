# Deploying to Vercel

## 1. First deploy (preview URL)
```bash
npm i -g vercel
vercel login
cd universal-motors
vercel                       # accept defaults: framework Next.js, root ./
```
In the Vercel dashboard (Project → Settings → Environment Variables), add:
- `NEXT_PUBLIC_SITE_URL` = `https://www.universalmotorsltd.com`
- `NEXT_PUBLIC_PREVIEW_BANNER` = `1` while the sample inventory is live
- `NEXT_PUBLIC_GA4_ID` = `G-XXXXXXX`
- `ENQUIRY_WEBHOOK_URL` = your CRM webhook

Then run `vercel --prod`. The region is pinned to `fra1` in `vercel.json`. The stock-country default uses Vercel's `x-vercel-ip-country` header automatically.

## 2. Check the preview before switching DNS
```bash
BASE=https://<your-preview>.vercel.app npm run qa
```
All checks must pass. Also validate a product page and a country page in Google's Rich Results Test.

## 3. Go live
0. **Lift the pre-launch noindex:** set `NEXT_PUBLIC_NOINDEX` = `0`, redeploy, then run `NOINDEX=0 BASE=https://www.universalmotorsltd.com npm run qa`. Until then, every response is noindexed.
1. Add **www.universalmotorsltd.com** and **universalmotorsltd.com** under Project → Domains. Set www as primary; the apex 301s to www (the middleware does this too).
2. Point DNS as Vercel instructs (CNAME `cname.vercel-dns.com` for www, A `76.76.21.21` for the apex).
3. Submit `https://www.universalmotorsltd.com/sitemap.xml` in Search Console. Add each language folder as its own URL-prefix property so you can monitor them.
4. Use the URL Inspection tool on several old URLs (from the report p.13 map) to confirm one-hop 301s.
5. Watch the Coverage report for two weeks. Expect the old search URLs to drop out as 410.

## Notes
- No database is needed. The inventory is built into the bundle. When the stock API is connected, switch `data/vehicles.ts` to a fetch with `revalidate` (ISR), and sitemaps/search will follow automatically.
- `skipMiddlewareUrlNormalize` and `skipTrailingSlashRedirect` are set on purpose: the middleware issues every 301 itself, so redirects stay one hop and keep their exact trailing slash.
