import { addHours, format } from 'date-fns';

// 입력은 한국 표준시 기준이다. TIME만 입력할 때는 메일 API의 기준일을 사용한다.
const KST_OFFSET = 9;

export const createMailTime = (hour: number, minute: number, day = new Date(2000, 0, 1)) =>
  new Date(Date.UTC(day.getFullYear(), day.getMonth(), day.getDate(), hour - KST_OFFSET, minute));

// DatePicker는 브라우저의 로컬 달력 날짜를 받는다.
export const getCalendarDay = (value: Date) => {
  const kst = addHours(value, KST_OFFSET);
  return new Date(kst.getUTCFullYear(), kst.getUTCMonth(), kst.getUTCDate());
};

export const formatMailTime = (value: Date) =>
  addHours(value, KST_OFFSET).toISOString().slice(11, 16);

export const formatMailDateTime = (value: Date) =>
  `${format(getCalendarDay(value), 'yyyy년 MM월 dd일')} ${formatMailTime(value)}`;

export const combineMailDateTime = (day: Date, time: Date) => {
  const kst = addHours(time, KST_OFFSET);
  return createMailTime(kst.getUTCHours(), kst.getUTCMinutes(), day);
};
