# AL-FOROB AVLODIDAN — MVP

An open learning and research platform for young people, inspired by the heritage of Abu Nasr al-Farabi.
The structure follows the client's six menu sections and the Yaqeen Institute teardown, with its own visual identity.

**Status:** MVP for client review. All content is demo content (people, winners and contacts are fictional placeholders; book entries are real books with editorial annotations).

## How the project is built

Two separate programs that talk over a REST API:

```
Browser ──▶ Website (Next.js / React, JavaScript) ──REST API──▶ Backend (FastAPI, Python) ──▶ SQLite database
            port 3000, folder ./                                 port 8000, folder ./backend
                                                                 also serves /admin (admin panel) and /media (uploads)
```

| Part | Language | Tech |
| --- | --- | --- |
| Website | JavaScript | Next.js 16 (React framework), React 19, Tailwind CSS 4 |
| Backend + REST API | Python 3.10+ | FastAPI, SQLAlchemy 2, Pydantic |
| Admin panel | Python | SQLAdmin (fully in Uzbek), Quill rich-text editor |
| Database | — | SQLite file for the MVP (PostgreSQL for production) |
| Images | — | Uploaded in the admin panel, resized to WebP automatically (Pillow) |
| Languages | — | Uzbek (default, `/uz`), English (`/en`) and Russian (`/ru`), switched with the UZ / EN / RU buttons in the header. Text fields have "(EN)" (and for the main pages "(RU)") versions in the admin; an empty translation falls back to Uzbek |

### Site map

| Section | URL |
| --- | --- |
| Home — slideshow, two quote banners, research areas, courses, reading club, virtual tour | `/uz` |
| 1. Kurslar va kundalik darslar — 7 courses (incl. Milliy Maʼnaviyatimiz, Milliy Madaniyatimiz) with lessons and quiz | `/uz/dasturlar`, `/uz/dasturlar/[slug]` |
| 2. Tadqiqot — Milliy davlatchiligimiz, Milliy maʼnaviyatimiz, Milliy madaniyatimiz, Milliy iqtisodiy yuksalish va taraqqiyot modellari | `/uz/tadqiqot`, `/uz/tadqiqot/[slug]` |
| 3. Kutubxona — Modern books, Classical books, Research papers and articles, Policy briefs | `/uz/kutubxona/…` |
| 4. Kitob klubi — upcoming and past reading club meetings | `/uz/kitob-klubi` |
| 5. Yozma ishlar tanlovlari — writing competitions with submission form, Hall of Fame | `/uz/musobaqalar`, `/uz/musobaqalar/shon-sharaf` |
| 6. Virtual Hub — question of the week, roundtables, topic proposals | `/uz/hub`, `/uz/hub/[slug]` |
| 7. Virtual sayohat — Virtual Tour into Uzbekistan National History and Life | `/uz/virtual-sayohat`, `/uz/virtual-sayohat/[slug]` |
| 8. Biz haqimizda — About us: mission, vision, team, FAQ, contact form (old `/uz/loyiha` redirects here) | `/uz/biz-haqimizda` |
| Topic pages, author pages, search | `/uz/mavzular/[slug]`, `/uz/mualliflar/[slug]`, `/uz/qidiruv` |

## Run it on your computer

You need **Python 3.10 or newer** (`python3 --version`), **Node.js 22+** and **pnpm** (`npm install -g pnpm`).
Use two terminal windows: one for the backend, one for the website.

### 1. Backend (Python)

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env               # then set SECRET_KEY to a long random string
python -m app.seed                 # creates the database with the demo content and an admin user
uvicorn app.main:app --reload --port 8000
```

- Admin panel: <http://localhost:8000/admin> — demo login `admin@alforob.uz` / `alforob-demo-2026` (**change it**, or set `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `.env` before seeding)
- Interactive API documentation: <http://localhost:8000/docs>
- `python -m app.seed` wipes and recreates all content (admin users are kept).

### 2. Website (JavaScript)

```bash
pnpm install
cp .env.example .env               # API_URL=http://localhost:8000
pnpm dev
```

Open <http://localhost:3000>. The backend must be running, because every page gets its data from it.

## Changing the look

