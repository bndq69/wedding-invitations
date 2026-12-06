import type { RsvpEntry, WishEntry } from '../types/wedding';

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function generateCsvString(rsvps: RsvpEntry[], wishes: WishEntry[]): string {
  const bom = '\uFEFF';
  const lines: string[] = [];

  lines.push(['النوع / Type', 'الاسم / Name', 'الحالة / Status', 'المرافقون / Companions', 'الملاحظة أو التهنئة / Note or Wish'].map(escapeCsvCell).join(','));

  for (const r of rsvps) {
    lines.push(
      [
        'RSVP',
        r.guestName,
        r.attendance === 'attending' ? 'حاضر (Attending)' : 'معتذر (Declined)',
        r.attendance === 'attending' ? r.companions : 0,
        r.note || '',
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }

  for (const w of wishes) {
    lines.push(
      [
        w.hidden ? 'تهنئة مخفية (Hidden Wish)' : 'تهنئة (Wish)',
        w.guestName,
        '-',
        '-',
        w.message,
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }

  return bom + lines.join('\r\n');
}

export function downloadCsvFile(slug: string, rsvps: RsvpEntry[], wishes: WishEntry[]): void {
  const csv = generateCsvString(rsvps, wishes);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${slug}-guests-and-wishes.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
