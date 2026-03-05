// 음력 → 양력 변환 (korean-lunar-calendar 패키지 사용)

export function lunarToSolar(
  lunarYear: number,
  lunarMonth: number,
  lunarDay: number
): { year: number; month: number; day: number } | null {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const KoreanLunarCalendar = require('korean-lunar-calendar');
    const calendar = new KoreanLunarCalendar();
    calendar.setLunarDate(lunarYear, lunarMonth, lunarDay, false);
    const solar = calendar.getSolarCalendar();
    return { year: solar.year, month: solar.month, day: solar.day };
  } catch {
    return null;
  }
}
