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
    documentStatus,
    interviewQuestionnaireReady,
    interviewStatus,
    myDocumentEvaluationStatus,
    myInterviewEvaluationStatus,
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
  const canEvaluateAssignment = isAssignmentEvalAccessAllowed(state);
  const openAssignmentEvaluation = () => {
    if (!canEvaluateAssignment) {
      return openAlertDialog({
        content: '이미 다음 전형까지 진행된 지원자는 과제 평가를 다시 진행할 수 없어요.',
        primaryButtonText: '확인',
        title: '과제 평가 불가',
      });
    }

    return openAlertDialog({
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
  };

  const renderAction = (
    label: string,
    targetFeature: ApplicantsAnalyticsEventProperties['feature_entry_click']['target_feature'],
    onClick: () => void,
    accessResult: ApplicantsAnalyticsEventProperties['feature_entry_click']['access_result'] = 'allowed',
  ) => (
    <Button
      aria-label={`${applicantName} ${label}`}
      className="rounded-6 w-22"
      onClick={() => {
        trackApplicantsEvent('feature_entry_click', {
          ...applicantProperties,
          access_result: accessResult,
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
      return renderAction(
        '과제 평가',
        'assignment_evaluation',
        openAssignmentEvaluation,
        canEvaluateAssignment ? 'allowed' : 'blocked',
      );
    case 'document':
      switch (documentStatus) {
        case 'FAILED':
        case 'PASSED':
          return renderAction('평가 보기', 'document_evaluation', openDocumentPage);
        case 'IN_PROGRESS':
        case 'WAITING':
          return renderAction(
            myDocumentEvaluationStatus === 'SUBMITTED' ? '평가 수정' : '서류 평가',
            'document_evaluation',
            openDocumentPage,
          );
      }
      break;
    case 'interview':
      switch (interviewStatus) {
        case 'BEFORE':
          return !interviewQuestionnaireReady
            ? renderAction('질문지 설계', 'questionnaire', openQuestionnairePage)
            : renderAction('면접 진행', 'interview_session', openInterviewPage);
        case 'FAILED':
        case 'PASSED':
          return renderAction('평가 보기', 'interview_evaluation', openInterviewPage);
        case 'IN_PROGRESS':
        case 'WAITING':
          return renderAction(
            myInterviewEvaluationStatus === 'SUBMITTED' ? '평가 수정' : '면접 평가',
            'interview_evaluation',
            openInterviewPage,
          );
      }
  }
};
