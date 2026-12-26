const ETHIOPIAN_EPOCH = 1723856;
const HIJRI_EPOCH = 1948440;

const MONTHS_AM = [
  "",
  "መስከረም", "ጥቅምት", "ኅዳር", "ታኅሣሥ",
  "ጥር", "የካቲት", "መጋቢት", "ሚያዝያ",
  "ግንቦት", "ሰኔ", "ሐምሌ", "ነሐሴ", "ጳጉሜ",
] as const;

const MONTHS_EN = [
  "",
  "Meskerem", "Tikimt", "Hidar", "Tahsas",
  "Tir", "Yekatit", "Megabit", "Miazia",
  "Ginbot", "Sene", "Hamle", "Nehase", "Pagume",
] as const;

export type Lang = "en" | "am";

export interface EthDate {
  year: number;
  month: number; // 1 (Meskerem) through 13 (Pagume)
  day: number;   // 1..30 for months 1..12; 1..5 (or 1..6 in leap year) for Pagume
}

export interface Holiday {
  name: string;
  nameAm: string;
  date: EthDate;
  estimated?: boolean;
}

export function isLeapYear(year: number): boolean {
  return ((year % 4) + 4) % 4 === 3;
}

export function daysInMonth(year: number, month: number): number {
  if (month < 1 || month > 13) return 0;
  if (month === 13) return isLeapYear(year) ? 6 : 5;
  return 30;
}

export function createEthDate(year: number, month: number, day: number): EthDate {
  if (month < 1 || month > 13) {
    throw new RangeError(`invalid Ethiopian date: month ${month} out of range`);
  }
  const maxDay = daysInMonth(year, month);
  if (day < 1 || day > maxDay) {
    throw new RangeError(`invalid Ethiopian date: day ${day} out of range for ${year}/${month}`);
  }
  return { year, month, day };
}

export function fromGregorian(year: number, month: number, day: number): EthDate {
  return jdnToEthiopian(gregorianToJDN(year, month, day));
}

export function fromDate(date: Date): EthDate {
  return fromGregorian(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate());
}

export function toGregorian(d: EthDate): { year: number; month: number; day: number } {
  return jdnToGregorian(ethiopianToJDN(d.year, d.month, d.day));
}

export function toDate(d: EthDate): Date {
  const { year, month, day } = toGregorian(d);
  return new Date(Date.UTC(year, month - 1, day));
}

export function addDays(d: EthDate, days: number): EthDate {
  return jdnToEthiopian(ethiopianToJDN(d.year, d.month, d.day) + days);
}

export function monthName(month: number, lang: Lang = "en"): string {
  if (month < 1 || month > 13) return "";
  return lang === "am" ? MONTHS_AM[month] : MONTHS_EN[month];
}

export function formatDate(d: EthDate, lang: Lang = "en"): string {
  const name = monthName(d.month, lang);
  if (!name) return `${String(d.year).padStart(4, "0")}-${String(d.month).padStart(2, "0")}-${String(d.day).padStart(2, "0")}`;
  return `${name} ${d.day}, ${d.year}`;
}

export function fasika(ethYear: number): EthDate {
  const gregYear = ethYear + 8;
  const a = gregYear % 4;
  const b = gregYear % 7;
  const c = gregYear % 19;
  const d = (19 * c + 15) % 30;
  const e = (2 * a + 4 * b - d + 34) % 7;
  const julMonth = Math.floor((d + e + 114) / 31);
  const julDay = ((d + e + 114) % 31) + 1;
  return jdnToEthiopian(julianToJDN(gregYear, julMonth, julDay));
}

