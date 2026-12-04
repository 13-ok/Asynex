import React, { useState } from 'react';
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
  Save, 
  BookOpen, 
  UserCheck, 
  Clock, 
  Check, 
  Lock,
  ChevronRight,
  History,
  FileText,
  Users,
  CheckCheck
} from 'lucide-react';

export const TeacherView: React.FC = () => {
  const { currentUser, currentSchool, t, lang } = useApp();
  const schoolId = store.getEffectiveSchoolId();

  // 1. Get ONLY assignments for this teacher
  const allAssignments = store.getTeacherAssignments(schoolId);
  const myAssignments = allAssignments.filter(
    (a) => a.teacherId === currentUser?.id || a.teacherEmail === currentUser?.email
  );

  const [selectedAssignmentId, setSelectedAssignmentId] = useState<string>(myAssignments[0]?.id || '');
  const selectedAssignment = myAssignments.find((a) => a.id === selectedAssignmentId) || myAssignments[0];

  // Syllabus Chapters for assigned grade & subject
  const syllabus = selectedAssignment 
    ? store.getPublishedSyllabus(selectedAssignment.grade, selectedAssignment.subject) 
    : undefined;

  const hiddenChapters = store.getHiddenChapters(schoolId);
  const availableChapters = (syllabus?.chapters || []).filter((c) => !hiddenChapters.includes(c.id));

  const [selectedChapterId, setSelectedChapterId] = useState<string>(availableChapters[0]?.id || '');
  const selectedChapter = availableChapters.find((c) => c.id === selectedChapterId) || availableChapters[0];

  // Selected indicator inside chapter
  const [selectedIndicatorId, setSelectedIndicatorId] = useState<string>(selectedChapter?.indicators[0]?.id || '');
  const selectedIndicator = selectedChapter?.indicators.find((i) => i.id === selectedIndicatorId) || selectedChapter?.indicators[0];

  // Active sub-tab: 'marking' vs 'remedial' vs 'coverage'
  const [activeTab, setActiveTab] = useState<'marking' | 'remedial' | 'coverage'>('marking');

  // Students in this assigned class
  const students = store.getStudents(schoolId).filter(
    (s) => s.grade === selectedAssignment?.grade && s.section === selectedAssignment?.section
  );

  // Assessments in this school
  const [assessments, setAssessments] = useState<AssessmentRecord[]>(store.getAssessments(schoolId));
  const [lastSavedTime, setLastSavedTime] = useState<string>('Autosaved');

  // Remedial modal / card state
  const [remedialStudentId, setRemedialStudentId] = useState<string | null>(null);
  const [remedialRating, setRemedialRating] = useState<AssessmentRating>(3);
  const [remedialNote, setRemedialNote] = useState('');

  // Coverage state
  const coverageList = store.getChapterCoverage(schoolId);

  const isEditingLocked = currentSchool?.editingWindowOpen === false;

  const refreshData = () => {
    setAssessments(store.getAssessments(schoolId));
  };

  // Quick Action: Set all students to 3 (Proficient)
  const handleSetAllTo3 = () => {
    if (isEditingLocked) return;
    if (!selectedIndicator || !selectedChapter || !selectedAssignment) return;

    students.forEach((student) => {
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

    refreshData();
    setLastSavedTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
  };

  // Single Student Rating Tap (1, 2, 3, 4) - Autosaved
  const handleRatingClick = (studentId: string, rating: AssessmentRating) => {
    if (isEditingLocked) return;
    if (!selectedIndicator || !selectedChapter || !selectedAssignment) return;

    store.saveAssessment({
      studentId,
      indicatorId: selectedIndicator.id,
      chapterId: selectedChapter.id,
      grade: selectedAssignment.grade,
      subject: selectedAssignment.subject,
      term: selectedChapter.term,
      syllabusVersion: syllabus?.version || '1.0',
      rating,
      enteredBy: currentUser?.name || 'Teacher',
    });

    refreshData();
    setLastSavedTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
  };

  // Remark update
  const handleRemarkChange = (studentId: string, note: string) => {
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
      note,
      enteredBy: currentUser?.name || 'Teacher',
    });

    refreshData();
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

    refreshData();
  };

  // Submit Remedial Re-assessment
  const handleSubmitRemedial = (recordId: string) => {
    if (isEditingLocked) return;
    if (!remedialNote.trim()) {
      alert('Please specify the remedial teaching support given.');
      return;
    }

    store.recordRemedialAssessment(
      recordId,
      remedialRating,
      remedialNote,
      currentUser?.name || 'Teacher'
    );

    refreshData();
    setRemedialStudentId(null);
    setRemedialNote('');
    alert('Remedial re-assessment recorded! The student’s calculated score has been updated to replace the initial score.');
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

      {/* Class / Subject Selection or Empty Assignment Notice */}
      {myAssignments.length === 0 ? (
        <div className="bg-white rounded-xl border border-dashed border-slate-300 p-10 text-center text-slate-500 shadow-2xs">
          <BookOpen className="w-10 h-10 mx-auto text-slate-300 mb-2.5" />
          <h4 className="font-semibold text-slate-800 text-sm">कुनै कक्षा तोकिएको छैन (No Classes Assigned Yet)</h4>
          <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
            तपाईंको शिक्षक खाता तयार छ तर कुनै कक्षा वा विषय तोकिएको छैन। विद्यालय प्रशासन (School Admin) ले 'Teachers' ट्याबबाट कक्षा र विषय तोकेपछि मूल्याङ्कन फारम उपलब्ध हुनेछ।
          </p>
        </div>
      ) : (
        <>
          {/* Class / Subject Selection */}
          <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs flex flex-wrap items-center gap-3">
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Assignment:</label>
            <div className="flex flex-wrap gap-1.5">
              {myAssignments.map((a) => (
                <button
                  key={a.id}
                  onClick={() => {
                    setSelectedAssignmentId(a.id);
                    const newSyl = store.getPublishedSyllabus(a.grade, a.subject);
                    const firstCh = newSyl?.chapters[0];
                    if (firstCh) {
                      setSelectedChapterId(firstCh.id);
                      setSelectedIndicatorId(firstCh.indicators[0]?.id || '');
                    }
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border ${
                    selectedAssignment?.id === a.id
                      ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  Grade {a.grade} {a.section} • {a.subject}
                </button>
              ))}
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
              <div className="text-[11px] text-slate-500 font-medium flex items-center gap-1">
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span>{lastSavedTime}</span>
              </div>
            )}
          </div>

          {/* TAB 1: CAS TOUCH MARKING SCREEN */}
          {activeTab === 'marking' && (
            <div className="space-y-4">
              
              {/* Chapter & Indicator Picker */}
              <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs space-y-4">
                
                {/* Chapters horizontal list */}
                <div>
                  <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                    1. Select Syllabus Unit / Chapter (CDC Primary):
                  </div>
                  <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                    {availableChapters.map((ch) => (
                      <button
                        key={ch.id}
                        onClick={() => {
                          setSelectedChapterId(ch.id);
                          setSelectedIndicatorId(ch.indicators[0]?.id || '');
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition flex-shrink-0 flex items-center gap-1.5 border ${
                          selectedChapter?.id === ch.id
                            ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <span className="w-4 h-4 rounded-full bg-slate-200 text-slate-800 text-[10px] flex items-center justify-center font-bold">
                          {ch.order}
                        </span>
                        <span>{ch.nameEn}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Indicator Select Buttons */}
                {selectedChapter && (
                  <div>
                    <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                      2. Select Learning Indicator to Evaluate:
                    </div>
                    <div className="space-y-1.5">
                      {selectedChapter.indicators.map((ind) => (
                        <button
                          key={ind.id}
                          onClick={() => setSelectedIndicatorId(ind.id)}
                          className={`w-full text-left p-3 rounded-lg text-xs transition border flex items-center justify-between ${
                            selectedIndicator?.id === ind.id
                              ? 'bg-slate-100 border-slate-400 text-slate-900 font-semibold'
                              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <div>
                            <div className="text-slate-900 font-medium">
                              Indicator {ind.order}: {ind.nameEn}
                            </div>
                            <div className="text-slate-500 text-xs mt-0.5">
                              {ind.nameNe}
                            </div>
                          </div>
                          <span className="text-[10px] bg-slate-50 px-2 py-0.5 rounded border border-slate-200 text-slate-600 font-mono">
                            Max: 4 pts
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Quick Action Bar */}
                <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-t border-slate-100">
                  <div className="text-xs text-slate-500">
                    Evaluating <strong>{students.length} students</strong> for Grade {selectedAssignment?.grade} {selectedAssignment?.section}
                  </div>

                  <button
                    onClick={handleSetAllTo3}
                    disabled={isEditingLocked}
                    className="h-9 px-3.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-medium text-xs flex items-center justify-center gap-1.5 shadow-2xs transition active:scale-95 disabled:opacity-50"
                  >
                    <CheckCheck className="w-4 h-4 text-slate-600" />
                    <span>{t.cas.setAllTo3}</span>
                  </button>
                </div>

              </div>

              {/* Student Marking List */}
              <div className="space-y-2.5">
                {students.length === 0 ? (
                  <div className="bg-white rounded-xl border border-dashed border-slate-300 p-8 text-center text-slate-500">
                    <Users className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                    <p className="font-semibold text-slate-700">कुनै विद्यार्थी दर्ता गरिएको छैन</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      विद्यालय प्रशासनले 'Students' ट्याबबाट नयाँ विद्यार्थी थप गरेपछि यहाँ सूची देखिनेछ।
                    </p>
                  </div>
                ) : (
                  students.map((student) => {
                    const currentRecord = assessments.find(
                      (a) => a.studentId === student.id && a.indicatorId === selectedIndicator?.id
                    );
                    const activeRating = currentRecord?.rating;
                    const hasRemedial = currentRecord?.remedialRating !== undefined;

                    return (
                      <div
                        key={student.id}
                        className="bg-white rounded-xl border border-slate-200/80 p-3.5 shadow-xs transition hover:border-slate-300"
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

                          {hasRemedial && (
                            <span className="text-[10px] font-semibold bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded border border-emerald-200">
                              Remedial Reassessed: Level {currentRecord.remedialRating}
                            </span>
                          )}
                        </div>

                        {/* 1 - 2 - 3 - 4 Touch Rating Buttons */}
                        <div className="grid grid-cols-4 gap-1.5 mb-2.5">
                          {([1, 2, 3, 4] as AssessmentRating[]).map((rating) => {
                            const meta = CAS_RATINGS[rating];
                            const isSelected = activeRating === rating;
                            
                            // Minimalist tactile styles for active rating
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
                                onClick={() => handleRatingClick(student.id, rating)}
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
                              type="text"
                              placeholder="Teacher remark / evidence note (optional)..."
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
                  })
                )}
              </div>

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
