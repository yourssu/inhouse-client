import assert from 'node:assert/strict';
import { test } from 'node:test';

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