- **Colours:** the brand colour (green) is defined once, as `--color-brand-50` … `--color-brand-950` in `src/app/(frontend)/globals.css`. Change those values and the whole site follows. Gold (`--color-gold-*`) is the accent colour.
- **Demo images:** drawn by `backend/tools/demo_images.py` (book covers, banners, portraits). After changing its palette, run `pip install -r requirements-dev.txt` and `python -m tools.demo_images` in `backend/`, then `python -m app.seed`.
- **Demo dates:** the seed moves the demo competition dates forward so that one competition is always open for about a week after seeding.

## The REST API

| Method | Address | What it returns |
| --- | --- | --- |
| GET | `/api/{collection}?locale=uz&sort=-publishedDate&limit=10&…` | List: `{docs, totalDocs}`. Collections: `courses`, `publications`, `books`, `classical-texts`, `sessions`, `competitions`, `topics`, `authors`. Filters: `kind`, `series`, `category`, `featured`, `topic`, `author`, `exclude` |
| GET | `/api/{collection}/{slug}?locale=en` | One item |
| GET | `/api/globals/{site-settings\|home-page\|about-page}` | Settings pages |
| GET | `/api/stats` | Counts for the home page |
| POST | `/api/forms/essay`, `/api/forms/proposal`, `/api/forms/message` | Saves a form; returns `{ok, message, errors}` |

Only published items are returned. All form rules (required fields, word limits, deadline, one essay per email) are checked in Python in `backend/app/api/forms.py`.

## Admin panel guide (for the client)

Everything on the site is editable at `/admin`. The left menu follows the site:

| Admin group | What it controls |
| --- | --- |
| Akademik dasturlar → Kurslar, Darslar, Test savollari | Courses; their lessons (with optional YouTube link) and quiz questions are separate lists linked to a course |
| Tadqiqot va nazariya → Nashrlar | Research papers, articles, journal picks and policy briefs. **Turi** (type) decides where it appears |
| Kutubxona → Zamonaviy kitoblar, Mumtoz asarlar | Book catalogue and classical texts with commentary |
| Virtual Hub → Davra suhbatlari, Muhokama uchun takliflar | Roundtables and topic proposals sent from the site |
| Musobaqalar → Haftalik tanlovlar, Gʻoliblar, Topshirilgan insholar | Writing competitions, their winners (shown in the Hall of Fame), essays submitted from the site |
| Bosh sahifa → Bosh sahifa slaydlari | The home page slideshow. One row per picture: upload the image (wide, about 1600×600), set **Tartib raqami** (order), optional title and link. **Rasm koʻrinishi**: "Banner boʻylab toʻldirish" fills the frame, "Rasmni toʻliq koʻrsatish" shows the whole picture (use it for logos). Untick **Koʻrsatish** to hide a slide |
| Bosh sahifa → Iqtiboslar (bannerlar) | The quote banners under the slideshow (text, author, role, optional photo). Separate paragraphs with a new line |
| Bosh sahifa → Bosh sahifa matnlari | Hero headline, subtitle and the featured research piece |
| Kitob klubi → Kitob klubi uchrashuvlari | Reading club meetings: book (pick from the library or type the title), date, online/offline, place or link, reading pages, discussion questions. Past dates move to "Oʻtgan uchrashuvlar" automatically |
| Virtual sayohat → Virtual sayohat bekatlari | Tour stops (place, era, picture, text, optional YouTube video and Google Maps link), shown in **Tartib raqami** order |
| Umumiy maʼlumotlar | Authors & team (**Mualliflar va jamoa** — the founders and mentors on the About page; change the name, photo and position there), topics, **Biz haqimizda** (About page: intro, mission — one point per line — vision, team), site settings (announcement bar, contacts, social links, question of the week) |
| Murojaatlar → Aloqa xabarlari | Contact form messages |
| Tizim → Admin foydalanuvchilar | Accounts (only for Administrators). Roles: **Administrator** and **Muharrir** (editor) |

- **Holati** (status): "Eʼlon qilingan" shows on the site, "Qoralama" (draft) hides it.
- Fields marked **(EN)** / **(RU)** hold the English / Russian text; if empty, the Uzbek text is shown.

