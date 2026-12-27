import type { ComponentProps, ReactNode } from 'react';

import { Link } from '@tanstack/react-router';
import { InlineButton } from '@yourssu-inhouse/interior';

type PrivacyPolicyLinkProps = Omit<
  ComponentProps<typeof Link>,
  'children' | 'rel' | 'target' | 'to'
> & {
  right?: ReactNode;
};

export const PrivacyPolicyLink = ({ right, ...props }: PrivacyPolicyLinkProps) => (
  <InlineButton asChild>
    <Link
      {...props}
      aria-label="개인정보 처리방침 (새 탭)"
      rel="noopener noreferrer"
      target="_blank"
      to="/privacy-policy"
    >
      개인정보 처리방침
      {right}
    </Link>
  </InlineButton>
);
