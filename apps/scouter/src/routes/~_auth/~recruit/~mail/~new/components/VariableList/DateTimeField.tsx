import { DatePicker } from '@yourssu-inhouse/interior';
import { useState } from 'react';

import {
  combineMailDateTime,
  getCalendarDay,
} from '@/components/TemplateEditorDialog/utils/mailTime';

import { TimeField, type TimeFieldProps } from './TimeField';

interface DateTimeDraft {
  day?: Date;
  time?: Date;
}

export const DateTimeField = ({ label, disabled, value, onChange }: TimeFieldProps) => {
  // 날짜와 시간이 모두 있어야 폼에 저장한다. 한쪽만 입력한 값은 이 필드에서만 보관한다.
  const [draft, setDraft] = useState<DateTimeDraft>({});
  const day = value ? getCalendarDay(value) : draft.day;
  const time = value ?? draft.time;

  const handleChange = (next: DateTimeDraft) => {
    if (next.day && next.time) {
      onChange(combineMailDateTime(next.day, next.time));
      return;
    }

    setDraft(next);
    if (value) {
      onChange(undefined);
    }
  };

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <DatePicker
        className="w-full"
        disabled={disabled}
        onChange={(day) => handleChange({ day, time })}
        size="lg"
        value={day ?? null}
        variant="outline"
      />
      <TimeField
        disabled={disabled}
        label={label}
        onChange={(time) => handleChange({ day, time })}
        value={time}
      />
    </div>
  );
};
