import { createFileRoute, redirect } from '@tanstack/react-router';
import { isKyHTTPError } from '@yourssu-inhouse/inhouse-utils/ky';
import { z } from 'zod/v4';

import type { LoginError } from '@/routes/~signin/loginError';

const GoogleOAuthPending = () => (
  <div
    className="text-neutralMuted flex size-full flex-col items-center justify-center gap-3 font-medium"
    role="status"
  >
    <div
      aria-hidden
      className="size-6 rounded-full border-2 border-current border-t-transparent motion-safe:animate-spin motion-reduce:animate-pulse"
    />
    로그인 중이에요
  </div>
);

export const Route = createFileRoute('/oauth/callback/google')({
  validateSearch: z.object({
    code: z.string().optional(),
  }),
  beforeLoad: async ({ context, search }) => {
    if (!search.code) {
      throw redirect({ to: '/signin', replace: true });
    }

    try {
      await context.auth.login(search.code);
    } catch (e) {
      throw redirect({ to: '/signin', replace: true, search: { error: toLoginError(e) } });
    }
    throw redirect({ to: '/', replace: true });
  },
  pendingMs: 0,
  pendingComponent: GoogleOAuthPending,
});

const toLoginError = (e: unknown): LoginError => {
  if (!isKyHTTPError(e)) {
    return 'login_failed';
  }

  switch (e.response.status) {
    case 401:
      return 'not_member';
    case 409:
      return 'email_conflict';
    default:
      return 'login_failed';
  }
};
