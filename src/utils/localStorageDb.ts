import { Course } from '../types/course';

export interface ProjectSnapshot {
  id: string;
  label: string;
  title: string;
  note?: string;
  kind: 'auto' | 'manual';
  savedAt: string;
  slidesCount: number;
  sizeBytes: number;
  course: Course;
}

export interface LocalProjectEntry {
  id: string;
  title: string;
  subtitle: string;
  author: string;
  slidesCount: number;
  projectStatus: 'draft' | 'published';
  updatedAt: string;
  sizeBytes: number;
  openReviewPins: number;
  course: Course;
}

const DB_NAME = 'artikulasi360_studio_db';
const DB_VERSION = 2;
const STORE_DRAFT = 'drafts';
const STORE_SNAPSHOTS = 'snapshots';
const STORE_PROJECTS = 'projects';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB tidak tersedia'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_DRAFT)) db.createObjectStore(STORE_DRAFT);
      if (!db.objectStoreNames.contains(STORE_SNAPSHOTS)) {
        db.createObjectStore(STORE_SNAPSHOTS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_PROJECTS)) {
        db.createObjectStore(STORE_PROJECTS, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveLocalDraftToDb(
  course: Course
): Promise<{ savedAt: string; sizeBytes: number }> {
  const savedAt = new Date().toISOString();
  const sizeBytes = JSON.stringify(course).length;
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction([STORE_DRAFT, STORE_PROJECTS], 'readwrite');
    tx.objectStore(STORE_DRAFT).put({ course, savedAt, sizeBytes }, 'active');
    const entry: LocalProjectEntry = {
      id: course.id,
      title: course.title || 'Proyek Tanpa Judul',
      subtitle: course.subtitle || '',
      author: course.author || 'Instruktur',
      slidesCount: course.slides.length,
      projectStatus: course.projectStatus === 'published' ? 'published' : 'draft',
      updatedAt: savedAt,
      sizeBytes,
      openReviewPins: (course.reviewPins ?? []).filter((p) => !p.resolved).length,
      course,
    };
    tx.objectStore(STORE_PROJECTS).put(entry);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  return { savedAt, sizeBytes };
}

export async function loadLocalDraftFromDb(): Promise<{
  course: Course;
  savedAt: string;
  sizeBytes: number;
} | null> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_DRAFT, 'readonly');
    const req = tx.objectStore(STORE_DRAFT).get('active');
    req.onsuccess = () => resolve(req.result ?? null);
    req.onerror = () => reject(req.error);
  });
}

export async function saveLocalProject(course: Course): Promise<LocalProjectEntry> {
  const updatedAt = new Date().toISOString();
  const cloned: Course = JSON.parse(JSON.stringify({ ...course, updatedAt }));
  const sizeBytes = JSON.stringify(cloned).length;
  const entry: LocalProjectEntry = {
    id: cloned.id,
    title: cloned.title || 'Proyek Tanpa Judul',
    subtitle: cloned.subtitle || '',
    author: cloned.author || 'Instruktur',
    slidesCount: cloned.slides.length,
    projectStatus: cloned.projectStatus === 'published' ? 'published' : 'draft',
    updatedAt,
    sizeBytes,
    openReviewPins: (cloned.reviewPins ?? []).filter((p) => !p.resolved).length,
    course: cloned,
  };
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_PROJECTS, 'readwrite');
    tx.objectStore(STORE_PROJECTS).put(entry);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  return entry;
}

export async function listLocalProjects(): Promise<LocalProjectEntry[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_PROJECTS, 'readonly');
    const req = tx.objectStore(STORE_PROJECTS).getAll();
    req.onsuccess = () => {
      const rows = (req.result as LocalProjectEntry[]) || [];
      resolve(rows.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)));
    };
    req.onerror = () => reject(req.error);
  });
}

export async function loadLocalProject(id: string): Promise<Course | null> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_PROJECTS, 'readonly');
    const req = tx.objectStore(STORE_PROJECTS).get(id);
    req.onsuccess = () => resolve((req.result as LocalProjectEntry | undefined)?.course ?? null);
    req.onerror = () => reject(req.error);
  });
}

export async function deleteLocalProject(id: string): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_PROJECTS, 'readwrite');
    tx.objectStore(STORE_PROJECTS).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function duplicateLocalProject(source: Course): Promise<LocalProjectEntry> {
  const newId = `course-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const copy: Course = {
    ...JSON.parse(JSON.stringify(source)),
    id: newId,
    title: `${source.title || 'Proyek'} (Salinan)`,
    projectStatus: 'draft',
    updatedAt: new Date().toISOString(),
  };
  return saveLocalProject(copy);
}

export async function createProjectSnapshot(
  course: Course,
  options: { label?: string; note?: string; kind?: 'auto' | 'manual' } = {}
): Promise<ProjectSnapshot> {
  const savedAt = new Date().toISOString();
  const label =
    options.label ||
    options.note ||
    (options.kind === 'manual' ? `Simpan Manual (${course.slides.length} slide)` : 'Snapshot Otomatis');
  const snap: ProjectSnapshot = {
    id: `snap-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
    label,
    title: course.title || 'Kursus Artikulasi 360',
    note: options.note || label,
    kind: options.kind ?? 'manual',
    savedAt,
    slidesCount: course.slides.length,
    sizeBytes: JSON.stringify(course).length,
    course: JSON.parse(JSON.stringify(course)),
  };
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_SNAPSHOTS, 'readwrite');
    tx.objectStore(STORE_SNAPSHOTS).put(snap);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  return snap;
}

export async function listProjectSnapshots(): Promise<ProjectSnapshot[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_SNAPSHOTS, 'readonly');
    const req = tx.objectStore(STORE_SNAPSHOTS).getAll();
    req.onsuccess = () => {
      const list = (req.result as ProjectSnapshot[]) || [];
      resolve(list.sort((a, b) => b.savedAt.localeCompare(a.savedAt)).slice(0, 25));
    };
    req.onerror = () => reject(req.error);
  });
}

export async function deleteProjectSnapshot(id: string): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_SNAPSHOTS, 'readwrite');
    tx.objectStore(STORE_SNAPSHOTS).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}
