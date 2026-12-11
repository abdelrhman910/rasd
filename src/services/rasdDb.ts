import { User } from 'firebase/auth';
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { OperationType, db, handleFirestoreError } from '../firebase';
import { ForecastScenario, ForecastTabId } from '../types/growthForecast';
import { Language, ProjectId } from '../types/spatia';

export const BOOTSTRAPPED_ADMIN_EMAIL = 'a01154895220@gmail.com';

// Synchronized verbatim with firebase-blueprint.json
export const BLUEPRINT_LIMITS = {
  idPattern: /^[a-zA-Z0-9_\-]+$/,
  refCodePattern: /^RSD-[0-9A-Z\-]+$/,
  uidMax: 128,
  displayNameMax: 80,
  photoURLMax: 500,
  companyMax: 120,
  emailMax: 160,
  phoneMax: 40,
  noteMax: 240,
  chatTextMax: 4000,
  fullNameMax: 100,
  targetLocationMax: 160,
  projectScopeMax: 1000,
  bookmarkTitleMax: 120,
} as const;

export type UserSector = 'telecom' | 'realestate' | 'urban' | 'other';
export type AuditStatus = 'submitted' | 'reviewing' | 'completed';

export interface UserProfileRecord {
  uid: string;
  displayName: string;
  photoURL: string;
  company: string;
  sector: UserSector;
  role: 'user' | 'admin';
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface UserPrivateInfoRecord {
  uid: string;
  email: string;
  phone: string;
  updatedAt?: Timestamp | null;
}

export interface AuditRequestRecord {
  id: string;
  ownerId: string;
  referenceCode: string;
  fullName: string;
  workEmail: string;
  company: string;
  industry: 'telecom' | 'realestate' | 'urban';
  targetLocation: string;
  projectScope: string;
  status: AuditStatus;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface ForecastBookmarkRecord {
  id: string;
  ownerId: string;
  year: number;
  scenario: ForecastScenario;
  tab: ForecastTabId;
  title: string;
  note: string;
  createdAt?: Timestamp | null;
}

export interface SavedProjectRecord {
  userId: string;
  projectId: ProjectId;
  note: string;
  createdAt?: Timestamp | null;
}

export interface ChatHistoryRecord {
  id: string;
  userId: string;
  role: 'user' | 'model';
  text: string;
  lang: Language;
  createdAt?: Timestamp | null;
}

function clampStr(value: string, max: number): string {
  return value.trim().slice(0, max);
}

function makeDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now()}_${rand}`.replace(/[^a-zA-Z0-9_\-]/g, '');
}

function toMs(ts?: Timestamp | null): number {
  if (!ts || typeof ts.toMillis !== 'function') return 0;
  return ts.toMillis();
}

export async function syncUserOnSignIn(user: User): Promise<{
  profile: UserProfileRecord;
  privateInfo: UserPrivateInfoRecord;
}> {
  const userPath = `users/${user.uid}`;
  const privatePath = `users/${user.uid}/private/info`;
  const userRef = doc(db, 'users', user.uid);
  const privateRef = doc(db, 'users', user.uid, 'private', 'info');

  let profile: UserProfileRecord;
  try {
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      const safeName =
        clampStr(user.displayName || user.email?.split('@')[0] || 'Rasd User', BLUEPRINT_LIMITS.displayNameMax) ||
        'Rasd User';
      const safePhoto = clampStr(user.photoURL || '', BLUEPRINT_LIMITS.photoURLMax);

      await setDoc(userRef, {
        uid: user.uid,
        displayName: safeName,
        photoURL: safePhoto,
        company: '',
        sector: 'telecom',
        role: 'user',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      const createdSnap = await getDoc(userRef);
      profile = (createdSnap.data() as UserProfileRecord) ?? {
        uid: user.uid,
        displayName: safeName,
        photoURL: safePhoto,
        company: '',
        sector: 'telecom',
        role: 'user',
      };
    } else {
      profile = snap.data() as UserProfileRecord;
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, userPath);
  }

  let privateInfo: UserPrivateInfoRecord;
  try {
    const privSnap = await getDoc(privateRef);
    const safeEmail = clampStr(user.email || '', BLUEPRINT_LIMITS.emailMax);
    if (!privSnap.exists()) {
      await setDoc(privateRef, {
        uid: user.uid,
        email: safeEmail,
        phone: '',
        updatedAt: serverTimestamp(),
      });
      privateInfo = { uid: user.uid, email: safeEmail, phone: '' };
    } else {
      privateInfo = privSnap.data() as UserPrivateInfoRecord;
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, privatePath);
  }

  return { profile, privateInfo };
}

export async function updateUserAccountSettings(
  uid: string,
  input: {
    displayName: string;
    company: string;
    sector: UserSector;
    phone: string;
    email: string;
  }
): Promise<void> {
  const safeName = clampStr(input.displayName, BLUEPRINT_LIMITS.displayNameMax) || 'Rasd User';
  const safeCompany = clampStr(input.company, BLUEPRINT_LIMITS.companyMax);
  const safePhone = clampStr(input.phone, BLUEPRINT_LIMITS.phoneMax);
  const safeEmail = clampStr(input.email, BLUEPRINT_LIMITS.emailMax);

  const userRef = doc(db, 'users', uid);
  try {
    await updateDoc(userRef, {
      displayName: safeName,
      company: safeCompany,
      sector: input.sector,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
  }

  const privRef = doc(db, 'users', uid, 'private', 'info');
  try {
    await updateDoc(privRef, {
      email: safeEmail,
      phone: safePhone,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${uid}/private/info`);
  }
}

