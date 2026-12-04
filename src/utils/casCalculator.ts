import { AssessmentRating, AssessmentRecord, GradeBand } from '../types';

export interface RatingMetadata {
  level: AssessmentRating;
  nameEn: string;
  nameNe: string;
  code: string;
  badgeClass: string;
  activeClass: string;
}

export const CAS_RATINGS: Record<AssessmentRating, RatingMetadata> = {
  1: {
    level: 1,
    nameEn: 'Below Basic',
    nameNe: 'आधारभूत भन्दा न्यून',
    code: '1',
    badgeClass: 'bg-red-50 text-red-700 border-red-200',
    activeClass: 'bg-red-600 text-white border-red-600 shadow-sm',
  },
  2: {
    level: 2,
    nameEn: 'Basic',
    nameNe: 'आधारभूत',
    code: '2',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
    activeClass: 'bg-amber-600 text-white border-amber-600 shadow-sm',
  },
  3: {
    level: 3,
    nameEn: 'Proficient',
    nameNe: 'दक्ष',
    code: '3',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
    activeClass: 'bg-blue-600 text-white border-blue-600 shadow-sm',
  },
  4: {
    level: 4,
    nameEn: 'Advanced',
    nameNe: 'विशिष्ट',
    code: '4',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    activeClass: 'bg-emerald-600 text-white border-emerald-600 shadow-sm',
  },
};

export interface StudentCasSummary {
  studentId: string;
  assessedCount: number;
  totalScore: number;
  maxScore: number;
  percentage: number;
  gradeLetter: string;
  gradeRemarksEn: string;
  gradeRemarksNe: string;
  gpaPoint: number;
  remedialNeededCount: number;
  remedialCompletedCount: number;
}

/**
 * Calculates CAS score for a student given their assessment records and the school's grade bands.
 * Rule: Final score per item = remedial rating if present, else regular rating.
 * Remedial rating REPLACES original rating in calculations.
 */
export const calculateStudentCas = (
  assessments: AssessmentRecord[],
  gradeBands: GradeBand[]
): StudentCasSummary => {
  if (!assessments || assessments.length === 0) {
    return {
      studentId: '',
      assessedCount: 0,
      totalScore: 0,
      maxScore: 0,
      percentage: 0,
      gradeLetter: 'NG',
      gradeRemarksEn: 'Not Assessed',
      gradeRemarksNe: 'मूल्याङ्कन नगरिएको',
      gpaPoint: 0,
      remedialNeededCount: 0,
      remedialCompletedCount: 0,
    };
  }

  let totalScore = 0;
  let maxScore = 0;
  let remedialNeededCount = 0;
  let remedialCompletedCount = 0;

  for (const item of assessments) {
    // Determine effective rating: remedial replaces original
    const effectiveRating = item.remedialRating !== undefined ? item.remedialRating : item.rating;
    
    totalScore += effectiveRating;
    maxScore += 4; // Standard CDC CAS Primary max per indicator is 4

    // Check remedial tracking
    if (item.rating === 1 || item.rating === 2) {
      if (item.remedialRating !== undefined) {
        remedialCompletedCount++;
      } else {
        remedialNeededCount++;
      }
    }
  }

  const percentage = maxScore > 0 ? (totalScore / maxScore) * 100 : 0;
  const roundedPercentage = Math.round(percentage * 10) / 10;

  // Find grade band matching the percentage
  let matchedBand = gradeBands.find(
    (b) => roundedPercentage >= b.minPercent && roundedPercentage <= b.maxPercent
  );

  // Fallback if not precisely matched
  if (!matchedBand) {
    // Sort descending by minPercent
    const sorted = [...gradeBands].sort((a, b) => b.minPercent - a.minPercent);
    matchedBand = sorted.find((b) => roundedPercentage >= b.minPercent) || sorted[sorted.length - 1];
  }

  return {
    studentId: assessments[0]?.studentId || '',
    assessedCount: assessments.length,
    totalScore,
    maxScore,
    percentage: roundedPercentage,
    gradeLetter: matchedBand?.gradeLetter || 'NG',
    gradeRemarksEn: matchedBand?.remarksEn || 'Needs Improvement',
    gradeRemarksNe: matchedBand?.remarksNe || 'सुधार आवश्यक',
    gpaPoint: matchedBand?.gpaPoint || 0,
    remedialNeededCount,
    remedialCompletedCount,
  };
};
