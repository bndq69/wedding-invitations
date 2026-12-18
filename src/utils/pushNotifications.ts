function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(base64);
  const buffer = new ArrayBuffer(raw.length);
  const output = new Uint8Array(buffer);
  for (let i = 0; i < raw.length; i += 1) {
    output[i] = raw.charCodeAt(i);
  }
  return output;
}

export function isPushSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'serviceWorker' in navigator &&
    'PushManager' in window &&
    'Notification' in window
  );
}

export async function getPushPublicKey(): Promise<{ enabled: boolean; publicKey: string }> {
  const res = await fetch('/api/push/public-key');
  if (!res.ok) return { enabled: false, publicKey: '' };
  return (await res.json()) as { enabled: boolean; publicKey: string };
}

export async function getExistingPushSubscription(): Promise<PushSubscription | null> {
  if (!isPushSupported()) return null;
  const reg = await navigator.serviceWorker.getRegistration('/sw.js');
  if (!reg) return null;
  return reg.pushManager.getSubscription();
}

export async function subscribeToPush(token: string): Promise<PushSubscription> {
  if (!isPushSupported()) {
    throw new Error('المتصفح لا يدعم الإشعارات الفورية.');
  }

  const keyInfo = await getPushPublicKey();
  if (!keyInfo.enabled || !keyInfo.publicKey) {
    throw new Error('مفاتيح الإشعارات غير مضافة على الخادم بعد.');
  }

  const permission = await Notification.requestPermission();
  if (permission !== 'granted') {
    throw new Error('تم رفض إذن الإشعارات من المتصفح.');
  }

  const reg = await navigator.serviceWorker.register('/sw.js');
  await navigator.serviceWorker.ready;

  let subscription = await reg.pushManager.getSubscription();
  if (!subscription) {
    subscription = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(keyInfo.publicKey),
    });
  }

  const res = await fetch('/api/push/subscribe', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(subscription.toJSON()),
  });

  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(data.error || 'تعذر تفعيل الإشعارات.');
  }

  return subscription;
}

export async function unsubscribeFromPush(token: string): Promise<void> {
  const subscription = await getExistingPushSubscription();
  if (!subscription) return;

  const endpoint = subscription.endpoint;
  await fetch('/api/push/unsubscribe', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ endpoint }),
  }).catch(() => undefined);

  await subscription.unsubscribe().catch(() => undefined);
}

export function isGuestReminderEnabled(slug: string): boolean {
  try {
    return localStorage.getItem(`far7ty_reminder_${slug}`) === '1';
  } catch {
    return false;
  }
}

export async function subscribeGuestReminder(slug: string): Promise<PushSubscription> {
  if (!isPushSupported()) {
    throw new Error('المتصفح لا يدعم الإشعارات، استخدم زر إضافة للتقويم بدلاً منه.');
  }

  const keyInfo = await getPushPublicKey();
  if (!keyInfo.enabled || !keyInfo.publicKey) {
    throw new Error('الإشعارات غير مفعلة حالياً، استخدم زر إضافة للتقويم.');
  }

  const permission = await Notification.requestPermission();
  if (permission !== 'granted') {
    throw new Error('تم رفض إذن الإشعارات من المتصفح، يمكنك استخدام زر إضافة للتقويم.');
  }

  const reg = await navigator.serviceWorker.register('/sw.js');
  await navigator.serviceWorker.ready;

  let subscription = await reg.pushManager.getSubscription();
  if (!subscription) {
    subscription = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(keyInfo.publicKey),
    });
  }

  const res = await fetch(`/api/events/${encodeURIComponent(slug)}/reminder-subscribe`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(subscription.toJSON()),
  });

  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(data.error || 'تعذر تفعيل التذكير.');
  }

  try {
    localStorage.setItem(`far7ty_reminder_${slug}`, '1');
  } catch {
    // ignore storage quota errors
  }

  return subscription;
}

/**
 * Normalize an Egyptian/international phone number into digits suitable for wa.me links.
 * Example: "01069160401" -> "201069160401", "+20 106 916 0401" -> "201069160401"
 */
export function normalizeWhatsAppNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('00')) return digits.slice(2);
  if (digits.startsWith('0') && digits.length === 11) return `20${digits.slice(1)}`;
  return digits;
}
