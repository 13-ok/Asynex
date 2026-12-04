import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { store } from '../services/store';
import { School, PaymentStatus, UserProfile, SchoolBackupData, ContactMessage } from '../types';
import { SyllabusStudio } from './SyllabusStudio';
import { AsynexBillingDashboard } from './AsynexBillingDashboard';
import {
  Building,
  Plus,
  ShieldAlert,
  ShieldCheck,
  CreditCard,
  KeyRound,
  Eye,
  Clock,
  Search,
  Filter,
  CheckCircle,
  XCircle,
  AlertTriangle,
  AlertCircle,
  Mail,
  History,
  BookOpen,
  DollarSign,
  Camera,
  Upload,
  Image as ImageIcon,
  Edit3,
  Copy,
  Printer,
  EyeOff,
  Check,
  UserPlus,
  Users,
  RotateCcw,
  Trash2,
  Download,
  Archive,
  HardDriveDownload,
  HardDriveUpload,
  FileJson,
  FolderArchive,
  FolderDown,
  FolderUp,
  CheckCircle2,
  MessageSquare,
  Phone,
  PhoneCall,
  ArrowRight,
  User,
  MapPin,
  Calendar,
  FileText
} from 'lucide-react';
import { DEFAULT_SCHOOL_LOGO, ASYNEX_LOGO } from '../assets/logo';
import { NEPAL_PROVINCES } from '../utils/nepalProvinces';
export { NEPAL_PROVINCES };

