import type { ReactNode } from 'react';

import { Link } from '@tanstack/react-router';
import { InlineButton } from '@yourssu-inhouse/interior';

interface PrivacyPolicyLinkProps {
  className?: string;
  right?: ReactNode;
}

export const PrivacyPolicyLink = ({ className, right }: PrivacyPolicyLinkProps) => (
  <InlineButton asChild className={className}>
    <Link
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
