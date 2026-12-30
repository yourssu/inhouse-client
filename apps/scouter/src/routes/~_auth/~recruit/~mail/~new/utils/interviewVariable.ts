import { groupBy, mapValues } from 'es-toolkit';

interface InterviewScheduleFields {
  applicantId: number;
  locationDetail?: null | string;
  locationType: string;
  startTime: string;
}

const seoulTime = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul',
  hourCycle: 'h23',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
});

export interface InterviewValues {
  INTERVIEW_LOCATION: string;
  INTERVIEW_TIME: string;
}

export type InterviewsByApplicant = Partial<Record<number, InterviewValues | null>>;

export const getInterviewValues = (schedules: InterviewScheduleFields[]): InterviewsByApplicant => {
  const byApplicant = groupBy(schedules, (schedule) => schedule.applicantId);

  return mapValues(byApplicant, (interviews) => {
    // 서버는 일정이 정확히 한 건인 지원자만 자동 입력할 수 있다.
    if (interviews.length !== 1) {
      return null;
    }
    const [{ startTime, locationType, locationDetail }] = interviews;
    return {
      INTERVIEW_TIME: seoulTime.format(new Date(startTime)),
      INTERVIEW_LOCATION:
        locationType === '동방' ? '학생회관 244호' : locationDetail?.trim() || locationType,
    };
  });
};
