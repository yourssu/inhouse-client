import type { ApplicantType } from '@/apis/applicants/schema';

const documentStatusLabels = {
  WAITING: '평가 대기',
  IN_PROGRESS: '평가 중',
  PASSED: '합격',
  FAILED: '불합격',
} satisfies Record<ApplicantType['documentStatus'], string>;

const assignmentStatusLabels = {
  PENDING: '결과 대기',
  PASSED: '합격',
  FAILED: '불합격',
} satisfies Record<NonNullable<ApplicantType['assignmentStatus']>, string>;

const interviewStatusLabels = {
  BEFORE: '면접 진행 전',
  WAITING: '평가 대기',
  IN_PROGRESS: '평가 중',
  PASSED: '합격',
  FAILED: '불합격',
} satisfies Record<NonNullable<ApplicantType['interviewStatus']>, string>;

interface ApplicantTab {
  getStatusLabel: (applicant: ApplicantType) => null | string;
  name: string;
}

export const applicantTabs = {
  document: {
    name: '서류',
    getStatusLabel: ({ documentStatus }) => documentStatusLabels[documentStatus],
  },
  assignment: {
    name: '과제',
    getStatusLabel: ({ assignmentStatus }) =>
      assignmentStatus === null ? null : assignmentStatusLabels[assignmentStatus],
  },
  interview: {
    name: '면접',
    getStatusLabel: ({ interviewStatus }) =>
      interviewStatus === null ? null : interviewStatusLabels[interviewStatus],
  },
} as const satisfies Record<string, ApplicantTab>;

export type ApplicantTabNameType = keyof typeof applicantTabs;
