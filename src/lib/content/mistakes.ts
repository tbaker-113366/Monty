import { MISTAKE_TEXT as SHARED } from '../../../supabase/functions/_shared/report.ts';
import type { MistakeTag } from './types';

/** What each mistake tag means, for parents. Shared with the weekly report. */
export const MISTAKE_TEXT: Record<MistakeTag, string> = SHARED;
