# AGENTS.md — Project Operating Rules

## 1. Project Stack
- **Frontend**: React 19 + Vite 6 + TypeScript + Tailwind CSS v4 (`lucide-react`, `react-router-dom`)
- **Backend / API / Hosting**: Cloudflare Workers + Workers Static Assets (`base: '/'` in `vite.config.ts`)
- **Database**: Cloudflare D1 (SQLite) for events, schedules, guidelines, RSVPs, wishes, and reservations
- **Media Storage**: Cloudflare D1 (`media_blobs` table from `migrations/0002_media_blobs.sql`) for compressed wedding photos and short audio on the Free Tier (optional Cloudflare R2 fallback via `env.BUCKET` supported in `worker/index.ts`; client-side compression via `src/utils/imageCompress.ts` before upload to stay within Workers Free `10ms` CPU limit)
- **Repository**: GitHub (`.env`, `.env.local`, `.dev.vars` are gitignored; secrets stored via Cloudflare Workers Secrets)

## 2. Three-Layer Spec (Read Before Editing)
1. **`AGENTS.md`** (this file): Workflow, stack rules, and verification commands.
2. **`PRD.md`**: Product scope, `F1..Fn` requirements, and acceptance criteria. Do not add out-of-scope features without approval.
3. **`DESIGN.md`**: Exact colors (hex + contrast), typography (RTL/LTR), spacing, and component rules. Never invent off-brand styles.

## 3. Automatic Skill & Plugin Routing
- **Planning / PRD / Vibe-Coding**: Use `idea-to-website`.
- **Design & Anti-Slop UI (Mobile + PC)**: Use `web-design` and follow `DESIGN.md` + `universal-ui-ux-standards`.
- **Cloudflare**: Use `cloudflare`, `cf-cli` (or `wrangler` if `wrangler.jsonc` is present), `frameworks-on-cloudflare`, `workers-best-practices`, and `workers-development`.
- **Pre-Delivery / QA**: Use `website-audit` (Quick or Full-Stack) and get user approval on the report before fixing.

## 4. Engineering & Safety Rules
- **One change at a time**: State what will change and what must NOT change before editing.
- **No invented claims**: Never fabricate testimonials, stats, awards, or prices.
- **No hardcoded secrets or `localhost` URLs**: Always use environment variables / Worker bindings (`env.DB`, `env.BUCKET`).
- **Mobile-first & RTL**: Verify zero horizontal scroll at `375px` / `390px`, mobile navigation accessibility, and proper RTL (`ar`) / LTR (`en`) handling.
- **Cloudflare Free Tier Discipline**: Keep Worker request handlers lightweight (`< 10ms` CPU), compress images on the client before R2 upload, and use indexed D1 queries to minimize `rows_read`.

## 5. Build & Verification Commands
- Install: `npm install`
- Dev: `npm run dev`
- Build & Typecheck: `npm run build` (`tsc -b && vite build`)
- Test: `npm test` (`vitest run`)
