/**
 * Review history in the dojo style (UI-10, #109): outcomes are told by a mark and words, not colour alone.
 */
import React from 'react';
import { render } from '@testing-library/react-native';
import { ReviewHistoryView } from '../../../src/features/review/components/ReviewHistoryView';
import type { ReviewHistoryEntry } from '../../../src/types/history';

const entries: ReviewHistoryEntry[] = [
  { id: 'h1', vocabId: 'vocab-oss', direction: 'pt-BR->en', outcome: 'remembered', completedAt: 1710000000000 },
  { id: 'h2', vocabId: 'vocab-oss', direction: 'pt-BR->en', outcome: 'needs-practice', completedAt: 1710000100000 },
];

describe('ReviewHistoryView outcome badges', () => {
  it('shows a check mark and the word for a remembered card', () => {
    const { getByTestId } = render(<ReviewHistoryView historyEntries={entries} direction="pt-BR->en" onReturnToCourse={jest.fn()} />);
    expect(getByTestId('outcome-badge-h1')).toHaveTextContent(/✓/);
    expect(getByTestId('outcome-badge-h1')).toHaveTextContent(/Lembrei/);
  });

  it('shows words only for a card that needs practice', () => {
    const { getByTestId } = render(<ReviewHistoryView historyEntries={entries} direction="pt-BR->en" onReturnToCourse={jest.fn()} />);
    expect(getByTestId('outcome-badge-h2')).not.toHaveTextContent(/✓/);
    expect(getByTestId('outcome-badge-h2').props.children).toBeTruthy();
  });
});
