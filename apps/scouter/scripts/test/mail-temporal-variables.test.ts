import assert from 'node:assert/strict';
import { test } from 'node:test';

import { getInterviewValues } from '../../src/components/TemplateEditorDialog/utils/interviewVariable';
import {
  combineMailDateTime,
  createMailTime,
  formatMailTime,
  getCalendarDay,
} from '../../src/components/TemplateEditorDialog/utils/mailTime';

test('시간을 먼저 입력하거나 달력 날짜를 바꿔도 서울 시각을 유지한다', () => {
  const midnight = createMailTime(0, 0);
  assert.equal(midnight.toISOString(), '1999-12-31T15:00:00.000Z');
  assert.equal(formatMailTime(midnight), '00:00');
  const day = new Date(2028, 1, 29);
  const selected = combineMailDateTime(day, midnight);
  assert.deepEqual(selected, createMailTime(0, 0, day));
  assert.deepEqual(getCalendarDay(selected), day);
  assert.equal(selected.toISOString(), '2028-02-28T15:00:00.000Z');
  assert.equal(formatMailTime(createMailTime(23, 59, day)), '23:59');
});

test('면접 자동 입력은 서울 시각과 장소를 수신자별로 구분하고 중복 일정을 제외한다', () => {
  const schedule = {
    id: 1,
    applicantId: 1,
    name: '지원자',
    part: 'PM',
    startTime: '2027-01-01T15:30:00Z',
    endTime: '2027-01-01T16:00:00Z',
    locationType: '동방',
  } as const;
  const values = getInterviewValues([
    schedule,
    { ...schedule, applicantId: 2, locationType: '강의실', locationDetail: '진리관 404호' },
    { ...schedule, applicantId: 3, locationType: '비대면', locationDetail: ' ' },
    { ...schedule, applicantId: 4 },
    { ...schedule, applicantId: 4 },
  ]);
  assert.equal(values[1]?.INTERVIEW_TIME, '2027. 01. 02. 00:30');
  assert.equal(values[1]?.INTERVIEW_LOCATION, '학생회관 244호');
  assert.equal(values[2]?.INTERVIEW_LOCATION, '진리관 404호');
  assert.equal(values[3]?.INTERVIEW_LOCATION, '비대면');
  assert.equal(values[4], null);
  assert.equal(values[5], undefined);
});
