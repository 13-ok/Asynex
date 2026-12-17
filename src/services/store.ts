import {
  School,
  UserProfile,
  SyllabusVersion,
  SyllabusChapter,
  SyllabusIndicator,
  TeacherAssignment,
  Student,
  AssessmentRecord,
  GradeBand,
  Announcement,
  MessageThread,
  ActivityLog,
  SupportAccessLog,
  ChapterCoverage,
  UserRole,
  AssessmentRating,
  AssessmentMethod,
  BillingInvoice,
  InvoiceItem,
  PaymentMethod,
  FinancialSummary,
  PaymentStatus,
  SchoolBackupData,
  ContactMessage
} from '../types';
import {
  SEED_SCHOOL,
  SEED_USERS,
  SEED_TEACHER_ASSIGNMENTS,
  SEED_GRADE_BANDS,
  SEED_STUDENTS,
  SEED_SYLLABUS_VERSION,
  SEED_ASSESSMENTS,
  SEED_ANNOUNCEMENTS,
  SEED_MESSAGES,
  SEED_ACTIVITY_LOGS,
  SEED_CHAPTER_COVERAGE,
  SEED_EXTRA_SCHOOLS,
  SEED_INVOICES,
  SEED_CONTACT_MESSAGES
} from './seedData';
import {
  provisionFirebaseAuthUser,
  logoutFirebaseAuth,
  syncSchoolToFirestore,
  deleteSchoolFromFirestore,
  syncUserToFirestore,
  syncSchoolSubdocToFirestore,
  deleteSchoolSubdocFromFirestore,
  syncInvoiceToFirestore,
  deleteInvoiceFromFirestore,
  fetchDemoRequestsFromFirestore,
  updateDemoRequestInFirestore,
  deleteDemoRequestFromFirestore,
  fetchAllSchoolsAndInvoicesFromFirestore,
  fetchSchoolDataFromFirestore
} from './firebase';

export const DEFAULT_PRINCIPAL_PASSWORD = 'Principal@123';
export const DEFAULT_TEACHER_PASSWORD = 'Teacher@123';
export const DEFAULT_STUDENT_PASSWORD = 'Student@123';
export const OFFICIAL_SUPERADMIN_EMAIL = 'asynex.catalyst@gmail.com';

const STORAGE_KEYS = {
  CURRENT_USER: 'asynex_current_user',
  SCHOOLS: 'asynex_schools',
  USERS: 'asynex_users',
  SYLLABUS_VERSIONS: 'asynex_syllabus_versions',
  TEACHER_ASSIGNMENTS: 'asynex_teacher_assignments',
  STUDENTS: 'asynex_students',
  ASSESSMENTS: 'asynex_assessments',
  GRADE_BANDS: 'asynex_grade_bands',
  ANNOUNCEMENTS: 'asynex_announcements',
  MESSAGES: 'asynex_messages',
  ACTIVITY_LOGS: 'asynex_activity_logs',
  SUPPORT_LOGS: 'asynex_support_logs',
  CHAPTER_COVERAGE: 'asynex_chapter_coverage',
  HIDDEN_CHAPTERS: 'asynex_hidden_chapters', // Record<string, string[]> schoolId -> chapterIds
  VIEW_AS_ADMIN_SESSION: 'asynex_view_as_admin_session',
  SUBJECTS: 'asynex_subjects',
  INVOICES: 'asynex_invoices',
  CONTACT_MESSAGES: 'asynex_contact_messages',
};

export const DEFAULT_SUBJECTS: string[] = [
  'Mathematics',
  'Nepali',
  'English',
  'Science and Technology',
  'Social Studies',
  'Health, Physical & Creative Arts',
  'Moral Education',
  'Local Curriculum (स्थानीय पाठ्यक्रम)'
];

// Safe JSON local storage helper
function loadFromStorage<T>(key: string, defaultValue: T): T {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (e) {
    console.error(`Error loading ${key} from storage`, e);
    return defaultValue;
  }
}

function saveToStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error(`Error saving ${key} to storage`, e);
  }
}

