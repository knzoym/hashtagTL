import { Event } from '@/types';

/**
 * イベントから年を取得
 */
export const getEventYear = (event: Event): number => {
  return event.date_year;
};

/**
 * イベントの完全な日付を取得
 */
export const getEventDate = (event: Event): Date => {
  return new Date(
    event.date_year, 
    (event.date_month || 1) - 1, 
    event.date_day || 1
  );
};

/**
 * イベントを日付順にソート
 */
export const sortEventsByDate = (events: Event[]): Event[] => {
  return [...events].sort((a, b) => {
    const aDate = getEventDate(a);
    const bDate = getEventDate(b);
    return aDate.getTime() - bDate.getTime();
  });
};

/**
 * イベント群から日付範囲を計算
 */
export const getDateRangeForEvents = (events: Event[]): { min: number; max: number } => {
  if (events.length === 0) return { min: 2020, max: 2024 };

  const years = events.map(event => event.date_year);
  return {
    min: Math.min(...years),
    max: Math.max(...years)
  };
};

/**
 * 日付精度に応じた表示文字列を生成
 */
export const formatEventDate = (event: Event): string => {
  if (event.date_display) {
    return event.date_display;
  }

  const { date_year, date_month, date_day, date_precision } = event;

  switch (date_precision) {
    case 'year':
      return date_year < 0 ? `紀元前${Math.abs(date_year)}年` : `${date_year}年`;
    case 'month':
      return `${date_year}年${date_month}月`;
    case 'day':
      return `${date_year}年${date_month}月${date_day}日`;
    default:
      return `${date_year}年頃`;
  }
};

/**
 * 2つの日付間の年数差を計算
 */
export const getYearsDifference = (event1: Event, event2: Event): number => {
  return Math.abs(event1.date_year - event2.date_year);
};

/**
 * 指定した年範囲内のイベントをフィルター
 */
export const filterEventsByYearRange = (
  events: Event[], 
  startYear: number, 
  endYear: number
): Event[] => {
  return events.filter(event => 
    event.date_year >= startYear && event.date_year <= endYear
  );
};

/**
 * 年代区分（世紀、千年紀など）を取得
 */
export const getEra = (year: number): string => {
  if (year < 0) {
    const century = Math.ceil(Math.abs(year) / 100);
    return `紀元前${century}世紀`;
  } else if (year === 0) {
    return '紀元年';
  } else {
    const century = Math.ceil(year / 100);
    return `${century}世紀`;
  }
};