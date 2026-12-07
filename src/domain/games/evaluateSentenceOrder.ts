/**
 * Pure rule: given an ordered list of tiles selected by the learner and a
 * canonical answer, decide whether the sentence is correct.
 *
 * Normalisation rules (applied to both sides before comparing):
 *   - Trim surrounding whitespace.
 *   - Collapse internal whitespace to a single space.
 *   - Lowercase.
 *   - Strip a single trailing full-stop, question mark or exclamation mark.
 */

function normalise(tokens: string[]): string {
  const joined = tokens.join(' ').trim().replace(/\s+/g, ' ').toLowerCase();
  return joined.replace(/[.?!]$/, '');
}

export interface EvaluationResult {
  isCorrect: boolean;
  /** The canonical answer, joined for display. */
  correctSentence: string;
}

/**
 * Compare the learner's tile order against the answer.
 *
 * @param selected - Tiles in the order the learner placed them.
 * @param answer   - Canonical tiles in the correct order.
 */
export function evaluateSentenceOrder(
  selected: string[],
  answer: string[]
): EvaluationResult {
  const correctSentence = answer.join(' ');
  const isCorrect = normalise(selected) === normalise(answer);
  return { isCorrect, correctSentence };
}
