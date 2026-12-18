import type {
  AttendanceChoice,
  CustomColors,
  EventDetails,
  EventFeatures,
  GuidelineItem,
  Language,
  NameFont,
  ParticleEffect,
  RsvpEntry,
  ScheduleItem,
  ThemeId,
  WeddingEvent,
  WeddingPhoto,
  WishEntry,
  AudioMode,
  CoupleInfo,
} from '../types/wedding';

export interface PublicConfig {
  instapayNumber: string;
  whatsappNumber: string;
  demoTheme?: ThemeId;
  demoCustomColors?: CustomColors | null;
}

export interface ReservationPayload {
  slug: string;
  theme: ThemeId;
  customColors?: CustomColors | null;
  nameFont: NameFont;
  frameStyle: ThemeId;
  particleEffect: ParticleEffect;
  audioMode: AudioMode;
  audioTrack: string;
  defaultLang: Language;
  couple: CoupleInfo;
  event: EventDetails;
  schedule: ScheduleItem[];
  guidelines: GuidelineItem[];
  features: EventFeatures;
  whatsappContact: string;
  dashboardPassword: string;
}

async function requestJson<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, options);
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `HTTP ${res.status}`);
  }
  return data;
}

function authHeaders(token?: string | null): Record<string, string> {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function getPublicConfig(): Promise<PublicConfig> {
  return requestJson<PublicConfig>('/api/config');
}

export async function checkSlugAvailability(
  slug: string
): Promise<{ available: boolean; reason?: string }> {
  return requestJson(`/api/slug-check?slug=${encodeURIComponent(slug)}`);
}

export async function createReservation(
  payload: ReservationPayload
): Promise<{ ok: true; slug: string; status: string; token: string }> {
  return requestJson('/api/reservations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export async function uploadEventMedia(
  slug: string,
  blob: Blob,
  kind: 'photo' | 'audio',
  order: number,
  token: string
): Promise<{ ok: true; id?: string; url: string; audioTrack?: string }> {
  const res = await fetch(
    `/api/events/${encodeURIComponent(slug)}/media?kind=${kind}&order=${order}`,
    {
      method: 'PUT',
      headers: {
        'Content-Type': blob.type || (kind === 'audio' ? 'audio/mpeg' : 'image/jpeg'),
        ...authHeaders(token),
      },
      body: blob,
    }
  );
  const data = (await res.json().catch(() => ({}))) as {
    ok: true;
    id?: string;
    url: string;
    audioTrack?: string;
    error?: string;
  };
  if (!res.ok) throw new Error(data.error || `Upload failed (${res.status})`);
  return data;
}

export async function deleteEventPhoto(
  slug: string,
  photoId: string,
  token: string
): Promise<void> {
  await requestJson(
    `/api/events/${encodeURIComponent(slug)}/photos/${encodeURIComponent(photoId)}`,
    {
      method: 'DELETE',
      headers: authHeaders(token),
    }
  );
}

export async function reorderEventPhotos(
  slug: string,
  items: Array<{ id: string; order: number }>,
  token: string
): Promise<void> {
  await requestJson(`/api/events/${encodeURIComponent(slug)}/photos/order`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders(token),
    },
    body: JSON.stringify({ items }),
  });
}

export async function getPublicEvent(
  slug: string,
  token?: string | null
): Promise<{ event: WeddingEvent; photos: WeddingPhoto[]; wishes: WishEntry[] }> {
  const res = await requestJson<{
    event: WeddingEvent;
    photos: Array<{ id: string; url: string; order: number }>;
    wishes: WishEntry[];
  }>(`/api/events/${encodeURIComponent(slug)}`, {
    headers: authHeaders(token),
  });
  return {
    event: res.event,
    photos: res.photos.map((p) => ({ id: p.id, dataUrl: p.url, order: p.order })),
    wishes: res.wishes,
  };
}

