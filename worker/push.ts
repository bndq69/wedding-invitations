/**
 * Lightweight Web Push (RFC 8291 aes128gcm + RFC 8292 VAPID ES256) sender
 * built purely with Web Crypto API for Cloudflare Workers Free Tier.
 */

export interface PushEnv {
  DB: D1Database;
  VAPID_PUBLIC_KEY?: string;
  VAPID_PRIVATE_KEY?: string;
  VAPID_SUBJECT?: string;
}

export interface PushSubscriptionRow {
  endpoint: string;
  p256dh: string;
  auth: string;
}

export interface PushMessage {
  title: string;
  body: string;
  url: string;
  tag?: string;
}

const textEncoder = new TextEncoder();

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(str: string): Uint8Array {
  const normalized = str.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized + '==='.slice((normalized.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function concatBytes(...arrays: Uint8Array[]): Uint8Array {
  const total = arrays.reduce((sum, arr) => sum + arr.length, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const arr of arrays) {
    out.set(arr, offset);
    offset += arr.length;
  }
  return out;
}

async function hkdf(
  salt: Uint8Array,
  ikm: Uint8Array,
  info: Uint8Array,
  lengthBytes: number
): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'HKDF', hash: 'SHA-256', salt, info },
    key,
    lengthBytes * 8
  );
  return new Uint8Array(bits);
}

async function createVapidJwt(
  audience: string,
  subject: string,
  publicKeyB64Url: string,
  privateKeyB64Url: string
): Promise<string> {
  const pubBytes = fromBase64Url(publicKeyB64Url);
  if (pubBytes.length !== 65 || pubBytes[0] !== 0x04) {
    throw new Error('Invalid VAPID public key format');
  }
  const x = toBase64Url(pubBytes.slice(1, 33));
  const y = toBase64Url(pubBytes.slice(33, 65));

  const privateKey = await crypto.subtle.importKey(
    'jwk',
    {
      kty: 'EC',
      crv: 'P-256',
      x,
      y,
      d: privateKeyB64Url,
      ext: true,
    },
    { name: 'ECDSA', namedCurve: 'P-256' },
    false,
    ['sign']
  );

  const header = toBase64Url(textEncoder.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const exp = Math.floor(Date.now() / 1000) + 12 * 60 * 60;
  const claims = toBase64Url(textEncoder.encode(JSON.stringify({ aud: audience, exp, sub: subject })));
  const unsigned = `${header}.${claims}`;

  const signature = await crypto.subtle.sign(
    { name: 'ECDSA', hash: 'SHA-256' },
    privateKey,
    textEncoder.encode(unsigned)
  );
  return `${unsigned}.${toBase64Url(new Uint8Array(signature))}`;
}

async function encryptWebPushPayload(
  payloadText: string,
  receiverP256dhB64Url: string,
  receiverAuthB64Url: string
): Promise<Uint8Array> {
  const receiverPubBytes = fromBase64Url(receiverP256dhB64Url);
  const authSecret = fromBase64Url(receiverAuthB64Url);

  const receiverPubKey = await crypto.subtle.importKey(
    'raw',
    receiverPubBytes,
    { name: 'ECDH', namedCurve: 'P-256' },
    false,
    []
  );

  const localKeyPair = (await crypto.subtle.generateKey(
    { name: 'ECDH', namedCurve: 'P-256' },
    true,
    ['deriveBits']
  )) as CryptoKeyPair;

  const senderPubBytes = new Uint8Array(
    (await crypto.subtle.exportKey('raw', localKeyPair.publicKey)) as ArrayBuffer
  );

  const sharedSecret = new Uint8Array(
    await crypto.subtle.deriveBits(
      { name: 'ECDH', public: receiverPubKey } as unknown as SubtleCryptoDeriveKeyAlgorithm,
      localKeyPair.privateKey,
      256
    )
  );

  const keyInfo = concatBytes(
    textEncoder.encode('WebPush: info\x00'),
    receiverPubBytes,
    senderPubBytes
  );
  const ikm = await hkdf(authSecret, sharedSecret, keyInfo, 32);

  const salt = new Uint8Array(16);
  crypto.getRandomValues(salt);

  const cek = await hkdf(salt, ikm, textEncoder.encode('Content-Encoding: aes128gcm\x00'), 16);
  const nonce = await hkdf(salt, ikm, textEncoder.encode('Content-Encoding: nonce\x00'), 12);

  const aesKey = await crypto.subtle.importKey('raw', cek, { name: 'AES-GCM' }, false, ['encrypt']);
  const paddedPlaintext = concatBytes(textEncoder.encode(payloadText), new Uint8Array([0x02]));
  const ciphertext = new Uint8Array(
    await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, aesKey, paddedPlaintext)
  );

  const rsBytes = new Uint8Array(4);
  new DataView(rsBytes.buffer).setUint32(0, 4096, false);

  return concatBytes(
    salt,
    rsBytes,
    new Uint8Array([senderPubBytes.length]),
    senderPubBytes,
    ciphertext
  );
}

