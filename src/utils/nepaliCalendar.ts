// Bikram Sambat (BS) & Nepali Numeral Utilities for Asynex Siksha

export const nepaliNumerals = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];

export const toNepaliNumber = (val: number | string): string => {
  if (val === undefined || val === null) return '';
  const str = val.toString();
  return str.split('').map(char => {
    const digit = parseInt(char, 10);
    return isNaN(digit) ? char : nepaliNumerals[digit];
  }).join('');
};

export const bsMonthsEn = [
  'Baisakh', 'Jestha', 'Ashadh', 'Shrawan', 'Bhadra', 'Ashwin',
  'Kartik', 'Mangsir', 'Poush', 'Magh', 'Falgun', 'Chaitra'
];

export const bsMonthsNe = [
  'बैशाख', 'जेठ', 'असार', 'साउन', 'भदौ', 'असोज',
  'कात्तिक', 'मंसीर', 'पुस', 'माघ', 'फागुन', 'चैत'
];

// Reference conversion: AD 2024 roughly corresponds to BS 2081
// Current academic calendar in Nepal is 2081 BS
export const getCurrentBsDate = (): { year: number; month: number; day: number; formattedEn: string; formattedNe: string } => {
  // Approximate standard BS mapping
  const now = new Date();
  // Rough offset: BS is ~56 years, 8 months ahead of AD
  const bsYear = 2081;
  const bsMonth = 7; // Kartik
  const bsDay = Math.min(now.getDate(), 30);

  const formattedEn = `${bsDay} ${bsMonthsEn[bsMonth - 1]} ${bsYear} BS`;
  const formattedNe = `${toNepaliNumber(bsYear)} ${bsMonthsNe[bsMonth - 1]} ${toNepaliNumber(bsDay)} वि.सं.`;

  return {
    year: bsYear,
    month: bsMonth,
    day: bsDay,
    formattedEn,
    formattedNe,
  };
};

export const formatDisplayDate = (dateStr: string, isBs: boolean = true, lang: 'en' | 'ne' = 'en'): string => {
  if (!dateStr) return '';
  
  if (isBs) {
    // If it's already a BS string like "2081-07-03" or similar
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      const y = parseInt(parts[0], 10);
      const m = parseInt(parts[1], 10);
      const d = parseInt(parts[2], 10);
      const mName = lang === 'ne' ? bsMonthsNe[m - 1] || '' : bsMonthsEn[m - 1] || '';
      return lang === 'ne'
        ? `${toNepaliNumber(y)} ${mName} ${toNepaliNumber(d)}`
        : `${d} ${mName} ${y} BS`;
    }
    return lang === 'ne' ? toNepaliNumber(dateStr) : `${dateStr} BS`;
  } else {
    // AD
    const date = new Date(dateStr);
    if (!isNaN(date.getTime())) {
      return date.toLocaleDateString(lang === 'ne' ? 'ne-NP' : 'en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    }
    return dateStr;
  }
};
