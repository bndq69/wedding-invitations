# PRD.md — فرحتي (Self-Serve Digital Wedding Invitations Platform)

## 1. Product Overview
A self-serve digital wedding & event invitation SaaS platform built 100% on **Cloudflare (Workers + Workers Static Assets + D1; optional R2 fallback)**. Couples design, customize, and preview their full interactive invitation in the browser before reserving their custom link and paying a one-time launch fee (100 EGP via InstaPay).

## 2. Target Users & Roles
1. **Couples (العرسان):** Use the self-serve `/studio` wizard to design and preview their invitation, reserve a custom `slug`, set a dashboard password, and manage RSVPs/wishes + download an **Offline HTML Snapshot** from `/:slug/dashboard`.
2. **Guests (الضيوف):** Open `/:slug` on any mobile/desktop browser (no app required) to view the invitation, schedule, venue & Aqed Qiran maps, photo gallery, submit RSVP, and leave wishes.
3. **Platform Admin (الأدمن):** Access `/admin` to review pending reservations, activate/archive events after InstaPay verification, and manage platform invitations.

## 3. Routes & Architecture
- `/` — Marketing Landing Page (Sticky Navbar with mobile menu, Hero + live interactive phone mockup, Split Editorial Showcase, opted-in archived weddings showcase via `GET /api/showcase`, 3-step How It Works, Pricing card, FAQ accordion, Footer).
- `/studio` — 5-Step Self-Serve Builder Wizard (auto-saved draft in `localStorage` + live preview).
- `/demo` & `/demo?preview=1` — Interactive Demo Invitation (reads studio draft when `preview=1`).
- `/:slug` — Public Live Wedding Invitation Page.
- `/:slug/dashboard` & `/demo/dashboard` — Password-protected Couple Dashboard.
- `/admin` — Admin Portal (review reservations, activate/archive/delete invitations).

## 4. Core Functional Requirements (`F1..F10`)
- **F1 — Marketing Landing Page (`/`):** Clear Egyptian Arabic positioning, live phone mockup, Split Editorial Showcase, public portfolio showcase of opted-in archived invitations (`GET /api/showcase` returning outer card fields only), pricing (100 EGP launch offer), FAQ accordions, and mobile-accessible navigation (without public couple dashboard links).
- **F2 — 5-Step Self-Serve Studio (`/studio`):**
  1. *Couple & Event Details:* Groom/bride names, date, time, hall, city, custom `slug`, optional hall & Aqed Qiran Google Maps links, welcome message.
  2. *Design Customizer:* Preset themes + custom colors, Arabic/English name fonts (`Aref Ruqaa`, `Amiri`, `Cairo`, `Tajawal`, `Great Vibes`), card frames, and particle effects (petals, hearts, sparkles, gold bubbles).
  3. *Audio & Photos:* 5 built-in audio tracks, custom audio upload (stored in D1 `media_blobs`, optional R2), or mute; up to 8 client-compressed album photos (stored in D1 `media_blobs`, optional R2).
  4. *Day Details & Features:* Timeline schedule editor, event guidelines editor, toggles for RSVP and Wishes Wall.
  5. *Preview & Reservation:* Full preview (`/demo?preview=1`) plus mobile preview modal (`Escape` close), normalized WhatsApp contact, couple dashboard password (min 6 chars), reservation submission to D1, and InstaPay payment instructions.
- **F3 — Interactive Invitation (`/:slug` & `/demo`):** Envelope cover reveal, audio toggle, live countdown, schedule timeline, hall + Aqed Qiran map links, Add to Calendar (`.ics` with 24h `VALARM` + Google Calendar), optional Guest Day-Before Push Reminder subscription (`POST /api/events/:slug/reminder-subscribe`), guidelines, photo gallery + centered Lightbox (with `Escape` close), RSVP form, and Wishes Wall.
- **F4 — Couple Dashboard (`/:slug/dashboard`):** Password-protected view with RSVP summary stats, responsive RSVP table/cards, Personalized Guest Link generator (`?to=`), Web Push notification toggle (`PushToggleButton` for new RSVPs, wishes, and archive reminder), post-wedding 7-day grace period countdown banner + archived notice, Wishes moderation (hide/delete), and full self-service editing of wedding details, design, audio, schedule, guidelines, and album photos (`PATCH /api/couple/:slug/event` + media endpoints).
- **F5 — Offline HTML Snapshot:** One-click download from the Couple Dashboard generating a self-contained `.html` keepsake file containing all couple details, photos, and wishes that works offline forever.
- **F6 — Admin Portal (`/admin`):** Secure admin login to verify InstaPay reservations, activate pending invitations, change status (`active` | `archived` | `pending`), toggle `showInShowcase` per event, receive Web Push alerts for new reservations, view daily aggregated visit stats (`GET /api/admin/stats`), configure the global `/demo` theme & custom colors (`PATCH /api/admin/settings`), and delete expired records.
- **F7 — Cloudflare Backend (Workers + D1 `media_blobs` / optional R2):** REST/JSON API endpoints inside Cloudflare Worker (`worker/index.ts`) for studio reservations, public invitation fetch, RSVP/wish submission, couple dashboard auth/actions, admin operations, public showcase, visit tracking, and site settings.
- **F8 — Web Push Notifications & Post-Wedding Auto-Archive:** Dependency-free Web Push (`worker/push.ts`, optional VAPID keys via Worker Secrets) supporting `admin`, `couple`, and `guest` subscriptions (`migrations/0003`–`0004`). Daily Cloudflare Cron trigger (`0 9 * * *` in `wrangler.jsonc`) runs:
  - `sendDayBeforeReminders`: sends guest push reminders one day before active weddings (`reminder_sent_at`).
  - `processPostWeddingLifecycle`: sends one couple archive reminder during the 7-day post-wedding grace period (`archive_reminder_sent_at`), then auto-archives the invitation (`status = 'archived'`) after 7 days (`migrations/0006`).
- **F9 — Lightweight Analytics & Site Settings:** Daily aggregated page-view counter (`site_visits`, `POST /api/track`, `GET /api/admin/stats`) tracking total, today, home, studio, demo, and event views without storing PII; global platform settings (`site_settings`, `migrations/0007`) for configuring the default demo theme and custom colors from `/admin`.
- **F10 — PWA, SEO & Security Headers:** Arabic RTL Web App Manifest (`public/manifest.webmanifest`), Service Worker (`public/sw.js` served via Worker with `no-cache`), `public/favicon.svg`, `public/robots.txt` (disallowing `/admin`, `/api/`, `/media/`), `public/sitemap.xml`, dynamic `noindex, nofollow` on private routes (`src/utils/seo.ts`), and security headers in `public/_headers` (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`).

## 5. Explicitly Out of Scope
- **Night Capsule ("كبسولة الليلة"):** Post-wedding anniversary-locked secret letter and days-married mode are **excluded** (replaced by **F5 Offline HTML Snapshot**).
- **Firebase:** Firestore and Firebase Auth are **excluded**; all persistence uses Cloudflare D1 (with optional R2 fallback for media).
