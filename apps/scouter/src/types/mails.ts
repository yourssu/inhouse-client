import { objectValues } from '@yourssu-inhouse/inhouse-utils/object';

import type { MailReservationStatusType, VariableTypeName } from '@/apis/mails/schema';

export const mailStatusNameMap = {
  SCHEDULED: '예약됨',
  SENDING: '발송 중',
  SENT: '발송 완료',
  PENDING_SEND: '발송 실패',
} as const satisfies Record<MailReservationStatusType, string>;

export const mailStatusNames = objectValues(mailStatusNameMap);
export type MailStatusNameType = (typeof mailStatusNames)[number];

export const variableTypeNameKo = {
  TEXT: '텍스트',
  PERSON: '사람',
  DATE: '날짜',
  TIME: '시간',
  DATETIME: '날짜 및 시간',
  LINK: '링크',
  APPLICANT: '사람/지원자',
  PARTNAME: '텍스트/파트명',
  INTERVIEW_TIME: '면접 일시',
  INTERVIEW_LOCATION: '면접 장소',
} as const satisfies Record<VariableTypeName, string>;