export async function submitRsvp(
  slug: string,
  data: {
    guestName: string;
    attendance: AttendanceChoice;
    companions: number;
    note: string;
  }
): Promise<void> {
  await requestJson(`/api/events/${encodeURIComponent(slug)}/rsvp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
}

export async function submitWish(
  slug: string,
  data: { guestName: string; message: string }
): Promise<WishEntry> {
  const res = await requestJson<{ ok: true; wish: WishEntry }>(
    `/api/events/${encodeURIComponent(slug)}/wishes`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }
  );
  return res.wish;
}

export async function coupleLogin(
  slug: string,
  password: string
): Promise<{ ok: true; slug: string; token: string }> {
  return requestJson('/api/couple/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ slug, password }),
  });
}

export async function getCoupleDashboard(
  slug: string,
  token: string
): Promise<{
  event: WeddingEvent;
  photos: WeddingPhoto[];
  rsvps: RsvpEntry[];
  wishes: WishEntry[];
}> {
  const res = await requestJson<{
    event: WeddingEvent;
    photos: Array<{ id: string; url: string; order: number }>;
    rsvps: RsvpEntry[];
    wishes: WishEntry[];
  }>(`/api/couple/${encodeURIComponent(slug)}/dashboard`, {
    headers: authHeaders(token),
  });
  return {
    event: res.event,
    photos: res.photos.map((p) => ({ id: p.id, dataUrl: p.url, order: p.order })),
    rsvps: res.rsvps,
    wishes: res.wishes,
  };
}

export async function updateCoupleEvent(
  slug: string,
  payload: Partial<WeddingEvent>,
  token: string
): Promise<WeddingEvent> {
  const res = await requestJson<{ ok: true; event: WeddingEvent }>(
    `/api/couple/${encodeURIComponent(slug)}/event`,
    {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders(token),
      },
      body: JSON.stringify(payload),
    }
  );
  return res.event;
}

export async function toggleWishVisibility(
  slug: string,
  wishId: string,
  hidden: boolean,
  token: string
): Promise<void> {
  await requestJson(
    `/api/couple/${encodeURIComponent(slug)}/wishes/${encodeURIComponent(wishId)}`,
    {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders(token),
      },
      body: JSON.stringify({ hidden }),
    }
  );
}

export async function deleteWish(
  slug: string,
  wishId: string,
  token: string
): Promise<void> {
  await requestJson(
    `/api/couple/${encodeURIComponent(slug)}/wishes/${encodeURIComponent(wishId)}`,
    {
      method: 'DELETE',
      headers: authHeaders(token),
    }
  );
}

export async function adminLogin(password: string): Promise<{ ok: true; token: string }> {
  return requestJson('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
}

export async function getAdminEvents(token: string): Promise<WeddingEvent[]> {
  const res = await requestJson<{ events: WeddingEvent[] }>('/api/admin/events', {
    headers: authHeaders(token),
  });
  return res.events;
}

export async function updateAdminEvent(
  slug: string,
  payload: Partial<WeddingEvent> & { dashboardPassword?: string },
  token: string
): Promise<void> {
  await requestJson(`/api/admin/events/${encodeURIComponent(slug)}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders(token),
    },
    body: JSON.stringify(payload),
  });
}

export async function deleteAdminEvent(slug: string, token: string): Promise<void> {
  await requestJson(`/api/admin/events/${encodeURIComponent(slug)}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  });
}

export interface AdminVisitStats {
  totalViews: number;
  todayViews: number;
  homeViews: number;
  studioViews: number;
  demoViews: number;
  eventViews: number;
}

export async function updateAdminSettings(
  payload: { demoTheme: ThemeId; demoCustomColors: CustomColors | null },
  token: string
): Promise<void> {
  await requestJson('/api/admin/settings', {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders(token),
    },
    body: JSON.stringify(payload),
  });
}

export async function getAdminStats(token: string): Promise<AdminVisitStats> {
  return requestJson<AdminVisitStats>('/api/admin/stats', {
    headers: authHeaders(token),
  });
}

export interface ShowcaseCard {
  slug: string;
  theme: ThemeId;
  customColors?: CustomColors | null;
  nameFont?: NameFont;
  frameStyle?: ThemeId;
  groomAr: string;
  brideAr: string;
  dateISO: string;
  venueAr: string;
  cityAr: string;
}

export async function getShowcaseItems(): Promise<ShowcaseCard[]> {
  try {
    const res = await requestJson<{ items: ShowcaseCard[] }>('/api/showcase');
    return Array.isArray(res.items) ? res.items : [];
  } catch {
    return [];
  }
}

export async function trackPageView(pageKey: string): Promise<void> {
  try {
    await fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pageKey }),
      keepalive: true,
    });
  } catch {
    // Non-critical analytics beacon
  }
}
