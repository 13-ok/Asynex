export type UserRole = 'asynex_admin' | 'school_admin' | 'teacher' | 'parent' | 'student';

export type PaymentStatus = 'paid' | 'due' | 'overdue';

export interface School {
  id: string;
  name: string; // Primary name
  nameEn?: string; // Explicit English name
  nameNe?: string; // Explicit Nepali Devanagari name
  address: string;
  addressNe?: string;
  municipality: string;
  municipalityNe?: string;
  district: string;
  districtNe?: string;
  province: string;
  provinceNe?: string;
  contact: string;
  email: string;
  principalName: string;
  principalEmail: string;
  active: boolean;
  pauseReason?: string;
  pausedAt?: string;
  plan: 'basic' | 'standard' | 'enterprise';
  startDate: string; // BS or ISO
  expiryDate: string; // BS or ISO
  paymentStatus: PaymentStatus;
  notes?: string;
  createdAt: string;
  editingWindowOpen?: boolean;
  activeTerm?: 1 | 2 | 3;
  logoUrl?: string;
  estdYear?: string;
  schoolCode?: string;
  domain?: string; // Institutional email domain suffix (e.g. "schoolname.com" or "saraswati.edu.np")
  isDeleted?: boolean; // True if moved to Trash bin (soft deleted)
  deletedAt?: string; // ISO timestamp when moved to trash
  deleteReason?: string; // Reason for deletion
}

export interface UserProfile {
  id: string;
  email: string; // Login ID or Email
  username?: string; // Optional custom login ID
  name: string;
  role: UserRole;
  schoolId: string;
  schoolName?: string;
  phone?: string;
  mustChangePassword?: boolean;
  defaultPassword?: string; // Stored default password for easy school admin reference
  password?: string; // Current password
  active: boolean;
  assignedStudentIds?: string[]; // For parents and students: IDs of linked children/self
  studentId?: string; // If this user is a student
}

export type AssessmentRating = 1 | 2 | 3 | 4;

export interface SyllabusIndicator {
  id: string;
  chapterId: string;
  nameEn: string;
  nameNe: string;
  order: number;
  ratingScale: string; // '1-4: Below Basic, Basic, Proficient, Advanced'
  maxScore: number; // default 4
  weight: number; // default 1
  assessmentMethodSuggestions: string[]; // ['observation', 'oral', 'written', 'project', 'portfolio']
  verified: boolean;
  verifiedBy?: string;
  verifiedAt?: string;
}

export interface SyllabusChapter {
  id: string;
  syllabusVersionId: string;
  grade: number; // 1 to 5
  subject: string;
  nameEn: string;
  nameNe: string;
  order: number;
  term: 1 | 2 | 3;
  source: string; // e.g. "CDC My Mathematics Grade 4, 2074 ed."
  indicators: SyllabusIndicator[];
  hiddenBySchool?: boolean;
}

export interface SyllabusVersion {
  id: string;
  grade: number;
  subject: string;
  academicYearBs: number; // e.g. 2081
  version: string; // e.g. "1.0"
  status: 'draft' | 'published' | 'archived';
  verified: boolean;
  verifiedBy?: string;
  verifiedAt?: string;
  publishedAt?: string;
  createdBy?: string;
  chapters: SyllabusChapter[];
}

export interface TeacherAssignment {
  id: string;
  schoolId: string;
  teacherId: string;
  teacherName: string;
  teacherEmail: string;
  grade: number; // 1 to 5
  section: string; // 'A', 'B'
  subject: string; // e.g. 'Mathematics', 'Nepali', 'Science'
}

export interface Student {
  id: string;
  schoolId: string;
  rollNo: number;
  grade: number;
  section: string;
  nameEn: string;
  nameNe: string;
  gender: 'male' | 'female' | 'other';
  dobBs: string;
  dobAd: string;
  guardianName: string;
  guardianPhone: string;
  guardianEmail: string;
  guardianId?: string;
  active: boolean;
  studentLoginId?: string; // Student custom login username or ID (e.g. stu-01)
  studentUserId?: string; // Linked UserProfile ID
}

export type AssessmentMethod = 'observation' | 'oral' | 'written' | 'project' | 'portfolio';

