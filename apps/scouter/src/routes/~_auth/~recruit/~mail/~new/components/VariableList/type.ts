import type { VariableTypeName } from '@/apis/mails/schema';

export type LinkVariableValue = { text?: string; url?: string };

export type VariableValueType = Date | LinkVariableValue | string | undefined;

export const isLinkValue = (val: VariableValueType): val is LinkVariableValue =>
  val != null && typeof val === 'object' && !(val instanceof Date);

export const variableTabs = [
  '전체',
  '사람',
  '날짜',
  '시간',
  '날짜 및 시간',
  '링크',
  '텍스트',
] as const;
export type VariableTab = (typeof variableTabs)[number];

export const tabTypeMap = {
  전체: null,
  사람: ['PERSON', 'APPLICANT'],
  텍스트: ['TEXT', 'PARTNAME'],
  날짜: ['DATE'],
  시간: ['TIME'],
  '날짜 및 시간': ['DATETIME'],
  링크: ['LINK'],
} as const satisfies Record<VariableTab, null | VariableTypeName[]>;
