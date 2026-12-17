import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { store } from '../services/store';
import { Student, AssessmentRecord, GradeBand, Announcement, MessageThread } from '../types';
import { calculateStudentCas, CAS_RATINGS } from '../utils/casCalculator';
import { ReportCardModal } from './ReportCardModal';
import {
  Award,
  Bell,
  MessageSquare,
  TrendingUp,
  Download,
  AlertTriangle,
  CheckCircle,
  Clock,
  User,
  Send,
  Printer,
  Users,
  ChevronDown,
  ChevronRight
} from 'lucide-react';

export const ParentView: React.FC = () => {
  const { currentUser, currentSchool, t, lang } = useApp();
  const schoolId = store.getEffectiveSchoolId();

  // Find linked children for this guardian / student
  const allStudents = store.getStudents(schoolId);
  const myChildren = allStudents.filter(
    (s) =>
      (currentUser?.studentId && s.id === currentUser.studentId) ||
      currentUser?.assignedStudentIds?.includes(s.id) ||
      s.guardianEmail.toLowerCase() === currentUser?.email.toLowerCase() ||
      s.guardianPhone === currentUser?.phone
  );

  // Default to first child or student stu-01 (Aayush Shrestha)
  const [selectedChildId, setSelectedChildId] = useState<string>(
    currentUser?.studentId || myChildren[0]?.id || 'stu-01'
  );
  const selectedChild = allStudents.find((s) => s.id === selectedChildId) || allStudents[0];

  const [activeTab, setActiveTab] = useState<'performance' | 'notifications' | 'messagePrincipal'>('performance');
  const [showReportCardModal, setShowReportCardModal] = useState(false);

  // Message state
  const [messageSubject, setMessageSubject] = useState('');
  const [messageBody, setMessageBody] = useState('');

  const gradeBands = store.getGradeBands(schoolId);
  const childAssessments = selectedChild ? store.getAssessmentsForStudent(selectedChild.id) : [];
  const casSummary = calculateStudentCas(childAssessments, gradeBands);

  // Dynamic subject selector & collapsible unit state
  const assessedSubjects = Array.from(new Set(childAssessments.map((a) => a.subject).filter(Boolean)));
  const parentSubjects = Array.from(new Set([...assessedSubjects, ...store.getSubjects()]));
  const [selectedSubject, setSelectedSubject] = useState<string>(assessedSubjects[0] || parentSubjects[0] || 'Mathematics');
  const [expandedUnits, setExpandedUnits] = useState<Record<string, boolean>>({});

  // Group assessments by chapters for selected subject
  const syllabus = selectedChild ? store.getPublishedSyllabus(selectedChild.grade, selectedSubject) : undefined;
  const chapters = syllabus?.chapters || [];

  // Announcements targeted to parents or all
  const announcements = store.getAnnouncements(schoolId).filter(
    (a) => a.target === 'all' || a.target === 'parents' || (a.target === 'grade' && a.targetGrade === selectedChild?.grade)
  );

  // Messages threads for this child/guardian
  const myMessages = store.getMessages(schoolId).filter(
    (m) => m.studentId === selectedChild?.id || m.guardianId === currentUser?.id
  );

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageSubject || !messageBody || !selectedChild) return;

    store.sendMessage(
      schoolId,
      selectedChild.id,
      selectedChild.nameEn,
      currentUser?.id || 'guardian',
      currentUser?.name || selectedChild.guardianName,
      messageSubject,
      messageBody,
      'parent'
    );

    setMessageSubject('');
    setMessageBody('');
    alert('Message sent directly to the Principal. You will receive a response here in your thread view.');
  };

  return (
    <div className="space-y-6">
      
      {/* Parent Welcome & Child Switcher */}
      <div className="bg-white rounded-xl p-5 border border-slate-200/80 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-8 h-8 rounded-lg bg-slate-100 text-slate-800 flex items-center justify-center font-bold">
              <User className="w-4 h-4" />
            </span>
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">
              {currentUser?.name || (currentUser?.role === 'student' ? 'Student Portal' : 'Guardian Portal')}
            </h2>
            <span className="text-xs bg-slate-100 text-slate-700 border border-slate-200 px-2 py-0.5 rounded font-medium">
              {currentUser?.role === 'student' ? 'Student View' : 'Parent View'}
            </span>
          </div>
          <p className="text-xs text-slate-500">
            {currentSchool?.name} • Continuous Student Assessment (CAS)
          </p>
        </div>

        {/* Child Switcher */}
        {allStudents.length > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500">Child:</span>
            <div className="flex gap-1.5">
              {allStudents.slice(0, 3).map((child) => (
                <button
                  key={child.id}
                  onClick={() => setSelectedChildId(child.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition border ${
                    selectedChild?.id === child.id
                      ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {child.nameEn.split(' ')[0]} (Grade {child.grade})
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('performance')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition border ${
            activeTab === 'performance' ? 'bg-slate-900 text-white border-slate-900 shadow-xs' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Award className="w-3.5 h-3.5" />
          <span>Evaluation & Progress</span>
        </button>

        <button
          onClick={() => setActiveTab('notifications')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition border ${
            activeTab === 'notifications' ? 'bg-slate-900 text-white border-slate-900 shadow-xs' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Bell className="w-3.5 h-3.5" />
          <span>School Notices ({announcements.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('messagePrincipal')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition border ${
            activeTab === 'messagePrincipal' ? 'bg-slate-900 text-white border-slate-900 shadow-xs' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>Message Principal</span>
        </button>
      </div>

      {/* TAB 1: CHILD PERFORMANCE & EVALUATION */}
      {activeTab === 'performance' && (
        !selectedChild ? (
          <div className="bg-white rounded-xl border border-dashed border-slate-300 p-10 text-center text-slate-500 shadow-2xs">
            <Users className="w-10 h-10 mx-auto text-slate-300 mb-2.5" />
            <h4 className="font-semibold text-slate-800 text-sm">विद्यार्थी रेकर्ड उपलब्ध छैन</h4>
            <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
              यो खातासँग कुनै विद्यार्थी रेकर्ड लिङ्क भएको छैन। विद्यालय प्रशासनले नयाँ विद्यार्थी दर्ता गर्दा अभिभावकको फोन वा इमेल लिङ्क गरेपछि यहाँ मूल्याङ्कन रिपोर्ट देखिनेछ।
            </p>
          </div>
        ) : (
          <div className="space-y-5">
          
          {/* Performance Overview Banner */}
          <div className="bg-slate-900 rounded-xl p-5 sm:p-6 text-white shadow-xs">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <div className="text-[11px] text-slate-400 font-medium uppercase tracking-wider">
                  Continuous Assessment Performance • Term 1
                </div>
                <h3 className="text-xl sm:text-2xl font-bold mt-1">
                  {selectedChild.nameEn}
                </h3>
                <p className="text-xs text-slate-300 mt-0.5">
                  {selectedChild.nameNe} • Roll #{selectedChild.rollNo} • Grade {selectedChild.grade} - {selectedChild.section}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="text-center px-3.5 py-1.5 bg-white/10 rounded-lg border border-white/10">
                  <div className="text-[10px] text-slate-300 uppercase font-semibold">CAS Grade</div>
                  <div className="text-xl font-bold text-emerald-400">{casSummary.gradeLetter}</div>
                </div>

                <div className="text-center px-3.5 py-1.5 bg-white/10 rounded-lg border border-white/10">
                  <div className="text-[10px] text-slate-300 uppercase font-semibold">Percentage</div>
                  <div className="text-xl font-bold text-white">{casSummary.percentage}%</div>
                </div>

                <button
                  onClick={() => setShowReportCardModal(true)}
                  className="h-10 px-3.5 rounded-lg bg-white text-slate-900 hover:bg-slate-100 font-medium text-xs flex items-center gap-1.5 transition active:scale-[0.98] shadow-xs"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Report</span>
                </button>
              </div>
            </div>

            {/* Visual Progress Bar */}
            <div className="mt-5 space-y-1">
              <div className="flex justify-between text-xs text-slate-300">
                <span>Curriculum Assessment Milestone</span>
                <span>{casSummary.totalScore} / {casSummary.maxScore} Points ({casSummary.percentage}%)</span>
              </div>
              <div className="w-full h-2 bg-white/15 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-400 rounded-full transition-all duration-300"
                  style={{ width: `${Math.min(casSummary.percentage, 100)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Remedial Status Card */}
          {casSummary.remedialCompletedCount > 0 && (
            <div className="p-3.5 bg-blue-50/70 border border-blue-200 rounded-xl flex items-start gap-2.5">
              <CheckCircle className="w-4 h-4 text-blue-700 flex-shrink-0 mt-0.5" />
              <div className="text-xs">
                <div className="font-semibold text-blue-900">
                  Remedial Support Completed
                </div>
                <p className="text-slate-600 mt-0.5 leading-relaxed">
                  The subject teacher provided individual remedial tutoring and reassessed your child. The improved rating has successfully replaced the previous score in the official grade calculation.
                </p>
              </div>
            </div>
          )}

          {/* Chapter-wise Breakdown with Subject Dropdown & Collapsible Units */}
          <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-bold text-slate-900 text-sm">
                {lang === 'ne' ? `${selectedSubject} — सिकाइ एकाइ अनुसार मूल्याङ्कन` : `${selectedSubject} Assessment by CDC Unit`}
              </h4>
              <select
                value={selectedSubject}
                onChange={(e) => {
                  setSelectedSubject(e.target.value);
                  setExpandedUnits({});
                }}
                className="h-9 px-3 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
              >
                {parentSubjects.map((subj) => (
                  <option key={subj} value={subj}>{subj}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2.5">
              {chapters.map((chapter, idx) => {
                const chapterRecords = childAssessments.filter((a) => a.chapterId === chapter.id);
                const isExpanded = expandedUnits[chapter.id] ?? (idx === 0);

                return (
                  <div key={chapter.id} className="rounded-xl border border-slate-200 bg-slate-50/50 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setExpandedUnits((prev) => ({ ...prev, [chapter.id]: !isExpanded }))}
                      className="w-full p-3.5 flex items-center justify-between text-left hover:bg-slate-100/70 transition-colors"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        {isExpanded ? (
                          <ChevronDown className="w-4 h-4 text-slate-500 flex-shrink-0" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-slate-500 flex-shrink-0" />
                        )}
                        <span className="font-semibold text-slate-900 text-xs truncate">
                          Unit {chapter.order}: {chapter.nameEn} ({chapter.nameNe})
                        </span>
                      </div>
                      <span className="text-[11px] font-medium text-slate-500 flex-shrink-0 ml-2">
                        {chapterRecords.length} / {chapter.indicators.length} Assessed
                      </span>
                    </button>

                    {isExpanded && (
                      <div className="px-3.5 pb-3.5 space-y-1.5 border-t border-slate-200/70 pt-2.5">
                        {chapter.indicators.map((ind) => {
                          const rec = chapterRecords.find((a) => a.indicatorId === ind.id);
                          const effectiveRating = rec?.remedialRating !== undefined ? rec.remedialRating : rec?.rating;
                          const meta = effectiveRating ? CAS_RATINGS[effectiveRating] : null;

                          return (
                            <div
                              key={ind.id}
                              className="p-2.5 bg-white rounded-lg border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs"
                            >
                              <div>
                                <div className="font-medium text-slate-800">{ind.nameEn}</div>
                                <div className="text-slate-500 text-[11px]">{ind.nameNe}</div>
                                {rec?.note && (
                                  <div className="text-[11px] text-slate-500 italic mt-0.5">
                                    Teacher note: "{rec.note}"
                                  </div>
                                )}
                              </div>

                              <div className="flex items-center gap-2">
                                {meta ? (
                                  <span className={`px-2 py-0.5 rounded-md border text-xs font-semibold ${meta.badgeClass}`}>
                                    Level {meta.level} - {lang === 'ne' ? meta.nameNe : meta.nameEn}
                                  </span>
                                ) : (
                                  <span className="text-slate-400 text-xs">Pending assessment</span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

        </div>
        )
      )}

      {/* TAB 2: NOTIFICATIONS / ANNOUNCEMENTS */}
      {activeTab === 'notifications' && (
        <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-slate-700" />
            <h3 className="font-bold text-slate-900 text-sm">School Notices & Announcements</h3>
          </div>

          <div className="space-y-2.5">
            {announcements.length === 0 ? (
              <div className="text-center py-6 text-slate-400 text-xs">
                कुनै सूचना उपलब्ध छैन (No announcements posted yet).
              </div>
            ) : (
              announcements.map((ann) => (
                <div key={ann.id} className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/50 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-900 text-xs">{ann.title}</span>
                    <span className="text-[10px] text-slate-400 font-mono">{ann.sentAt}</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{ann.message}</p>
                  <div className="text-[10px] text-slate-500 font-medium pt-0.5">
                    From: {ann.sentBy}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 3: MESSAGE PRINCIPAL */}
      {activeTab === 'messagePrincipal' && (
        <div className="space-y-5">
          
          <form onSubmit={handleSendMessage} className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs space-y-3.5">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-slate-700" />
              <h3 className="font-bold text-slate-900 text-sm">Message the School Principal</h3>
            </div>
            <p className="text-xs text-slate-500">
              Guardians communicate directly with the School Principal. Messages are private and tracked in a thread.
            </p>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Subject</label>
              <input
                type="text"
                placeholder="e.g. Inquiring regarding mathematics evaluation"
                value={messageSubject}
                onChange={(e) => setMessageSubject(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-slate-300 text-xs focus:outline-none focus:ring-1 focus:ring-slate-900"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Message</label>
              <textarea
                rows={4}
                placeholder="Write your question or request to the principal..."
                value={messageBody}
                onChange={(e) => setMessageBody(e.target.value)}
                className="w-full p-2.5 rounded-lg border border-slate-300 text-xs focus:outline-none focus:ring-1 focus:ring-slate-900"
                required
              />
            </div>

            <button
              type="submit"
              className="h-9 px-4 bg-slate-900 hover:bg-slate-800 text-white font-medium text-xs rounded-lg shadow-xs transition flex items-center justify-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send to Principal</span>
            </button>
          </form>

          {/* Previous Conversation Threads */}
          <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs space-y-3.5">
            <h4 className="font-bold text-slate-900 text-sm">Conversation History</h4>
            <div className="space-y-2.5">
              {myMessages.length === 0 ? (
                <div className="text-center py-6 text-slate-400 text-xs">
                  कुनै संवाद इतिहास छैन (No messages sent yet).
                </div>
              ) : (
                myMessages.map((thread) => (
                  <div key={thread.id} className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/50 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-900 text-xs">{thread.subject}</span>
                      <span className="text-[10px] text-emerald-800 font-semibold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        {thread.status.toUpperCase()}
                      </span>
                    </div>

                    <div className="space-y-1.5 pt-1">
                      {thread.messages.map((m) => (
                        <div
                          key={m.id}
                          className={`p-2.5 rounded-lg text-xs max-w-lg ${
                            m.senderRole === 'parent'
                              ? 'bg-slate-900 text-white ml-auto'
                              : 'bg-white text-slate-800 border border-slate-200'
                          }`}
                        >
                          <div className={`font-semibold text-[10px] mb-0.5 ${m.senderRole === 'parent' ? 'text-slate-300' : 'text-slate-500'}`}>
                            {m.senderName}:
                          </div>
                          <div>{m.text}</div>
                          <div className={`text-[9px] text-right mt-1 font-mono ${m.senderRole === 'parent' ? 'text-slate-400' : 'text-slate-400'}`}>
                            {m.timestamp}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>
      )}

      {/* REPORT CARD MODAL */}
      {showReportCardModal && selectedChild && (
        <ReportCardModal
          student={selectedChild}
          onClose={() => setShowReportCardModal(false)}
        />
      )}

    </div>
  );
};
