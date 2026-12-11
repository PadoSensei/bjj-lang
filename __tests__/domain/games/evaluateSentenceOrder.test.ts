import { evaluateSentenceOrder } from '../../../src/domain/games/evaluateSentenceOrder';

describe('evaluateSentenceOrder', () => {
  it('passes when tiles are in the correct order', () => {
    const { isCorrect } = evaluateSentenceOrder(['OSS', 'Professor'], ['OSS', 'Professor']);
    expect(isCorrect).toBe(true);
  });

  it('fails when tiles are swapped', () => {
    const { isCorrect } = evaluateSentenceOrder(['Professor', 'OSS'], ['OSS', 'Professor']);
    expect(isCorrect).toBe(false);
  });

  it('fails when tiles are missing', () => {
    const { isCorrect } = evaluateSentenceOrder(['OSS'], ['OSS', 'Professor']);
    expect(isCorrect).toBe(false);
  });

  it('fails when extra tiles are present', () => {
    const { isCorrect } = evaluateSentenceOrder(
      ['OSS', 'Professor', 'Parou'],
      ['OSS', 'Professor']
    );
    expect(isCorrect).toBe(false);
  });

  it('is case-insensitive', () => {
    const { isCorrect } = evaluateSentenceOrder(['oss', 'professor'], ['OSS', 'Professor']);
    expect(isCorrect).toBe(true);
  });

  it('strips a trailing full-stop from the answer', () => {
    const { isCorrect } = evaluateSentenceOrder(
      ['Entendi,', 'Professor'],
      ['Entendi,', 'Professor.']
    );
    expect(isCorrect).toBe(true);
  });

  it('strips a trailing question mark', () => {
    const { isCorrect } = evaluateSentenceOrder(
      ['Você', 'treina?'],
      ['Você', 'treina?']
    );
    expect(isCorrect).toBe(true);
  });

  it('strips a trailing exclamation mark', () => {
    const { isCorrect } = evaluateSentenceOrder(['Parou'], ['Parou!']);
    expect(isCorrect).toBe(true);
  });

  it('returns the canonical sentence joined for display', () => {
    const { correctSentence } = evaluateSentenceOrder(
      ['Professor', 'OSS'],
      ['OSS', 'Professor']
    );
    expect(correctSentence).toBe('OSS Professor');
  });

  it('handles a single-tile answer', () => {
    const { isCorrect } = evaluateSentenceOrder(['Parou!'], ['Parou!']);
    expect(isCorrect).toBe(true);
  });

  it('handles empty selection (not correct)', () => {
    const { isCorrect } = evaluateSentenceOrder([], ['OSS', 'Professor']);
    expect(isCorrect).toBe(false);
  });
});
