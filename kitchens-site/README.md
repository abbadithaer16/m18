# kitchens-site — المبدعون للمطابخ

Arabic (RTL) website for a kitchen company in Amman, with a 3D kitchen
configurator at `/design`. Next.js App Router, TypeScript, Tailwind CSS 4,
static export.

## Commands

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # static site in out/ (also stamps the service worker)
npm run deploy-zip   # out/ -> kitchens-site-deploy.zip (index.html at the root)
```

Deploy: drag `kitchens-site-deploy.zip` (or the `out/` folder) onto Netlify
Drop, or point any static host at `out/`. `public/_headers` sets Netlify
cache headers.

## Where things are

- **`site.config.ts`: all business content** (name, phone, address,
  hours, gallery, process, services, reviews, configurator catalogue).
  Items marked `TO_CONFIRM` still need the owner's confirmation. Empty
  lists hide their section.
- `app/`: pages (`/`, `/design/`), layout and metadata, JSON-LD,
  `manifest.ts`, `robots.ts`, `sitemap.ts`, fonts.
- `components/`: page sections; `components/kitchen-configurator/` is the
  reusable configurator (see its README).
- `public/images/`: the owner's photos and logos (originals);
  `public/images/web/` holds lighter WebP copies of the same files, made by
  `scripts/make-web-images.py`, used on the page. The lightbox and Open
  Graph use the originals.
- `public/sw.js`: service worker that caches the site shell only. It never
  handles cross-origin requests, so `wa.me`, Maps and `tel:` are untouched.

## Launch checklist

1. Resolve every `TO_CONFIRM` in `site.config.ts`.
2. Set `noindex: false` in `site.config.ts` (removes
   `<meta name="robots" content="noindex">`). `robots.txt` already allows
   crawling.
3. If the domain changes, update `siteUrl`.

## Notes

- Every WhatsApp link starts with `حجز من الموقع ✅` so the owner can count
  leads from the site.
- The home page loads the 3D preview only after the page is idle (or on the
  first tap), never with reduced motion, Save-Data, slow connections or weak
  devices; the photo stays instead.
- Headings use a 14 KB subset of Noto Kufi Arabic (OFL,
  `app/fonts/OFL-NotoKufiArabic.txt`), rebuilt with
  `scripts/make-kufi-subset.sh`. Body text uses Almarai from Google Fonts,
  self-hosted by `next/font` at build time.
- PWA icons are cut from the house mark in `logo.png`
  (`scripts/make-icons.py`).
