import { useSuspenseQueries, useSuspenseQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { Divider } from '@yourssu-inhouse/interior';
import clsx from 'clsx';

import type { ApplicantType } from '@/apis/applicants/schema';
import type { ApplicantDocumentEvaluationsResponseType } from '@/apis/documents/schema';
import type { AssignedQuestions } from '@/apis/interviews/questions/schema';

import { applicantsOption } from '@/apis/applicants/query';
import { getApplicantDocumentsEvaluationsOption } from '@/apis/documents/query';
import { assignedQuestionsOption } from '@/apis/interviews/questions/query';
import { semestersNowOption } from '@/apis/semesters/query';
import { Paper } from '@/components/Paper';
import { isQuestionnaireAccessAllowed } from '@/types/applicants';

interface ApplicantNavigatorProps {
  currentApplicant: ApplicantType;
  mode: 'document' | 'questionnaire';
}

export const ApplicantNavigator = ({ currentApplicant, mode }: ApplicantNavigatorProps) => {
  const isDocument = mode === 'document';
  const semester = useSuspenseQuery(semestersNowOption());
  const applicants = useSuspenseQuery(
    applicantsOption({ partId: currentApplicant.partId, semesterId: semester.data.semesterId }),
  );
  const visibleApplicants = isDocument
    ? applicants.data
    : applicants.data.filter((applicant) => isQuestionnaireAccessAllowed(applicant.state));
  const completions = useSuspenseQueries({
    queries: visibleApplicants.map((applicant) =>
      isDocument
        ? {
            ...getApplicantDocumentsEvaluationsOption(applicant.applicantId),
            select: (evaluation: ApplicantDocumentEvaluationsResponseType) =>
              evaluation.submittedAt != null,
          }
        : {
            ...assignedQuestionsOption(applicant.applicantId),
            select: (assigned: AssignedQuestions) =>
              assigned.questions.some(({ id }) => id != null),
          },
    ),
  });
  const completedCount = completions.filter((item) => item.data === true).length;
  const failedQuery = [semester, applicants, ...completions].find(
    (query) => query.isError && !query.isFetching,
  );

  if (failedQuery) {
    throw failedQuery.error;
  }

  return (
    <Paper
      aria-label="지원자 탐색"
      className="max-h-full min-h-0 w-42 min-w-42 flex-col self-start overflow-hidden px-3 py-4"
      role="navigation"
    >
      <div className="px-2">
        <h2 className="text-neutral text-sm font-semibold">지원자</h2>
        <p className="text-neutralMuted mt-1 text-xs">{`${completedCount}/${visibleApplicants.length}명 완료`}</p>
      </div>
      <Divider className="my-3" />
      {visibleApplicants.length === 0 ? (
        <p className="text-neutralMuted px-2 text-sm">지원자가 없어요.</p>
      ) : (
        <div
          aria-label="지원자 목록"
          className="min-h-0 flex-1 space-y-1 overflow-y-auto"
          role="list"
        >
          {visibleApplicants.map((applicant, index) => {
            const isCurrent = applicant.applicantId === currentApplicant.applicantId;
            const destination = isDocument
              ? {
                  to: '/recruit/applicants/$applicantId/eval/document' as const,
                  search: undefined,
                }
              : {
                  to: '/recruit/applicants/$applicantId/eval/questionnaire' as const,
                  search: {
                    partId: applicant.partId,
                    semester: applicant.applicationSemester,
                  },
                };

            return (
              <div key={applicant.applicantId} role="listitem">
                <Link
                  {...destination}
                  aria-current={isCurrent ? 'page' : undefined}
                  className={clsx(
                    'focus-visible:ring-violet600 flex min-w-0 items-center gap-1 rounded-lg px-2 py-2 text-sm outline-none focus-visible:ring-2',
                    isCurrent
                      ? 'bg-violet50 text-violet700 font-semibold'
                      : 'text-neutral hover:bg-neutral50 focus-visible:bg-neutral50',
                  )}
                  params={{ applicantId: String(applicant.applicantId) }}
                >
                  <span className="min-w-0 flex-1 truncate">{applicant.name}</span>
                  {completions[index]?.data === true && (
                    <span className="shrink-0 text-xs">완료</span>
                  )}
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </Paper>
  );
};
