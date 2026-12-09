// Firebase Client SDK integration for Asynex Siksha CAS
import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { 
  getAuth, 
  setPersistence,
  browserSessionPersistence,
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut, 
  onAuthStateChanged, 
  User as FirebaseUser,
  Auth,
  connectAuthEmulator 
} from 'firebase/auth';
import { 
  getFirestore, 
  enableIndexedDbPersistence, 
  collection, 
  addDoc, 
  setDoc, 
  updateDoc,
  deleteDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  doc, 
  serverTimestamp,
  Firestore,
  connectFirestoreEmulator 
} from 'firebase/firestore';
import { getStorage, FirebaseStorage, connectStorageEmulator } from 'firebase/storage';

// Safe environment accessor
const env = (import.meta as any).env || {};

const DEFAULT_DEMO_KEY = "AIzaSyAsynexSikshaDemoKey1234567890";

const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY || DEFAULT_DEMO_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || "asynex-siksha.firebaseapp.com",
  projectId: env.VITE_FIREBASE_PROJECT_ID || "asynex-siksha",
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || "asynex-siksha.appspot.com",
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID || "1029384756",
  appId: env.VITE_FIREBASE_APP_ID || "1:1029384756:web:abcdef123456789"
};

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
let storage: FirebaseStorage | null = null;
let isConnectedToEmulator = false;

export const isFirebaseConfigured = (): boolean => {
  return Boolean(
    env.VITE_FIREBASE_API_KEY && 
    env.VITE_FIREBASE_API_KEY !== DEFAULT_DEMO_KEY &&
    env.VITE_FIREBASE_PROJECT_ID
  );
};

try {
  if (!getApps().length) {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    setPersistence(auth, browserSessionPersistence).catch((e) =>
      console.warn('Could not set Firebase session persistence:', e)
    );
    db = getFirestore(app);
    storage = getStorage(app);

    // Support connecting to local Firebase Emulators if requested
    if (env.VITE_USE_FIREBASE_EMULATOR === 'true' && !isConnectedToEmulator) {
      try {
        connectAuthEmulator(auth, 'http://127.0.0.1:9099');
        connectFirestoreEmulator(db, '127.0.0.1', 8080);
        connectStorageEmulator(storage, '127.0.0.1', 9199);
        isConnectedToEmulator = true;
        console.info('Connected to Firebase Local Emulators (Auth: 9099, Firestore: 8080, Storage: 9199)');
      } catch (emuErr) {
        console.warn('Could not connect to Firebase emulators:', emuErr);
      }
    }

    if (typeof window !== 'undefined' && db && !env.VITE_USE_FIREBASE_EMULATOR) {
      enableIndexedDbPersistence(db).catch((err: any) => {
        if (err?.code === 'failed-precondition') {
          console.warn('Firestore persistence notice: Multiple tabs open');
        } else if (err?.code === 'unimplemented') {
          console.warn('Firestore persistence not supported in this browser environment');
        }
      });
    }
  } else {
    app = getApps()[0];
    auth = getAuth(app);
    db = getFirestore(app);
    storage = getStorage(app);
  }
} catch (e) {
  console.warn('Firebase initialization notice (running with local reactive store fallback):', e);
}

/**
 * Attempt Firebase Authentication with email & password
 */
export async function loginWithFirebaseAuth(email: string, password: string): Promise<FirebaseUser | null> {
  if (!auth) {
    throw new Error('Firebase Auth is not initialized');
  }
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  return userCredential.user;
}

/**
 * Sign out of Firebase Auth
 */
export async function logoutFirebaseAuth(): Promise<void> {
  if (auth) {
    try {
      await firebaseSignOut(auth);
    } catch (e) {
      console.warn('Error during Firebase sign out:', e);
    }
  }
}

/**
 * Subscribe to Firebase Auth state changes
 */
