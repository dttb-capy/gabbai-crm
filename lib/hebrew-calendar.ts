import { HDate, months, HebrewCalendar, greg } from '@hebcal/core';

/**
 * Hebrew Calendar Utilities for Yahrzeit Management
 */

// Hebrew month names in English and Hebrew
export const HEBREW_MONTHS = [
  { value: 'Nisan', label: 'Nisan / ניסן' },
  { value: 'Iyyar', label: 'Iyyar / אייר' },
  { value: 'Sivan', label: 'Sivan / סיוון' },
  { value: 'Tamuz', label: 'Tamuz / תמוז' },
  { value: 'Av', label: 'Av / אב' },
  { value: 'Elul', label: 'Elul / אלול' },
  { value: 'Tishrei', label: 'Tishrei / תשרי' },
  { value: 'Cheshvan', label: 'Cheshvan / חשוון' },
  { value: 'Kislev', label: 'Kislev / כסלו' },
  { value: 'Tevet', label: 'Tevet / טבת' },
  { value: 'Shvat', label: 'Shvat / שבט' },
  { value: 'Adar', label: 'Adar / אדר' },
  { value: 'Adar2', label: 'Adar II / אדר ב׳' },
];

/**
 * Convert a Gregorian date to Hebrew date
 */
export function gregorianToHebrew(date: Date): {
  hebrewDate: HDate;
  displayString: string;
  hebrewString: string;
} {
  const hDate = new HDate(date);
  
  return {
    hebrewDate: hDate,
    displayString: hDate.toString(), // e.g., "15 Kislev 5784"
    hebrewString: hDate.renderGematriya(), // Hebrew letters
  };
}

/**
 * Convert a Hebrew date to Gregorian
 */
export function hebrewToGregorian(day: number, month: string, year: number): Date {
  const monthIndex = months.indexOf(month) + 1;
  const hDate = new HDate(day, monthIndex, year);
  return hDate.greg();
}

/**
 * Calculate the next yahrzeit date from a Hebrew death date
 */
export function calculateNextYahrzeit(deathDate: Date): {
  nextDate: Date;
  hebrewDate: string;
  daysUntil: number;
} {
  const hDeathDate = new HDate(deathDate);
  const today = new Date();
  const currentHebrewYear = new HDate(today).getFullYear();
  
  // Get the yahrzeit for this Hebrew year
  let yahrzeitThisYear = new HDate(
    hDeathDate.getDate(),
    hDeathDate.getMonth(),
    currentHebrewYear
  );
  
  // If it's already passed this year, calculate for next Hebrew year
  if (yahrzeitThisYear.greg() < today) {
    yahrzeitThisYear = new HDate(
      hDeathDate.getDate(),
      hDeathDate.getMonth(),
      currentHebrewYear + 1
    );
  }
  
  const nextDate = yahrzeitThisYear.greg();
  const daysUntil = Math.ceil((nextDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  
  return {
    nextDate,
    hebrewDate: yahrzeitThisYear.toString(),
    daysUntil,
  };
}

/**
 * Get upcoming yahrzeits in the next N days
 */
export function getUpcomingYahrzeits(yahrzeits: any[], days: number = 30): any[] {
  const today = new Date();
  const futureDate = new Date();
  futureDate.setDate(today.getDate() + days);
  
  return yahrzeits.filter(yahrzeit => {
    const nextObservance = new Date(yahrzeit.nextObservance);
    return nextObservance >= today && nextObservance <= futureDate;
  }).sort((a, b) => {
    return new Date(a.nextObservance).getTime() - new Date(b.nextObservance).getTime();
  });
}

/**
 * Format Hebrew date for display
 */
export function formatHebrewDate(date: Date, includeYear: boolean = true): string {
  const hDate = new HDate(date);
  const day = hDate.getDate();
  const month = hDate.getMonthName();
  const year = hDate.getFullYear();
  
  if (includeYear) {
    return `${day} ${month} ${year}`;
  }
  return `${day} ${month}`;
}

/**
 * Get Hebrew date components for a form
 */
export function getHebrewDateComponents(date: Date): {
  day: number;
  month: string;
  year: number;
} {
  const hDate = new HDate(date);
  return {
    day: hDate.getDate(),
    month: hDate.getMonthName(),
    year: hDate.getFullYear(),
  };
}

/**
 * Check if a year is a Hebrew leap year
 */
export function isHebrewLeapYear(year: number): boolean {
  return HebrewCalendar.isLeapYear(year);
}

/**
 * Get days in a Hebrew month
 */
export function getDaysInHebrewMonth(month: string, year: number): number {
  const monthIndex = months.indexOf(month) + 1;
  return HebrewCalendar.daysInMonth(monthIndex, year);
}

/**
 * Convert Hebrew year to Gregorian year range
 */
export function hebrewYearToGregorianRange(hebrewYear: number): {
  start: Date;
  end: Date;
} {
  const startOfYear = new HDate(1, months.TISHREI, hebrewYear);
  const endOfYear = new HDate(29, months.ELUL, hebrewYear);
  
  return {
    start: startOfYear.greg(),
    end: endOfYear.greg(),
  };
}

/**
 * Format yahrzeit notification message
 */
export function formatYahrzeitNotification(yahrzeit: any): string {
  const daysUntil = Math.ceil(
    (new Date(yahrzeit.nextObservance).getTime() - new Date().getTime()) / 
    (1000 * 60 * 60 * 24)
  );
  
  if (daysUntil === 0) {
    return `Today is the yahrzeit of ${yahrzeit.deceasedName}`;
  } else if (daysUntil === 1) {
    return `Tomorrow is the yahrzeit of ${yahrzeit.deceasedName}`;
  } else if (daysUntil <= 7) {
    return `The yahrzeit of ${yahrzeit.deceasedName} is in ${daysUntil} days`;
  } else {
    const date = new Date(yahrzeit.nextObservance);
    return `The yahrzeit of ${yahrzeit.deceasedName} is on ${date.toLocaleDateString()}`;
  }
}