**Adding a book to the library** (no developer needed): *Kutubxona → Zamonaviy kitoblar → + Yangi* (or *Mumtoz asarlar* for classical books). Fill in the title, author, year, category, a short annotation, upload the cover, and optionally the PDF (only if you hold the rights) or a "where to find" link; set **Holati** to "Eʼlon qilingan" and save. Research papers, articles and policy briefs are added under *Tadqiqot va nazariya → Nashrlar*: **Turi** = "Tadqiqot ishi" goes to the Research section, "Ilmiy maqola" / "Xalqaro jurnaldan tanlangan maqola" go to *Research papers and articles*, "Siyosiy tahlilnoma" goes to *Policy briefs*; for research, **Tadqiqot yoʻnalishi** picks one of the four research areas.

**Logo:** the logo files are `public/images/logo.png` / `logo.jpg` (website), `public/images/favicon-32.png`, `apple-touch-icon.png`, `icon-192.png` (browser icons) and `backend/app/static/logo.png` / `favicon.png` (admin panel). Replace them with files of the same names to change the logo.
- Fields marked "Har qatorga bittadan" take one item per line; "chap qism | oʻng qism" fields take two parts separated by `|`.

## Placeholders to replace before launch

- Contact email and phone in **Sayt sozlamalari** (`info@alforob.uz` is a placeholder; Telegram, YouTube and Instagram already point to the project's real channels).
- **Team:** all founder / mentor / author entries are placeholders ("Loyiha asoschisi", "Mentor — …") — replace names and photos in *Mualliflar va jamoa*.
- **Slideshow:** slide 1 is the logo; slides 2–8 are labelled placeholders for the client's 7 photos — upload the real pictures in *Bosh sahifa slaydlari*.
- **Quote banners:** add the presidents' photos in *Iqtiboslar*, and EN/RU translations of the quote texts if wanted.
- Competition winners and their essays (fictional, "Namuna gʻolib").
- Generated artwork (covers, portraits, avatars) — replace with real photos and covers via the admin.
- The "Demo kontent" note in the footer (`src/i18n/dict.js`, `common.demoNote`).
- Only upload full PDFs of modern books if the project holds the rights; otherwise keep the "where to find" link.

## Deploying

Both parts need a server (e.g. a VPS, Railway or Render):

- **Backend:** `uvicorn app.main:app --host 0.0.0.0 --port 8000`, with `SECRET_KEY`, `DATABASE_URL`, `PUBLIC_URL` (the backend's public address, used in image links) and `FRONTEND_URL` set. Keep the database file and `backend/media/` on persistent storage, or use PostgreSQL. For schema changes in production, add Alembic migrations.
- **Website:** `pnpm build && pnpm start`, with `API_URL` pointing to the backend.

### Read-only preview on GitHub Pages

GitHub Pages only serves static files (no server, no database), so it hosts a **snapshot**: every page, menu, filter, search, quiz and countdown works, but forms show a "demo" notice and there is no admin panel.

```bash
pnpm export:static          # backend must be running; builds ./out for https://sunnat111.github.io/al-farobiy/
```

The snapshot is published on the `gh-pages` branch; to update it, run the export and replace that branch's contents with `./out`.
The snapshot is frozen at export time — e.g. a competition shown as "open" stays open until you re-export.

## Project layout

```
backend/                     Python
  app/main.py                FastAPI app: mounts /api, /admin, /media
  app/models.py              database tables (SQLAlchemy)
  app/api/content.py         read endpoints (lists, single items, settings, stats)
  app/api/serialize.py       database rows -> JSON for the website
  app/api/forms.py           form endpoints with all validation rules
  app/admin/                 admin panel screens, login, Uzbek translation, editor
  app/seed.py + seed_data/   demo content loader
  tools/demo_images.py       draws the demo images
  seed-assets/               demo images
src/                         JavaScript (Next.js / React)
  app/(frontend)/[lang]/     pages, one folder per URL
  app/(frontend)/actions.js  sends forms to the backend
  lib/api.js                 every call to the backend goes through here
  components/                header, footer, cards, forms, filters, rich text
  i18n/dict.js               interface texts in Uzbek and English
scripts/export-static.mjs    GitHub Pages snapshot
```
