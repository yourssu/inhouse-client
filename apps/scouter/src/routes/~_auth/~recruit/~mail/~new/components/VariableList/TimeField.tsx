import { WheelPicker, WheelPickerWrapper } from '@ncdai/react-wheel-picker';
import { Button, DatePicker, Popover } from '@yourssu-inhouse/interior';
import { type ChangeEvent, useRef, useState } from 'react';
import { MdAccessTime } from 'react-icons/md';

import {
  combineMailDateTime,
  createMailTime,
  formatMailTime,
  getCalendarDay,
} from '@/components/TemplateEditorDialog/utils/mailTime';

interface TimeFieldProps {
  disabled?: boolean;
  label: string;
  onChange: (value: Date | undefined) => void;
  value?: Date;
}

export const TimeField = ({ label, disabled, value, onChange }: TimeFieldProps) => {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const formatted = value ? formatMailTime(value) : '';

  const handleCloseOutside = () => {
    if (document.activeElement === document.body) {
      triggerRef.current?.focus({ preventScroll: true });
    }
  };

  return (
    <Popover>
      <Popover.Trigger>
        <button
          aria-label={`${label} 시간 선택 ${formatted}`}
          className="border-grey200 focus-visible:border-violet500 data-[state=open]:border-violet500 text-15 flex h-10 w-full items-center justify-between rounded-lg border px-3"
          disabled={disabled}
          ref={triggerRef}
          type="button"
        >
          {formatted || <span className="text-neutralDisabled">시:분</span>}
          <MdAccessTime size={18} />
        </button>
      </Popover.Trigger>
      <Popover.Content
        align="end"
        aria-label="시간 선택"
        className="flex max-h-[calc(var(--radix-popover-content-available-height)-8px)] w-62 flex-col overflow-y-auto"
        onCloseWithOutside={handleCloseOutside}
      >
        <TimeSelection initialValue={formatted} onApply={onChange} />
      </Popover.Content>
    </Popover>
  );
};

interface DateTimeDraft {
  day?: Date;
  time?: Date;
}

export const DateTimeField = ({ value, onChange, ...props }: TimeFieldProps) => {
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
        disabled={props.disabled}
        onChange={(day) => handleChange({ day, time })}
        size="lg"
        value={day ?? null}
        variant="outline"
      />
      <TimeField {...props} onChange={(time) => handleChange({ day, time })} value={time} />
    </div>
  );
};

const createTimeOptions = (limit: number) => {
  const values = Array.from({ length: limit }, (_, index) => {
    const value = String(index).padStart(2, '0');
    return { label: value, value };
  });

  // 미입력 상태와 00을 구분하고, 값을 고른 뒤에는 숫자만 순환한다.
  return { limit, values, withPlaceholder: [{ label: '–', value: '' }, ...values] };
};

const hours = createTimeOptions(24);
const minutes = createTimeOptions(60);

interface TimeSelectionProps {
  initialValue: string;
  onApply: (time?: Date) => void;
}

const TimeSelection = ({ initialValue, onApply }: TimeSelectionProps) => {
  // 확인하기 전까지는 선택기 안에서만 편집한다. Esc로 닫으면 기존 값이 유지된다.
  const [initialHour, initialMinute = ''] = initialValue.split(':');
  const [hour, setHour] = useState(initialHour);
  const [minute, setMinute] = useState(initialMinute);
  const isHourInvalid = Number(hour) >= hours.limit;
  const isMinuteInvalid = Number(minute) >= minutes.limit;
  const canApply = hour !== '' && minute !== '' && !isHourInvalid && !isMinuteInvalid;

  return (
    <form className="text-neutral flex min-h-0 flex-col">
      <div className="flex items-center justify-between">
        <strong className="text-15">시간 선택</strong>
        <span className="text-neutralMuted text-xs">24시간제</span>
      </div>
      <div className="my-2 flex min-h-26 gap-1">
        <TimeColumn
          isInvalid={isHourInvalid}
          label="시"
          onChange={setHour}
          options={hours}
          value={hour}
        />
        <span className="mt-7 font-bold">:</span>
        <TimeColumn
          isInvalid={isMinuteInvalid}
          label="분"
          onChange={setMinute}
          options={minutes}
          value={minute}
        />
      </div>
      <div className="flex justify-end gap-2">
        <Popover.Closeable asChild>
          <Button
            className="min-w-15"
            onClick={() => onApply()}
            size="md"
            type="button"
            variant="secondary"
          >
            초기화
          </Button>
        </Popover.Closeable>
        <Popover.Closeable asChild>
          <Button
            className="min-w-15"
            disabled={!canApply}
            onClick={(event) => {
              event.preventDefault();
              onApply(createMailTime(Number(hour), Number(minute)));
            }}
            size="md"
            type="submit"
            variant="primary"
          >
            확인
          </Button>
        </Popover.Closeable>
      </div>
    </form>
  );
};

interface TimeColumnProps {
  isInvalid: boolean;
  label: '분' | '시';
  onChange: (value: string) => void;
  options: ReturnType<typeof createTimeOptions>;
  value: string;
}

const TimeColumn = ({ label, options, value, onChange, isInvalid }: TimeColumnProps) => {
  const selected = value && !isInvalid ? value.padStart(2, '0') : '';

  const handleInput = (event: ChangeEvent<HTMLInputElement>) => {
    const next = event.target.value;
    if (/^\d{0,2}$/.test(next)) {
      onChange(next);
    }
  };

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-3">
      <label className="text-neutralMuted flex flex-col gap-1 text-xs">
        {label}
        <input
          aria-invalid={isInvalid}
          className="border-grey200 focus:border-violet500 aria-invalid:border-red600 h-9.5 w-full rounded-lg border text-center text-xl font-bold outline-none"
          inputMode="numeric"
          maxLength={2}
          onChange={handleInput}
          onFocus={(event) => event.target.select()}
          placeholder="00"
          value={value}
        />
      </label>
      <WheelPickerWrapper className="border-grey200 focus-within:border-violet500 h-36 items-center! rounded-lg border px-1 [&_li]:before:hidden!">
        <WheelPicker
          classNames={{
            highlightItem: 'text-violet500 dark:text-violet800 text-sm font-semibold',
            highlightWrapper: 'bg-violet50 rounded-lg',
            optionItem: 'font-semibold',
          }}
          infinite
          onValueChange={onChange}
          optionItemHeight={26}
          options={selected ? options.values : options.withPlaceholder}
          scrollSensitivity={64}
          value={selected}
          visibleCount={120}
        />
      </WheelPickerWrapper>
    </div>
  );
};
