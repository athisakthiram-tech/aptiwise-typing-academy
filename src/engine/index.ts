/** Public entry point of the typing engine. UI code imports from here only. */
export * from './types';
export * from './metrics';
export { CountdownTimer, defaultClock } from './timer';
export { classifyKeydown, interpretBeforeInput } from './keymap';
export type { KeyLike, BeforeInputLike } from './keymap';
export { generateWords, seededRandom } from './word-generator';
export { TypingSession } from './typing-session';
export type { SessionOptions } from './typing-session';
export { assessResult, weakKeys } from './assessment';
export type { Assessment, MasteryCriteria, WeakKey } from './assessment';
export { describeKey, fingerNames, keyboardRows, keyFor } from './fingers';
export type { Finger, KeyInfo } from './fingers';
