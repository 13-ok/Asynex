import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { store } from '../services/store';
import { SyllabusVersion, SyllabusChapter, SyllabusIndicator } from '../types';
import { getCurrentBsDate } from '../utils/nepaliCalendar';
import {
  BookOpen,
  Plus,
  Send,
  Copy,
  Upload,
  Download,
  CheckCircle2,
  AlertTriangle,
  ChevronRight,
  ChevronDown,
  Edit3,
  Trash2,
  Layers,
  Sparkles,
  FileSpreadsheet,
  FileText,
  X,
  Check,
  GraduationCap,
} from 'lucide-react';

const ASSESSMENT_METHODS = ['written', 'observation', 'oral', 'project', 'portfolio'];

export const SyllabusStudio: React.FC<{ isReadOnly?: boolean }> = ({ isReadOnly = false }) => {
  const { lang, t, currentUser } = useApp();
  const [syllabusList, setSyllabusList] = useState<SyllabusVersion[]>(store.getSyllabusVersions());
  const [gradeFilter, setGradeFilter] = useState<'all' | number>('all');
  const [termFilter, setTermFilter] = useState<'all' | 1 | 2 | 3>('all');
  const [targetDropdownOpen, setTargetDropdownOpen] = useState(false);
  const [targetSearch, setTargetSearch] = useState('');
  const targetDropdownRef = useRef<HTMLDivElement>(null);
  const [selectedVersionId, setSelectedVersionId] = useState<string>(syllabusList[0]?.id || '');
  const [activeTab, setActiveTab] = useState<'curriculum' | 'import' | 'duplicate'>('curriculum');

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (targetDropdownRef.current && !targetDropdownRef.current.contains(e.target as Node)) {
        setTargetDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  // Subjects Registry (Dynamic - Superadmin can add/manage)
  const [subjects, setSubjects] = useState<string[]>(store.getSubjects());
  const [showSubjectManager, setShowSubjectManager] = useState(false);
  const [newCustomSubjectName, setNewCustomSubjectName] = useState('');
  const [inlineNewSubject, setInlineNewSubject] = useState('');
  const [showInlineAddSubject, setShowInlineAddSubject] = useState(false);

  // Expansion state for chapters
  const [expandedChapters, setExpandedChapters] = useState<Record<string, boolean>>({
    'ch-01': true,
    'ch-02': true,
  });

  // ── Create New Syllabus Version ──
  const [showCreateVersion, setShowCreateVersion] = useState(false);
  const [newGrade, setNewGrade] = useState<number>(1);
  const [newSubject, setNewSubject] = useState(subjects[0] || 'Mathematics');
  const [newAcademicYear, setNewAcademicYear] = useState(() => String(getCurrentBsDate().year));

  // ── Add Chapter ──
  const [showAddChapter, setShowAddChapter] = useState(false);
  const [newChapterNameEn, setNewChapterNameEn] = useState('');
  const [newChapterNameNe, setNewChapterNameNe] = useState('');
  const [newChapterTerm, setNewChapterTerm] = useState<1 | 2 | 3>(1);

  // ── Edit Chapter ──
  const [editingChapterId, setEditingChapterId] = useState<string | null>(null);
  const [editChapterNameEn, setEditChapterNameEn] = useState('');
  const [editChapterNameNe, setEditChapterNameNe] = useState('');
  const [editChapterTerm, setEditChapterTerm] = useState<1 | 2 | 3>(1);

  // ── Add Indicator ──
  const [addingIndicatorChapterId, setAddingIndicatorChapterId] = useState<string | null>(null);
  const [newIndNameEn, setNewIndNameEn] = useState('');
  const [newIndNameNe, setNewIndNameNe] = useState('');
  const [newIndMethods, setNewIndMethods] = useState<string[]>(['written', 'observation']);

  // ── Edit Indicator ──
  const [editingIndicatorId, setEditingIndicatorId] = useState<string | null>(null);
  const [editIndNameEn, setEditIndNameEn] = useState('');
  const [editIndNameNe, setEditIndNameNe] = useState('');
  const [editIndMethods, setEditIndMethods] = useState<string[]>([]);

  // ── Duplicate ──
  const [targetDuplicateGrade, setTargetDuplicateGrade] = useState<number>(5);

  // ── CSV Import ──
  const [csvContent, setCsvContent] = useState<string>('');
  const [syllabusCsvFile, setSyllabusCsvFile] = useState<File | null>(null);
  const syllabusFileInputRef = React.useRef<HTMLInputElement | null>(null);
  const [importResult, setImportResult] = useState<{ success: boolean; message: string; rowsCount?: number } | null>(null);

  const selectedVersion = syllabusList.find((v) => v.id === selectedVersionId) || syllabusList[0];

  const refreshList = () => {
    const list = store.getSyllabusVersions();
    setSyllabusList(list);
    setSubjects(store.getSubjects());
  };

  const handleAddSubject = (subjectName: string) => {
    const trimmed = subjectName.trim();
    if (!trimmed) return;
    const ok = store.addSubject(trimmed);
    if (!ok) {
      alert(`Subject "${trimmed}" already exists or is invalid.`);
      return;
    }
    const updated = store.getSubjects();
    setSubjects(updated);
    setNewSubject(trimmed);
    setNewCustomSubjectName('');
    setInlineNewSubject('');
    setShowInlineAddSubject(false);
  };

  const handleDeleteSubject = (subjectName: string) => {
    const usageCount = syllabusList.filter(
      (s) => s.subject.toLowerCase() === subjectName.toLowerCase()
    ).length;
    const message =
      usageCount > 0
        ? `Delete subject "${subjectName}"? This will also remove its ${usageCount} syllabus version(s) from Syllabus Studio.`
        : `Are you sure you want to delete the subject "${subjectName}"?`;
    if (!confirm(message)) return;

    store.deleteSubject(subjectName, true);
    const updatedSubjects = store.getSubjects();
    const updatedVersions = store.getSyllabusVersions();
    setSubjects(updatedSubjects);
    setSyllabusList(updatedVersions);

    if (newSubject.toLowerCase() === subjectName.toLowerCase()) {
      setNewSubject(updatedSubjects[0] || '');
    }
    if (selectedVersion?.subject.toLowerCase() === subjectName.toLowerCase()) {
      setSelectedVersionId(updatedVersions[0]?.id || '');
    }
  };

  const handleDeleteVersion = (ver: SyllabusVersion) => {
    if (!confirm(`Delete curriculum target "Grade ${ver.grade} • ${ver.subject} (v${ver.version})"?`)) {
      return;
    }
    store.deleteSyllabusVersion(ver.id);
    const updatedVersions = store.getSyllabusVersions();
    setSyllabusList(updatedVersions);
    if (selectedVersion?.id === ver.id) {
      setSelectedVersionId(updatedVersions[0]?.id || '');
    }
  };

  const toggleChapter = (chapterId: string) => {
    setExpandedChapters((prev) => ({ ...prev, [chapterId]: !prev[chapterId] }));
  };

  const toggleMethod = (method: string, current: string[], setter: (v: string[]) => void) => {
    setter(current.includes(method) ? current.filter((m) => m !== method) : [...current, method]);
  };

  // ── Create New Version ──
  const handleCreateVersion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubject.trim()) {
      alert('Please select or add a subject first.');
      return;
    }
    const id = `syl-g${newGrade}-${newSubject.toLowerCase().replace(/\s+/g, '-')}-${newAcademicYear}`;
    if (syllabusList.find((v) => v.id === id)) {
      alert(`A syllabus for Grade ${newGrade} ${newSubject} (${newAcademicYear} BS) already exists.`);
      return;
    }
    const newVersion: SyllabusVersion = {
      id,
      grade: newGrade,
      subject: newSubject,
      version: '1.0',
      academicYearBs: Number(newAcademicYear) || 2081,
      status: 'draft',
      verified: false,
      chapters: [],
      createdBy: currentUser?.name || 'Asynex Admin',
    };
    store.saveSyllabusVersion(newVersion);
    refreshList();
    setSelectedVersionId(id);
    setShowCreateVersion(false);
    setActiveTab('curriculum');
  };

  // ── Verify / Publish ──
  const handleVerify = () => {
    if (!selectedVersion) return;
    store.verifySyllabusVersion(selectedVersion.id, currentUser?.name || 'Asynex CDC Verification Team');
    refreshList();
  };

  const handlePublish = () => {
    if (!selectedVersion) return;
    if (confirm(`Publish Version ${selectedVersion.version} to all schools? Principals and teachers will receive real-time notifications.`)) {
      store.publishSyllabusVersion(selectedVersion.id);
      refreshList();
    }
  };

  // ── Add Chapter ──
  const handleAddChapter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVersion || !newChapterNameEn) return;

    const newChapterId = `ch-${Date.now()}`;
    const newChapter: SyllabusChapter = {
      id: newChapterId,
      syllabusVersionId: selectedVersion.id,
      grade: selectedVersion.grade,
      subject: selectedVersion.subject,
      nameEn: newChapterNameEn,
      nameNe: newChapterNameNe || newChapterNameEn,
      order: selectedVersion.chapters.length + 1,
      term: newChapterTerm,
      source: 'CDC Curriculum 2074/2080',
      indicators: [],
    };

    store.saveSyllabusVersion({ ...selectedVersion, chapters: [...selectedVersion.chapters, newChapter] });
    refreshList();
    setShowAddChapter(false);
    setNewChapterNameEn('');
    setNewChapterNameNe('');
    setExpandedChapters((p) => ({ ...p, [newChapterId]: true }));
  };

  // ── Edit Chapter ──
  const openEditChapter = (ch: SyllabusChapter) => {
    setEditingChapterId(ch.id);
    setEditChapterNameEn(ch.nameEn);
    setEditChapterNameNe(ch.nameNe);
    setEditChapterTerm(ch.term);
  };

  const handleSaveChapter = (chapterId: string) => {
    if (!selectedVersion) return;
    const updatedChapters = selectedVersion.chapters.map((ch) =>
      ch.id === chapterId
        ? { ...ch, nameEn: editChapterNameEn, nameNe: editChapterNameNe || editChapterNameEn, term: editChapterTerm }
        : ch
    );
    store.saveSyllabusVersion({ ...selectedVersion, chapters: updatedChapters });
    refreshList();
    setEditingChapterId(null);
  };

  // ── Delete Chapter ──
  const handleDeleteChapter = (chapterId: string) => {
    if (!selectedVersion) return;
    if (!confirm('Delete this chapter and all its indicators? This cannot be undone.')) return;
    const updatedChapters = selectedVersion.chapters
      .filter((ch) => ch.id !== chapterId)
      .map((ch, i) => ({ ...ch, order: i + 1 }));
    store.saveSyllabusVersion({ ...selectedVersion, chapters: updatedChapters });
    refreshList();
  };

  // ── Add Indicator ──
  const handleAddIndicator = (chapterId: string) => {
    if (!selectedVersion || !newIndNameEn) return;

    const targetChapter = selectedVersion.chapters.find((c) => c.id === chapterId);
    if (!targetChapter) return;

    const newInd: SyllabusIndicator = {
      id: `ind-${Date.now()}`,
      chapterId,
      nameEn: newIndNameEn,
      nameNe: newIndNameNe || newIndNameEn,
      order: targetChapter.indicators.length + 1,
      ratingScale: '1-4: Below Basic, Basic, Proficient, Advanced',
      maxScore: 4,
      weight: 1,
      assessmentMethodSuggestions: newIndMethods.length > 0 ? newIndMethods : ['written', 'observation'],
      verified: false,
    };

    const updatedChapters = selectedVersion.chapters.map((ch) =>
      ch.id === chapterId ? { ...ch, indicators: [...ch.indicators, newInd] } : ch
    );
    store.saveSyllabusVersion({ ...selectedVersion, chapters: updatedChapters });
    refreshList();
    setAddingIndicatorChapterId(null);
    setNewIndNameEn('');
    setNewIndNameNe('');
    setNewIndMethods(['written', 'observation']);
  };

  // ── Edit Indicator ──
  const openEditIndicator = (ind: SyllabusIndicator) => {
    setEditingIndicatorId(ind.id);
    setEditIndNameEn(ind.nameEn);
    setEditIndNameNe(ind.nameNe);
    setEditIndMethods([...ind.assessmentMethodSuggestions]);
  };

  const handleSaveIndicator = (chapterId: string, indId: string) => {
    if (!selectedVersion) return;
    const updatedChapters = selectedVersion.chapters.map((ch) => {
      if (ch.id !== chapterId) return ch;
      return {
        ...ch,
        indicators: ch.indicators.map((ind) =>
          ind.id === indId
            ? { ...ind, nameEn: editIndNameEn, nameNe: editIndNameNe || editIndNameEn, assessmentMethodSuggestions: editIndMethods.length > 0 ? editIndMethods : ['written'] }
            : ind
        ),
      };
    });
    store.saveSyllabusVersion({ ...selectedVersion, chapters: updatedChapters });
    refreshList();
    setEditingIndicatorId(null);
  };

  // ── Delete Indicator ──
  const handleDeleteIndicator = (chapterId: string, indId: string) => {
    if (!selectedVersion) return;
    if (!confirm('Delete this learning indicator? This cannot be undone.')) return;
    const updatedChapters = selectedVersion.chapters.map((ch) => {
      if (ch.id !== chapterId) return ch;
      return {
        ...ch,
        indicators: ch.indicators
          .filter((ind) => ind.id !== indId)
          .map((ind, i) => ({ ...ind, order: i + 1 })),
      };
    });
    store.saveSyllabusVersion({ ...selectedVersion, chapters: updatedChapters });
    refreshList();
  };

  // ── Duplicate ──
  const handleDuplicate = () => {
    if (!selectedVersion) return;
    const duplicated = store.duplicateSyllabusToGrade(selectedVersion.id, targetDuplicateGrade);
    if (duplicated) {
      refreshList();
      setSelectedVersionId(duplicated.id);
      setActiveTab('curriculum');
      alert(`Successfully duplicated syllabus to Grade ${targetDuplicateGrade}!`);
    }
  };

  // ── CSV Import ──
  const downloadCsvTemplate = () => {
    const template =
      `ChapterOrder,ChapterNameEn,ChapterNameNe,Term,IndicatorOrder,IndicatorNameEn,IndicatorNameNe,MaxScore\n` +
      `1,Geometry,ज्यामिति,1,1,Identify acute right and obtuse angles,कोणहरू पहिचान गर्न,4\n` +
      `1,Geometry,ज्यामिति,1,2,Measure perimeter with ruler,परिमिति नाप्न,4\n` +
      `2,Concept of numbers,संख्याको अवधारणा,1,1,Place value up to 6 digits,६ अङ्कसम्मको स्थानीय मान,4\n`;

    const blob = new Blob([template], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `asynex_syllabus_template_grade${selectedVersion?.grade || 4}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSyllabusFileSelect = (file: File) => {
    if (!file) return;
    setSyllabusCsvFile(file);
    setImportResult(null);
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      if (content) {
        setCsvContent(content);
      }
    };
    reader.readAsText(file);
  };

  const handleImportCsv = () => {
    if (!csvContent.trim() || !selectedVersion) {
      setImportResult({ success: false, message: 'Please paste CSV content or use template.' });
      return;
    }
    try {
      const lines = csvContent.trim().split('\n');
      if (lines.length < 2) {
        setImportResult({ success: false, message: 'CSV has no data rows.' });
        return;
      }
      const chaptersMap: Record<string, SyllabusChapter> = {};
      lines.slice(1).forEach((line, idx) => {
        const parts = line.split(',').map((p) => p.trim());
        if (parts.length < 6) return;
        const [chOrder, chNameEn, chNameNe, termStr, indOrder, indNameEn, indNameNe, maxScoreStr] = parts;
        const chKey = chNameEn.toLowerCase();
        if (!chaptersMap[chKey]) {
          chaptersMap[chKey] = {
            id: `ch-csv-${Date.now()}-${idx}`,
            syllabusVersionId: selectedVersion.id,
            grade: selectedVersion.grade,
            subject: selectedVersion.subject,
            nameEn: chNameEn,
            nameNe: chNameNe || chNameEn,
            order: parseInt(chOrder, 10) || idx + 1,
            term: (parseInt(termStr, 10) as 1 | 2 | 3) || 1,
            source: 'CSV Bulk Import',
            indicators: [],
          };
        }
        chaptersMap[chKey].indicators.push({
          id: `ind-csv-${Date.now()}-${idx}`,
          chapterId: chaptersMap[chKey].id,
          nameEn: indNameEn,
          nameNe: indNameNe || indNameEn,
          order: parseInt(indOrder, 10) || chaptersMap[chKey].indicators.length + 1,
          ratingScale: '1-4: Below Basic, Basic, Proficient, Advanced',
          maxScore: parseInt(maxScoreStr, 10) || 4,
          weight: 1,
          assessmentMethodSuggestions: ['written', 'observation'],
          verified: false,
        });
      });
      const parsedChapters = Object.values(chaptersMap);
      if (parsedChapters.length === 0) {
        setImportResult({ success: false, message: 'No valid chapters/indicators found in CSV.' });
        return;
      }
      store.saveSyllabusVersion({ ...selectedVersion, chapters: [...selectedVersion.chapters, ...parsedChapters] });
      refreshList();
      setImportResult({ success: true, message: `Successfully imported ${parsedChapters.length} chapters!`, rowsCount: parsedChapters.length });
      setCsvContent('');
    } catch (e: any) {
      setImportResult({ success: false, message: `Import error: ${e.message}` });
    }
  };

  // ── RENDER ──
  return (
    <div className="space-y-6">

      {/* Studio Header */}
      <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-8 h-8 rounded-xl bg-asynex-50 text-asynex-900 flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </span>
            <h2 className="text-xl font-bold text-slate-900">{t.nav.syllabusStudio}</h2>
            <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
              selectedVersion?.status === 'published'
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-amber-50 text-amber-700 border-amber-200'
            }`}>
              {selectedVersion?.status?.toUpperCase() || 'NO VERSION'}
            </span>
          </div>
          <p className="text-xs text-slate-500 max-w-2xl leading-relaxed">{t.asynexAdmin.syllabusStudioDesc}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!isReadOnly && (
            <>
              {/* Manage, Add & Delete Subjects */}
              <button
                onClick={() => setShowSubjectManager(true)}
                className="h-11 px-4 rounded-xl border border-purple-300 bg-purple-50 text-purple-900 hover:bg-purple-100 font-semibold text-xs flex items-center gap-1.5 transition active:scale-95 shadow-2xs"
                title="Add or delete subjects in Syllabus Studio"
              >
                <BookOpen className="w-4 h-4 text-purple-600" />
                <span>Add / Delete Subjects ({subjects.length})</span>
              </button>

              {/* Create new syllabus version */}
              <button
                onClick={() => setShowCreateVersion(true)}
                className="h-11 px-4 rounded-xl border border-blue-300 bg-blue-50 text-blue-900 hover:bg-blue-100 font-semibold text-xs flex items-center gap-1.5 transition active:scale-95"
              >
                <Plus className="w-4 h-4" />
                <span>New Grade/Subject Version</span>
              </button>

              {selectedVersion && !selectedVersion.verified && (
                <button
                  onClick={handleVerify}
                  className="h-11 px-4 rounded-xl border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100 font-semibold text-xs flex items-center gap-1.5 transition active:scale-95"
                >
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  <span>Mark Verified (CDC)</span>
                </button>
              )}

              {selectedVersion?.verified && (
                <div className="h-11 px-3.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Verified by {selectedVersion.verifiedBy}</span>
                </div>
              )}

              {selectedVersion && selectedVersion.status !== 'published' && (
                <button
                  onClick={handlePublish}
                  className="h-11 px-5 rounded-xl bg-asynex-900 hover:bg-asynex-800 text-white font-semibold text-xs flex items-center gap-2 shadow-sm transition active:scale-95"
                >
                  <Send className="w-4 h-4 text-blue-200" />
                  <span>{t.asynexAdmin.publishToAll}</span>
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Create New Version Modal */}
      {showCreateVersion && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-asynex-900" />
                <h3 className="font-bold text-slate-900 text-base">Create New Syllabus</h3>
              </div>
              <button onClick={() => setShowCreateVersion(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateVersion} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Grade (Class)</label>
                  <select
                    value={newGrade}
                    onChange={(e) => setNewGrade(Number(e.target.value))}
                    className="w-full h-10 px-3 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-asynex-900 focus:outline-none"
                  >
                    {[1, 2, 3, 4, 5].map((g) => (
                      <option key={g} value={g}>Grade {g} (कक्षा {g})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Academic Year (BS)</label>
                  <input
                    type="text"
                    value={newAcademicYear}
                    onChange={(e) => setNewAcademicYear(e.target.value)}
                    placeholder="e.g. 2081"
                    className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs font-semibold focus:ring-2 focus:ring-asynex-900 focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-slate-700">Subject (विषय)</label>
                  <button
                    type="button"
                    onClick={() => setShowInlineAddSubject(!showInlineAddSubject)}
                    className="text-[11px] font-bold text-asynex-900 hover:text-blue-700 flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" />
                    <span>{showInlineAddSubject ? 'Cancel' : '+ New Subject'}</span>
                  </button>
                </div>

                {showInlineAddSubject && (
                  <div className="p-2.5 mb-2.5 rounded-xl bg-purple-50 border border-purple-200 flex gap-2 items-center">
                    <input
                      type="text"
                      value={inlineNewSubject}
                      onChange={(e) => setInlineNewSubject(e.target.value)}
                      placeholder="Type custom subject name (e.g. Computer Science)"
                      className="flex-1 h-9 px-3 rounded-lg border border-purple-300 text-xs bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddSubject(inlineNewSubject)}
                      className="h-9 px-3 rounded-lg bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold transition flex items-center gap-1 flex-shrink-0"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Add</span>
                    </button>
                  </div>
                )}

                <div className="flex gap-2">
                  <select
                    value={newSubject}
                    onChange={(e) => setNewSubject(e.target.value)}
                    className="flex-1 h-10 px-3 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-asynex-900 focus:outline-none"
                    disabled={subjects.length === 0}
                  >
                    {subjects.length === 0 ? (
                      <option value="">No subjects available — add one above</option>
                    ) : (
                      subjects.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))
                    )}
                  </select>
                  {newSubject && (
                    <button
                      type="button"
                      onClick={() => handleDeleteSubject(newSubject)}
                      className="h-10 px-3 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold flex items-center gap-1 transition"
                      title={`Delete subject "${newSubject}"`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="bg-blue-50 rounded-xl p-3 text-xs text-blue-800">
                Will create: <strong>Grade {newGrade} {newSubject}</strong> — {newAcademicYear} BS · Draft
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowCreateVersion(false)}
                  className="flex-1 h-11 rounded-xl border border-slate-200 text-slate-700 font-semibold text-sm hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 h-11 rounded-xl bg-asynex-900 hover:bg-asynex-800 text-white font-bold text-sm transition"
                >
                  Create Syllabus
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Tabs & Curriculum Target Dropdown Menu */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex items-center gap-2.5 flex-wrap">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Curriculum Target:</span>
          <div className="relative" ref={targetDropdownRef}>
            <button
              type="button"
              onClick={() => setTargetDropdownOpen(!targetDropdownOpen)}
              className="h-9 px-3.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-900 flex items-center gap-2.5 shadow-2xs transition min-w-[240px] justify-between"
            >
              <span className="flex items-center gap-2 truncate">
                <span className={`w-2 h-2 rounded-full flex-shrink-0 ${selectedVersion?.status === 'published' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                <span className="truncate">
                  {selectedVersion
                    ? `Grade ${selectedVersion.grade} • ${selectedVersion.subject} (v${selectedVersion.version})`
                    : 'Select Curriculum Target'}
                </span>
              </span>
              <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform ${targetDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {targetDropdownOpen && (
              <div className="absolute left-0 mt-1.5 w-80 bg-white rounded-xl border border-slate-200 shadow-xl z-40 p-2.5 space-y-2">
                {/* Grade Filter inside dropdown */}
                <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
                  {(['all', 1, 2, 3, 4, 5] as const).map((g) => (
                    <button
                      key={String(g)}
                      type="button"
                      onClick={() => setGradeFilter(g)}
                      className={`flex-1 py-1 rounded-md text-[11px] font-semibold transition ${
                        gradeFilter === g ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {g === 'all' ? 'All' : `G${g}`}
                    </button>
                  ))}
                </div>

                {/* Search input inside dropdown */}
                <input
                  type="text"
                  value={targetSearch}
                  onChange={(e) => setTargetSearch(e.target.value)}
                  placeholder="Search subject..."
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-slate-50 text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-slate-900"
                />

                {/* Items List */}
                <div className="max-h-60 overflow-y-auto space-y-1">
                  {syllabusList
                    .filter((ver) => gradeFilter === 'all' || ver.grade === gradeFilter)
                    .filter((ver) => !targetSearch.trim() || ver.subject.toLowerCase().includes(targetSearch.trim().toLowerCase()) || `grade ${ver.grade}`.includes(targetSearch.trim().toLowerCase()))
                    .map((ver) => {
                      const isSel = selectedVersion?.id === ver.id;
                      return (
                        <div
                          key={ver.id}
                          className={`w-full px-2.5 py-2 rounded-lg text-xs flex items-center justify-between gap-2 transition ${
                            isSel ? 'bg-slate-900 text-white' : 'hover:bg-slate-100 text-slate-800'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedVersionId(ver.id);
                              setTargetDropdownOpen(false);
                            }}
                            className="min-w-0 flex-1 text-left"
                          >
                            <div className="font-semibold truncate">
                              Grade {ver.grade} • {ver.subject}
                            </div>
                            <div className={`text-[10px] ${isSel ? 'text-slate-300' : 'text-slate-500'}`}>
                              {ver.chapters.length} Units • v{ver.version} • {ver.status === 'published' ? 'Published' : 'Draft'}
                            </div>
                          </button>
                          <div className="flex items-center gap-1 flex-shrink-0">
                            {isSel && <Check className="w-3.5 h-3.5" />}
                            {!isReadOnly && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteVersion(ver);
                                }}
                                className={`p-1 rounded-md transition ${
                                  isSel
                                    ? 'text-slate-300 hover:text-red-300 hover:bg-slate-800'
                                    : 'text-slate-400 hover:text-red-600 hover:bg-red-50'
                                }`}
                                title={`Delete Grade ${ver.grade} • ${ver.subject}`}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                </div>

                {!isReadOnly && (
                  <div className="grid grid-cols-2 gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setTargetDropdownOpen(false);
                        setShowCreateVersion(true);
                      }}
                      className="py-2 px-2 rounded-lg border border-dashed border-slate-300 hover:bg-slate-50 text-[11px] font-semibold text-slate-700 flex items-center justify-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>New Target</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTargetDropdownOpen(false);
                        setShowSubjectManager(true);
                      }}
                      className="py-2 px-2 rounded-lg border border-purple-200 bg-purple-50/70 hover:bg-purple-100 text-[11px] font-semibold text-purple-800 flex items-center justify-center gap-1"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Manage Subjects</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {!isReadOnly && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('curriculum')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                activeTab === 'curriculum' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Curriculum Table
            </button>
            <button
              onClick={() => setActiveTab('duplicate')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
                activeTab === 'duplicate' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <Copy className="w-3.5 h-3.5" />
              Duplicate Grade
            </button>
            <button
              onClick={() => setActiveTab('import')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
                activeTab === 'import' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              CSV Import
            </button>
          </div>
        )}
      </div>

      {/* ── TAB 1: CURRICULUM TREE ── */}
      {activeTab === 'curriculum' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="text-xs text-slate-500 font-medium">
                {selectedVersion
                  ? `${selectedVersion.chapters.filter((c) => termFilter === 'all' || c.term === termFilter).length} Units/Chapters · Grade ${selectedVersion.grade} ${selectedVersion.subject}`
                  : 'No syllabus selected'}
              </div>
              {selectedVersion && (
                <select
                  value={String(termFilter)}
                  onChange={(e) => setTermFilter(e.target.value === 'all' ? 'all' : (Number(e.target.value) as 1 | 2 | 3))}
                  className="h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 focus:outline-none"
                  title="Filter Units by Terminal"
                >
                  <option value="all">All Terminals (1, 2, 3)</option>
                  <option value="1">Term 1 (प्रथम त्रैमासिक)</option>
                  <option value="2">Term 2 (दोस्रो त्रैमासिक)</option>
                  <option value="3">Term 3 (तेस्रो त्रैमासिक)</option>
                </select>
              )}
            </div>
            {!isReadOnly && selectedVersion && (
              <button
                onClick={() => {
                  setNewChapterTerm(termFilter === 'all' ? 1 : termFilter);
                  setShowAddChapter(true);
                }}
                className="h-9 px-3.5 rounded-xl border border-asynex-900 text-asynex-900 hover:bg-blue-50 font-semibold text-xs flex items-center gap-1.5 transition active:scale-95"
              >
                <Plus className="w-4 h-4" />
                <span>Add Unit / Terminal</span>
              </button>
            )}
          </div>

          {/* Add Chapter Form */}
          {showAddChapter && (
            <form onSubmit={handleAddChapter} className="bg-blue-50/70 border border-blue-200 rounded-2xl p-4 space-y-3">
              <div className="font-semibold text-xs text-asynex-900">Add New Unit / Chapter</div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input
                  type="text"
                  placeholder="Chapter Name (English)"
                  value={newChapterNameEn}
                  onChange={(e) => setNewChapterNameEn(e.target.value)}
                  className="h-10 px-3 bg-white border border-slate-300 rounded-xl text-xs"
                  required
                />
                <input
                  type="text"
                  placeholder="अध्याय नाम (नेपाली)"
                  value={newChapterNameNe}
                  onChange={(e) => setNewChapterNameNe(e.target.value)}
                  className="h-10 px-3 bg-white border border-slate-300 rounded-xl text-xs font-nepali"
                />
                <div className="flex gap-2">
                  <select
                    value={newChapterTerm}
                    onChange={(e) => setNewChapterTerm(Number(e.target.value) as 1 | 2 | 3)}
                    className="h-10 px-3 bg-white border border-slate-300 rounded-xl text-xs flex-1"
                  >
                    <option value={1}>Term 1</option>
                    <option value={2}>Term 2</option>
                    <option value={3}>Term 3</option>
                  </select>
                  <button type="submit" className="h-10 px-4 bg-asynex-900 text-white rounded-xl text-xs font-semibold">Save</button>
                  <button type="button" onClick={() => setShowAddChapter(false)} className="h-10 px-3 bg-white border border-slate-200 text-slate-600 rounded-xl text-xs">Cancel</button>
                </div>
              </div>
            </form>
          )}

          {/* Chapters Accordion */}
          <div className="space-y-3">
            {!selectedVersion || selectedVersion.chapters.length === 0 ? (
              <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center text-slate-400">
                <Layers className="w-10 h-10 mx-auto mb-3 text-slate-300" />
                <p className="font-semibold text-slate-600">No chapters yet</p>
                <p className="text-xs mt-1">Click "Add Unit/Chapter" to start building this syllabus.</p>
              </div>
            ) : (
              selectedVersion.chapters
                .filter((ch) => termFilter === 'all' || ch.term === termFilter)
                .map((chapter) => {
                const isExpanded = expandedChapters[chapter.id];
                const isEditingCh = editingChapterId === chapter.id;

                return (
                  <div key={chapter.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
                    {/* Chapter Header */}
                    {isEditingCh ? (
                      <div className="p-4 bg-blue-50 border-b border-blue-100 space-y-2">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                          <input
                            type="text"
                            value={editChapterNameEn}
                            onChange={(e) => setEditChapterNameEn(e.target.value)}
                            placeholder="Chapter Name (English)"
                            className="h-9 px-3 rounded-xl border border-slate-300 text-xs"
                          />
                          <input
                            type="text"
                            value={editChapterNameNe}
                            onChange={(e) => setEditChapterNameNe(e.target.value)}
                            placeholder="अध्याय नाम (नेपाली)"
                            className="h-9 px-3 rounded-xl border border-slate-300 text-xs font-nepali"
                          />
                          <div className="flex gap-2">
                            <select
                              value={editChapterTerm}
                              onChange={(e) => setEditChapterTerm(Number(e.target.value) as 1 | 2 | 3)}
                              className="h-9 px-3 rounded-xl border border-slate-300 text-xs flex-1"
                            >
                              <option value={1}>Term 1</option>
                              <option value={2}>Term 2</option>
                              <option value={3}>Term 3</option>
                            </select>
                            <button onClick={() => handleSaveChapter(chapter.id)} className="h-9 px-3 bg-asynex-900 text-white rounded-xl text-xs font-semibold flex items-center gap-1">
                              <Check className="w-3.5 h-3.5" /> Save
                            </button>
                            <button onClick={() => setEditingChapterId(null)} className="h-9 px-2 bg-white border border-slate-200 text-slate-600 rounded-xl text-xs">
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div
                        className="p-4 flex items-center justify-between cursor-pointer hover:bg-slate-50 select-none"
                        onClick={() => toggleChapter(chapter.id)}
                      >
                        <div className="flex items-center gap-3">
                          <span className="w-8 h-8 rounded-lg bg-slate-100 text-slate-800 text-xs font-bold flex items-center justify-center">
                            {chapter.order}
                          </span>
                          <div>
                            <div className="font-bold text-slate-900 text-sm flex items-center gap-2">
                              <span>{chapter.nameEn}</span>
                              <span className="text-slate-400 font-normal">/</span>
                              <span className="text-slate-600 font-nepali">{chapter.nameNe}</span>
                            </div>
                            <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                              <span className="font-semibold text-blue-900 bg-blue-50 px-2 py-0.5 rounded">Term {chapter.term}</span>
                              <span>•</span>
                              <span>{chapter.indicators.length} Learning Indicators</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                          {!isReadOnly && (
                            <>
                              <button
                                onClick={() => openEditChapter(chapter)}
                                className="w-8 h-8 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-asynex-900 flex items-center justify-center transition"
                                title="Edit chapter"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteChapter(chapter.id)}
                                className="w-8 h-8 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-600 flex items-center justify-center transition"
                                title="Delete chapter"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                          {isExpanded ? <ChevronDown className="w-5 h-5 text-slate-400" /> : <ChevronRight className="w-5 h-5 text-slate-400" />}
                        </div>
                      </div>
                    )}

                    {/* Indicators Table */}
                    {isExpanded && !isEditingCh && (
                      <div className="border-t border-slate-100 p-4 bg-slate-50/50 space-y-3">
                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-xs">
                            <thead>
                              <tr className="text-slate-500 border-b border-slate-200 text-[11px] uppercase tracking-wider">
                                <th className="pb-2 w-10">#</th>
                                <th className="pb-2">Learning Indicator (English / Nepali)</th>
                                <th className="pb-2 w-28 text-center">Max Score</th>
                                <th className="pb-2 w-40">Methods</th>
                                <th className="pb-2 w-24 text-center">Status</th>
                                {!isReadOnly && <th className="pb-2 w-16 text-center">Actions</th>}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {chapter.indicators.map((ind) => (
                                editingIndicatorId === ind.id ? (
                                  <tr key={ind.id} className="bg-blue-50/70">
                                    <td className="py-2 font-bold text-slate-500">{ind.order}</td>
                                    <td className="py-2 pr-3" colSpan={3}>
                                      <div className="space-y-1.5">
                                        <input
                                          type="text"
                                          value={editIndNameEn}
                                          onChange={(e) => setEditIndNameEn(e.target.value)}
                                          placeholder="Indicator (English)"
                                          className="w-full h-8 px-2 rounded-lg border border-slate-300 text-xs"
                                        />
                                        <input
                                          type="text"
                                          value={editIndNameNe}
                                          onChange={(e) => setEditIndNameNe(e.target.value)}
                                          placeholder="सिकाइ उपलब्धि (नेपाली)"
                                          className="w-full h-8 px-2 rounded-lg border border-slate-300 text-xs font-nepali"
                                        />
                                        <div className="flex flex-wrap gap-1.5 pt-1">
                                          {ASSESSMENT_METHODS.map((m) => (
                                            <button
                                              key={m}
                                              type="button"
                                              onClick={() => toggleMethod(m, editIndMethods, setEditIndMethods)}
                                              className={`px-2 py-1 rounded-lg text-[10px] font-semibold border transition ${
                                                editIndMethods.includes(m)
                                                  ? 'bg-asynex-900 text-white border-asynex-900'
                                                  : 'bg-white text-slate-600 border-slate-200'
                                              }`}
                                            >
                                              {m}
                                            </button>
                                          ))}
                                        </div>
                                      </div>
                                    </td>
                                    <td className="py-2 text-center" colSpan={2}>
                                      <div className="flex items-center justify-center gap-1">
                                        <button
                                          onClick={() => handleSaveIndicator(chapter.id, ind.id)}
                                          className="h-8 px-3 bg-asynex-900 text-white rounded-lg text-xs font-semibold flex items-center gap-1"
                                        >
                                          <Check className="w-3 h-3" /> Save
                                        </button>
                                        <button
                                          onClick={() => setEditingIndicatorId(null)}
                                          className="h-8 px-2 bg-white border border-slate-200 text-slate-600 rounded-lg text-xs"
                                        >
                                          <X className="w-3.5 h-3.5" />
                                        </button>
                                      </div>
                                    </td>
                                  </tr>
                                ) : (
                                  <tr key={ind.id} className="hover:bg-white transition">
                                    <td className="py-2.5 font-bold text-slate-500">{ind.order}</td>
                                    <td className="py-2.5 pr-4">
                                      <div className="font-medium text-slate-900">{ind.nameEn}</div>
                                      <div className="text-slate-500 text-[11px] font-nepali mt-0.5">{ind.nameNe}</div>
                                    </td>
                                    <td className="py-2.5 text-center font-bold text-slate-900">{ind.maxScore}</td>
                                    <td className="py-2.5">
                                      <div className="flex flex-wrap gap-1">
                                        {ind.assessmentMethodSuggestions.map((m) => (
                                          <span key={m} className="text-[9px] font-semibold bg-white border border-slate-200 text-slate-600 px-1.5 py-0.5 rounded">
                                            {m}
                                          </span>
                                        ))}
                                      </div>
                                    </td>
                                    <td className="py-2.5 text-center">
                                      {ind.verified ? (
                                        <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full font-semibold border border-emerald-200">Verified</span>
                                      ) : (
                                        <span className="text-[10px] text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full font-semibold border border-amber-200">Unverified</span>
                                      )}
                                    </td>
                                    {!isReadOnly && (
                                      <td className="py-2.5 text-center">
                                        <div className="flex items-center justify-center gap-1">
                                          <button
                                            onClick={() => openEditIndicator(ind)}
                                            className="w-7 h-7 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-asynex-900 flex items-center justify-center transition"
                                            title="Edit indicator"
                                          >
                                            <Edit3 className="w-3 h-3" />
                                          </button>
                                          <button
                                            onClick={() => handleDeleteIndicator(chapter.id, ind.id)}
                                            className="w-7 h-7 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-600 flex items-center justify-center transition"
                                            title="Delete indicator"
                                          >
                                            <Trash2 className="w-3 h-3" />
                                          </button>
                                        </div>
                                      </td>
                                    )}
                                  </tr>
                                )
                              ))}
                            </tbody>
                          </table>
                        </div>

                        {/* Add Indicator */}
                        {!isReadOnly && (
                          <div className="pt-2">
                            {addingIndicatorChapterId === chapter.id ? (
                              <div className="bg-white p-3 rounded-xl border border-slate-300 space-y-2">
                                <div className="text-xs font-semibold text-slate-800">Add Indicator to {chapter.nameEn}</div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                  <input
                                    type="text"
                                    placeholder="Indicator Name (English)"
                                    value={newIndNameEn}
                                    onChange={(e) => setNewIndNameEn(e.target.value)}
                                    className="h-9 px-3 rounded-lg border border-slate-300 text-xs"
                                    required
                                  />
                                  <input
                                    type="text"
                                    placeholder="सिकाइ उपलब्धि (नेपाली)"
                                    value={newIndNameNe}
                                    onChange={(e) => setNewIndNameNe(e.target.value)}
                                    className="h-9 px-3 rounded-lg border border-slate-300 text-xs font-nepali"
                                  />
                                </div>
                                <div>
                                  <p className="text-[11px] font-semibold text-slate-600 mb-1.5">Assessment Methods (Rubric):</p>
                                  <div className="flex flex-wrap gap-1.5">
                                    {ASSESSMENT_METHODS.map((m) => (
                                      <button
                                        key={m}
                                        type="button"
                                        onClick={() => toggleMethod(m, newIndMethods, setNewIndMethods)}
                                        className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold border transition ${
                                          newIndMethods.includes(m)
                                            ? 'bg-asynex-900 text-white border-asynex-900'
                                            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                                        }`}
                                      >
                                        {m}
                                      </button>
                                    ))}
                                  </div>
                                </div>
                                <div className="flex items-center gap-2 justify-end pt-1">
                                  <button
                                    type="button"
                                    onClick={() => setAddingIndicatorChapterId(null)}
                                    className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50"
                                  >
                                    Cancel
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleAddIndicator(chapter.id)}
                                    className="px-4 py-1.5 rounded-lg bg-asynex-900 text-white text-xs font-semibold hover:bg-asynex-800"
                                  >
                                    Save Indicator
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <button
                                onClick={() => setAddingIndicatorChapterId(chapter.id)}
                                className="text-xs font-semibold text-asynex-900 hover:underline flex items-center gap-1"
                              >
                                <Plus className="w-3.5 h-3.5" />
                                <span>Add Learning Indicator / Rubric</span>
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* ── TAB 2: DUPLICATE ── */}
      {activeTab === 'duplicate' && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4 max-w-xl">
          <div className="flex items-center gap-2">
            <Copy className="w-5 h-5 text-asynex-900" />
            <h3 className="font-bold text-slate-900 text-base">Duplicate Syllabus to Another Grade</h3>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Quickly duplicate the entire structure of Grade {selectedVersion?.grade} {selectedVersion?.subject} (all {selectedVersion?.chapters.length} units and indicators) to another primary grade as a new Draft version.
          </p>
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700">Select Target Grade:</label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].filter((g) => g !== selectedVersion?.grade).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setTargetDuplicateGrade(g)}
                  className={`w-12 h-12 rounded-xl text-sm font-bold border transition ${
                    targetDuplicateGrade === g
                      ? 'bg-asynex-900 text-white border-asynex-900'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>
          <button
            onClick={handleDuplicate}
            className="w-full h-12 bg-asynex-900 hover:bg-asynex-800 text-white rounded-xl font-semibold text-xs shadow-md transition"
          >
            Duplicate to Grade {targetDuplicateGrade}
          </button>
        </div>
      )}

      {/* ── TAB 3: CSV IMPORT ── */}
      {activeTab === 'import' && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="w-5 h-5 text-asynex-900" />
                <h3 className="font-bold text-slate-900 text-base">Bulk Import Syllabus from CSV</h3>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">Import chapters and learning indicators in bulk.</p>
            </div>
            <button
              onClick={downloadCsvTemplate}
              className="h-10 px-4 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-800 font-semibold text-xs flex items-center gap-2 transition"
            >
              <Download className="w-4 h-4 text-slate-600" />
              <span>Download Template</span>
            </button>
          </div>

          {importResult && (
            <div className={`p-4 rounded-xl text-xs flex items-center gap-2 border ${
              importResult.success
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-red-50 text-red-800 border-red-200'
            }`}>
              {importResult.success
                ? <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                : <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0" />}
              <span>{importResult.message}</span>
            </div>
          )}

          {/* File Upload Box */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-800 text-xs">Upload .CSV File:</span>
              <button
                type="button"
                onClick={() => syllabusFileInputRef.current?.click()}
                className="px-3.5 py-1.5 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 flex items-center gap-1.5 shadow-2xs transition"
              >
                <Upload className="w-3.5 h-3.5 text-blue-600" />
                <span>{syllabusCsvFile ? 'Choose Another .CSV' : 'Browse .CSV File'}</span>
              </button>
            </div>
            <input
              type="file"
              ref={syllabusFileInputRef}
              accept=".csv,text/csv,text/plain"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleSyllabusFileSelect(file);
              }}
            />
            {syllabusCsvFile && (
              <div className="flex items-center gap-2 text-xs text-blue-900 bg-blue-50 border border-blue-200 p-2.5 rounded-lg">
                <FileText className="w-4 h-4 text-blue-700 flex-shrink-0" />
                <span className="font-medium truncate">Selected file: <strong>{syllabusCsvFile.name}</strong> ({(syllabusCsvFile.size / 1024).toFixed(1)} KB)</span>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700">Or Paste / Edit CSV Content:</label>
            <textarea
              rows={6}
              value={csvContent}
              onChange={(e) => setCsvContent(e.target.value)}
              placeholder="ChapterOrder,ChapterNameEn,ChapterNameNe,Term,IndicatorOrder,IndicatorNameEn,IndicatorNameNe,MaxScore"
              className="w-full p-3 font-mono text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-asynex-900 focus:outline-none"
            />
          </div>

          <button
            onClick={handleImportCsv}
            className="h-12 px-6 bg-asynex-900 hover:bg-asynex-800 text-white rounded-xl font-semibold text-xs shadow-md transition flex items-center gap-2"
          >
            <Upload className="w-4 h-4" />
            <span>Validate & Import Chapters</span>
          </button>
        </div>
      )}

      {/* ── SUBJECT MANAGER MODAL (Superadmin Custom Subject Creation) ── */}
      {showSubjectManager && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-xl bg-white rounded-xl shadow-xl border border-slate-200 p-6 sm:p-8 space-y-5 animate-in zoom-in-95 duration-150">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-700 flex items-center justify-center font-bold">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">विषय व्यवस्थापन (Subjects Registry)</h3>
                  <p className="text-xs text-slate-500">Asynex Superadmin can create and register new subjects across Nepal.</p>
                </div>
              </div>
              <button 
                onClick={() => setShowSubjectManager(false)}
                className="w-8 h-8 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 flex items-center justify-center transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Add Subject Input Box */}
            <form 
              onSubmit={(e) => {
                e.preventDefault();
                handleAddSubject(newCustomSubjectName);
              }}
              className="p-4 rounded-2xl bg-purple-50/60 border border-purple-200/80 space-y-2.5"
            >
              <label className="block text-xs font-bold text-purple-950">
                + नयाँ विषय थप्नुहोस् (Add New Subject):
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  required
                  value={newCustomSubjectName}
                  onChange={(e) => setNewCustomSubjectName(e.target.value)}
                  placeholder="उदा: Computer Education, हाम्रो स्थानीय विषय, Sanskrit..."
                  className="flex-1 h-11 px-3.5 rounded-xl border border-purple-300 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-purple-600 text-slate-900"
                />
                <button
                  type="submit"
                  className="h-11 px-5 rounded-xl bg-purple-700 hover:bg-purple-800 active:scale-95 text-white font-bold text-xs shadow-md transition flex items-center gap-1.5 flex-shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>विषय थप्नुहोस् (Add)</span>
                </button>
              </div>
              <p className="text-[11px] text-purple-800/80 leading-relaxed">
                💡 नयाँ विषय थपेपछि, सबै विद्यालयहरूले शिक्षक तोक्न (Teacher Assignment) र पाठ्यक्रम निर्माण गर्न सक्नेछन्।
              </p>
            </form>

            {/* List of Registered Subjects */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-600">
                <span>दर्ता भएका विषयहरू (Registered Subjects - {subjects.length})</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-1">
                {subjects.map((subj) => {
                  const usageCount = syllabusList.filter(s => s.subject.toLowerCase() === subj.toLowerCase()).length;
                  return (
                    <div
                      key={subj}
                      className="p-3 rounded-xl border border-slate-200 bg-slate-50/60 flex items-center justify-between group hover:bg-white hover:border-purple-300 transition"
                    >
                      <div className="min-w-0 pr-2">
                        <div className="font-semibold text-xs text-slate-900 truncate">{subj}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          {usageCount > 0 ? `${usageCount} syllabus version(s)` : 'No curriculum yet'}
                        </div>
                      </div>

                      <div className="flex items-center gap-1 flex-shrink-0">
                        <button
                          type="button"
                          onClick={() => handleDeleteSubject(subj)}
                          className="p-1.5 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 transition"
                          title={usageCount > 0 ? `Delete "${subj}" and its ${usageCount} syllabus version(s)` : `Delete "${subj}"`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowSubjectManager(false)}
                className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition active:scale-95"
              >
                सम्पन्न (Done)
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