export function isPushConfigured(env: PushEnv): boolean {
  return Boolean(env.VAPID_PUBLIC_KEY && env.VAPID_PRIVATE_KEY);
}

async function sendToSubscriptions(
  env: PushEnv,
  subs: PushSubscriptionRow[],
  message: PushMessage
): Promise<void> {
  if (!isPushConfigured(env) || subs.length === 0) return;

  const publicKey = env.VAPID_PUBLIC_KEY as string;
  const privateKey = env.VAPID_PRIVATE_KEY as string;
  const subject = env.VAPID_SUBJECT || 'mailto:admin@far7ty.app';
  const payload = JSON.stringify(message);

  await Promise.allSettled(
    subs.map(async (sub) => {
      try {
        const endpointUrl = new URL(sub.endpoint);
        const jwt = await createVapidJwt(endpointUrl.origin, subject, publicKey, privateKey);
        const body = await encryptWebPushPayload(payload, sub.p256dh, sub.auth);

        const res = await fetch(sub.endpoint, {
          method: 'POST',
          headers: {
            'Content-Encoding': 'aes128gcm',
            'Content-Type': 'application/octet-stream',
            TTL: '86400',
            Authorization: `vapid t=${jwt}, k=${publicKey}`,
          },
          body,
        });

        // Clean up expired or revoked browser subscriptions
        if (res.status === 404 || res.status === 410) {
          await env.DB.prepare('DELETE FROM push_subscriptions WHERE endpoint = ?')
            .bind(sub.endpoint)
            .run();
        }
      } catch {
        // Never break user-facing requests if push delivery fails
      }
    })
  );
}

export async function notifyAdminPush(env: PushEnv, message: PushMessage): Promise<void> {
  if (!isPushConfigured(env)) return;
  const { results } = await env.DB.prepare(
    "SELECT endpoint, p256dh, auth FROM push_subscriptions WHERE role = 'admin'"
  ).all<PushSubscriptionRow>();
  await sendToSubscriptions(env, results, message);
}

export async function notifyCouplePush(
  env: PushEnv,
  slug: string,
  message: PushMessage
): Promise<void> {
  if (!isPushConfigured(env)) return;
  const { results } = await env.DB.prepare(
    "SELECT endpoint, p256dh, auth FROM push_subscriptions WHERE role = 'couple' AND event_slug = ?"
  )
    .bind(slug)
    .all<PushSubscriptionRow>();
  await sendToSubscriptions(env, results, message);
}

export async function notifyGuestPush(
  env: PushEnv,
  slug: string,
  message: PushMessage
): Promise<void> {
  if (!isPushConfigured(env)) return;
  const { results } = await env.DB.prepare(
    "SELECT endpoint, p256dh, auth FROM push_subscriptions WHERE role IN ('guest', 'couple') AND event_slug = ?"
  )
    .bind(slug)
    .all<PushSubscriptionRow>();
  await sendToSubscriptions(env, results, message);
}
