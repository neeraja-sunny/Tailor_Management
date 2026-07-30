import { Request } from "express";

export type RevenuePeriod = "daily" | "weekly" | "monthly" | "yearly";

const isValidDateString = (value: unknown): value is string =>
  typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);

const isValidWeekString = (value: unknown): value is string =>
  typeof value === "string" && /^\d{4}-W\d{2}$/.test(value);

const isValidMonthString = (value: unknown): value is string =>
  typeof value === "string" && /^\d{4}-\d{2}$/.test(value);

const isValidYearString = (value: unknown): value is string =>
  typeof value === "string" && /^\d{4}$/.test(value);

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

const indiaDateString = (date = new Date()) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);

const indiaMidnight = (year: number, month: number, day: number) =>
  new Date(Date.UTC(year, month - 1, day) - IST_OFFSET_MS);

const startOfToday = () => {
  const [year, month, day] = indiaDateString().split("-").map(Number);
  return indiaMidnight(year, month, day);
};

const getISOWeekValue = (date: Date) => {
  const day = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  day.setUTCDate(day.getUTCDate() + 4 - (day.getUTCDay() || 7));
  const yearStart = new Date(Date.UTC(day.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((day.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${day.getUTCFullYear()}-W${String(week).padStart(2, "0")}`;
};

export const getRevenueDateRange = (period: unknown, query: Request["query"]) => {
  const selectedPeriod: RevenuePeriod =
    period === "weekly" || period === "monthly" || period === "yearly" ? period : "daily";

  if (selectedPeriod === "daily") {
    const selectedDate = isValidDateString(query.date)
      ? query.date
      : indiaDateString();
    const [year, month, day] = selectedDate.split("-").map(Number);
    const start = indiaMidnight(year, month, day);
    const end = new Date(start.getTime() + 86400000);
    return { period: selectedPeriod, selectedValue: selectedDate, start, end };
  }

  if (selectedPeriod === "weekly") {
    const selectedWeek = isValidWeekString(query.week)
      ? query.week
      : getISOWeekValue(new Date(`${indiaDateString()}T12:00:00.000Z`));
    const [year, week] = selectedWeek.split("-W").map(Number);
    const firstThursday = new Date(Date.UTC(year, 0, 4));
    const firstMonday = new Date(firstThursday);
    firstMonday.setUTCDate(firstThursday.getUTCDate() - ((firstThursday.getUTCDay() || 7) - 1));
    firstMonday.setUTCDate(firstMonday.getUTCDate() + (week - 1) * 7);
    const start = indiaMidnight(firstMonday.getUTCFullYear(), firstMonday.getUTCMonth() + 1, firstMonday.getUTCDate());
    const end = new Date(start.getTime() + 7 * 86400000);
    return { period: selectedPeriod, selectedValue: selectedWeek, start, end };
  }

  if (selectedPeriod === "monthly") {
    const selectedMonth = isValidMonthString(query.month)
      ? query.month
      : indiaDateString().slice(0, 7);
    const [year, month] = selectedMonth.split("-").map(Number);
    const start = indiaMidnight(year, month, 1);
    const end = month === 12 ? indiaMidnight(year + 1, 1, 1) : indiaMidnight(year, month + 1, 1);
    return { period: selectedPeriod, selectedValue: selectedMonth, start, end };
  }

  const selectedYear = isValidYearString(query.year)
    ? query.year
    : indiaDateString().slice(0, 4);
  const year = Number(selectedYear);
  const start = indiaMidnight(year, 1, 1);
  const end = indiaMidnight(year + 1, 1, 1);
  return { period: selectedPeriod, selectedValue: selectedYear, start, end };
};
