import {
  extractBearerToken,
  hashPassword,
  signSessionToken,
  timingSafeEqualStrings,
  verifyPassword,
  verifySessionToken,
  type SessionPayload,
} from './auth';

// Uses global `Env` generated in worker-configuration.d.ts (`npm run cf-typegen`)
type WorkerEnv = Env & { BUCKET?: R2Bucket };

const RESERVED_SLUGS = new Set([
  'admin',
  'api',
  'media',
  'demo',
  'studio',
  'dashboard',
  'login',
  'assets',
  'static',
]);

const SLUG_REGEX = /^[a-z0-9][a-z0-9-]{1,48}[a-z0-9]$/;

interface EventRow {
  slug: string;
  status: 'pending' | 'active' | 'archived';
  theme: string;
  custom_colors_json: string | null;
  name_font: string;
  frame_style: string;
  particle_effect: string;
  audio_mode: string;
  audio_track: string;
  default_lang: string;
  couple_json: string;
  event_json: string;
  schedule_json: string;
  guidelines_json: string;
  features_json: string;
  whatsapp_contact: string | null;
  dashboard_password_hash: string;
  created_at: string;
  updated_at: string;
}

function json(data: unknown, status = 200, extraHeaders?: Record<string, string>): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });
}

function parseJsonSafe<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function serializeEvent(row: EventRow, includePrivate = false) {
  const base = {
    slug: row.slug,
    status: row.status,
    theme: row.theme,
    customColors: parseJsonSafe(row.custom_colors_json, null),
    nameFont: row.name_font,
    frameStyle: row.frame_style,
    particleEffect: row.particle_effect,
    audioMode: row.audio_mode,
    audioTrack: row.audio_track,
    defaultLang: row.default_lang,
    couple: parseJsonSafe(row.couple_json, {}),
    event: parseJsonSafe(row.event_json, {}),
    schedule: parseJsonSafe(row.schedule_json, []),
    guidelines: parseJsonSafe(row.guidelines_json, []),
    features: parseJsonSafe(row.features_json, { rsvp: true, wishes: true, guestLinks: true }),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
  if (includePrivate) {
    return {
      ...base,
      whatsappContact: row.whatsapp_contact || '',
    };
  }
  return base;
}

function isValidSlug(slug: string): { valid: boolean; reason?: string } {
  const normalized = slug.trim().toLowerCase();
  if (!SLUG_REGEX.test(normalized)) {
    return { valid: false, reason: 'invalid_format' };
  }
  if (RESERVED_SLUGS.has(normalized)) {
    return { valid: false, reason: 'reserved' };
  }
  return { valid: true };
}

async function getSession(request: Request, env: WorkerEnv): Promise<SessionPayload | null> {
  if (!env.SESSION_SECRET) return null;
  const token = extractBearerToken(request);
  return verifySessionToken(token, env.SESSION_SECRET);
}

function canManageSlug(session: SessionPayload | null, slug: string): boolean {
  if (!session) return false;
  if (session.role === 'admin') return true;
  return session.role === 'couple' && session.slug === slug;
}

async function handleApi(request: Request, env: WorkerEnv, url: URL): Promise<Response> {
  const path = url.pathname;
  const method = request.method.toUpperCase();

  if (method === 'GET' && path === '/api/health') {
    return json({ ok: true });
  }

  if (method === 'GET' && path === '/api/config') {
    return json({
      instapayNumber: env.INSTAPAY_NUMBER || '',
      whatsappNumber: env.WHATSAPP_NUMBER || '',
    });
  }

  if (method === 'GET' && path === '/api/slug-check') {
    const rawSlug = (url.searchParams.get('slug') || '').trim().toLowerCase();
    const check = isValidSlug(rawSlug);
    if (!check.valid) {
      return json({ available: false, reason: check.reason });
    }
    const existing = await env.DB.prepare('SELECT slug FROM events WHERE slug = ? LIMIT 1')
      .bind(rawSlug)
      .first<{ slug: string }>();
    return json({ available: !existing, reason: existing ? 'taken' : undefined });
  }

  if (method === 'POST' && path === '/api/reservations') {
    if (!env.SESSION_SECRET) {
      return json({ error: 'Server auth is not configured' }, 500);
    }
    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body) return json({ error: 'Invalid JSON body' }, 400);

    const slug = String(body.slug || '').trim().toLowerCase();
    const slugCheck = isValidSlug(slug);
    if (!slugCheck.valid) {
      return json({ error: 'الرابط المختصر غير صالح أو محجوز' }, 400);
    }

    const password = String(body.dashboardPassword || '');
    if (password.length < 6) {
      return json({ error: 'كلمة مرور لوحة العرسان يجب أن تكون 6 أحرف على الأقل' }, 400);
    }

    const couple = body.couple as Record<string, string> | undefined;
    const event = body.event as Record<string, string> | undefined;
    if (!couple?.groomAr?.trim() || !couple?.brideAr?.trim()) {
      return json({ error: 'أسماء العرسان مطلوبة' }, 400);
    }
    if (!event?.dateISO?.trim() || !event?.venueAr?.trim()) {
      return json({ error: 'تاريخ الفرح واسم القاعة مطلوبان' }, 400);
    }

    const existing = await env.DB.prepare('SELECT slug FROM events WHERE slug = ? LIMIT 1')
      .bind(slug)
      .first<{ slug: string }>();
    if (existing) {
      return json({ error: 'هذا الرابط محجوز بالفعل، اختر اسماً آخر' }, 409);
    }

    const passwordHash = await hashPassword(password);
    const theme = String(body.theme || 'royal-gold');
    const customColorsJson = body.customColors ? JSON.stringify(body.customColors) : null;
    const nameFont = String(body.nameFont || 'ruqaa');
    const frameStyle = String(body.frameStyle || 'royal');
    const particleEffect = String(body.particleEffect || 'petals');
    const audioMode = String(body.audioMode || 'preset');
    const audioTrack = String(body.audioTrack || 'zaffah');
    const defaultLang = body.defaultLang === 'en' ? 'en' : 'ar';
    const scheduleJson = JSON.stringify(Array.isArray(body.schedule) ? body.schedule : []);
    const guidelinesJson = JSON.stringify(Array.isArray(body.guidelines) ? body.guidelines : []);
    const featuresJson = JSON.stringify(
      body.features && typeof body.features === 'object'
        ? body.features
        : { rsvp: true, wishes: true, guestLinks: true }
    );
    const whatsappContact = String(body.whatsappContact || '').trim();

    await env.DB.prepare(
      `INSERT INTO events (
        slug, status, theme, custom_colors_json, name_font, frame_style,
        particle_effect, audio_mode, audio_track, default_lang,
        couple_json, event_json, schedule_json, guidelines_json,
        features_json, whatsapp_contact, dashboard_password_hash
      ) VALUES (?, 'pending', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(
        slug,
        theme,
        customColorsJson,
        nameFont,
        frameStyle,
        particleEffect,
        audioMode,
        audioTrack,
        defaultLang,
        JSON.stringify(couple),
        JSON.stringify(event),
        scheduleJson,
        guidelinesJson,
        featuresJson,
        whatsappContact,
        passwordHash
      )
      .run();

    const token = await signSessionToken({ role: 'couple', slug }, env.SESSION_SECRET);
    return json({ ok: true, slug, status: 'pending', token }, 201);
  }

  // Admin Login
  if (method === 'POST' && path === '/api/admin/login') {
    if (!env.ADMIN_PASSWORD || !env.SESSION_SECRET) {
      return json({ error: 'Admin credentials not configured' }, 500);
    }
    const body = (await request.json().catch(() => null)) as { password?: string } | null;
    if (!body?.password) return json({ error: 'كلمة المرور مطلوبة' }, 400);

    const ok = await timingSafeEqualStrings(body.password, env.ADMIN_PASSWORD);
    if (!ok) return json({ error: 'كلمة مرور الأدمن غير صحيحة' }, 401);

    const token = await signSessionToken({ role: 'admin' }, env.SESSION_SECRET);
    return json({ ok: true, token });
  }

  // Couple Login
  if (method === 'POST' && path === '/api/couple/login') {
    if (!env.SESSION_SECRET) {
      return json({ error: 'Server auth not configured' }, 500);
    }
    const body = (await request.json().catch(() => null)) as {
      slug?: string;
      password?: string;
    } | null;
    const slug = (body?.slug || '').trim().toLowerCase();
    const password = body?.password || '';
    if (!slug || !password) {
      return json({ error: 'الرابط وكلمة المرور مطلوبان' }, 400);
    }
    const row = await env.DB.prepare(
      'SELECT slug, dashboard_password_hash FROM events WHERE slug = ? LIMIT 1'
    )
      .bind(slug)
      .first<{ slug: string; dashboard_password_hash: string }>();

    if (!row) return json({ error: 'الدعوة غير موجودة' }, 404);
    const ok = await verifyPassword(password, row.dashboard_password_hash);
    if (!ok) return json({ error: 'كلمة المرور غير صحيحة' }, 401);

    const token = await signSessionToken({ role: 'couple', slug }, env.SESSION_SECRET);
    return json({ ok: true, slug, token });
  }

  // Admin: list all events
  if (method === 'GET' && path === '/api/admin/events') {
    const session = await getSession(request, env);
    if (!session || session.role !== 'admin') return json({ error: 'Unauthorized' }, 401);

    const { results } = await env.DB.prepare(
      `SELECT e.*,
        (SELECT COUNT(*) FROM rsvps r WHERE r.event_slug = e.slug) AS rsvp_count,
        (SELECT COUNT(*) FROM wishes w WHERE w.event_slug = e.slug) AS wish_count
       FROM events e
       ORDER BY e.updated_at DESC`
    ).all<EventRow & { rsvp_count: number; wish_count: number }>();

    return json({
      events: results.map((r) => ({
        ...serializeEvent(r, true),
        rsvpCount: r.rsvp_count,
        wishCount: r.wish_count,
      })),
    });
  }

  // Admin: update or delete event
  const adminEventMatch = path.match(/^\/api\/admin\/events\/([a-z0-9-]+)$/);
  if (adminEventMatch) {
    const session = await getSession(request, env);
    if (!session || session.role !== 'admin') return json({ error: 'Unauthorized' }, 401);
    const slug = adminEventMatch[1];

    if (method === 'PATCH') {
      const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
      if (!body) return json({ error: 'Invalid JSON body' }, 400);

      const existing = await env.DB.prepare('SELECT * FROM events WHERE slug = ? LIMIT 1')
        .bind(slug)
        .first<EventRow>();
      if (!existing) return json({ error: 'Not found' }, 404);

      const nextStatus =
        body.status === 'active' || body.status === 'archived' || body.status === 'pending'
          ? body.status
          : existing.status;

      const nextPasswordHash =
        typeof body.dashboardPassword === 'string' && body.dashboardPassword.length >= 6
          ? await hashPassword(body.dashboardPassword)
          : existing.dashboard_password_hash;

      await env.DB.prepare(
        `UPDATE events SET
          status = ?,
          theme = ?,
          couple_json = ?,
          event_json = ?,
          schedule_json = ?,
          guidelines_json = ?,
          dashboard_password_hash = ?,
          updated_at = datetime('now')
         WHERE slug = ?`
      )
        .bind(
          nextStatus,
          typeof body.theme === 'string' ? body.theme : existing.theme,
          body.couple ? JSON.stringify(body.couple) : existing.couple_json,
          body.event ? JSON.stringify(body.event) : existing.event_json,
          Array.isArray(body.schedule) ? JSON.stringify(body.schedule) : existing.schedule_json,
          Array.isArray(body.guidelines)
            ? JSON.stringify(body.guidelines)
            : existing.guidelines_json,
          nextPasswordHash,
          slug
        )
        .run();

      return json({ ok: true, slug, status: nextStatus });
    }

    if (method === 'DELETE') {
      const { results: photoRows } = await env.DB.prepare(
        'SELECT media_key FROM photos WHERE event_slug = ?'
      )
        .bind(slug)
        .all<{ media_key: string }>();

      const eventRow = await env.DB.prepare(
        'SELECT audio_mode, audio_track FROM events WHERE slug = ? LIMIT 1'
      )
        .bind(slug)
        .first<{ audio_mode: string; audio_track: string }>();

      const keysToDelete = photoRows.map((p) => p.media_key);
      if (eventRow?.audio_mode === 'custom' && eventRow.audio_track) {
        keysToDelete.push(eventRow.audio_track);
      }
      if (keysToDelete.length > 0 && env.BUCKET) {
        await env.BUCKET.delete(keysToDelete);
      }
      await env.DB.prepare('DELETE FROM media_blobs WHERE event_slug = ?').bind(slug).run();
      await env.DB.prepare('DELETE FROM events WHERE slug = ?').bind(slug).run();
      return json({ ok: true });
    }
  }

  // Couple Dashboard fetch
  const dashboardMatch = path.match(/^\/api\/couple\/([a-z0-9-]+)\/dashboard$/);
  if (method === 'GET' && dashboardMatch) {
    const slug = dashboardMatch[1];
    const session = await getSession(request, env);
    if (!canManageSlug(session, slug)) return json({ error: 'Unauthorized' }, 401);

    const row = await env.DB.prepare('SELECT * FROM events WHERE slug = ? LIMIT 1')
      .bind(slug)
      .first<EventRow>();
    if (!row) return json({ error: 'Not found' }, 404);

    const [photosRes, rsvpsRes, wishesRes] = await Promise.all([
      env.DB.prepare(
        'SELECT id, media_key, sort_order FROM photos WHERE event_slug = ? ORDER BY sort_order ASC'
      )
        .bind(slug)
        .all<{ id: string; media_key: string; sort_order: number }>(),
      env.DB.prepare(
        'SELECT id, guest_name, attendance, companions, note, created_at FROM rsvps WHERE event_slug = ? ORDER BY created_at DESC'
      )
        .bind(slug)
        .all<{
          id: string;
          guest_name: string;
          attendance: 'attending' | 'declined';
          companions: number;
          note: string;
          created_at: string;
        }>(),
      env.DB.prepare(
        'SELECT id, guest_name, message, hidden, created_at FROM wishes WHERE event_slug = ? ORDER BY created_at DESC'
      )
        .bind(slug)
        .all<{
          id: string;
          guest_name: string;
          message: string;
          hidden: number;
          created_at: string;
        }>(),
    ]);

    return json({
      event: serializeEvent(row, true),
      photos: photosRes.results.map((p) => ({
        id: p.id,
        url: `/media/${p.media_key}`,
        order: p.sort_order,
      })),
      rsvps: rsvpsRes.results.map((r) => ({
        id: r.id,
        guestName: r.guest_name,
        attendance: r.attendance,
        companions: r.companions,
        note: r.note,
        createdAt: r.created_at,
      })),
      wishes: wishesRes.results.map((w) => ({
        id: w.id,
        guestName: w.guest_name,
        message: w.message,
        hidden: w.hidden === 1,
        createdAt: w.created_at,
      })),
    });
  }

  // Couple: update own wedding event details, design, audio, schedule, guidelines & features
  const coupleEventMatch = path.match(/^\/api\/couple\/([a-z0-9-]+)\/event$/);
  if (method === 'PATCH' && coupleEventMatch) {
    const slug = coupleEventMatch[1];
    const session = await getSession(request, env);
    if (!canManageSlug(session, slug)) return json({ error: 'Unauthorized' }, 401);

    const existing = await env.DB.prepare('SELECT * FROM events WHERE slug = ? LIMIT 1')
      .bind(slug)
      .first<EventRow>();
    if (!existing) return json({ error: 'Not found' }, 404);

    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body) return json({ error: 'Invalid JSON body' }, 400);

    // Couples cannot self-activate a pending event; they can toggle between active and archived
    let nextStatus = existing.status;
    if (
      existing.status !== 'pending' &&
      (body.status === 'active' || body.status === 'archived')
    ) {
      nextStatus = body.status;
    }

    const nextCouple = body.couple ? JSON.stringify(body.couple) : existing.couple_json;
    const nextEvent = body.event ? JSON.stringify(body.event) : existing.event_json;
    const nextTheme = typeof body.theme === 'string' ? body.theme : existing.theme;
    const nextCustomColors =
      body.customColors === null
        ? null
        : body.customColors && typeof body.customColors === 'object'
          ? JSON.stringify(body.customColors)
          : existing.custom_colors_json;
    const nextNameFont = typeof body.nameFont === 'string' ? body.nameFont : existing.name_font;
    const nextFrameStyle =
      typeof body.frameStyle === 'string' ? body.frameStyle : existing.frame_style;
    const nextParticle =
      typeof body.particleEffect === 'string' ? body.particleEffect : existing.particle_effect;
    const nextAudioMode =
      body.audioMode === 'preset' || body.audioMode === 'custom' || body.audioMode === 'none'
        ? body.audioMode
        : existing.audio_mode;
    const nextAudioTrack =
      typeof body.audioTrack === 'string' ? body.audioTrack : existing.audio_track;
    const nextDefaultLang =
      body.defaultLang === 'en' || body.defaultLang === 'ar'
        ? body.defaultLang
        : existing.default_lang;
    const nextSchedule = Array.isArray(body.schedule)
      ? JSON.stringify(body.schedule)
      : existing.schedule_json;
    const nextGuidelines = Array.isArray(body.guidelines)
      ? JSON.stringify(body.guidelines)
      : existing.guidelines_json;
    const nextFeatures =
      body.features && typeof body.features === 'object'
        ? JSON.stringify(body.features)
        : existing.features_json;

    await env.DB.prepare(
      `UPDATE events SET
        status = ?,
        theme = ?,
        custom_colors_json = ?,
        name_font = ?,
        frame_style = ?,
        particle_effect = ?,
        audio_mode = ?,
        audio_track = ?,
        default_lang = ?,
        couple_json = ?,
        event_json = ?,
        schedule_json = ?,
        guidelines_json = ?,
        features_json = ?,
        updated_at = datetime('now')
       WHERE slug = ?`
    )
      .bind(
        nextStatus,
        nextTheme,
        nextCustomColors,
        nextNameFont,
        nextFrameStyle,
        nextParticle,
        nextAudioMode,
        nextAudioTrack,
        nextDefaultLang,
        nextCouple,
        nextEvent,
        nextSchedule,
        nextGuidelines,
        nextFeatures,
        slug
      )
      .run();

    const updated = await env.DB.prepare('SELECT * FROM events WHERE slug = ? LIMIT 1')
      .bind(slug)
      .first<EventRow>();

    return json({ ok: true, event: updated ? serializeEvent(updated, true) : null });
  }

  // Couple Wish moderation
  const wishModMatch = path.match(/^\/api\/couple\/([a-z0-9-]+)\/wishes\/([a-zA-Z0-9-]+)$/);
  if (wishModMatch) {
    const [, slug, wishId] = wishModMatch;
    const session = await getSession(request, env);
    if (!canManageSlug(session, slug)) return json({ error: 'Unauthorized' }, 401);

    if (method === 'PATCH') {
      const body = (await request.json().catch(() => null)) as { hidden?: boolean } | null;
      await env.DB.prepare('UPDATE wishes SET hidden = ? WHERE id = ? AND event_slug = ?')
        .bind(body?.hidden ? 1 : 0, wishId, slug)
        .run();
      return json({ ok: true });
    }
    if (method === 'DELETE') {
      await env.DB.prepare('DELETE FROM wishes WHERE id = ? AND event_slug = ?')
        .bind(wishId, slug)
        .run();
      return json({ ok: true });
    }
  }

  // Media upload to R2 (photos & custom audio)
  const mediaUploadMatch = path.match(/^\/api\/events\/([a-z0-9-]+)\/media$/);
  if (method === 'PUT' && mediaUploadMatch) {
    const slug = mediaUploadMatch[1];
    const session = await getSession(request, env);
    if (!canManageSlug(session, slug)) return json({ error: 'Unauthorized' }, 401);

    const kind = url.searchParams.get('kind') === 'audio' ? 'audio' : 'photo';
    const order = Number(url.searchParams.get('order') || '0');
    const contentType = request.headers.get('Content-Type') || 'application/octet-stream';
    const contentLength = Number(request.headers.get('Content-Length') || '0');

    const maxBytes = env.BUCKET
      ? kind === 'audio'
        ? 8 * 1024 * 1024
        : 2 * 1024 * 1024
      : 1800 * 1024;
    if (contentLength > maxBytes) {
      return json({ error: 'حجم الملف أكبر من الحد المسموح' }, 413);
    }

    if (kind === 'photo') {
      const countRow = await env.DB.prepare(
        'SELECT COUNT(*) AS cnt FROM photos WHERE event_slug = ?'
      )
        .bind(slug)
        .first<{ cnt: number }>();
      if ((countRow?.cnt || 0) >= 8) {
        return json({ error: 'الحد الأقصى 8 صور للألبوم' }, 400);
      }
    }

    const id = crypto.randomUUID();
    const ext = contentType.includes('webp')
      ? 'webp'
      : contentType.includes('png')
        ? 'png'
        : contentType.includes('mpeg') || contentType.includes('mp3')
          ? 'mp3'
          : contentType.includes('ogg')
            ? 'ogg'
            : kind === 'audio'
              ? 'mp3'
              : 'jpg';
    const key = `${slug}/${kind}-${id}.${ext}`;

    if (env.BUCKET) {
      await env.BUCKET.put(key, request.body, {
        httpMetadata: { contentType },
      });
    } else {
      const buf = await request.arrayBuffer();
      if (buf.byteLength > maxBytes) {
        return json({ error: 'حجم الملف أكبر من الحد المسموح' }, 413);
      }
      await env.DB.prepare(
        'INSERT OR REPLACE INTO media_blobs (media_key, event_slug, content_type, data) VALUES (?, ?, ?, ?)'
      )
        .bind(key, slug, contentType, buf)
        .run();
    }

    if (kind === 'photo') {
      await env.DB.prepare(
        'INSERT INTO photos (id, event_slug, media_key, sort_order) VALUES (?, ?, ?, ?)'
      )
        .bind(id, slug, key, Number.isFinite(order) ? order : 0)
        .run();
      return json({ ok: true, id, url: `/media/${key}` }, 201);
    }

    await env.DB.prepare(
      "UPDATE events SET audio_mode = 'custom', audio_track = ?, updated_at = datetime('now') WHERE slug = ?"
    )
      .bind(key, slug)
      .run();
    return json({ ok: true, audioTrack: key, url: `/media/${key}` }, 201);
  }

  // Reorder photos
  const photoOrderMatch = path.match(/^\/api\/events\/([a-z0-9-]+)\/photos\/order$/);
  if (method === 'PATCH' && photoOrderMatch) {
    const slug = photoOrderMatch[1];
    const session = await getSession(request, env);
    if (!canManageSlug(session, slug)) return json({ error: 'Unauthorized' }, 401);

    const body = (await request.json().catch(() => null)) as {
      items?: Array<{ id: string; order: number }>;
    } | null;
    if (!body || !Array.isArray(body.items)) {
      return json({ error: 'Invalid items' }, 400);
    }

    const stmts = body.items.map((item) =>
      env.DB.prepare('UPDATE photos SET sort_order = ? WHERE id = ? AND event_slug = ?').bind(
        Math.floor(Number(item.order) || 0),
        String(item.id),
        slug
      )
    );
    if (stmts.length > 0) {
      await env.DB.batch(stmts);
    }
    return json({ ok: true });
  }

  // Delete a photo
  const photoDeleteMatch = path.match(/^\/api\/events\/([a-z0-9-]+)\/photos\/([a-zA-Z0-9-]+)$/);
  if (method === 'DELETE' && photoDeleteMatch) {
    const [, slug, photoId] = photoDeleteMatch;
    const session = await getSession(request, env);
    if (!canManageSlug(session, slug)) return json({ error: 'Unauthorized' }, 401);

    const row = await env.DB.prepare(
      'SELECT media_key FROM photos WHERE id = ? AND event_slug = ? LIMIT 1'
    )
      .bind(photoId, slug)
      .first<{ media_key: string }>();

    if (row) {
      if (env.BUCKET) {
        await env.BUCKET.delete(row.media_key);
      } else {
        await env.DB.prepare('DELETE FROM media_blobs WHERE media_key = ?')
          .bind(row.media_key)
          .run();
      }
      await env.DB.prepare('DELETE FROM photos WHERE id = ? AND event_slug = ?')
        .bind(photoId, slug)
        .run();
    }
    return json({ ok: true });
  }

  // Public Invitation fetch
  const publicEventMatch = path.match(/^\/api\/events\/([a-z0-9-]+)$/);
  if (method === 'GET' && publicEventMatch) {
    const slug = publicEventMatch[1];
    const row = await env.DB.prepare('SELECT * FROM events WHERE slug = ? LIMIT 1')
      .bind(slug)
      .first<EventRow>();
    if (!row) return json({ error: 'الدعوة غير موجودة' }, 404);

    const session = await getSession(request, env);
    if (row.status === 'pending' && !canManageSlug(session, slug)) {
      return json({ error: 'هذه الدعوة قيد المراجعة والتفعيل', status: 'pending' }, 403);
    }

    const [photosRes, wishesRes] = await Promise.all([
      env.DB.prepare(
        'SELECT id, media_key, sort_order FROM photos WHERE event_slug = ? ORDER BY sort_order ASC'
      )
        .bind(slug)
        .all<{ id: string; media_key: string; sort_order: number }>(),
      env.DB.prepare(
        'SELECT id, guest_name, message, created_at FROM wishes WHERE event_slug = ? AND hidden = 0 ORDER BY created_at DESC LIMIT 100'
      )
        .bind(slug)
        .all<{ id: string; guest_name: string; message: string; created_at: string }>(),
    ]);

    return json({
      event: serializeEvent(row, false),
      photos: photosRes.results.map((p) => ({
        id: p.id,
        url: `/media/${p.media_key}`,
        order: p.sort_order,
      })),
      wishes: wishesRes.results.map((w) => ({
        id: w.id,
        guestName: w.guest_name,
        message: w.message,
        hidden: false,
        createdAt: w.created_at,
      })),
    });
  }

  // Public RSVP submission
  const rsvpMatch = path.match(/^\/api\/events\/([a-z0-9-]+)\/rsvp$/);
  if (method === 'POST' && rsvpMatch) {
    const slug = rsvpMatch[1];
    const eventRow = await env.DB.prepare('SELECT status FROM events WHERE slug = ? LIMIT 1')
      .bind(slug)
      .first<{ status: string }>();
    if (!eventRow || eventRow.status !== 'active') {
      return json({ error: 'الدعوة غير مفعلة حالياً' }, 403);
    }

    const body = (await request.json().catch(() => null)) as {
      guestName?: string;
      attendance?: string;
      companions?: number;
      note?: string;
    } | null;

    const guestName = (body?.guestName || '').trim();
    const attendance = body?.attendance === 'declined' ? 'declined' : 'attending';
    const companions =
      attendance === 'attending'
        ? Math.max(0, Math.min(20, Math.floor(Number(body?.companions || 0))))
        : 0;
    const note = (body?.note || '').trim().slice(0, 400);

    if (!guestName) return json({ error: 'الاسم مطلوب' }, 400);

    const id = crypto.randomUUID();
    await env.DB.prepare(
      'INSERT INTO rsvps (id, event_slug, guest_name, attendance, companions, note) VALUES (?, ?, ?, ?, ?, ?)'
    )
      .bind(id, slug, guestName.slice(0, 120), attendance, companions, note)
      .run();

    return json({ ok: true, id }, 201);
  }

  // Public Wish submission
  const wishSubmitMatch = path.match(/^\/api\/events\/([a-z0-9-]+)\/wishes$/);
  if (method === 'POST' && wishSubmitMatch) {
    const slug = wishSubmitMatch[1];
    const eventRow = await env.DB.prepare('SELECT status FROM events WHERE slug = ? LIMIT 1')
      .bind(slug)
      .first<{ status: string }>();
    if (!eventRow || eventRow.status !== 'active') {
      return json({ error: 'الدعوة غير مفعلة حالياً' }, 403);
    }

    const body = (await request.json().catch(() => null)) as {
      guestName?: string;
      message?: string;
    } | null;

    const guestName = (body?.guestName || '').trim().slice(0, 120);
    const message = (body?.message || '').trim().slice(0, 600);
    if (!guestName || !message) {
      return json({ error: 'الاسم والتهنئة مطلوبان' }, 400);
    }

    const id = crypto.randomUUID();
    await env.DB.prepare(
      'INSERT INTO wishes (id, event_slug, guest_name, message, hidden) VALUES (?, ?, ?, ?, 0)'
    )
      .bind(id, slug, guestName, message)
      .run();

    return json(
      {
        ok: true,
        wish: {
          id,
          guestName,
          message,
          hidden: false,
          createdAt: new Date().toISOString(),
        },
      },
      201
    );
  }

  return json({ error: 'Not found' }, 404);
}

async function handleMedia(request: Request, env: WorkerEnv, url: URL): Promise<Response> {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response('Method Not Allowed', { status: 405 });
  }
  const key = decodeURIComponent(url.pathname.replace(/^\/media\//, ''));
  if (!key || key.includes('..')) {
    return new Response('Not Found', { status: 404 });
  }

  if (env.BUCKET) {
    const object = await env.BUCKET.get(key);
    if (!object) {
      return new Response('Not Found', { status: 404 });
    }
    const headers = new Headers();
    object.writeHttpMetadata(headers);
    headers.set('etag', object.httpEtag);
    headers.set('Cache-Control', 'public, max-age=31536000, immutable');
    return new Response(request.method === 'HEAD' ? null : object.body, { headers });
  }

  const row = await env.DB.prepare(
    'SELECT content_type, data FROM media_blobs WHERE media_key = ? LIMIT 1'
  )
    .bind(key)
    .first<{ content_type: string; data: ArrayBuffer | number[] }>();

  if (!row) {
    return new Response('Not Found', { status: 404 });
  }

  const bytes =
    row.data instanceof ArrayBuffer
      ? new Uint8Array(row.data)
      : new Uint8Array(row.data as number[]);

  const headers = new Headers({
    'Content-Type': row.content_type || 'application/octet-stream',
    'Cache-Control': 'public, max-age=31536000, immutable',
  });
  return new Response(request.method === 'HEAD' ? null : bytes, { headers });
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname.startsWith('/api/')) {
      return handleApi(request, env, url);
    }
    if (url.pathname.startsWith('/media/')) {
      return handleMedia(request, env, url);
    }

    return env.ASSETS.fetch(request);
  },
};