export interface AssessmentRecord {
  id: string;
  schoolId: string;
  studentId: string;
  indicatorId: string;
  chapterId: string;
  grade: number;
  subject: string;
  term: 1 | 2 | 3;
  syllabusVersion: string;
  rating: AssessmentRating; // 1: Below Basic, 2: Basic, 3: Proficient, 4: Advanced
  remedialRating?: AssessmentRating; // Replaces original in calculations
  remedialNote?: string;
  remedialDate?: string;
  date: string;
  method: AssessmentMethod;
  note?: string;
  enteredBy: string;
  updatedAt: string;
  history?: Array<{
    rating: AssessmentRating;
    updatedBy: string;
    updatedAt: string;
    note?: string;
  }>;
}

export interface GradeBand {
  id: string;
  schoolId: string;
  gradeLetter: string; // 'A+', 'A', 'B+', 'B', 'C+', 'C', 'D', 'NG'
  minPercent: number;
  maxPercent: number;
  gpaPoint: number;
  remarksEn: string;
  remarksNe: string;
}

export interface Announcement {
  id: string;
  schoolId: string;
  title: string;
  message: string;
  target: 'all' | 'grade' | 'section' | 'teachers' | 'parents' | 'student';
  targetGrade?: number;
  targetSection?: string;
  targetStudentId?: string;
  sentAt: string;
  sentBy: string;
  readBy?: string[];
}

export interface MessageThread {
  id: string;
  schoolId: string;
  studentId: string;
  studentName: string;
  guardianId: string;
  guardianName: string;
  subject: string;
  messages: Array<{
    id: string;
    senderId: string;
    senderRole: 'parent' | 'school_admin';
    senderName: string;
    text: string;
    timestamp: string;
  }>;
  status: 'open' | 'resolved';
  lastUpdated: string;
}

export interface ActivityLog {
  id: string;
  schoolId: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  action: string;
  details: string;
  timestamp: string;
}

export interface SupportAccessLog {
  id: string;
  asynexAdminId: string;
  asynexAdminName: string;
  schoolId: string;
  schoolName: string;
  action: string;
  reason: string;
  timestamp: string;
}

export interface ChapterCoverage {
  chapterId: string;
  grade: number;
  subject: string;
  section: string;
  isTaught: boolean;
  taughtDate?: string;
  taughtBy?: string;
}

export type PaymentMethod = 'bank_transfer' | 'esewa' | 'khalti' | 'cheque' | 'cash';

export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface BillingInvoice {
  id: string;
  invoiceNumber: string; // e.g. "INV-2081-001"
  schoolId: string;
  schoolName: string;
  schoolCode?: string;
  municipality?: string;
  plan: 'basic' | 'standard' | 'enterprise';
  amount: number; // Subtotal in NPR
  taxAmount: number; // VAT or tax if any
  discountAmount?: number;
  totalAmount: number; // Final payable in NPR
  issueDate: string; // BS or ISO (e.g. "2081-01-01")
  dueDate: string; // BS or ISO (e.g. "2081-01-30")
  paidDate?: string;
  status: PaymentStatus; // 'paid' | 'due' | 'overdue'
  paymentMethod?: PaymentMethod;
  paymentReference?: string; // Transaction code or bank ref
  items: InvoiceItem[];
  billingContactName?: string;
  billingContactEmail?: string;
  billingContactPhone?: string;
  notes?: string;
  createdAt: string;
}

export interface FinancialSummary {
  totalGrossARR: number;
  totalCollected: number;
  totalDue: number;
  totalOverdue: number;
  mrr: number;
  collectionRate: number; // Percentage
  totalInvoicesCount: number;
  paidInvoicesCount: number;
  dueInvoicesCount: number;
  overdueInvoicesCount: number;
  planBreakdown: {
    basic: { count: number; revenue: number; price: number };
    standard: { count: number; revenue: number; price: number };
    enterprise: { count: number; revenue: number; price: number };
  };
  municipalBreakdown: Array<{
    municipality: string;
    schoolCount: number;
    totalAmount: number;
    collectedAmount: number;
    dueAmount: number;
  }>;
}

export interface SchoolBackupData {
  version: string;
  exportDate: string;
  type: 'school_backup' | 'system_backup';
  schools: School[];
  users: UserProfile[];
  students: Student[];
  teacherAssignments: TeacherAssignment[];
  assessments: AssessmentRecord[];
  gradeBands: GradeBand[];
  invoices?: BillingInvoice[];
  announcements?: Announcement[];
  messages?: MessageThread[];
}

export interface ContactMessage {
  id: string;
  schoolName: string;
  contactPerson: string;
  phone: string;
  email?: string;
  province: string;
  municipality: string;
  studentCount?: string;
  message?: string;
  createdAt: string;
  status: 'new' | 'contacted' | 'converted' | 'resolved';
  notes?: string;
}
