import { evaluateSentenceOrder } from '../../../src/domain/games/evaluateSentenceOrder';

describe('evaluateSentenceOrder', () => {
  it('passes when tiles are in the correct order', () => {
    const { isCorrect } = evaluateSentenceOrder(['OSS', 'Sensei'], ['OSS', 'Sensei']);
    expect(isCorrect).toBe(true);
  });

  it('fails when tiles are swapped', () => {
    const { isCorrect } = evaluateSentenceOrder(['Sensei', 'OSS'], ['OSS', 'Sensei']);
    expect(isCorrect).toBe(false);
  });

  it('fails when tiles are missing', () => {
    const { isCorrect } = evaluateSentenceOrder(['OSS'], ['OSS', 'Sensei']);
    expect(isCorrect).toBe(false);
  });

  it('fails when extra tiles are present', () => {
    const { isCorrect } = evaluateSentenceOrder(
      ['OSS', 'Sensei', 'Parou'],
      ['OSS', 'Sensei']
    );
    expect(isCorrect).toBe(false);
  });

  it('is case-insensitive', () => {
    const { isCorrect } = evaluateSentenceOrder(['oss', 'sensei'], ['OSS', 'Sensei']);
    expect(isCorrect).toBe(true);
  });

  it('strips a trailing full-stop from the answer', () => {
    const { isCorrect } = evaluateSentenceOrder(
      ['Entendi,', 'Sensei'],
      ['Entendi,', 'Sensei.']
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
      ['Sensei', 'OSS'],
      ['OSS', 'Sensei']
    );
    expect(correctSentence).toBe('OSS Sensei');
  });

  it('handles a single-tile answer', () => {
    const { isCorrect } = evaluateSentenceOrder(['Parou!'], ['Parou!']);
    expect(isCorrect).toBe(true);
  });

  it('handles empty selection (not correct)', () => {
    const { isCorrect } = evaluateSentenceOrder([], ['OSS', 'Sensei']);
    expect(isCorrect).toBe(false);
  });
});
