// Bikram Sambat (BS) & Nepal Standard Time (Asia/Kathmandu, UTC+5:45) Utilities for Asynex Siksha

export const nepaliNumerals = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];

export const toNepaliNumber = (val: number | string): string => {
  if (val === undefined || val === null) return '';
  const str = val.toString();
  return str
    .split('')
    .map((char) => {
      const digit = parseInt(char, 10);
      return isNaN(digit) ? char : nepaliNumerals[digit];
    })
    .join('');
};

export const bsMonthsEn = [
  'Baisakh', 'Jestha', 'Ashadh', 'Shrawan', 'Bhadra', 'Ashwin',
  'Kartik', 'Mangsir', 'Poush', 'Magh', 'Falgun', 'Chaitra',
];

export const bsMonthsNe = [
  'बैशाख', 'जेठ', 'असार', 'साउन', 'भदौ', 'असोज',
  'कात्तिक', 'मंसिर', 'पुस', 'माघ', 'फागुन', 'चैत',
];

/**
 * Verified Bikram Sambat (BS) month-day counts (Baisakh through Chaitra)
 * Anchor: 2075-01-01 BS = 2018-04-14 AD
 */
const BS_MONTH_DAYS: Record<number, number[]> = {
  2075: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30], // 2018-04-14 -> 2019-04-13 (365 days)
  2076: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30], // 2019-04-14 -> 2020-04-12 (365 days)
  2077: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31], // 2020-04-13 -> 2021-04-13 (366 days)
  2078: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30], // 2021-04-14 -> 2022-04-13 (365 days)
  2079: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30], // 2022-04-14 -> 2023-04-13 (365 days)
  2080: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30], // 2023-04-14 -> 2024-04-12 (365 days)
  2081: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30], // 2024-04-13 -> 2025-04-13 (366 days)
  2082: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30], // 2025-04-14 -> 2026-04-13 (365 days)
  2083: [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30], // 2026-04-14 -> 2027-04-13 (365 days)
  2084: [31, 31, 32, 31, 31, 30, 30, 30, 29, 30, 30, 30], // 2027-04-14 -> 2028-04-12 (365 days)
  2085: [31, 32, 31, 31, 31, 30, 30, 30, 29, 30, 30, 30], // 2028-04-13 -> 2029-04-12 (365 days)
};

// Anchor AD date in UTC midnight for 2075-01-01 BS = 2018-04-14 AD
const ANCHOR_BS_YEAR = 2075;
const ANCHOR_AD_UTC_MS = Date.UTC(2018, 3, 14); // Month is 0-indexed (3 = April)
const MS_PER_DAY = 86400000;

/**
 * Get current date and time components explicitly in Nepal Standard Time (Asia/Kathmandu, UTC+5:45).
 */
export const getNepalNowParts = (date: Date = new Date()): {
  year: number;
  month: number;
  day: number;
  hour24: number;
  minute: number;
  second: number;
} => {
  try {
    const fmt = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Kathmandu',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
    const parts = fmt.formatToParts(date);
    const get = (type: string) => parseInt(parts.find((p) => p.type === type)?.value || '0', 10);
    return {
      year: get('year'),
      month: get('month'),
      day: get('day'),
      hour24: get('hour') % 24,
      minute: get('minute'),
      second: get('second'),
    };
  } catch {
    // UTC+5:45 manual offset fallback
    const npt = new Date(date.getTime() + (5 * 60 + 45) * 60000);
    return {
      year: npt.getUTCFullYear(),
      month: npt.getUTCMonth() + 1,
      day: npt.getUTCDate(),
      hour24: npt.getUTCHours(),
      minute: npt.getUTCMinutes(),
      second: npt.getUTCSeconds(),
    };
  }
};

/**
 * Convert a Gregorian (AD) year, month (1-12), day (1-31) to Bikram Sambat (BS).
 */
export const adToBs = (adYear: number, adMonth: number, adDay: number): {
  year: number;
  month: number;
  day: number;
  formattedEn: string;
  formattedNe: string;
  isoBs: string;
} => {
  const targetUtcMs = Date.UTC(adYear, adMonth - 1, adDay);
  let remainingDays = Math.floor((targetUtcMs - ANCHOR_AD_UTC_MS) / MS_PER_DAY);

  let bsYear = ANCHOR_BS_YEAR;
  let bsMonth = 1;
  let bsDay = 1;

  if (remainingDays >= 0) {
    while (true) {
      const monthLengths = BS_MONTH_DAYS[bsYear] || [31, 31, 32, 31, 31, 30, 30, 30, 29, 30, 30, 30];
      const yearDays = monthLengths.reduce((sum, d) => sum + d, 0);
      if (remainingDays < yearDays) {
        for (let m = 0; m < 12; m++) {
          if (remainingDays < monthLengths[m]) {
            bsMonth = m + 1;
            bsDay = remainingDays + 1;
            break;
          }
          remainingDays -= monthLengths[m];
        }
        break;
      }
      remainingDays -= yearDays;
      bsYear++;
    }
  } else {
    // Dates earlier than 2075 BS (fallback estimate)
    const estDate = new Date(targetUtcMs + (56 * 365.25 + 258) * MS_PER_DAY);
    bsYear = estDate.getUTCFullYear();
    bsMonth = estDate.getUTCMonth() + 1;
    bsDay = estDate.getUTCDate();
  }

  const mm = String(bsMonth).padStart(2, '0');
  const dd = String(bsDay).padStart(2, '0');

  return {
    year: bsYear,
    month: bsMonth,
    day: bsDay,
    isoBs: `${bsYear}-${mm}-${dd}`,
    formattedEn: `${bsDay} ${bsMonthsEn[bsMonth - 1]} ${bsYear} BS`,
    formattedNe: `${toNepaliNumber(bsYear)} ${bsMonthsNe[bsMonth - 1]} ${toNepaliNumber(bsDay)} वि.सं.`,
  };
};

export const getCurrentBsDate = (): {
  year: number;
  month: number;
  day: number;
  isoBs: string;
  formattedEn: string;
  formattedNe: string;
} => {
  const npt = getNepalNowParts();
  return adToBs(npt.year, npt.month, npt.day);
};

export const getCurrentNepalTime = (lang: 'en' | 'ne' = 'en'): string => {
  const { hour24, minute } = getNepalNowParts();
  const minPad = String(minute).padStart(2, '0');
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;

  if (lang === 'ne') {
    const periodNe =
      hour24 < 4
        ? 'राति'
        : hour24 < 12
        ? 'बिहान'
        : hour24 < 17
        ? 'दिउँसो'
        : hour24 < 20
        ? 'साँझ'
        : 'राति';
    return `${toNepaliNumber(hour12)}:${toNepaliNumber(minPad)} ${periodNe}`;
  }

  const ampm = hour24 >= 12 ? 'PM' : 'AM';
  return `${hour12}:${minPad} ${ampm} NPT`;
};

export const formatDisplayDate = (dateStr: string, isBs: boolean = true, lang: 'en' | 'ne' = 'en'): string => {
  if (!dateStr) return '';

  if (isBs) {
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
    const date = new Date(dateStr);
    if (!isNaN(date.getTime())) {
      return date.toLocaleDateString(lang === 'ne' ? 'ne-NP' : 'en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    }
    return dateStr;
  }
};
