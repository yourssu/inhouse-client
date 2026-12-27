import { useQueries, useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { Button, Divider } from '@yourssu-inhouse/interior';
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
  const destination = isDocument
    ? '/recruit/applicants/$applicantId/eval/document'
    : '/recruit/applicants/$applicantId/eval/questionnaire';
  const semester = useQuery(semestersNowOption());
  const applicants = useQuery({
    ...applicantsOption({ partId: currentApplicant.partId, semesterId: semester.data?.semesterId }),
    enabled: semester.data !== undefined,
  });
  const visibleApplicants = isDocument
    ? (applicants.data ?? [])
    : (applicants.data?.filter((applicant) => isQuestionnaireAccessAllowed(applicant.state)) ?? []);
  const completions = useQueries({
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
  const hasError =
    semester.isError || applicants.isError || completions.some((item) => item.isError);
  const isLoading =
    semester.isPending || applicants.isPending || completions.some((item) => item.isPending);
  const isReady = !hasError && !isLoading;
  const completedCount = completions.filter((item) => item.data === true).length;

  const handleRetry = () => {
    if (semester.isError) {
      void semester.refetch();
    }
    if (applicants.isError) {
      void applicants.refetch();
    }
    completions.filter((item) => item.isError).forEach((item) => void item.refetch());
  };

  return (
    <Paper
      aria-label="지원자 탐색"
      className="max-h-full min-h-0 w-42 min-w-42 flex-col self-start overflow-hidden px-3 py-4"
      role="navigation"
    >
      <div className="px-2">
        <h2 className="text-neutral text-sm font-semibold">지원자</h2>
        {isReady && (
          <p className="text-neutralMuted mt-1 text-xs">{`${completedCount}/${visibleApplicants.length}명 완료`}</p>
        )}
      </div>
      <Divider className="my-3" />
      {hasError && (
        <div className="flex flex-col gap-2 px-2 text-sm">
          <p role="alert">지원자 목록을 불러오지 못했어요.</p>
          <Button onClick={handleRetry} size="sm" variant="secondary">
            다시 불러오기
          </Button>
        </div>
      )}
      {!hasError && isLoading && (
        <p className="text-neutralMuted px-2 text-sm" role="status">
          지원자를 불러오는 중이에요.
        </p>
      )}
      {isReady &&
        (visibleApplicants.length === 0 ? (
          <p className="text-neutralMuted px-2 text-sm">지원자가 없어요.</p>
        ) : (
          <div
            aria-label="지원자 목록"
            className="min-h-0 flex-1 space-y-1 overflow-y-auto"
            role="list"
          >
            {visibleApplicants.map((applicant, index) => {
              const isCurrent = applicant.applicantId === currentApplicant.applicantId;

              return (
                <div key={applicant.applicantId} role="listitem">
                  <Link
                    aria-current={isCurrent ? 'page' : undefined}
                    className={clsx(
                      'focus-visible:ring-violet600 flex min-w-0 items-center gap-1 rounded-lg px-2 py-2 text-sm outline-none focus-visible:ring-2',
                      isCurrent
                        ? 'bg-violet50 text-violet700 font-semibold'
                        : 'text-neutral hover:bg-neutral50 focus-visible:bg-neutral50',
                    )}
                    params={{ applicantId: String(applicant.applicantId) }}
                    search={
                      isDocument
                        ? undefined
                        : { partId: applicant.partId, semester: applicant.applicationSemester }
                    }
                    to={destination}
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
        ))}
    </Paper>
  );
};
