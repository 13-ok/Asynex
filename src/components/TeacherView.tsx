import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { store } from '../services/store';
import { 
  TeacherAssignment, 
  Student, 
  SyllabusChapter, 
  SyllabusIndicator, 
  AssessmentRating, 
  AssessmentMethod,
  AssessmentRecord
} from '../types';
import { CAS_RATINGS } from '../utils/casCalculator';
import { 
  CheckCircle, 
  AlertTriangle, 
  BookOpen, 
  UserCheck, 
  Check, 
  Lock,
  History,
  Users,
  CheckCheck,
  Search,
  Plus,
  X,
  LayoutGrid,
  Table as TableIcon,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

export const TeacherView: React.FC = () => {
  const { currentUser, currentSchool, t, lang } = useApp();
  const isNe = lang === 'ne';
  const schoolId = store.getEffectiveSchoolId();
  const [, setSyncTick] = useState(0);

  // Subscribe to store updates so cloud sync & newly added students/marks appear live
  useEffect(() => {
    const unsub = store.subscribe(() => setSyncTick((n) => n + 1));
    return unsub;
  }, []);

  // 1. Get ONLY assignments for this teacher (case-insensitive email match)
  const allAssignments = store.getTeacherAssignments(schoolId);
  const myAssignments = allAssignments.filter(
    (a) =>
      a.teacherId === currentUser?.id ||
      (a.teacherEmail && currentUser?.email && a.teacherEmail.trim().toLowerCase() === currentUser.email.trim().toLowerCase())
  );

  const [selectedAssignmentId, setSelectedAssignmentId] = useState<string>(myAssignments[0]?.id || '');
  const selectedAssignment = myAssignments.find((a) => a.id === selectedAssignmentId) || myAssignments[0];

  // Fallback quick-select state if teacher has no class assigned yet
  const [quickGrade, setQuickGrade] = useState<number>(1);
  const [quickSection, setQuickSection] = useState<string>('A');
  const [quickSubject, setQuickSubject] = useState<string>(store.getSubjects()[0] || 'Mathematics');

  // Syllabus Chapters for assigned grade & subject (auto-generated if not custom-published)
  const syllabus = selectedAssignment 
    ? store.getPublishedSyllabus(selectedAssignment.grade, selectedAssignment.subject) 
    : undefined;

  const hiddenChapters = store.getHiddenChapters(schoolId);
  const allAvailableChapters = (syllabus?.chapters || []).filter((c) => !hiddenChapters.includes(c.id));

  // Term filter & Chapter/Indicator selection
  const [selectedTermFilter, setSelectedTermFilter] = useState<'all' | 1 | 2 | 3>('all');
  const availableChapters = selectedTermFilter === 'all'
    ? allAvailableChapters
    : allAvailableChapters.filter((c) => c.term === selectedTermFilter);

  const [selectedChapterId, setSelectedChapterId] = useState<string>(availableChapters[0]?.id || '');
  const selectedChapter = availableChapters.find((c) => c.id === selectedChapterId) || availableChapters[0];

  // Selected indicator inside chapter
  const [selectedIndicatorId, setSelectedIndicatorId] = useState<string>(selectedChapter?.indicators[0]?.id || '');
  const selectedIndicator = selectedChapter?.indicators.find((i) => i.id === selectedIndicatorId) || selectedChapter?.indicators[0];

  // Quick Add Custom Indicator modal/inline form
  const [showAddIndicator, setShowAddIndicator] = useState(false);
  const [newIndName, setNewIndName] = useState('');

  // Active sub-tab & UI controls
  const [activeTab, setActiveTab] = useState<'marking' | 'remedial' | 'coverage'>('marking');
  const [searchQuery, setSearchQuery] = useState('');
  const [showUnmarkedOnly, setShowUnmarkedOnly] = useState(false);
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');

  // Students in this assigned class (case-insensitive section matching)
  const classStudents = store.getStudents(schoolId).filter((s) => {
    if (!selectedAssignment) return false;
    if (s.grade !== selectedAssignment.grade) return false;
    const assignSec = selectedAssignment.section?.trim().toLowerCase();
    if (!assignSec || assignSec === 'all') return true;
    return s.section?.trim().toLowerCase() === assignSec;
  }).sort((a, b) => Number(a.rollNo) - Number(b.rollNo));

  // Assessments in this school (live from store)
  const assessments = store.getAssessments(schoolId);
  const [lastSavedMsg, setLastSavedMsg] = useState<string>(isNe ? 'स्वतः सुरक्षित' : 'Autosaved');

  // Filtered students for display
  const filteredStudents = classStudents.filter((student) => {
    const matchesSearch =
      !searchQuery.trim() ||
      student.nameEn.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
      (student.nameNe && student.nameNe.includes(searchQuery.trim())) ||
      String(student.rollNo).includes(searchQuery.trim());
    if (!matchesSearch) return false;
    if (showUnmarkedOnly && selectedIndicator) {
      const hasMark = assessments.some(
        (a) => a.studentId === student.id && a.indicatorId === selectedIndicator.id
      );
      return !hasMark;
    }
    return true;
  });

  const markedCountForIndicator = selectedIndicator
    ? classStudents.filter((st) =>
        assessments.some((a) => a.studentId === st.id && a.indicatorId === selectedIndicator.id)
      ).length
    : 0;

  // Remedial modal / card state
  const [remedialStudentId, setRemedialStudentId] = useState<string | null>(null);
  const [remedialRating, setRemedialRating] = useState<AssessmentRating>(3);
  const [remedialNote, setRemedialNote] = useState('');

  // Coverage state
  const coverageList = store.getChapterCoverage(schoolId);

  const isEditingLocked = currentSchool?.editingWindowOpen === false;

  // Quick Action: Set all students in filtered view to 3 (Proficient)
  const handleSetAllTo3 = () => {
    if (isEditingLocked) return;
    if (!selectedIndicator || !selectedChapter || !selectedAssignment) return;

    classStudents.forEach((student) => {
      store.saveAssessment({
        studentId: student.id,
        indicatorId: selectedIndicator.id,
        chapterId: selectedChapter.id,
        grade: selectedAssignment.grade,
        subject: selectedAssignment.subject,
        term: selectedChapter.term,
        syllabusVersion: syllabus?.version || '1.0',
        rating: 3,
        method: 'written',
        note: 'Proficient benchmark achieved.',
        enteredBy: currentUser?.name || 'Teacher',
      });
    });

    setLastSavedMsg(
      isNe
        ? `${classStudents.length} जनाको तह ३ सुरक्षित गरियो (${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})`
        : `Set all ${classStudents.length} students to Level 3 • ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
    );
  };

  // Single Student Rating Tap (1, 2, 3, 4) - Autosaved
  const handleRatingClick = (student: Student, rating: AssessmentRating) => {
    if (isEditingLocked) return;
    if (!selectedIndicator || !selectedChapter || !selectedAssignment) return;

    store.saveAssessment({
      studentId: student.id,
      indicatorId: selectedIndicator.id,
      chapterId: selectedChapter.id,
      grade: selectedAssignment.grade,
      subject: selectedAssignment.subject,
      term: selectedChapter.term,
      syllabusVersion: syllabus?.version || '1.0',
      rating,
      enteredBy: currentUser?.name || 'Teacher',
    });

    setLastSavedMsg(
      isNe
        ? `सुरक्षित: ${student.nameEn} (तह ${rating})`
        : `Saved: ${student.nameEn} → Level ${rating}`
    );
  };

  const handleClearRating = (student: Student) => {
    if (isEditingLocked || !selectedIndicator) return;
    store.deleteAssessment(student.id, selectedIndicator.id);
    setLastSavedMsg(isNe ? `हटाइयो: ${student.nameEn}` : `Cleared rating for ${student.nameEn}`);
  };

  const handleAddQuickIndicator = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssignment || !selectedChapter || !newIndName.trim()) return;
    const created = store.addQuickIndicator(
      selectedAssignment.grade,
      selectedAssignment.subject,
      selectedChapter.id,
      newIndName.trim()
    );
    if (created) {
      setSelectedIndicatorId(created.id);
      setNewIndName('');
      setShowAddIndicator(false);
    }
  };

  // Remark update
  const handleRemarkChange = (studentId: string, note: string) => {
    if (isEditingLocked) return;
    if (!selectedIndicator || !selectedChapter || !selectedAssignment) return;

    const existing = assessments.find(
      (a) => a.studentId === studentId && a.indicatorId === selectedIndicator.id
    );
    // Avoid creating a synthetic rating if user just blurred an empty input on an unmarked student
    if (!existing && !note.trim()) return;

    store.saveAssessment({
      studentId,
      indicatorId: selectedIndicator.id,
      chapterId: selectedChapter.id,
      grade: selectedAssignment.grade,
      subject: selectedAssignment.subject,
      term: selectedChapter.term,
      syllabusVersion: syllabus?.version || '1.0',
      rating: existing?.rating || 3,
      note,
      enteredBy: currentUser?.name || 'Teacher',
    });
  };

  // Assessment Method Change
  const handleMethodChange = (studentId: string, method: AssessmentMethod) => {
    if (isEditingLocked) return;
    if (!selectedIndicator || !selectedChapter || !selectedAssignment) return;

    const existing = assessments.find(
      (a) => a.studentId === studentId && a.indicatorId === selectedIndicator.id
    );

    store.saveAssessment({
      studentId,
      indicatorId: selectedIndicator.id,
      chapterId: selectedChapter.id,
      grade: selectedAssignment.grade,
      subject: selectedAssignment.subject,
      term: selectedChapter.term,
      syllabusVersion: syllabus?.version || '1.0',
      rating: existing?.rating || 3,
      method,
      enteredBy: currentUser?.name || 'Teacher',
    });
  };

  // Submit Remedial Re-assessment
  const handleSubmitRemedial = (recordId: string) => {
    if (isEditingLocked) return;
    if (!remedialNote.trim()) {
      alert(isNe ? 'कृपया उपचारात्मक शिक्षण विवरण लेख्नुहोस्।' : 'Please specify the remedial teaching support given.');
      return;
    }

    store.recordRemedialAssessment(
      recordId,
      remedialRating,
      remedialNote,
      currentUser?.name || 'Teacher'
    );

    setRemedialStudentId(null);
    setRemedialNote('');
    alert(
      isNe
        ? 'उपचारात्मक मूल्याङ्कन सुरक्षित गरियो! नयाँ तहले पुरानो अङ्क प्रतिस्थापन गरेको छ।'
        : 'Remedial re-assessment recorded! The student’s calculated score has been updated.'
    );
  };

  // Toggle chapter coverage
  const handleToggleCoverage = (chapterId: string, currentStatus: boolean) => {
    if (!selectedAssignment) return;
    store.toggleChapterTaught(
      chapterId,
      selectedAssignment.grade,
      selectedAssignment.subject,
      selectedAssignment.section,
      !currentStatus,
      currentUser?.name || 'Teacher'
    );
  };

  // Students flagged for remedial
  const flaggedAssessments = assessments.filter(
    (a) =>
      a.subject === selectedAssignment?.subject &&
      a.grade === selectedAssignment?.grade &&
      (a.rating === 1 || a.rating === 2)
  );

  return (
    <div className="space-y-6">
      
      {/* Teacher Header Bar */}
      <div className="bg-white rounded-xl p-5 border border-slate-200/80 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-8 h-8 rounded-lg bg-slate-100 text-slate-800 flex items-center justify-center font-bold">
              <UserCheck className="w-4 h-4" />
            </span>
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">
              {currentUser?.name}
            </h2>
            <span className="text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded border border-slate-200 font-medium">
              Subject Teacher
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Assigned classes: {myAssignments.map((a) => `Grade ${a.grade} ${a.section} (${a.subject})`).join(' • ')}
          </p>
        </div>

        {/* Editing Window Indicator */}
        <div className="flex items-center gap-2">
          {isEditingLocked ? (
            <div className="h-9 px-3 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-xs font-medium flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5" />
              <span>Marking Window Closed (Read Only)</span>
            </div>
          ) : (
            <div className="h-9 px-3 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-medium flex items-center gap-1.5">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
              <span>Marking Window Open</span>
            </div>
          )}
        </div>
      </div>

      {/* Class / Subject Selection or Quick Self-Assign Setup */}
      {myAssignments.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-xs max-w-xl mx-auto space-y-4">
          <div className="text-center">
            <BookOpen className="w-10 h-10 mx-auto text-slate-400 mb-2" />
            <h4 className="font-bold text-slate-900 text-base">
              {isNe ? 'कक्षा र विषय छान्नुहोस् (Start Marking)' : 'Select Class & Subject to Start Marking'}
            </h4>
            <p className="text-xs text-slate-500 mt-1">
              {isNe
                ? 'तपाईंलाई कुनै कक्षा नतोकिएको हुनाले तलबाट आफूले पढाउने कक्षा र विषय छानी तुरुन्तै अङ्क प्रविष्टि सुरु गर्नुहोस्।'
                : 'No class is assigned to your account yet. Pick the grade, section, and subject you teach below to start giving CAS marks immediately.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">{isNe ? 'कक्षा (Grade)' : 'Grade'}</label>
              <select
                value={quickGrade}
                onChange={(e) => setQuickGrade(Number(e.target.value))}
                className="w-full h-9 px-2.5 rounded-lg border border-slate-300 bg-white"
              >
                {[1, 2, 3, 4, 5].map((g) => (
                  <option key={g} value={g}>Grade {g}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">{isNe ? 'सेक्सन (Section)' : 'Section'}</label>
              <select
                value={quickSection}
                onChange={(e) => setQuickSection(e.target.value)}
                className="w-full h-9 px-2.5 rounded-lg border border-slate-300 bg-white"
              >
                {['A', 'B', 'C', 'All'].map((sec) => (
                  <option key={sec} value={sec}>{sec}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">{isNe ? 'विषय (Subject)' : 'Subject'}</label>
              <select
                value={quickSubject}
                onChange={(e) => setQuickSubject(e.target.value)}
                className="w-full h-9 px-2.5 rounded-lg border border-slate-300 bg-white"
              >
                {store.getSubjects().map((sub) => (
                  <option key={sub} value={sub}>{sub}</option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              if (!currentUser || !schoolId) return;
              const created = store.assignTeacher({
                schoolId,
                teacherId: currentUser.id,
                teacherName: currentUser.name,
                teacherEmail: currentUser.email,
                grade: quickGrade,
                section: quickSection,
                subject: quickSubject,
              });
              setSelectedAssignmentId(created.id);
              const newSyl = store.getPublishedSyllabus(created.grade, created.subject);
              const firstCh = newSyl?.chapters[0];
              if (firstCh) {
                setSelectedChapterId(firstCh.id);
                setSelectedIndicatorId(firstCh.indicators[0]?.id || '');
              }
            }}
            className="w-full h-10 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium transition shadow-xs"
          >
            {isNe ? 'यो कक्षाको अङ्क प्रविष्टि खोल्नुहोस् →' : 'Open Marking Sheet for This Class →'}
          </button>
        </div>
      ) : (
        <>
          {/* Class / Subject Minimalist Dropdown Bar */}
          <div className="bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-xs flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 flex-1 min-w-[240px]">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap">
                {isNe ? 'कक्षा र विषय:' : 'Class & Subject:'}
              </label>
              <select
                value={selectedAssignment?.id || ''}
                onChange={(e) => {
                  const chosen = myAssignments.find((a) => a.id === e.target.value);
                  if (!chosen) return;
                  setSelectedAssignmentId(chosen.id);
                  setSelectedTermFilter('all');
                  const newSyl = store.getPublishedSyllabus(chosen.grade, chosen.subject);
                  const firstCh = newSyl?.chapters[0];
                  if (firstCh) {
                    setSelectedChapterId(firstCh.id);
                    setSelectedIndicatorId(firstCh.indicators[0]?.id || '');
                  }
                }}
                className="h-9 px-3 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10 flex-1 max-w-sm"
              >
                {myAssignments.map((a) => (
                  <option key={a.id} value={a.id}>
                    Grade {a.grade} ({a.section}) • {a.subject}
                  </option>
                ))}
              </select>
            </div>
            <div className="text-[11px] text-slate-500 font-medium">
              {myAssignments.length} {isNe ? 'तोकिएका कक्षाहरू' : 'assigned class(es)'} • <strong>{classStudents.length}</strong> {isNe ? 'विद्यार्थी' : 'students'}
            </div>
          </div>

          {/* Sub-Tabs */}
          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setActiveTab('marking')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition border ${
                  activeTab === 'marking'
                    ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                CAS Touch Marking (अङ्क प्रविष्टि)
              </button>
              <button
                onClick={() => setActiveTab('remedial')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition border ${
                  activeTab === 'remedial'
                    ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                <span>Remedial Support ({flaggedAssessments.length})</span>
              </button>
              <button
                onClick={() => setActiveTab('coverage')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition border ${
                  activeTab === 'coverage'
                    ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5 text-slate-500" />
                <span>Syllabus Coverage</span>
              </button>
            </div>

            {activeTab === 'marking' && (
              <div className="text-[11px] text-emerald-700 font-medium flex items-center gap-1 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-md">
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span>{lastSavedMsg}</span>
              </div>
            )}
          </div>

          {/* TAB 1: CAS TOUCH MARKING SCREEN */}
          {activeTab === 'marking' && (
            <div className="space-y-4">
              
              {/* Minimalist Dropdown Picker for Term, Unit & Indicator */}
              <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                  {/* Term Dropdown */}
                  <div className="md:col-span-2">
                    <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
                      {isNe ? 'त्रैमासिक' : 'Term'}
                    </label>
                    <select
                      value={String(selectedTermFilter)}
                      onChange={(e) => {
                        const val = e.target.value === 'all' ? 'all' : (Number(e.target.value) as 1 | 2 | 3);
                        setSelectedTermFilter(val);
                        const filteredChs = val === 'all'
                          ? allAvailableChapters
                          : allAvailableChapters.filter((c) => c.term === val);
                        if (filteredChs[0]) {
                          setSelectedChapterId(filteredChs[0].id);
                          setSelectedIndicatorId(filteredChs[0].indicators[0]?.id || '');
                        }
                      }}
                      className="w-full h-9 px-2.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                    >
                      <option value="all">{isNe ? 'सबै त्रैमासिक' : 'All Terms'}</option>
                      <option value="1">{isNe ? 'त्रैमासिक १' : 'Term 1'}</option>
                      <option value="2">{isNe ? 'त्रैमासिक २' : 'Term 2'}</option>
                      <option value="3">{isNe ? 'त्रैमासिक ३' : 'Term 3'}</option>
                    </select>
                  </div>

                  {/* Unit / Chapter Dropdown */}
                  <div className="md:col-span-4">
                    <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
                      1. {isNe ? 'पाठ / एकाइ (Unit)' : 'Syllabus Unit / Chapter'}
                    </label>
                    <select
                      value={selectedChapter?.id || ''}
                      onChange={(e) => {
                        const ch = availableChapters.find((c) => c.id === e.target.value);
                        if (!ch) return;
                        setSelectedChapterId(ch.id);
                        setSelectedIndicatorId(ch.indicators[0]?.id || '');
                      }}
                      className="w-full h-9 px-2.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                    >
                      {availableChapters.map((ch) => (
                        <option key={ch.id} value={ch.id}>
                          Unit {ch.order}: {isNe ? (ch.nameNe || ch.nameEn) : ch.nameEn} (Term {ch.term})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Learning Indicator Dropdown + Prev/Next + Add */}
                  <div className="md:col-span-6">
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                        2. {isNe ? 'मूल्याङ्कन सूचक (Target)' : 'Learning Indicator (1–4 pts)'}
                      </label>
                      <button
                        type="button"
                        onClick={() => setShowAddIndicator(!showAddIndicator)}
                        className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-slate-700 hover:text-slate-950"
                      >
                        <Plus className="w-3 h-3" />
                        <span>{isNe ? 'थप्नुहोस्' : 'Add Target'}</span>
                      </button>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={!selectedChapter || selectedChapter.indicators.findIndex((i) => i.id === selectedIndicator?.id) <= 0}
                        onClick={() => {
                          if (!selectedChapter) return;
                          const idx = selectedChapter.indicators.findIndex((i) => i.id === selectedIndicator?.id);
                          if (idx > 0) setSelectedIndicatorId(selectedChapter.indicators[idx - 1].id);
                        }}
                        className="h-9 w-8 flex-shrink-0 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 flex items-center justify-center text-slate-600 disabled:opacity-40"
                        title="Previous indicator"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>

                      <select
                        value={selectedIndicator?.id || ''}
                        onChange={(e) => setSelectedIndicatorId(e.target.value)}
                        className="flex-1 h-9 px-2.5 rounded-lg border border-slate-900 bg-slate-900 text-white text-xs font-semibold focus:outline-none truncate"
                      >
                        {(selectedChapter?.indicators || []).map((ind) => (
                          <option key={ind.id} value={ind.id}>
                            {ind.order}. {isNe ? (ind.nameNe || ind.nameEn) : ind.nameEn}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        disabled={!selectedChapter || selectedChapter.indicators.findIndex((i) => i.id === selectedIndicator?.id) >= selectedChapter.indicators.length - 1}
                        onClick={() => {
                          if (!selectedChapter) return;
                          const idx = selectedChapter.indicators.findIndex((i) => i.id === selectedIndicator?.id);
                          if (idx >= 0 && idx < selectedChapter.indicators.length - 1) {
                            setSelectedIndicatorId(selectedChapter.indicators[idx + 1].id);
                          }
                        }}
                        className="h-9 w-8 flex-shrink-0 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 flex items-center justify-center text-slate-600 disabled:opacity-40"
                        title="Next indicator"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {showAddIndicator && (
                  <form onSubmit={handleAddQuickIndicator} className="flex gap-2 p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
                    <input
                      type="text"
                      value={newIndName}
                      onChange={(e) => setNewIndName(e.target.value)}
                      placeholder={isNe ? 'नयाँ सिकाइ सूचक वा क्रियाकलापको नाम लेख्नुहोस्...' : 'e.g. Unit Test 1, Classwork, Oral Reading...'}
                      className="flex-1 h-8 px-2.5 rounded-md border border-slate-300 bg-white text-xs focus:outline-none focus:ring-1 focus:ring-slate-900"
                      required
                    />
                    <button
                      type="submit"
                      className="h-8 px-3 rounded-md bg-slate-900 text-white text-xs font-medium hover:bg-slate-800"
                    >
                      {isNe ? 'थप्नुहोस्' : 'Add'}
                    </button>
                  </form>
                )}

                {/* Progress + Filter + Quick Action Bar */}
                <div className="pt-3 border-t border-slate-100 space-y-3">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="flex items-center gap-3 flex-1">
                      <div className="text-xs text-slate-600">
                        {isNe ? 'प्रगति:' : 'Progress:'}{' '}
                        <strong className="text-slate-900">{markedCountForIndicator} / {classStudents.length}</strong>{' '}
                        {isNe ? 'मूल्याङ्कन सम्पन्न' : 'students marked'}
                      </div>
                      <div className="flex-1 max-w-[180px] h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 transition-all duration-300"
                          style={{ width: `${classStudents.length > 0 ? Math.round((markedCountForIndicator / classStudents.length) * 100) : 0}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {/* Search student */}
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder={isNe ? 'नाम वा रोल नं. खोज्नुहोस्...' : 'Search name or roll #...'}
                          className="h-8 pl-8 pr-2.5 rounded-lg border border-slate-200 bg-slate-50 text-xs w-44 focus:bg-white focus:outline-none focus:ring-1 focus:ring-slate-900"
                        />
                      </div>

                      {/* Unmarked toggle */}
                      <button
                        type="button"
                        onClick={() => setShowUnmarkedOnly(!showUnmarkedOnly)}
                        className={`h-8 px-2.5 rounded-lg border text-xs font-medium transition ${
                          showUnmarkedOnly
                            ? 'bg-amber-50 border-amber-300 text-amber-800'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {isNe ? 'बाँकी मात्र' : 'Unmarked Only'}
                      </button>

                      {/* Card vs Table toggle */}
                      <div className="inline-flex rounded-lg border border-slate-200 p-0.5 bg-slate-50">
                        <button
                          type="button"
                          onClick={() => setViewMode('cards')}
                          title="Card View"
                          className={`p-1 rounded-md transition ${viewMode === 'cards' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500'}`}
                        >
                          <LayoutGrid className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setViewMode('table')}
                          title="Fast Table View"
                          className={`p-1 rounded-md transition ${viewMode === 'table' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500'}`}
                        >
                          <TableIcon className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Set All to Level 3 */}
                      <button
                        type="button"
                        onClick={handleSetAllTo3}
                        disabled={isEditingLocked || classStudents.length === 0}
                        className="h-8 px-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-medium text-xs flex items-center gap-1.5 shadow-2xs transition active:scale-95 disabled:opacity-50"
                      >
                        <CheckCheck className="w-3.5 h-3.5 text-slate-600" />
                        <span>{t.cas.setAllTo3}</span>
                      </button>
                    </div>
                  </div>
                </div>

              </div>

              {/* Quick CAS Legend */}
              {classStudents.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 text-[11px] px-1 text-slate-600">
                  <span className="font-semibold text-slate-700">{isNe ? 'तह संकेत:' : 'CAS Levels:'}</span>
                  <span className="px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 font-medium">1 = {isNe ? 'न्यून' : 'Below Basic'}</span>
                  <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 font-medium">2 = {isNe ? 'आधारभूत' : 'Basic'}</span>
                  <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 font-medium">3 = {isNe ? 'दक्ष' : 'Proficient'}</span>
                  <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-medium">4 = {isNe ? 'विशिष्ट' : 'Advanced'}</span>
                </div>
              )}

              {/* Student Marking List */}
              {classStudents.length === 0 ? (
                <div className="bg-white rounded-xl border border-dashed border-slate-300 p-8 text-center text-slate-500">
                  <Users className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                  <p className="font-semibold text-slate-700">
                    {isNe ? 'यस कक्षामा कुनै विद्यार्थी दर्ता गरिएको छैन' : `No students enrolled in Grade ${selectedAssignment?.grade} ${selectedAssignment?.section}`}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    {isNe
                      ? "विद्यालय प्रशासन (Principal) ले 'Students' ट्याबबाट विद्यार्थी थपेपछि यहाँ अङ्क दिन मिल्नेछ।"
                      : "Ask the School Principal to add or bulk-import students for this class in the 'Students' tab."}
                  </p>
                </div>
              ) : filteredStudents.length === 0 ? (
                <div className="bg-white rounded-xl border border-slate-200 p-6 text-center text-xs text-slate-500">
                  {isNe ? 'खोज अनुसार कुनै विद्यार्थी भेटिएन।' : 'No matching students found for your filter.'}
                </div>
              ) : viewMode === 'table' ? (
                /* FAST TABLE VIEW */
                <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                        <th className="py-2.5 px-3 font-semibold w-14">Roll</th>
                        <th className="py-2.5 px-3 font-semibold">{isNe ? 'विद्यार्थीको नाम' : 'Student Name'}</th>
                        <th className="py-2.5 px-3 font-semibold text-center">{isNe ? 'अङ्क / तह (१–४)' : 'CAS Rating (1–4)'}</th>
                        <th className="py-2.5 px-3 font-semibold w-32">{isNe ? 'विधि' : 'Method'}</th>
                        <th className="py-2.5 px-3 font-semibold">{isNe ? 'कैफियत' : 'Remark'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredStudents.map((student) => {
                        const currentRecord = assessments.find(
                          (a) => a.studentId === student.id && a.indicatorId === selectedIndicator?.id
                        );
                        const activeRating = currentRecord?.rating;

                        return (
                          <tr key={student.id} className="hover:bg-slate-50/70">
                            <td className="py-2.5 px-3 font-mono font-bold text-slate-700">#{student.rollNo}</td>
                            <td className="py-2.5 px-3">
                              <div className="font-semibold text-slate-900">{student.nameEn}</div>
                              {student.nameNe && <div className="text-[11px] text-slate-500">{student.nameNe}</div>}
                            </td>
                            <td className="py-2.5 px-3">
                              <div className="flex items-center justify-center gap-1">
                                {([1, 2, 3, 4] as AssessmentRating[]).map((rating) => {
                                  const isSelected = activeRating === rating;
                                  const activeColor =
                                    rating === 4 ? 'bg-emerald-600 text-white border-emerald-600' :
                                    rating === 3 ? 'bg-blue-600 text-white border-blue-600' :
                                    rating === 2 ? 'bg-amber-600 text-white border-amber-600' :
                                    'bg-rose-600 text-white border-rose-600';
                                  return (
                                    <button
                                      key={rating}
                                      type="button"
                                      disabled={isEditingLocked}
                                      onClick={() => handleRatingClick(student, rating)}
                                      className={`w-8 h-8 rounded-md border font-bold text-xs transition active:scale-95 ${
                                        isSelected ? activeColor : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                                      }`}
                                    >
                                      {rating}
                                    </button>
                                  );
                                })}
                                {activeRating && !isEditingLocked && (
                                  <button
                                    type="button"
                                    onClick={() => handleClearRating(student)}
                                    title="Clear rating"
                                    className="p-1 text-slate-400 hover:text-rose-600 ml-1"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </td>
                            <td className="py-2.5 px-3">
                              <select
                                value={currentRecord?.method || 'written'}
                                onChange={(e) => handleMethodChange(student.id, e.target.value as AssessmentMethod)}
                                className="w-full h-8 px-1.5 rounded-md border border-slate-200 bg-white text-[11px] text-slate-800"
                              >
                                <option value="written">Written</option>
                                <option value="observation">Observation</option>
                                <option value="oral">Oral</option>
                                <option value="project">Project</option>
                                <option value="portfolio">Portfolio</option>
                              </select>
                            </td>
                            <td className="py-2.5 px-3">
                              <input
                                key={`${student.id}-${selectedIndicator?.id}`}
                                type="text"
                                placeholder="Note..."
                                defaultValue={currentRecord?.note || ''}
                                onBlur={(e) => handleRemarkChange(student.id, e.target.value)}
                                className="w-full h-8 px-2 rounded-md border border-slate-200 bg-white text-xs text-slate-900"
                              />
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                /* TACTILE CARD VIEW */
                <div className="space-y-2.5">
                  {filteredStudents.map((student) => {
                    const currentRecord = assessments.find(
                      (a) => a.studentId === student.id && a.indicatorId === selectedIndicator?.id
                    );
                    const activeRating = currentRecord?.rating;
                    const hasRemedial = currentRecord?.remedialRating !== undefined;

                    return (
                      <div
                        key={student.id}
                        className={`bg-white rounded-xl border p-3.5 shadow-xs transition ${
                          activeRating ? 'border-slate-300' : 'border-slate-200/80 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-2.5">
                          <div className="flex items-center gap-2.5">
                            <span className="w-7 h-7 rounded-md bg-slate-100 text-slate-800 text-xs font-bold flex items-center justify-center">
                              #{student.rollNo}
                            </span>
                            <div>
                              <div className="font-semibold text-slate-900 text-sm">
                                {student.nameEn}
                              </div>
                              <div className="text-slate-500 text-[11px]">
                                {student.nameNe}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            {hasRemedial && (
                              <span className="text-[10px] font-semibold bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded border border-emerald-200">
                                Remedial Reassessed: Level {currentRecord.remedialRating}
                              </span>
                            )}
                            {activeRating && !isEditingLocked && (
                              <button
                                type="button"
                                onClick={() => handleClearRating(student)}
                                className="text-[11px] text-slate-400 hover:text-rose-600 flex items-center gap-0.5 px-1.5 py-0.5 rounded hover:bg-rose-50 transition"
                                title="Clear mark"
                              >
                                <X className="w-3 h-3" />
                                <span>{isNe ? 'हटाउनुहोस्' : 'Clear'}</span>
                              </button>
                            )}
                          </div>
                        </div>

                        {/* 1 - 2 - 3 - 4 Touch Rating Buttons */}
                        <div className="grid grid-cols-4 gap-1.5 mb-2.5">
                          {([1, 2, 3, 4] as AssessmentRating[]).map((rating) => {
                            const meta = CAS_RATINGS[rating];
                            const isSelected = activeRating === rating;
                            
                            const activeColorClass = 
                              rating === 4 ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs' :
                              rating === 3 ? 'bg-blue-600 text-white border-blue-600 shadow-xs' :
                              rating === 2 ? 'bg-amber-600 text-white border-amber-600 shadow-xs' :
                              'bg-rose-600 text-white border-rose-600 shadow-xs';

                            return (
                              <button
                                key={rating}
                                type="button"
                                disabled={isEditingLocked}
                                onClick={() => handleRatingClick(student, rating)}
                                className={`h-11 py-1 rounded-lg border text-center transition flex flex-col items-center justify-center select-none active:scale-[0.98] ${
                                  isSelected
                                    ? activeColorClass
                                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                                }`}
                              >
                                <span className="text-base font-bold leading-none">{rating}</span>
                                <span className="text-[9px] font-medium mt-0.5 truncate max-w-full px-1">
                                  {lang === 'ne' ? meta.nameNe : meta.nameEn}
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        {/* Remark and Method Inputs */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                          <div className="sm:col-span-2">
                            <input
                              key={`${student.id}-${selectedIndicator?.id}`}
                              type="text"
                              placeholder={isNe ? 'शिक्षकको टिप्पणी / अवलोकन नोट (ऐच्छिक)...' : 'Teacher remark / evidence note (optional)...'}
                              defaultValue={currentRecord?.note || ''}
                              onBlur={(e) => handleRemarkChange(student.id, e.target.value)}
                              className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-slate-50/70 text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-slate-900"
                            />
                          </div>
                          <div>
                            <select
                              value={currentRecord?.method || 'written'}
                              onChange={(e) => handleMethodChange(student.id, e.target.value as AssessmentMethod)}
                              className="w-full h-8 px-2 rounded-lg border border-slate-200 bg-slate-50/70 text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-slate-900"
                            >
                              <option value="written">Written (लिखित)</option>
                              <option value="observation">Observation (अवलोकन)</option>
                              <option value="oral">Oral (मौखिक)</option>
                              <option value="project">Project (परियोजना)</option>
                              <option value="portfolio">Portfolio (कार्यसञ्चयिका)</option>
                            </select>
                          </div>
                        </div>

                      </div>
                    );
                  })}
                </div>
              )}

            </div>
          )}

          {/* TAB 2: REMEDIAL SUPPORT INTERVENTION SCREEN */}
          {activeTab === 'remedial' && (
            <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-xs space-y-5">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-500" />
                <h3 className="font-bold text-slate-900 text-sm">
                  Students Flagged for Remedial Support (उपचारात्मक शिक्षण)
                </h3>
              </div>

              <div className="p-3.5 bg-amber-50/70 border border-amber-200 rounded-lg text-xs text-amber-900 leading-relaxed">
                <strong>CAS Calculation Rule:</strong> Any student initially rated Level 1 (Below Basic) or Level 2 (Basic) is flagged for remedial instruction. The remedial rating replaces the initial rating in CAS calculations.
              </div>

              <div className="space-y-3">
                {flaggedAssessments.length === 0 ? (
                  <div className="text-center py-8 text-slate-400 text-xs">
                    No students currently flagged in Level 1 or 2 for {selectedAssignment?.subject}.
                  </div>
                ) : (
                  flaggedAssessments.map((record) => {
                    const student = store.getStudentById(record.studentId);
                    const isReassessed = record.remedialRating !== undefined;

                    return (
                      <div
                        key={record.id}
                        className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3"
                      >
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                          <div>
                            <div className="font-semibold text-slate-900 text-sm">
                              {student?.nameEn} (Roll #{student?.rollNo})
                            </div>
                            <div className="text-xs text-slate-500 mt-0.5">
                              Initial Rating: <span className="font-semibold text-rose-700">Level {record.rating} ({CAS_RATINGS[record.rating]?.nameEn})</span> on {record.date}
                            </div>
                            {record.note && (
                              <div className="text-xs text-slate-600 italic mt-0.5">
                                Teacher note: "{record.note}"
                              </div>
                            )}
                          </div>

                          {isReassessed ? (
                            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-2.5 py-1 rounded-md text-xs font-semibold flex items-center gap-1.5">
                              <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                              <span>Re-assessed: Level {record.remedialRating} (Calculated)</span>
                            </div>
                          ) : (
                            <button
                              onClick={() => setRemedialStudentId(record.id)}
                              className="h-8 px-3 rounded-lg bg-slate-900 text-white font-medium text-xs hover:bg-slate-800 transition shadow-2xs"
                            >
                              Record Remedial Action
                            </button>
                          )}
                        </div>

                        {/* Remedial Record Form */}
                        {remedialStudentId === record.id && (
                          <div className="p-4 bg-white rounded-lg border border-slate-300 space-y-3 mt-2">
                            <div className="text-xs font-bold text-slate-900">
                              Record Remedial Instruction & Re-assessment:
                            </div>

                            <div>
                              <label className="block text-[11px] font-medium text-slate-700 mb-1">
                                Remedial Support Given (e.g. 1-on-1 tutoring, peer tutoring, modified work):
                              </label>
                              <textarea
                                rows={2}
                                value={remedialNote}
                                onChange={(e) => setRemedialNote(e.target.value)}
                                placeholder="Detail practical steps taken to assist the student..."
                                className="w-full p-2.5 rounded-lg border border-slate-300 text-xs focus:outline-none focus:ring-1 focus:ring-slate-900"
                                required
                              />
                            </div>

                            <div>
                              <label className="block text-[11px] font-medium text-slate-700 mb-1">
                                New Re-assessment Rating (Replaces Level {record.rating} in CAS Calculation):
                              </label>
                              <div className="flex gap-2">
                                {([2, 3, 4] as AssessmentRating[]).map((r) => (
                                  <button
                                    key={r}
                                    type="button"
                                    onClick={() => setRemedialRating(r)}
                                    className={`flex-1 py-1.5 rounded-lg text-xs font-semibold border transition ${
                                      remedialRating === r
                                        ? 'bg-slate-900 text-white border-slate-900'
                                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                                    }`}
                                  >
                                    Level {r} ({CAS_RATINGS[r].nameEn})
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div className="flex justify-end gap-2 pt-1">
                              <button
                                type="button"
                                onClick={() => setRemedialStudentId(null)}
                                className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-600 font-medium hover:bg-slate-50"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSubmitRemedial(record.id)}
                                className="px-3.5 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 shadow-2xs"
                              >
                                Save & Replace in Score
                              </button>
                            </div>
                          </div>
                        )}

                        {/* Historical archive note */}
                        {record.history && record.history.length > 0 && (
                          <div className="text-[11px] text-slate-500 border-t border-slate-200 pt-2 flex items-center gap-1 font-mono">
                            <History className="w-3 h-3 text-slate-400" />
                            <span>Initial score was Level {record.history[0]?.rating} logged at {record.history[0]?.updatedAt}</span>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* TAB 3: SYLLABUS COVERAGE */}
          {activeTab === 'coverage' && (
            <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-xs space-y-4">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-slate-700" />
                <h3 className="font-bold text-slate-900 text-sm">
                  Syllabus Coverage Tracking ({selectedAssignment?.subject})
                </h3>
              </div>
              <p className="text-xs text-slate-500">
                Tick units/chapters as taught once completed in class. The principal monitors real-time coverage % across classes.
              </p>

              <div className="space-y-2 pt-2">
                {availableChapters.map((ch) => {
                  const coverageRecord = coverageList.find(
                    (c) =>
                      c.chapterId === ch.id &&
                      c.grade === selectedAssignment?.grade &&
                      c.subject === selectedAssignment?.subject &&
                      c.section === selectedAssignment?.section
                  );
                  const isTaught = !!coverageRecord?.isTaught;

                  return (
                    <div
                      key={ch.id}
                      className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/50 flex items-center justify-between gap-3"
                    >
                      <div>
                        <div className="font-semibold text-slate-900 text-xs flex items-center gap-2">
                          <span>Unit {ch.order}: {ch.nameEn}</span>
                          <span className="text-slate-400 font-normal">/</span>
                          <span className="text-slate-600 font-nepali">{ch.nameNe}</span>
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          Term {ch.term} • {ch.indicators.length} indicators
                          {coverageRecord?.taughtDate && (
                            <span className="text-emerald-700 ml-2 font-medium">
                              (Taught on: {coverageRecord.taughtDate})
                            </span>
                          )}
                        </div>
                      </div>

                      <button
                        onClick={() => handleToggleCoverage(ch.id, isTaught)}
                        className={`h-8 px-3 rounded-lg text-xs font-medium transition flex items-center gap-1.5 ${
                          isTaught
                            ? 'bg-emerald-600 text-white shadow-2xs'
                            : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {isTaught ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>{t.cas.chapterCompleted}</span>
                          </>
                        ) : (
                          <span>{t.cas.chapterTaught}</span>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}

    </div>
  );
};
