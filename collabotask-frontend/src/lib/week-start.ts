type FirstDay = { firstDay: number };
type WithWeekInfo = Intl.Locale & {
  getWeekInfo?: () => FirstDay;
  weekInfo?: FirstDay;
};

// ADR-041 §10: the week starts where the locale says, Monday where the browser can't say (Firefox).
// Intl counts 1 = Monday … 7 = Sunday; react-day-picker counts 0 = Sunday, so the result is `firstDay % 7`.
export function weekStart(locale: string): 0 | 1 | 2 | 3 | 4 | 5 | 6 {
  const l = new Intl.Locale(locale) as WithWeekInfo;
  // getWeekInfo() is Chrome's, the weekInfo property Safari's.
  const firstDay = (l.getWeekInfo?.() ?? l.weekInfo)?.firstDay;
  return firstDay === undefined
    ? 1
    : ((firstDay % 7) as 0 | 1 | 2 | 3 | 4 | 5 | 6);
}
