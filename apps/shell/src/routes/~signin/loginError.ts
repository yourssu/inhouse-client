import { z } from 'zod/v4';

export const loginErrorSchema = z.enum(['email_conflict', 'login_failed', 'not_member']);

export type LoginError = z.infer<typeof loginErrorSchema>;
