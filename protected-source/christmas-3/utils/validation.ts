import { z } from 'zod';
import type { SurpriseData } from '../types/surprise.js';

/** Editor sections a validation issue can point to. */
export type StudioSection =
  | 'welcome'
  | 'newspaper'
  | 'memories'
  | 'gifts'
  | 'letter'
  | 'theme'
  | 'sections'
  | 'publish';

/** A single problem that blocks publishing. */
export interface ValidationIssue {
  section: StudioSection;
  message: string;
}

const welcomeSchema = z.object({
  creatorName: z.string().trim().min(1, 'Add your name so the letter can be signed.').max(60),
  recipientName: z.string().trim().min(1, "Add the recipient's name.").max(60),
  greeting: z.string().trim().min(1, 'Write a short Christmas greeting.').max(400),
});

const newspaperSchema = z.object({
  headline: z.string().trim().min(1, 'The newspaper needs a main headline.').max(160),
  feature: z.string().trim().min(20, 'Write a feature story of at least a sentence or two.'),
});

const letterSchema = z.string().trim().min(40, 'Your letter is a little short. Say a bit more from the heart.').max(6000);

/**
 * Checks everything the recipient will see and reports what is missing.
 * Only sections the creator has enabled are validated.
 * @param data - the current draft
 * @returns list of issues; empty when the draft is ready to publish
 */
export function validateSurprise(data: SurpriseData): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const collect = (section: StudioSection, result: { success: boolean; error?: z.ZodError }) => {
    if (!result.success && result.error) {
      for (const issue of result.error.issues) issues.push({ section, message: issue.message });
    }
  };

  collect('welcome', welcomeSchema.safeParse(data));

  if (data.sections.newspaper) collect('newspaper', newspaperSchema.safeParse(data.newspaper));
  if (data.sections.letter) collect('letter', letterSchema.safeParse(data.letter));

  if (data.sections.memories && data.memories.length === 0) {
    issues.push({ section: 'memories', message: 'Add at least one memory, or switch the section off.' });
  }
  if (data.sections.memories && data.memories.some((m) => !m.caption.trim())) {
    issues.push({ section: 'memories', message: 'Every memory needs a caption.' });
  }
  if (data.sections.gifts) {
    if (data.gifts.length < 3) issues.push({ section: 'gifts', message: 'The gift room needs at least three gifts.' });
    if (data.gifts.some((g) => !g.title.trim() || !g.message.trim())) {
      issues.push({ section: 'gifts', message: 'Every gift needs a title and a message.' });
    }
  }
  return issues;
}