export const AsynexAdminView: React.FC = () => {
  const { t } = useApp();
  const [activeTab, setActiveTab] = useState<'schools' | 'syllabus' | 'finance' | 'trash' | 'supportLogs' | 'inquiries'>('schools');
  const [schools, setSchools] = useState<School[]>(store.getSchools());
  const [trashedSchools, setTrashedSchools] = useState<School[]>(store.getTrashedSchools());
  const [contactMessages, setContactMessages] = useState<ContactMessage[]>(store.getContactMessages());
  const [inquirySearchQuery, setInquirySearchQuery] = useState('');
  const [inquiryStatusFilter, setInquiryStatusFilter] = useState<'all' | 'new' | 'contacted' | 'converted' | 'resolved'>('all');
  const [inquiryProvinceFilter, setInquiryProvinceFilter] = useState('all');
  const [editingNotesId, setEditingNotesId] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterExpiring, setFilterExpiring] = useState(false);

  // Trash & Deletion Modal states
  const [schoolToDelete, setSchoolToDelete] = useState<School | null>(null);
  const [deleteReason, setDeleteReason] = useState('');

  // Backup & Restore states
  const [showBackupModal, setShowBackupModal] = useState(false);
  const [backupTab, setBackupTab] = useState<'export' | 'import'>('export');
  const [backupSchoolId, setBackupSchoolId] = useState<string>(schools[0]?.id || '');
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importPreview, setImportPreview] = useState<SchoolBackupData | null>(null);
  const [importStatusMsg, setImportStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Toast feedback state
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Register School Modal state
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [schoolName, setSchoolName] = useState('');
  const [schoolNameNe, setSchoolNameNe] = useState('');
  const [address, setAddress] = useState('');
  const [municipality, setMunicipality] = useState('Tokha Municipality');
  const [district, setDistrict] = useState('Kathmandu');
  const [registerProvince, setRegisterProvince] = useState('Bagmati Province');
  const [contact, setContact] = useState('');
  const [principalName, setPrincipalName] = useState('');
  const [principalEmail, setPrincipalEmail] = useState('');
  const [plan, setPlan] = useState<'basic' | 'standard' | 'enterprise'>('standard');
  const [expiryDate, setExpiryDate] = useState('2082-01-01');
  const [registerLogoUrl, setRegisterLogoUrl] = useState<string>(DEFAULT_SCHOOL_LOGO);
  const [principalPassword, setPrincipalPassword] = useState('Principal@123');
  const [showRegPassword, setShowRegPassword] = useState(false);

  // Manage School Credentials Modal state (Principal & Teachers)
  const [manageCredsSchool, setManageCredsSchool] = useState<School | null>(null);
  const [credsActiveTab, setCredsActiveTab] = useState<'principal' | 'teachers' | 'slip'>('principal');
  const [manageCredsEmail, setManageCredsEmail] = useState('');
  const [manageCredsName, setManageCredsName] = useState('');
  const [manageCredsPassword, setManageCredsPassword] = useState('Principal@123');
  const [manageCredsShowPassword, setManageCredsShowPassword] = useState(false);
  const [manageCredsSuccess, setManageCredsSuccess] = useState('');
  const [copiedSlip, setCopiedSlip] = useState(false);

  // Teacher Management within Superadmin Modal
  const [schoolTeachers, setSchoolTeachers] = useState<UserProfile[]>([]);
  const [showAddTeacherInModal, setShowAddTeacherInModal] = useState(false);
  const [newTeacherName, setNewTeacherName] = useState('');
  const [newTeacherEmail, setNewTeacherEmail] = useState('');
  const [newTeacherPhone, setNewTeacherPhone] = useState('');
  const [newTeacherPassword, setNewTeacherPassword] = useState('Teacher@123');
  const [editingTeacherId, setEditingTeacherId] = useState<string | null>(null);
  const [editTeacherName, setEditTeacherName] = useState('');
  const [editTeacherEmail, setEditTeacherEmail] = useState('');
  const [editTeacherPhone, setEditTeacherPhone] = useState('');
  const [editTeacherPassword, setEditTeacherPassword] = useState('');

  // Credentials Handover Slip Modal
  const [credentialsSlip, setCredentialsSlip] = useState<{
    isOpen: boolean;
    schoolName: string;
    schoolCode?: string;
    principalName: string;
    email: string;
    password: string;
  } | null>(null);

  // Edit School Profile Modal state (Bilingual English & Nepali)
  const [editingSchool, setEditingSchool] = useState<School | null>(null);
  const [editNameEn, setEditNameEn] = useState('');
  const [editNameNe, setEditNameNe] = useState('');
  const [editAddressEn, setEditAddressEn] = useState('');
  const [editAddressNe, setEditAddressNe] = useState('');
  const [editMunicipalityEn, setEditMunicipalityEn] = useState('');
  const [editMunicipalityNe, setEditMunicipalityNe] = useState('');
  const [editDistrictEn, setEditDistrictEn] = useState('Kathmandu');
  const [editDistrictNe, setEditDistrictNe] = useState('काठमाडौं');
  const [editProvinceEn, setEditProvinceEn] = useState('Bagmati Province');
  const [editProvinceNe, setEditProvinceNe] = useState('बागमती प्रदेश');
  const [editContact, setEditContact] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPrincipalName, setEditPrincipalName] = useState('');
  const [editPrincipalEmail, setEditPrincipalEmail] = useState('');
  const [editEstdYear, setEditEstdYear] = useState('');
  const [editSchoolCode, setEditSchoolCode] = useState('');
  const [editLogoUrl, setEditLogoUrl] = useState('');

  // Pause Access Modal state
  const [pausingSchool, setPausingSchool] = useState<School | null>(null);
  const [pauseReason, setPauseReason] = useState('Subscription payment overdue');

  // Support View Reason Modal state
  const [supportSchool, setSupportSchool] = useState<School | null>(null);
  const [supportReason, setSupportReason] = useState('Investigate CAS report calculation inquiry from principal');

  // Institutional domain derivation for registration & credential management
  const derivedRegDomain = principalEmail.includes('@')
    ? principalEmail.split('@')[1].trim().toLowerCase()
    : (schoolName ? store.getSchoolDomain({ name: schoolName } as any) : 'schoolname.com');

  const credsSchoolDomain = manageCredsSchool ? store.getSchoolDomain(manageCredsSchool) : 'school.edu.np';

  const refreshSchools = () => {
    setSchools(store.getSchools());
    setTrashedSchools(store.getTrashedSchools());
    setContactMessages(store.getContactMessages());
  };

  useEffect(() => {
    store.syncFromCloud();
    const unsub = store.subscribe(() => {
      setSchools(store.getSchools());
      setTrashedSchools(store.getTrashedSchools());
      setContactMessages(store.getContactMessages());
    });
    return () => unsub();
  }, []);

  const handleConvertToSchool = (inq: ContactMessage) => {
    // Populate registration form with inquiry details
    setSchoolName(inq.schoolName);
    setSchoolNameNe(inq.schoolName);
    setAddress(inq.municipality);
    setMunicipality(inq.municipality);
    setRegisterProvince(inq.province || 'Bagmati Province');
    setContact(inq.phone);
    setPrincipalName(inq.contactPerson);
    if (inq.email) {
      setPrincipalEmail(inq.email);
    } else {
      const sanitized = inq.schoolName.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 15) || 'school';
      setPrincipalEmail(`principal@${sanitized}.edu.np`);
    }
    // Update inquiry status to converted
    store.updateContactMessageStatus(inq.id, 'converted', 'Converted to registered school tenant');
    refreshSchools();
    // Switch to schools tab and show modal
    setActiveTab('schools');
    setShowRegisterModal(true);
    showToast(`Pre-filled school registration form from "${inq.schoolName}".`);
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Move school to trash (Soft Delete)
  const handleConfirmMoveToTrash = (e: React.FormEvent) => {
    e.preventDefault();
    if (!schoolToDelete) return;

    store.moveSchoolToTrash(schoolToDelete.id, deleteReason.trim() || undefined);
    refreshSchools();
    const name = schoolToDelete.name;
    setSchoolToDelete(null);
    setDeleteReason('');
    showToast(`"${name}" has been moved to Trash bin.`);
  };

  // Restore school from trash
  const handleRestoreSchool = (school: School) => {
    store.restoreSchoolFromTrash(school.id);
    refreshSchools();
    showToast(`"${school.name}" has been restored to active platform status.`);
  };

  // Permanently delete school (Hard Delete)
  const handlePermanentlyDeleteSchool = (school: School) => {
    if (
      confirm(
        `⚠️ PERMANENTLY DELETE "${school.name}"?\n\nThis will irreversibly erase:\n• School tenant & profile\n• All principal & teacher accounts\n• All student records, continuous assessment ratings & CAS marks\n• All grade bands and billing records\n\nAre you absolutely sure?`
      )
    ) {
      store.permanentlyDeleteSchool(school.id);
      refreshSchools();
      showToast(`"${school.name}" was permanently purged.`);
    }
  };

  // Empty all trash
  const handleEmptyTrash = () => {
    const count = trashedSchools.length;
    if (count === 0) return;
    if (
      confirm(
        `⚠️ EMPTY TRASH BIN (${count} schools)?\n\nAll ${count} schools and all of their historical records will be permanently erased. This action CANNOT be undone.`
      )
    ) {
      store.emptyTrash();
      refreshSchools();
      showToast(`Emptied trash bin (${count} schools purged).`);
    }
  };

  // Download Backup JSON helper
  const downloadJsonFile = (data: any, filename: string) => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Download Single School Backup
  const handleDownloadSchoolBackup = (school: School) => {
    try {
      const backup = store.exportSchoolBackup(school.id);
      const cleanName = (school.nameEn || school.name || 'school').toLowerCase().replace(/[^a-z0-9]/g, '_');
      const filename = `asynex_backup_${cleanName}_${new Date().toISOString().split('T')[0]}.json`;
      downloadJsonFile(backup, filename);
      showToast(`Backup exported for ${school.name}`);
    } catch (e: any) {
      alert(`Error exporting backup: ${e.message}`);
    }
  };

  // Download Full Multi-tenant Platform Snapshot
  const handleDownloadFullSystemBackup = () => {
    const backup = store.exportFullSystemBackup();
    const filename = `asynex_full_platform_snapshot_${new Date().toISOString().split('T')[0]}.json`;
    downloadJsonFile(backup, filename);
    showToast(`Full system backup snapshot exported (${schools.length} active schools).`);
  };

  // Handle Backup File Upload & Parsing
  const handleBackupFileSelect = (file: File) => {
    setImportFile(file);
    setImportStatusMsg(null);
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(e.target?.result as string);
        if (!parsed.schools || !Array.isArray(parsed.schools)) {
          setImportStatusMsg({ type: 'error', text: 'Invalid backup file: Missing schools array.' });
          setImportPreview(null);
          return;
        }
        setImportPreview(parsed);
      } catch (err: any) {
        setImportStatusMsg({ type: 'error', text: `Failed to parse JSON file: ${err.message}` });
        setImportPreview(null);
      }
    };
    reader.readAsText(file);
  };

  // Confirm Import
  const handleConfirmImport = () => {
    if (!importPreview) return;
    const res = store.importBackup(importPreview);
    if (res.success) {
      refreshSchools();
      setImportStatusMsg({ type: 'success', text: res.message });
      setImportPreview(null);
      setImportFile(null);
      showToast(res.message);
    } else {
      setImportStatusMsg({ type: 'error', text: res.message });
    }
  };

  const openEditModal = (school: School) => {
    setEditingSchool(school);
    setEditNameEn(school.nameEn || school.name || '');
    setEditNameNe(school.nameNe || 'श्री सरस्वती आधारभूत विद्यालय');
    setEditAddressEn(school.address || '');
    setEditAddressNe(school.addressNe || 'टोखा-०३, काठमाडौं');
    setEditMunicipalityEn(school.municipality || '');
    setEditMunicipalityNe(school.municipalityNe || 'टोखा नगरपालिका');
    setEditDistrictEn(school.district || 'Kathmandu');
    setEditDistrictNe(school.districtNe || (school.district === 'Kathmandu' ? 'काठमाडौं' : school.district || ''));
    setEditProvinceEn(school.province || 'Bagmati Province');
    setEditProvinceNe(school.provinceNe || (school.province === 'Bagmati Province' ? 'बागमती प्रदेश' : school.province || ''));
    setEditContact(school.contact || '');
    setEditEmail(school.email || '');
    setEditPrincipalName(school.principalName || '');
    setEditPrincipalEmail(school.principalEmail || school.email || '');
    setEditEstdYear(school.estdYear || '2045');
    setEditSchoolCode(school.schoolCode || '270450012');
    setEditLogoUrl(school.logoUrl || DEFAULT_SCHOOL_LOGO);
  };

  const handleSaveSchoolProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSchool) return;

    store.updateSchoolProfile(editingSchool.id, {
      name: editNameEn,
      nameEn: editNameEn,
      nameNe: editNameNe,
      address: editAddressEn,
      addressNe: editAddressNe,
      municipality: editMunicipalityEn,
      municipalityNe: editMunicipalityNe,
      district: editDistrictEn,
      districtNe: editDistrictNe,
      province: editProvinceEn,
      provinceNe: editProvinceNe,
      contact: editContact,
      email: editEmail,
      principalName: editPrincipalName,
      principalEmail: editPrincipalEmail,
      estdYear: editEstdYear,
      schoolCode: editSchoolCode,
      logoUrl: editLogoUrl,
    });

    refreshSchools();
    setEditingSchool(null);
  };

  const handleRegisterSchool = (e: React.FormEvent) => {
    e.preventDefault();
    if (!schoolName || !principalEmail) return;

    const res = store.registerSchool({
      name: schoolName,
      address,
      municipality,
      district,
      province: registerProvince,
      contact: contact || '+977-01-4400000',
      email: principalEmail,
      principalName,
      principalEmail,
      active: true,
      plan,
      startDate: '2081-01-01',
      expiryDate,
      paymentStatus: 'paid',
      notes: 'Registered via Asynex Siksha Admin Console.',
      logoUrl: registerLogoUrl || DEFAULT_SCHOOL_LOGO,
      nameEn: schoolName,
      nameNe: schoolNameNe || schoolName,
    }, principalPassword);

    refreshSchools();
    setShowRegisterModal(false);

    // Open credentials handover slip modal for Superadmin to copy/print
    setCredentialsSlip({
      isOpen: true,
      schoolName: schoolName,
      principalName: principalName,
      email: res.principalUser.email,
      password: principalPassword || 'Principal@123',
    });

    // Reset fields
    setSchoolName('');
    setSchoolNameNe('');
    setPrincipalName('');
    setPrincipalEmail('');
    setPrincipalPassword('Principal@123');
  };

  const refreshSchoolTeachers = (schoolId: string) => {
    setSchoolTeachers(store.getTeachers(schoolId));
  };

  const openManageCredsModal = (school: School) => {
    const creds = store.getSchoolCredentials(school.id);
    setManageCredsSchool(school);
    setCredsActiveTab('principal');
    setManageCredsName(creds.principal?.name || school.principalName || '');
    setManageCredsEmail(creds.principal?.email || school.principalEmail || '');
    setManageCredsPassword(creds.principal?.password || creds.principal?.defaultPassword || 'Principal@123');
    setManageCredsShowPassword(false);
    setManageCredsSuccess('');
    setSchoolTeachers(creds.teachers);
    setShowAddTeacherInModal(false);
    setEditingTeacherId(null);
  };

  const handleSavePrincipalCredentials = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manageCredsSchool) return;

    const res = store.updatePrincipalCredentials(manageCredsSchool.id, {
      name: manageCredsName,
      email: manageCredsEmail,
      password: manageCredsPassword,
      resetMustChange: true,
    });

    if (res.success && res.principal) {
      setManageCredsSuccess('Principal credentials saved successfully! Principal can now sign in with this ID & Password.');
      refreshSchools();
      setTimeout(() => setManageCredsSuccess(''), 3500);
    }
  };

  const handleResetPrincipalToDefault = () => {
    setManageCredsPassword('Principal@123');
    if (manageCredsSchool) {
      store.updatePrincipalCredentials(manageCredsSchool.id, {
        password: 'Principal@123',
        resetMustChange: true,
      });
      setManageCredsSuccess('Principal password reset to default "Principal@123".');
      refreshSchools();
      setTimeout(() => setManageCredsSuccess(''), 3500);
    }
  };

  const handleAddTeacherInModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manageCredsSchool || !newTeacherName.trim() || !newTeacherEmail.trim()) return;

    const pwd = newTeacherPassword.trim() || 'Teacher@123';
    store.addTeacher(manageCredsSchool.id, {
      name: newTeacherName.trim(),
      email: newTeacherEmail.trim(),
      phone: newTeacherPhone.trim() || '+977-9841000000',
      defaultPassword: pwd,
    });

    refreshSchoolTeachers(manageCredsSchool.id);
    setNewTeacherName('');
    setNewTeacherEmail('');
    setNewTeacherPhone('');
    setNewTeacherPassword('Teacher@123');
    setShowAddTeacherInModal(false);
    setManageCredsSuccess(`Teacher account created for "${newTeacherName.trim()}" (Default Password: ${pwd}).`);
    setTimeout(() => setManageCredsSuccess(''), 3500);
  };

  const handleResetTeacherPasswordInModal = (teacher: UserProfile) => {
    if (!manageCredsSchool) return;
    store.updateTeacherCredentials(teacher.id, {
      password: 'Teacher@123',
      defaultPassword: 'Teacher@123',
      resetMustChange: true,
    });
    refreshSchoolTeachers(manageCredsSchool.id);
    setManageCredsSuccess(`Password reset to default "Teacher@123" for ${teacher.name}. All assignments and CAS marks remain intact.`);
    setTimeout(() => setManageCredsSuccess(''), 3500);
  };

  const startEditTeacher = (teacher: UserProfile) => {
    setEditingTeacherId(teacher.id);
    setEditTeacherName(teacher.name);
    setEditTeacherEmail(teacher.email);
    setEditTeacherPhone(teacher.phone || '');
    setEditTeacherPassword(teacher.password || teacher.defaultPassword || 'Teacher@123');
  };

  const handleSaveEditTeacher = (teacherId: string) => {
    if (!manageCredsSchool) return;
    store.updateTeacherCredentials(teacherId, {
      name: editTeacherName,
      email: editTeacherEmail,
      phone: editTeacherPhone,
      password: editTeacherPassword,
      defaultPassword: editTeacherPassword,
    });
    refreshSchoolTeachers(manageCredsSchool.id);
    setEditingTeacherId(null);
    setManageCredsSuccess(`Credentials updated for teacher "${editTeacherName}".`);
    setTimeout(() => setManageCredsSuccess(''), 3500);
  };

  const handleDeleteTeacherInModal = (teacher: UserProfile) => {
    if (!manageCredsSchool) return;
    if (confirm(`Remove teacher ${teacher.name} (${teacher.email})?`)) {
      store.deleteTeacher(teacher.id);
      refreshSchoolTeachers(manageCredsSchool.id);
      setManageCredsSuccess(`Teacher ${teacher.name} removed.`);
      setTimeout(() => setManageCredsSuccess(''), 3500);
    }
  };

  const generateRandomPassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789@#%';
    let result = 'Prin@';
    for (let i = 0; i < 5; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setManageCredsPassword(result);
  };

  const handleToggleAccess = (school: School) => {
    if (school.active) {
      // Open Pause Access Modal to record mandatory reason
      setPausingSchool(school);
    } else {
      // Re-grant access
      store.setSchoolAccess(school.id, true);
      refreshSchools();
    }
  };

  const confirmPauseAccess = () => {
    if (!pausingSchool) return;
    store.setSchoolAccess(pausingSchool.id, false, pauseReason);
    refreshSchools();
    setPausingSchool(null);
  };

  const handleStartSupportView = () => {
    if (!supportSchool) return;
    store.startViewAsAdmin(supportSchool.id, supportReason);
    setSupportSchool(null);
  };

  const handleResetPrincipalPassword = (school: School) => {
    const users = store.getUsers();
    const principal = users.find((u) => u.schoolId === school.id && u.role === 'school_admin');
    if (principal) {
      store.resetPassword(principal.id);
      alert(`Reset temporary password for Principal ${principal.name} (${principal.email}). They will be prompted to set a new password on their next login.`);
    }
  };

  const handleUpdatePaymentStatus = (schoolId: string, status: PaymentStatus) => {
    store.updateSchoolSubscription(schoolId, { paymentStatus: status });
    refreshSchools();
  };

  // Filter schools
  const filteredSchools = schools.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.municipality.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.principalName.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (filterExpiring) {
      // Dummy check for demo: schools expiring in 30 days
      return s.paymentStatus !== 'paid' || s.expiryDate.includes('2081');
    }
    return true;
  });

  const supportLogs = store.getSupportLogs();

  // Filter inquiries
  const filteredInquiries = contactMessages.filter((m) => {
    const q = inquirySearchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      m.schoolName.toLowerCase().includes(q) ||
      m.contactPerson.toLowerCase().includes(q) ||
      m.phone.toLowerCase().includes(q) ||
      (m.email && m.email.toLowerCase().includes(q)) ||
      m.municipality.toLowerCase().includes(q) ||
      (m.message && m.message.toLowerCase().includes(q));

    if (!matchesSearch) return false;

    if (inquiryStatusFilter !== 'all' && m.status !== inquiryStatusFilter) {
      return false;
    }

    if (inquiryProvinceFilter !== 'all' && m.province !== inquiryProvinceFilter) {
      return false;
    }

    return true;
  });

  return (
    <div className="space-y-6">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-6 right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 text-xs border border-slate-700 animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <span className="font-medium">{toastMessage}</span>
        </div>
      )}

      {/* Top Banner */}
      <div className="bg-slate-900 rounded-xl p-5 sm:p-6 text-white shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 text-[10px] font-medium uppercase tracking-wider">
              Asynex Operations
            </span>
            <span className="text-xs text-slate-500">•</span>
            <span className="text-xs text-slate-400">Multi-tenant Management</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
            Asynex Platform Admin
          </h1>
          <p className="text-xs text-slate-300 max-w-xl mt-1 leading-relaxed">
            Manage participating primary schools, grant or revoke subscriptions, review technical audit logs, and oversee the national primary Syllabus Studio.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => setActiveTab('schools')}
            className={`h-9 px-3 rounded-lg text-xs font-medium transition ${
              activeTab === 'schools' ? 'bg-white text-slate-900 shadow-xs' : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
            }`}
          >
            Schools ({schools.length})
          </button>
          <button
            onClick={() => setActiveTab('syllabus')}
            className={`h-9 px-3 rounded-lg text-xs font-medium flex items-center gap-1.5 transition ${
              activeTab === 'syllabus' ? 'bg-white text-slate-900 shadow-xs' : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Syllabus Studio</span>
          </button>
          <button
            onClick={() => setActiveTab('finance')}
            className={`h-9 px-3 rounded-lg text-xs font-medium flex items-center gap-1.5 transition ${
              activeTab === 'finance' ? 'bg-white text-slate-900 shadow-xs' : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
            }`}
          >
            <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
            <span>Finance & Billing</span>
          </button>
          <button
            onClick={() => setActiveTab('trash')}
            className={`h-9 px-3 rounded-lg text-xs font-medium flex items-center gap-1.5 transition ${
              activeTab === 'trash' ? 'bg-white text-slate-900 shadow-xs' : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
            }`}
          >
            <Trash2 className="w-3.5 h-3.5 text-rose-400" />
            <span>Trash / Archive</span>
            {trashedSchools.length > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-rose-600 text-white text-[10px] font-bold">
                {trashedSchools.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('inquiries')}
            className={`h-9 px-3 rounded-lg text-xs font-medium flex items-center gap-1.5 transition ${
              activeTab === 'inquiries' ? 'bg-white text-slate-900 shadow-xs' : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5 text-blue-400" />
            <span>Inquiries</span>
            {contactMessages.filter((m) => m.status === 'new').length > 0 ? (
              <span className="px-1.5 py-0.2 rounded-full bg-blue-500 text-white text-[10px] font-bold animate-pulse">
                {contactMessages.filter((m) => m.status === 'new').length} New
              </span>
            ) : (
              <span className="text-[10px] opacity-60">({contactMessages.length})</span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('supportLogs')}
            className={`h-9 px-3 rounded-lg text-xs font-medium flex items-center gap-1.5 transition ${
              activeTab === 'supportLogs' ? 'bg-white text-slate-900 shadow-xs' : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>Support Logs</span>
          </button>
        </div>
      </div>

      {/* TAB 1: SCHOOLS & SUBSCRIPTIONS */}
      {activeTab === 'schools' && (
        <div className="space-y-6">
          
          {/* Incoming Contact Inquiries Alert Banner */}
          {contactMessages.filter((m) => m.status === 'new').length > 0 && (
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-2xs">
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center flex-shrink-0 shadow-xs">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 text-sm">नयाँ विद्यालय सम्पर्क अनुरोधहरू (New Contact Inquiries)</span>
                    <span className="px-2 py-0.5 rounded-full bg-blue-600 text-white text-[10px] font-bold">
                      {contactMessages.filter((m) => m.status === 'new').length} New
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Homepage सम्पर्क फारमबाट विद्यालयहरूले निःशुल्क डेमो तथा परामर्शको लागि अनुरोध पठाएका छन्।
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('inquiries')}
                className="h-9 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs flex items-center gap-1.5 shadow-xs transition active:scale-95 flex-shrink-0"
              >
                <span>सन्देशहरू हेर्नुहोस् (Review Inquiries)</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
          
          {/* Quick Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
              <div className="text-[11px] font-semibold text-slate-500 uppercase">Total Schools</div>
              <div className="text-2xl font-bold text-slate-900 mt-1">{schools.length}</div>
              <div className="text-[11px] text-emerald-600 font-medium mt-1">100% cloud connected</div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
              <div className="text-[11px] font-semibold text-slate-500 uppercase">Active Subscriptions</div>
              <div className="text-2xl font-bold text-emerald-700 mt-1">
                {schools.filter((s) => s.active).length}
              </div>
              <div className="text-[11px] text-slate-400 mt-1">Schools granted CAS access</div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
              <div className="text-[11px] font-semibold text-slate-500 uppercase">Access Paused</div>
              <div className="text-2xl font-bold text-red-600 mt-1">
                {schools.filter((s) => !s.active).length}
              </div>
              <div className="text-[11px] text-red-500 mt-1">Payment / admin hold</div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
              <div className="text-[11px] font-semibold text-slate-500 uppercase">Expiring in 30 Days</div>
              <div className="text-2xl font-bold text-amber-600 mt-1">
                {schools.filter((s) => s.paymentStatus !== 'paid').length}
              </div>
              <div className="text-[11px] text-amber-600 mt-1">Requires renewal follow-up</div>
            </div>
          </div>

          {/* Action & Filter Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-1 max-w-md">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search by school, municipality or principal..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-11 pl-10 pr-4 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-asynex-900"
                />
              </div>

              <button
                onClick={() => setFilterExpiring(!filterExpiring)}
                className={`h-11 px-3.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition ${
                  filterExpiring
                    ? 'bg-amber-100 border-amber-300 text-amber-900'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>Expiring Soon</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowBackupModal(true);
                  setBackupTab('export');
                  setImportStatusMsg(null);
                }}
                className="h-11 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs flex items-center gap-1.5 transition active:scale-95 shadow-2xs"
                title="Backup full platform snapshot or restore from JSON backup file"
              >
                <FolderArchive className="w-4 h-4 text-slate-500" />
                <span>Backup & Restore</span>
              </button>

              <button
                onClick={() => setShowRegisterModal(true)}
                className="h-11 px-5 rounded-xl bg-asynex-900 hover:bg-asynex-800 text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-sm transition active:scale-95"
              >
                <Plus className="w-4 h-4 text-blue-200" />
                <span>{t.asynexAdmin.registerNewSchool}</span>
              </button>
            </div>
          </div>

          {/* Schools List */}
          <div className="space-y-3">
            {filteredSchools.map((school) => (
              <div
                key={school.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs hover:shadow-xs transition"
              >
                <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                  
                  {/* Left School Logo & Info */}
                  <div className="flex items-start sm:items-center gap-3.5">
                    {/* School Logo Thumbnail with Quick Upload Overlay */}
                    <div className="relative group w-16 h-16 rounded-2xl bg-white border-2 border-slate-200 p-1 shadow-2xs flex-shrink-0 flex items-center justify-center overflow-hidden">
                      <img
                        src={school.logoUrl || DEFAULT_SCHOOL_LOGO}
                        alt={school.name}
                        className="w-full h-full object-contain"
                      />
                      <label
                        className="absolute inset-0 bg-slate-950/70 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-white cursor-pointer transition text-[9px] font-bold"
                        title="Click to upload/change school logo (printed on marksheet)"
                      >
                        <Camera className="w-4 h-4 text-amber-300 mb-0.5" />
                        <span>Change</span>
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
                                  store.updateSchoolLogo(school.id, ev.target.result as string);
                                  refreshSchools();
                                }
                              };
                              reader.readAsDataURL(file);
                            }
                          }}
                        />
                      </label>
                    </div>

                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <div>
                          <h3 className="text-base font-bold text-slate-900 leading-tight">
                            {school.nameEn || school.name}
                          </h3>
                          {school.nameNe && (
                            <div className="text-xs text-slate-600 font-nepali font-semibold mt-0.5">
                              {school.nameNe}
                            </div>
                          )}
                        </div>
                        {school.active ? (
                          <span className="text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                            <CheckCircle className="w-3 h-3" />
                            <span>Active Access</span>
                          </span>
                        ) : (
                          <span className="text-[10px] font-semibold bg-red-50 text-red-700 border border-red-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                            <XCircle className="w-3 h-3" />
                            <span>Access Paused</span>
                          </span>
                        )}
                        <span className="text-[10px] uppercase font-bold tracking-wider bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md">
                          {school.plan} Plan
                        </span>
                      </div>

                      <div className="text-xs text-slate-500 flex flex-wrap items-center gap-y-1 gap-x-3 pt-0.5">
                        <span>{school.address}, {school.municipality}</span>
                        {school.schoolCode && <span>• Code: {school.schoolCode}</span>}
                        <span>• Principal: <strong>{school.principalName}</strong> ({school.principalEmail})</span>
                        <span>• Phone: {school.contact}</span>
                      </div>

                      <div className="text-[11px] text-slate-500 flex flex-wrap items-center gap-2 pt-1">
                        <span className="font-medium text-slate-700">Subscription Period:</span>
                        <span>{school.startDate} to {school.expiryDate}</span>
                        <span>•</span>
                        <span className="font-medium text-slate-700">Payment:</span>
                        <select
                          value={school.paymentStatus}
                          onChange={(e) => handleUpdatePaymentStatus(school.id, e.target.value as PaymentStatus)}
                          className={`text-[10px] font-bold rounded px-1.5 py-0.5 border ${
                            school.paymentStatus === 'paid'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : school.paymentStatus === 'due'
                              ? 'bg-amber-50 text-amber-700 border-amber-200'
                              : 'bg-red-50 text-red-700 border-red-200'
                          }`}
                        >
                          <option value="paid">Paid</option>
                          <option value="due">Due Soon</option>
                          <option value="overdue">Overdue</option>
                        </select>
                      </div>

                      {school.pauseReason && !school.active && (
                        <div className="mt-2 text-xs text-red-600 bg-red-50/80 p-2 rounded-lg border border-red-200 font-mono">
                          Pause reason: {school.pauseReason} ({school.pausedAt?.substring(0, 10)})
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right Actions Toolbar */}
                  <div className="flex flex-wrap items-center gap-2 pt-2 lg:pt-0 w-full lg:w-auto justify-start lg:justify-end border-t lg:border-t-0 border-slate-100">
                    
                    {/* Edit School Name & Profile Button */}
                    <button
                      onClick={() => openEditModal(school)}
                      className="h-9 px-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold flex items-center gap-1.5 transition active:scale-95 shadow-2xs"
                      title="Edit School Name in English and Nepali, address, and official details"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-blue-700" />
                      <span>Edit Name & Profile</span>
                    </button>

                    {/* Upload Logo / Crest Button */}
                    <label className="h-9 px-3 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 text-asynex-900 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition active:scale-95">
                      <Camera className="w-3.5 h-3.5 text-asynex-900" />
                      <span>Upload Logo</span>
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
                                store.updateSchoolLogo(school.id, ev.target.result as string);
                                refreshSchools();
                              }
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                    </label>

                    {/* View as School Admin (Support) */}
                    <button
                      onClick={() => setSupportSchool(school)}
                      className="h-9 px-3 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-semibold flex items-center gap-1.5 transition active:scale-95"
                      title="Open read-only view as principal to diagnose issues"
                    >
                      <Eye className="w-3.5 h-3.5 text-asynex-900" />
                      <span>{t.asynexAdmin.supportLogin}</span>
                    </button>

                    {/* Superadmin Manage & Assign Principal & Teacher Credentials */}
                    <button
                      onClick={() => openManageCredsModal(school)}
                      className="h-9 px-3 rounded-xl border border-blue-300 bg-blue-50/80 hover:bg-blue-100 text-blue-900 text-xs font-bold flex items-center gap-1.5 transition active:scale-95 shadow-2xs"
                      title="Superadmin: View & set School Principal and Teacher Login IDs & Passwords"
                    >
                      <KeyRound className="w-3.5 h-3.5 text-blue-700" />
                      <span>School Logins (Principal & Teachers)</span>
                    </button>

                    {/* Access Switch (Grant / Revoke) */}
                    <button
                      onClick={() => handleToggleAccess(school)}
                      className={`h-9 px-3.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 active:scale-95 ${
                        school.active
                          ? 'border border-red-300 bg-red-50 text-red-700 hover:bg-red-100'
                          : 'border border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                      }`}
                    >
                      {school.active ? (
                        <>
                          <ShieldAlert className="w-3.5 h-3.5 text-red-600" />
                          <span>Pause Access</span>
                        </>
                      ) : (
                        <>
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Grant Access</span>
                        </>
                      )}
                    </button>

                    {/* Download Single School Backup */}
                    <button
                      type="button"
                      onClick={() => handleDownloadSchoolBackup(school)}
                      className="h-9 px-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1 transition active:scale-95 shadow-2xs"
                      title={`Download JSON backup snapshot of ${school.name}`}
                    >
                      <Download className="w-3.5 h-3.5 text-slate-500" />
                      <span>Backup</span>
                    </button>

                    {/* Move to Trash (Delete) */}
                    <button
                      type="button"
                      onClick={() => {
                        setSchoolToDelete(school);
                        setDeleteReason('');
                      }}
                      className="h-9 px-2.5 rounded-xl border border-rose-200 bg-rose-50/60 hover:bg-rose-100 text-rose-700 text-xs font-bold flex items-center gap-1 transition active:scale-95 shadow-2xs"
                      title={`Move ${school.name} to Trash bin`}
                    >
                      <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                      <span>Delete</span>
                    </button>

                  </div>

                </div>
              </div>
            ))}
          </div>

        </div>
      )}

      {/* TAB 2: SYLLABUS STUDIO */}
      {activeTab === 'syllabus' && (
        <SyllabusStudio />
      )}

      {/* TAB 3: FINANCE & INSTITUTIONAL BILLING DASHBOARD */}
      {activeTab === 'finance' && (
        <AsynexBillingDashboard />
      )}

      {/* TAB 4: TRASH & RECYCLE BIN */}
      {activeTab === 'trash' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 shadow-2xs">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                    <Trash2 className="w-3 h-3 text-rose-600" />
                    Quarantine & Safety Archive
                  </span>
                  <span className="text-slate-300">•</span>
                  <span className="text-xs text-slate-500 font-semibold">{trashedSchools.length} Schools in Trash</span>
                </div>
                <h2 className="text-xl font-bold text-slate-900 tracking-tight">School Trash & Recycle Bin</h2>
                <p className="text-xs text-slate-500 max-w-xl">
                  Schools moved to trash are deactivated but preserved. You can restore a school with all teacher accounts, student profiles, and historical CAS marks intact, or permanently erase it.
                </p>
              </div>

              {trashedSchools.length > 0 && (
                <button
                  type="button"
                  onClick={handleEmptyTrash}
                  className="h-10 px-4 rounded-xl border border-rose-300 bg-rose-50 hover:bg-rose-100 text-rose-800 font-bold text-xs flex items-center gap-1.5 transition active:scale-95 shadow-2xs"
                >
                  <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                  <span>Empty Entire Trash ({trashedSchools.length})</span>
                </button>
              )}
            </div>
          </div>

          {trashedSchools.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <Archive className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-800 text-sm">Trash Bin is Empty</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                No schools have been moved to the trash. All enrolled participating schools are active and operating safely.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {trashedSchools.map((s) => (
                <div
                  key={s.id}
                  className="bg-white rounded-2xl border border-rose-200/80 p-5 shadow-2xs hover:shadow-xs transition"
                >
                  <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                    <div className="space-y-1.5 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-800 font-bold text-[10px] uppercase">
                          In Trash
                        </span>
                        <h4 className="font-bold text-slate-900 text-sm">{s.name}</h4>
                        {s.nameNe && <span className="text-slate-500 font-nepali text-xs">({s.nameNe})</span>}
                      </div>

                      <div className="text-xs text-slate-500 flex flex-wrap items-center gap-3">
                        <span>{s.municipality || 'Municipality'}, {s.district || 'District'}</span>
                        <span>•</span>
                        <span>EMIS: {s.schoolCode || 'N/A'}</span>
                        <span>•</span>
                        <span>Principal: <strong>{s.principalName}</strong> ({s.principalEmail})</span>
                      </div>

                      <div className="p-2.5 bg-rose-50/60 border border-rose-200 rounded-xl text-[11px] text-rose-800 flex items-center gap-2">
                        <AlertTriangle className="w-3.5 h-3.5 text-rose-600 flex-shrink-0" />
                        <span>
                          <strong>Deleted on {s.deletedAt ? s.deletedAt.substring(0, 10) : 'Recent'}:</strong> {s.deleteReason || 'No reason specified'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-2 lg:pt-0 w-full lg:w-auto justify-end border-t lg:border-t-0 border-slate-100">
                      {/* Restore Button */}
                      <button
                        type="button"
                        onClick={() => handleRestoreSchool(s)}
                        className="h-9 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 transition active:scale-95 shadow-2xs"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Restore School</span>
                      </button>

                      {/* Download Backup */}
                      <button
                        type="button"
                        onClick={() => handleDownloadSchoolBackup(s)}
                        className="h-9 px-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs flex items-center gap-1.5 transition active:scale-95 shadow-2xs"
                        title="Download JSON backup before permanent wipe"
                      >
                        <Download className="w-3.5 h-3.5 text-slate-500" />
                        <span>Backup (.json)</span>
                      </button>

                      {/* Permanently Delete Button */}
                      <button
                        type="button"
                        onClick={() => handlePermanentlyDeleteSchool(s)}
                        className="h-9 px-3 rounded-xl border border-rose-300 bg-rose-50 hover:bg-rose-100 text-rose-800 font-bold text-xs flex items-center gap-1.5 transition active:scale-95"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                        <span>Permanent Wipe</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: SUPPORT LOGS */}
      {activeTab === 'supportLogs' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-asynex-900" />
            <h3 className="font-bold text-slate-900 text-base">Technical Support Access Audit Logs</h3>
          </div>
          <p className="text-xs text-slate-500">
            Every session where Asynex Staff accesses a school’s administrative view is logged with staff credentials, school ID, timestamp, and mandatory technical justification.
          </p>

          <div className="overflow-x-auto pt-2">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[11px]">
                  <th className="pb-2">Timestamp</th>
                  <th className="pb-2">Staff Member</th>
                  <th className="pb-2">Target School</th>
                  <th className="pb-2">Action</th>
                  <th className="pb-2">Technical Justification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {supportLogs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-4 text-center text-slate-400">
                      No support access sessions recorded yet.
                    </td>
                  </tr>
                ) : (
                  supportLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="py-2.5 font-mono text-[11px] text-slate-500">{log.timestamp}</td>
                      <td className="py-2.5 font-semibold text-slate-900">{log.asynexAdminName}</td>
                      <td className="py-2.5 text-slate-800">{log.schoolName}</td>
                      <td className="py-2.5">
                        <span className="bg-blue-50 text-asynex-900 px-2 py-0.5 rounded text-[10px] font-bold">
                          {log.action}
                        </span>
                      </td>
                      <td className="py-2.5 text-slate-600 italic">{log.reason}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: CONTACT & DEMO INQUIRIES */}
      {activeTab === 'inquiries' && (
        <div className="space-y-6">
          
          {/* Header & Overview */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-bold uppercase tracking-wider">
                  Lead Intake
                </span>
                <span className="text-xs text-slate-400">•</span>
                <span className="text-xs text-slate-500">Homepage Form Submissions</span>
              </div>
              <h2 className="text-xl font-bold text-slate-900">विद्यालय सम्पर्क तथा डेमो सन्देशहरू (Contact Inquiries)</h2>
              <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
                वेबसाइटको सम्पर्क फारमबाट विद्यालयहरूले पठाएका सम्पूर्ण डेमो अनुरोध तथा जिज्ञासाहरू यहाँ संकलन हुन्छन्। प्रत्यक्ष फोन/इमेल सम्पर्क गर्नुहोस्, फलो-अप नोट थप्नुहोस् वा १-क्लिकमा नयाँ विद्यालय दर्ता गर्नुहोस्।
              </p>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                type="button"
                onClick={() => {
                  refreshSchools();
                  showToast('Contact messages refreshed from storage.');
                }}
                className="h-9 px-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition"
              >
                <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
                <span>रिफ्रेस</span>
              </button>
            </div>
          </div>

          {/* Quick Metrics Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
              <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">कुल सन्देश (Total)</div>
              <div className="text-2xl font-bold text-slate-900 mt-1">{contactMessages.length}</div>
              <div className="text-[11px] text-slate-400 mt-0.5">वेबसाइटबाट प्राप्त अनुरोधहरू</div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-blue-200/80 bg-blue-50/20 shadow-2xs">
              <div className="text-[11px] font-semibold text-blue-700 uppercase tracking-wide">नयाँ अनुरोध (New)</div>
              <div className="text-2xl font-bold text-blue-700 mt-1">
                {contactMessages.filter((m) => m.status === 'new').length}
              </div>
              <div className="text-[11px] text-blue-600 mt-0.5 font-medium">तुरुन्त फलो-अप आवश्यक</div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-amber-200/80 bg-amber-50/20 shadow-2xs">
              <div className="text-[11px] font-semibold text-amber-700 uppercase tracking-wide">सम्पर्क भइसकेको (Contacted)</div>
              <div className="text-2xl font-bold text-amber-700 mt-1">
                {contactMessages.filter((m) => m.status === 'contacted').length}
              </div>
              <div className="text-[11px] text-amber-600 mt-0.5 font-medium">डेमो / परामर्श प्रक्रियामा</div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-emerald-200/80 bg-emerald-50/20 shadow-2xs">
              <div className="text-[11px] font-semibold text-emerald-700 uppercase tracking-wide">विद्यालय दर्ता (Converted)</div>
              <div className="text-2xl font-bold text-emerald-700 mt-1">
                {contactMessages.filter((m) => m.status === 'converted').length}
              </div>
              <div className="text-[11px] text-emerald-600 mt-0.5 font-medium">सफलतापूर्वक प्रणालीमा दर्ता</div>
            </div>
          </div>

          {/* Search & Filter Toolbar */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs space-y-3">
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="विद्यालय, सम्पर्क व्यक्ति, फोन, इमेल वा नगरपालिका खोज्नुहोस्..."
                  value={inquirySearchQuery}
                  onChange={(e) => setInquirySearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-900 text-xs focus:outline-none focus:ring-1 focus:ring-slate-900 focus:bg-white"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1.5 text-xs text-slate-600">
                  <Filter className="w-3.5 h-3.5 text-slate-400" />
                  <span className="font-medium">प्रदेश:</span>
                </div>
                <select
                  value={inquiryProvinceFilter}
                  onChange={(e) => setInquiryProvinceFilter(e.target.value)}
                  className="h-9 px-3 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900"
                >
                  <option value="all">सबै प्रदेशहरू (All Provinces)</option>
                  {NEPAL_PROVINCES.map((p) => (
                    <option key={p.en} value={p.en}>
                      {p.ne}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Status Pills */}
            <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100 text-xs">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mr-1">
                स्थिति (Status):
              </span>
              <button
                type="button"
                onClick={() => setInquiryStatusFilter('all')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                  inquiryStatusFilter === 'all'
                    ? 'bg-slate-900 text-white shadow-2xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                सबै ({contactMessages.length})
              </button>
              <button
                type="button"
                onClick={() => setInquiryStatusFilter('new')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                  inquiryStatusFilter === 'new'
                    ? 'bg-blue-600 text-white shadow-2xs'
                    : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
                }`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                <span>नयाँ ({contactMessages.filter((m) => m.status === 'new').length})</span>
              </button>
              <button
                type="button"
                onClick={() => setInquiryStatusFilter('contacted')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                  inquiryStatusFilter === 'contacted'
                    ? 'bg-amber-600 text-white shadow-2xs'
                    : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                }`}
              >
                <span>सम्पर्क भइसकेको ({contactMessages.filter((m) => m.status === 'contacted').length})</span>
              </button>
              <button
                type="button"
                onClick={() => setInquiryStatusFilter('converted')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                  inquiryStatusFilter === 'converted'
                    ? 'bg-emerald-600 text-white shadow-2xs'
                    : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                }`}
              >
                <span>विद्यालय दर्ता ({contactMessages.filter((m) => m.status === 'converted').length})</span>
              </button>
              <button
                type="button"
                onClick={() => setInquiryStatusFilter('resolved')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                  inquiryStatusFilter === 'resolved'
                    ? 'bg-slate-700 text-white shadow-2xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <span>सम्पन्न ({contactMessages.filter((m) => m.status === 'resolved').length})</span>
              </button>
            </div>
          </div>

          {/* List of Inquiries */}
          {filteredInquiries.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-2xs">
              <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
                <MessageSquare className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-800 text-sm">कुनै पनि सम्पर्क सन्देश भेटिएन</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                तपाईंको छनोट गरिएको फिल्टर वा खोजी शब्दसँग मिल्ने कुनै पनि डेमो अनुरोध उपलब्ध छैन।
              </p>
              {(inquirySearchQuery || inquiryStatusFilter !== 'all' || inquiryProvinceFilter !== 'all') && (
                <button
                  type="button"
                  onClick={() => {
                    setInquirySearchQuery('');
                    setInquiryStatusFilter('all');
                    setInquiryProvinceFilter('all');
                  }}
                  className="mt-4 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition"
                >
                  फिल्टरहरू हटाउनुहोस् (Clear Filters)
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredInquiries.map((inq) => {
                const isEditingThisNote = editingNotesId === inq.id;

                return (
                  <div
                    key={inq.id}
                    className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-2xs hover:border-slate-300 transition-all space-y-4"
                  >
                    {/* Header: School name, status badge, date */}
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-3 border-b border-slate-100">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          {inq.status === 'new' && (
                            <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-200 text-[10px] font-bold flex items-center gap-1.5 uppercase tracking-wide">
                              <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-ping"></span>
                              नयाँ अनुरोध (New Inquiry)
                            </span>
                          )}
                          {inq.status === 'contacted' && (
                            <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200 text-[10px] font-semibold flex items-center gap-1.5 uppercase tracking-wide">
                              <Clock className="w-3 h-3 text-amber-600" />
                              सम्पर्क भइसकेको (Contacted)
                            </span>
                          )}
                          {inq.status === 'converted' && (
                            <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 text-[10px] font-semibold flex items-center gap-1.5 uppercase tracking-wide">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              विद्यालय दर्ता सम्पन्न (Converted)
                            </span>
                          )}
                          {inq.status === 'resolved' && (
                            <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200 text-[10px] font-medium flex items-center gap-1.5 uppercase tracking-wide">
                              <Check className="w-3 h-3 text-slate-500" />
                              सम्पन्न (Resolved)
                            </span>
                          )}

                          <span className="text-[11px] text-slate-400 font-mono">#{inq.id}</span>
                        </div>

                        <h3 className="text-base sm:text-lg font-bold text-slate-900 mt-2">
                          {inq.schoolName}
                        </h3>

                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mt-1">
                          <span className="flex items-center gap-1 font-medium text-slate-700">
                            <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                            {inq.municipality}
                          </span>
                          <span className="text-slate-300">•</span>
                          <span>{inq.province}</span>
                          {inq.studentCount && (
                            <>
                              <span className="text-slate-300">•</span>
                              <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-medium text-[11px]">
                                विद्यार्थी सङ्ख्या: {inq.studentCount}
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="text-left sm:text-right flex-shrink-0 text-xs text-slate-500">
                        <div className="flex items-center sm:justify-end gap-1.5 font-mono text-[11px] text-slate-500">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          <span>{inq.createdAt}</span>
                        </div>
                      </div>
                    </div>

                    {/* Body: Contact Person & Message Bubble */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pt-1">
                      {/* Left: Contact Info */}
                      <div className="md:col-span-5 space-y-2.5 text-xs">
                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-700 font-bold">
                              <User className="w-3.5 h-3.5" />
                            </div>
                            <div>
                              <div className="font-semibold text-slate-900">{inq.contactPerson}</div>
                              <div className="text-[11px] text-slate-500">सम्पर्क व्यक्ति (Representative)</div>
                            </div>
                          </div>

                          <div className="pt-2 border-t border-slate-200/60 space-y-1.5">
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] text-slate-500">फोन नम्बर:</span>
                              <a
                                href={`tel:${inq.phone}`}
                                className="inline-flex items-center gap-1 font-mono font-bold text-blue-700 hover:text-blue-900 bg-white border border-blue-200 px-2.5 py-0.5 rounded-md hover:bg-blue-50 transition"
                                title="Click to call directly"
                              >
                                <PhoneCall className="w-3 h-3 text-blue-600" />
                                <span>{inq.phone}</span>
                              </a>
                            </div>

                            <div className="flex items-center justify-between">
                              <span className="text-[11px] text-slate-500">इमेल:</span>
                              {inq.email ? (
                                <a
                                  href={`mailto:${inq.email}`}
                                  className="font-medium text-slate-700 hover:text-slate-900 hover:underline flex items-center gap-1 truncate max-w-[180px]"
                                  title={inq.email}
                                >
                                  <Mail className="w-3 h-3 text-slate-400 flex-shrink-0" />
                                  <span className="truncate">{inq.email}</span>
                                </a>
                              ) : (
                                <span className="text-[11px] text-slate-400 italic">उपलब्ध छैन</span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Right: Message Bubble */}
                      <div className="md:col-span-7 space-y-2.5">
                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-800 leading-relaxed">
                          <div className="text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5 flex items-center gap-1">
                            <MessageSquare className="w-3 h-3 text-slate-400" />
                            सन्देश वा जिज्ञासा (Inquirer's Message):
                          </div>
                          <p className="text-slate-800 italic">
                            "{inq.message || 'हामी हाम्रो विद्यालयमा CDC ढाँचाको CAS निरन्तर विद्यार्थी मूल्याङ्कन प्रणाली लागू गर्न निःशुल्क अनलाइन डेमो तथा परामर्श चाहन्छौं।'}"
                          </p>
                        </div>

                        {/* Internal Follow-up Notes */}
                        <div className="p-3 rounded-xl bg-amber-50/40 border border-amber-200/60 text-xs">
                          {isEditingThisNote ? (
                            <div className="space-y-2">
                              <div className="text-[11px] font-semibold text-amber-900 flex items-center gap-1">
                                <Edit3 className="w-3 h-3 text-amber-700" />
                                आन्तरिक फलो-अप नोट थप्नुहोस् (Internal Staff Note):
                              </div>
                              <textarea
                                rows={2}
                                value={notesDraft}
                                onChange={(e) => setNotesDraft(e.target.value)}
                                placeholder="उदा: प्रअ सरसँग फोनमा कुराकानी भयो, बिहीबार अनलाइन डेमोको समय तय गरियो..."
                                className="w-full p-2 rounded-lg border border-amber-300 bg-white text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-amber-500"
                              />
                              <div className="flex items-center gap-2 justify-end">
                                <button
                                  type="button"
                                  onClick={() => setEditingNotesId(null)}
                                  className="px-2.5 py-1 rounded-lg border border-slate-300 bg-white text-slate-600 text-xs hover:bg-slate-50"
                                >
                                  रद्द गर्नुहोस्
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    store.updateContactMessageStatus(inq.id, inq.status, notesDraft);
                                    refreshSchools();
                                    setEditingNotesId(null);
                                    showToast('Follow-up note saved successfully.');
                                  }}
                                  className="px-3 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold"
                                >
                                  नोट सुरक्षित गर्नुहोस्
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <span className="font-semibold text-amber-950 text-[11px]">फलो-अप नोट: </span>
                                <span className="text-amber-900">
                                  {inq.notes || 'कुनै नोट लेखिएको छैन।'}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingNotesId(inq.id);
                                  setNotesDraft(inq.notes || '');
                                }}
                                className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-800 hover:text-amber-950 hover:underline flex-shrink-0"
                              >
                                <Edit3 className="w-3 h-3" />
                                <span>{inq.notes ? 'सम्पादन' : '+ नोट थप्नुहोस्'}</span>
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Bottom Action Footer */}
                    <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                      {/* Left: Quick Status Changer */}
                      <div className="flex items-center gap-1.5 text-xs">
                        <span className="text-[11px] font-semibold text-slate-500">स्थिति परिवर्तन:</span>
                        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                          <button
                            type="button"
                            onClick={() => {
                              store.updateContactMessageStatus(inq.id, 'new');
                              refreshSchools();
                              showToast(`Status set to "New" for ${inq.schoolName}.`);
                            }}
                            className={`px-2 py-1 rounded text-[11px] font-medium transition ${
                              inq.status === 'new'
                                ? 'bg-white text-blue-700 font-bold shadow-2xs'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            नयाँ (New)
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              store.updateContactMessageStatus(inq.id, 'contacted');
                              refreshSchools();
                              showToast(`Status set to "Contacted" for ${inq.schoolName}.`);
                            }}
                            className={`px-2 py-1 rounded text-[11px] font-medium transition ${
                              inq.status === 'contacted'
                                ? 'bg-white text-amber-700 font-bold shadow-2xs'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            सम्पर्क भयो
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              store.updateContactMessageStatus(inq.id, 'resolved');
                              refreshSchools();
                              showToast(`Status set to "Resolved" for ${inq.schoolName}.`);
                            }}
                            className={`px-2 py-1 rounded text-[11px] font-medium transition ${
                              inq.status === 'resolved'
                                ? 'bg-white text-slate-800 font-bold shadow-2xs'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            सम्पन्न
                          </button>
                        </div>
                      </div>

                      {/* Right: Convert to School or Delete */}
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            if (confirm(`"${inq.schoolName}" को सन्देश हटाउन निश्चित हुनुहुन्छ?`)) {
                              store.deleteContactMessage(inq.id);
                              refreshSchools();
                              showToast(`Contact inquiry for "${inq.schoolName}" deleted.`);
                            }
                          }}
                          className="h-8 px-2.5 rounded-lg border border-slate-200 hover:bg-rose-50 text-slate-500 hover:text-rose-600 text-xs transition"
                          title="Delete inquiry"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleConvertToSchool(inq)}
                          className="h-8 px-3.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs flex items-center gap-1.5 shadow-2xs transition active:scale-95"
                          title="Pre-fills registration form and opens Register School modal"
                        >
                          <Building className="w-3.5 h-3.5 text-blue-300" />
                          <span>विद्यालय दर्ता गर्नुहोस् (Convert to School)</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* MODAL: REGISTER SCHOOL */}
      {showRegisterModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden">
            <div className="bg-asynex-900 text-white p-6">
              <h2 className="text-lg font-bold">Register Primary School</h2>
              <p className="text-xs text-blue-200 mt-1">
                Creates school tenant, provisions Principal account, and sets role claims.
              </p>
            </div>

            <form onSubmit={handleRegisterSchool} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">School Name (English)</label>
                  <input
                    type="text"
                    placeholder="e.g. Shree Bhanu Basic School"
                    value={schoolName}
                    onChange={(e) => setSchoolName(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-slate-300 text-xs"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">विद्यालयको नाम (नेपाली देवनागरी)</label>
                  <input
                    type="text"
                    placeholder="जस्तै: श्री भानु आधारभूत विद्यालय"
                    value={schoolNameNe}
                    onChange={(e) => setSchoolNameNe(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-slate-300 text-xs font-nepali"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Province (प्रदेश)</label>
                  <select
                    value={registerProvince}
                    onChange={(e) => setRegisterProvince(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-slate-300 text-xs bg-white text-slate-900"
                  >
                    {NEPAL_PROVINCES.map((p) => (
                      <option key={p.en} value={p.en}>
                        {p.ne} ({p.en})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Municipality (नगरपालिका/गापा)</label>
                  <input
                    type="text"
                    value={municipality}
                    onChange={(e) => setMunicipality(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-slate-300 text-xs"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Address / Ward (ठेगाना/वडा)</label>
                  <input
                    type="text"
                    placeholder="e.g. Ward 04"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-slate-300 text-xs"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Principal Full Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Damyanti Sharma / Ranjeet Kurmi"
                    value={principalName}
                    onChange={(e) => setPrincipalName(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-slate-300 text-xs"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Principal Login ID / Username / Email</label>
                  <input
                    type="text"
                    placeholder="e.g. nirabbaraha.dev@schoolname.com or principal@school.edu.np"
                    value={principalEmail}
                    onChange={(e) => setPrincipalEmail(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-slate-300 text-xs"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Assign Initial Password</label>
                  <div className="relative">
                    <input
                      type={showRegPassword ? 'text' : 'password'}
                      placeholder="Principal@123"
                      value={principalPassword}
                      onChange={(e) => setPrincipalPassword(e.target.value)}
                      className="w-full h-11 px-3 pr-9 rounded-xl border border-slate-300 text-xs font-mono font-bold text-slate-900 bg-slate-50"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegPassword(!showRegPassword)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      {showRegPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Institutional Domain Preview Callout */}
              {derivedRegDomain && (
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-blue-900 text-xs">
                    <CheckCircle className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
                    <span>School Institutional Email Domain: <code className="bg-white px-1.5 py-0.5 rounded border border-blue-300 font-mono text-blue-900">@{derivedRegDomain}</code></span>
                  </div>
                  <p className="text-[11px] text-blue-800 leading-relaxed">
                    All accounts created for this school will automatically share this domain suffix: Principal (<code>{principalEmail ? (principalEmail.includes('@') ? principalEmail : `${principalEmail}@${derivedRegDomain}`) : `principal@${derivedRegDomain}`}</code>), Teachers (<code>firstname.lastname@{derivedRegDomain}</code>), and Students (<code>firstname.roll@{derivedRegDomain}</code>).
                  </p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Subscription Plan</label>
                  <select
                    value={plan}
                    onChange={(e) => setPlan(e.target.value as any)}
                    className="w-full h-11 px-3 rounded-xl border border-slate-300 text-xs"
                  >
                    <option value="basic">Basic (Up to 100 students)</option>
                    <option value="standard">Standard (Up to 300 students)</option>
                    <option value="enterprise">Enterprise (Unlimited)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Expiry Date (BS)</label>
                  <input
                    type="text"
                    value={expiryDate}
                    onChange={(e) => setExpiryDate(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowRegisterModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-asynex-900 text-white font-semibold hover:bg-asynex-800"
                >
                  Confirm & Provision
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: PAUSE SCHOOL ACCESS */}
      {pausingSchool && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white rounded-xl shadow-xl border border-red-200 overflow-hidden p-6 space-y-4">
            <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto">
              <ShieldAlert className="w-6 h-6" />
            </div>

            <div className="text-center">
              <h3 className="font-bold text-slate-900 text-base">Pause School Access?</h3>
              <p className="text-xs text-slate-500 mt-1">
                This will immediately suspend access for teachers and parents of <strong>{pausingSchool.name}</strong>. Their data remains securely stored.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Reason for suspension (mandatory):
              </label>
              <textarea
                rows={3}
                value={pauseReason}
                onChange={(e) => setPauseReason(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-300 text-xs"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPausingSchool(null)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-semibold text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmPauseAccess}
                className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-xs"
              >
                Confirm Pause
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: SUPPORT VIEW AS ADMIN */}
      {supportSchool && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden p-6 space-y-4">
            <div className="w-12 h-12 rounded-full bg-blue-100 text-asynex-900 flex items-center justify-center mx-auto">
              <Eye className="w-6 h-6" />
            </div>

            <div className="text-center">
              <h3 className="font-bold text-slate-900 text-base">Open Support Session</h3>
              <p className="text-xs text-slate-500 mt-1">
                View <strong>{supportSchool.name}</strong> dashboard in read-only diagnostic mode.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Technical Reason (Logged for compliance):
              </label>
              <input
                type="text"
                value={supportReason}
                onChange={(e) => setSupportReason(e.target.value)}
                className="w-full h-11 px-3 rounded-xl border border-slate-300 text-xs"
                required
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSupportSchool(null)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-semibold text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleStartSupportView}
                className="flex-1 py-2.5 rounded-xl bg-asynex-900 hover:bg-asynex-800 text-white font-semibold text-xs"
              >
                Start Support View
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: EDIT SCHOOL DETAILS & LOCATION */}
      {editingSchool && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/70 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-2xl bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col">
            <div className="bg-asynex-900 text-white p-5 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center p-1 border border-white/20">
                  <img
                    src={editLogoUrl || DEFAULT_SCHOOL_LOGO}
                    alt="School Logo"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div>
                  <h3 className="font-bold text-base leading-tight">Edit School Details & Location</h3>
                  <p className="text-xs text-blue-200">
                    {editingSchool.name} • ID: {editingSchool.id}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setEditingSchool(null)}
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
                      value={editNameEn}
                      onChange={(e) => setEditNameEn(e.target.value)}
                      placeholder="Shree Saraswati Basic School"
                      className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs font-semibold text-slate-900"
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">विद्यालयको नाम (नेपाली देवनागरी)</label>
                    <input
                      type="text"
                      value={editNameNe}
                      onChange={(e) => setEditNameNe(e.target.value)}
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
                      value={editProvinceEn}
                      onChange={(e) => {
                        const prov = NEPAL_PROVINCES.find((p) => p.en === e.target.value);
                        setEditProvinceEn(e.target.value);
                        if (prov) setEditProvinceNe(prov.ne);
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
                        value={editDistrictEn}
                        onChange={(e) => setEditDistrictEn(e.target.value)}
                        className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs"
                        required
                      />
                      <input
                        type="text"
                        placeholder="काठमाडौं"
                        value={editDistrictNe}
                        onChange={(e) => setEditDistrictNe(e.target.value)}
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
                        value={editMunicipalityEn}
                        onChange={(e) => setEditMunicipalityEn(e.target.value)}
                        className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs"
                        required
                      />
                      <input
                        type="text"
                        placeholder="टोखा नगरपालिका"
                        value={editMunicipalityNe}
                        onChange={(e) => setEditMunicipalityNe(e.target.value)}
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
                        value={editAddressEn}
                        onChange={(e) => setEditAddressEn(e.target.value)}
                        className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs"
                        required
                      />
                      <input
                        type="text"
                        placeholder="टोखा-०३"
                        value={editAddressNe}
                        onChange={(e) => setEditAddressNe(e.target.value)}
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
                      value={editContact}
                      onChange={(e) => setEditContact(e.target.value)}
                      placeholder="+977-01-4987654"
                      className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs font-mono"
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Official School Email</label>
                    <input
                      type="email"
                      value={editEmail}
                      onChange={(e) => setEditEmail(e.target.value)}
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
                      value={editPrincipalName}
                      onChange={(e) => setEditPrincipalName(e.target.value)}
                      placeholder="e.g. Damyanti Sharma"
                      className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs font-semibold"
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Principal Login ID / Username / Email</label>
                    <input
                      type="text"
                      value={editPrincipalEmail}
                      onChange={(e) => setEditPrincipalEmail(e.target.value)}
                      placeholder="principal.saraswati or principal@school.edu.np"
                      className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs font-mono"
                    />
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
                      value={editEstdYear}
                      onChange={(e) => setEditEstdYear(e.target.value)}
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
                                setEditLogoUrl(ev.target.result as string);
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
                  onClick={() => setEditingSchool(null)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-asynex-900 text-white font-semibold hover:bg-asynex-800 shadow-md transition active:scale-95"
                >
                  Save School Profile Changes
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* MODAL: MANAGE & ASSIGN SCHOOL CREDENTIALS (PRINCIPAL & TEACHERS) */}
      {manageCredsSchool && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/70 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-3xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col">
            
            {/* Modal Header */}
            <div className="bg-slate-900 p-5 text-white flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-600/20 text-blue-400 border border-blue-500/30 flex items-center justify-center font-bold">
                  <KeyRound className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base leading-tight">School Login & Password Management</h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {manageCredsSchool.name} • {manageCredsSchool.municipality} ({manageCredsSchool.schoolCode || 'EMIS Code'})
                  </p>
                </div>
              </div>
              <button
                onClick={() => setManageCredsSchool(null)}
                className="text-slate-400 hover:text-white transition p-1 rounded-lg hover:bg-slate-800"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            {/* Segmented Control Tabs */}
            <div className="flex border-b border-slate-200 bg-slate-50 px-5 pt-3 gap-2">
              <button
                type="button"
                onClick={() => setCredsActiveTab('principal')}
                className={`pb-2.5 px-3.5 text-xs font-semibold flex items-center gap-2 border-b-2 transition ${
                  credsActiveTab === 'principal'
                    ? 'border-slate-900 text-slate-900'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <KeyRound className="w-4 h-4 text-blue-600" />
                <span>Principal Account</span>
              </button>

              <button
                type="button"
                onClick={() => setCredsActiveTab('teachers')}
                className={`pb-2.5 px-3.5 text-xs font-semibold flex items-center gap-2 border-b-2 transition ${
                  credsActiveTab === 'teachers'
                    ? 'border-slate-900 text-slate-900'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Users className="w-4 h-4 text-emerald-600" />
                <span>Teachers Roster ({schoolTeachers.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setCredsActiveTab('slip')}
                className={`pb-2.5 px-3.5 text-xs font-semibold flex items-center gap-2 border-b-2 transition ${
                  credsActiveTab === 'slip'
                    ? 'border-slate-900 text-slate-900'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Printer className="w-4 h-4 text-purple-600" />
                <span>School Credentials Slip</span>
              </button>
            </div>

            {/* Notification / Success Banner */}
            {manageCredsSuccess && (
              <div className="mx-6 mt-4 p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-900 text-xs flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span className="font-medium">{manageCredsSuccess}</span>
              </div>
            )}

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto flex-1">
              
              {/* TAB 1: PRINCIPAL CREDENTIALS */}
              {credsActiveTab === 'principal' && (
                <form onSubmit={handleSavePrincipalCredentials} className="space-y-4 text-xs">
                  <div className="p-3.5 bg-blue-50/70 border border-blue-200 rounded-xl text-blue-900 text-xs">
                    <strong>Superadmin Provisioning:</strong> Create or update the School Principal's login credentials directly from this website. The principal can sign in with either their custom username/ID or email.
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Principal Full Name</label>
                      <input
                        type="text"
                        value={manageCredsName}
                        onChange={(e) => setManageCredsName(e.target.value)}
                        placeholder="e.g. Damyanti Sharma"
                        className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs font-semibold"
                        required
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="font-semibold text-slate-700">Principal Login ID / Username / Email</label>
                        <span className="text-[10px] font-mono text-blue-700 font-bold bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                          Domain: @{credsSchoolDomain}
                        </span>
                      </div>
                      <input
                        type="text"
                        value={manageCredsEmail}
                        onChange={(e) => setManageCredsEmail(e.target.value)}
                        placeholder={`e.g. principal or principal@${credsSchoolDomain}`}
                        className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs font-mono font-semibold"
                        required
                      />
                      <p className="text-[10px] text-slate-500 mt-1">Accepts institutional email (e.g. <code>principal@{credsSchoolDomain}</code>) or username.</p>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="font-semibold text-slate-700">Principal Password</label>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setManageCredsPassword('Principal@123')}
                          className="text-[11px] text-blue-700 hover:underline font-semibold"
                        >
                          Default (Principal@123)
                        </button>
                        <span className="text-slate-300">•</span>
                        <button
                          type="button"
                          onClick={generateRandomPassword}
                          className="text-[11px] text-slate-600 hover:text-slate-900 font-semibold"
                        >
                          🎲 Random
                        </button>
                      </div>
                    </div>
                    <div className="relative">
                      <input
                        type={manageCredsShowPassword ? 'text' : 'password'}
                        value={manageCredsPassword}
                        onChange={(e) => setManageCredsPassword(e.target.value)}
                        placeholder="Enter password (e.g. Principal@123)"
                        className="w-full h-10 px-3 pr-9 rounded-xl border border-slate-300 text-xs font-mono font-bold text-slate-900 bg-slate-50"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setManageCredsShowPassword(!manageCredsShowPassword)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        {manageCredsShowPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    <p className="text-[10px] text-slate-500 mt-1">
                      Default standard password is <code>Principal@123</code>. The Principal will be prompted to set their private password upon first sign in.
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={handleResetPrincipalToDefault}
                      className="px-3.5 py-2 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 font-semibold text-xs flex items-center gap-1.5 transition active:scale-95"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-amber-700" />
                      <span>Reset to Default (Principal@123)</span>
                    </button>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setManageCredsSchool(null)}
                        className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold text-xs hover:bg-slate-50"
                      >
                        Close
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2 rounded-xl bg-slate-900 text-white font-semibold text-xs hover:bg-slate-800 transition active:scale-95 shadow-sm flex items-center gap-1.5"
                      >
                        <KeyRound className="w-3.5 h-3.5" />
                        <span>Save Principal Credentials</span>
                      </button>
                    </div>
                  </div>
                </form>
              )}

              {/* TAB 2: TEACHER ACCOUNTS */}
              {credsActiveTab === 'teachers' && (
                <div className="space-y-4 text-xs">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">School Teachers ({schoolTeachers.length})</h4>
                      <p className="text-slate-500 text-[11px]">
                        Superadmin can create teacher accounts with default password (<code>Teacher@123</code>) or reset passwords directly.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setShowAddTeacherInModal(!showAddTeacherInModal);
                        setEditingTeacherId(null);
                      }}
                      className="h-9 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs flex items-center gap-1.5 transition active:scale-95 shadow-2xs"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>{showAddTeacherInModal ? 'Cancel' : '+ Add Teacher'}</span>
                    </button>
                  </div>

                  {/* Add Teacher Form */}
                  {showAddTeacherInModal && (
                    <form onSubmit={handleAddTeacherInModal} className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                      <div className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                        <UserPlus className="w-3.5 h-3.5 text-blue-600" />
                        <span>Provision New Teacher for {manageCredsSchool.name}</span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block font-semibold text-slate-700 mb-1">Teacher Full Name</label>
                          <input
                            type="text"
                            placeholder="e.g. Ramesh Karki"
                            value={newTeacherName}
                            onChange={(e) => {
                              const name = e.target.value;
                              setNewTeacherName(name);
                              if (manageCredsSchool && (!newTeacherEmail || newTeacherEmail.endsWith(`@${credsSchoolDomain}`))) {
                                setNewTeacherEmail(store.generateTeacherEmail(manageCredsSchool.id, name));
                              }
                            }}
                            className="w-full h-9 px-3 rounded-lg border border-slate-300 text-xs bg-white font-semibold"
                            required
                          />
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="font-semibold text-slate-700">Teacher Login ID / Username / Email</label>
                            <span className="text-[10px] font-mono text-blue-700 font-bold bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200">
                              Domain: @{credsSchoolDomain}
                            </span>
                          </div>
                          <input
                            type="text"
                            placeholder={manageCredsSchool ? `e.g. ${store.generateTeacherEmail(manageCredsSchool.id, 'Ramesh Karki')}` : `e.g. ramesh.karki@${credsSchoolDomain}`}
                            value={newTeacherEmail}
                            onChange={(e) => setNewTeacherEmail(e.target.value)}
                            className="w-full h-9 px-3 rounded-lg border border-slate-300 text-xs bg-white font-mono"
                            required
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block font-semibold text-slate-700 mb-1">Phone Number (Optional)</label>
                          <input
                            type="tel"
                            placeholder="+977-9841000000"
                            value={newTeacherPhone}
                            onChange={(e) => setNewTeacherPhone(e.target.value)}
                            className="w-full h-9 px-3 rounded-lg border border-slate-300 text-xs bg-white font-mono"
                          />
                        </div>

                        <div>
                          <label className="block font-semibold text-slate-700 mb-1">Default Password</label>
                          <input
                            type="text"
                            placeholder="Teacher@123"
                            value={newTeacherPassword}
                            onChange={(e) => setNewTeacherPassword(e.target.value)}
                            className="w-full h-9 px-3 rounded-lg border border-slate-300 text-xs bg-white font-mono font-bold text-slate-900"
                            required
                          />
                        </div>
                      </div>

                      <div className="flex justify-end gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setShowAddTeacherInModal(false)}
                          className="px-3.5 py-1.5 rounded-lg border border-slate-300 text-slate-600 font-semibold text-xs hover:bg-slate-100"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-2xs"
                        >
                          Create Teacher Account
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Teachers List Table */}
                  <div className="border border-slate-200 rounded-xl overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[10px]">
                          <th className="p-3">Teacher</th>
                          <th className="p-3">Login ID / Username</th>
                          <th className="p-3">Phone</th>
                          <th className="p-3">Password</th>
                          <th className="p-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {schoolTeachers.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="p-6 text-center text-slate-400">
                              No teachers registered yet for this school. Click "+ Add Teacher" to create one.
                            </td>
                          </tr>
                        ) : (
                          schoolTeachers.map((t) => {
                            const isEditing = editingTeacherId === t.id;
                            const isDefaultPwd = t.mustChangePassword !== false;

                            if (isEditing) {
                              return (
                                <tr key={t.id} className="bg-blue-50/40">
                                  <td className="p-3">
                                    <input
                                      type="text"
                                      value={editTeacherName}
                                      onChange={(e) => setEditTeacherName(e.target.value)}
                                      className="w-full h-8 px-2 rounded border border-slate-300 text-xs bg-white font-semibold"
                                    />
                                  </td>
                                  <td className="p-3">
                                    <input
                                      type="text"
                                      value={editTeacherEmail}
                                      onChange={(e) => setEditTeacherEmail(e.target.value)}
                                      className="w-full h-8 px-2 rounded border border-slate-300 text-xs bg-white font-mono"
                                    />
                                  </td>
                                  <td className="p-3">
                                    <input
                                      type="text"
                                      value={editTeacherPhone}
                                      onChange={(e) => setEditTeacherPhone(e.target.value)}
                                      className="w-full h-8 px-2 rounded border border-slate-300 text-xs bg-white font-mono"
                                    />
                                  </td>
                                  <td className="p-3">
                                    <input
                                      type="text"
                                      value={editTeacherPassword}
                                      onChange={(e) => setEditTeacherPassword(e.target.value)}
                                      className="w-full h-8 px-2 rounded border border-slate-300 text-xs bg-white font-mono font-bold"
                                    />
                                  </td>
                                  <td className="p-3 text-right space-x-1 whitespace-nowrap">
                                    <button
                                      type="button"
                                      onClick={() => handleSaveEditTeacher(t.id)}
                                      className="px-2.5 py-1 rounded bg-slate-900 text-white font-semibold text-[11px]"
                                    >
                                      Save
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setEditingTeacherId(null)}
                                      className="px-2.5 py-1 rounded border border-slate-300 text-slate-700 font-semibold text-[11px]"
                                    >
                                      Cancel
                                    </button>
                                  </td>
                                </tr>
                              );
                            }

                            return (
                              <tr key={t.id} className="hover:bg-slate-50/50">
                                <td className="p-3 font-bold text-slate-900">{t.name}</td>
                                <td className="p-3 font-mono font-semibold text-slate-800 select-all">{t.email}</td>
                                <td className="p-3 text-slate-600">{t.phone || 'N/A'}</td>
                                <td className="p-3">
                                  {isDefaultPwd ? (
                                    <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-full font-semibold text-[11px]">
                                      <KeyRound className="w-3 h-3 text-amber-600" />
                                      <span>Default ({t.defaultPassword || 'Teacher@123'})</span>
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded-full font-semibold text-[11px]">
                                      <CheckCircle className="w-3 h-3 text-emerald-600" />
                                      <span>Personal Set</span>
                                    </span>
                                  )}
                                </td>
                                <td className="p-3 text-right space-x-1.5 whitespace-nowrap">
                                  <button
                                    type="button"
                                    onClick={() => handleResetTeacherPasswordInModal(t)}
                                    title="Reset password to default (Teacher@123)"
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 font-semibold text-[11px] transition active:scale-95"
                                  >
                                    <RotateCcw className="w-3 h-3 text-amber-700" />
                                    <span>Reset Pwd</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => startEditTeacher(t)}
                                    title="Edit teacher profile & credentials"
                                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold text-[11px] transition active:scale-95"
                                  >
                                    <Edit3 className="w-3 h-3" />
                                    <span>Edit</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteTeacherInModal(t)}
                                    title="Remove teacher account"
                                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 font-semibold text-[11px] transition active:scale-95"
                                  >
                                    <Trash2 className="w-3 h-3 text-red-600" />
                                  </button>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* TAB 3: CREDENTIALS HANDOVER SLIP */}
              {credsActiveTab === 'slip' && (
                <div className="space-y-4 text-xs">
                  <div className="p-5 bg-slate-50 border border-slate-200 rounded-2xl space-y-4">
                    
                    {/* Slip Header */}
                    <div className="text-center pb-3 border-b border-slate-200">
                      <div className="text-[10px] uppercase font-mono font-bold tracking-widest text-blue-700">
                        Asynex Siksha CAS • Official School Credentials Handover
                      </div>
                      <h3 className="text-base font-bold text-slate-900 mt-0.5">{manageCredsSchool.name}</h3>
                      <p className="text-[11px] text-slate-500">
                        {manageCredsSchool.address}, {manageCredsSchool.municipality} • EMIS Code: {manageCredsSchool.schoolCode || '270450012'}
                      </p>
                    </div>

                    {/* Principal Credentials Card */}
                    <div className="bg-white p-3.5 rounded-xl border border-slate-200 space-y-2">
                      <div className="text-[11px] font-bold text-slate-900 flex items-center gap-1.5 uppercase tracking-wider">
                        <KeyRound className="w-3.5 h-3.5 text-blue-600" />
                        <span>Principal Account</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                        <div>
                          <span className="text-slate-500 block text-[10px]">Name:</span>
                          <span className="font-semibold text-slate-900">{manageCredsName}</span>
                        </div>
                        <div>
                          <span className="text-slate-500 block text-[10px]">Login ID / Username:</span>
                          <span className="font-mono font-bold text-blue-700 select-all">{manageCredsEmail}</span>
                        </div>
                        <div>
                          <span className="text-slate-500 block text-[10px]">Initial / Default Password:</span>
                          <span className="font-mono font-bold text-slate-900 bg-amber-50 text-amber-900 px-2 py-0.5 rounded border border-amber-200 select-all">
                            {manageCredsPassword}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Teachers Roster Credentials Card */}
                    <div className="bg-white p-3.5 rounded-xl border border-slate-200 space-y-2">
                      <div className="text-[11px] font-bold text-slate-900 flex items-center gap-1.5 uppercase tracking-wider">
                        <Users className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Teachers Login Roster ({schoolTeachers.length})</span>
                      </div>

                      {schoolTeachers.length === 0 ? (
                        <p className="text-slate-400 italic text-[11px]">No teachers registered yet.</p>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-xs">
                            <thead>
                              <tr className="bg-slate-50 text-slate-500 uppercase tracking-wider text-[10px] border-b border-slate-200">
                                <th className="p-2">Teacher Name</th>
                                <th className="p-2">Login ID / Username</th>
                                <th className="p-2">Phone</th>
                                <th className="p-2">Default Password</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {schoolTeachers.map((t) => (
                                <tr key={t.id}>
                                  <td className="p-2 font-semibold text-slate-900">{t.name}</td>
                                  <td className="p-2 font-mono font-bold text-blue-700 select-all">{t.email}</td>
                                  <td className="p-2 text-slate-600">{t.phone || 'N/A'}</td>
                                  <td className="p-2">
                                    <span className="font-mono font-bold bg-amber-50 text-amber-900 px-2 py-0.5 rounded border border-amber-200 text-[11px] select-all">
                                      {t.password || t.defaultPassword || 'Teacher@123'}
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>

                    <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-[11px] text-blue-800 leading-relaxed">
                      <strong>🔒 सुरक्षा निर्देशन:</strong> शिक्षक र प्रधानाध्यापकले पहिलो पटक लगइन गर्दा आफ्नो व्यक्तिगत गोप्य पासवर्ड राख्न अनिवार्य गरिएको छ। यो क्रेडेंशल सुरक्षित राख्नुहोस्।
                    </div>

                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        let text = `--- ASYNEX SIKSHA CAS OFFICIAL SCHOOL CREDENTIALS ---\n`;
                        text += `School: ${manageCredsSchool.name}\n`;
                        text += `EMIS Code: ${manageCredsSchool.schoolCode || '270450012'}\n`;
                        text += `Municipality: ${manageCredsSchool.municipality}\n\n`;
                        text += `--- PRINCIPAL ACCOUNT ---\n`;
                        text += `Name: ${manageCredsName}\n`;
                        text += `Login ID: ${manageCredsEmail}\n`;
                        text += `Password: ${manageCredsPassword}\n\n`;
                        text += `--- TEACHERS ROSTER (${schoolTeachers.length}) ---\n`;
                        schoolTeachers.forEach((t, i) => {
                          text += `${i + 1}. ${t.name} | Login: ${t.email} | Pwd: ${t.password || t.defaultPassword || 'Teacher@123'}\n`;
                        });
                        text += `\nPortal Login URL: ${window.location.origin}\n`;
                        text += `------------------------------------------------------`;
                        navigator.clipboard.writeText(text);
                        setCopiedSlip(true);
                        setTimeout(() => setCopiedSlip(false), 2000);
                      }}
                      className="flex-1 h-10 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition active:scale-95 shadow-sm"
                    >
                      {copiedSlip ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-400" />
                          <span>Copied All School Credentials!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          <span>Copy Full Handover Slip</span>
                        </>
                      )}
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
                      onClick={() => setManageCredsSchool(null)}
                      className="h-10 px-4 rounded-xl border border-slate-200 text-slate-700 font-semibold text-xs hover:bg-slate-50"
                    >
                      Done
                    </button>
                  </div>

                </div>
              )}

            </div>
          </div>
        </div>
      )}

      {/* MODAL: OFFICIAL PRINCIPAL CREDENTIALS SLIP (PRINT & COPY) */}
      {credentialsSlip && credentialsSlip.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm print:p-0 print:bg-white print:fixed print:inset-0">
          <div className="w-full max-w-md bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden print:border-none print:shadow-none print:max-w-none">
            
            {/* Slip Header */}
            <div className="bg-asynex-900 p-6 text-white text-center print:bg-slate-900 print:text-white">
              <div className="w-12 h-12 mx-auto mb-2 bg-white rounded-2xl p-1 shadow-md">
                <img src={ASYNEX_LOGO} alt="Asynex Siksha" className="w-full h-full object-contain" />
              </div>
              <div className="text-[10px] uppercase font-mono font-bold tracking-widest text-blue-200">
                Asynex Siksha CAS • Official Credential Handover
              </div>
              <h3 className="text-lg font-black mt-0.5">
                Principal Login Account Slip
              </h3>
              <p className="text-[11px] text-blue-100 mt-0.5">
                {credentialsSlip.schoolName}
              </p>
            </div>

            {/* Slip Content Body */}
            <div className="p-6 space-y-4 text-xs">
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                  <span className="text-slate-500 font-medium">School / संस्था:</span>
                  <span className="font-bold text-slate-900">{credentialsSlip.schoolName}</span>
                </div>
                <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                  <span className="text-slate-500 font-medium">Principal / प्रधानाध्यापक:</span>
                  <span className="font-bold text-slate-900">{credentialsSlip.principalName}</span>
                </div>
                <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                  <span className="text-slate-500 font-medium">Login ID / Email:</span>
                  <span className="font-mono font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200 select-all">
                    {credentialsSlip.email}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-medium">Assigned Password:</span>
                  <span className="font-mono font-bold text-slate-900 bg-amber-50 text-amber-900 px-2.5 py-0.5 rounded border border-amber-200 text-sm select-all">
                    {credentialsSlip.password}
                  </span>
                </div>
              </div>

              <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-[11px] text-blue-800 leading-relaxed">
                <strong>🔒 सुरक्षा निर्देशन:</strong> प्रधानाध्यापकले पहिलो पटक लगइन गर्दा आफ्नो व्यक्तिगत गोप्य पासवर्ड राख्न अनिवार्य गरिएको छ। यो क्रेडेंशल सुरक्षित राख्नुहोस्।
              </div>

              {/* Action Buttons (Hidden when printing) */}
              <div className="flex items-center gap-2 pt-2 print:hidden">
                <button
                  type="button"
                  onClick={() => {
                    const text = `--- ASYNEX SIKSHA CAS LOGIN CREDENTIALS ---\n` +
                      `School: ${credentialsSlip.schoolName}\n` +
                      `Principal: ${credentialsSlip.principalName}\n` +
                      `Login ID: ${credentialsSlip.email}\n` +
                      `Password: ${credentialsSlip.password}\n` +
                      `Portal: ${window.location.origin}\n` +
                      `----------------------------------------------`;
                    navigator.clipboard.writeText(text);
                    setCopiedSlip(true);
                    setTimeout(() => setCopiedSlip(false), 2000);
                  }}
                  className="flex-1 h-11 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition active:scale-95 shadow-sm"
                >
                  {copiedSlip ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span>Copied! (प्रतिलिपि भयो)</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copy Credentials</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="h-11 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center justify-center gap-1.5 transition active:scale-95 shadow-2xs"
                  title="Print official handover slip"
                >
                  <Printer className="w-4 h-4 text-asynex-900" />
                  <span>Print Slip</span>
                </button>

                <button
                  type="button"
                  onClick={() => setCredentialsSlip(null)}
                  className="h-11 px-4 rounded-xl bg-asynex-900 hover:bg-asynex-800 text-white font-bold text-xs transition active:scale-95"
                >
                  Done
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* MODAL: MOVE SCHOOL TO TRASH */}
      {schoolToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
            <div className="bg-rose-900 text-white p-5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center font-bold">
                  <Trash2 className="w-4 h-4 text-rose-300" />
                </div>
                <div>
                  <h3 className="font-bold text-sm">Move School to Trash</h3>
                  <p className="text-[11px] text-rose-200">{schoolToDelete.name}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSchoolToDelete(null)}
                className="text-rose-300 hover:text-white"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmMoveToTrash} className="p-6 space-y-4 text-xs">
              <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl space-y-2 text-rose-900 leading-relaxed">
                <div className="font-bold text-xs flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                  <span>Quarantine & Deactivation Notice</span>
                </div>
                <p className="text-[11px] text-rose-800">
                  Moving <strong>{schoolToDelete.name}</strong> to the Trash bin will immediately deactivate platform access for its teachers and students.
                </p>
                <p className="text-[11px] text-rose-800 font-semibold">
                  ✓ 100% of bio-data, continuous assessment evaluations, teacher assignments, and grades will remain safely preserved in the Trash bin and can be restored at any time.
                </p>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Reason for Moving to Trash (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. End of contract / School merged / Testing tenant"
                  value={deleteReason}
                  onChange={(e) => setDeleteReason(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSchoolToDelete(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold flex items-center gap-1.5 transition active:scale-95 shadow-2xs"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Confirm Move to Trash</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: BACKUP & RESTORE MANAGER */}
      {showBackupModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
            
            {/* Header */}
            <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center font-bold">
                  <FolderArchive className="w-4 h-4 text-emerald-400" />
                </div>
                <div>
                  <h3 className="font-bold text-sm">Backup & Disaster Recovery Manager</h3>
                  <p className="text-[11px] text-slate-400">Export offline JSON snapshots or restore schools from backup files.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowBackupModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            {/* Segmented Control */}
            <div className="flex border-b border-slate-200 bg-slate-50 px-6 pt-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  setBackupTab('export');
                  setImportStatusMsg(null);
                }}
                className={`pb-2.5 px-3.5 text-xs font-semibold flex items-center gap-2 border-b-2 transition ${
                  backupTab === 'export'
                    ? 'border-slate-900 text-slate-900'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <HardDriveDownload className="w-4 h-4 text-blue-600" />
                <span>Export & Download Backups</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setBackupTab('import');
                  setImportStatusMsg(null);
                }}
                className={`pb-2.5 px-3.5 text-xs font-semibold flex items-center gap-2 border-b-2 transition ${
                  backupTab === 'import'
                    ? 'border-slate-900 text-slate-900'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <HardDriveUpload className="w-4 h-4 text-emerald-600" />
                <span>Restore from Backup File</span>
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4 text-xs">
              
              {/* Status Message */}
              {importStatusMsg && (
                <div className={`p-3.5 rounded-xl border text-xs flex items-center gap-2 font-medium ${
                  importStatusMsg.type === 'success'
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-rose-50 text-rose-800 border-rose-200'
                }`}>
                  {importStatusMsg.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                  )}
                  <span>{importStatusMsg.text}</span>
                </div>
              )}

              {/* TAB 1: EXPORT BACKUPS */}
              {backupTab === 'export' && (
                <div className="space-y-4">
                  
                  {/* Full Platform Snapshot Card */}
                  <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="space-y-0.5">
                        <div className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                          <FolderDown className="w-4 h-4 text-blue-600" />
                          <span>Full Platform System Snapshot</span>
                        </div>
                        <p className="text-slate-500 text-[11px]">
                          Exports entire multi-tenant state: all {schools.length} active schools, student rosters, CAS evaluations, and billing records in one portable JSON file.
                        </p>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-800 font-bold text-[10px] uppercase">
                        Recommended
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={handleDownloadFullSystemBackup}
                      className="w-full h-10 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition active:scale-95 shadow-sm"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Complete Platform Snapshot (.json)</span>
                    </button>
                  </div>

                  {/* Single School Export Card */}
                  <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-3">
                    <div className="space-y-0.5">
                      <div className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                        <Building className="w-4 h-4 text-emerald-600" />
                        <span>Individual School Backup Snapshot</span>
                      </div>
                      <p className="text-slate-500 text-[11px]">
                        Export an isolated JSON backup of a single school, useful for archiving or transferring a specific school's complete data.
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <select
                        value={backupSchoolId}
                        onChange={(e) => setBackupSchoolId(e.target.value)}
                        className="flex-1 h-10 px-3 rounded-xl border border-slate-300 text-xs bg-white font-semibold text-slate-800"
                      >
                        {schools.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name} ({s.municipality})
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() => {
                          const target = schools.find((s) => s.id === backupSchoolId) || schools[0];
                          if (target) handleDownloadSchoolBackup(target);
                        }}
                        className="h-10 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 font-bold text-xs flex items-center gap-1.5 transition active:scale-95 shadow-2xs"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Export</span>
                      </button>
                    </div>
                  </div>

                </div>
              )}

              {/* TAB 2: RESTORE FROM BACKUP */}
              {backupTab === 'import' && (
                <div className="space-y-4">
                  
                  {/* File Upload Zone */}
                  <div className="border-2 border-dashed border-slate-300 hover:border-slate-400 rounded-2xl p-6 text-center cursor-pointer transition bg-slate-50/50 hover:bg-slate-50 flex flex-col items-center justify-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-blue-600 shadow-2xs">
                      <FileJson className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-bold text-slate-800 text-xs">
                        {importFile ? importFile.name : 'Select or drop .json backup file here'}
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Accepts valid Asynex CAS JSON snapshots (.json)
                      </p>
                    </div>

                    <label className="px-3.5 py-1.5 bg-white border border-slate-300 rounded-xl text-xs font-semibold text-slate-700 shadow-2xs cursor-pointer hover:bg-slate-100 transition">
                      Browse Backup File
                      <input
                        type="file"
                        accept=".json,application/json"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleBackupFileSelect(file);
                        }}
                      />
                    </label>
                  </div>

                  {/* Pre-Restore Preview Card */}
                  {importPreview && (
                    <div className="p-4 bg-emerald-50/60 border border-emerald-200 rounded-2xl space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5 font-bold text-emerald-900 text-xs">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span>Backup File Validated & Ready</span>
                        </div>
                        <span className="text-[10px] uppercase font-mono font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded">
                          {importPreview.type || 'Snapshot'}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[11px] text-emerald-800">
                        <div>Export Date: <strong>{importPreview.exportDate ? importPreview.exportDate.substring(0, 10) : 'N/A'}</strong></div>
                        <div>Schools: <strong>{importPreview.schools?.length || 0}</strong></div>
                        <div>Students: <strong>{importPreview.students?.length || 0}</strong></div>
                        <div>Teachers: <strong>{importPreview.users?.length || 0}</strong></div>
                      </div>

                      <div className="pt-2 border-t border-emerald-200/80">
                        <div className="text-[11px] font-semibold text-emerald-900 mb-1">Schools included in this snapshot:</div>
                        <div className="space-y-1">
                          {importPreview.schools?.map((s) => (
                            <div key={s.id} className="text-[11px] text-emerald-800 flex items-center justify-between bg-white/70 px-2.5 py-1 rounded-lg border border-emerald-200">
                              <span className="font-semibold">{s.name}</span>
                              <span className="text-[10px] text-slate-500">{s.municipality}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleConfirmImport}
                        className="w-full h-10 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition active:scale-95 shadow-sm"
                      >
                        <HardDriveUpload className="w-4 h-4" />
                        <span>Confirm & Restore from Snapshot</span>
                      </button>
                    </div>
                  )}

                </div>
              )}

            </div>

            {/* Footer */}
            <div className="bg-slate-50 p-4 border-t border-slate-200 flex justify-end">
              <button
                type="button"
                onClick={() => setShowBackupModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
