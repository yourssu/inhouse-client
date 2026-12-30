import type { ChangeEvent } from 'react';

import { DatePicker } from '@yourssu-inhouse/interior';
import { Fieldset } from '@yourssu-inhouse/interior';
import { Select } from '@yourssu-inhouse/interior';
import { TextField } from '@yourssu-inhouse/interior';
import { josa } from 'es-hangul';

import type { VariableItem } from '@/components/TemplateEditorDialog/type';

import { useVariableContext } from '@/routes/~_auth/~recruit/~mail/~new/components/VariableList/context';
import { isLinkValue } from '@/routes/~_auth/~recruit/~mail/~new/components/VariableList/type';

import { DateTimeField } from './DateTimeField';
import { TimeField } from './TimeField';

interface VariableFieldProps {
  disabled?: boolean;
  memberNames: string[];
  variable: VariableItem;
  variableKey: string;
}

export const VariableField = ({
  variable,
  memberNames,
  disabled,
  variableKey,
}: VariableFieldProps) => {
  const { variableValues, setVariableValue } = useVariableContext();
  const value = variableValues[variableKey];
  const selectedDate = value instanceof Date ? value : undefined;

  switch (variable.type) {
    case 'APPLICANT':
      return (
        <TextField
          disabled={disabled}
          label={variable.name}
          onChange={(e: ChangeEvent<HTMLInputElement>) =>
            setVariableValue(variableKey, e.target.value)
          }
          placeholder={variable.name}
          size="lg"
          value={typeof value === 'string' ? value : ''}
          variant="outline"
        />
      );
    case 'DATE':
      return (
        <Fieldset label={variable.name}>
          <DatePicker
            className="w-full"
            disabled={disabled}
            onChange={(date) => setVariableValue(variableKey, date)}
            size="lg"
            value={selectedDate}
            variant="outline"
          />
        </Fieldset>
      );
    case 'DATETIME':
      return (
        <Fieldset label={variable.name}>
          <DateTimeField
            disabled={disabled}
            label={variable.name}
            onChange={(next) => setVariableValue(variableKey, next)}
            value={selectedDate}
          />
        </Fieldset>
      );
    case 'LINK': {
      const linkValue = isLinkValue(value) ? value : {};
      return (
        <Fieldset label={variable.name}>
          <div className="flex flex-col gap-2">
            <TextField
              disabled={disabled}
              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                setVariableValue(variableKey, { ...linkValue, text: e.target.value })
              }
              placeholder="링크 텍스트를 입력해주세요 (선택)"
              size="lg"
              value={linkValue.text ?? ''}
              variant="outline"
            />
            <TextField
              disabled={disabled}
              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                setVariableValue(variableKey, { ...linkValue, url: e.target.value })
              }
              placeholder="URL을 입력해주세요"
              size="lg"
              value={linkValue.url ?? ''}
              variant="outline"
            />
          </div>
        </Fieldset>
      );
    }
    case 'PERSON':
      return (
        <Select
          className="w-full"
          disabled={disabled}
          items={memberNames}
          label={variable.name}
          onValueChange={(val) => setVariableValue(variableKey, val)}
          placeholder="멤버를 선택해주세요"
          size="lg"
          value={typeof value === 'string' ? value : ''}
          variant="outline"
        />
      );
    case 'TEXT':
      return (
        <TextField
          disabled={disabled}
          label={variable.name}
          onChange={(e: ChangeEvent<HTMLInputElement>) =>
            setVariableValue(variableKey, e.target.value)
          }
          placeholder={`${josa(variable.name, '을/를')} 입력해주세요`}
          size="lg"
          value={typeof value === 'string' ? value : ''}
          variant="outline"
        />
      );
    case 'TIME':
      return (
        <Fieldset label={variable.name}>
          <TimeField
            disabled={disabled}
            label={variable.name}
            onChange={(next) => setVariableValue(variableKey, next)}
            value={selectedDate}
          />
        </Fieldset>
      );
    default:
      return null;
  }
};
