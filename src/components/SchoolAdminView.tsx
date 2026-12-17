import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { store } from '../services/store';
import { 
  Student, 
  UserProfile, 
  TeacherAssignment, 
  GradeBand, 
  Announcement, 
  MessageThread,
  SyllabusChapter
} from '../types';
import { calculateStudentCas } from '../utils/casCalculator';
import { ReportCardModal } from './ReportCardModal';
import { SyllabusStudio } from './SyllabusStudio';
import {
  Users,
  GraduationCap,
  BookOpen,
  AlertTriangle,
  FileText,
  Bell,
  MessageSquare,
  Sliders,
  History,
  Plus,
  Upload,
  Download,
  Eye,
  CheckCircle,
  XCircle,
  Search,
  KeyRound,
  Shield,
  Send,
  EyeOff,
  Lock,
  Unlock,
  Printer,
  RotateCcw,
  Copy,
  Check,
  Building,
  Camera,
  Edit3
} from 'lucide-react';
import { DEFAULT_TEACHER_PASSWORD, DEFAULT_STUDENT_PASSWORD } from '../services/store';
import { DEFAULT_SCHOOL_LOGO } from '../assets/logo';
import { NEPAL_PROVINCES } from '../utils/nepalProvinces';

export const SchoolAdminView: React.FC = () => {
  const { currentSchool, t, lang } = useApp();
  const schoolId = store.getEffectiveSchoolId();
  const school = currentSchool || store.getSchoolById(schoolId) || store.getSchools()[0];
  const schoolDomain = store.getSchoolDomain(school);

  // Active Tab
  const [activeTab, setActiveTab] = useState<
    'dashboard' | 'teachers' | 'students' | 'syllabus' | 'gradeBands' | 'results' | 'announcements' | 'inbox' | 'logs'
  >('dashboard');

  // Data states
  const [teachers, setTeachers] = useState<UserProfile[]>(store.getTeachers(schoolId));
  const [assignments, setAssignments] = useState<TeacherAssignment[]>(store.getTeacherAssignments(schoolId));
  const [students, setStudents] = useState<Student[]>(store.getStudents(schoolId));
  const [gradeBands, setGradeBands] = useState<GradeBand[]>(store.getGradeBands(schoolId));
  const [announcements, setAnnouncements] = useState<Announcement[]>(store.getAnnouncements(schoolId));
  const [messages, setMessages] = useState<MessageThread[]>(store.getMessages(schoolId));
  const [logs, setLogs] = useState(store.getActivityLogs(schoolId));

  // Editing window state
  const isEditingWindowOpen = currentSchool?.editingWindowOpen !== false;

  // Selected student for Report Card Modal
  const [selectedStudentForReport, setSelectedStudentForReport] = useState<Student | null>(null);

  // Modals & form states
  const [showAddTeacherModal, setShowAddTeacherModal] = useState(false);
  const [teacherName, setTeacherName] = useState('');
  const [teacherEmail, setTeacherEmail] = useState('');
  const [teacherPhone, setTeacherPhone] = useState('');
  const [teacherDefaultPassword, setTeacherDefaultPassword] = useState(DEFAULT_TEACHER_PASSWORD);

  // Assign Teacher Modal
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [assignTeacherId, setAssignTeacherId] = useState('');
  const [assignGrade, setAssignGrade] = useState<number>(4);
  const [assignSection, setAssignSection] = useState('A');
  const [assignSubject, setAssignSubject] = useState('Mathematics');

  // Single Student Add Modal
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const [stuNameEn, setStuNameEn] = useState('');
  const [stuNameNe, setStuNameNe] = useState('');
  const [stuRoll, setStuRoll] = useState<number>(11);
  const [stuGrade, setStuGrade] = useState<number>(4);
  const [stuSection, setStuSection] = useState('A');
  const [stuDobBs, setStuDobBs] = useState('2071-06-15');
  const [stuGuardianName, setStuGuardianName] = useState('');
  const [stuGuardianPhone, setStuGuardianPhone] = useState('');
  const [stuGuardianEmail, setStuGuardianEmail] = useState('');
  const [stuLoginId, setStuLoginId] = useState('');
  const [stuDefaultPassword, setStuDefaultPassword] = useState(DEFAULT_STUDENT_PASSWORD);

  // Credentials Modal state for Teacher & Student
  const [credentialsModal, setCredentialsModal] = useState<{
    isOpen: boolean;
    title: string;
    userName: string;
    role: string;
    loginId: string;
    defaultPassword: string;
    isReset?: boolean;
  } | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [showPasswordInModal, setShowPasswordInModal] = useState(false);

  // Edit Teacher Credentials Modal state
  const [editingTeacher, setEditingTeacher] = useState<UserProfile | null>(null);
  const [editTeacherName, setEditTeacherName] = useState('');
  const [editTeacherLoginId, setEditTeacherLoginId] = useState('');
  const [editTeacherPhone, setEditTeacherPhone] = useState('');
  const [editTeacherPassword, setEditTeacherPassword] = useState('');
  const [showEditTeacherPassword, setShowEditTeacherPassword] = useState(false);

  // Edit Student Credentials Modal state
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [editStudentLoginId, setEditStudentLoginId] = useState('');
  const [editStudentPassword, setEditStudentPassword] = useState('');
  const [showEditStudentPassword, setShowEditStudentPassword] = useState(false);

  // Full Credentials Slips (Rosters)
  const [showAllTeachersSlip, setShowAllTeachersSlip] = useState(false);
  const [showAllStudentsSlip, setShowAllStudentsSlip] = useState(false);

  // Bulk Student Upload CSV
  const [showBulkStudentModal, setShowBulkStudentModal] = useState(false);
  const [studentCsvText, setStudentCsvText] = useState('');
  const [bulkResult, setBulkResult] = useState<{ successCount: number; errors: string[] } | null>(null);
  const [selectedCsvFile, setSelectedCsvFile] = useState<File | null>(null);
  const [csvFileName, setCsvFileName] = useState('');
  const [csvParsedPreview, setCsvParsedPreview] = useState<any[]>([]);
  const [csvImportTab, setCsvImportTab] = useState<'upload' | 'paste'>('upload');
  const [isDragOver, setIsDragOver] = useState(false);
  const csvFileInputRef = React.useRef<HTMLInputElement | null>(null);

  // Announcement Form
  const [annTitle, setAnnTitle] = useState('');
  const [annMessage, setAnnMessage] = useState('');
  const [annTarget, setAnnTarget] = useState<'all' | 'grade' | 'section' | 'teachers' | 'parents'>('all');

  // Parent Message Reply
  const [replyText, setReplyText] = useState<Record<string, string>>({});

  const refreshAll = () => {
    setTeachers(store.getTeachers(schoolId));
    setAssignments(store.getTeacherAssignments(schoolId));
    setStudents(store.getStudents(schoolId));
    setGradeBands(store.getGradeBands(schoolId));
    setAnnouncements(store.getAnnouncements(schoolId));
    setMessages(store.getMessages(schoolId));
    setLogs(store.getActivityLogs(schoolId));
  };

  // Toggle Mark Editing Window
  const handleToggleEditingWindow = () => {
    store.setEditingWindow(schoolId, !isEditingWindowOpen);
  };

  // School Profile Edit Modal State
  const [showEditSchoolModal, setShowEditSchoolModal] = useState(false);
  const [editSchoolNameEn, setEditSchoolNameEn] = useState('');
  const [editSchoolNameNe, setEditSchoolNameNe] = useState('');
  const [editSchoolAddressEn, setEditSchoolAddressEn] = useState('');
  const [editSchoolAddressNe, setEditSchoolAddressNe] = useState('');
  const [editSchoolMunicipalityEn, setEditSchoolMunicipalityEn] = useState('');
  const [editSchoolMunicipalityNe, setEditSchoolMunicipalityNe] = useState('');
  const [editSchoolDistrictEn, setEditSchoolDistrictEn] = useState('');
  const [editSchoolDistrictNe, setEditSchoolDistrictNe] = useState('');
  const [editSchoolProvinceEn, setEditSchoolProvinceEn] = useState('Bagmati Province');
  const [editSchoolProvinceNe, setEditSchoolProvinceNe] = useState('बागमती प्रदेश');
  const [editSchoolContact, setEditSchoolContact] = useState('');
  const [editSchoolEmail, setEditSchoolEmail] = useState('');
  const [editSchoolPrincipalName, setEditSchoolPrincipalName] = useState('');
  const [editSchoolPrincipalEmail, setEditSchoolPrincipalEmail] = useState('');
  const [editSchoolEstdYear, setEditSchoolEstdYear] = useState('');
  const [editSchoolCode, setEditSchoolCode] = useState('');
  const [editSchoolLogoUrl, setEditSchoolLogoUrl] = useState('');

  const handleOpenEditSchool = () => {
    if (!currentSchool) return;
    setEditSchoolNameEn(currentSchool.name || '');
    setEditSchoolNameNe(currentSchool.nameNe || '');
    setEditSchoolAddressEn(currentSchool.address || '');
    setEditSchoolAddressNe(currentSchool.addressNe || '');
    setEditSchoolMunicipalityEn(currentSchool.municipality || '');
    setEditSchoolMunicipalityNe(currentSchool.municipalityNe || '');
    setEditSchoolDistrictEn(currentSchool.district || '');
    setEditSchoolDistrictNe(currentSchool.districtNe || '');
    setEditSchoolProvinceEn(currentSchool.province || 'Bagmati Province');
    setEditSchoolProvinceNe(currentSchool.provinceNe || 'बागमती प्रदेश');
    setEditSchoolContact(currentSchool.contact || '');
    setEditSchoolEmail(currentSchool.email || '');
    setEditSchoolPrincipalName(currentSchool.principalName || '');
    setEditSchoolPrincipalEmail(currentSchool.principalEmail || '');
    setEditSchoolEstdYear(currentSchool.estdYear || '');
    setEditSchoolCode(currentSchool.schoolCode || '');
    setEditSchoolLogoUrl(currentSchool.logoUrl || '');
    setShowEditSchoolModal(true);
  };

  const handleSaveSchoolProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentSchool) return;

    store.updateSchoolProfile(schoolId, {
      name: editSchoolNameEn,
      nameEn: editSchoolNameEn,
      nameNe: editSchoolNameNe,
      address: editSchoolAddressEn,
      addressNe: editSchoolAddressNe,
      municipality: editSchoolMunicipalityEn,
      municipalityNe: editSchoolMunicipalityNe,
      district: editSchoolDistrictEn,
      districtNe: editSchoolDistrictNe,
      province: editSchoolProvinceEn,
      provinceNe: editSchoolProvinceNe,
      contact: editSchoolContact,
      email: editSchoolEmail,
      principalName: editSchoolPrincipalName,
      principalEmail: editSchoolPrincipalEmail,
      estdYear: editSchoolEstdYear,
      schoolCode: editSchoolCode,
      logoUrl: editSchoolLogoUrl,
    });

    setShowEditSchoolModal(false);
    refreshAll();
  };

  // Copy to clipboard helper
  const handleCopy = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2500);
  };

  // Add Teacher & Create Login Credentials
  const handleAddTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    if (!teacherName || !teacherEmail) return;

    const pwd = teacherDefaultPassword.trim() || DEFAULT_TEACHER_PASSWORD;
    const newTeacher = store.addTeacher(schoolId, {
      name: teacherName,
      email: teacherEmail,
      phone: teacherPhone || '+977-9841000000',
      defaultPassword: pwd,
    });

    refreshAll();
    setShowAddTeacherModal(false);
    setTeacherName('');
    setTeacherEmail('');
    setTeacherPhone('');
    setTeacherDefaultPassword(DEFAULT_TEACHER_PASSWORD);

    setCredentialsModal({
      isOpen: true,
      title: 'Teacher Login Account Created',
      userName: newTeacher.name,
      role: 'Teacher',
      loginId: newTeacher.email,
      defaultPassword: pwd,
      isReset: false,
    });
  };

  // Reset Teacher Password to Default (Preserving all records, assignments, and CAS marks)
  const handleResetTeacherPassword = (teacher: UserProfile) => {
    const defaultPwd = teacher.defaultPassword || DEFAULT_TEACHER_PASSWORD;
    if (
      confirm(
        `Reset password to default (${defaultPwd}) for Teacher ${teacher.name}?\n\n• All class & subject pairings are preserved.\n• All continuous evaluation marks and records remain intact.\n• Teacher will be required to choose a new password on their next login.`
      )
    ) {
      const res = store.resetUserPasswordToDefault(teacher.id, defaultPwd);
      refreshAll();
      setCredentialsModal({
        isOpen: true,
        title: 'Teacher Password Reset to Default',
        userName: res.userName,
        role: 'Teacher',
        loginId: res.loginId,
        defaultPassword: res.defaultPassword,
        isReset: true,
      });
    }
  };

  // Assign Teacher
  const handleAssignTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    const teacher = teachers.find((t) => t.id === assignTeacherId);
    if (!teacher) return;

    store.assignTeacher({
      schoolId,
      teacherId: teacher.id,
      teacherName: teacher.name,
      teacherEmail: teacher.email,
      grade: assignGrade,
      section: assignSection,
      subject: assignSubject,
    });

    refreshAll();
    setShowAssignModal(false);
  };

  // Remove Assignment
  const handleRemoveAssignment = (id: string) => {
    store.removeTeacherAssignment(id);
    refreshAll();
  };

  // Add Single Student & Auto-provision Login Account
  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!stuNameEn) return;

    const studentPwd = stuDefaultPassword.trim() || DEFAULT_STUDENT_PASSWORD;
    const newStudent = store.addStudent({
      schoolId,
      rollNo: stuRoll,
      grade: stuGrade,
      section: stuSection,
      nameEn: stuNameEn,
      nameNe: stuNameNe || stuNameEn,
      gender: 'male',
      dobBs: stuDobBs,
      dobAd: '2014-10-01',
      guardianName: stuGuardianName || `${stuNameEn}'s Guardian`,
      guardianPhone: stuGuardianPhone || '+977-9800000000',
      guardianEmail: stuGuardianEmail || `${stuNameEn.toLowerCase().replace(/\s+/g, '')}@parent.edu.np`,
      studentLoginId: stuLoginId.trim() || undefined,
    });

    // Update password if custom default was supplied
    const stuUser = store.getStudentUser(newStudent.id);
    if (stuUser && studentPwd !== DEFAULT_STUDENT_PASSWORD) {
      store.resetUserPasswordToDefault(stuUser.id, studentPwd);
    }

    refreshAll();
    setShowAddStudentModal(false);

    const effectiveUser = store.getStudentUser(newStudent.id);
    setCredentialsModal({
      isOpen: true,
      title: 'Student Account & Login Created',
      userName: `${newStudent.nameEn} (Roll #${newStudent.rollNo})`,
      role: 'Student',
      loginId: effectiveUser?.email || store.generateStudentEmail(schoolId, newStudent.nameEn, newStudent.rollNo),
      defaultPassword: effectiveUser?.defaultPassword || studentPwd,
      isReset: false,
    });

    setStuNameEn('');
    setStuNameNe('');
    setStuLoginId('');
    setStuDefaultPassword(DEFAULT_STUDENT_PASSWORD);
  };

  // Reset Student Password to Default (Preserving all records, CAS marks, and bio-data)
  const handleResetStudentPassword = (student: Student) => {
    let studentUser = store.getStudentUser(student.id);
    if (!studentUser) {
      studentUser = store.ensureStudentUser(student);
    }

    const defaultPwd = studentUser.defaultPassword || DEFAULT_STUDENT_PASSWORD;
    if (
      confirm(
        `Reset password to default (${defaultPwd}) for Student ${student.nameEn} (Roll #${student.rollNo})?\n\n• All CAS marks, ratings, remedial interventions, and grades remain 100% preserved.\n• The student/guardian will be prompted to change password on next login.`
      )
    ) {
      const res = store.resetUserPasswordToDefault(studentUser.id, defaultPwd);
      refreshAll();
      setCredentialsModal({
        isOpen: true,
        title: 'Student Password Reset to Default',
        userName: `${student.nameEn} (Roll #${student.rollNo})`,
        role: 'Student',
        loginId: res.loginId,
        defaultPassword: res.defaultPassword,
        isReset: true,
      });
    }
  };

  // View Student Credentials
  const handleViewStudentCredentials = (student: Student) => {
    let studentUser = store.getStudentUser(student.id);
    if (!studentUser) {
      studentUser = store.ensureStudentUser(student);
      refreshAll();
    }
    setCredentialsModal({
      isOpen: true,
      title: 'Student Login Credentials',
      userName: `${student.nameEn} (Roll #${student.rollNo})`,
      role: 'Student',
      loginId: studentUser.email,
      defaultPassword: studentUser.defaultPassword || DEFAULT_STUDENT_PASSWORD,
      isReset: false,
    });
  };

  // Open Edit Teacher Modal
  const handleOpenEditTeacher = (teacher: UserProfile) => {
    setEditingTeacher(teacher);
    setEditTeacherName(teacher.name);
    setEditTeacherLoginId(teacher.email);
    setEditTeacherPhone(teacher.phone || '');
    setEditTeacherPassword(teacher.password || teacher.defaultPassword || DEFAULT_TEACHER_PASSWORD);
    setShowEditTeacherPassword(false);
  };

  // Save Edited Teacher
  const handleSaveEditTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTeacher) return;

    store.updateTeacherCredentials(editingTeacher.id, {
      name: editTeacherName.trim(),
      email: editTeacherLoginId.trim(),
      phone: editTeacherPhone.trim(),
      password: editTeacherPassword.trim(),
      defaultPassword: editTeacherPassword.trim(),
    });

    refreshAll();
    setEditingTeacher(null);
  };

  // Open Edit Student Credentials Modal
  const handleOpenEditStudent = (student: Student) => {
    let stuUser = store.getStudentUser(student.id);
    if (!stuUser) {
      stuUser = store.ensureStudentUser(student);
      refreshAll();
    }
    setEditingStudent(student);
    setEditStudentLoginId(stuUser.email);
    setEditStudentPassword(stuUser.password || stuUser.defaultPassword || DEFAULT_STUDENT_PASSWORD);
    setShowEditStudentPassword(false);
  };

  // Save Edited Student Credentials
  const handleSaveEditStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;

    store.updateStudentCredentials(editingStudent.id, {
      loginId: editStudentLoginId.trim(),
      password: editStudentPassword.trim(),
      defaultPassword: editStudentPassword.trim(),
    });

    refreshAll();
    setEditingStudent(null);
  };

  // Parse CSV string into structured student records
  const parseCsvToStudents = (rawText: string) => {
    if (!rawText.trim()) return [];
    const lines = rawText.trim().split(/\r?\n/);
    if (lines.length < 2) return [];

    // Parse header to map columns flexibly
    const headerParts = lines[0].split(',').map((h) => h.trim().toLowerCase().replace(/[^a-z0-9]/g, ''));
    const getIndex = (keys: string[], defaultIdx: number) => {
      const found = headerParts.findIndex((h) => keys.some((k) => h.includes(k)));
      return found !== -1 ? found : defaultIdx;
    };

    const rollIdx = getIndex(['roll'], 0);
    const gradeIdx = getIndex(['grade', 'class'], 1);
    const secIdx = getIndex(['sec'], 2);
    const nameEnIdx = getIndex(['nameen', 'nameenglish', 'studentname', 'name'], 3);
    const nameNeIdx = getIndex(['namene', 'namenepali', 'nepaliname'], 4);
    const guardianIdx = getIndex(['guardian', 'parent'], 5);
    const phoneIdx = getIndex(['phone', 'mobile', 'contact'], 6);
    const emailIdx = getIndex(['email', 'mail'], 7);
    const dobIdx = getIndex(['dob', 'birth', 'date'], 8);

    const parsed: any[] = [];
    lines.slice(1).forEach((line) => {
      if (!line.trim()) return;
      // Parse with quotes awareness
      const parts: string[] = [];
      let current = '';
      let inQuotes = false;
      for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"' || char === "'") {
          inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
          parts.push(current.trim());
          current = '';
        } else {
          current += char;
        }
      }
      parts.push(current.trim());

      const nameEn = parts[nameEnIdx] || '';
      const rollNo = parseInt(parts[rollIdx], 10);
      if (nameEn) {
        parsed.push({
          rollNo: isNaN(rollNo) ? parsed.length + 1 : rollNo,
          grade: parseInt(parts[gradeIdx], 10) || 4,
          section: parts[secIdx] || 'A',
          nameEn: nameEn,
          nameNe: parts[nameNeIdx] || nameEn,
          guardianName: parts[guardianIdx] || `${nameEn}'s Guardian`,
          guardianPhone: parts[phoneIdx] || '+977-9800000000',
          guardianEmail: parts[emailIdx] || `${nameEn.toLowerCase().replace(/[^a-z0-9]/g, '')}@parent.edu.np`,
          dobBs: parts[dobIdx] || '2071-01-01',
          dobAd: '2014-04-14',
          gender: 'other',
        });
      }
    });

    return parsed;
  };

  // Handle selecting or uploading a CSV file
  const handleCsvFileSelect = (file: File) => {
    if (!file) return;
    setSelectedCsvFile(file);
    setCsvFileName(file.name);
    setBulkResult(null);

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      if (content) {
        setStudentCsvText(content);
        const parsed = parseCsvToStudents(content);
        setCsvParsedPreview(parsed);
      }
    };
    reader.readAsText(file);
  };

  // Bulk Upload Students
  const handleBulkImportStudents = () => {
    let studentsToImport = csvParsedPreview;
    if (studentsToImport.length === 0 && studentCsvText.trim()) {
      studentsToImport = parseCsvToStudents(studentCsvText);
    }

    if (studentsToImport.length === 0) {
      alert('Please select a valid .csv file or paste student rows first.');
      return;
    }

    const res = store.bulkImportStudents(schoolId, studentsToImport);
    setBulkResult(res);
    refreshAll();
  };

  // Download Student Template CSV
  const downloadStudentTemplate = () => {
    const csv = `RollNo,Grade,Section,NameEnglish,NameNepali,GuardianName,GuardianPhone,GuardianEmail,DateOfBirthBS\n` +
      `11,4,A,Nirab Baraha,निरब बराह,Ranjeet Kurmi,+977-9841223344,ranjeet.kurmi@${schoolDomain},2071-06-12\n` +
      `12,4,A,Damyanti Sharma,दमयन्ती शर्मा,Devendra Sharma,+977-9851334455,devendra.s@${schoolDomain},2071-09-20\n` +
      `13,4,A,Kavita Thapa,कविता थापा,Bikram Thapa,+977-9860112233,bikram.thapa@${schoolDomain},2071-04-10\n` +
      `14,4,A,Rohan Adhikari,रोहन अधिकारी,Sunita Adhikari,+977-9841556677,sunita.adh@${schoolDomain},2071-08-15\n`;
    
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `asynex_students_template_grade4.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Send Announcement
  const handleSendAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle || !annMessage) return;

    store.sendAnnouncement({
      schoolId,
      title: annTitle,
      message: annMessage,
      target: annTarget,
      sentBy: `Principal ${currentSchool?.principalName || ''}`,
    });

    refreshAll();
    setAnnTitle('');
    setAnnMessage('');
    alert('Push announcement broadcasted to selected target!');
  };

  // Reply to Parent Message
  const handleSendReply = (threadId: string, threadSubject: string, studentId: string, studentName: string, guardianId: string, guardianName: string) => {
    const text = replyText[threadId];
    if (!text || !text.trim()) return;

    store.sendMessage(
      schoolId,
      studentId,
      studentName,
      guardianId,
      guardianName,
      threadSubject,
      text,
      'school_admin'
    );

    refreshAll();
    setReplyText((prev) => ({ ...prev, [threadId]: '' }));
  };

  // Toggle Hidden Chapter (Principal can hide chapters their school doesn't teach)
  const hiddenChapters = store.getHiddenChapters(schoolId);
  const handleToggleHideChapter = (chapterId: string) => {
    const isHidden = hiddenChapters.includes(chapterId);
    store.toggleChapterVisibility(schoolId, chapterId, !isHidden);
  };

  // CAS Calculation & Metrics for Dashboard
  const assessments = store.getAssessments(schoolId);
  const remedialFlaggedCount = assessments.filter(
    (a) => (a.rating === 1 || a.rating === 2) && a.remedialRating === undefined
  ).length;

  return (
    <div className="space-y-6">
      
      {/* Principal School Header Card */}
      <div className="bg-white rounded-xl p-5 border border-slate-200/80 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-8 h-8 rounded-lg bg-slate-100 text-slate-800 flex items-center justify-center font-bold">
              <GraduationCap className="w-4 h-4" />
            </span>
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">
              {currentSchool?.name || 'Shree Saraswati Basic School'}
            </h2>
            <span className="text-xs bg-slate-100 text-slate-700 border border-slate-200 px-2 py-0.5 rounded font-medium">
              Principal Console
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Principal: {currentSchool?.principalName} • {currentSchool?.address}, {currentSchool?.municipality} • {currentSchool?.district || 'Kathmandu'}, {currentSchool?.province || 'Bagmati Province'}
          </p>
        </div>

        {/* Controls: Active Terminal + Edit School Profile + Marking Window Control */}
        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={currentSchool?.activeTerm || 1}
            onChange={(e) => store.setActiveTerm(schoolId, Number(e.target.value) as 1 | 2 | 3)}
            className="h-9 px-3 rounded-lg text-xs font-medium bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 shadow-2xs focus:outline-none"
            title="Set Current Active Evaluation Terminal"
          >
            <option value={1}>Active: Term 1 (प्रथम त्रैमासिक)</option>
            <option value={2}>Active: Term 2 (दोस्रो त्रैमासिक)</option>
            <option value={3}>Active: Term 3 (तेस्रो त्रैमासिक)</option>
          </select>

          <button
            onClick={handleOpenEditSchool}
            className="h-9 px-3.5 rounded-lg text-xs font-medium transition flex items-center gap-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 shadow-2xs"
            title="Edit School Name, Location, Province, District, and Details"
          >
            <Edit3 className="w-3.5 h-3.5 text-slate-500" />
            <span>Edit School Details</span>
          </button>

          <button
            onClick={handleToggleEditingWindow}
            className={`h-9 px-3.5 rounded-lg text-xs font-medium transition flex items-center gap-1.5 ${
              isEditingWindowOpen
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100'
                : 'bg-rose-50 text-rose-700 border border-rose-300 hover:bg-rose-100'
            }`}
            title="Controls whether teachers can record or edit marks"
          >
            {isEditingWindowOpen ? (
              <>
                <Unlock className="w-3.5 h-3.5 text-emerald-600" />
                <span>Marking Window: OPEN</span>
              </>
            ) : (
              <>
                <Lock className="w-3.5 h-3.5 text-rose-600" />
                <span>Marking Window: CLOSED</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-slate-200 scrollbar-none">
        {[
          { id: 'dashboard', label: t.nav.dashboard, icon: Sliders },
          { id: 'teachers', label: t.nav.teachers, icon: Users },
          { id: 'students', label: t.nav.students, icon: GraduationCap },
          { id: 'results', label: t.nav.results, icon: FileText },
          { id: 'syllabus', label: 'School Syllabus & Visibility', icon: BookOpen },
          { id: 'gradeBands', label: t.nav.gradeBands, icon: Sliders },
          { id: 'announcements', label: t.nav.announcements, icon: Bell },
          { id: 'inbox', label: t.nav.inbox, icon: MessageSquare },
          { id: 'logs', label: t.nav.logs, icon: History },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`h-9 px-3 rounded-lg text-xs font-medium whitespace-nowrap flex items-center gap-1.5 transition border ${
                isActive
                  ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: DASHBOARD METRICS */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          
          {/* Key Indicators */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200/80 shadow-xs">
              <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">{t.schoolAdmin.totalStudents}</div>
              <div className="text-2xl font-bold text-slate-900 mt-1">{students.length}</div>
              <div className="text-[11px] text-slate-500 mt-0.5">Grade 4 Section A enrolled</div>
            </div>

            <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200/80 shadow-xs">
              <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">{t.schoolAdmin.totalTeachers}</div>
              <div className="text-2xl font-bold text-slate-900 mt-1">{teachers.length}</div>
              <div className="text-[11px] text-slate-500 mt-0.5">{assignments.length} class pairings</div>
            </div>

            <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200/80 shadow-xs">
              <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">{t.schoolAdmin.remedialFlagged}</div>
              <div className="text-2xl font-bold text-amber-700 mt-1">{remedialFlaggedCount}</div>
              <div className="text-[11px] text-amber-700 mt-0.5 font-medium">Requires teacher intervention</div>
            </div>

            <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200/80 shadow-xs">
              <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">{t.schoolAdmin.assessmentCompletion}</div>
              <div className="text-2xl font-bold text-slate-900 mt-1">
                {assessments.length > 0 ? '78%' : '0%'}
              </div>
              <div className="text-[11px] text-emerald-700 mt-0.5 font-medium">
                Term {currentSchool?.activeTerm || 1} evaluation in progress
              </div>
            </div>
          </div>

          {/* Quick Action Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            
            <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center font-bold">
                  <FileText className="w-4 h-4" />
                </div>
                <h3 className="font-semibold text-slate-900 text-sm">Official CAS Result Grade Sheets</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  View or print A4 Continuous Assessment cards with chapter-wise breakdown and signature boxes.
                </p>
              </div>
              <button
                onClick={() => setActiveTab('results')}
                className="w-full h-9 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-xs font-medium transition"
              >
                View Grade Sheets
              </button>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center font-bold">
                  <Building className="w-4 h-4" />
                </div>
                <h3 className="font-semibold text-slate-900 text-sm">School Profile & Location</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Edit school name in English and Devanagari, Nepal province, district, address, and crest logo.
                </p>
              </div>
              <button
                onClick={handleOpenEditSchool}
                className="w-full h-9 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-xs font-medium transition"
              >
                Edit School Details
              </button>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center font-bold">
                  <Upload className="w-4 h-4" />
                </div>
                <h3 className="font-semibold text-slate-900 text-sm">Bulk Student CSV Import</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Enroll multiple students and automatically provision parent accounts with custom credentials.
                </p>
              </div>
              <button
                onClick={() => {
                  setActiveTab('students');
                  setShowBulkStudentModal(true);
                }}
                className="w-full h-9 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-xs font-medium transition"
              >
                Open Bulk Uploader
              </button>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center font-bold">
                  <Bell className="w-4 h-4" />
                </div>
                <h3 className="font-semibold text-slate-900 text-sm">School Announcements</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Broadcast instant notifications to all parents, specific grade, or teachers regarding evaluations.
                </p>
              </div>
              <button
                onClick={() => setActiveTab('announcements')}
                className="w-full h-9 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-xs font-medium transition"
              >
                Send Notification
              </button>
            </div>

          </div>

          {/* Recent CAS Activity Feed */}
          <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-xs space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-sm">Recent CAS Assessment & System Activity</h3>
              <button onClick={() => setActiveTab('logs')} className="text-xs text-slate-600 font-medium hover:text-slate-900 hover:underline">
                View Complete Log
              </button>
            </div>

            <div className="space-y-2">
              {logs.slice(0, 5).map((log) => (
                <div key={log.id} className="p-3 rounded-lg border border-slate-200/60 bg-slate-50/50 flex items-center justify-between gap-3 text-xs">
                  <div>
                    <span className="font-semibold text-slate-900">{log.userName}</span>
                    <span className="text-slate-500 ml-2">{log.details}</span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono whitespace-nowrap">{log.timestamp}</span>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* TAB 2: TEACHERS & ASSIGNMENTS */}
      {activeTab === 'teachers' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-slate-900 text-base">Teacher Accounts & Class Assignments</h3>
              <p className="text-xs text-slate-500">
                Create login IDs with default passwords, reset passwords to default at any time, and manage class-subject pairings.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setShowAllTeachersSlip(true)}
                className="h-10 px-3.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition shadow-2xs"
                title="Print official handover slip for all teachers"
              >
                <Printer className="w-4 h-4 text-slate-600" />
                <span>Print Teachers Slip</span>
              </button>
              <button
                onClick={() => setShowAddTeacherModal(true)}
                className="h-10 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold flex items-center gap-1.5 transition shadow-2xs"
              >
                <Plus className="w-4 h-4 text-slate-600" />
                <span>Add Teacher & Create Login</span>
              </button>
              <button
                onClick={() => setShowAssignModal(true)}
                className="h-10 px-4 rounded-xl bg-asynex-900 text-white hover:bg-asynex-800 text-xs font-semibold flex items-center gap-1.5 transition shadow-sm"
              >
                <Plus className="w-4 h-4" />
                <span>Assign Class & Subject</span>
              </button>
            </div>
          </div>

          {/* SECTION 1: TEACHER LOGIN ACCOUNTS & PASSWORD MANAGEMENT */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-blue-50 text-asynex-900 flex items-center justify-center font-bold">
                  <KeyRound className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">Teacher Login Accounts ({teachers.length})</h4>
                  <p className="text-[11px] text-slate-500">
                    Teachers sign in using their Login ID and initial default password. Resetting password preserves all student assessment marks.
                  </p>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50 border-y border-slate-200 text-slate-500 uppercase tracking-wider text-[10px]">
                    <th className="p-3">Teacher</th>
                    <th className="p-3">Login ID / Username</th>
                    <th className="p-3">Phone</th>
                    <th className="p-3">Password Status</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {teachers.map((t) => {
                    const isDefaultPwd = t.mustChangePassword !== false;
                    return (
                      <tr key={t.id} className="hover:bg-slate-50/50">
                        <td className="p-3 font-bold text-slate-900">{t.name}</td>
                        <td className="p-3 font-mono font-semibold text-slate-800 select-all">{t.email}</td>
                        <td className="p-3 text-slate-600">{t.phone || 'N/A'}</td>
                        <td className="p-3">
                          {isDefaultPwd ? (
                            <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-full font-semibold text-[11px]">
                              <KeyRound className="w-3 h-3 text-amber-600" />
                              <span>Default ({t.defaultPassword || DEFAULT_TEACHER_PASSWORD})</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded-full font-semibold text-[11px]">
                              <CheckCircle className="w-3 h-3 text-emerald-600" />
                              <span>Personal Password Set</span>
                            </span>
                          )}
                        </td>
                        <td className="p-3">
                          <span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-semibold text-[10px]">
                            Active
                          </span>
                        </td>
                        <td className="p-3 text-right space-x-1.5 whitespace-nowrap">
                          <button
                            onClick={() => handleResetTeacherPassword(t)}
                            title="Reset password to default (preserves all records and assignments)"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 font-semibold text-[11px] shadow-2xs transition active:scale-95"
                          >
                            <RotateCcw className="w-3 h-3 text-amber-700" />
                            <span>Reset Pwd</span>
                          </button>
                          <button
                            onClick={() => handleOpenEditTeacher(t)}
                            title="Edit teacher profile & login credentials"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-[11px] shadow-2xs transition active:scale-95"
                          >
                            <Edit3 className="w-3 h-3 text-slate-600" />
                            <span>Edit</span>
                          </button>
                          <button
                            onClick={() =>
                              setCredentialsModal({
                                isOpen: true,
                                title: 'Teacher Login Credentials',
                                userName: t.name,
                                role: 'Teacher',
                                loginId: t.email,
                                defaultPassword: t.defaultPassword || DEFAULT_TEACHER_PASSWORD,
                                isReset: false,
                              })
                            }
                            title="View credentials to share with teacher"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold text-[11px] shadow-2xs transition active:scale-95"
                          >
                            <Eye className="w-3 h-3 text-slate-600" />
                            <span>View</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* SECTION 2: CLASS & SUBJECT PAIRINGS */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-bold text-slate-900 text-sm">Class & Subject Assignments ({assignments.length})</h4>
                <p className="text-[11px] text-slate-500">
                  Defines exactly which class and subject each teacher is authorized to assess.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50 border-y border-slate-200 text-slate-500 uppercase tracking-wider text-[10px]">
                    <th className="p-3">Teacher Name</th>
                    <th className="p-3">Assigned Grade & Section</th>
                    <th className="p-3">Subject</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {assignments.map((a) => (
                    <tr key={a.id} className="hover:bg-slate-50/50">
                      <td className="p-3 font-bold text-slate-900">
                        {a.teacherName}
                        <div className="text-[10px] text-slate-500 font-normal">{a.teacherEmail}</div>
                      </td>
                      <td className="p-3">
                        <span className="bg-blue-50 text-asynex-900 px-2.5 py-1 rounded-md font-bold">
                          Grade {a.grade} - Section {a.section}
                        </span>
                      </td>
                      <td className="p-3 font-medium text-slate-800">{a.subject}</td>
                      <td className="p-3 text-right">
                        <button
                          onClick={() => handleRemoveAssignment(a.id)}
                          className="text-red-600 hover:underline font-semibold text-xs"
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: STUDENTS MANAGEMENT & BULK UPLOAD */}
      {activeTab === 'students' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-slate-900 text-base">Enrolled Students ({students.length})</h3>
              <p className="text-xs text-slate-500">
                Manage student login IDs & default passwords. Resetting password restores default login while preserving all continuous assessment records.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setShowAllStudentsSlip(true)}
                className="h-10 px-3.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition shadow-2xs"
                title="Print student credentials roster for the classroom"
              >
                <Printer className="w-4 h-4 text-slate-600" />
                <span>Print Student Logins</span>
              </button>
              <button
                onClick={downloadStudentTemplate}
                className="h-10 px-3.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold flex items-center gap-1.5 transition"
              >
                <Download className="w-4 h-4 text-slate-600" />
                <span>Template CSV</span>
              </button>
              <button
                onClick={() => setShowBulkStudentModal(true)}
                className="h-10 px-3.5 rounded-xl border border-asynex-900 text-asynex-900 hover:bg-blue-50 text-xs font-semibold flex items-center gap-1.5 transition"
              >
                <Upload className="w-4 h-4" />
                <span>Bulk Import CSV</span>
              </button>
              <button
                onClick={() => setShowAddStudentModal(true)}
                className="h-10 px-4 rounded-xl bg-asynex-900 text-white hover:bg-asynex-800 text-xs font-semibold flex items-center gap-1.5 transition shadow-sm"
              >
                <Plus className="w-4 h-4" />
                <span>Add Student</span>
              </button>
            </div>
          </div>

          {/* Students Table */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[11px]">
                  <th className="p-3.5 w-14">Roll</th>
                  <th className="p-3.5">Student Name (English / Nepali)</th>
                  <th className="p-3.5">Grade</th>
                  <th className="p-3.5">Student Login & Password</th>
                  <th className="p-3.5">Guardian Contact</th>
                  <th className="p-3.5">Date of Birth</th>
                  <th className="p-3.5 text-right">Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {students.map((student) => {
                  const stuUser = store.getStudentUser(student.id);
                  const loginEmail = stuUser?.email || store.generateStudentEmail(schoolId, student.nameEn, student.rollNo);
                  const isDefaultPwd = stuUser?.mustChangePassword !== false;
                  return (
                    <tr key={student.id} className="hover:bg-slate-50/50">
                      <td className="p-3.5 font-bold text-slate-900">#{student.rollNo}</td>
                      <td className="p-3.5">
                        <div className="font-bold text-slate-900">{student.nameEn}</div>
                        <div className="text-slate-500 font-nepali text-xs">{student.nameNe}</div>
                      </td>
                      <td className="p-3.5">
                        <span className="bg-slate-100 text-slate-800 px-2 py-0.5 rounded font-semibold text-[11px]">
                          Grade {student.grade}-{student.section}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <div className="font-mono font-semibold text-slate-800 text-[11px] truncate max-w-[190px] select-all" title={loginEmail}>
                          {loginEmail}
                        </div>
                        <div className="flex items-center gap-1.5 mt-1">
                          {isDefaultPwd ? (
                            <span className="bg-amber-50 text-amber-800 border border-amber-200 px-1.5 py-0.5 rounded text-[10px] font-bold">
                              Default ({stuUser?.defaultPassword || DEFAULT_STUDENT_PASSWORD})
                            </span>
                          ) : (
                            <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-1.5 py-0.5 rounded text-[10px] font-bold">
                              Personal Active
                            </span>
                          )}
                          <button
                            onClick={() => handleResetStudentPassword(student)}
                            title="Reset password to default (preserves all marks and assessment records)"
                            className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 text-[10px] font-semibold transition active:scale-95 shadow-2xs"
                          >
                            <RotateCcw className="w-2.5 h-2.5 text-amber-700" />
                            <span>Reset Pwd</span>
                          </button>
                          <button
                            onClick={() => handleOpenEditStudent(student)}
                            title="Edit student login ID or password"
                            className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-[10px] font-semibold transition active:scale-95 shadow-2xs"
                          >
                            <Edit3 className="w-2.5 h-2.5 text-slate-600" />
                          </button>
                          <button
                            onClick={() => handleViewStudentCredentials(student)}
                            title="View student login credentials"
                            className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-[10px] font-semibold transition active:scale-95 shadow-2xs"
                          >
                            <Eye className="w-2.5 h-2.5 text-slate-600" />
                          </button>
                        </div>
                      </td>
                      <td className="p-3.5">
                        <div className="font-medium text-slate-800">{student.guardianName}</div>
                        <div className="text-[10px] text-slate-500">{student.guardianPhone} • {student.guardianEmail}</div>
                      </td>
                      <td className="p-3.5 text-slate-600">{student.dobBs} BS</td>
                      <td className="p-3.5 text-right">
                        <button
                          onClick={() => setSelectedStudentForReport(student)}
                          className="text-asynex-900 font-bold hover:underline"
                        >
                          Grade Sheet
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: RESULTS & A4 REPORT CARDS */}
      {activeTab === 'results' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-slate-900 text-base">Continuous Assessment Results & Report Cards</h3>
              <p className="text-xs text-slate-500">
                Review automated CAS calculations, remedial replacements, percentages and letter grades for Grade 4 Section A.
              </p>
            </div>

            <button
              onClick={() => window.print()}
              className="h-10 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold flex items-center gap-1.5 transition"
            >
              <Printer className="w-4 h-4 text-slate-600" />
              <span>Print Class Summary</span>
            </button>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[11px]">
                  <th className="p-3.5 w-14">Roll</th>
                  <th className="p-3.5">Student</th>
                  <th className="p-3.5 text-center">Indicators Assessed</th>
                  <th className="p-3.5 text-center">Total Score</th>
                  <th className="p-3.5 text-center">Percentage</th>
                  <th className="p-3.5 text-center">Grade</th>
                  <th className="p-3.5 text-center">Remedial Flag</th>
                  <th className="p-3.5 text-right">A4 Report Card</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {students.map((student) => {
                  const studentAssessments = store.getAssessmentsForStudent(student.id);
                  const summary = calculateStudentCas(studentAssessments, gradeBands);

                  return (
                    <tr key={student.id} className="hover:bg-slate-50/50">
                      <td className="p-3.5 font-bold text-slate-900">#{student.rollNo}</td>
                      <td className="p-3.5">
                        <div className="font-bold text-slate-900">{student.nameEn}</div>
                        <div className="text-slate-500 font-nepali text-[11px]">{student.nameNe}</div>
                      </td>
                      <td className="p-3.5 text-center text-slate-600">
                        {summary.assessedCount} items
                      </td>
                      <td className="p-3.5 text-center font-bold text-slate-900">
                        {summary.totalScore} / {summary.maxScore}
                      </td>
                      <td className="p-3.5 text-center font-bold text-blue-900">
                        {summary.percentage}%
                      </td>
                      <td className="p-3.5 text-center">
                        <span className="font-black text-sm px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-900">
                          {summary.gradeLetter}
                        </span>
                      </td>
                      <td className="p-3.5 text-center">
                        {summary.remedialNeededCount > 0 ? (
                          <span className="text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-full">
                            Needs Remedial ({summary.remedialNeededCount})
                          </span>
                        ) : summary.remedialCompletedCount > 0 ? (
                          <span className="text-[10px] font-bold bg-blue-50 text-asynex-900 border border-blue-200 px-2 py-0.5 rounded-full">
                            Reassessed ({summary.remedialCompletedCount})
                          </span>
                        ) : (
                          <span className="text-[10px] text-emerald-700 font-semibold">Clear</span>
                        )}
                      </td>
                      <td className="p-3.5 text-right">
                        <button
                          onClick={() => setSelectedStudentForReport(student)}
                          className="h-8 px-3 rounded-lg bg-asynex-900 text-white hover:bg-asynex-800 text-xs font-semibold transition"
                        >
                          Print / PDF
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: SCHOOL SYLLABUS VISIBILITY (Principal rules) */}
      {activeTab === 'syllabus' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-asynex-900" />
              <h3 className="font-bold text-slate-900 text-base">Official Syllabus & Chapter Visibility</h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              <strong>School-side Rules:</strong> Asynex staff maintains the official CDC syllabus and indicators. Principals see it in read-only mode. You can hide units your school does not teach this term (hidden units are automatically excluded from teacher mark sheets), but official names and ratings cannot be modified.
            </p>

            <div className="pt-2">
              <SyllabusStudio isReadOnly={true} />
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: CUSTOM GRADE BANDS */}
      {activeTab === 'gradeBands' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-base">School Custom Percentage-to-Grade Bands</h3>
              <p className="text-xs text-slate-500">
                Rule: Never hard-code grade bands. The school sets its own percentage cutoff ranges.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[11px]">
                  <th className="p-3">Grade</th>
                  <th className="p-3">Min %</th>
                  <th className="p-3">Max %</th>
                  <th className="p-3">GPA</th>
                  <th className="p-3">English Remark</th>
                  <th className="p-3">Nepali Remark</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {gradeBands.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/50">
                    <td className="p-3 font-black text-sm text-slate-900">{b.gradeLetter}</td>
                    <td className="p-3 font-semibold text-slate-700">{b.minPercent}%</td>
                    <td className="p-3 font-semibold text-slate-700">{b.maxPercent}%</td>
                    <td className="p-3 font-mono text-slate-600">{b.gpaPoint.toFixed(1)}</td>
                    <td className="p-3 font-medium text-slate-800">{b.remarksEn}</td>
                    <td className="p-3 font-nepali text-slate-600">{b.remarksNe}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 7: ANNOUNCEMENTS / PUSH NOTIFICATIONS */}
      {activeTab === 'announcements' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          <form onSubmit={handleSendAnnouncement} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <Bell className="w-5 h-5 text-asynex-900" />
              <h3 className="font-bold text-slate-900 text-sm">Send Push Announcement (FCM)</h3>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Target Group</label>
              <select
                value={annTarget}
                onChange={(e) => setAnnTarget(e.target.value as any)}
                className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs"
              >
                <option value="all">All Guardians & Teachers</option>
                <option value="parents">All Guardians Only</option>
                <option value="teachers">All Teachers Only</option>
                <option value="grade">Grade 4 Only</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Announcement Title</label>
              <input
                type="text"
                placeholder="e.g. CAS Term 1 Progress Report Card Released"
                value={annTitle}
                onChange={(e) => setAnnTitle(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Message Content</label>
              <textarea
                rows={4}
                placeholder="Enter details for parents and teachers..."
                value={annMessage}
                onChange={(e) => setAnnMessage(e.target.value)}
                className="w-full p-3 rounded-xl border border-slate-300 text-xs"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full h-11 bg-asynex-900 hover:bg-asynex-800 text-white font-semibold text-xs rounded-xl shadow-md transition flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span>Broadcast Push Notification</span>
            </button>
          </form>

          {/* Announcement Sent History */}
          <div className="md:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 text-base">Broadcast History</h3>
            <div className="space-y-3">
              {announcements.map((ann) => (
                <div key={ann.id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 text-xs">{ann.title}</span>
                    <span className="text-[10px] text-slate-400 font-mono">{ann.sentAt}</span>
                  </div>
                  <p className="text-xs text-slate-600">{ann.message}</p>
                  <div className="text-[10px] text-asynex-900 font-semibold pt-1">
                    Sent to: {ann.target.toUpperCase()} by {ann.sentBy}
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* TAB 8: PARENT INBOX */}
      {activeTab === 'inbox' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-6">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-asynex-900" />
            <h3 className="font-bold text-slate-900 text-base">Guardian Inquiries & Messages</h3>
          </div>

          <div className="space-y-4">
            {messages.map((thread) => (
              <div key={thread.id} className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-bold text-slate-900 text-sm">{thread.subject}</span>
                    <div className="text-xs text-slate-500">
                      From: {thread.guardianName} (Student: {thread.studentName})
                    </div>
                  </div>
                  <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                    thread.status === 'resolved'
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-amber-50 text-amber-800 border-amber-200'
                  }`}>
                    {thread.status.toUpperCase()}
                  </span>
                </div>

                {/* Messages conversation */}
                <div className="space-y-2 pt-2">
                  {thread.messages.map((m) => (
                    <div
                      key={m.id}
                      className={`p-3 rounded-xl text-xs max-w-xl ${
                        m.senderRole === 'school_admin'
                          ? 'bg-blue-50 text-asynex-900 ml-auto border border-blue-200'
                          : 'bg-white text-slate-800 border border-slate-200'
                      }`}
                    >
                      <div className="font-bold text-[11px] mb-0.5">{m.senderName}:</div>
                      <div>{m.text}</div>
                      <div className="text-[9px] text-slate-400 text-right mt-1 font-mono">{m.timestamp}</div>
                    </div>
                  ))}
                </div>

                {/* Reply Box */}
                <div className="flex gap-2 pt-2">
                  <input
                    type="text"
                    placeholder="Type official reply to guardian..."
                    value={replyText[thread.id] || ''}
                    onChange={(e) => setReplyText({ ...replyText, [thread.id]: e.target.value })}
                    className="flex-1 h-10 px-3 rounded-xl border border-slate-300 text-xs"
                  />
                  <button
                    onClick={() => handleSendReply(thread.id, thread.subject, thread.studentId, thread.studentName, thread.guardianId, thread.guardianName)}
                    className="h-10 px-4 bg-asynex-900 text-white rounded-xl text-xs font-semibold hover:bg-asynex-800"
                  >
                    Reply
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 9: AUDIT LOGS */}
      {activeTab === 'logs' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-asynex-900" />
            <h3 className="font-bold text-slate-900 text-base">School Activity Log & Mark Entry Audit Trail</h3>
          </div>
          <p className="text-xs text-slate-500">
            Immutable audit record of all teachers entering or changing CAS ratings, editing window changes, and announcements.
          </p>

          <div className="overflow-x-auto pt-2">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[11px]">
                  <th className="pb-2">Timestamp</th>
                  <th className="pb-2">User</th>
                  <th className="pb-2">Role</th>
                  <th className="pb-2">Action</th>
                  <th className="pb-2">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td className="py-2.5 font-mono text-[11px] text-slate-500">{log.timestamp}</td>
                    <td className="py-2.5 font-bold text-slate-900">{log.userName}</td>
                    <td className="py-2.5 capitalize text-slate-600">{log.userRole.replace('_', ' ')}</td>
                    <td className="py-2.5">
                      <span className="font-semibold text-blue-900 bg-blue-50 px-2 py-0.5 rounded text-[10px]">
                        {log.action}
                      </span>
                    </td>
                    <td className="py-2.5 text-slate-700">{log.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL: ADD TEACHER */}
      {showAddTeacherModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white rounded-xl shadow-xl border border-slate-200 p-6 space-y-4">
            <h3 className="font-bold text-slate-900 text-base">Add New Subject Teacher</h3>
            <form onSubmit={handleAddTeacher} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Teacher Full Name</label>
                <input
                  type="text"
                  placeholder="e.g. Damyanti Sharma"
                  value={teacherName}
                  onChange={(e) => {
                    const name = e.target.value;
                    setTeacherName(name);
                    if (!teacherEmail || teacherEmail.endsWith(`@${schoolDomain}`)) {
                      setTeacherEmail(store.generateTeacherEmail(schoolId, name));
                    }
                  }}
                  className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs"
                  required
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-semibold text-slate-700">Teacher Login ID / Username / Email</label>
                  <span className="text-[10px] font-mono text-blue-700 font-bold bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                    Domain: @{schoolDomain}
                  </span>
                </div>
                <input
                  type="text"
                  placeholder={`e.g. ${store.generateTeacherEmail(schoolId, 'Damyanti Sharma')}`}
                  value={teacherEmail}
                  onChange={(e) => setTeacherEmail(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs font-mono font-semibold"
                  required
                />
                <p className="text-[10px] text-slate-500 mt-1">
                  Accepts institutional email (e.g. <code>damyanti.sharma@{schoolDomain}</code>) or username. Automatically adopts the school's domain.
                </p>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Phone Number</label>
                <input
                  type="tel"
                  placeholder="+977-9841000000"
                  value={teacherPhone}
                  onChange={(e) => setTeacherPhone(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Default Login Password</label>
                <input
                  type="text"
                  placeholder="Teacher@123"
                  value={teacherDefaultPassword}
                  onChange={(e) => setTeacherDefaultPassword(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs font-mono bg-slate-50 font-bold text-slate-900"
                  required
                />
                <p className="text-[10px] text-slate-500 mt-1">
                  The teacher will be required to change this to their personal password on first login.
                </p>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddTeacherModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-asynex-900 text-white font-semibold hover:bg-asynex-800"
                >
                  Save & Generate Credentials
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ASSIGN TEACHER */}
      {showAssignModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white rounded-xl shadow-xl border border-slate-200 p-6 space-y-4">
            <h3 className="font-bold text-slate-900 text-base">Assign Teacher to Class & Subject</h3>
            <form onSubmit={handleAssignTeacher} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Select Teacher</label>
                <select
                  value={assignTeacherId}
                  onChange={(e) => setAssignTeacherId(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs"
                  required
                >
                  <option value="">Select a teacher...</option>
                  {teachers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.email})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Grade (1 - 5)</label>
                  <select
                    value={assignGrade}
                    onChange={(e) => setAssignGrade(Number(e.target.value))}
                    className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs"
                  >
                    {[1, 2, 3, 4, 5].map((g) => (
                      <option key={g} value={g}>Grade {g}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Section</label>
                  <input
                    type="text"
                    value={assignSection}
                    onChange={(e) => setAssignSection(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Subject (विषय)</label>
                <select
                  value={assignSubject}
                  onChange={(e) => setAssignSubject(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs bg-white text-slate-900"
                >
                  {store.getSubjects().map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAssignModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-asynex-900 text-white font-semibold hover:bg-asynex-800"
                >
                  Assign Pair
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: SINGLE STUDENT ADD */}
      {showAddStudentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-white rounded-xl shadow-xl border border-slate-200 p-6 space-y-4">
            <h3 className="font-bold text-slate-900 text-base">Enroll Student</h3>
            <form onSubmit={handleAddStudent} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Name in English</label>
                  <input
                    type="text"
                    placeholder="Nirab Baraha"
                    value={stuNameEn}
                    onChange={(e) => setStuNameEn(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Name in Nepali</label>
                  <input
                    type="text"
                    placeholder="निरब बराह"
                    value={stuNameNe}
                    onChange={(e) => setStuNameNe(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs font-nepali"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Roll Number</label>
                  <input
                    type="number"
                    value={stuRoll}
                    onChange={(e) => setStuRoll(Number(e.target.value))}
                    className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Grade (1-5)</label>
                  <input
                    type="number"
                    min={1}
                    max={5}
                    value={stuGrade}
                    onChange={(e) => setStuGrade(Number(e.target.value))}
                    className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Section</label>
                  <input
                    type="text"
                    value={stuSection}
                    onChange={(e) => setStuSection(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Guardian Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Ranjeet Kurmi"
                    value={stuGuardianName}
                    onChange={(e) => setStuGuardianName(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Guardian Phone</label>
                  <input
                    type="tel"
                    placeholder="+977-9800000000"
                    value={stuGuardianPhone}
                    onChange={(e) => setStuGuardianPhone(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
              </div>

              {/* Student Login Credentials Setup */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
                <div className="flex items-center gap-1.5 font-bold text-slate-900 text-[11px]">
                  <KeyRound className="w-3.5 h-3.5 text-asynex-900" />
                  <span>Student Login Account & Default Password</span>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-[10px] font-semibold text-slate-600">Student Login ID</label>
                      <span className="text-[9px] font-mono text-blue-700 font-bold bg-blue-50 px-1 rounded">@{schoolDomain}</span>
                    </div>
                    <input
                      type="text"
                      placeholder={stuNameEn ? store.generateStudentEmail(schoolId, stuNameEn, stuRoll || '11') : `e.g. nirab.11@${schoolDomain}`}
                      value={stuLoginId}
                      onChange={(e) => setStuLoginId(e.target.value)}
                      className="w-full h-9 px-3 rounded-lg border border-slate-300 text-xs font-mono bg-white"
                    />
                    <p className="text-[9px] text-slate-400 mt-0.5">
                      Auto-generated as <code>{store.generateStudentEmail(schoolId, stuNameEn || 'student', stuRoll || '11')}</code> if left empty.
                    </p>
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-600 mb-1">Default Password</label>
                    <input
                      type="text"
                      placeholder="Student@123"
                      value={stuDefaultPassword}
                      onChange={(e) => setStuDefaultPassword(e.target.value)}
                      className="w-full h-9 px-3 rounded-lg border border-slate-300 text-xs font-mono font-bold text-slate-900 bg-white"
                      required
                    />
                  </div>
                </div>
                <p className="text-[10px] text-slate-500">
                  Student/guardian will use this default password initially and will be prompted to set their private password upon first login.
                </p>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddStudentModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-asynex-900 text-white font-semibold hover:bg-asynex-800"
                >
                  Enroll & Generate Login
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: BULK STUDENT IMPORT (FILE UPLOAD & PARSER) */}
      {showBulkStudentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/70 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col">
            
            {/* Modal Header */}
            <div className="bg-slate-900 p-5 text-white flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-600/20 text-blue-400 border border-blue-500/30 flex items-center justify-center font-bold">
                  <Upload className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base leading-tight">Bulk Import Students via CSV File</h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Upload a .csv file from Excel or Google Sheets to batch enroll students & auto-provision logins.
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setShowBulkStudentModal(false);
                  setBulkResult(null);
                  setSelectedCsvFile(null);
                  setCsvParsedPreview([]);
                  setStudentCsvText('');
                }}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            {/* Mode Switcher & Template Bar */}
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 pt-3">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setCsvImportTab('upload')}
                  className={`pb-2.5 px-3.5 text-xs font-semibold flex items-center gap-1.5 border-b-2 transition ${
                    csvImportTab === 'upload'
                      ? 'border-slate-900 text-slate-900'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Upload className="w-3.5 h-3.5 text-blue-600" />
                  <span>Upload .CSV File</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCsvImportTab('paste')}
                  className={`pb-2.5 px-3.5 text-xs font-semibold flex items-center gap-1.5 border-b-2 transition ${
                    csvImportTab === 'paste'
                      ? 'border-slate-900 text-slate-900'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5 text-slate-600" />
                  <span>Paste CSV Text</span>
                </button>
              </div>

              <button
                type="button"
                onClick={downloadStudentTemplate}
                className="pb-2.5 text-xs text-blue-700 hover:text-blue-900 font-semibold flex items-center gap-1 hover:underline"
                title="Download pre-formatted sample Excel/CSV template"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Sample CSV Template</span>
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-4 text-xs flex-1">
              
              {/* Import Result Notification */}
              {bulkResult && (
                <div className={`p-4 rounded-xl text-xs border space-y-2 ${
                  bulkResult.errors.length === 0
                    ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                    : 'bg-amber-50 text-amber-900 border-amber-200'
                }`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 font-bold">
                      <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                      <span>Successfully enrolled {bulkResult.successCount} students with default login accounts!</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setShowBulkStudentModal(false);
                        setShowAllStudentsSlip(true);
                      }}
                      className="px-3 py-1 bg-white hover:bg-emerald-100 text-emerald-900 border border-emerald-300 rounded-lg text-xs font-bold flex items-center gap-1 transition shadow-2xs"
                    >
                      <Printer className="w-3.5 h-3.5 text-emerald-700" />
                      <span>Print Credentials Roster</span>
                    </button>
                  </div>
                  {bulkResult.errors.length > 0 && (
                    <div className="mt-2 pt-2 border-t border-amber-200 space-y-0.5 text-[11px] text-amber-800">
                      <div className="font-semibold">Import Notes:</div>
                      {bulkResult.errors.map((err, i) => <div key={i}>• {err}</div>)}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 1: CSV FILE UPLOAD (DRAG & DROP ZONE) */}
              {csvImportTab === 'upload' && (
                <div className="space-y-3">
                  <input
                    type="file"
                    ref={csvFileInputRef}
                    accept=".csv,text/csv,text/plain"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleCsvFileSelect(file);
                    }}
                  />

                  {!selectedCsvFile ? (
                    <div
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragOver(true);
                      }}
                      onDragLeave={() => setIsDragOver(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setIsDragOver(false);
                        const file = e.dataTransfer.files?.[0];
                        if (file) handleCsvFileSelect(file);
                      }}
                      onClick={() => csvFileInputRef.current?.click()}
                      className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition flex flex-col items-center justify-center gap-3 ${
                        isDragOver
                          ? 'border-blue-600 bg-blue-50/60'
                          : 'border-slate-300 hover:border-slate-400 bg-slate-50/50 hover:bg-slate-50'
                      }`}
                    >
                      <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-blue-600 shadow-sm">
                        <Upload className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-slate-800">
                          Click to browse or drag and drop your .csv file here
                        </div>
                        <p className="text-xs text-slate-500 mt-1">
                          Accepts CSV files with headers: <code>RollNo, Grade, Section, NameEnglish, NameNepali, GuardianPhone</code>
                        </p>
                      </div>
                      <span className="px-4 py-2 bg-white border border-slate-300 rounded-xl text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-100 transition">
                        Select CSV File
                      </span>
                    </div>
                  ) : (
                    /* Selected File Card */
                    <div className="p-4 bg-blue-50/50 border border-blue-200 rounded-2xl flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="font-bold text-slate-900 text-sm flex items-center gap-2">
                            <span>{csvFileName}</span>
                            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                              {csvParsedPreview.length} Students Detected
                            </span>
                          </div>
                          <div className="text-slate-500 text-[11px] mt-0.5">
                            {(selectedCsvFile.size / 1024).toFixed(1)} KB • Ready for validation & import
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => csvFileInputRef.current?.click()}
                        className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs shadow-2xs transition"
                      >
                        Change File
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: PASTE RAW CSV TEXT */}
              {csvImportTab === 'paste' && (
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-slate-700">
                    Paste CSV Rows:
                  </label>
                  <textarea
                    rows={6}
                    value={studentCsvText}
                    onChange={(e) => {
                      setStudentCsvText(e.target.value);
                      const parsed = parseCsvToStudents(e.target.value);
                      setCsvParsedPreview(parsed);
                    }}
                    placeholder="RollNo,Grade,Section,NameEnglish,NameNepali,GuardianName,GuardianPhone,GuardianEmail,DateOfBirthBS&#10;11,4,A,Nirab Baraha,निरब बराह,Ranjeet Kurmi,+977-9841223344,ranjeet.kurmi@gmail.com,2071-06-12"
                    className="w-full p-3 font-mono text-xs border border-slate-300 rounded-xl bg-slate-50"
                  />
                  <p className="text-[10px] text-slate-500">
                    Paste rows with comma separation. First row should contain column titles.
                  </p>
                </div>
              )}

              {/* LIVE PREVIEW OF PARSED STUDENTS */}
              {csvParsedPreview.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-slate-200">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 text-xs">
                      Live Pre-Import Preview ({csvParsedPreview.length} students):
                    </span>
                    <span className="text-[11px] text-slate-500">
                      Showing first {Math.min(5, csvParsedPreview.length)} of {csvParsedPreview.length}
                    </span>
                  </div>

                  <div className="border border-slate-200 rounded-xl overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="bg-slate-50 text-slate-500 uppercase tracking-wider text-[10px] border-b border-slate-200">
                          <th className="p-2">Roll</th>
                          <th className="p-2">English Name</th>
                          <th className="p-2">नेपाली नाम</th>
                          <th className="p-2">Class</th>
                          <th className="p-2">Guardian Phone</th>
                          <th className="p-2">Default Password</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {csvParsedPreview.slice(0, 5).map((s, idx) => (
                          <tr key={idx} className="hover:bg-slate-50/50">
                            <td className="p-2 font-bold text-slate-900">#{s.rollNo}</td>
                            <td className="p-2 font-semibold text-slate-900">{s.nameEn}</td>
                            <td className="p-2 font-nepali text-slate-600">{s.nameNe}</td>
                            <td className="p-2">
                              <span className="bg-slate-100 px-1.5 py-0.5 rounded text-[10px] font-semibold">
                                {s.grade}-{s.section}
                              </span>
                            </td>
                            <td className="p-2 text-slate-600 font-mono text-[11px]">{s.guardianPhone}</td>
                            <td className="p-2">
                              <span className="font-mono bg-amber-50 text-amber-900 px-1.5 py-0.5 rounded border border-amber-200 text-[10px] font-bold">
                                {DEFAULT_STUDENT_PASSWORD}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Instructions banner */}
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-[11px] text-blue-900 leading-relaxed">
                <strong>🔒 स्वतः संस्थागत खाता निर्माण (@{schoolDomain}):</strong> प्रत्येक विद्यार्थीको लागि <code>name.roll@{schoolDomain}</code> ढाँचामा स्वचालित रूपमा संस्थागत लगइन खाता सिर्जना हुनेछ र प्रारम्भिक पासवर्ड <code>{DEFAULT_STUDENT_PASSWORD}</code> सेट गरिनेछ। विद्यार्थी वा अभिभावकले पहिलो पटक लगइन गर्दा आफ्नो व्यक्तिगत पासवर्ड सेट गर्नुपर्नेछ।
              </div>

            </div>

            {/* Footer Buttons */}
            <div className="flex items-center justify-between p-4 border-t border-slate-200 bg-slate-50">
              <button
                type="button"
                onClick={() => {
                  setShowBulkStudentModal(false);
                  setBulkResult(null);
                  setSelectedCsvFile(null);
                  setCsvParsedPreview([]);
                  setStudentCsvText('');
                }}
                className="px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs transition"
              >
                Close
              </button>

              <button
                type="button"
                onClick={handleBulkImportStudents}
                disabled={csvParsedPreview.length === 0}
                className={`px-5 py-2.5 rounded-xl text-white font-semibold text-xs flex items-center gap-1.5 transition active:scale-95 shadow-sm ${
                  csvParsedPreview.length === 0
                    ? 'bg-slate-400 cursor-not-allowed opacity-60'
                    : 'bg-slate-900 hover:bg-slate-800'
                }`}
              >
                <Upload className="w-3.5 h-3.5" />
                <span>
                  {csvParsedPreview.length > 0
                    ? `Confirm & Import ${csvParsedPreview.length} Students`
                    : 'Import Students'}
                </span>
              </button>
            </div>

          </div>
        </div>
      )}

      {/* MODAL: LOGIN CREDENTIALS GENERATED / RESET */}
      {credentialsModal?.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="w-full max-w-md bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden">
            <div className="bg-asynex-900 p-5 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center font-bold">
                  <KeyRound className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm leading-tight">{credentialsModal.title}</h3>
                  <div className="text-[11px] text-blue-200">
                    {credentialsModal.role} • {credentialsModal.userName}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setCredentialsModal(null)}
                className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center text-slate-300 hover:text-white"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-start gap-2.5 text-xs text-emerald-800">
                <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                <div className="leading-relaxed">
                  <strong>Academic Records Preserved:</strong> All continuous assessment ratings, remedial records, class pairings, and grades remain 100% intact.
                </div>
              </div>

              <div className="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs">
                <div>
                  <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
                    Login ID / Email
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      readOnly
                      value={credentialsModal.loginId}
                      className="flex-1 h-9 px-3 bg-white border border-slate-300 rounded-xl font-mono text-slate-900 font-semibold"
                    />
                    <button
                      onClick={() => handleCopy('modal_login', credentialsModal.loginId)}
                      className="h-9 px-3 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-xl flex items-center gap-1 font-semibold text-xs shadow-2xs transition"
                    >
                      {copiedKey === 'modal_login' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedKey === 'modal_login' ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                </div>

                <div>
                  <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
                    Default Password
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type={showPasswordInModal ? 'text' : 'password'}
                      readOnly
                      value={credentialsModal.defaultPassword}
                      className="flex-1 h-9 px-3 bg-white border border-slate-300 rounded-xl font-mono text-slate-900 font-bold tracking-wider"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPasswordInModal(!showPasswordInModal)}
                      className="h-9 w-9 bg-white border border-slate-300 hover:bg-slate-50 text-slate-600 rounded-xl flex items-center justify-center transition"
                      title={showPasswordInModal ? 'Hide password' : 'Show password'}
                    >
                      {showPasswordInModal ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      onClick={() => handleCopy('modal_pwd', credentialsModal.defaultPassword)}
                      className="h-9 px-3 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-xl flex items-center gap-1 font-semibold text-xs shadow-2xs transition"
                    >
                      {copiedKey === 'modal_pwd' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedKey === 'modal_pwd' ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-blue-50 border border-blue-200 rounded-2xl text-[11px] text-blue-900 leading-relaxed">
                <strong>Next Step:</strong> Share this Login ID and Default Password with the {credentialsModal.role.toLowerCase()}. Upon their first sign in, the system will prompt them to set their own permanent password.
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  onClick={() => {
                    const text = `Asynex Siksha Login Credentials:\nName: ${credentialsModal.userName}\nRole: ${credentialsModal.role}\nLogin ID: ${credentialsModal.loginId}\nDefault Password: ${credentialsModal.defaultPassword}\nNote: You will be prompted to change your password to a private password on first login.`;
                    handleCopy('modal_all', text);
                  }}
                  className="flex-1 h-11 bg-asynex-900 hover:bg-asynex-800 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm active:scale-95 transition"
                >
                  {copiedKey === 'modal_all' ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedKey === 'modal_all' ? 'All Credentials Copied!' : 'Copy Credentials'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="h-11 px-4 border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition active:scale-95 shadow-2xs"
                  title="Print credentials slip"
                >
                  <Printer className="w-4 h-4 text-slate-700" />
                  <span>Print Slip</span>
                </button>
                <button
                  onClick={() => setCredentialsModal(null)}
                  className="h-11 px-5 border border-slate-300 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-50"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: EDIT TEACHER CREDENTIALS */}
      {editingTeacher && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
            <div className="bg-slate-900 p-5 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-600/20 text-blue-400 border border-blue-500/30 flex items-center justify-center font-bold">
                  <KeyRound className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm">Edit Teacher Credentials</h3>
                  <p className="text-[11px] text-slate-400">{editingTeacher.name}</p>
                </div>
              </div>
              <button
                onClick={() => setEditingTeacher(null)}
                className="text-slate-400 hover:text-white"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditTeacher} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Teacher Full Name</label>
                <input
                  type="text"
                  value={editTeacherName}
                  onChange={(e) => setEditTeacherName(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs font-semibold"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Teacher Login ID / Username / Email</label>
                <input
                  type="text"
                  value={editTeacherLoginId}
                  onChange={(e) => setEditTeacherLoginId(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs font-mono font-semibold"
                  required
                />
                <p className="text-[10px] text-slate-500 mt-1">Accepts plain username or email. Used to log in to CAS.</p>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Phone Number</label>
                <input
                  type="tel"
                  value={editTeacherPhone}
                  onChange={(e) => setEditTeacherPhone(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs font-mono"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-semibold text-slate-700">Login Password</label>
                  <button
                    type="button"
                    onClick={() => setEditTeacherPassword(DEFAULT_TEACHER_PASSWORD)}
                    className="text-[11px] text-blue-700 hover:underline font-semibold"
                  >
                    Reset to Default ({DEFAULT_TEACHER_PASSWORD})
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showEditTeacherPassword ? 'text' : 'password'}
                    value={editTeacherPassword}
                    onChange={(e) => setEditTeacherPassword(e.target.value)}
                    className="w-full h-10 px-3 pr-9 rounded-xl border border-slate-300 text-xs font-mono font-bold text-slate-900 bg-slate-50"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowEditTeacherPassword(!showEditTeacherPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showEditTeacherPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingTeacher(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-slate-900 text-white font-semibold hover:bg-slate-800"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: EDIT STUDENT CREDENTIALS */}
      {editingStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
            <div className="bg-slate-900 p-5 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center font-bold">
                  <KeyRound className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm">Edit Student Login Account</h3>
                  <p className="text-[11px] text-slate-400">{editingStudent.nameEn} (Roll #{editingStudent.rollNo})</p>
                </div>
              </div>
              <button
                onClick={() => setEditingStudent(null)}
                className="text-slate-400 hover:text-white"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditStudent} className="p-6 space-y-4 text-xs">
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                <div className="text-[11px] font-semibold text-slate-600">Student & Class:</div>
                <div className="font-bold text-slate-900 text-sm mt-0.5">
                  {editingStudent.nameEn} ({editingStudent.nameNe}) • Grade {editingStudent.grade}-{editingStudent.section}
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Student Login ID / Username</label>
                <input
                  type="text"
                  value={editStudentLoginId}
                  onChange={(e) => setEditStudentLoginId(e.target.value)}
                  placeholder="e.g. stu.101 or aarav.sharma"
                  className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs font-mono font-semibold"
                  required
                />
                <p className="text-[10px] text-slate-500 mt-1">Student or parent will use this ID to sign in.</p>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-semibold text-slate-700">Login Password</label>
                  <button
                    type="button"
                    onClick={() => setEditStudentPassword(DEFAULT_STUDENT_PASSWORD)}
                    className="text-[11px] text-blue-700 hover:underline font-semibold"
                  >
                    Reset to Default ({DEFAULT_STUDENT_PASSWORD})
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showEditStudentPassword ? 'text' : 'password'}
                    value={editStudentPassword}
                    onChange={(e) => setEditStudentPassword(e.target.value)}
                    className="w-full h-10 px-3 pr-9 rounded-xl border border-slate-300 text-xs font-mono font-bold text-slate-900 bg-slate-50"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowEditStudentPassword(!showEditStudentPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showEditStudentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingStudent(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-slate-900 text-white font-semibold hover:bg-slate-800"
                >
                  Save Credentials
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ALL TEACHERS CREDENTIALS HANDOVER SLIP */}
      {showAllTeachersSlip && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/70 backdrop-blur-sm overflow-y-auto print:p-0 print:bg-white print:fixed print:inset-0">
          <div className="w-full max-w-3xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col print:border-none print:shadow-none print:max-w-none">
            
            {/* Header */}
            <div className="bg-slate-900 p-5 text-white flex items-center justify-between border-b border-slate-800 print:bg-slate-900 print:text-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center font-bold">
                  <Printer className="w-5 h-5 text-blue-300" />
                </div>
                <div>
                  <h3 className="font-bold text-base leading-tight">School Teachers Credentials Slip</h3>
                  <p className="text-xs text-slate-400 mt-0.5">{school.name} • Official Staff Handover</p>
                </div>
              </div>
              <button
                onClick={() => setShowAllTeachersSlip(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 print:hidden"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            {/* Slip Content */}
            <div className="p-6 overflow-y-auto space-y-4 text-xs">
              <div className="text-center pb-3 border-b border-slate-200">
                <div className="text-[10px] uppercase font-mono font-bold tracking-widest text-blue-700">
                  Asynex Siksha CAS • Official Teacher Login Handover
                </div>
                <h3 className="text-base font-bold text-slate-900 mt-0.5">{school.name}</h3>
                <p className="text-[11px] text-slate-500">
                  {school.address}, {school.municipality} • School Code: {school.schoolCode || '270450012'}
                </p>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 uppercase tracking-wider text-[10px] border-b border-slate-200">
                      <th className="p-2.5">#</th>
                      <th className="p-2.5">Teacher Name</th>
                      <th className="p-2.5">Login ID / Username</th>
                      <th className="p-2.5">Phone</th>
                      <th className="p-2.5">Default / Active Password</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {teachers.map((t, i) => (
                      <tr key={t.id}>
                        <td className="p-2.5 font-bold text-slate-400">{i + 1}</td>
                        <td className="p-2.5 font-semibold text-slate-900">{t.name}</td>
                        <td className="p-2.5 font-mono font-bold text-blue-700 select-all">{t.email}</td>
                        <td className="p-2.5 text-slate-600">{t.phone || 'N/A'}</td>
                        <td className="p-2.5">
                          <span className="font-mono font-bold bg-amber-50 text-amber-900 px-2 py-0.5 rounded border border-amber-200 text-[11px] select-all">
                            {t.password || t.defaultPassword || DEFAULT_TEACHER_PASSWORD}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-[11px] text-blue-800 leading-relaxed">
                <strong>🔒 सुरक्षा निर्देशन:</strong> शिक्षकहरूले पहिलो पटक लगइन गर्दा आफ्नो व्यक्तिगत गोप्य पासवर्ड राख्न अनिवार्य गरिएको छ। यो क्रेडेंशल सुरक्षित राख्नुहोस्।
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 pt-2 print:hidden">
                <button
                  type="button"
                  onClick={() => {
                    let text = `--- ASYNEX SIKSHA CAS TEACHER CREDENTIALS ---\n`;
                    text += `School: ${school.name}\n`;
                    text += `School Code: ${school.schoolCode || '270450012'}\n\n`;
                    teachers.forEach((t, i) => {
                      text += `${i + 1}. ${t.name} | Login: ${t.email} | Pwd: ${t.password || t.defaultPassword || DEFAULT_TEACHER_PASSWORD}\n`;
                    });
                    text += `\nPortal URL: ${window.location.origin}\n`;
                    text += `----------------------------------------------`;
                    handleCopy('all_teachers_slip', text);
                  }}
                  className="flex-1 h-10 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition active:scale-95 shadow-sm"
                >
                  {copiedKey === 'all_teachers_slip' ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedKey === 'all_teachers_slip' ? 'Copied All Teacher Credentials!' : 'Copy All Teacher Credentials'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="h-10 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs flex items-center gap-1.5 transition active:scale-95 shadow-2xs"
                >
                  <Printer className="w-4 h-4 text-slate-700" />
                  <span>Print Slip</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowAllTeachersSlip(false)}
                  className="h-10 px-4 rounded-xl border border-slate-200 text-slate-700 font-semibold text-xs hover:bg-slate-50"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: ALL STUDENTS CREDENTIALS ROSTER */}
      {showAllStudentsSlip && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/70 backdrop-blur-sm overflow-y-auto print:p-0 print:bg-white print:fixed print:inset-0">
          <div className="w-full max-w-4xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col print:border-none print:shadow-none print:max-w-none">
            
            {/* Header */}
            <div className="bg-slate-900 p-5 text-white flex items-center justify-between border-b border-slate-800 print:bg-slate-900 print:text-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center font-bold">
                  <Printer className="w-5 h-5 text-amber-300" />
                </div>
                <div>
                  <h3 className="font-bold text-base leading-tight">Student Login Accounts Roster</h3>
                  <p className="text-xs text-slate-400 mt-0.5">{school.name} • Class Roster Handover</p>
                </div>
              </div>
              <button
                onClick={() => setShowAllStudentsSlip(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 print:hidden"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 overflow-y-auto space-y-4 text-xs">
              <div className="text-center pb-3 border-b border-slate-200">
                <div className="text-[10px] uppercase font-mono font-bold tracking-widest text-blue-700">
                  Asynex Siksha CAS • Student & Guardian Credential Handover
                </div>
                <h3 className="text-base font-bold text-slate-900 mt-0.5">{school.name}</h3>
                <p className="text-[11px] text-slate-500">
                  {school.address}, {school.municipality} • Total Students: {students.length}
                </p>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 uppercase tracking-wider text-[10px] border-b border-slate-200">
                      <th className="p-2.5">Roll</th>
                      <th className="p-2.5">Student Name</th>
                      <th className="p-2.5">Grade</th>
                      <th className="p-2.5">Student Login ID</th>
                      <th className="p-2.5">Default Password</th>
                      <th className="p-2.5">Guardian Phone</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {students.map((s) => {
                      const sUser = store.getStudentUser(s.id);
                      const sLogin = sUser?.email || store.generateStudentEmail(schoolId, s.nameEn, s.rollNo);
                      const sPwd = sUser?.password || sUser?.defaultPassword || DEFAULT_STUDENT_PASSWORD;
                      return (
                        <tr key={s.id}>
                          <td className="p-2.5 font-bold text-slate-900">#{s.rollNo}</td>
                          <td className="p-2.5 font-semibold text-slate-900">
                            {s.nameEn}
                            <div className="text-[10px] text-slate-500 font-nepali">{s.nameNe}</div>
                          </td>
                          <td className="p-2.5 font-medium text-slate-700">Grade {s.grade}-{s.section}</td>
                          <td className="p-2.5 font-mono font-bold text-blue-700 select-all">{sLogin}</td>
                          <td className="p-2.5">
                            <span className="font-mono font-bold bg-amber-50 text-amber-900 px-2 py-0.5 rounded border border-amber-200 text-[11px] select-all">
                              {sPwd}
                            </span>
                          </td>
                          <td className="p-2.5 text-slate-600">{s.guardianPhone}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-[11px] text-blue-800 leading-relaxed">
                <strong>🔒 सुरक्षा निर्देशन:</strong> विद्यार्थी/अभिभावकले पहिलो पटक लगइन गर्दा आफ्नो व्यक्तिगत गोप्य पासवर्ड परिवर्तन गर्नुपर्नेछ।
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 pt-2 print:hidden">
                <button
                  type="button"
                  onClick={() => {
                    let text = `--- ASYNEX SIKSHA CAS STUDENT CREDENTIALS ROSTER ---\n`;
                    text += `School: ${school.name}\n\n`;
                    students.forEach((s) => {
                      const sUser = store.getStudentUser(s.id);
                      const sLogin = sUser?.email || store.generateStudentEmail(schoolId, s.nameEn, s.rollNo);
                      const sPwd = sUser?.password || sUser?.defaultPassword || DEFAULT_STUDENT_PASSWORD;
                      text += `Roll #${s.rollNo} | ${s.nameEn} | Login: ${sLogin} | Pwd: ${sPwd}\n`;
                    });
                    text += `\nPortal URL: ${window.location.origin}\n`;
                    text += `------------------------------------------------------`;
                    handleCopy('all_students_slip', text);
                  }}
                  className="flex-1 h-10 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition active:scale-95 shadow-sm"
                >
                  {copiedKey === 'all_students_slip' ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedKey === 'all_students_slip' ? 'Copied All Student Credentials!' : 'Copy All Student Credentials'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="h-10 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs flex items-center gap-1.5 transition active:scale-95 shadow-2xs"
                >
                  <Printer className="w-4 h-4 text-slate-700" />
                  <span>Print Roster</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowAllStudentsSlip(false)}
                  className="h-10 px-4 rounded-xl border border-slate-200 text-slate-700 font-semibold text-xs hover:bg-slate-50"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: EDIT SCHOOL DETAILS & LOCATION */}
      {showEditSchoolModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/70 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-2xl bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col">
            <div className="bg-asynex-900 text-white p-5 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center p-1 border border-white/20">
                  <img
                    src={editSchoolLogoUrl || DEFAULT_SCHOOL_LOGO}
                    alt="School Logo"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div>
                  <h3 className="font-bold text-base leading-tight">Edit School Details & Location</h3>
                  <p className="text-xs text-blue-200">
                    {currentSchool?.name} • ID: {schoolId}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowEditSchoolModal(false)}
                className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center text-slate-300 hover:text-white"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSchoolProfile} className="p-6 space-y-4 overflow-y-auto text-xs">
              
              {/* SECTION 1: SCHOOL NAME & BRANDING */}
              <div className="space-y-3 pb-3 border-b border-slate-100">
                <div className="font-bold text-slate-900 text-xs flex items-center gap-1.5 uppercase tracking-wider">
                  <Building className="w-3.5 h-3.5 text-asynex-900" />
                  <span>School Names (English & Devanagari Nepali)</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">School Name (English)</label>
                    <input
                      type="text"
                      value={editSchoolNameEn}
                      onChange={(e) => setEditSchoolNameEn(e.target.value)}
                      placeholder="Shree Saraswati Basic School"
                      className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs font-semibold text-slate-900"
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">विद्यालयको नाम (नेपाली देवनागरी)</label>
                    <input
                      type="text"
                      value={editSchoolNameNe}
                      onChange={(e) => setEditSchoolNameNe(e.target.value)}
                      placeholder="श्री सरस्वती आधारभूत विद्यालय"
                      className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs font-nepali text-slate-900 font-semibold"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 2: LOCATION, PROVINCE & DISTRICT */}
              <div className="space-y-3 pb-3 border-b border-slate-100">
                <div className="font-bold text-slate-900 text-xs flex items-center gap-1.5 uppercase tracking-wider">
                  <span>Location, Province & Jurisdiction (ठेगाना तथा प्रदेश)</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Province (प्रदेश)</label>
                    <select
                      value={editSchoolProvinceEn}
                      onChange={(e) => {
                        const prov = NEPAL_PROVINCES.find((p) => p.en === e.target.value);
                        setEditSchoolProvinceEn(e.target.value);
                        if (prov) setEditSchoolProvinceNe(prov.ne);
                      }}
                      className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs bg-white text-slate-900 font-medium"
                    >
                      {NEPAL_PROVINCES.map((p) => (
                        <option key={p.en} value={p.en}>
                          {p.en} ({p.ne})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">District (जिल्ला)</label>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="Kathmandu"
                        value={editSchoolDistrictEn}
                        onChange={(e) => setEditSchoolDistrictEn(e.target.value)}
                        className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs"
                        required
                      />
                      <input
                        type="text"
                        placeholder="काठमाडौं"
                        value={editSchoolDistrictNe}
                        onChange={(e) => setEditSchoolDistrictNe(e.target.value)}
                        className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs font-nepali"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Municipality / Rural Mun. (नगरपालिका)</label>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="Tokha Municipality"
                        value={editSchoolMunicipalityEn}
                        onChange={(e) => setEditSchoolMunicipalityEn(e.target.value)}
                        className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs"
                        required
                      />
                      <input
                        type="text"
                        placeholder="टोखा नगरपालिका"
                        value={editSchoolMunicipalityNe}
                        onChange={(e) => setEditSchoolMunicipalityNe(e.target.value)}
                        className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs font-nepali"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Street Address & Ward (टोल र वडा नं.)</label>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="Tokha-03"
                        value={editSchoolAddressEn}
                        onChange={(e) => setEditSchoolAddressEn(e.target.value)}
                        className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs"
                        required
                      />
                      <input
                        type="text"
                        placeholder="टोखा-०३"
                        value={editSchoolAddressNe}
                        onChange={(e) => setEditSchoolAddressNe(e.target.value)}
                        className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs font-nepali"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* SECTION 3: CONTACT & PRINCIPAL */}
              <div className="space-y-3 pb-3 border-b border-slate-100">
                <div className="font-bold text-slate-900 text-xs flex items-center gap-1.5 uppercase tracking-wider">
                  <span>Contacts & School Head</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">School Contact Phone</label>
                    <input
                      type="tel"
                      value={editSchoolContact}
                      onChange={(e) => setEditSchoolContact(e.target.value)}
                      placeholder="+977-01-4987654"
                      className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs font-mono"
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Official School Email</label>
                    <input
                      type="email"
                      value={editSchoolEmail}
                      onChange={(e) => setEditSchoolEmail(e.target.value)}
                      placeholder="info@school.edu.np"
                      className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Principal Full Name</label>
                    <input
                      type="text"
                      value={editSchoolPrincipalName}
                      onChange={(e) => setEditSchoolPrincipalName(e.target.value)}
                      placeholder="e.g. Damyanti Sharma"
                      className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs font-semibold"
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1 flex items-center justify-between">
                      <span>Principal Login ID / Username</span>
                      <span className="text-[10px] text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded font-normal flex items-center gap-1">
                        <Lock className="w-2.5 h-2.5" /> Asynex Managed Only
                      </span>
                    </label>
                    <input
                      type="text"
                      value={editSchoolPrincipalEmail}
                      disabled
                      readOnly
                      title="Principal Login ID is issued and managed exclusively by Asynex Group HQ."
                      className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs bg-slate-100 text-slate-600 font-mono cursor-not-allowed select-all"
                    />
                    <p className="text-[10px] text-slate-400 mt-1">
                      Login ID is issued exclusively by Asynex Corporate Support. Contact Asynex to update.
                    </p>
                  </div>
                </div>
              </div>

              {/* SECTION 4: CODE, ESTD YEAR & CREST LOGO */}
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Estd. Year (वि.सं.)</label>
                    <input
                      type="text"
                      value={editSchoolEstdYear}
                      onChange={(e) => setEditSchoolEstdYear(e.target.value)}
                      placeholder="2045"
                      className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Official School Code (EMIS)</label>
                    <input
                      type="text"
                      value={editSchoolCode}
                      onChange={(e) => setEditSchoolCode(e.target.value)}
                      placeholder="270450012"
                      className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Upload School Crest</label>
                    <label className="h-10 px-3 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition">
                      <Camera className="w-3.5 h-3.5 text-asynex-900" />
                      <span>Choose Image</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onload = (ev) => {
                              if (ev.target?.result) {
                                setEditSchoolLogoUrl(ev.target.result as string);
                              }
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowEditSchoolModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-asynex-900 hover:bg-asynex-800 text-white font-semibold shadow-md active:scale-95 transition"
                >
                  Save School Details
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* REPORT CARD MODAL */}
      {selectedStudentForReport && (
        <ReportCardModal
          student={selectedStudentForReport}
          onClose={() => setSelectedStudentForReport(null)}
        />
      )}

    </div>
  );
};
