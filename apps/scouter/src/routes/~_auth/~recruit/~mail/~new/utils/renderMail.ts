import { format } from 'date-fns';

import type { VariableItem } from '@/components/TemplateEditorDialog/type';
import type { InterviewValues } from '@/routes/~_auth/~recruit/~mail/~new/utils/interviewVariable';

import { formatMailTime, getCalendarDay } from '@/components/TemplateEditorDialog/utils/mailTime';
import { parseBodyHtml } from '@/components/TemplateEditorDialog/utils/variable';
import {
  isLinkValue,
  type VariableValueType,
} from '@/routes/~_auth/~recruit/~mail/~new/components/VariableList/type';

interface RenderOptions {
  interview?: InterviewValues | null;
  partName?: string;
  recipientName?: string;
}

const getVariableValue = (
  variable: VariableItem,
  variableValues: Record<string, VariableValueType>,
  options: RenderOptions,
) => {
  if (variable.type === 'APPLICANT') {
    return options.recipientName;
  }
  if (variable.type === 'PARTNAME') {
    return options.partName;
  }
  if (variable.type === 'INTERVIEW_TIME' || variable.type === 'INTERVIEW_LOCATION') {
    return options.interview?.[variable.type];
  }

  const key =
    variable.isDifferentPerPerson && options.recipientName
      ? `${variable.id}_${options.recipientName}`
      : variable.id;
  const value = variableValues[key];
  if (!(value instanceof Date)) {
    return value;
  }
  if (variable.type === 'TIME') {
    return formatMailTime(value);
  }
  if (variable.type === 'DATETIME') {
    return `${format(getCalendarDay(value), 'yyyy년 MM월 dd일')} ${formatMailTime(value)}`;
  }
  return format(value, 'yyyy년 MM월 dd일');
};

export const renderSubject = (
  subject: string,
  variables: VariableItem[],
  variableValues: Record<string, VariableValueType>,
  options: RenderOptions = {},
) => {
  return subject.replace(/{{var-([a-zA-Z0-9-]+)}}/g, (match, id) => {
    const variable = variables.find((v) => v.id === id);
    if (!variable) {
      return match;
    }

    const value = getVariableValue(variable, variableValues, options);
    return typeof value === 'string' ? value : value?.url || match;
  });
};

// 미리보기에서 subject의 {{var-...}}를 본문과 동일한 변수 칩 HTML로 렌더링한다.
// 해결된 값은 값으로, 미설정 변수는 "채우기: 이름" 칩으로 표시한다.
export const renderSubjectHtml = (
  subject: string,
  variables: VariableItem[],
  variableValues: Record<string, VariableValueType>,
  options: RenderOptions = {},
) => {
  return renderBodyHtml(parseBodyHtml(subject, variables), variables, variableValues, options);
};

export const renderBodyHtml = (
  html: string,
  variables: VariableItem[],
  variableValues: Record<string, VariableValueType>,
  options: RenderOptions = {},
) => {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  const variableSpans = doc.body.querySelectorAll('span[data-type="inlineVariable"]');

  variableSpans.forEach((span) => {
    const id = span.getAttribute('id');
    const variable = variables.find((v) => v.id === id);
    const displayName = variable?.name ?? span.getAttribute('label') ?? '알 수 없는 변수';

    const value = variable && getVariableValue(variable, variableValues, options);
    if (variable?.type === 'LINK' && isLinkValue(value) && value.url) {
      const a = doc.createElement('a');
      a.href = value.url.startsWith('http') ? value.url : `https://${value.url}`;
      a.target = '_blank';
      a.rel = 'noreferrer noopener';
      a.style.color = '#3182F6';
      a.style.textDecoration = 'underline';
      a.style.wordBreak = 'break-all';
      a.textContent = value.text || value.url;
      span.replaceWith(a);
      return;
    }

    if (!value || typeof value !== 'string') {
      const chip = doc.createElement('span');
      const isDifferent =
        variable?.isDifferentPerPerson ?? span.getAttribute('isDifferentPerPerson') === 'true';
      chip.className = `inline-flex items-center px-1.5 rounded-md ${
        isDifferent ? 'bg-teal50 text-teal600' : 'bg-violetOpacity50 text-violet600'
      } font-medium mx-0.5 text-sm cursor-pointer hover:opacity-80 transition-opacity`;
      chip.setAttribute('data-type', 'inlineVariable');
      if (variable?.type) {
        chip.setAttribute('data-variable-type', variable.type);
      }
      chip.textContent = `채우기: ${displayName}`;
      span.replaceWith(chip);
      return;
    }

    span.replaceWith(value);
  });

  doc.body.querySelectorAll('div').forEach((div) => {
    if (!div.hasChildNodes() || div.innerHTML.trim() === '') {
      div.appendChild(doc.createElement('br'));
    }
  });

  return doc.body.innerHTML;
};
