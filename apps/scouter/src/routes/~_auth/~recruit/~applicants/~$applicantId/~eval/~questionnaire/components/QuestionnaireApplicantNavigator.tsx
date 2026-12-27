import { useSuspenseQueries, useSuspenseQuery } from '@tanstack/react-query';
import { linkOptions } from '@tanstack/react-router';

import type { AssignedQuestions } from '@/apis/interviews/questions/schema';

import { applicantsOption } from '@/apis/applicants/query';
import { assignedQuestionsOption } from '@/apis/interviews/questions/query';
import { semestersNowOption } from '@/apis/semesters/query';
import { ApplicantNavigator } from '@/routes/~_auth/~recruit/~applicants/~$applicantId/~eval/components/ApplicantNavigator';
import { isQuestionnaireAccessAllowed } from '@/types/applicants';

interface QuestionnaireApplicantNavigatorProps {
  partId: number;
  selectedApplicantId: number;
}

export const QuestionnaireApplicantNavigator = ({
  partId,
  selectedApplicantId,
}: QuestionnaireApplicantNavigatorProps) => {
  const semester = useSuspenseQuery(semestersNowOption());
  const { data: applicants } = useSuspenseQuery(
    applicantsOption({ partId, semesterId: semester.data.semesterId }),
  );
  const visibleApplicants = applicants.filter((applicant) =>
    isQuestionnaireAccessAllowed(applicant.state),
  );
  const completions = useSuspenseQueries({
    queries: visibleApplicants.map((applicant) => ({
      ...assignedQuestionsOption(applicant.applicantId),
      select: (assigned: AssignedQuestions) => assigned.questions.some(({ id }) => id != null),
    })),
  });

  return (
    <ApplicantNavigator
      items={visibleApplicants.map((applicant, index) => ({
        id: applicant.applicantId,
        name: applicant.name,
        isCurrent: applicant.applicantId === selectedApplicantId,
        isCompleted: completions[index]?.data === true,
        linkOptions: linkOptions({
          to: '/recruit/applicants/$applicantId/eval/questionnaire',
          params: { applicantId: String(applicant.applicantId) },
          search: { partId: applicant.partId, semester: applicant.applicationSemester },
        }),
      }))}
    />
  );
};
