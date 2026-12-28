import { useSuspenseQueries, useSuspenseQuery } from '@tanstack/react-query';
import { linkOptions } from '@tanstack/react-router';

import type { ApplicantDocumentEvaluationsResponseType } from '@/apis/documents/schema';

import { applicantsOption } from '@/apis/applicants/query';
import { getApplicantDocumentsEvaluationsOption } from '@/apis/documents/query';
import { semestersNowOption } from '@/apis/semesters/query';
import { ApplicantNavigator } from '@/routes/~_auth/~recruit/~applicants/~$applicantId/~eval/components/ApplicantNavigator';

interface DocumentApplicantNavigatorProps {
  partId: number;
  selectedApplicantId: number;
}

export const DocumentApplicantNavigator = ({
  partId,
  selectedApplicantId,
}: DocumentApplicantNavigatorProps) => {
  const semester = useSuspenseQuery(semestersNowOption());
  const { data: applicants } = useSuspenseQuery(
    applicantsOption({ partId, semesterId: semester.data.semesterId }),
  );
  const completions = useSuspenseQueries({
    queries: applicants.map((applicant) => ({
      ...getApplicantDocumentsEvaluationsOption(applicant.applicantId),
      select: (evaluation: ApplicantDocumentEvaluationsResponseType) =>
        evaluation.submittedAt != null,
    })),
  });

  return (
    <ApplicantNavigator
      items={applicants.map((applicant, index) => ({
        id: applicant.applicantId,
        name: applicant.name,
        isCurrent: applicant.applicantId === selectedApplicantId,
        isCompleted: completions[index]?.data === true,
        linkOptions: linkOptions({
          to: '/recruit/applicants/$applicantId/eval/document',
          params: { applicantId: String(applicant.applicantId) },
          search: undefined,
        }),
      }))}
    />
  );
};
