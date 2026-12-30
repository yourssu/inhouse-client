import type { UseQueryResult } from '@tanstack/react-query';

import type { ApplicantType } from '@/apis/applicants/schema';
import type { TemplateFormData } from '@/components/TemplateEditorDialog/hooks/useTemplateFormData';
import type { InterviewsByApplicant } from '@/routes/~_auth/~recruit/~mail/~new/utils/interviewVariable';

import {
  isLinkValue,
  type VariableValueType,
} from '@/routes/~_auth/~recruit/~mail/~new/components/VariableList/type';

interface UseMailValidationProps {
  formData: TemplateFormData;
  receivers: ApplicantType[];
  schedules?: Pick<UseQueryResult<InterviewsByApplicant>, 'data' | 'isFetching' | 'status'>;
  variableValues: Record<string, VariableValueType>;
}

export const useMailValidation = ({
  formData,
  receivers,
  schedules,
  variableValues,
}: UseMailValidationProps) => {
  const isAnyVariableUnset = formData.variables
    .filter((v) => !v.isDefault)
    .some((v) => {
      if (v.isDifferentPerPerson) {
        return receivers.some((applicant) => {
          const val = variableValues[`${v.id}_${applicant.name}`];
          if (v.type === 'LINK') {
            if (!isLinkValue(val)) {
              return true;
            }
            return !val.url?.trim();
          }
          return !val;
        });
      }
      const val = variableValues[v.id];
      if (v.type === 'LINK') {
        if (!isLinkValue(val)) {
          return true;
        }
        return !val.url?.trim();
      }
      return !val;
    });

  const isSubjectEmpty = !formData.subject.trim();
  const isContentEmpty =
    !formData.content.trim() ||
    formData.content === '<p></p>' ||
    formData.content === '<div></div>';
  // 조회 중에는 발송을 막고, 조회 실패나 일정 누락은 버튼을 눌렀을 때 안내한다.
  const interviewError = getInterviewError(schedules, receivers);
  const isSendDisabled =
    schedules?.status === 'pending' ||
    schedules?.isFetching ||
    receivers.length === 0 ||
    isSubjectEmpty ||
    isContentEmpty ||
    isAnyVariableUnset;

  const warningMessage = (() => {
    if (isSubjectEmpty || isContentEmpty) {
      return '발송하려면 메일 제목과 내용을 작성해 주세요.';
    }
    if (isAnyVariableUnset) {
      return '발송하려면 아직 작성되지 않은 변수를 모두 채워주세요.';
    }
    return null;
  })();

  return {
    interviewError,
    isAnyVariableUnset,
    isContentEmpty,
    isSendDisabled,
    isSubjectEmpty,
    warningMessage,
  };
};

const getInterviewError = (
  schedules: UseMailValidationProps['schedules'],
  receivers: ApplicantType[],
) => {
  if (!schedules || schedules.status === 'pending') {
    return null;
  }
  if (schedules.status === 'error') {
    return '면접 일정을 불러오지 못했어요.';
  }
  if (receivers.some(({ applicantId }) => schedules.data?.[applicantId] === null)) {
    return '면접 일정이 중복 등록된 지원자가 있어요. 일정을 확인해 주세요.';
  }
  if (receivers.some(({ applicantId }) => schedules.data?.[applicantId] === undefined)) {
    return '면접 일정 및 장소를 먼저 등록해 주세요.';
  }
  return null;
};
