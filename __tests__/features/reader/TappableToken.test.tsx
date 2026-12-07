import React from 'react';
import { StyleSheet } from 'react-native';
import { render, fireEvent } from '@testing-library/react-native';
import { TappableToken } from '../../../src/features/reader/components/TappableToken';
import { StoryPage } from '../../../src/features/reader/components/StoryPage';

describe('TappableToken (#42)', () => {
  it('is a button with a Portuguese label that says what a tap does', () => {
    const { getByRole } = render(<TappableToken text="teacher" itemId="vocab-white-teacher" onPress={jest.fn()} testID="t" />);
    const button = getByRole('button');
    expect(button.props.accessibilityLabel).toBe('teacher, toque para ver o significado');
  });

  it('meets the 44pt / 48dp minimum touch target', () => {
    const { getByTestId } = render(<TappableToken text="OSS" itemId="vocab-1-1-1" onPress={jest.fn()} testID="t" />);
    const style = StyleSheet.flatten(getByTestId('t').props.style);
    expect(style.minHeight).toBeGreaterThanOrEqual(48);
    expect(style.minWidth).toBeGreaterThanOrEqual(48);
  });

  it('reports the item ID when tapped', () => {
    const onPress = jest.fn();
    const { getByTestId } = render(<TappableToken text="partner" itemId="vocab-white-partner" onPress={onPress} testID="t" />);
    fireEvent.press(getByTestId('t'));
    expect(onPress).toHaveBeenCalledWith('vocab-white-partner');
  });
});

describe('StoryPage (#42)', () => {
  it('keeps punctuation with the word before it', () => {
    const tokens = [{ text: 'OSS', itemId: 'vocab-1-1-1' }, { text: ',' }, { text: 'teacher', itemId: 'vocab-white-teacher' }, { text: '!' }];
    const { getByTestId } = render(<StoryPage pageId="p" tokens={tokens} onTokenPress={jest.fn()} />);
    const slots = getByTestId('reader-page-text').props.children as unknown[];
    expect(slots).toHaveLength(2); // "OSS," and "teacher!"
    expect(getByTestId('token-p-0')).toBeTruthy();
    expect(getByTestId('token-p-2')).toBeTruthy();
  });
});
