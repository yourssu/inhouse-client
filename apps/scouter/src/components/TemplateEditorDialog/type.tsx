import {
  MdAccessTime,
  MdCalendarToday,
  MdEventAvailable,
  MdLink,
  MdLocationOn,
  MdPerson,
  MdTextFields,
} from 'react-icons/md';

import type { VariableTypeName } from '@/apis/mails/schema';

export type VariablePannelStep = 'create' | 'list' | 'select';

export type SelectableVariableType = Exclude<
  VariableTypeName,
  'APPLICANT' | 'INTERVIEW_LOCATION' | 'INTERVIEW_TIME' | 'PARTNAME'
>;

export interface VariableItem {
  attributeKey?: string;
  id: string;
  isDefault?: boolean;
  isDifferentPerPerson?: boolean;
  name: string;
  type: VariableTypeName;
}

export const variableIconMap = {
  DATE: <MdCalendarToday />,
  TIME: <MdAccessTime />,
  DATETIME: <MdEventAvailable />,
  INTERVIEW_TIME: <MdCalendarToday />,
  INTERVIEW_LOCATION: <MdLocationOn />,
  LINK: <MdLink />,
  PERSON: <MdPerson />,
  TEXT: <MdTextFields />,
  APPLICANT: <MdPerson />,
  PARTNAME: <MdTextFields />,
} as const satisfies Record<VariableTypeName, React.ReactNode>;
