import type { ApplicantTabStatusType, ApplicantType } from '@/apis/applicants/schema';

const documentStatusLabels = {
  WAITING: '심사 대기',
  IN_PROGRESS: '심사 중',
  PASSED: '서류 합격',
  FAILED: '서류 불합격',
} satisfies Record<NonNullable<ApplicantType['documentStatus']>, string>;

const assignmentStatusLabels = {
  PENDING: '심사 대기',
  PASSED: '과제 합격',
  FAILED: '과제 불합격',
} satisfies Record<NonNullable<ApplicantType['assignmentStatus']>, string>;

const interviewStatusLabels = {
  BEFORE: '면접 진행 전',
  WAITING: '심사 대기',
  IN_PROGRESS: '심사 중',
  PASSED: '면접 합격',
  FAILED: '면접 불합격',
} satisfies Record<NonNullable<ApplicantType['interviewStatus']>, string>;

const incubatingStatusLabels = {
  IN_PROGRESS: '진행 중',
  FAILED: '탈락',
} satisfies Record<NonNullable<ApplicantType['incubatingStatus']>, string>;

interface ApplicantTab {
  getStatus: (applicant: ApplicantType) => null | { label: string; value: ApplicantTabStatusType };
  name: string;
  statusLabels: Partial<Record<ApplicantTabStatusType, string>>;
}

export const applicantTabs: Record<
  'assignment' | 'document' | 'incubating' | 'interview',
  ApplicantTab
> = {
  document: {
    name: '서류',
    getStatus: ({ documentStatus }) =>
      documentStatus && {
        label: documentStatusLabels[documentStatus],
        value: documentStatus,
      },
    statusLabels: documentStatusLabels,
  },
  assignment: {
    name: '과제',
    getStatus: ({ assignmentStatus }) =>
      assignmentStatus && {
        label: assignmentStatusLabels[assignmentStatus],
        value: assignmentStatus,
      },
    statusLabels: assignmentStatusLabels,
  },
  interview: {
    name: '면접',
    getStatus: ({ interviewStatus }) =>
      interviewStatus && {
        label: interviewStatusLabels[interviewStatus],
        value: interviewStatus,
      },
    statusLabels: interviewStatusLabels,
  },
  incubating: {
    name: '인큐베이팅',
    getStatus: ({ incubatingStatus }) =>
      incubatingStatus && {
        label: incubatingStatusLabels[incubatingStatus],
        value: incubatingStatus,
      },
    statusLabels: incubatingStatusLabels,
  },
};

export type ApplicantTabNameType = keyof typeof applicantTabs;
