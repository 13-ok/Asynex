import React, { useRef, useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useApp } from '../context/AppContext';
import { store } from '../services/store';
import { Student, AssessmentRecord, GradeBand } from '../types';
import { calculateStudentCas, CAS_RATINGS } from '../utils/casCalculator';
import { toNepaliNumber, getCurrentBsDate } from '../utils/nepaliCalendar';
import { 
  Printer, 
  Download, 
  X, 
  Award, 
  CheckCircle, 
  ShieldCheck, 
  Sparkles,
  Calendar,
  Building,
  UserCheck,
  Camera
} from 'lucide-react';
import { ASYNEX_LOGO, DEFAULT_SCHOOL_LOGO } from '../assets/logo';

interface ReportCardModalProps {
  student: Student;
  onClose: () => void;
  initialTerm?: 1 | 2 | 3 | 'annual';
}

export const ReportCardModal: React.FC<ReportCardModalProps> = ({ 
  student, 
  onClose,
  initialTerm = 1
}) => {
  const { currentSchool, lang } = useApp();
  const printRef = useRef<HTMLDivElement>(null);

  // Term selection ("Term they set")
  const [selectedTerm, setSelectedTerm] = useState<1 | 2 | 3 | 'annual'>(initialTerm);
  const [academicYearBs, setAcademicYearBs] = useState<number>(() => getCurrentBsDate().year);

  // Attach modal isolation class to body while open
  useEffect(() => {
    document.body.classList.add('report-card-modal-open');
    return () => {
      document.body.classList.remove('report-card-modal-open');
      document.body.classList.remove('cas-printing-active');
    };
  }, []);

  const schoolId = student.schoolId;
  const school = store.getSchoolById(schoolId) || currentSchool;
  const gradeBands = store.getGradeBands(schoolId);
  const allStudentAssessments = store.getAssessmentsForStudent(student.id);

  // Determine available subjects for this student (assessed subjects + class assignments + school subjects)
  const schoolAssignments = store.getTeacherAssignments(schoolId);
  const classAssignments = schoolAssignments.filter(
    (a) =>
      a.grade === student.grade &&
      (!a.section ||
        a.section.toLowerCase() === 'all' ||
        a.section.trim().toLowerCase() === student.section?.trim().toLowerCase())
  );
  const assessedSubjects = Array.from(new Set(allStudentAssessments.map((a) => a.subject).filter(Boolean)));
  const assignedSubjects = Array.from(new Set(classAssignments.map((a) => a.subject).filter(Boolean)));
  const allSubjectsList = Array.from(new Set([...assessedSubjects, ...assignedSubjects, ...store.getSubjects()]));

  const [selectedSubject, setSelectedSubject] = useState<string>(
    assessedSubjects.length > 1 ? 'ALL' : (assessedSubjects[0] || assignedSubjects[0] || 'Mathematics')
  );

  // Filter assessments based on selected Term & Subject
  const filteredAssessments = allStudentAssessments.filter((a) => {
    const termOk = selectedTerm === 'annual' || a.term === selectedTerm;
    const subjectOk = selectedSubject === 'ALL' || a.subject.toLowerCase() === selectedSubject.toLowerCase();
    return termOk && subjectOk;
  });

  const casSummary = calculateStudentCas(filteredAssessments, gradeBands);

  // Published Syllabus chapters for selected Subject(s)
  const subjectsToRender = selectedSubject === 'ALL'
    ? (assessedSubjects.length > 0 ? assessedSubjects : [assignedSubjects[0] || 'Mathematics'])
    : [selectedSubject];

  const allChapters = subjectsToRender.flatMap((subj) => {
    const syl = store.getPublishedSyllabus(student.grade, subj);
    return syl?.chapters || [];
  });

  // Filter chapters for this term
  const displayChapters = selectedTerm === 'annual'
    ? allChapters
    : allChapters.filter((c) => c.term === selectedTerm);

  // Resolve ACTUAL Principal, Class Teacher, and Subject Teacher names dynamically
  const principalUser = store.getPrincipalForSchool(schoolId);
  const actualPrincipalName = school?.principalName?.trim() || principalUser?.name?.trim() || '........................';

  const matchingSubjectAssignment = selectedSubject !== 'ALL'
    ? classAssignments.find((a) => a.subject.toLowerCase() === selectedSubject.toLowerCase())
    : classAssignments[0];

  const enteredByName = filteredAssessments.find((a) => a.enteredBy && a.enteredBy !== 'Teacher')?.enteredBy;
  const schoolTeachers = store.getTeachers(schoolId);

  const actualClassTeacherName =
    classAssignments[0]?.teacherName?.trim() ||
    schoolTeachers[0]?.name?.trim() ||
    enteredByName ||
    '........................';

  const actualSubjectTeacherName =
    matchingSubjectAssignment?.teacherName?.trim() ||
    enteredByName ||
    actualClassTeacherName;

  const todayBs = getCurrentBsDate();

  const termNames: Record<1 | 2 | 3 | 'annual', { en: string; ne: string }> = {
    1: { en: 'FIRST TERMINAL CONTINUOUS EVALUATION', ne: 'पहिलो त्रैमासिक निरन्तर मूल्याङ्कन' },
    2: { en: 'SECOND TERMINAL CONTINUOUS EVALUATION', ne: 'दोस्रो त्रैमासिक निरन्तर मूल्याङ्कन' },
    3: { en: 'THIRD TERMINAL CONTINUOUS EVALUATION', ne: 'तेस्रो त्रैमासिक निरन्तर मूल्याङ्कन' },
    'annual': { en: 'ANNUAL CONSOLIDATED CONTINUOUS ASSESSMENT', ne: 'वार्षिक एकमुष्ठ निरन्तर मूल्याङ्कन' },
  };

  const prepareAndPrint = (isPdfDownload: boolean = false) => {
    const originalTitle = document.title;
    const cleanStudentName = student.nameEn.replace(/[^a-zA-Z0-9]/g, '_');
    const termLabel = selectedTerm === 'annual' ? 'Annual' : `Term${selectedTerm}`;
    const officialFilename = `CAS_GradeSheet_Grade${student.grade}_${cleanStudentName}_${termLabel}_${academicYearBs}BS`;
    
    // Set document title so browser "Save as PDF" will automatically name the PDF file
    document.title = officialFilename;
    document.body.classList.add('cas-printing-active');

    setTimeout(() => {
      window.print();
      setTimeout(() => {
        document.body.classList.remove('cas-printing-active');
        document.title = originalTitle;
      }, 600);
    }, 150);
  };

  const modalContent = (
    <div id="report-card-portal" className="report-card-backdrop fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="report-card-modal-container w-full max-w-4xl bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden my-auto flex flex-col max-h-[96vh]">
        
        {/* TOP TOOLBAR (Non-printable) */}
        <div className="p-4 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-3 print:hidden border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center font-bold">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold flex items-center gap-2">
                <span>CDC CAS Official Grade Sheet</span>
                <span className="text-[10px] bg-blue-500/30 text-blue-200 border border-blue-400/30 px-2 py-0.5 rounded-full font-mono">
                  Primary Grade 1-5
                </span>
              </div>
              <div className="text-[11px] text-slate-400">
                {student.nameEn} (Roll #{student.rollNo}) • {school?.name}
              </div>
            </div>
          </div>

          {/* Subject & Term Selector */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="h-9 px-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs font-semibold text-white focus:outline-none"
              title="Select Subject"
            >
              <option value="ALL">All Assessed Subjects</option>
              {allSubjectsList.map((subj) => (
                <option key={subj} value={subj}>{subj}</option>
              ))}
            </select>

            <span className="text-xs text-slate-400 font-semibold hidden sm:inline">Term:</span>
            <div className="flex bg-slate-800 p-1 rounded-xl border border-slate-700">
              <button
                onClick={() => setSelectedTerm(1)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  selectedTerm === 1 ? 'bg-asynex-900 text-white shadow-xs' : 'text-slate-300 hover:text-white'
                }`}
              >
                Term 1
              </button>
              <button
                onClick={() => setSelectedTerm(2)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  selectedTerm === 2 ? 'bg-asynex-900 text-white shadow-xs' : 'text-slate-300 hover:text-white'
                }`}
              >
                Term 2
              </button>
              <button
                onClick={() => setSelectedTerm(3)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  selectedTerm === 3 ? 'bg-asynex-900 text-white shadow-xs' : 'text-slate-300 hover:text-white'
                }`}
              >
                Term 3
              </button>
              <button
                onClick={() => setSelectedTerm('annual')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  selectedTerm === 'annual' ? 'bg-amber-500 text-slate-950 shadow-xs' : 'text-slate-300 hover:text-white'
                }`}
              >
                Annual
              </button>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2">
            {/* Quick Upload School Logo in Modal */}
            <label className="h-9 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition">
              <Camera className="w-3.5 h-3.5 text-amber-300" />
              <span className="hidden sm:inline">Upload School Logo</span>
              <span className="sm:hidden">Logo</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file && school) {
                    const reader = new FileReader();
                    reader.onload = (ev) => {
                      if (ev.target?.result) {
                        store.updateSchoolLogo(school.id, ev.target.result as string);
                      }
                    };
                    reader.readAsDataURL(file);
                  }
                }}
              />
            </label>

            <button
              onClick={() => prepareAndPrint(false)}
              className="h-9 px-4 rounded-xl bg-asynex-900 hover:bg-asynex-800 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition active:scale-95"
              title="Print official A4 Continuous Assessment Marksheet"
            >
              <Printer className="w-4 h-4 text-blue-200" />
              <span>Print A4</span>
            </button>
            <button
              onClick={() => prepareAndPrint(true)}
              className="h-9 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold flex items-center gap-1.5 transition active:scale-95 shadow-sm"
              title="Save as official vector PDF file"
            >
              <Download className="w-4 h-4 text-slate-950" />
              <span>Download PDF</span>
            </button>
            <button
              onClick={onClose}
              className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* PRINTABLE A4 OFFICIAL MARKSHEET BODY */}
        <div 
          id="printable-marksheet"
          className="report-card-printable-body overflow-y-auto p-4 sm:p-8 md:p-10 bg-white text-slate-900 print:p-0 print:m-0 selection:bg-none"
          ref={printRef}
        >
          {/* ORNATE DUAL CERTIFICATE BORDER */}
          <div className="certificate-outer-border border-[3px] border-slate-900 p-1 sm:p-2 rounded-2xl relative">
            <div className="certificate-inner-border border border-amber-600/60 p-4 sm:p-6 rounded-xl space-y-5 print:space-y-3 bg-white relative overflow-hidden">
              
              {/* Subtle Official Watermark Background */}
              <div className="absolute inset-0 flex items-center justify-center opacity-[0.035] pointer-events-none select-none z-0">
                <img src={ASYNEX_LOGO} alt="" className="w-[420px] h-[420px] object-contain" />
              </div>

              {/* 1. OFFICIAL EMBLEM & SCHOOL HEADER */}
              <div className="certificate-header print-avoid-break relative z-10">
                <div className="flex items-center justify-between gap-4 border-b-2 border-slate-900 pb-4">
                  
                  {/* LEFT CORNER: OFFICIAL SCHOOL LOGO / CREST (UPLOADED BY ADMIN) */}
                  <div className="flex-shrink-0 text-center">
                    <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-white border-2 border-amber-500/80 p-1.5 shadow-sm flex flex-col items-center justify-center overflow-hidden">
                      <img
                        src={school?.logoUrl || DEFAULT_SCHOOL_LOGO}
                        alt={school?.name || 'Official School Crest'}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="text-[8px] font-black tracking-widest text-slate-600 uppercase mt-1">
                      SCHOOL CREST
                    </div>
                  </div>

                  {/* CENTER: NATIONAL MOTTO & PROMINENT SCHOOL NAME */}
                  <div className="flex-1 text-center space-y-1">
                    <div className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-600">
                      नेपाल सरकार • शिक्षा, विज्ञान तथा प्रविधि मन्त्रालय
                    </div>
                    <div className="text-[10px] sm:text-[11px] font-nepali font-semibold text-slate-700">
                      पाठ्यक्रम विकास केन्द्र (CDC) • प्राथमिक तह निरन्तर विद्यार्थी मूल्याङ्कन (CAS)
                    </div>

                    {/* SCHOOL NAME IN NEPALI & ENGLISH (DYNAMIC BILINGUAL FROM SCHOOL RECORD) */}
                    <div className="pt-1">
                      <h1 className="text-xl sm:text-2xl md:text-3xl font-black tracking-tight text-slate-950 font-nepali leading-tight">
                        {school?.nameNe || school?.name || ''}
                      </h1>
                      <h2 className="text-base sm:text-lg md:text-xl font-bold tracking-tight text-asynex-900 uppercase font-sans">
                        {school?.nameEn || school?.name || ''}
                      </h2>
                    </div>

                    <p className="text-xs text-slate-600 font-medium">
                      {[
                        school?.addressNe || school?.address,
                        school?.municipalityNe || school?.municipality,
                        school?.districtNe || school?.district,
                        school?.provinceNe || school?.province,
                      ].filter(Boolean).join(', ')}
                    </p>
                    <div className="text-[10px] text-slate-500 font-mono">
                      {school?.schoolCode ? `School Code: ${school.schoolCode} • ` : ''}
                      {school?.estdYear ? `Estd: ${school.estdYear} BS • ` : ''}
                      Contact: {school?.contact || 'N/A'}
                      {school?.email ? ` • Email: ${school.email}` : ''}
                    </div>
                  </div>

                  {/* RIGHT CORNER: OFFICIAL ASYNEX SIKSHA LOGO (FROM CAS.PNG) */}
                  <div className="flex-shrink-0 text-center">
                    <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-white border-2 border-slate-300 p-1.5 shadow-sm flex flex-col items-center justify-center overflow-hidden">
                      <img
                        src={ASYNEX_LOGO}
                        alt="Asynex Siksha Official Logo"
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="text-[8px] font-black uppercase tracking-tight text-asynex-900 mt-1">
                      ASYNEX SIKSHA
                    </div>
                  </div>

                </div>

                {/* TERM BANNER (PROMINENT BADGE SET BY USER) */}
                <div className="mt-3 text-center">
                  <div className="inline-block px-6 py-1.5 rounded-full bg-slate-900 text-white text-xs sm:text-sm font-black uppercase tracking-widest shadow-sm">
                    {termNames[selectedTerm].en} • {academicYearBs} B.S.
                  </div>
                  <div className="text-[11px] font-nepali font-semibold text-slate-700 mt-0.5">
                    {termNames[selectedTerm].ne} (शैक्षिक सत्र: {toNepaliNumber(academicYearBs)} वि.सं.)
                  </div>
                </div>
              </div>

              {/* 2. STUDENT PARTICULAR MATRIX */}
              <div className="certificate-student-matrix print-avoid-break relative z-10 border border-slate-300 rounded-xl bg-slate-50/70 p-3.5 print:p-2.5 text-xs grid grid-cols-2 sm:grid-cols-4 gap-y-2.5 gap-x-4">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">विद्यार्थीको नाम (Student Name):</span>
                  <span className="font-black text-slate-950 text-sm">{student.nameEn}</span>
                  <div className="text-slate-700 font-nepali text-xs font-semibold">{student.nameNe}</div>
                </div>

                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">रोल नं. र कक्षा (Roll & Class):</span>
                  <span className="font-black text-slate-950 text-sm">
                    Roll #{student.rollNo} • Grade {student.grade} '{student.section}'
                  </span>
                  <div className="text-[10px] text-slate-500">EMIS Reg: {school?.schoolCode || '2704'}-G{student.grade}-{String(student.rollNo).padStart(3, '0')}</div>
                </div>

                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">जन्म मिति (Date of Birth):</span>
                  <span className="font-bold text-slate-900">
                    {toNepaliNumber(student.dobBs)} वि.सं.
                  </span>
                  <div className="text-[10px] text-slate-500 font-mono">{student.dobAd} A.D.</div>
                </div>

                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">अभिभावक (Guardian Details):</span>
                  <span className="font-bold text-slate-900">{student.guardianName}</span>
                  <div className="text-[10px] text-slate-500 font-mono">{student.guardianPhone}</div>
                </div>
              </div>

              {/* 3. CAS EVALUATION MATRIX (CHAPTER-WISE & INDICATOR-WISE) */}
              <div className="relative z-10 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-slate-800 uppercase tracking-wider border-b border-slate-300 pb-1">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-asynex-900"></span>
                    <span>
                      {selectedSubject === 'ALL'
                        ? 'सबै विषयहरू (All Subjects) • सिकाइ उपलब्धि तथा सक्षमता मूल्याङ्कन फाराम'
                        : `विषय: ${selectedSubject} • सिकाइ उपलब्धि तथा सक्षमता मूल्याङ्कन फाराम`}
                    </span>
                  </span>
                  <span className="text-[10px] text-slate-500 font-normal">
                    Rating Scale: 1 (Below Basic) to 4 (Advanced)
                  </span>
                </div>

                <div className="border-2 border-slate-800 rounded-xl overflow-hidden">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-900 text-white font-bold text-[11px]">
                        <th className="p-2.5 w-10 text-center border-r border-slate-700">क्र.सं.</th>
                        <th className="p-2.5 w-32 border-r border-slate-700">एकाइ / पाठ (Unit)</th>
                        <th className="p-2.5 border-r border-slate-700">सिकाइ उपलब्धि तथा सूचकहरू (Learning Indicators)</th>
                        <th className="p-2.5 w-24 text-center border-r border-slate-700">विधि (Method)</th>
                        <th className="p-2.5 w-20 text-center border-r border-slate-700">प्रारम्भिक स्तर</th>
                        <th className="p-2.5 w-28 text-center border-r border-slate-700">उपचारात्मक स्तर</th>
                        <th className="p-2.5 w-20 text-center bg-slate-800">अन्तिम अङ्क</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-300 text-[11px]">
                      {displayChapters.map((ch, chIndex) => {
                        const chAssessments = filteredAssessments.filter((a) => a.chapterId === ch.id);

                        return ch.indicators.map((ind, indIdx) => {
                          const record = chAssessments.find((a) => a.indicatorId === ind.id);
                          const finalScore = record?.remedialRating !== undefined ? record.remedialRating : record?.rating;

                          return (
                            <tr key={ind.id} className="hover:bg-slate-50/70 transition">
                              {indIdx === 0 && (
                                <>
                                  <td
                                    rowSpan={ch.indicators.length}
                                    className="p-2 text-center font-bold bg-slate-100/90 border-r border-slate-300 align-top text-slate-800"
                                  >
                                    {ch.order}
                                  </td>
                                  <td
                                    rowSpan={ch.indicators.length}
                                    className="p-2 bg-slate-50 border-r border-slate-300 align-top font-bold text-slate-950"
                                  >
                                    {selectedSubject === 'ALL' && (
                                      <div className="text-[9px] font-bold uppercase tracking-wider text-slate-500 mb-0.5">
                                        {ch.subject}
                                      </div>
                                    )}
                                    <div>{ch.nameEn}</div>
                                    <div className="text-[10px] text-slate-600 font-nepali font-semibold mt-0.5">
                                      {ch.nameNe}
                                    </div>
                                    <span className="inline-block mt-1 text-[9px] bg-blue-100 text-asynex-900 px-1.5 py-0.5 rounded font-mono">
                                      Term {ch.term}
                                    </span>
                                  </td>
                                </>
                              )}
                              
                              {/* Indicator Details */}
                              <td className="p-2 border-r border-slate-300">
                                <div className="font-bold text-slate-900">{ind.order}. {ind.nameEn}</div>
                                <div className="text-slate-600 font-nepali text-[10px]">{ind.nameNe}</div>
                              </td>

                              {/* Method */}
                              <td className="p-2 text-center border-r border-slate-300 text-slate-700 capitalize text-[10px]">
                                {record?.method ? (
                                  <span className="bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                                    {record.method}
                                  </span>
                                ) : (
                                  <span className="text-slate-400">Written</span>
                                )}
                              </td>

                              {/* Initial Rating */}
                              <td className="p-2 text-center border-r border-slate-300">
                                {record ? (
                                  <span className={`font-black px-2 py-0.5 rounded text-xs ${
                                    record.rating <= 2 ? 'bg-red-50 text-red-700 border border-red-200' : 'text-slate-800'
                                  }`}>
                                    {record.rating} / 4
                                  </span>
                                ) : (
                                  <span className="text-slate-300 font-mono">-</span>
                                )}
                              </td>

                              {/* Remedial Record (Replaces initial rating in calculations) */}
                              <td className="p-2 text-center border-r border-slate-300">
                                {record?.remedialRating !== undefined ? (
                                  <div className="flex flex-col items-center">
                                    <span className="font-black text-blue-900 bg-blue-100 px-2 py-0.5 rounded border border-blue-300 text-xs">
                                      {record.remedialRating} / 4
                                    </span>
                                    <span className="text-[8px] text-blue-700 font-semibold mt-0.5">
                                      (Replaced)
                                    </span>
                                  </div>
                                ) : (
                                  <span className="text-slate-300 font-mono">-</span>
                                )}
                              </td>

                              {/* Effective Final Score */}
                              <td className="p-2 text-center font-black text-slate-950 bg-slate-50 text-xs">
                                {finalScore !== undefined ? (
                                  <span className="inline-block px-2 py-0.5 rounded bg-white border border-slate-300">
                                    {finalScore}
                                  </span>
                                ) : (
                                  <span className="text-slate-300 font-mono">-</span>
                                )}
                              </td>
                            </tr>
                          );
                        });
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* 4. EXECUTIVE CAS SUMMARY SCORECARD (GOLD & NAVY PLAQUE) */}
              <div className="summary-plaque certificate-summary-plaque print-avoid-break relative z-10 p-4 print:p-3 bg-gradient-to-r from-slate-900 via-asynex-950 to-slate-900 text-white rounded-2xl border-2 border-amber-500 shadow-sm grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
                <div className="border-r border-white/10 pr-2">
                  <div className="text-[9px] font-bold uppercase tracking-wider text-amber-300">
                    कुल प्राप्त अङ्क (Total Score)
                  </div>
                  <div className="text-2xl font-black mt-0.5 text-white">
                    {casSummary.totalScore} <span className="text-xs font-normal text-slate-400">/ {casSummary.maxScore}</span>
                  </div>
                </div>

                <div className="border-r border-white/10 pr-2">
                  <div className="text-[9px] font-bold uppercase tracking-wider text-amber-300">
                    प्रतिशत (Percentage)
                  </div>
                  <div className="text-2xl font-black mt-0.5 text-blue-200">
                    {casSummary.percentage}%
                  </div>
                </div>

                <div className="border-r border-white/10 pr-2">
                  <div className="text-[9px] font-bold uppercase tracking-wider text-amber-300">
                    अक्षर ग्रेड (Letter Grade)
                  </div>
                  <div className="text-3xl font-black mt-0.5 text-amber-400">
                    {casSummary.gradeLetter}
                  </div>
                </div>

                <div className="border-r border-white/10 pr-2">
                  <div className="text-[9px] font-bold uppercase tracking-wider text-amber-300">
                    ग्रेड प्वाइन्ट (GPA)
                  </div>
                  <div className="text-2xl font-black mt-0.5 text-white">
                    {casSummary.gpaPoint.toFixed(1)}
                  </div>
                </div>

                <div>
                  <div className="text-[9px] font-bold uppercase tracking-wider text-amber-300">
                    उपलब्धि स्तर (Descriptor)
                  </div>
                  <div className="text-xs font-bold mt-1 text-white truncate">
                    {casSummary.gradeRemarksEn}
                  </div>
                  <div className="text-[10px] font-nepali text-amber-300 font-semibold truncate">
                    {casSummary.gradeRemarksNe}
                  </div>
                </div>
              </div>

              {/* 5. CO-CURRICULAR & BEHAVIORAL ATTRIBUTES */}
              <div className="print-avoid-break relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                  <span className="font-semibold text-slate-700 text-[11px]">समयपालना (Punctuality):</span>
                  <span className="font-bold text-asynex-900 bg-white px-2 py-0.5 rounded border border-slate-200">A+</span>
                </div>
                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                  <span className="font-semibold text-slate-700 text-[11px]">अनुशासन (Discipline):</span>
                  <span className="font-bold text-asynex-900 bg-white px-2 py-0.5 rounded border border-slate-200">A+</span>
                </div>
                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                  <span className="font-semibold text-slate-700 text-[11px]">सहभागिता (Participation):</span>
                  <span className="font-bold text-asynex-900 bg-white px-2 py-0.5 rounded border border-slate-200">A</span>
                </div>
                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                  <span className="font-semibold text-slate-700 text-[11px]">सफासुग्घर (Cleanliness):</span>
                  <span className="font-bold text-asynex-900 bg-white px-2 py-0.5 rounded border border-slate-200">A+</span>
                </div>
              </div>

              {/* 6. CDC 4-LEVEL RATING SCALE REFERENCE */}
              <div className="certificate-rubric print-avoid-break relative z-10 p-3 print:p-2 bg-white rounded-xl border border-slate-300 text-[10px] text-slate-700 space-y-1">
                <div className="font-bold text-slate-900 uppercase flex items-center justify-between">
                  <span>पाठ्यक्रम विकास केन्द्र (CDC) मूल्याङ्कन स्तर व्याख्या (Evaluation Rubric):</span>
                  <span className="text-slate-500 font-mono">Ministry of Education Standard</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-0.5 text-[9.5px]">
                  <div className="p-1.5 bg-slate-50 rounded border border-slate-200">
                    <strong className="text-emerald-700 block">तह ४: विशिष्ट (Advanced / 4)</strong>
                    सिकाइ उपलब्धि ९०% वा सोभन्दा माथि हासिल गरेको।
                  </div>
                  <div className="p-1.5 bg-slate-50 rounded border border-slate-200">
                    <strong className="text-blue-700 block">तह ३: दक्ष (Proficient / 3)</strong>
                    सिकाइ उपलब्धि ७०% देखि ८९% सम्म हासिल गरेको।
                  </div>
                  <div className="p-1.5 bg-slate-50 rounded border border-slate-200">
                    <strong className="text-amber-700 block">तह २: आधारभूत (Basic / 2)</strong>
                    सिकाइ उपलब्धि ४०% देखि ६९% सम्म हासिल गरेको।
                  </div>
                  <div className="p-1.5 bg-slate-50 rounded border border-slate-200">
                    <strong className="text-red-700 block">तह १: न्यून (Below Basic / 1)</strong>
                    ४०% भन्दा कम, उपचारात्मक शिक्षण अनिवार्य।
                  </div>
                </div>
              </div>

              {/* 7. FORMAL SIGNATURES & OFFICIAL SCHOOL SEAL */}
              <div className="certificate-signatures print-avoid-break relative z-10 pt-6 print:pt-4 grid grid-cols-4 gap-4 text-center text-xs text-slate-800">
                <div className="border-t-2 border-slate-400 pt-2">
                  <div className="font-bold text-slate-950">{actualSubjectTeacherName}</div>
                  <div className="text-[10px] text-slate-500 font-sans">विषय शिक्षक (Subject Teacher)</div>
                </div>

                <div className="border-t-2 border-slate-400 pt-2">
                  <div className="font-bold text-slate-950">{actualClassTeacherName}</div>
                  <div className="text-[10px] text-slate-500 font-sans">कक्षा शिक्षक (Class Teacher)</div>
                </div>

                <div className="border-t-2 border-slate-400 pt-2 flex flex-col items-center">
                  <div className="w-12 h-12 rounded-full border-2 border-dashed border-slate-400 flex items-center justify-center text-[8px] font-bold text-slate-400 uppercase -mt-4 mb-1">
                    Seal
                  </div>
                  <div className="text-[10px] text-slate-500">विद्यालयको छाप (School Seal)</div>
                </div>

                <div className="border-t-2 border-slate-400 pt-2">
                  <div className="font-bold text-slate-950">{actualPrincipalName}</div>
                  <div className="text-[10px] text-slate-500 font-sans">प्रधानाध्यापक (Head Teacher)</div>
                  <div className="text-[9px] text-slate-400 mt-0.5">मिति: {todayBs.formattedNe}</div>
                </div>
              </div>

              {/* FOOTER ACCREDITATION */}
              <div className="print-avoid-break relative z-10 text-center text-[9px] text-slate-400 border-t border-slate-200 pt-2 flex items-center justify-between">
                <span>Asynex Siksha • Continuous Student Assessment Cloud (CAS Grade 1-5)</span>
                <span>Powered by Asynex Group • www.asynex.com</span>
              </div>

            </div>
          </div>
        </div>

      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};
