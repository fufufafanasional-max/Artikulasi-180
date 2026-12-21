import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { Course, LearnerSession, ReviewPin } from './types/course';

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export interface CloudCourseSummary {
  id: string;
  title: string;
  subtitle: string;
  authorName: string;
  roomCode: string;
  slidesCount: number;
  updatedAt: string;
  payload: Course;
  course: Course;
}

export interface CloudSaveStats {
  courseId: string;
  savedBytes: number;
  compressedImages: number;
  strippedAudio: number;
  strippedImages: number;
}

export async function signInWithGoogle() {
  return signInWithPopup(auth, googleProvider);
}

export async function signOutUser() {
  return signOut(auth);
}

function sanitizeFirestoreId(raw: string): string {
  const clean = raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 100);
  return clean.length > 0 ? clean : `course-${Date.now().toString(36)}`;
}

function sanitizeRoomCode(raw: string): string {
  const clean = raw.toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 32);
  return clean.length >= 3 ? clean : 'STUDIO-360';
}

export async function saveCourseToCloud(course: Course, roomCode: string): Promise<CloudSaveStats> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Silakan masuk dengan akun Google terlebih dahulu.');
  }
  const courseId = sanitizeFirestoreId(course.id);
  const path = `courses/${courseId}`;
  let strippedAudio = 0;
  let strippedImages = 0;
  const safePayload: Course = JSON.parse(
    JSON.stringify(course, (_k, v) => {
      if (typeof v === 'string' && v.startsWith('data:') && v.length > 450_000) {
        if (v.startsWith('data:audio/')) strippedAudio++;
        else if (v.startsWith('data:image/')) strippedImages++;
        return '';
      }
      return v;
    })
  );
  const savedBytes = JSON.stringify(safePayload).length;

  try {
    const docRef = doc(db, 'courses', courseId);
    await setDoc(
      docRef,
      {
        ownerId: user.uid,
        title: (course.title || 'Kursus Artikulasi 360').slice(0, 160),
        subtitle: (course.subtitle || '').slice(0, 300),
        authorName: (user.displayName || course.author || 'Instruktur').slice(0, 120),
        roomCode: sanitizeRoomCode(roomCode),
        slidesCount: Math.min(200, course.slides.length),
        payload: safePayload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
      { merge: false }
    );
    return {
      courseId,
      savedBytes,
      compressedImages: 0,
      strippedAudio,
      strippedImages,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadUserCloudCourses(): Promise<CloudCourseSummary[]> {
  const uid = auth.currentUser?.uid;
  if (!uid) return [];
  const path = 'courses';
  try {
    const q = query(collection(db, path), where('ownerId', '==', uid), limit(30));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        const updated =
          data.updatedAt && typeof data.updatedAt.toDate === 'function'
            ? data.updatedAt.toDate().toISOString()
            : new Date().toISOString();
        const payload = data.payload as Course;
        return {
          id: d.id,
          title: String(data.title || 'Tanpa Judul'),
          subtitle: String(data.subtitle || ''),
          authorName: String(data.authorName || 'Instruktur'),
          roomCode: String(data.roomCode || 'STUDIO-360'),
          slidesCount: Number(data.slidesCount || 0),
          updatedAt: updated,
          payload,
          course: payload,
        };
      })
      .filter((c) => c.payload && Array.isArray(c.payload.slides));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function deleteCloudCourse(courseId: string): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Silakan masuk dengan akun Google terlebih dahulu.');
  }
  const safeId = sanitizeFirestoreId(courseId);
  const path = `courses/${safeId}`;
  try {
    await deleteDoc(doc(db, 'courses', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function recordLearnerSessionToCloud(
  courseId: string,
  session: LearnerSession
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) return;
  const safeCourseId = sanitizeFirestoreId(courseId);
  const safeSessionId = sanitizeFirestoreId(session.id);
  const path = `courses/${safeCourseId}/learnerSessions/${safeSessionId}`;
  try {
    const docRef = doc(db, 'courses', safeCourseId, 'learnerSessions', safeSessionId);
    await setDoc(docRef, {
      ownerId: uid,
      learnerName: (session.learnerName || 'Peserta').slice(0, 100),
      department: (session.department || 'Umum').slice(0, 80),
      progressPercent: Math.max(0, Math.min(100, Math.round(session.progressPercent))),
      slidesViewed: Math.max(0, Math.min(500, Math.round(session.slidesViewed))),
      totalSlides: Math.max(1, Math.min(500, Math.round(session.totalSlides || 1))),
      quizScore: Math.max(0, Math.min(100, Math.round(session.quizScore))),
      passed: Boolean(session.passed),
      status: session.status,
      timeSpentSeconds: Math.max(0, Math.min(86400, Math.round(session.timeSpentSeconds))),
      standard: session.standard,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// ============================================================================
// Cross-Device Cloud Review Links (/reviewShares/{shareId} + /pins/{pinId})
// ============================================================================

export interface CloudReviewPublishResult {
  shareId: string;
  savedBytes: number;
  strippedMediaCount: number;
}

export interface CloudReviewShareLoaded {
  shareId: string;
  ownerId: string;
  course: Course;
  pins: ReviewPin[];
  updatedAt: string;
}

function generateUnguessableShareId(): string {
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function'
      ? Array.from(crypto.getRandomValues(new Uint8Array(8)))
          .map((b) => b.toString(36).padStart(2, '0'))
          .join('')
          .slice(0, 12)
      : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
  return sanitizeFirestoreId(`rev-${rand}`);
}

function prepareCloudReviewPayload(course: Course): {
  payload: Course;
  savedBytes: number;
  strippedMediaCount: number;
} {
  let strippedMediaCount = 0;
  // Pass 1: Strip oversized inline media blobs (>280KB) so document stays safely below 1MB Firestore limit
  let safePayload: Course = JSON.parse(
    JSON.stringify(course, (_k, v) => {
      if (typeof v === 'string' && v.startsWith('data:') && v.length > 280_000) {
        strippedMediaCount++;
        return '';
      }
      return v;
    })
  );
  let serialized = JSON.stringify(safePayload);
  // Pass 2: If total payload still exceeds 780KB, trim remaining inline base64 blobs > 40KB
  if (serialized.length > 780_000) {
    safePayload = JSON.parse(
      JSON.stringify(safePayload, (_k, v) => {
        if (typeof v === 'string' && v.startsWith('data:') && v.length > 40_000) {
          strippedMediaCount++;
          return '';
        }
        return v;
      })
    );
    serialized = JSON.stringify(safePayload);
  }
  return { payload: safePayload, savedBytes: serialized.length, strippedMediaCount };
}

export async function publishCourseReviewShare(
  course: Course,
  existingShareId?: string
): Promise<CloudReviewPublishResult> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Silakan masuk dengan akun Google terlebih dahulu untuk mempublikasikan Link Review Cloud.');
  }
  const { payload, savedBytes, strippedMediaCount } = prepareCloudReviewPayload(course);
  const title = (course.title || 'Kursus Artikulasi 360').slice(0, 160);
  const authorName = (user.displayName || course.author || 'Instruktur').slice(0, 120);
  const slidesCount = Math.max(1, Math.min(200, course.slides.length));
  const safeCourseId = sanitizeFirestoreId(course.id);

  const candidateId = existingShareId ? sanitizeFirestoreId(existingShareId) : '';
  let shareId = candidateId || generateUnguessableShareId();
  let updatedExisting = false;

  if (candidateId) {
    const existingRef = doc(db, 'reviewShares', candidateId);
    try {
      const snap = await getDoc(existingRef);
      if (snap.exists() && snap.data()?.ownerId === user.uid) {
        await updateDoc(existingRef, {
          title,
          authorName,
          slidesCount,
          payload,
          updatedAt: serverTimestamp(),
        });
        updatedExisting = true;
      } else if (snap.exists()) {
        // Owned by someone else; mint a fresh shareId for this user
        shareId = generateUnguessableShareId();
      }
    } catch {
      shareId = generateUnguessableShareId();
    }
  }

  if (!updatedExisting) {
    const path = `reviewShares/${shareId}`;
    try {
      await setDoc(doc(db, 'reviewShares', shareId), {
        ownerId: user.uid,
        courseId: safeCourseId,
        title,
        authorName,
        slidesCount,
        payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      // Migrate any existing local review pins into the cloud subcollection
      const existingPins = (course.reviewPins ?? []).slice(0, 40);
      for (const pin of existingPins) {
        const pinId = sanitizeFirestoreId(pin.id);
        await setDoc(doc(db, 'reviewShares', shareId, 'pins', pinId), {
          shareId,
          slideId: sanitizeFirestoreId(pin.slideId),
          xPercent: Math.max(0, Math.min(100, Number(pin.xPercent) || 50)),
          yPercent: Math.max(0, Math.min(100, Number(pin.yPercent) || 50)),
          author: (pin.author || 'Reviewer').slice(0, 80),
          comment: (pin.comment || 'Catatan').slice(0, 1000),
          resolved: false,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        }).catch(() => {});
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }

  return { shareId, savedBytes, strippedMediaCount };
}

function mapDocToReviewPin(id: string, data: Record<string, unknown>): ReviewPin {
  const created =
    data.createdAt && typeof (data.createdAt as { toDate?: () => Date }).toDate === 'function'
      ? (data.createdAt as { toDate: () => Date }).toDate().toISOString()
      : new Date().toISOString();
  return {
    id,
    slideId: String(data.slideId || ''),
    xPercent: Number(data.xPercent ?? 50),
    yPercent: Number(data.yPercent ?? 50),
    author: String(data.author || 'Reviewer'),
    comment: String(data.comment || ''),
    resolved: Boolean(data.resolved),
    createdAt: created,
  };
}

export async function loadCloudReviewShare(
  shareId: string
): Promise<CloudReviewShareLoaded | null> {
  const safeId = sanitizeFirestoreId(shareId);
  const path = `reviewShares/${safeId}`;
  try {
    const snap = await getDoc(doc(db, 'reviewShares', safeId));
    if (!snap.exists()) return null;
    const data = snap.data();
    const payload = data.payload as Course | undefined;
    if (!payload || !Array.isArray(payload.slides) || payload.slides.length === 0) {
      return null;
    }

    const pinsQuery = query(
      collection(db, 'reviewShares', safeId, 'pins'),
      where('shareId', '==', safeId),
      limit(100)
    );
    const pinsSnap = await getDocs(pinsQuery);
    const pins = pinsSnap.docs
      .map((d) => mapDocToReviewPin(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));

    const updatedAt =
      data.updatedAt && typeof data.updatedAt.toDate === 'function'
        ? data.updatedAt.toDate().toISOString()
        : new Date().toISOString();

    return {
      shareId: safeId,
      ownerId: String(data.ownerId || ''),
      course: { ...payload, reviewShareId: safeId, reviewPins: pins },
      pins,
      updatedAt,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export function subscribeReviewSharePins(
  shareId: string,
  onPins: (pins: ReviewPin[]) => void
): () => void {
  const safeId = sanitizeFirestoreId(shareId);
  const path = `reviewShares/${safeId}/pins`;
  const q = query(
    collection(db, 'reviewShares', safeId, 'pins'),
    where('shareId', '==', safeId),
    limit(100)
  );
  return onSnapshot(
    q,
    (snap) => {
      const pins = snap.docs
        .map((d) => mapDocToReviewPin(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
      onPins(pins);
    },
    (error) => {
      console.error('Review pins snapshot error:', path, error);
    }
  );
}

export async function addCloudReviewPin(shareId: string, pin: ReviewPin): Promise<void> {
  const safeShareId = sanitizeFirestoreId(shareId);
  const safePinId = sanitizeFirestoreId(pin.id);
  const path = `reviewShares/${safeShareId}/pins/${safePinId}`;
  try {
    await setDoc(doc(db, 'reviewShares', safeShareId, 'pins', safePinId), {
      shareId: safeShareId,
      slideId: sanitizeFirestoreId(pin.slideId),
      xPercent: Math.max(0, Math.min(100, Number(pin.xPercent) || 50)),
      yPercent: Math.max(0, Math.min(100, Number(pin.yPercent) || 50)),
      author: (pin.author || 'Reviewer').trim().slice(0, 80) || 'Reviewer',
      comment: (pin.comment || '').trim().slice(0, 1000) || 'Catatan revisi',
      resolved: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function toggleCloudReviewPinResolved(
  shareId: string,
  pinId: string,
  resolved: boolean
): Promise<void> {
  const safeShareId = sanitizeFirestoreId(shareId);
  const safePinId = sanitizeFirestoreId(pinId);
  const path = `reviewShares/${safeShareId}/pins/${safePinId}`;
  try {
    await updateDoc(doc(db, 'reviewShares', safeShareId, 'pins', safePinId), {
      resolved: Boolean(resolved),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCloudReviewPin(shareId: string, pinId: string): Promise<void> {
  const safeShareId = sanitizeFirestoreId(shareId);
  const safePinId = sanitizeFirestoreId(pinId);
  const path = `reviewShares/${safeShareId}/pins/${safePinId}`;
  try {
    await deleteDoc(doc(db, 'reviewShares', safeShareId, 'pins', safePinId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