export async function listAuditRequests(
  uid: string,
  includeAllForAdmin: boolean
): Promise<AuditRequestRecord[]> {
  const path = 'audit_requests';
  try {
    const q = includeAllForAdmin
      ? query(collection(db, path), limit(40))
      : query(collection(db, path), where('ownerId', '==', uid), limit(40));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<AuditRequestRecord, 'id'>) }))
      .sort((a, b) => toMs(b.createdAt) - toMs(a.createdAt));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function createAuditRequest(
  uid: string,
  input: {
    fullName: string;
    workEmail: string;
    company: string;
    industry: 'telecom' | 'realestate' | 'urban';
    targetLocation: string;
    projectScope: string;
  }
): Promise<{ id: string; referenceCode: string }> {
  const id = makeDocId('req');
  const num = Math.floor(1000 + Math.random() * 9000);
  const referenceCode = `RSD-${num}`;

  const safeFullName = clampStr(input.fullName, BLUEPRINT_LIMITS.fullNameMax);
  const safeEmail = clampStr(input.workEmail, BLUEPRINT_LIMITS.emailMax);
  const safeCompany = clampStr(input.company, BLUEPRINT_LIMITS.companyMax);
  const safeLocation = clampStr(input.targetLocation, BLUEPRINT_LIMITS.targetLocationMax);
  const safeScope = clampStr(input.projectScope, BLUEPRINT_LIMITS.projectScopeMax);

  if (!safeFullName || safeEmail.length < 3 || !safeCompany) {
    throw new Error('Required audit request fields are missing.');
  }

  const path = `audit_requests/${id}`;
  try {
    await setDoc(doc(db, 'audit_requests', id), {
      ownerId: uid,
      referenceCode,
      fullName: safeFullName,
      workEmail: safeEmail,
      company: safeCompany,
      industry: input.industry,
      targetLocation: safeLocation,
      projectScope: safeScope,
      status: 'submitted',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id, referenceCode };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function updateAuditRequestStatusAdmin(
  requestId: string,
  status: AuditStatus
): Promise<void> {
  const path = `audit_requests/${requestId}`;
  try {
    await updateDoc(doc(db, 'audit_requests', requestId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteAuditRequest(requestId: string): Promise<void> {
  const path = `audit_requests/${requestId}`;
  try {
    await deleteDoc(doc(db, 'audit_requests', requestId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function listForecastBookmarks(uid: string): Promise<ForecastBookmarkRecord[]> {
  const path = 'forecast_bookmarks';
  try {
    const q = query(collection(db, path), where('ownerId', '==', uid), limit(30));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<ForecastBookmarkRecord, 'id'>) }))
      .sort((a, b) => toMs(b.createdAt) - toMs(a.createdAt));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function createForecastBookmark(
  uid: string,
  input: {
    year: number;
    scenario: ForecastScenario;
    tab: ForecastTabId;
    title: string;
    note?: string;
  }
): Promise<string> {
  const id = makeDocId('bm');
  const clampedYear = Math.min(2030, Math.max(2018, Math.round(input.year)));
  const safeTitle =
    clampStr(input.title, BLUEPRINT_LIMITS.bookmarkTitleMax) ||
    `${clampedYear} - ${input.scenario}`;
  const safeNote = clampStr(input.note || '', BLUEPRINT_LIMITS.noteMax);

  const path = `forecast_bookmarks/${id}`;
  try {
    await setDoc(doc(db, 'forecast_bookmarks', id), {
      ownerId: uid,
      year: clampedYear,
      scenario: input.scenario,
      tab: input.tab,
      title: safeTitle,
      note: safeNote,
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function deleteForecastBookmark(bookmarkId: string): Promise<void> {
  const path = `forecast_bookmarks/${bookmarkId}`;
  try {
    await deleteDoc(doc(db, 'forecast_bookmarks', bookmarkId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function listSavedProjects(uid: string): Promise<SavedProjectRecord[]> {
  const path = `users/${uid}/saved_projects`;
  try {
    const q = query(collection(db, 'users', uid, 'saved_projects'), where('userId', '==', uid), limit(20));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as SavedProjectRecord);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function toggleSavedProjectDb(
  uid: string,
  projectId: ProjectId,
  currentlySaved: boolean
): Promise<boolean> {
  const path = `users/${uid}/saved_projects/${projectId}`;
  const ref = doc(db, 'users', uid, 'saved_projects', projectId);
  try {
    if (currentlySaved) {
      await deleteDoc(ref);
      return false;
    }
    await setDoc(ref, {
      userId: uid,
      projectId,
      note: '',
      createdAt: serverTimestamp(),
    });
    return true;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function listChatHistory(uid: string): Promise<ChatHistoryRecord[]> {
  const path = `users/${uid}/chat_messages`;
  try {
    const q = query(collection(db, 'users', uid, 'chat_messages'), where('userId', '==', uid), limit(60));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<ChatHistoryRecord, 'id'>) }))
      .sort((a, b) => toMs(a.createdAt) - toMs(b.createdAt));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function saveChatMessageDb(
  uid: string,
  role: 'user' | 'model',
  text: string,
  lang: Language
): Promise<string> {
  const safeText = clampStr(text, BLUEPRINT_LIMITS.chatTextMax);
  if (!safeText) return '';
  const id = makeDocId('msg');
  const path = `users/${uid}/chat_messages/${id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'chat_messages', id), {
      userId: uid,
      role,
      text: safeText,
      lang,
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function clearChatHistoryDb(uid: string, messageIds: string[]): Promise<void> {
  const path = `users/${uid}/chat_messages`;
  try {
    await Promise.all(
      messageIds
        .filter((id) => BLUEPRINT_LIMITS.idPattern.test(id))
        .map((id) => deleteDoc(doc(db, 'users', uid, 'chat_messages', id)))
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}
