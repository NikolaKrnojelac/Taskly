export type CalendarDay = { date: Date; inMonth: boolean };
export type MonthInfo = { year: number; month: number };

export function getMonthWeeks(year: number, month: number): CalendarDay[][] {
  const first = new Date(year, month, 1);
  const offset = (first.getDay() + 6) % 7; // ponedeljak = 0

  const days: CalendarDay[] = Array.from({ length: 42 }, (_, i) => {
    const date = new Date(year, month, 1 - offset + i);
    return { date, inMonth: date.getMonth() === month };
  });

  const weeks: CalendarDay[][] = [];
  for (let i = 0; i < 42; i += 7) weeks.push(days.slice(i, i + 7));
  return weeks.filter((week) => week.some((day) => day.inMonth));
}

export function getMonthRange(
  reference: Date,
  before: number,
  after: number,
): MonthInfo[] {
  return Array.from({ length: before + after + 1 }, (_, i) => {
    const d = new Date(
      reference.getFullYear(),
      reference.getMonth() - before + i,
      1,
    );
    return { year: d.getFullYear(), month: d.getMonth() };
  });
}
