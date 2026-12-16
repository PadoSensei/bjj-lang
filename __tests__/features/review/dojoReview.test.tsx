/**
 * Review flashcards in the dojo style (UI-10, #109).
 */
import React from 'react';
import { StyleSheet } from 'react-native';
import { fireEvent, render } from '@testing-library/react-native';
import { DeckToggle } from '../../../src/features/review/components/DeckToggle';
import { ReviewCompletionView } from '../../../src/features/review/components/ReviewCompletionView';
import { ReviewEmptyView } from '../../../src/features/review/components/ReviewEmptyView';
import { ReviewLoadingView } from '../../../src/features/review/components/ReviewLoadingView';

describe('review components in the dojo style', () => {
  it('DeckToggle tabs are at least 48dp and report the selection state', () => {
    const onSelect = jest.fn();
    const { getByTestId } = render(
      <DeckToggle selected="pt-BR->en" dueCounts={{ 'pt-BR->en': 3, 'en->pt-BR': 0 }} onSelect={onSelect} />
    );
    ['deck-toggle-pt-en', 'deck-toggle-en-pt'].forEach((id) => {
      expect(StyleSheet.flatten(getByTestId(id).props.style).minHeight).toBeGreaterThanOrEqual(48);
    });
    expect(getByTestId('deck-toggle-pt-en').props.accessibilityState).toEqual({ selected: true });
    fireEvent.press(getByTestId('deck-toggle-en-pt'));
    expect(onSelect).toHaveBeenCalledWith('en->pt-BR');
  });

  it('completion view shows a stamp, the title and a return button', () => {
    const onReturn = jest.fn();
    const { getByTestId } = render(<ReviewCompletionView totalItemsReviewed={4} onReturnToCourse={onReturn} />);
    expect(getByTestId('review-completion-stamp')).toBeTruthy();
    expect(getByTestId('review-completion-title')).toBeTruthy();
    fireEvent.press(getByTestId('review-completion-return-btn'));
    expect(onReturn).toHaveBeenCalledTimes(1);
  });

  it('empty view shows when the next review is due and a return button', () => {
    const onReturn = jest.fn();
    const { getByTestId } = render(<ReviewEmptyView nextReviewTimestamp={null} onReturnToCourse={onReturn} />);
    expect(getByTestId('next-review-info-text')).toBeTruthy();
    fireEvent.press(getByTestId('review-empty-return-btn'));
    expect(onReturn).toHaveBeenCalledTimes(1);
  });

  it('loading view is announced as a progress bar', () => {
    const { getByTestId } = render(<ReviewLoadingView />);
    expect(getByTestId('review-loading').props.accessibilityRole).toBe('progressbar');
  });
});
