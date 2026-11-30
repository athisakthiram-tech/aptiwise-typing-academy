import type { MasteryCriteria } from '@/engine';

export type Level = 'beginner' | 'intermediate' | 'advanced';

export const levelNames: Record<Level, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};

/** A guided drill. Not assessed; the learner just practises it. */
export interface Exercise {
  title: string;
  text: string;
}

export interface Lesson {
  id: number;
  /** Stable URL segment: /lessons/{slug}/ */
  slug: string;
  level: Level;
  title: string;
  /** One sentence: what the learner can do after this lesson. */
  objective: string;
  /** Short paragraphs explaining the idea. */
  explanation: string[];
  /**
   * Keys introduced in this lesson. Lowercase letters, digits and symbols as
   * typed, plus "shift" for capital letters. Lessons may only use keys
   * introduced so far (checked by a unit test).
   */
  newKeys: string[];
  /** Practical finger-placement advice. */
  fingerTips: string[];
  /** Guided drills, easiest first. */
  exercises: Exercise[];
  /** The final check. Passing needs both targets. */
  assessment: { text: string } & MasteryCriteria;
}