export function holidays(year: number): Holiday[] {
  const gennaDay = ((year % 4) + 4) % 4 === 0 ? 28 : 29;
  const easter = fasika(year);

  const list: Holiday[] = [
    { name: "Enkutatash (New Year)", nameAm: "እንቁጣጣሽ", date: { year, month: 1, day: 1 } },
    { name: "Meskel", nameAm: "መስቀል", date: { year, month: 1, day: 17 } },
    { name: "Genna (Christmas)", nameAm: "ገና", date: { year, month: 4, day: gennaDay } },
    { name: "Timket (Epiphany)", nameAm: "ጥምቀት", date: { year, month: 5, day: 11 } },
    { name: "Adwa Victory Day", nameAm: "የአድዋ ድል በዓል", date: { year, month: 6, day: 23 } },
    { name: "Siklet (Good Friday)", nameAm: "ስቅለት", date: addDays(easter, -2) },
    { name: "Fasika (Easter)", nameAm: "ፋሲካ", date: easter },
    { name: "International Labour Day", nameAm: "የላብአደሮች ቀን", date: { year, month: 8, day: 23 } },
    { name: "Patriots' Victory Day", nameAm: "የአርበኞች ቀን", date: { year, month: 8, day: 27 } },
    { name: "Downfall of the Derg", nameAm: "ደርግ የወደቀበት ቀን", date: { year, month: 9, day: 20 } },
  ];

  const startJDN = ethiopianToJDN(year, 1, 1);
  const endJDN = ethiopianToJDN(year, 13, daysInMonth(year, 13));
  const approxHijri = Math.floor(((year - 614) * 365) / 354);

  const islamicEvents = [
    { name: "Mawlid", nameAm: "መውሊድ", month: 3, day: 12 },
    { name: "Eid al-Fitr", nameAm: "ኢድ አል ፈጥር", month: 10, day: 1 },
    { name: "Eid al-Adha (Arefa)", nameAm: "ኢድ አል አድሃ (ዓረፋ)", month: 12, day: 10 },
  ];

  for (let hYear = approxHijri - 1; hYear <= approxHijri + 2; hYear++) {
    if (hYear < 1) continue;
    for (const ev of islamicEvents) {
      const jdn = hijriToJDN(hYear, ev.month, ev.day);
      if (jdn >= startJDN && jdn <= endJDN) {
        list.push({
          name: ev.name,
          nameAm: ev.nameAm,
          date: jdnToEthiopian(jdn),
          estimated: true,
        });
      }
    }
  }

  list.sort((a, b) =>
    ethiopianToJDN(a.date.year, a.date.month, a.date.day) -
    ethiopianToJDN(b.date.year, b.date.month, b.date.day)
  );

  return list;
}

function ethiopianToJDN(year: number, month: number, day: number): number {
  return ETHIOPIAN_EPOCH + 365 + 365 * (year - 1) + Math.floor(year / 4) + 30 * month + day - 31;
}

function jdnToEthiopian(jdn: number): EthDate {
  const diff = jdn - ETHIOPIAN_EPOCH;
  const r = ((diff % 1461) + 1461) % 1461;
  const n = (r % 365) + 365 * Math.floor(r / 1460);
  const year = 4 * Math.floor(diff / 1461) + Math.floor(r / 365) - Math.floor(r / 1460);
  const month = Math.floor(n / 30) + 1;
  const day = (n % 30) + 1;
  return { year, month, day };
}

function gregorianToJDN(year: number, month: number, day: number): number {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
}

function jdnToGregorian(jdn: number): { year: number; month: number; day: number } {
  const a = jdn + 32044;
  const b = Math.floor((4 * a + 3) / 146097);
  const c = a - Math.floor((146097 * b) / 4);
  const d = Math.floor((4 * c + 3) / 1461);
  const e = c - Math.floor((1461 * d) / 4);
  const m = Math.floor((5 * e + 2) / 153);
  return {
    day: e - Math.floor((153 * m + 2) / 5) + 1,
    month: m + 3 - 12 * Math.floor(m / 10),
    year: 100 * b + d - 4800 + Math.floor(m / 10),
  };
}

function julianToJDN(year: number, month: number, day: number): number {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - 32083;
}

function hijriToJDN(year: number, month: number, day: number): number {
  return day + Math.floor((59 * (month - 1) + 1) / 2) + (year - 1) * 354 + Math.floor((3 + 11 * year) / 30) + HIJRI_EPOCH - 1;
}
