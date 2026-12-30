import type { DetailVariable, VariableTypeName } from '@/apis/mails/schema';
import type { VariableItem } from '@/components/TemplateEditorDialog/type';

export const isInterviewVariable = (type: VariableTypeName) =>
  type === 'INTERVIEW_TIME' || type === 'INTERVIEW_LOCATION';

export const isDefaultVariable = (type: VariableTypeName) =>
  type === 'APPLICANT' || type === 'PARTNAME' || isInterviewVariable(type);

export const toVariable = (detail: DetailVariable): VariableItem => ({
  id: detail.key.replace('var-', ''),
  name: detail.displayName,
  type: detail.type,
  isDefault: isDefaultVariable(detail.type),
  isDifferentPerPerson: detail.perRecipient,
  attributeKey: detail.attributeKey,
});

// 서버의 {{var-id}}를 편집기가 사용하는 변수 칩으로 변환한다.
export const parseBodyHtml = (html: string, variables: VariableItem[]) => {
  return html.replace(/{{var-([a-zA-Z0-9-]+)}}/g, (match, uuid) => {
    const variable = variables.find((v) => v.id === uuid);
    if (!variable) {
      return match;
    }
    return `<span data-type="inlineVariable" id="${variable.id}" label="${variable.name}" isDifferentPerPerson="${
      variable.isDifferentPerPerson ?? false
    }"></span>`;
  });
};

// subject·body(직렬화된 {{var-...}} 형식)에서 실제로 참조된 변수 키(var-uuid)를 추출한다.
// 서버가 "사용되지 않는 변수" 선언을 거절하므로 제출 시 variables를 이 집합으로 필터링한다.
export const extractUsedVariableKeys = (...texts: string[]): Set<string> => {
  const keys = new Set<string>();
  for (const text of texts) {
    text.replace(/{{(var-[a-zA-Z0-9-]+)}}/g, (_, key: string) => {
      keys.add(key);
      return _;
    });
  }
  return keys;
};

export const toDetailVariable = ({
  id,
  name,
  type,
  isDifferentPerPerson,
  attributeKey,
}: VariableItem): DetailVariable => ({
  key: `var-${id}`,
  displayName: name,
  type,
  perRecipient: isDifferentPerPerson ?? false,
  attributeKey,
});

export const serializeBodyHtml = (html: string) => {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  const variables = doc.body.querySelectorAll('span[data-type="inlineVariable"]');

  variables.forEach((variable) => {
    const id = variable.getAttribute('id');
    if (id) {
      variable.replaceWith(`{{var-${id}}}`);
    }
  });

  return doc.body.innerHTML;
};

// subject는 plain text에 {{var-...}}로 변수를 표현한다.
// tiptap이 내보낸 HTML에서 칩 span을 {{var-...}}로 되돌리고, textContent로 디코딩해 plain text로 직렬화한다.
export const serializeSubject = (html: string) => {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  doc.body.querySelectorAll('span[data-type="inlineVariable"]').forEach((variable) => {
    const id = variable.getAttribute('id');
    if (id) {
      variable.replaceWith(`{{var-${id}}}`);
    }
  });
  return doc.body.textContent ?? '';
};
