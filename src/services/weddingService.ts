import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { db, getProvisionerAuth } from '../lib/firebase';
import type {
  AttendanceChoice,
  RsvpEntry,
  WeddingEvent,
  WeddingPhoto,
  WishEntry,
} from '../types/wedding';

export function buildCoupleAuthEmail(slug: string, version = 1): string {
  return `${slug}.v${version}@couple.a01wedding.local`;
}

export function extractCoupleVersion(email?: string): number {
  if (!email) return 0;
  const m = email.match(/\.v(\d+)@couple\.a01wedding\.local$/);
  return m ? Number(m[1]) : 0;
}

export async function provisionCouplePassword(
  slug: string,
  password: string,
  currentEmail?: string
): Promise<string> {
  if (password.length < 6) {
    throw new Error('Password must be at least 6 characters');
  }
  const nextVersion = extractCoupleVersion(currentEmail) + 1;
  const email = buildCoupleAuthEmail(slug, nextVersion);
  const provisionerAuth = await getProvisionerAuth();
  await createUserWithEmailAndPassword(provisionerAuth, email, password);
  await provisionerAuth.signOut();
  return email;
}

export async function checkIsAdmin(uid: string): Promise<boolean> {
  const snap = await getDoc(doc(db, 'admins', uid));
  return snap.exists();
}

export async function getAllEvents(): Promise<WeddingEvent[]> {
  const q = query(collection(db, 'events'), orderBy('updatedAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data() as WeddingEvent);
}

export async function getEventBySlug(slug: string): Promise<WeddingEvent | null> {
  const snap = await getDoc(doc(db, 'events', slug));
  if (!snap.exists()) return null;
  return snap.data() as WeddingEvent;
}

export async function saveEvent(event: WeddingEvent, isNew: boolean): Promise<void> {
  const ref = doc(db, 'events', event.slug);
  const payload = {
    ...event,
    updatedAt: serverTimestamp(),
    ...(isNew ? { createdAt: serverTimestamp() } : {}),
  };
  await setDoc(ref, payload, { merge: true });
}

export async function getEventPhotos(slug: string): Promise<WeddingPhoto[]> {
  const q = query(collection(db, 'events', slug, 'photos'), orderBy('order', 'asc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<WeddingPhoto, 'id'>),
  }));
}

export async function addEventPhoto(
  slug: string,
  dataUrl: string,
  order: number
): Promise<string> {
  const ref = await addDoc(collection(db, 'events', slug, 'photos'), {
    dataUrl,
    order,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function deleteEventPhoto(slug: string, photoId: string): Promise<void> {
  await deleteDoc(doc(db, 'events', slug, 'photos', photoId));
}

export async function updatePhotoOrder(
  slug: string,
  photoId: string,
  order: number
): Promise<void> {
  await updateDoc(doc(db, 'events', slug, 'photos', photoId), { order });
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
  await addDoc(collection(db, 'events', slug, 'rsvps'), {
    guestName: data.guestName.trim(),
    attendance: data.attendance,
    companions: data.attendance === 'attending' ? Math.max(0, Math.min(20, data.companions)) : 0,
    note: data.note.trim(),
    createdAt: serverTimestamp(),
  });
}

export async function getEventRsvps(slug: string): Promise<RsvpEntry[]> {
  const q = query(collection(db, 'events', slug, 'rsvps'), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<RsvpEntry, 'id'>),
  }));
}

export async function submitWish(
  slug: string,
  data: { guestName: string; message: string }
): Promise<string> {
  const ref = await addDoc(collection(db, 'events', slug, 'wishes'), {
    guestName: data.guestName.trim(),
    message: data.message.trim(),
    hidden: false,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function getVisibleWishes(slug: string): Promise<WishEntry[]> {
  const q = query(
    collection(db, 'events', slug, 'wishes'),
    where('hidden', '==', false)
  );
  const snap = await getDocs(q);
  const items = snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<WishEntry, 'id'>),
  }));
  return items.sort((a, b) => {
    const ta = (a.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
    const tb = (b.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
    return tb - ta;
  });
}

export async function getAllWishesForDashboard(slug: string): Promise<WishEntry[]> {
  const q = query(collection(db, 'events', slug, 'wishes'), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<WishEntry, 'id'>),
  }));
}

export async function toggleWishHidden(
  slug: string,
  wishId: string,
  hidden: boolean
): Promise<void> {
  await updateDoc(doc(db, 'events', slug, 'wishes', wishId), { hidden });
}

export async function deleteWish(slug: string, wishId: string): Promise<void> {
  await deleteDoc(doc(db, 'events', slug, 'wishes', wishId));
}

export async function deleteFullEvent(slug: string): Promise<void> {
  const subcollections = ['photos', 'rsvps', 'wishes'] as const;
  for (const sub of subcollections) {
    const snap = await getDocs(collection(db, 'events', slug, sub));
    if (!snap.empty) {
      const batch = writeBatch(db);
      snap.docs.forEach((d) => batch.delete(d.ref));
      await batch.commit();
    }
  }
  await deleteDoc(doc(db, 'events', slug));
}
