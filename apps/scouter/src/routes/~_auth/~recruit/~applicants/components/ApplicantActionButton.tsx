import { useNavigate } from '@tanstack/react-router';
import { Button } from '@yourssu-inhouse/interior';

import type { ApplicantType } from '@/apis/applicants/schema';
import type { ApplicantsAnalyticsEventProperties } from '@/routes/~_auth/~recruit/~applicants/analytics';
import type { ApplicantTabNameType } from '@/routes/~_auth/~recruit/~applicants/type';

import { useAlertDialog } from '@/hooks/useAlertDialog';
import { useApplicantsAnalytics } from '@/routes/~_auth/~recruit/~applicants/analytics';
import { AssignmentEvalDialogContent } from '@/routes/~_auth/~recruit/~applicants/components/AssignmentEvalDialogContent';
import { isAssignmentEvalAccessAllowed } from '@/types/applicants';

interface ApplicantActionButtonProps {
  applicant: ApplicantType;
  hasAssignment: boolean;
  recruitmentStep: ApplicantTabNameType;
}

export const ApplicantActionButton = ({
  applicant,
  hasAssignment,
  recruitmentStep,
}: ApplicantActionButtonProps) => {
  const {
    applicantId,
    applicationSemester,
    assignmentStatus,
    interviewQuestionnaireReady,
    interviewStatus,
    name: applicantName,
    partId,
    state,
  } = applicant;
  const navigate = useNavigate();
  const openAlertDialog = useAlertDialog();
  const trackApplicantsEvent = useApplicantsAnalytics();

  const applicantProperties = {
    applicant_id: applicantId,
    applicant_state: state,
    application_semester: applicationSemester,
    assignment_required: hasAssignment,
    part_id: partId,
  };

  const openDocumentPage = () => {
    navigate({
      params: { applicantId: String(applicantId) },
      to: '/recruit/applicants/$applicantId/eval/document',
    });
  };
  const openInterviewPage = () => {
    navigate({
      params: { applicantId: String(applicantId) },
      to: '/recruit/applicants/$applicantId/eval/interview',
    });
  };
  const openQuestionnairePage = () => {
    navigate({
      params: { applicantId: String(applicantId) },
      search: { partId, semester: applicationSemester },
      to: '/recruit/applicants/$applicantId/eval/questionnaire',
    });
  };
  const openAssignmentEvaluation = () =>
    openAlertDialog({
      content: ({ closeAsTrue }) => (
        <AssignmentEvalDialogContent
          applicantId={applicantId}
          applicantName={applicantName}
          closeAsTrue={closeAsTrue}
          onEvaluationComplete={(evaluationResult) =>
            trackApplicantsEvent('assignment_evaluation_complete', {
              ...applicantProperties,
              evaluation_result: evaluationResult,
            })
          }
        />
      ),
      customized: true,
      title: '과제 평가',
    });

  const renderAction = (
    label: string,
    targetFeature: ApplicantsAnalyticsEventProperties['feature_entry_click']['target_feature'],
    onClick: () => void,
  ) => (
    <Button
      aria-label={`${applicantName} ${label}`}
      onClick={() => {
        trackApplicantsEvent('feature_entry_click', {
          ...applicantProperties,
          access_result: 'allowed',
          entry_point: 'applicant_table',
          target_feature: targetFeature,
        });
        onClick();
      }}
      size="sm"
      type="button"
      variant="secondary"
    >
      {label}
    </Button>
  );

  switch (recruitmentStep) {
    case 'assignment':
      return assignmentStatus !== null && isAssignmentEvalAccessAllowed(state)
        ? renderAction('과제 평가', 'assignment_evaluation', openAssignmentEvaluation)
        : null;
    case 'document':
      return renderAction('서류 평가', 'document_evaluation', openDocumentPage);
    case 'interview':
      switch (interviewStatus) {
        case 'BEFORE':
          return !interviewQuestionnaireReady
            ? renderAction('질문지 설계', 'questionnaire', openQuestionnairePage)
            : renderAction('면접 진행', 'interview_session', openInterviewPage);
        case null:
          return null;
        default:
          return renderAction('면접 평가', 'interview_evaluation', openInterviewPage);
      }
  }
};
