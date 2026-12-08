import { getDividerSvgString } from '../components/Ornaments';
import { TRANSLATIONS } from '../i18n/translations';
import { THEMES } from '../themes/themes';
import type { Language, WeddingEvent, WeddingPhoto, WishEntry } from '../types/wedding';
import { compressDataUrl } from './imageCompress';

function escapeHtml(str: string): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function buildOfflineHtmlSnapshot(
  wedding: WeddingEvent,
  photos: WeddingPhoto[],
  wishes: WishEntry[],
  lang: Language = wedding.defaultLang
): Promise<string> {
  const theme = THEMES[wedding.theme] || THEMES['royal-gold'];
  const t = TRANSLATIONS[lang];
  const isRtl = lang === 'ar';

  const groom = isRtl ? wedding.couple.groomAr : wedding.couple.groomEn;
  const bride = isRtl ? wedding.couple.brideAr : wedding.couple.brideEn;
  const venue = isRtl ? wedding.event.venueAr : wedding.event.venueEn;
  const city = isRtl ? wedding.event.cityAr : wedding.event.cityEn;
  const timeDisplay = isRtl ? wedding.event.timeDisplayAr : wedding.event.timeDisplayEn;
  const welcome = isRtl ? wedding.event.welcomeAr : wedding.event.welcomeEn;

  const dividerSvg = getDividerSvgString(theme.ornamentKind, theme.accent);

  const embeddedPhotos: string[] = [];
  for (const photo of photos) {
    try {
      if (photo.dataUrl.startsWith('data:image/svg+xml')) {
        embeddedPhotos.push(photo.dataUrl);
      } else {
        const compressed = await compressDataUrl(photo.dataUrl, 1024, 0.72);
        embeddedPhotos.push(compressed);
      }
    } catch {
      embeddedPhotos.push(photo.dataUrl);
    }
  }

  const visibleWishes = wishes.filter((w) => !w.hidden);

  const headingFont = isRtl
    ? `${theme.headingFontAr}, 'Traditional Arabic', 'Times New Roman', serif`
    : `${theme.headingFontEn}, Georgia, serif`;
  const bodyFont = isRtl
    ? `${theme.bodyFontAr}, Tahoma, 'Segoe UI', Arial, sans-serif`
    : `${theme.bodyFontEn}, system-ui, -apple-system, sans-serif`;

  const galleryHtml =
    embeddedPhotos.length > 0
      ? `<section class="card">
          <h2>${escapeHtml(t.galleryTitle)}</h2>
          ${dividerSvg}
          <div class="gallery">
            ${embeddedPhotos
              .map(
                (src, i) =>
                  `<img src="${src}" alt="Wedding Photo ${i + 1}" loading="lazy" />`
              )
              .join('')}
          </div>
        </section>`
      : '';

  const wishesHtml =
    visibleWishes.length > 0
      ? visibleWishes
          .map(
            (w) => `<div class="wish-card">
              <div class="wish-author" dir="auto">${escapeHtml(w.guestName)}</div>
              <p class="wish-msg" dir="auto">${escapeHtml(w.message)}</p>
            </div>`
          )
          .join('')
      : `<p class="muted">${escapeHtml(t.noWishesYet)}</p>`;

  return `<!doctype html>
<html lang="${lang}" dir="${isRtl ? 'rtl' : 'ltr'}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(t.weddingOf)} — ${escapeHtml(groom)} ${escapeHtml(t.and)} ${escapeHtml(bride)}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: ${theme.bg};
      color: ${theme.text};
      font-family: ${bodyFont};
      line-height: 1.7;
      padding: 24px 16px 48px;
    }
    .container { max-width: 760px; margin: 0 auto; display: flex; flex-direction: column; gap: 20px; }
    .card {
      background: ${theme.surface};
      border: 1px solid ${theme.border};
      border-radius: 18px;
      padding: 28px 22px;
      text-align: center;
    }
    .badge {
      display: inline-block;
      padding: 4px 14px;
      border-radius: 999px;
      background: ${theme.surfaceAlt};
      color: ${theme.accent};
      border: 1px solid ${theme.border};
      font-size: 13px;
      margin-bottom: 14px;
    }
    h1 {
      font-family: ${headingFont};
      font-size: clamp(30px, 6vw, 48px);
      color: ${theme.accent};
      margin: 8px 0 12px;
      line-height: 1.3;
    }
    h2 {
      font-family: ${headingFont};
      font-size: 24px;
      color: ${theme.accent};
      margin-bottom: 6px;
    }
    .welcome { color: ${theme.textMuted}; font-size: 16px; max-width: 560px; margin: 0 auto; }
    .details-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 12px;
      margin-top: 16px;
      text-align: center;
    }
    .detail-box {
      background: ${theme.surfaceAlt};
      border: 1px solid ${theme.border};
      border-radius: 12px;
      padding: 14px;
    }
    .detail-label { font-size: 12px; color: ${theme.textMuted}; margin-bottom: 4px; }
    .detail-val { font-weight: 700; font-size: 15px; }
    .gallery {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 12px;
      margin-top: 14px;
    }
    .gallery img {
      width: 100%;
      height: 220px;
      object-fit: cover;
      border-radius: 12px;
      border: 1px solid ${theme.border};
    }
    .wishes-list { display: flex; flex-direction: column; gap: 12px; margin-top: 14px; text-align: ${isRtl ? 'right' : 'left'}; }
    .wish-card {
      background: ${theme.surfaceAlt};
      border: 1px solid ${theme.border};
      border-radius: 12px;
      padding: 14px 16px;
    }
    .wish-author { font-weight: 700; color: ${theme.accent}; margin-bottom: 4px; }
    .wish-msg { font-size: 15px; }
    .muted { color: ${theme.textMuted}; }
    .footer { text-align: center; color: ${theme.textMuted}; font-size: 12px; margin-top: 10px; }
  </style>
</head>
<body>
  <main class="container">
    <section class="card">
      <div class="badge">${escapeHtml(t.weddingOf)}</div>
      <h1>${escapeHtml(groom)} ${escapeHtml(t.and)} ${escapeHtml(bride)}</h1>
      ${dividerSvg}
      <p class="welcome">${escapeHtml(welcome)}</p>
    </section>

    <section class="card">
      <h2>${escapeHtml(t.detailsTitle)}</h2>
      ${dividerSvg}
      <div class="details-grid">
        <div class="detail-box">
          <div class="detail-label">${escapeHtml(t.dateLabel)} &amp; ${escapeHtml(t.timeLabel)}</div>
          <div class="detail-val">${escapeHtml(timeDisplay)}</div>
        </div>
        <div class="detail-box">
          <div class="detail-label">${escapeHtml(t.venueLabel)}</div>
          <div class="detail-val">${escapeHtml(venue)}${city ? ` — ${escapeHtml(city)}` : ''}</div>
        </div>
      </div>
    </section>

    ${galleryHtml}

    <section class="card">
      <h2>${escapeHtml(t.wishesTitle)}</h2>
      ${dividerSvg}
      <div class="wishes-list">
        ${wishesHtml}
      </div>
    </section>

    <footer class="footer">
      ${escapeHtml(t.weddingOf)} · ${escapeHtml(groom)} &amp; ${escapeHtml(bride)}
    </footer>
  </main>
</body>
</html>`;
}

export async function downloadOfflineHtmlSnapshot(
  wedding: WeddingEvent,
  photos: WeddingPhoto[],
  wishes: WishEntry[],
  lang: Language
): Promise<void> {
  const html = await buildOfflineHtmlSnapshot(wedding, photos, wishes, lang);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${wedding.slug}-wedding-memory.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