export function subscribeToFirebaseAuth(callback: (user: FirebaseUser | null) => void): () => void {
  if (!auth) {
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
}

/**
 * Strip all `undefined` properties recursively so Firestore setDoc/addDoc/updateDoc never fail
 * with `Unsupported field value: undefined`.
 */
function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object' && !(value instanceof Date)) {
    const clean: Record<string, any> = {};
    for (const [k, v] of Object.entries(value as Record<string, any>)) {
      if (v !== undefined) {
        clean[k] = stripUndefined(v);
      }
    }
    return clean as T;
  }
  return value;
}

/**
 * Save demo request / school consultation inquiry to Firestore
 */
export async function saveDemoRequestToFirestore(requestData: {
  schoolName: string;
  contactPerson: string;
  phone: string;
  email: string;
  province: string;
  municipality: string;
  studentCount: string;
  message?: string;
}): Promise<boolean> {
  if (!db) {
    return false;
  }
  try {
    await addDoc(collection(db, 'demoRequests'), {
      ...stripUndefined(requestData),
      createdAt: serverTimestamp(),
      status: 'new',
      source: 'homepage_web_form'
    });
    return true;
  } catch (err) {
    console.warn('Could not save demo request to Firestore (saved locally):', err);
    return false;
  }
}

/**
 * Provision a Principal or Teacher account in Firebase Authentication
 * using a secondary Firebase App instance so the currently signed-in
 * Superadmin / Principal is NOT signed out.
 */
export async function provisionFirebaseAuthUser(email: string, password: string): Promise<{ success: boolean; error?: string }> {
  if (!isFirebaseConfigured()) {
    return { success: false, error: 'Firebase not configured' };
  }
  const cleanEmail = email?.trim().toLowerCase();
  if (!cleanEmail || !cleanEmail.includes('@') || !password || password.length < 6) {
    return { success: false, error: 'Invalid email or password length (< 6)' };
  }

  try {
    const existingSecondary = getApps().find((a) => a.name === 'SecondaryProvisioner');
    const secondaryApp = existingSecondary || initializeApp(firebaseConfig, 'SecondaryProvisioner');
    const secondaryAuth = getAuth(secondaryApp);

    await createUserWithEmailAndPassword(secondaryAuth, cleanEmail, password);
    await firebaseSignOut(secondaryAuth);
    return { success: true };
  } catch (err: any) {
    if (err?.code === 'auth/email-already-in-use') {
      return { success: true };
    }
    console.warn('Firebase Auth provision notice:', err?.code || err?.message);
    return { success: false, error: err?.code || err?.message };
  }
}

/**
 * Sync school record to Firestore
 */
export async function syncSchoolToFirestore(school: any): Promise<boolean> {
  if (!db || !school?.id) return false;
  try {
    const schoolRef = doc(db, 'schools', school.id);
    await setDoc(schoolRef, {
      ...stripUndefined(school),
      updatedAt: serverTimestamp()
    }, { merge: true });
    return true;
  } catch (e) {
    console.warn('Firestore school sync skipped/offline:', e);
    return false;
  }
}

export async function deleteSchoolFromFirestore(schoolId: string): Promise<boolean> {
  if (!db || !schoolId) return false;
  try {
    await deleteDoc(doc(db, 'schools', schoolId));
    return true;
  } catch (e) {
    console.warn('Firestore school delete skipped:', e);
    return false;
  }
}

/**
 * Sync user metadata (without plaintext password) to Firestore so any browser/device
 * can resolve the user's role and school after Firebase Auth login.
 */
export async function syncUserToFirestore(user: any): Promise<boolean> {
  if (!db || !user?.id || !user?.email) return false;
  try {
    const { password, defaultPassword, ...safeUser } = user;
    const cleanSafeUser = stripUndefined(safeUser);
    const cleanEmail = user.email.trim().toLowerCase();
    if (user.schoolId && user.schoolId !== 'asynex-hq') {
      await setDoc(doc(db, 'schools', user.schoolId, 'users', user.id), {
        ...cleanSafeUser,
        email: cleanEmail,
        updatedAt: serverTimestamp()
      }, { merge: true });
    }
    await setDoc(doc(db, 'userDirectory', cleanEmail), {
      ...cleanSafeUser,
      email: cleanEmail,
      updatedAt: serverTimestamp()
    }, { merge: true });
    return true;
  } catch (e) {
    console.warn('Firestore user sync skipped:', e);
    return false;
  }
}

