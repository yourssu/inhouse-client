import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod/v4';

import { loginErrorSchema } from './loginError';

export const Route = createFileRoute('/signin/')({
  validateSearch: z.object({
    error: loginErrorSchema.optional().catch(undefined),
  }),
  head: () => ({
    meta: [{ title: '유어슈 인하우스 | 로그인' }],
  }),
});