// Ephemeral tab/window session storage: clears automatically when browser/tab closes
function loadSessionFromStorage<T>(key: string, defaultValue: T): T {
  try {
    const item = sessionStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (e) {
    console.error(`Error loading ${key} from session storage`, e);
    return defaultValue;
  }
}

function saveSessionToStorage<T>(key: string, value: T): void {
  try {
    if (value === null || value === undefined) {
      sessionStorage.removeItem(key);
    } else {
      sessionStorage.setItem(key, JSON.stringify(value));
    }
  } catch (e) {
    console.error(`Error saving ${key} to session storage`, e);
  }
}

// Helper to sanitize session user so passwords are never stored in browser session storage
function sanitizeSessionUser(user: UserProfile | null): UserProfile | null {
  if (!user) return null;
  const { password, defaultPassword, ...safeUser } = user;
  return safeUser as UserProfile;
}

class AsynexStore {
  private listeners: Set<() => void> = new Set();

  private currentUser: UserProfile | null = null;
  private viewAsAdminSchoolId: string | null = null;

  constructor() {
    this.init();
  }

  private init() {
    // Always purge any legacy persistent auth tokens in localStorage so closing the website requires fresh login
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    localStorage.removeItem(STORAGE_KEYS.VIEW_AS_ADMIN_SESSION);

    const CLEAN_PRODUCTION_KEY = 'asynex_production_clean_v2';
    if (localStorage.getItem(CLEAN_PRODUCTION_KEY) !== 'true') {
      // Clear out old demo seed data from previous demo runs
      saveToStorage(STORAGE_KEYS.STUDENTS, []);
      saveToStorage(STORAGE_KEYS.ASSESSMENTS, []);
      saveToStorage(STORAGE_KEYS.TEACHER_ASSIGNMENTS, []);
      saveToStorage(STORAGE_KEYS.ANNOUNCEMENTS, []);
      saveToStorage(STORAGE_KEYS.MESSAGES, []);
      saveToStorage(STORAGE_KEYS.ACTIVITY_LOGS, []);
      saveToStorage(STORAGE_KEYS.CHAPTER_COVERAGE, []);
      saveToStorage(STORAGE_KEYS.SUPPORT_LOGS, []);
      saveToStorage(STORAGE_KEYS.USERS, SEED_USERS);
      saveSessionToStorage(STORAGE_KEYS.CURRENT_USER, null); // user must log in
      localStorage.setItem(CLEAN_PRODUCTION_KEY, 'true');
    }

    // Ensure Asynex Superadmin profile exists with valid contact information
    const allStoredUsers = loadFromStorage<UserProfile[]>(STORAGE_KEYS.USERS, []);
    const adminIdx = allStoredUsers.findIndex(u => u.role === 'asynex_admin');
    if (adminIdx !== -1) {
      if (!allStoredUsers[adminIdx].email) {
        allStoredUsers[adminIdx].email = 'asynex.catalyst@gmail.com';
      }
      allStoredUsers[adminIdx].phone = allStoredUsers[adminIdx].phone || '9821439813 / 9828631698';
      allStoredUsers[adminIdx].name = allStoredUsers[adminIdx].name || 'Asynex Superadmin';
      saveToStorage(STORAGE_KEYS.USERS, allStoredUsers);
    }
    const currentStoredUser = loadSessionFromStorage<UserProfile | null>(STORAGE_KEYS.CURRENT_USER, null);
    if (currentStoredUser && currentStoredUser.role === 'asynex_admin') {
      currentStoredUser.phone = currentStoredUser.phone || '9821439813 / 9828631698';
      saveSessionToStorage(STORAGE_KEYS.CURRENT_USER, sanitizeSessionUser(currentStoredUser));
    }

    // If not seeded, initialize with clean production state (no demo schools/accounts)
    if (!localStorage.getItem(STORAGE_KEYS.SCHOOLS)) {
      saveToStorage(STORAGE_KEYS.SCHOOLS, []);
      saveToStorage(STORAGE_KEYS.USERS, SEED_USERS);
      saveToStorage(STORAGE_KEYS.SYLLABUS_VERSIONS, [SEED_SYLLABUS_VERSION]);
      saveToStorage(STORAGE_KEYS.TEACHER_ASSIGNMENTS, []);
      saveToStorage(STORAGE_KEYS.STUDENTS, []);
      saveToStorage(STORAGE_KEYS.ASSESSMENTS, []);
      saveToStorage(STORAGE_KEYS.GRADE_BANDS, SEED_GRADE_BANDS);
      saveToStorage(STORAGE_KEYS.ANNOUNCEMENTS, []);
      saveToStorage(STORAGE_KEYS.MESSAGES, []);
      saveToStorage(STORAGE_KEYS.ACTIVITY_LOGS, []);
      saveToStorage(STORAGE_KEYS.SUPPORT_LOGS, []);
      saveToStorage(STORAGE_KEYS.CHAPTER_COVERAGE, []);
      saveToStorage(STORAGE_KEYS.HIDDEN_CHAPTERS, {});
      saveToStorage(STORAGE_KEYS.INVOICES, []);
      saveToStorage(STORAGE_KEYS.CONTACT_MESSAGES, []);
    } else {
      if (!localStorage.getItem(STORAGE_KEYS.CONTACT_MESSAGES)) {
        saveToStorage(STORAGE_KEYS.CONTACT_MESSAGES, []);
      }
      if (!localStorage.getItem(STORAGE_KEYS.INVOICES)) {
        saveToStorage(STORAGE_KEYS.INVOICES, []);
      }
    }

    // One-time live production cleanup: purge old sample demo accounts & demo seed school if untouched
    const LIVE_CLEAN_KEY = 'asynex_live_clean_v4';
    if (localStorage.getItem(LIVE_CLEAN_KEY) !== 'true') {
      const storedUsers = loadFromStorage<UserProfile[]>(STORAGE_KEYS.USERS, []);
      const cleanedUsers = storedUsers.filter(
        (u) => u.id !== 'user-principal-01' && u.id !== 'user-teacher-01' &&
               u.email !== 'principal@saraswati.edu.np' && u.email !== 'teacher@saraswati.edu.np'
      );
      saveToStorage(STORAGE_KEYS.USERS, cleanedUsers);
      localStorage.setItem(LIVE_CLEAN_KEY, 'true');
    }

    // Ensure all teachers/principals have default password and provision student login accounts if missing
    const existingUsers = loadFromStorage<UserProfile[]>(STORAGE_KEYS.USERS, []);
    let usersModified = false;
    const migratedUsers = existingUsers.map((u) => {
      let changed = false;
      const userCopy = { ...u };
      if (userCopy.role === 'teacher' && !userCopy.defaultPassword) {
        userCopy.defaultPassword = DEFAULT_TEACHER_PASSWORD;
        if (!userCopy.password) userCopy.password = DEFAULT_TEACHER_PASSWORD;
        changed = true;
      }
      if (userCopy.role === 'school_admin' && !userCopy.defaultPassword) {
        userCopy.defaultPassword = DEFAULT_PRINCIPAL_PASSWORD;
        if (!userCopy.password) userCopy.password = DEFAULT_PRINCIPAL_PASSWORD;
        changed = true;
      }
      if (changed) usersModified = true;
      return userCopy;
    });

    // Check students and ensure they have a corresponding student login account
    const existingStudents = loadFromStorage<Student[]>(STORAGE_KEYS.STUDENTS, []);
    existingStudents.forEach((student) => {
      const hasAccount = migratedUsers.some((u) => u.studentId === student.id || (u.role === 'student' && u.assignedStudentIds?.includes(student.id)));
      if (!hasAccount) {
        const domain = this.getSchoolDomain(student.schoolId);
        const studentLoginId = `${student.nameEn.toLowerCase().replace(/[^a-z0-9]/g, '')}.${student.rollNo}@${domain}`;
        migratedUsers.push({
          id: `user-stu-${student.id}`,
          name: student.nameEn,
          email: studentLoginId,
          role: 'student',
          schoolId: student.schoolId,
          active: true,
          mustChangePassword: true,
          defaultPassword: DEFAULT_STUDENT_PASSWORD,
          password: DEFAULT_STUDENT_PASSWORD,
          studentId: student.id,
          assignedStudentIds: [student.id],
        });
        usersModified = true;
      }
    });

    if (usersModified) {
      saveToStorage(STORAGE_KEYS.USERS, migratedUsers);
    }

    // Default current user to null if no active tab session — user must log in after closing website
    const savedUser = loadSessionFromStorage<UserProfile | null>(STORAGE_KEYS.CURRENT_USER, null);
    this.currentUser = savedUser;
    this.viewAsAdminSchoolId = loadSessionFromStorage<string | null>(STORAGE_KEYS.VIEW_AS_ADMIN_SESSION, null);
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify() {
    this.listeners.forEach((listener) => listener());
  }

  // Auth & Roles
  public getCurrentUser(): UserProfile | null {
    return this.currentUser;
  }

  public switchUser(user: UserProfile) {
    // STRICT SECURITY GUARD: Never allow any email other than OFFICIAL_SUPERADMIN_EMAIL to access asynex_admin
    if (user.role === 'asynex_admin' && user.email.trim().toLowerCase() !== OFFICIAL_SUPERADMIN_EMAIL) {
      console.error('Security alert: Unauthorized email attempted to assume asynex_admin role:', user.email);
      user = { ...user, role: 'teacher' };
    }
    this.currentUser = user;
    saveSessionToStorage(STORAGE_KEYS.CURRENT_USER, sanitizeSessionUser(user));
    this.clearViewAsAdmin();
    this.notify();
  }

  public logout() {
    this.currentUser = null;
    sessionStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    this.clearViewAsAdmin();
    logoutFirebaseAuth();
    this.notify();
  }

  public updateUserPassword(userId: string, newPassword: string) {
    const users = this.getUsers().map((u) => {
      if (u.id === userId) {
        return { ...u, password: newPassword, mustChangePassword: false };
      }
      return u;
    });
    saveToStorage(STORAGE_KEYS.USERS, users);
    if (this.currentUser?.id === userId) {
      this.currentUser = { ...this.currentUser, password: newPassword, mustChangePassword: false };
      saveSessionToStorage(STORAGE_KEYS.CURRENT_USER, sanitizeSessionUser(this.currentUser));
    }
    this.notify();
  }

  /**
   * Synchronize an authenticated Firebase user into the store.
   * Ensures that Firebase cloud logins for Superadmin, Principal, and Teachers are properly recognized and routed.
   */
  public syncFirebaseUser(email: string, password?: string, firestoreData?: { user?: any; school?: any }): UserProfile {
    const cleanEmail = email.trim().toLowerCase();
    const users = this.getUsers();
    const schools = this.getSchools(true);

    // 0. If Firestore returned a school record not yet in local storage, merge it in
    if (firestoreData?.school && firestoreData.school.id) {
      const sIdx = schools.findIndex((s) => s.id === firestoreData.school.id);
      if (sIdx === -1) {
        schools.push(firestoreData.school);
        saveToStorage(STORAGE_KEYS.SCHOOLS, schools);
      } else {
        schools[sIdx] = { ...schools[sIdx], ...firestoreData.school };
        saveToStorage(STORAGE_KEYS.SCHOOLS, schools);
      }
    }

    const primarySchool = schools[0] || SEED_SCHOOL;

    // 1. Check if user with this email or username already exists
    const existingIndex = users.findIndex(
      (u) => u.email?.trim().toLowerCase() === cleanEmail || u.username?.trim().toLowerCase() === cleanEmail
    );
    if (existingIndex !== -1) {
      const existing = users[existingIndex];
      // STRICT SUPERADMIN LOCKDOWN: Only OFFICIAL_SUPERADMIN_EMAIL can ever be asynex_admin
      const isAuthorizedSuperadmin = cleanEmail === OFFICIAL_SUPERADMIN_EMAIL;
      const incomingRole = firestoreData?.user?.role || existing.role;
      const enforcedRole: UserRole = isAuthorizedSuperadmin
        ? 'asynex_admin'
        : (incomingRole === 'asynex_admin' ? 'teacher' : incomingRole);

      const updatedUser: UserProfile = {
        ...existing,
        ...(firestoreData?.user ? {
          name: firestoreData.user.name || existing.name,
          schoolId: firestoreData.user.schoolId || existing.schoolId,
          schoolName: firestoreData.user.schoolName || existing.schoolName,
        } : {}),
        active: true,
        role: enforcedRole,
        password: password || existing.password,
        defaultPassword: password || existing.defaultPassword,
      };
      users[existingIndex] = updatedUser;
      saveToStorage(STORAGE_KEYS.USERS, users);
      this.notify();
      return updatedUser;
    }

    // 1b. If Firestore returned a user profile directly, create it in local store
    if (firestoreData?.user && cleanEmail !== OFFICIAL_SUPERADMIN_EMAIL) {
      const fsUser = firestoreData.user;
      const safeRole: UserRole = fsUser.role === 'asynex_admin' ? 'teacher' : (fsUser.role || 'teacher');
      const syncedUser: UserProfile = {
        id: fsUser.id || `user-${safeRole}-${Date.now()}`,
        name: fsUser.name || 'Educator',
        email: cleanEmail,
        username: cleanEmail,
        role: safeRole,
        schoolId: fsUser.schoolId || primarySchool.id,
        schoolName: fsUser.schoolName || primarySchool.name,
        phone: fsUser.phone || '+977-9841000000',
        active: fsUser.active !== false,
        password: password || '',
        defaultPassword: password || '',
        mustChangePassword: false,
      };
      users.push(syncedUser);
      saveToStorage(STORAGE_KEYS.USERS, users);
      this.notify();
      return syncedUser;
    }

    // 2. Resolve Role from email / domain — STRICT LOCKDOWN for Superadmin
    let role: UserRole = 'teacher';
    let targetSchoolId = primarySchool.id;
    let targetSchoolName = primarySchool.name;
    let userName = 'Educator';

    // Find if the email matches a specific registered school domain
    const matchedSchoolByDomain = schools.find((s) => {
      const domain = s.domain || this.getSchoolDomain(s);
      return cleanEmail.endsWith(`@${domain}`);
    });
    if (matchedSchoolByDomain) {
      targetSchoolId = matchedSchoolByDomain.id;
      targetSchoolName = matchedSchoolByDomain.name;
    }

    if (cleanEmail === OFFICIAL_SUPERADMIN_EMAIL) {
      // ONLY this exact email is ever granted asynex_admin
      role = 'asynex_admin';
      targetSchoolId = 'asynex-hq';
      targetSchoolName = 'Asynex Group HQ';
      userName = 'Asynex Superadmin';
    } else if (
      cleanEmail.includes('principal') ||
      cleanEmail.includes('headmaster') ||
      cleanEmail.includes('headteacher') ||
      cleanEmail.includes('school_admin') ||
      cleanEmail === primarySchool.principalEmail?.toLowerCase()
    ) {
      role = 'school_admin';
      userName = `${matchedSchoolByDomain?.name || 'School'} Principal`;
    } else if (cleanEmail.includes('student') || cleanEmail.includes('stu.')) {
      role = 'student';
      userName = 'Student';
    } else {
      // Default for educators is teacher — NEVER superadmin!
      role = 'teacher';
      const handle = cleanEmail.split('@')[0];
      userName = handle.replace(/[._-]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
    }

    // 3. Check if there is an existing unlinked profile for this role in the school
    if (role === 'school_admin') {
      const existingPrincipalIdx = users.findIndex(
        (u) => u.role === 'school_admin' && u.schoolId === targetSchoolId
      );
      if (existingPrincipalIdx !== -1) {
        const updatedPrincipal: UserProfile = {
          ...users[existingPrincipalIdx],
          email: cleanEmail,
          username: cleanEmail,
          active: true,
          password: password || users[existingPrincipalIdx].password,
          defaultPassword: password || users[existingPrincipalIdx].defaultPassword,
        };
        users[existingPrincipalIdx] = updatedPrincipal;
        saveToStorage(STORAGE_KEYS.USERS, users);
        this.notify();
        return updatedPrincipal;
      }
    } else if (role === 'teacher') {
      const existingTeacherIdx = users.findIndex(
        (u) => u.role === 'teacher' && u.schoolId === targetSchoolId && u.email === 'teacher@saraswati.edu.np'
      );
      if (existingTeacherIdx !== -1 && cleanEmail !== 'teacher@saraswati.edu.np') {
        const updatedTeacher: UserProfile = {
          ...users[existingTeacherIdx],
          email: cleanEmail,
          username: cleanEmail,
          name: userName,
          active: true,
          password: password || users[existingTeacherIdx].password,
          defaultPassword: password || users[existingTeacherIdx].defaultPassword,
        };
        users[existingTeacherIdx] = updatedTeacher;
        saveToStorage(STORAGE_KEYS.USERS, users);
        this.notify();
        return updatedTeacher;
      }
    }

    // 4. Create new user profile with the resolved role and school
    const newUser: UserProfile = {
      id: `user-${role}-${Date.now()}`,
      name: userName,
      email: cleanEmail,
      username: cleanEmail,
      role,
      schoolId: targetSchoolId,
      schoolName: targetSchoolName,
      phone: '+977-9841000000',
      active: true,
      password: password || (role === 'school_admin' ? DEFAULT_PRINCIPAL_PASSWORD : DEFAULT_TEACHER_PASSWORD),
      defaultPassword: password || (role === 'school_admin' ? DEFAULT_PRINCIPAL_PASSWORD : DEFAULT_TEACHER_PASSWORD),
      mustChangePassword: false,
    };
    users.push(newUser);
    saveToStorage(STORAGE_KEYS.USERS, users);

    // If new teacher, assign classes so Teacher Portal is immediately functional
    if (role === 'teacher') {
      const assignments = this.getTeacherAssignments(targetSchoolId);
      if (!assignments.some((a) => a.teacherId === newUser.id || a.teacherEmail === newUser.email)) {
        this.assignTeacher({
          schoolId: targetSchoolId,
          teacherId: newUser.id,
          teacherName: newUser.name,
          teacherEmail: newUser.email,
          grade: 1,
          section: 'A',
          subject: 'Mathematics',
        });
        this.assignTeacher({
          schoolId: targetSchoolId,
          teacherId: newUser.id,
          teacherName: newUser.name,
          teacherEmail: newUser.email,
          grade: 2,
          section: 'A',
          subject: 'English',
        });
        this.assignTeacher({
          schoolId: targetSchoolId,
          teacherId: newUser.id,
          teacherName: newUser.name,
          teacherEmail: newUser.email,
          grade: 3,
          section: 'A',
          subject: 'Science and Technology',
        });
      }
    }

    this.notify();
    return newUser;
  }

  // View as School Admin (Support feature for Asynex Admin)
  public startViewAsAdmin(schoolId: string, adminReason: string) {
    if (this.currentUser?.role !== 'asynex_admin' || this.currentUser.email.trim().toLowerCase() !== OFFICIAL_SUPERADMIN_EMAIL) return;
    this.viewAsAdminSchoolId = schoolId;
    saveSessionToStorage(STORAGE_KEYS.VIEW_AS_ADMIN_SESSION, schoolId);

    const school = this.getSchoolById(schoolId);
    this.logSupportAccess(
      schoolId,
      school?.name || 'Unknown School',
      'VIEW_AS_SCHOOL_ADMIN',
      adminReason || 'Technical diagnostic inspection'
    );
    this.notify();
  }

  public clearViewAsAdmin() {
    this.viewAsAdminSchoolId = null;
    sessionStorage.removeItem(STORAGE_KEYS.VIEW_AS_ADMIN_SESSION);
    localStorage.removeItem(STORAGE_KEYS.VIEW_AS_ADMIN_SESSION);
    this.notify();
  }

  public isViewingAsSchoolAdmin(): boolean {
    return !!this.viewAsAdminSchoolId && this.currentUser?.role === 'asynex_admin';
  }

  public getEffectiveSchoolId(): string {
    if (this.isViewingAsSchoolAdmin() && this.viewAsAdminSchoolId) {
      return this.viewAsAdminSchoolId;
    }
    return this.currentUser?.schoolId || '';
  }

  // Schools Management (Asynex Admin)
  public getSchools(includeDeleted: boolean = false): School[] {
    const list = loadFromStorage<School[]>(STORAGE_KEYS.SCHOOLS, []);
    if (includeDeleted) return list;
    return list.filter((s) => !s.isDeleted);
  }

  public getTrashedSchools(): School[] {
    const list = loadFromStorage<School[]>(STORAGE_KEYS.SCHOOLS, []);
    return list.filter((s) => s.isDeleted === true);
  }

  public getSchoolById(id: string, includeDeleted: boolean = true): School | undefined {
    return this.getSchools(includeDeleted).find((s) => s.id === id);
  }

  /**
   * Returns the institutional domain for a school (e.g. "schoolname.com" or "saraswati.edu.np").
   * Used so Principal, Teachers, and Students automatically share the same email domain suffix.
   */
  public getSchoolDomain(schoolIdOrSchool: string | School | undefined | null): string {
    let school: School | undefined;
    if (typeof schoolIdOrSchool === 'string') {
      school = this.getSchoolById(schoolIdOrSchool);
    } else if (schoolIdOrSchool) {
      school = schoolIdOrSchool;
    }

    if (!school) return 'saraswati.edu.np';

    // 1. Explicit domain property on school object
    if (school.domain && school.domain.trim()) {
      return school.domain.trim().toLowerCase().replace(/^@/, '');
    }

    // 2. Extract domain from principal's email (e.g. nirabbaraha.dev@schoolname.com -> schoolname.com)
    if (school.principalEmail && school.principalEmail.includes('@')) {
      const parts = school.principalEmail.split('@');
      if (parts[1] && parts[1].trim()) {
        return parts[1].trim().toLowerCase();
      }
    }

    // 3. Extract domain from official school email (e.g. info@saraswati.edu.np -> saraswati.edu.np)
    if (school.email && school.email.includes('@')) {
      const parts = school.email.split('@');
      if (parts[1] && parts[1].trim()) {
        return parts[1].trim().toLowerCase();
      }
    }

    // 4. Derive clean domain slug from school name (e.g. Shree Saraswati Basic School -> saraswati.edu.np)
    const cleanName = (school.nameEn || school.name || 'school')
      .toLowerCase()
      .replace(/\b(shree|sri|basic|primary|secondary|higher|academy|school|bidhyalaya|vidyalaya)\b/g, '')
      .replace(/[^a-z0-9]/g, '');

    const slug = cleanName || 'school';
    return `${slug}.edu.np`;
  }

  /**
   * Generates a standard institutional teacher email: {firstname}.{lastname}@{schoolDomain}
   */
  public generateTeacherEmail(schoolId: string, teacherName: string): string {
    const domain = this.getSchoolDomain(schoolId);
    const parts = teacherName.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let slug = 'teacher';
    if (parts.length > 1) {
      const first = parts[0].replace(/[^a-z0-9]/g, '');
      const last = parts[parts.length - 1].replace(/[^a-z0-9]/g, '');
      slug = first && last ? `${first}.${last}` : (first || last || 'teacher');
    } else if (parts[0]) {
      slug = parts[0].replace(/[^a-z0-9]/g, '') || 'teacher';
    }
    return `${slug}@${domain}`;
  }

  /**
   * Generates a standard institutional student email: {firstname}.{rollNo}@{schoolDomain}
   */
  public generateStudentEmail(schoolId: string, studentName: string, rollNo: number | string): string {
    const domain = this.getSchoolDomain(schoolId);
    const parts = studentName.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let slug = 'student';
    if (parts.length > 0) {
      const first = parts[0].replace(/[^a-z0-9]/g, '');
      slug = first || 'student';
    }
    return `${slug}.${rollNo}@${domain}`;
  }

  /**
   * Ensures an email identifier has the school's domain attached.
   */
  public formatEmailForSchool(identifier: string, schoolId: string): string {
    const trimmed = identifier.trim().toLowerCase();
    if (!trimmed) return '';
    if (trimmed.includes('@')) return trimmed;
    const domain = this.getSchoolDomain(schoolId);
    return `${trimmed}@${domain}`;
  }

  public registerSchool(
    schoolData: Omit<School, 'id' | 'createdAt'>,
    principalPassword?: string
  ): { school: School; principalUser: UserProfile } {
    const schools = this.getSchools();
    const newId = `school-${Date.now()}`;

    // Determine the institutional email domain for this school
    let domain = (schoolData as any).domain?.trim().toLowerCase().replace(/^@/, '');
    if (!domain) {
      if (schoolData.principalEmail && schoolData.principalEmail.includes('@')) {
        domain = schoolData.principalEmail.split('@')[1].trim().toLowerCase();
      } else if (schoolData.email && schoolData.email.includes('@')) {
        domain = schoolData.email.split('@')[1].trim().toLowerCase();
      } else {
        const cleanName = (schoolData.nameEn || schoolData.name || 'school')
          .toLowerCase()
          .replace(/\b(shree|sri|basic|primary|secondary|higher|academy|school|bidhyalaya|vidyalaya)\b/g, '')
          .replace(/[^a-z0-9]/g, '');
        domain = `${cleanName || 'school'}.edu.np`;
      }
    }

    let principalEmail = schoolData.principalEmail.trim().toLowerCase();
    if (!principalEmail.includes('@')) {
      principalEmail = `${principalEmail}@${domain}`;
    }

    const newSchool: School = {
      ...schoolData,
      id: newId,
      principalEmail,
      domain,
      createdAt: new Date().toISOString().split('T')[0],
      active: true,
      editingWindowOpen: true,
    };
    schools.push(newSchool);
    saveToStorage(STORAGE_KEYS.SCHOOLS, schools);

    const initialPassword = principalPassword?.trim() || 'Principal@123';

    // Create principal user
    const users = this.getUsers();
    const principalUser: UserProfile = {
      id: `user-p-${Date.now()}`,
      email: principalEmail,
      username: principalEmail,
      name: schoolData.principalName,
      role: 'school_admin',
      schoolId: newId,
      schoolName: schoolData.name,
      phone: schoolData.contact,
      active: true,
      password: initialPassword,
      defaultPassword: initialPassword,
      mustChangePassword: true, // Requires password change on first login
    };
    users.push(principalUser);
    saveToStorage(STORAGE_KEYS.USERS, users);

    // Sync to Firebase Auth & Firestore in background so Principal can sign in from any browser/device
    provisionFirebaseAuthUser(principalEmail, initialPassword);
    syncSchoolToFirestore(newSchool);
    syncUserToFirestore(principalUser);

    // Seed default grade bands for new school
    const bands = this.getGradeBands();
    const defaultSchoolBands = SEED_GRADE_BANDS.map((b) => ({
      ...b,
      id: `band-${newId}-${b.gradeLetter}`,
      schoolId: newId,
    }));
    saveToStorage(STORAGE_KEYS.GRADE_BANDS, [...bands, ...defaultSchoolBands]);

    this.logActivity(
      newId,
      'SCHOOL_REGISTERED',
      `Registered ${newSchool.name} with principal ${newSchool.principalName} and assigned login credentials (${principalEmail})`
    );

    // Auto-generate institutional subscription invoice for financial ledger
    const planPrices: Record<string, number> = { basic: 25000, standard: 50000, enterprise: 95000 };
    const price = planPrices[newSchool.plan] || 50000;
    this.createInvoice({
      invoiceNumber: `INV-2081-${Math.floor(100 + Math.random() * 900)}`,
      schoolId: newSchool.id,
      schoolName: newSchool.name,
      schoolCode: newSchool.schoolCode,
      municipality: newSchool.municipality,
      plan: newSchool.plan,
      amount: price,
      taxAmount: 0,
      totalAmount: price,
      issueDate: newSchool.startDate || new Date().toISOString().split('T')[0],
      dueDate: newSchool.expiryDate || '2082-01-01',
      status: newSchool.paymentStatus || 'paid',
      items: [
        {
          id: `item-1`,
          description: `Asynex Siksha CAS Annual Platform Subscription (${(newSchool.plan || 'standard').toUpperCase()} Tier)`,
          quantity: 1,
          unitPrice: price,
          total: price,
        },
      ],
      billingContactName: newSchool.principalName,
      billingContactEmail: principalEmail,
      billingContactPhone: newSchool.contact,
      notes: `Institutional onboarding subscription for ${newSchool.name}`,
    });

    this.notify();
    return { school: newSchool, principalUser };
  }

  public getPrincipalForSchool(schoolId: string): UserProfile | undefined {
    return this.getUsers().find((u) => u.schoolId === schoolId && u.role === 'school_admin');
  }

  public getSchoolCredentials(schoolId: string): { school?: School; principal?: UserProfile; teachers: UserProfile[] } {
    const school = this.getSchoolById(schoolId);
    const principal = this.getPrincipalForSchool(schoolId);
    const teachers = this.getTeachers(schoolId);
    return { school, principal, teachers };
  }

  public updatePrincipalCredentials(
    schoolId: string,
    data: { name?: string; email?: string; password?: string; resetMustChange?: boolean }
  ): { success: boolean; principal?: UserProfile } {
    let cleanEmail = data.email?.trim().toLowerCase();
    const domain = this.getSchoolDomain(schoolId);
    if (cleanEmail && !cleanEmail.includes('@')) {
      cleanEmail = `${cleanEmail}@${domain}`;
    }

    let updatedPrincipal: UserProfile | undefined;
    const users = this.getUsers().map((u) => {
      if (u.schoolId === schoolId && u.role === 'school_admin') {
        const finalEmail = cleanEmail || u.email;
        const updated: UserProfile = {
          ...u,
          name: data.name?.trim() || u.name,
          email: finalEmail,
          username: finalEmail,
          password: data.password ? data.password.trim() : (u.password || u.defaultPassword || 'Principal@123'),
          defaultPassword: data.password ? data.password.trim() : (u.defaultPassword || 'Principal@123'),
          mustChangePassword: data.resetMustChange !== undefined ? data.resetMustChange : u.mustChangePassword,
        };
        updatedPrincipal = updated;
        return updated;
      }
      return u;
    });

    if (!updatedPrincipal) {
      const school = this.getSchoolById(schoolId);
      if (school) {
        const initialPassword = data.password?.trim() || 'Principal@123';
        const loginId = cleanEmail || school.principalEmail || `principal@${domain}`;
        const newPrincipal: UserProfile = {
          id: `user-p-${Date.now()}`,
          name: data.name?.trim() || school.principalName || 'Principal',
          email: loginId,
          username: loginId,
          role: 'school_admin',
          schoolId: school.id,
          schoolName: school.name,
          phone: school.contact,
          active: true,
          password: initialPassword,
          defaultPassword: initialPassword,
          mustChangePassword: true,
        };
        users.push(newPrincipal);
        updatedPrincipal = newPrincipal;
      }
    }

    if (updatedPrincipal) {
      saveToStorage(STORAGE_KEYS.USERS, users);
      provisionFirebaseAuthUser(updatedPrincipal.email, updatedPrincipal.password || DEFAULT_PRINCIPAL_PASSWORD);
      syncUserToFirestore(updatedPrincipal);
      // Also update school record if name or email changed
      if (data.name || cleanEmail) {
        const newDomain = cleanEmail && cleanEmail.includes('@') ? cleanEmail.split('@')[1] : undefined;
        let updatedSchoolObj: School | undefined;
        const schools = this.getSchools().map((s) => {
          if (s.id === schoolId) {
            updatedSchoolObj = {
              ...s,
              principalName: data.name?.trim() || s.principalName,
              principalEmail: cleanEmail || s.principalEmail,
              domain: newDomain || s.domain,
            };
            return updatedSchoolObj;
          }
          return s;
        });
        saveToStorage(STORAGE_KEYS.SCHOOLS, schools);
        if (updatedSchoolObj) syncSchoolToFirestore(updatedSchoolObj);
      }
      this.logActivity(
        schoolId,
        'PRINCIPAL_CREDENTIALS_UPDATED',
        `Updated Principal credentials for ${updatedPrincipal.name} (ID: ${updatedPrincipal.email})`
      );
      this.notify();
      return { success: true, principal: updatedPrincipal };
    }
    return { success: false };
  }

  public setSchoolAccess(schoolId: string, grant: boolean, pauseReason?: string) {
    let updatedSchool: School | undefined;
    const schools = this.getSchools().map((s) => {
      if (s.id === schoolId) {
        updatedSchool = {
          ...s,
          active: grant,
          pauseReason: grant ? undefined : (pauseReason || 'Subscription payment overdue / Access paused by Asynex Group'),
          pausedAt: grant ? undefined : new Date().toISOString(),
        };
        return updatedSchool;
      }
      return s;
    });
    saveToStorage(STORAGE_KEYS.SCHOOLS, schools);
    if (updatedSchool) syncSchoolToFirestore(updatedSchool);

    // If revoked, disable or log users
    const users = this.getUsers().map((u) => {
      if (u.schoolId === schoolId && u.role !== 'asynex_admin') {
        return { ...u, active: grant };
      }
      return u;
    });
    saveToStorage(STORAGE_KEYS.USERS, users);

    this.logActivity(
      schoolId,
      grant ? 'ACCESS_GRANTED' : 'ACCESS_REVOKED',
      `Asynex Group ${grant ? 'granted full active access' : 'paused access. Reason: ' + pauseReason}`
    );
    this.notify();
  }

  public updateSchoolSubscription(
    schoolId: string,
    updates: Partial<Pick<School, 'plan' | 'startDate' | 'expiryDate' | 'paymentStatus' | 'notes'>>
  ) {
    let updatedSchool: School | undefined;
    const schools = loadFromStorage<School[]>(STORAGE_KEYS.SCHOOLS, []).map((s) => {
      if (s.id === schoolId) {
        updatedSchool = { ...s, ...updates };
        return updatedSchool;
      }
      return s;
    });
    saveToStorage(STORAGE_KEYS.SCHOOLS, schools);
    if (updatedSchool) syncSchoolToFirestore(updatedSchool);
    this.notify();
  }

  // =========================================================================
  // Institutional Invoicing & Financial Analytics (Superadmin Only)
  // =========================================================================
  public getInvoices(): BillingInvoice[] {
    return loadFromStorage<BillingInvoice[]>(STORAGE_KEYS.INVOICES, []);
  }

  public getInvoiceById(id: string): BillingInvoice | undefined {
    return this.getInvoices().find((inv) => inv.id === id);
  }

  public getSchoolInvoices(schoolId: string): BillingInvoice[] {
    return this.getInvoices().filter((inv) => inv.schoolId === schoolId);
  }

  public createInvoice(
    invoiceData: Omit<BillingInvoice, 'id' | 'createdAt'>
  ): BillingInvoice {
    const invoices = this.getInvoices();
    const newInvoice: BillingInvoice = {
      ...invoiceData,
      id: `inv-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
      createdAt: new Date().toISOString(),
    };
    invoices.unshift(newInvoice);
    saveToStorage(STORAGE_KEYS.INVOICES, invoices);
    syncInvoiceToFirestore(newInvoice);

    // Sync school payment status if status provided
    if (newInvoice.schoolId && newInvoice.status) {
      this.updateSchoolSubscription(newInvoice.schoolId, {
        paymentStatus: newInvoice.status,
      });
    }

    this.notify();
    return newInvoice;
  }

  public markInvoicePaid(
    invoiceId: string,
    paymentMethod: PaymentMethod = 'bank_transfer',
    paymentReference?: string
  ): void {
    const invoices = this.getInvoices();
    const target = invoices.find((inv) => inv.id === invoiceId);
    if (!target) return;

    target.status = 'paid';
    target.paidDate = new Date().toISOString().split('T')[0];
    target.paymentMethod = paymentMethod;
    if (paymentReference) {
      target.paymentReference = paymentReference;
    }

    saveToStorage(STORAGE_KEYS.INVOICES, invoices);
    syncInvoiceToFirestore(target);

    if (target.schoolId) {
      this.updateSchoolSubscription(target.schoolId, {
        paymentStatus: 'paid',
      });
      const school = this.getSchoolById(target.schoolId);
      if (school && !school.active && school.pauseReason?.toLowerCase().includes('payment')) {
        this.setSchoolAccess(target.schoolId, true);
      }
      this.logActivity(
        target.schoolId,
        'INVOICE_PAID',
        `Invoice ${target.invoiceNumber} (NPR ${target.totalAmount.toLocaleString()}) marked as PAID via ${paymentMethod.replace('_', ' ').toUpperCase()}`
      );
    }

    this.notify();
  }

  public updateInvoiceStatus(invoiceId: string, status: PaymentStatus): void {
    const invoices = this.getInvoices();
    const target = invoices.find((inv) => inv.id === invoiceId);
    if (!target) return;

    target.status = status;
    if (status === 'paid' && !target.paidDate) {
      target.paidDate = new Date().toISOString().split('T')[0];
    }

    saveToStorage(STORAGE_KEYS.INVOICES, invoices);
    syncInvoiceToFirestore(target);

    if (target.schoolId) {
      this.updateSchoolSubscription(target.schoolId, {
        paymentStatus: status,
      });
    }

    this.notify();
  }

  public deleteInvoice(invoiceId: string): void {
    let invoices = this.getInvoices();
    invoices = invoices.filter((inv) => inv.id !== invoiceId);
    saveToStorage(STORAGE_KEYS.INVOICES, invoices);
    deleteInvoiceFromFirestore(invoiceId);
    this.notify();
  }

  public getFinancialSummary(): FinancialSummary {
    const invoices = this.getInvoices();
    const schools = this.getSchools();

    let totalGrossARR = 0;
    let totalCollected = 0;
    let totalDue = 0;
    let totalOverdue = 0;

    let paidInvoicesCount = 0;
    let dueInvoicesCount = 0;
    let overdueInvoicesCount = 0;

    invoices.forEach((inv) => {
      const amt = Number(inv.totalAmount) || 0;
      totalGrossARR += amt;
      if (inv.status === 'paid') {
        totalCollected += amt;
        paidInvoicesCount++;
      } else if (inv.status === 'due') {
        totalDue += amt;
        dueInvoicesCount++;
      } else if (inv.status === 'overdue') {
        totalOverdue += amt;
        overdueInvoicesCount++;
      }
    });

    const mrr = Math.round(totalGrossARR / 12);
    const collectionRate = totalGrossARR > 0 ? Math.round((totalCollected / totalGrossARR) * 100) : 0;

    // Plan breakdown
    const planBreakdown = {
      basic: { count: 0, revenue: 0, price: 25000 },
      standard: { count: 0, revenue: 0, price: 50000 },
      enterprise: { count: 0, revenue: 0, price: 95000 },
    };

    schools.forEach((s) => {
      const plan = (s.plan || 'standard') as 'basic' | 'standard' | 'enterprise';
      if (planBreakdown[plan]) {
        planBreakdown[plan].count++;
        planBreakdown[plan].revenue += planBreakdown[plan].price;
      }
    });

    // Municipal breakdown
    const municipalMap: Record<string, { municipality: string; schoolCount: number; totalAmount: number; collectedAmount: number; dueAmount: number }> = {};

    schools.forEach((s) => {
      const muni = s.municipality || 'Other Municipality';
      if (!municipalMap[muni]) {
        municipalMap[muni] = {
          municipality: muni,
          schoolCount: 0,
          totalAmount: 0,
          collectedAmount: 0,
          dueAmount: 0,
        };
      }
      municipalMap[muni].schoolCount++;
    });

    invoices.forEach((inv) => {
      const school = schools.find((s) => s.id === inv.schoolId);
      const muni = school?.municipality || inv.municipality || 'Other Municipality';
      if (!municipalMap[muni]) {
        municipalMap[muni] = {
          municipality: muni,
          schoolCount: 1,
          totalAmount: 0,
          collectedAmount: 0,
          dueAmount: 0,
        };
      }
      const amt = Number(inv.totalAmount) || 0;
      municipalMap[muni].totalAmount += amt;
      if (inv.status === 'paid') {
        municipalMap[muni].collectedAmount += amt;
      } else {
        municipalMap[muni].dueAmount += amt;
      }
    });

    return {
      totalGrossARR,
      totalCollected,
      totalDue,
      totalOverdue,
      mrr,
      collectionRate,
      totalInvoicesCount: invoices.length,
      paidInvoicesCount,
      dueInvoicesCount,
      overdueInvoicesCount,
      planBreakdown,
      municipalBreakdown: Object.values(municipalMap),
    };
  }

  // =========================================================================
  // Trash / Recycle Bin & School Deletion (Superadmin Only)
  // =========================================================================

  public moveSchoolToTrash(schoolId: string, reason?: string): boolean {
    const all = loadFromStorage<School[]>(STORAGE_KEYS.SCHOOLS, []);
    const target = all.find((s) => s.id === schoolId);
    if (!target) return false;

    target.isDeleted = true;
    target.deletedAt = new Date().toISOString();
    target.deleteReason = reason || 'Moved to trash by Asynex Superadmin';
    target.active = false; // Disables access while in trash

    saveToStorage(STORAGE_KEYS.SCHOOLS, all);
    syncSchoolToFirestore(target);
    this.logActivity(
      schoolId,
      'SCHOOL_MOVED_TO_TRASH',
      `School ${target.name} was moved to Trash bin (Reason: ${target.deleteReason})`
    );
    this.notify();
    return true;
  }

  public restoreSchoolFromTrash(schoolId: string): boolean {
    const all = loadFromStorage<School[]>(STORAGE_KEYS.SCHOOLS, []);
    const target = all.find((s) => s.id === schoolId);
    if (!target) return false;

    target.isDeleted = false;
    delete target.deletedAt;
    delete target.deleteReason;
    target.active = true; // Re-enables access upon restoration

    saveToStorage(STORAGE_KEYS.SCHOOLS, all);
    syncSchoolToFirestore(target);
    this.logActivity(
      schoolId,
      'SCHOOL_RESTORED',
      `School ${target.name} was restored from Trash back to active platform status.`
    );
    this.notify();
    return true;
  }

  public permanentlyDeleteSchool(schoolId: string): boolean {
    const allSchools = loadFromStorage<School[]>(STORAGE_KEYS.SCHOOLS, []);
    const schoolToDelete = allSchools.find((s) => s.id === schoolId);
    if (!schoolToDelete) return false;

    // 1. Purge school record
    const remainingSchools = allSchools.filter((s) => s.id !== schoolId);
    saveToStorage(STORAGE_KEYS.SCHOOLS, remainingSchools);
    deleteSchoolFromFirestore(schoolId);

    // 2. Purge users of this school (keep Superadmin)
    const allUsers = this.getUsers().filter(
      (u) => !(u.schoolId === schoolId && u.role !== 'asynex_admin')
    );
    saveToStorage(STORAGE_KEYS.USERS, allUsers);

    // 3. Purge students
    const allStudents = loadFromStorage<Student[]>(STORAGE_KEYS.STUDENTS, []).filter(
      (s) => s.schoolId !== schoolId
    );
    saveToStorage(STORAGE_KEYS.STUDENTS, allStudents);

    // 4. Purge teacher assignments
    const allAssignments = loadFromStorage<TeacherAssignment[]>(STORAGE_KEYS.TEACHER_ASSIGNMENTS, []).filter(
      (a) => a.schoolId !== schoolId
    );
    saveToStorage(STORAGE_KEYS.TEACHER_ASSIGNMENTS, allAssignments);

    // 5. Purge assessments
    const allAssessments = loadFromStorage<AssessmentRecord[]>(STORAGE_KEYS.ASSESSMENTS, []).filter(
      (a) => a.schoolId !== schoolId
    );
    saveToStorage(STORAGE_KEYS.ASSESSMENTS, allAssessments);

    // 6. Purge grade bands
    const allBands = loadFromStorage<GradeBand[]>(STORAGE_KEYS.GRADE_BANDS, []).filter(
      (b) => b.schoolId !== schoolId
    );
    saveToStorage(STORAGE_KEYS.GRADE_BANDS, allBands);

    // 7. Purge announcements
    const allAnnouncements = loadFromStorage<Announcement[]>(STORAGE_KEYS.ANNOUNCEMENTS, []).filter(
      (a) => a.schoolId !== schoolId
    );
    saveToStorage(STORAGE_KEYS.ANNOUNCEMENTS, allAnnouncements);

    // 8. Purge invoices
    const allInvoices = this.getInvoices().filter((inv) => inv.schoolId !== schoolId);
    saveToStorage(STORAGE_KEYS.INVOICES, allInvoices);

    this.notify();
    return true;
  }

  public emptyTrash(): number {
    const trashed = this.getTrashedSchools();
    trashed.forEach((s) => this.permanentlyDeleteSchool(s.id));
    return trashed.length;
  }

  // =========================================================================
  // Backup & Restore Engine (Superadmin Only)
  // =========================================================================

  public exportSchoolBackup(schoolId: string): SchoolBackupData {
    const school = this.getSchoolById(schoolId, true);
    if (!school) throw new Error(`School with ID ${schoolId} not found.`);

    const users = this.getUsers().filter((u) => u.schoolId === schoolId && u.role !== 'asynex_admin');
    const students = loadFromStorage<Student[]>(STORAGE_KEYS.STUDENTS, []).filter((s) => s.schoolId === schoolId);
    const teacherAssignments = loadFromStorage<TeacherAssignment[]>(STORAGE_KEYS.TEACHER_ASSIGNMENTS, []).filter((a) => a.schoolId === schoolId);
    const assessments = loadFromStorage<AssessmentRecord[]>(STORAGE_KEYS.ASSESSMENTS, []).filter((a) => a.schoolId === schoolId);
    const gradeBands = loadFromStorage<GradeBand[]>(STORAGE_KEYS.GRADE_BANDS, []).filter((b) => b.schoolId === schoolId);
    const invoices = this.getInvoices().filter((inv) => inv.schoolId === schoolId);
    const announcements = loadFromStorage<Announcement[]>(STORAGE_KEYS.ANNOUNCEMENTS, []).filter((a) => a.schoolId === schoolId);

    return {
      version: '1.0',
      exportDate: new Date().toISOString(),
      type: 'school_backup',
      schools: [school],
      users,
      students,
      teacherAssignments,
      assessments,
      gradeBands,
      invoices,
      announcements,
    };
  }

  public exportFullSystemBackup(): SchoolBackupData {
    return {
      version: '1.0',
      exportDate: new Date().toISOString(),
      type: 'system_backup',
      schools: loadFromStorage<School[]>(STORAGE_KEYS.SCHOOLS, []),
      users: this.getUsers().filter((u) => u.role !== 'asynex_admin'),
      students: loadFromStorage<Student[]>(STORAGE_KEYS.STUDENTS, []),
      teacherAssignments: loadFromStorage<TeacherAssignment[]>(STORAGE_KEYS.TEACHER_ASSIGNMENTS, []),
      assessments: loadFromStorage<AssessmentRecord[]>(STORAGE_KEYS.ASSESSMENTS, []),
      gradeBands: loadFromStorage<GradeBand[]>(STORAGE_KEYS.GRADE_BANDS, []),
      invoices: this.getInvoices(),
      announcements: loadFromStorage<Announcement[]>(STORAGE_KEYS.ANNOUNCEMENTS, []),
    };
  }

  public importBackup(data: SchoolBackupData): { success: boolean; message: string; count: number } {
    if (!data || !data.schools || !Array.isArray(data.schools)) {
      return { success: false, message: 'Invalid backup format: missing schools array.', count: 0 };
    }

    const currentSchools = loadFromStorage<School[]>(STORAGE_KEYS.SCHOOLS, []);
    let restoredCount = 0;

    data.schools.forEach((incomingSchool) => {
      const cleanSchool: School = {
        ...incomingSchool,
        isDeleted: false,
        active: true,
      };
      delete cleanSchool.deletedAt;
      delete cleanSchool.deleteReason;

      const idx = currentSchools.findIndex((s) => s.id === cleanSchool.id);
      if (idx >= 0) {
        currentSchools[idx] = cleanSchool;
      } else {
        currentSchools.push(cleanSchool);
      }
      restoredCount++;
    });
    saveToStorage(STORAGE_KEYS.SCHOOLS, currentSchools);

    if (data.users && Array.isArray(data.users)) {
      const currentUsers = this.getUsers();
      data.users.forEach((incomingUser) => {
        if (incomingUser.role !== 'asynex_admin') {
          const uIdx = currentUsers.findIndex((u) => u.id === incomingUser.id);
          if (uIdx >= 0) {
            currentUsers[uIdx] = incomingUser;
          } else {
            currentUsers.push(incomingUser);
          }
        }
      });
      saveToStorage(STORAGE_KEYS.USERS, currentUsers);
    }

    if (data.students && Array.isArray(data.students)) {
      const currentStudents = loadFromStorage<Student[]>(STORAGE_KEYS.STUDENTS, []);
      data.students.forEach((incomingStudent) => {
        const sIdx = currentStudents.findIndex((s) => s.id === incomingStudent.id);
        if (sIdx >= 0) {
          currentStudents[sIdx] = incomingStudent;
        } else {
          currentStudents.push(incomingStudent);
        }
      });
      saveToStorage(STORAGE_KEYS.STUDENTS, currentStudents);
    }

    if (data.teacherAssignments && Array.isArray(data.teacherAssignments)) {
      const currentAssignments = loadFromStorage<TeacherAssignment[]>(STORAGE_KEYS.TEACHER_ASSIGNMENTS, []);
      data.teacherAssignments.forEach((incoming) => {
        const aIdx = currentAssignments.findIndex((a) => a.id === incoming.id);
        if (aIdx >= 0) {
          currentAssignments[aIdx] = incoming;
        } else {
          currentAssignments.push(incoming);
        }
      });
      saveToStorage(STORAGE_KEYS.TEACHER_ASSIGNMENTS, currentAssignments);
    }

    if (data.assessments && Array.isArray(data.assessments)) {
      const currentAssessments = loadFromStorage<AssessmentRecord[]>(STORAGE_KEYS.ASSESSMENTS, []);
      data.assessments.forEach((incoming) => {
        const asIdx = currentAssessments.findIndex((a) => a.id === incoming.id);
        if (asIdx >= 0) {
          currentAssessments[asIdx] = incoming;
        } else {
          currentAssessments.push(incoming);
        }
      });
      saveToStorage(STORAGE_KEYS.ASSESSMENTS, currentAssessments);
    }

    if (data.gradeBands && Array.isArray(data.gradeBands)) {
      const currentBands = loadFromStorage<GradeBand[]>(STORAGE_KEYS.GRADE_BANDS, []);
      data.gradeBands.forEach((incoming) => {
        const bIdx = currentBands.findIndex((b) => b.id === incoming.id);
        if (bIdx >= 0) {
          currentBands[bIdx] = incoming;
        } else {
          currentBands.push(incoming);
        }
      });
      saveToStorage(STORAGE_KEYS.GRADE_BANDS, currentBands);
    }

    if (data.invoices && Array.isArray(data.invoices)) {
      const currentInvoices = this.getInvoices();
      data.invoices.forEach((incoming) => {
        const iIdx = currentInvoices.findIndex((inv) => inv.id === incoming.id);
        if (iIdx >= 0) {
          currentInvoices[iIdx] = incoming;
        } else {
          currentInvoices.push(incoming);
        }
      });
      saveToStorage(STORAGE_KEYS.INVOICES, currentInvoices);
    }

    this.notify();
    return {
      success: true,
      message: `Successfully restored ${restoredCount} school(s) and all associated records from backup snapshot.`,
      count: restoredCount,
    };
  }

  public updateSchoolLogo(schoolId: string, logoUrl: string) {
    const schools = loadFromStorage<School[]>(STORAGE_KEYS.SCHOOLS, []).map((s) => {
      if (s.id === schoolId) {
        return { ...s, logoUrl };
      }
      return s;
    });
    saveToStorage(STORAGE_KEYS.SCHOOLS, schools);
    this.logActivity(schoolId, 'SCHOOL_LOGO_UPDATED', 'Updated official school logo & marksheet crest.');
    this.notify();
  }

  public updateSchoolProfile(
    schoolId: string,
    updates: {
      name?: string;
      nameEn?: string;
      nameNe?: string;
      address?: string;
      addressNe?: string;
      municipality?: string;
      municipalityNe?: string;
      district?: string;
      districtNe?: string;
      province?: string;
      provinceNe?: string;
      contact?: string;
      email?: string;
      principalName?: string;
      principalEmail?: string;
      estdYear?: string;
      schoolCode?: string;
      logoUrl?: string;
    }
  ) {
    const schools = loadFromStorage<School[]>(STORAGE_KEYS.SCHOOLS, []).map((s) => {
      if (s.id === schoolId) {
        const finalNameEn = (updates.nameEn !== undefined ? updates.nameEn : (updates.name || s.nameEn || s.name)).trim();
        const finalNameNe = (updates.nameNe !== undefined ? updates.nameNe : (s.nameNe || finalNameEn)).trim();
        return {
          ...s,
          ...updates,
          name: finalNameEn,
          nameEn: finalNameEn,
          nameNe: finalNameNe,
        };
      }
      return s;
    });
    saveToStorage(STORAGE_KEYS.SCHOOLS, schools);

    // Also update schoolName on users belonging to this school
    const updatedSchool = schools.find((s) => s.id === schoolId);
    if (updatedSchool) {
      syncSchoolToFirestore(updatedSchool);
      const users = this.getUsers().map((u) => {
        if (u.schoolId === schoolId) {
          return { ...u, schoolName: updatedSchool.name };
        }
        return u;
      });
      saveToStorage(STORAGE_KEYS.USERS, users);

      if (this.currentUser && this.currentUser.schoolId === schoolId) {
        this.currentUser = { ...this.currentUser, schoolName: updatedSchool.name };
        saveSessionToStorage(STORAGE_KEYS.CURRENT_USER, sanitizeSessionUser(this.currentUser));
      }
    }

    this.logActivity(
      schoolId,
      'SCHOOL_PROFILE_UPDATED',
      `Updated school profile: ${updates.nameEn || updates.name || schoolId} (नेपाली: ${updates.nameNe || 'N/A'})`
    );
    this.notify();
  }

  public setEditingWindow(schoolId: string, isOpen: boolean) {
    let updatedSchool: School | undefined;
    const schools = loadFromStorage<School[]>(STORAGE_KEYS.SCHOOLS, []).map((s) => {
      if (s.id === schoolId) {
        updatedSchool = { ...s, editingWindowOpen: isOpen };
        return updatedSchool;
      }
      return s;
    });
    saveToStorage(STORAGE_KEYS.SCHOOLS, schools);
    if (updatedSchool) syncSchoolToFirestore(updatedSchool);
    this.logActivity(
      schoolId,
      'EDITING_WINDOW_TOGGLED',
      `CAS Mark editing window set to ${isOpen ? 'OPEN' : 'CLOSED'} by principal.`
    );
    this.notify();
  }

  public setActiveTerm(schoolId: string, term: 1 | 2 | 3) {
    let updatedSchool: School | undefined;
    const schools = loadFromStorage<School[]>(STORAGE_KEYS.SCHOOLS, []).map((s) => {
      if (s.id === schoolId) {
        updatedSchool = { ...s, activeTerm: term };
        return updatedSchool;
      }
      return s;
    });
    saveToStorage(STORAGE_KEYS.SCHOOLS, schools);
    if (updatedSchool) syncSchoolToFirestore(updatedSchool);
    this.logActivity(
      schoolId,
      'ACTIVE_TERM_CHANGED',
      `Active evaluation terminal set to Term ${term} by principal.`
    );
    this.notify();
  }

  // Users Management
  public getUsers(): UserProfile[] {
    return loadFromStorage<UserProfile[]>(STORAGE_KEYS.USERS, []);
  }

  /**
   * Universal Login Resolver: Matches user by Email, Username, Student ID, or Phone.
   * Completely eliminates the need to create email accounts in Firebase Console!
   */
  public findUserByLoginIdentifier(identifier: string): UserProfile | undefined {
    if (!identifier) return undefined;
    const clean = identifier.trim().toLowerCase();
    const cleanDigits = identifier.replace(/[^0-9]/g, '');
    const users = this.getUsers();

    // 1. Check direct match on email or username
    let matched = users.find((u) => {
      if (u.email && u.email.trim().toLowerCase() === clean) return true;
      if (u.username && u.username.trim().toLowerCase() === clean) return true;
      if (u.studentId && u.studentId.trim().toLowerCase() === clean) return true;
      if ((u as any).studentLoginId && (u as any).studentLoginId.trim().toLowerCase() === clean) return true;
      return false;
    });

    if (matched) return matched;

    // 1b. Check match by handle/local-part before '@' (e.g. typing "ramesh.karki" or "nirab.11")
    if (!clean.includes('@')) {
      const handleMatch = users.find((u) => {
        if (u.email && u.email.includes('@')) {
          const handle = u.email.split('@')[0].trim().toLowerCase();
          if (handle === clean) return true;
        }
        return false;
      });
      if (handleMatch) return handleMatch;
    }

    // 2. Check student database records for studentLoginId
    const students = loadFromStorage<Student[]>(STORAGE_KEYS.STUDENTS, []);
    const studentMatch = students.find((s) => {
      if (s.studentLoginId && s.studentLoginId.trim().toLowerCase() === clean) return true;
      if (s.guardianEmail && s.guardianEmail.trim().toLowerCase() === clean) return true;
      return false;
    });

    if (studentMatch) {
      const stuUser = this.getStudentUser(studentMatch.id);
      if (stuUser) return stuUser;
    }

    // 3. Check phone match
    if (cleanDigits.length >= 7) {
      const normalizedQuery = cleanDigits.length > 10 && cleanDigits.startsWith('977')
        ? cleanDigits.slice(3)
        : cleanDigits;

      matched = users.find((u) => {
        if (!u.phone) return false;
        const uDigits = u.phone.replace(/[^0-9]/g, '');
        if (uDigits === cleanDigits || uDigits === normalizedQuery) return true;
        const phoneParts = u.phone.split(/[/,|;\s]+/).map((p) => {
          const d = p.replace(/[^0-9]/g, '');
          return d.length > 10 && d.startsWith('977') ? d.slice(3) : d;
        }).filter(Boolean);
        return phoneParts.includes(normalizedQuery) || phoneParts.includes(cleanDigits) || uDigits.includes(normalizedQuery);
      });
      if (matched) return matched;
    }

    return undefined;
  }

  public getTeachers(schoolId: string): UserProfile[] {
    return this.getUsers().filter((u) => u.schoolId === schoolId && u.role === 'teacher');
  }

  public addTeacher(
    schoolId: string,
    teacher: { name: string; email: string; phone?: string; defaultPassword?: string }
  ): UserProfile {
    const users = this.getUsers();
    const school = this.getSchoolById(schoolId);
    const pwd = teacher.defaultPassword?.trim() || DEFAULT_TEACHER_PASSWORD;
    const cleanLoginId = this.formatEmailForSchool(teacher.email || teacher.name, schoolId);
    const newTeacher: UserProfile = {
      id: `teacher-${Date.now()}`,
      name: teacher.name.trim(),
      email: cleanLoginId,
      username: cleanLoginId,
      phone: teacher.phone?.trim() || '+977-9841000000',
      role: 'teacher',
      schoolId,
      schoolName: school?.name,
      active: true,
      mustChangePassword: true,
      defaultPassword: pwd,
      password: pwd,
    };
    users.push(newTeacher);
    saveToStorage(STORAGE_KEYS.USERS, users);
    provisionFirebaseAuthUser(cleanLoginId, pwd);
    syncUserToFirestore(newTeacher);
    this.logActivity(
      schoolId,
      'TEACHER_ADDED',
      `Created Teacher account for ${teacher.name} (Login ID: ${cleanLoginId}) with default password.`
    );
    this.notify();
    return newTeacher;
  }

  public updateTeacherCredentials(
    teacherId: string,
    data: { name?: string; email?: string; phone?: string; password?: string; defaultPassword?: string; resetMustChange?: boolean }
  ): { success: boolean; teacher?: UserProfile } {
    let updatedTeacher: UserProfile | undefined;
    const users = this.getUsers().map((u) => {
      if (u.id === teacherId) {
        const cleanLoginId = data.email ? this.formatEmailForSchool(data.email, u.schoolId) : u.email;
        const newPwd = data.password?.trim() || data.defaultPassword?.trim() || u.password || DEFAULT_TEACHER_PASSWORD;
        const newDefPwd = data.defaultPassword?.trim() || u.defaultPassword || DEFAULT_TEACHER_PASSWORD;
        const updated: UserProfile = {
          ...u,
          name: data.name?.trim() || u.name,
          email: cleanLoginId,
          username: cleanLoginId,
          phone: data.phone !== undefined ? data.phone.trim() : u.phone,
          password: newPwd,
          defaultPassword: newDefPwd,
          mustChangePassword: data.resetMustChange !== undefined ? data.resetMustChange : u.mustChangePassword,
        };
        updatedTeacher = updated;
        return updated;
      }
      return u;
    });

    if (updatedTeacher) {
      saveToStorage(STORAGE_KEYS.USERS, users);
      provisionFirebaseAuthUser(updatedTeacher.email, updatedTeacher.password || DEFAULT_TEACHER_PASSWORD);
      syncUserToFirestore(updatedTeacher);
      this.logActivity(
        updatedTeacher.schoolId,
        'TEACHER_CREDENTIALS_UPDATED',
        `Updated credentials for Teacher ${updatedTeacher.name} (ID: ${updatedTeacher.email})`
      );
      this.notify();
      return { success: true, teacher: updatedTeacher };
    }
    return { success: false };
  }

  public deleteTeacher(teacherId: string): boolean {
    const users = this.getUsers().filter((u) => u.id !== teacherId);
    saveToStorage(STORAGE_KEYS.USERS, users);

    // Also remove any teacher assignments
    const assignments = loadFromStorage<TeacherAssignment[]>(STORAGE_KEYS.TEACHER_ASSIGNMENTS, []).filter(
      (a) => a.teacherId !== teacherId
    );
    saveToStorage(STORAGE_KEYS.TEACHER_ASSIGNMENTS, assignments);

    this.notify();
    return true;
  }

  public updateStudentCredentials(
    studentId: string,
    data: { loginId?: string; password?: string; defaultPassword?: string; resetMustChange?: boolean }
  ): { success: boolean; studentUser?: UserProfile } {
    const student = this.getStudentById(studentId);
    let targetUser = this.getStudentUser(studentId);

    const cleanLoginId = data.loginId?.trim().toLowerCase();
    const newPwd = data.password?.trim() || data.defaultPassword?.trim() || DEFAULT_STUDENT_PASSWORD;
    const newDefPwd = data.defaultPassword?.trim() || DEFAULT_STUDENT_PASSWORD;

    if (!targetUser && student) {
      targetUser = this.createStudentAccount(student.schoolId, student.id, cleanLoginId, newDefPwd);
    }

    if (targetUser) {
      const users = this.getUsers().map((u) => {
        if (u.id === targetUser!.id) {
          return {
            ...u,
            email: cleanLoginId || u.email,
            username: cleanLoginId || u.username || u.email,
            password: newPwd,
            defaultPassword: newDefPwd,
            mustChangePassword: data.resetMustChange !== undefined ? data.resetMustChange : u.mustChangePassword,
          };
        }
        return u;
      });
      saveToStorage(STORAGE_KEYS.USERS, users);

      if (cleanLoginId && student) {
        const allGlobalStudents = loadFromStorage<Student[]>(STORAGE_KEYS.STUDENTS, []).map((s) => {
          if (s.id === studentId) {
            return { ...s, studentLoginId: cleanLoginId };
          }
          return s;
        });
        saveToStorage(STORAGE_KEYS.STUDENTS, allGlobalStudents);
      }

      this.notify();
      return { success: true, studentUser: targetUser };
    }

    return { success: false };
  }

  public toggleTeacherActive(teacherId: string, active: boolean) {
    const users = this.getUsers().map((u) => {
      if (u.id === teacherId) {
        return { ...u, active };
      }
      return u;
    });
    saveToStorage(STORAGE_KEYS.USERS, users);
    this.notify();
  }

  /**
   * Reset user password to default.
   * Preserves all student marks, attendance, CAS assessments, and teacher assignments.
   */
  public resetUserPasswordToDefault(
    userId: string,
    customDefaultPassword?: string
  ): { success: boolean; defaultPassword: string; loginId: string; userName: string; role: UserRole } {
    let targetDefaultPassword = customDefaultPassword;
    let targetUser: UserProfile | undefined;

    const users = this.getUsers().map((u) => {
      if (u.id === userId) {
        targetUser = u;
        if (!targetDefaultPassword) {
          targetDefaultPassword =
            u.defaultPassword ||
            (u.role === 'school_admin'
              ? DEFAULT_PRINCIPAL_PASSWORD
              : u.role === 'teacher'
              ? DEFAULT_TEACHER_PASSWORD
              : DEFAULT_STUDENT_PASSWORD);
        }
        return {
          ...u,
          password: targetDefaultPassword,
          defaultPassword: targetDefaultPassword,
          mustChangePassword: true,
        };
      }
      return u;
    });

    if (!targetUser) {
      return { success: false, defaultPassword: '', loginId: '', userName: '', role: 'teacher' };
    }

    saveToStorage(STORAGE_KEYS.USERS, users);

    // If currentUser is being reset, update context state
    if (this.currentUser?.id === userId) {
      this.currentUser = {
        ...this.currentUser,
        password: targetDefaultPassword,
        defaultPassword: targetDefaultPassword,
        mustChangePassword: true,
      };
      saveSessionToStorage(STORAGE_KEYS.CURRENT_USER, sanitizeSessionUser(this.currentUser));
    }

    this.logActivity(
      targetUser.schoolId,
      'PASSWORD_RESET_DEFAULT',
      `School Principal reset password to default (${targetDefaultPassword}) for ${targetUser.role} ${targetUser.name} (${targetUser.email}). Must change on next login. All academic assessment records preserved.`
    );
    this.notify();

    return {
      success: true,
      defaultPassword: targetDefaultPassword!,
      loginId: targetUser.email,
      userName: targetUser.name,
      role: targetUser.role,
    };
  }

  public resetPassword(userId: string) {
    this.resetUserPasswordToDefault(userId);
  }

  public getStudentUser(studentId: string): UserProfile | undefined {
    return this.getUsers().find(
      (u) => (u.studentId === studentId || u.assignedStudentIds?.includes(studentId)) && u.role === 'student'
    );
  }

  public createStudentAccount(
    schoolId: string,
    studentId: string,
    customLoginId?: string,
    defaultPassword?: string
  ): UserProfile {
    const users = this.getUsers();
    const student = this.getStudentById(studentId);
    const school = this.getSchoolById(schoolId);
    const domain = this.getSchoolDomain(school);
    const pwd = defaultPassword || DEFAULT_STUDENT_PASSWORD;
    
    let loginEmail = customLoginId?.trim().toLowerCase();
    if (loginEmail) {
      if (!loginEmail.includes('@')) {
        loginEmail = `${loginEmail}@${domain}`;
      }
    } else if (student) {
      loginEmail = student.studentLoginId && student.studentLoginId.includes('@')
        ? student.studentLoginId
        : this.generateStudentEmail(schoolId, student.nameEn, student.rollNo);
    } else {
      loginEmail = `stu-${studentId}@${domain}`;
    }

    let studentUser = users.find(
      (u) => (u.studentId === studentId || u.assignedStudentIds?.includes(studentId)) && u.role === 'student'
    );

    if (studentUser) {
      studentUser.email = loginEmail;
      studentUser.defaultPassword = pwd;
      studentUser.password = pwd;
      studentUser.mustChangePassword = true;
      studentUser.active = true;
    } else {
      studentUser = {
        id: `user-stu-${studentId}`,
        name: student?.nameEn || 'Student',
        email: loginEmail,
        role: 'student',
        schoolId,
        schoolName: school?.name,
        active: true,
        mustChangePassword: true,
        defaultPassword: pwd,
        password: pwd,
        studentId,
        assignedStudentIds: [studentId],
      };
      users.push(studentUser);
    }

    saveToStorage(STORAGE_KEYS.USERS, users);

    // Save studentLoginId and studentUserId on student without altering any assessment records
    if (student) {
      const allGlobalStudents = loadFromStorage<Student[]>(STORAGE_KEYS.STUDENTS, []).map((s) => {
        if (s.id === studentId) {
          return { ...s, studentLoginId: loginEmail, studentUserId: studentUser!.id };
        }
        return s;
      });
      saveToStorage(STORAGE_KEYS.STUDENTS, allGlobalStudents);
    }

    this.logActivity(
      schoolId,
      'STUDENT_LOGIN_CREATED',
      `Created login ID (${loginEmail}) for student ${student?.nameEn || studentId} with default password.`
    );
    this.notify();
    return studentUser;
  }

  public ensureStudentUser(student: Student, defaultPassword?: string): UserProfile {
    const existing = this.getStudentUser(student.id);
    if (existing) return existing;
    return this.createStudentAccount(student.schoolId, student.id, student.studentLoginId, defaultPassword);
  }

  // Teacher Assignments (strictly class + subject pairs)
  public getTeacherAssignments(schoolId: string): TeacherAssignment[] {
    return loadFromStorage<TeacherAssignment[]>(STORAGE_KEYS.TEACHER_ASSIGNMENTS, []).filter(
      (a) => a.schoolId === schoolId
    );
  }

  public assignTeacher(assignment: Omit<TeacherAssignment, 'id'>): TeacherAssignment {
    const all = loadFromStorage<TeacherAssignment[]>(STORAGE_KEYS.TEACHER_ASSIGNMENTS, []);
    const newAssign: TeacherAssignment = {
      ...assignment,
      id: `assign-${Date.now()}`,
    };
    all.push(newAssign);
    saveToStorage(STORAGE_KEYS.TEACHER_ASSIGNMENTS, all);
    syncSchoolSubdocToFirestore(assignment.schoolId, 'teacherAssignments', newAssign.id, newAssign);
    this.logActivity(
      assignment.schoolId,
      'TEACHER_ASSIGNED',
      `Assigned ${assignment.teacherName} to Grade ${assignment.grade} ${assignment.section} (${assignment.subject})`
    );
    this.notify();
    return newAssign;
  }

  public removeTeacherAssignment(id: string) {
    const all = loadFromStorage<TeacherAssignment[]>(STORAGE_KEYS.TEACHER_ASSIGNMENTS, []);
    const target = all.find((a) => a.id === id);
    const filtered = all.filter((a) => a.id !== id);
    saveToStorage(STORAGE_KEYS.TEACHER_ASSIGNMENTS, filtered);
    if (target) {
      deleteSchoolSubdocFromFirestore(target.schoolId, 'teacherAssignments', id);
    }
    this.notify();
  }

  // Students Management
  public getStudents(schoolId: string): Student[] {
    return loadFromStorage<Student[]>(STORAGE_KEYS.STUDENTS, []).filter(
      (s) => s.schoolId === schoolId
    );
  }

  public getStudentById(studentId: string): Student | undefined {
    const all = loadFromStorage<Student[]>(STORAGE_KEYS.STUDENTS, []);
    return all.find((s) => s.id === studentId);
  }

  public addStudent(studentData: Omit<Student, 'id' | 'active'>): Student {
    const all = loadFromStorage<Student[]>(STORAGE_KEYS.STUDENTS, []);
    const domain = this.getSchoolDomain(studentData.schoolId);

    let studentLoginId = studentData.studentLoginId?.trim().toLowerCase();
    if (studentLoginId) {
      if (!studentLoginId.includes('@')) {
        studentLoginId = `${studentLoginId}@${domain}`;
      }
    } else {
      studentLoginId = this.generateStudentEmail(studentData.schoolId, studentData.nameEn, studentData.rollNo);
    }

    let guardianEmail = studentData.guardianEmail?.trim().toLowerCase();
    if (!guardianEmail || !guardianEmail.includes('@')) {
      guardianEmail = `guardian.${studentLoginId}`;
    }

    const newStudent: Student = {
      ...studentData,
      id: `stu-${Date.now()}`,
      studentLoginId,
      guardianEmail,
      active: true,
    };
    all.push(newStudent);
    saveToStorage(STORAGE_KEYS.STUDENTS, all);
    syncSchoolSubdocToFirestore(studentData.schoolId, 'students', newStudent.id, newStudent);

    // Auto-create/link guardian user account if guardian email exists
    if (newStudent.guardianEmail) {
      this.ensureGuardianUser(newStudent);
    }
    // Auto-create student login account with default password
    this.ensureStudentUser(newStudent);

    this.logActivity(
      studentData.schoolId,
      'STUDENT_ADDED',
      `Enrolled student ${studentData.nameEn} (Roll ${studentData.rollNo}, Grade ${studentData.grade}) with student login ID: ${studentLoginId}`
    );
    this.notify();
    return newStudent;
  }

  public bulkImportStudents(schoolId: string, studentsList: Omit<Student, 'id' | 'schoolId' | 'active'>[]): { successCount: number; errors: string[] } {
    const errors: string[] = [];
    const all = loadFromStorage<Student[]>(STORAGE_KEYS.STUDENTS, []);
    const domain = this.getSchoolDomain(schoolId);
    let successCount = 0;

    studentsList.forEach((item, index) => {
      const rowNum = index + 2; // Accounting for CSV header
      if (!item.nameEn || item.nameEn.trim() === '') {
        errors.push(`Row ${rowNum}: Student English Name is required.`);
        return;
      }
      if (!item.rollNo || isNaN(Number(item.rollNo))) {
        errors.push(`Row ${rowNum}: Valid Roll Number is required.`);
        return;
      }
      if (!item.grade || item.grade < 1 || item.grade > 5) {
        errors.push(`Row ${rowNum}: Grade must be between 1 and 5.`);
        return;
      }

      const studentLogin = item.studentLoginId && item.studentLoginId.includes('@')
        ? item.studentLoginId.trim().toLowerCase()
        : this.generateStudentEmail(schoolId, item.nameEn, item.rollNo);

      const guardianEmail = item.guardianEmail && item.guardianEmail.includes('@')
        ? item.guardianEmail.trim().toLowerCase()
        : `guardian.${studentLogin}`;

      const newStudent: Student = {
        ...item,
        id: `stu-${Date.now()}-${index}`,
        schoolId,
        studentLoginId: studentLogin,
        guardianEmail,
        active: true,
      };
      all.push(newStudent);
      syncSchoolSubdocToFirestore(schoolId, 'students', newStudent.id, newStudent);
      if (newStudent.guardianEmail) {
        this.ensureGuardianUser(newStudent);
      }
      this.ensureStudentUser(newStudent);
      successCount++;
    });

    saveToStorage(STORAGE_KEYS.STUDENTS, all);
    this.logActivity(
      schoolId,
      'STUDENTS_BULK_IMPORTED',
      `Imported ${successCount} students via CSV with @${domain} institutional accounts`
    );
    this.notify();
    return { successCount, errors };
  }

  private ensureGuardianUser(student: Student) {
    const users = this.getUsers();
    let guardian = users.find((u) => u.email.toLowerCase() === student.guardianEmail.toLowerCase());
    if (guardian) {
      if (!guardian.assignedStudentIds?.includes(student.id)) {
        guardian.assignedStudentIds = [...(guardian.assignedStudentIds || []), student.id];
      }
    } else {
      guardian = {
        id: `user-p-${Date.now()}`,
        name: student.guardianName || `${student.nameEn}'s Guardian`,
        email: student.guardianEmail,
        phone: student.guardianPhone,
        role: 'parent',
        schoolId: student.schoolId,
        active: true,
        mustChangePassword: true,
        assignedStudentIds: [student.id],
      };
      users.push(guardian);
    }
    saveToStorage(STORAGE_KEYS.USERS, users);
  }

  // SUBJECT MANAGEMENT (Managed by Asynex Superadmin)
  public getSubjects(): string[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.SUBJECTS);
      if (raw === null) {
        const syllabusSubjects = this.getSyllabusVersions().map((s) => s.subject);
        const initial = Array.from(new Set([...DEFAULT_SUBJECTS, ...syllabusSubjects])).filter(Boolean);
        saveToStorage(STORAGE_KEYS.SUBJECTS, initial);
        return initial;
      }
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return Array.from(new Set(parsed.map((s) => String(s).trim()).filter(Boolean)));
      }
    } catch (e) {
      console.error('Error loading subjects:', e);
    }
    return [...DEFAULT_SUBJECTS];
  }

  public addSubject(name: string): boolean {
    const trimmed = name.trim();
    if (!trimmed) return false;
    const current = this.getSubjects();
    if (current.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      return false; // already exists
    }
    const updated = [...current, trimmed];
    saveToStorage(STORAGE_KEYS.SUBJECTS, updated);
    this.notify();
    return true;
  }

  public deleteSubject(name: string, removeSyllabi = true): boolean {
    const targetLower = name.trim().toLowerCase();
    if (!targetLower) return false;

    const current = this.getSubjects();
    const updated = current.filter((s) => s.toLowerCase() !== targetLower);
    const changedSubjects = updated.length !== current.length;

    let changedSyllabi = false;
    if (removeSyllabi) {
      const allVersions = this.getSyllabusVersions();
      const filteredVersions = allVersions.filter((v) => v.subject.toLowerCase() !== targetLower);
      if (filteredVersions.length !== allVersions.length) {
        saveToStorage(STORAGE_KEYS.SYLLABUS_VERSIONS, filteredVersions);
        changedSyllabi = true;
      }
    }

    if (!changedSubjects && !changedSyllabi) return false;
    if (changedSubjects) {
      saveToStorage(STORAGE_KEYS.SUBJECTS, updated);
    }
    this.notify();
    return true;
  }

  public deleteSyllabusVersion(versionId: string): boolean {
    const allVersions = this.getSyllabusVersions();
    const filtered = allVersions.filter((v) => v.id !== versionId);
    if (filtered.length === allVersions.length) return false;
    saveToStorage(STORAGE_KEYS.SYLLABUS_VERSIONS, filtered);
    this.notify();
    return true;
  }

  // SYLLABUS STUDIO (Managed by Asynex Group)
  public getSyllabusVersions(): SyllabusVersion[] {
    return loadFromStorage<SyllabusVersion[]>(STORAGE_KEYS.SYLLABUS_VERSIONS, []);
  }

  public getPublishedSyllabus(grade: number, subject: string): SyllabusVersion | undefined {
    const existing = this.getSyllabusVersions().find(
      (v) => v.grade === grade && v.subject.toLowerCase() === subject.toLowerCase() && v.status === 'published'
    );
    if (existing) return existing;

    // Auto-generate standardized CDC Primary CAS syllabus for any Grade 1–5 & Subject
    // so teachers can immediately enter marks even before custom Syllabus Studio edits.
    if (!grade || !subject) return undefined;
    const slug = subject.toLowerCase().replace(/[^a-z0-9]/g, '-');
    const sylId = `syl-auto-g${grade}-${slug}`;
    const generated: SyllabusVersion = {
      id: sylId,
      grade,
      subject,
      academicYearBs: 2081,
      version: '1.0',
      status: 'published',
      verified: true,
      publishedAt: '2081-01-01',
      chapters: [
        {
          id: `${sylId}-ch-1`,
          syllabusVersionId: sylId,
          grade,
          subject,
          nameEn: 'First Terminal Unit (Classwork & Core Skills)',
          nameNe: 'प्रथम त्रैमासिक एकाइ (कक्षाकार्य तथा मूल सिकाइ)',
          order: 1,
          term: 1,
          source: `CDC Primary Grade ${grade} Framework`,
          indicators: [
            {
              id: `${sylId}-ind-1-1`,
              chapterId: `${sylId}-ch-1`,
              nameEn: 'Understanding Core Concepts & Exercises',
              nameNe: 'आधारभूत अवधारणा बुझाइ तथा अभ्यास कार्य',
              order: 1,
              ratingScale: '1-4: Below Basic, Basic, Proficient, Advanced',
              maxScore: 4,
              weight: 1,
              assessmentMethodSuggestions: ['written', 'observation'],
              verified: true,
            },
            {
              id: `${sylId}-ind-1-2`,
              chapterId: `${sylId}-ch-1`,
              nameEn: 'Class Participation, Oral & Homework',
              nameNe: 'कक्षा सहभागिता, मौखिक र गृहकार्य',
              order: 2,
              ratingScale: '1-4: Below Basic, Basic, Proficient, Advanced',
              maxScore: 4,
              weight: 1,
              assessmentMethodSuggestions: ['oral', 'observation'],
              verified: true,
            },
          ],
        },
        {
          id: `${sylId}-ch-2`,
          syllabusVersionId: sylId,
          grade,
          subject,
          nameEn: 'Second Terminal Unit (Application & Project)',
          nameNe: 'दोस्रो त्रैमासिक एकाइ (प्रयोग र परियोजना कार्य)',
          order: 2,
          term: 2,
          source: `CDC Primary Grade ${grade} Framework`,
          indicators: [
            {
              id: `${sylId}-ind-2-1`,
              chapterId: `${sylId}-ch-2`,
              nameEn: 'Practical Application & Problem Solving',
              nameNe: 'व्यावहारिक प्रयोग तथा समस्या समाधान',
              order: 1,
              ratingScale: '1-4: Below Basic, Basic, Proficient, Advanced',
              maxScore: 4,
              weight: 1,
              assessmentMethodSuggestions: ['project', 'written'],
              verified: true,
            },
            {
              id: `${sylId}-ind-2-2`,
              chapterId: `${sylId}-ch-2`,
              nameEn: 'Portfolio, Neatness & Attendance',
              nameNe: 'कार्यसञ्चयिका (Portfolio), सफाइ र नियमितता',
              order: 2,
              ratingScale: '1-4: Below Basic, Basic, Proficient, Advanced',
              maxScore: 4,
              weight: 1,
              assessmentMethodSuggestions: ['portfolio', 'observation'],
              verified: true,
            },
          ],
        },
        {
          id: `${sylId}-ch-3`,
          syllabusVersionId: sylId,
          grade,
          subject,
          nameEn: 'Third Terminal Unit (Annual Competency Review)',
          nameNe: 'तेस्रो त्रैमासिक / वार्षिक सक्षमता मूल्याङ्कन',
          order: 3,
          term: 3,
          source: `CDC Primary Grade ${grade} Framework`,
          indicators: [
            {
              id: `${sylId}-ind-3-1`,
              chapterId: `${sylId}-ch-3`,
              nameEn: 'Annual Learning Competency Mastery',
              nameNe: 'वार्षिक सिकाइ उपलब्धि तथा दक्षता',
              order: 1,
              ratingScale: '1-4: Below Basic, Basic, Proficient, Advanced',
              maxScore: 4,
              weight: 1,
              assessmentMethodSuggestions: ['written', 'oral', 'project'],
              verified: true,
            },
          ],
        },
      ],
    };

    // Persist generated syllabus so any added indicators or report card lookups stay consistent
    this.saveSyllabusVersion(generated);
    return generated;
  }

  public addQuickIndicator(
    grade: number,
    subject: string,
    chapterId: string,
    nameEn: string,
    nameNe?: string
  ): SyllabusIndicator | null {
    const syl = this.getPublishedSyllabus(grade, subject);
    if (!syl) return null;
    const updatedChapters = syl.chapters.map((ch) => {
      if (ch.id === chapterId) {
        const newInd: SyllabusIndicator = {
          id: `ind-custom-${Date.now()}`,
          chapterId,
          nameEn: nameEn.trim(),
          nameNe: (nameNe || nameEn).trim(),
          order: ch.indicators.length + 1,
          ratingScale: '1-4: Below Basic, Basic, Proficient, Advanced',
          maxScore: 4,
          weight: 1,
          assessmentMethodSuggestions: ['written', 'observation'],
          verified: true,
        };
        return { ...ch, indicators: [...ch.indicators, newInd] };
      }
      return ch;
    });
    const updatedSyl: SyllabusVersion = { ...syl, chapters: updatedChapters };
    this.saveSyllabusVersion(updatedSyl);
    const ch = updatedChapters.find((c) => c.id === chapterId);
    return ch?.indicators[ch.indicators.length - 1] || null;
  }

  public deleteAssessment(studentId: string, indicatorId: string) {
    const schoolId = this.getEffectiveSchoolId();
    const all = loadFromStorage<AssessmentRecord[]>(STORAGE_KEYS.ASSESSMENTS, []);
    const target = all.find(
      (a) => a.schoolId === schoolId && a.studentId === studentId && a.indicatorId === indicatorId
    );
    if (!target) return;
    const filtered = all.filter((a) => a.id !== target.id);
    saveToStorage(STORAGE_KEYS.ASSESSMENTS, filtered);
    deleteSchoolSubdocFromFirestore(schoolId, 'assessments', target.id);
    this.notify();
  }

  public saveSyllabusVersion(version: SyllabusVersion) {
    const all = this.getSyllabusVersions();
    const index = all.findIndex((v) => v.id === version.id);
    if (index >= 0) {
      all[index] = version;
    } else {
      all.push(version);
    }
    saveToStorage(STORAGE_KEYS.SYLLABUS_VERSIONS, all);
    const subj = version.subject?.trim();
    if (subj) {
      const currentSubjects = this.getSubjects();
      if (!currentSubjects.some((s) => s.toLowerCase() === subj.toLowerCase())) {
        saveToStorage(STORAGE_KEYS.SUBJECTS, [...currentSubjects, subj]);
      }
    }
    this.notify();
  }

  public publishSyllabusVersion(versionId: string) {
    const all = this.getSyllabusVersions();
    const v = all.find((x) => x.id === versionId);
    if (!v) return;

    v.status = 'published';
    v.publishedAt = new Date().toISOString();
    saveToStorage(STORAGE_KEYS.SYLLABUS_VERSIONS, all);

    // Push notification to all active schools & principals
    const schools = this.getSchools().filter((s) => s.active);
    schools.forEach((s) => {
      this.sendAnnouncement({
        schoolId: s.id,
        title: `Syllabus updated for Grade ${v.grade} ${v.subject}`,
        message: `Asynex Group has published syllabus version ${v.version} for Grade ${v.grade} ${v.subject} (${v.academicYearBs} BS). Teachers can now record CAS marks based on updated CDC learning indicators.`,
        target: 'all',
        sentBy: 'Asynex Syllabus Studio',
      });
    });

    this.notify();
  }

  public verifySyllabusVersion(versionId: string, verifierName: string) {
    const all = this.getSyllabusVersions();
    const v = all.find((x) => x.id === versionId);
    if (!v) return;

    v.verified = true;
    v.verifiedBy = verifierName;
    v.verifiedAt = new Date().toISOString();
    v.chapters.forEach((c) => {
      c.indicators.forEach((i) => {
        i.verified = true;
        i.verifiedBy = verifierName;
        i.verifiedAt = new Date().toISOString();
      });
    });

    saveToStorage(STORAGE_KEYS.SYLLABUS_VERSIONS, all);
    this.notify();
  }

  public duplicateSyllabusToGrade(sourceVersionId: string, targetGrade: number): SyllabusVersion | null {
    const source = this.getSyllabusVersions().find((v) => v.id === sourceVersionId);
    if (!source) return null;

    const newId = `syl-g${targetGrade}-${source.subject.toLowerCase().replace(/\s+/g, '-')}-${source.academicYearBs}`;
    const newChapters: SyllabusChapter[] = source.chapters.map((ch, chIdx) => {
      const chId = `ch-g${targetGrade}-${chIdx + 1}`;
      return {
        ...ch,
        id: chId,
        grade: targetGrade,
        syllabusVersionId: newId,
        indicators: ch.indicators.map((ind, indIdx) => ({
          ...ind,
          id: `ind-g${targetGrade}-${chIdx + 1}-${indIdx + 1}`,
          chapterId: chId,
          verified: false,
          verifiedBy: undefined,
          verifiedAt: undefined,
        })),
      };
    });

    const duplicatedVersion: SyllabusVersion = {
      ...source,
      id: newId,
      grade: targetGrade,
      version: '1.0',
      status: 'draft',
      verified: false,
      verifiedBy: undefined,
      verifiedAt: undefined,
      publishedAt: undefined,
      chapters: newChapters,
    };

    this.saveSyllabusVersion(duplicatedVersion);
    return duplicatedVersion;
  }

  // School Chapter Visibility (Principal can hide chapters their school doesn't teach)
  public getHiddenChapters(schoolId: string): string[] {
    const map = loadFromStorage<Record<string, string[]>>(STORAGE_KEYS.HIDDEN_CHAPTERS, {});
    return map[schoolId] || [];
  }

  public toggleChapterVisibility(schoolId: string, chapterId: string, hide: boolean) {
    const map = loadFromStorage<Record<string, string[]>>(STORAGE_KEYS.HIDDEN_CHAPTERS, {});
    const list = new Set(map[schoolId] || []);
    if (hide) {
      list.add(chapterId);
    } else {
      list.delete(chapterId);
    }
    map[schoolId] = Array.from(list);
    saveToStorage(STORAGE_KEYS.HIDDEN_CHAPTERS, map);
    this.notify();
  }

  // Syllabus Coverage Tracking (Teachers mark chapter as taught)
  public getChapterCoverage(schoolId: string): ChapterCoverage[] {
    return loadFromStorage<ChapterCoverage[]>(STORAGE_KEYS.CHAPTER_COVERAGE, []);
  }

  public toggleChapterTaught(chapterId: string, grade: number, subject: string, section: string, isTaught: boolean, teacherName: string) {
    const all = this.getChapterCoverage(this.getEffectiveSchoolId());
    const existingIndex = all.findIndex(
      (c) => c.chapterId === chapterId && c.grade === grade && c.subject === subject && c.section === section
    );

    const now = new Date().toISOString().split('T')[0];
    if (existingIndex >= 0) {
      all[existingIndex] = {
        ...all[existingIndex],
        isTaught,
        taughtDate: isTaught ? now : undefined,
        taughtBy: isTaught ? teacherName : undefined,
      };
    } else {
      all.push({
        chapterId,
        grade,
        subject,
        section,
        isTaught,
        taughtDate: isTaught ? now : undefined,
        taughtBy: isTaught ? teacherName : undefined,
      });
    }

    saveToStorage(STORAGE_KEYS.CHAPTER_COVERAGE, all);
    this.notify();
  }

  // Assessments & CAS Marking Engine
  public getAssessments(schoolId: string): AssessmentRecord[] {
    return loadFromStorage<AssessmentRecord[]>(STORAGE_KEYS.ASSESSMENTS, []).filter(
      (a) => a.schoolId === schoolId
    );
  }

  public getAssessmentsForStudent(studentId: string): AssessmentRecord[] {
    const schoolId = this.getEffectiveSchoolId();
    return this.getAssessments(schoolId).filter((a) => a.studentId === studentId);
  }

  public saveAssessment(
    recordData: {
      studentId: string;
      indicatorId: string;
      chapterId: string;
      grade: number;
      subject: string;
      term: 1 | 2 | 3;
      syllabusVersion: string;
      rating: AssessmentRating;
      method?: AssessmentMethod;
      note?: string;
      date?: string;
      enteredBy: string;
    }
  ): AssessmentRecord {
    const schoolId = this.getEffectiveSchoolId();
    const school = this.getSchoolById(schoolId);

    // Enforce editing window check
    if (school && school.editingWindowOpen === false) {
      throw new Error('Mark editing window is closed by the principal.');
    }

    const all = loadFromStorage<AssessmentRecord[]>(STORAGE_KEYS.ASSESSMENTS, []);
    const existingIndex = all.findIndex(
      (a) =>
        a.schoolId === schoolId &&
        a.studentId === recordData.studentId &&
        a.indicatorId === recordData.indicatorId
    );

    const now = new Date().toISOString().replace('T', ' ').substring(0, 16);
    let record: AssessmentRecord;

    if (existingIndex >= 0) {
      const prev = all[existingIndex];
      const history = prev.history || [];
      if (prev.rating !== recordData.rating) {
        history.push({
          rating: prev.rating,
          updatedBy: prev.enteredBy,
          updatedAt: prev.updatedAt,
          note: prev.note,
        });
      }

      record = {
        ...prev,
        ...recordData,
        schoolId,
        date: recordData.date || prev.date,
        method: recordData.method || prev.method,
        updatedAt: now,
        history,
      };
      all[existingIndex] = record;
    } else {
      record = {
        id: `rec-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        schoolId,
        studentId: recordData.studentId,
        indicatorId: recordData.indicatorId,
        chapterId: recordData.chapterId,
        grade: recordData.grade,
        subject: recordData.subject,
        term: recordData.term,
        syllabusVersion: recordData.syllabusVersion,
        rating: recordData.rating,
        date: recordData.date || new Date().toISOString().split('T')[0],
        method: recordData.method || 'written',
        note: recordData.note || '',
        enteredBy: recordData.enteredBy,
        updatedAt: now,
      };
      all.push(record);
    }

    saveToStorage(STORAGE_KEYS.ASSESSMENTS, all);
    syncSchoolSubdocToFirestore(schoolId, 'assessments', record.id, record);
    this.logActivity(
      schoolId,
      'CAS_MARK_RECORDED',
      `Teacher ${recordData.enteredBy} marked Level ${recordData.rating} for student ${recordData.studentId}`
    );
    this.notify();
    return record;
  }

  // Record Remedial Intervention
  // Rule: Remedial rating REPLACES original rating in calculations. Keep original in history.
  public recordRemedialAssessment(
    assessmentId: string,
    remedialRating: AssessmentRating,
    remedialNote: string,
    teacherName: string
  ): AssessmentRecord | null {
    const schoolId = this.getEffectiveSchoolId();
    const all = loadFromStorage<AssessmentRecord[]>(STORAGE_KEYS.ASSESSMENTS, []);
    const index = all.findIndex((a) => a.id === assessmentId && a.schoolId === schoolId);

    if (index === -1) return null;

    const prev = all[index];
    const history = prev.history || [];
    history.push({
      rating: prev.rating,
      updatedBy: prev.enteredBy,
      updatedAt: prev.updatedAt,
      note: `Original score before remedial: ${prev.rating}`,
    });

    const now = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const updated: AssessmentRecord = {
      ...prev,
      remedialRating,
      remedialNote,
      remedialDate: now,
      updatedAt: now,
      history,
    };

    all[index] = updated;
    saveToStorage(STORAGE_KEYS.ASSESSMENTS, all);
    syncSchoolSubdocToFirestore(schoolId, 'assessments', updated.id, updated);
    this.logActivity(
      schoolId,
      'REMEDIAL_RECORDED',
      `Teacher ${teacherName} entered remedial re-assessment Level ${remedialRating}. Replaced original score ${prev.rating}.`
    );
    this.notify();
    return updated;
  }

  // Grade Bands
  public getGradeBands(schoolId?: string): GradeBand[] {
    const targetSchoolId = schoolId || this.getEffectiveSchoolId();
    const all = loadFromStorage<GradeBand[]>(STORAGE_KEYS.GRADE_BANDS, []);
    const forSchool = all.filter((b) => b.schoolId === targetSchoolId);
    return forSchool.length > 0 ? forSchool : SEED_GRADE_BANDS;
  }

  public saveGradeBands(schoolId: string, bands: GradeBand[]) {
    const all = loadFromStorage<GradeBand[]>(STORAGE_KEYS.GRADE_BANDS, []);
    const filtered = all.filter((b) => b.schoolId !== schoolId);
    saveToStorage(STORAGE_KEYS.GRADE_BANDS, [...filtered, ...bands]);
    this.logActivity(schoolId, 'GRADE_BANDS_UPDATED', 'Updated school custom CAS percentage grade bands');
    this.notify();
  }

  // Announcements & Push Notifications
  public getAnnouncements(schoolId: string): Announcement[] {
    return loadFromStorage<Announcement[]>(STORAGE_KEYS.ANNOUNCEMENTS, []).filter(
      (a) => a.schoolId === schoolId
    );
  }

  public sendAnnouncement(announcementData: Omit<Announcement, 'id' | 'sentAt'>): Announcement {
    const all = loadFromStorage<Announcement[]>(STORAGE_KEYS.ANNOUNCEMENTS, []);
    const newAnn: Announcement = {
      ...announcementData,
      id: `ann-${Date.now()}`,
      sentAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      readBy: [],
    };
    all.unshift(newAnn);
    saveToStorage(STORAGE_KEYS.ANNOUNCEMENTS, all);

    this.logActivity(
      announcementData.schoolId,
      'ANNOUNCEMENT_SENT',
      `Sent push announcement: "${announcementData.title}" to target: ${announcementData.target}`
    );
    this.notify();
    return newAnn;
  }

  // Messages (Parent <-> Principal)
  public getMessages(schoolId: string): MessageThread[] {
    return loadFromStorage<MessageThread[]>(STORAGE_KEYS.MESSAGES, []).filter(
      (m) => m.schoolId === schoolId
    );
  }

  public sendMessage(
    schoolId: string,
    studentId: string,
    studentName: string,
    guardianId: string,
    guardianName: string,
    subject: string,
    text: string,
    senderRole: 'parent' | 'school_admin'
  ): MessageThread {
    const all = loadFromStorage<MessageThread[]>(STORAGE_KEYS.MESSAGES, []);
    const now = new Date().toISOString().replace('T', ' ').substring(0, 16);

    let thread = all.find(
      (t) => t.schoolId === schoolId && t.studentId === studentId && t.subject === subject
    );

    if (thread) {
      thread.messages.push({
        id: `m-${Date.now()}`,
        senderId: guardianId,
        senderRole,
        senderName: guardianName,
        text,
        timestamp: now,
      });
      thread.lastUpdated = now;
    } else {
      thread = {
        id: `msg-${Date.now()}`,
        schoolId,
        studentId,
        studentName,
        guardianId,
        guardianName,
        subject,
        status: 'open',
        lastUpdated: now,
        messages: [
          {
            id: `m-${Date.now()}`,
            senderId: guardianId,
            senderRole,
            senderName: guardianName,
            text,
            timestamp: now,
          },
        ],
      };
      all.unshift(thread);
    }

    saveToStorage(STORAGE_KEYS.MESSAGES, all);
    this.notify();
    return thread;
  }

  // Activity Logs & Audit Trail
  public getActivityLogs(schoolId: string): ActivityLog[] {
    return loadFromStorage<ActivityLog[]>(STORAGE_KEYS.ACTIVITY_LOGS, []).filter(
      (l) => l.schoolId === schoolId
    );
  }

  public logActivity(schoolId: string, action: string, details: string) {
    const all = loadFromStorage<ActivityLog[]>(STORAGE_KEYS.ACTIVITY_LOGS, []);
    const newLog: ActivityLog = {
      id: `log-${Date.now()}`,
      schoolId,
      userId: this.currentUser?.id || 'system',
      userName: this.currentUser?.name || 'System Worker',
      userRole: this.currentUser?.role || 'asynex_admin',
      action,
      details,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
    };
    all.unshift(newLog);
    saveToStorage(STORAGE_KEYS.ACTIVITY_LOGS, all);
  }

  // Technical Support Access Logs
  public getSupportLogs(): SupportAccessLog[] {
    return loadFromStorage<SupportAccessLog[]>(STORAGE_KEYS.SUPPORT_LOGS, []);
  }

  public logSupportAccess(schoolId: string, schoolName: string, action: string, reason: string) {
    const all = this.getSupportLogs();
    const newLog: SupportAccessLog = {
      id: `sup-${Date.now()}`,
      asynexAdminId: this.currentUser?.id || 'admin',
      asynexAdminName: this.currentUser?.name || 'Asynex Support Staff',
      schoolId,
      schoolName,
      action,
      reason,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
    };
    all.unshift(newLog);
    saveToStorage(STORAGE_KEYS.SUPPORT_LOGS, all);
  }

  // Contact & Demo Inquiries
  public getContactMessages(): ContactMessage[] {
    return loadFromStorage<ContactMessage[]>(STORAGE_KEYS.CONTACT_MESSAGES, []);
  }

  public addContactMessage(data: {
    schoolName: string;
    contactPerson: string;
    phone: string;
    email?: string;
    province: string;
    municipality: string;
    studentCount?: string;
    message?: string;
    status?: ContactMessage['status'];
    notes?: string;
  }): ContactMessage {
    const all = this.getContactMessages();
    const now = new Date();
    const timeStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const newMsg: ContactMessage = {
      id: `inq-${Date.now()}`,
      schoolName: data.schoolName.trim(),
      contactPerson: data.contactPerson.trim(),
      phone: data.phone.trim(),
      email: data.email ? data.email.trim() : undefined,
      province: data.province,
      municipality: data.municipality.trim(),
      studentCount: data.studentCount,
      message: data.message ? data.message.trim() : undefined,
      createdAt: timeStr,
      status: data.status || 'new',
      notes: data.notes || '',
    };
    all.unshift(newMsg);
    saveToStorage(STORAGE_KEYS.CONTACT_MESSAGES, all);
    this.notify();
    return newMsg;
  }

  public updateContactMessageStatus(id: string, status: ContactMessage['status'], notes?: string): void {
    const all = this.getContactMessages();
    const idx = all.findIndex((m) => m.id === id);
    if (idx !== -1) {
      all[idx].status = status;
      if (notes !== undefined) {
        all[idx].notes = notes;
      }
      saveToStorage(STORAGE_KEYS.CONTACT_MESSAGES, all);
      updateDemoRequestInFirestore(id, { status, ...(notes !== undefined ? { notes } : {}) });
      this.notify();
    }
  }

  public deleteContactMessage(id: string): void {
    const all = this.getContactMessages().filter((m) => m.id !== id);
    saveToStorage(STORAGE_KEYS.CONTACT_MESSAGES, all);
    deleteDemoRequestFromFirestore(id);
    this.notify();
  }

  /**
   * Pull live data from Firestore and merge into local store so Superadmin,
   * Principals, and Teachers see real-time synced records across devices.
   */
  public async syncFromCloud(): Promise<void> {
    if (!this.currentUser) return;

    const mergeById = <T extends { id: string }>(localList: T[], remoteList: T[]): T[] => {
      const map = new Map<string, T>();
      localList.forEach((item) => map.set(item.id, item));
      remoteList.forEach((item) => map.set(item.id, { ...map.get(item.id), ...item }));
      return Array.from(map.values());
    };

    try {
      if (this.currentUser.role === 'asynex_admin' && this.currentUser.email?.toLowerCase() === OFFICIAL_SUPERADMIN_EMAIL) {
        const [{ schools, invoices }, demoRequests] = await Promise.all([
          fetchAllSchoolsAndInvoicesFromFirestore(),
          fetchDemoRequestsFromFirestore(),
        ]);

        if (schools.length > 0) {
          const mergedSchools = mergeById(loadFromStorage<School[]>(STORAGE_KEYS.SCHOOLS, []), schools);
          saveToStorage(STORAGE_KEYS.SCHOOLS, mergedSchools);
        }
        if (invoices.length > 0) {
          const mergedInvoices = mergeById(loadFromStorage<BillingInvoice[]>(STORAGE_KEYS.INVOICES, []), invoices);
          saveToStorage(STORAGE_KEYS.INVOICES, mergedInvoices);
        }
        if (demoRequests.length > 0) {
          const mergedMsgs = mergeById(loadFromStorage<ContactMessage[]>(STORAGE_KEYS.CONTACT_MESSAGES, []), demoRequests);
          saveToStorage(STORAGE_KEYS.CONTACT_MESSAGES, mergedMsgs);
        }
        this.notify();
      } else if (this.currentUser.schoolId && this.currentUser.schoolId !== 'asynex-hq') {
        const data = await fetchSchoolDataFromFirestore(this.currentUser.schoolId);
        if (data.students.length > 0) {
          saveToStorage(STORAGE_KEYS.STUDENTS, mergeById(loadFromStorage<Student[]>(STORAGE_KEYS.STUDENTS, []), data.students));
        }
        if (data.assessments.length > 0) {
          saveToStorage(STORAGE_KEYS.ASSESSMENTS, mergeById(loadFromStorage<AssessmentRecord[]>(STORAGE_KEYS.ASSESSMENTS, []), data.assessments));
        }
        if (data.teacherAssignments.length > 0) {
          saveToStorage(STORAGE_KEYS.TEACHER_ASSIGNMENTS, mergeById(loadFromStorage<TeacherAssignment[]>(STORAGE_KEYS.TEACHER_ASSIGNMENTS, []), data.teacherAssignments));
        }
        if (data.gradeBands.length > 0) {
          saveToStorage(STORAGE_KEYS.GRADE_BANDS, mergeById(loadFromStorage<GradeBand[]>(STORAGE_KEYS.GRADE_BANDS, []), data.gradeBands));
        }
        if (data.announcements.length > 0) {
          saveToStorage(STORAGE_KEYS.ANNOUNCEMENTS, mergeById(loadFromStorage<Announcement[]>(STORAGE_KEYS.ANNOUNCEMENTS, []), data.announcements));
        }
        this.notify();
      }
    } catch (e) {
      console.warn('Cloud sync notice:', e);
    }
  }
}

export const store = new AsynexStore();