/**
 * Fetch user profile & school from Firestore after Firebase Auth succeeds.
 */
export async function fetchUserAndSchoolFromFirestore(email: string): Promise<{ user?: any; school?: any }> {
  if (!db || !email) return {};
  const cleanEmail = email.trim().toLowerCase();
  try {
    const dirSnap = await getDoc(doc(db, 'userDirectory', cleanEmail));
    if (dirSnap.exists()) {
      const userData = dirSnap.data();
      let schoolData: any = undefined;
      if (userData.schoolId && userData.schoolId !== 'asynex-hq') {
        const sSnap = await getDoc(doc(db, 'schools', userData.schoolId));
        if (sSnap.exists()) schoolData = sSnap.data();
      }
      return { user: userData, school: schoolData };
    }

    // Fallback: check if email is principalEmail on any school document
    const q = query(collection(db, 'schools'), where('principalEmail', '==', cleanEmail));
    const qSnap = await getDocs(q);
    if (!qSnap.empty) {
      const schoolDoc = qSnap.docs[0].data();
      return {
        school: schoolDoc,
        user: {
          id: `user-p-${schoolDoc.id}`,
          email: cleanEmail,
          name: schoolDoc.principalName || 'School Principal',
          role: 'school_admin',
          schoolId: schoolDoc.id,
          schoolName: schoolDoc.name,
          phone: schoolDoc.contact,
          active: true,
        },
      };
    }
  } catch (e) {
    console.warn('Firestore user lookup skipped:', e);
  }
  return {};
}

/**
 * Sync any document under schools/{schoolId}/{subcollection}/{docId}
 */
export async function syncSchoolSubdocToFirestore(
  schoolId: string,
  subcollection: string,
  docId: string,
  data: any
): Promise<boolean> {
  if (!db || !schoolId || !docId) return false;
  try {
    await setDoc(doc(db, 'schools', schoolId, subcollection, docId), {
      ...stripUndefined(data),
      updatedAt: serverTimestamp()
    }, { merge: true });
    return true;
  } catch (e) {
    console.warn(`Firestore sync skipped (${subcollection}/${docId}):`, e);
    return false;
  }
}

export async function deleteSchoolSubdocFromFirestore(
  schoolId: string,
  subcollection: string,
  docId: string
): Promise<boolean> {
  if (!db || !schoolId || !docId) return false;
  try {
    await deleteDoc(doc(db, 'schools', schoolId, subcollection, docId));
    return true;
  } catch (e) {
    console.warn(`Firestore delete skipped (${subcollection}/${docId}):`, e);
    return false;
  }
}

/**
 * Sync billing invoice to Firestore
 */
export async function syncInvoiceToFirestore(invoice: any): Promise<boolean> {
  if (!db || !invoice?.id) return false;
  try {
    await setDoc(doc(db, 'invoices', invoice.id), {
      ...stripUndefined(invoice),
      updatedAt: serverTimestamp()
    }, { merge: true });
    return true;
  } catch (e) {
    console.warn('Firestore invoice sync skipped:', e);
    return false;
  }
}

export async function deleteInvoiceFromFirestore(invoiceId: string): Promise<boolean> {
  if (!db || !invoiceId) return false;
  try {
    await deleteDoc(doc(db, 'invoices', invoiceId));
    return true;
  } catch (e) {
    console.warn('Firestore invoice delete skipped:', e);
    return false;
  }
}

/**
 * Fetch demoRequests (Contact Form Inquiries) from Firestore for Superadmin Inbox
 */
export async function fetchDemoRequestsFromFirestore(): Promise<any[]> {
  if (!db) return [];
  try {
    const q = query(collection(db, 'demoRequests'), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      let createdAtStr = '';
      if (data.createdAt?.toDate) {
        createdAtStr = data.createdAt.toDate().toISOString().slice(0, 16).replace('T', ' ');
      } else if (typeof data.createdAt === 'string') {
        createdAtStr = data.createdAt;
      }
      return {
        id: d.id,
        schoolName: data.schoolName || '',
        contactPerson: data.contactPerson || '',
        phone: data.phone || '',
        email: data.email || undefined,
        province: data.province || '',
        municipality: data.municipality || '',
        studentCount: data.studentCount || '',
        message: data.message || undefined,
        createdAt: createdAtStr || new Date().toISOString().slice(0, 16).replace('T', ' '),
        status: data.status === 'pending' ? 'new' : (data.status || 'new'),
        notes: data.notes || undefined,
      };
    });
  } catch (e) {
    console.warn('Firestore demoRequests fetch skipped:', e);
    return [];
  }
}

export async function updateDemoRequestInFirestore(id: string, updates: any): Promise<boolean> {
  if (!db || !id) return false;
  try {
    await updateDoc(doc(db, 'demoRequests', id), {
      ...updates,
      updatedAt: serverTimestamp()
    });
    return true;
  } catch (e) {
    console.warn('Firestore demoRequest update skipped:', e);
    return false;
  }
}

export async function deleteDemoRequestFromFirestore(id: string): Promise<boolean> {
  if (!db || !id) return false;
  try {
    await deleteDoc(doc(db, 'demoRequests', id));
    return true;
  } catch (e) {
    console.warn('Firestore demoRequest delete skipped:', e);
    return false;
  }
}

/**
 * Fetch all schools & invoices from Firestore (for Asynex Superadmin)
 */
export async function fetchAllSchoolsAndInvoicesFromFirestore(): Promise<{ schools: any[]; invoices: any[] }> {
  if (!db) return { schools: [], invoices: [] };
  try {
    const [schoolsSnap, invoicesSnap] = await Promise.all([
      getDocs(collection(db, 'schools')),
      getDocs(collection(db, 'invoices'))
    ]);
    return {
      schools: schoolsSnap.docs.map((d) => ({ ...d.data(), id: d.id })),
      invoices: invoicesSnap.docs.map((d) => ({ ...d.data(), id: d.id })),
    };
  } catch (e) {
    console.warn('Firestore superadmin fetch skipped:', e);
    return { schools: [], invoices: [] };
  }
}

/**
 * Fetch all school subcollections (students, assessments, teacherAssignments, users, gradeBands, announcements)
 */
export async function fetchSchoolDataFromFirestore(schoolId: string): Promise<{
  students: any[];
  assessments: any[];
  teacherAssignments: any[];
  users: any[];
  gradeBands: any[];
  announcements: any[];
}> {
  const empty = { students: [], assessments: [], teacherAssignments: [], users: [], gradeBands: [], announcements: [] };
  if (!db || !schoolId || schoolId === 'asynex-hq') return empty;
  try {
    const [stuSnap, assSnap, taSnap, usrSnap, gbSnap, annSnap] = await Promise.all([
      getDocs(collection(db, 'schools', schoolId, 'students')),
      getDocs(collection(db, 'schools', schoolId, 'assessments')),
      getDocs(collection(db, 'schools', schoolId, 'teacherAssignments')),
      getDocs(collection(db, 'schools', schoolId, 'users')),
      getDocs(collection(db, 'schools', schoolId, 'gradeBands')),
      getDocs(collection(db, 'schools', schoolId, 'announcements')),
    ]);
    return {
      students: stuSnap.docs.map((d) => ({ ...d.data(), id: d.id })),
      assessments: assSnap.docs.map((d) => ({ ...d.data(), id: d.id })),
      teacherAssignments: taSnap.docs.map((d) => ({ ...d.data(), id: d.id })),
      users: usrSnap.docs.map((d) => ({ ...d.data(), id: d.id })),
      gradeBands: gbSnap.docs.map((d) => ({ ...d.data(), id: d.id })),
      announcements: annSnap.docs.map((d) => ({ ...d.data(), id: d.id })),
    };
  } catch (e) {
    console.warn(`Firestore school data fetch skipped (${schoolId}):`, e);
    return empty;
  }
}

export { app, auth, db, storage };
