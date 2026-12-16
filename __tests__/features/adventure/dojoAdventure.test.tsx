/**
 * Adventure in the dojo style (UI-9, #108).
 */
import React from 'react';
import { StyleSheet } from 'react-native';
import { fireEvent, render } from '@testing-library/react-native';
import { ChoiceCard } from '../../../src/features/adventure/components/ChoiceCard';
import type { ScenarioChoice } from '../../../src/domain/content/types';

const choices = [
  { id: 'a', text: 'Hello!', itemIds: [], feedback: { pt: 'Muito bem!', en: 'Well done!' }, nextNodeId: 'x' },
  { id: 'b', text: 'Bye!', itemIds: [], feedback: { pt: 'Ops!', en: 'Oops!' }, nextNodeId: 'y' },
] as unknown as ScenarioChoice[];

describe('ChoiceCard in the dojo style', () => {
  it('shows every choice as a button of at least 48dp, with the choice text as its label', () => {
    const { getByTestId } = render(
      <ChoiceCard choices={choices} selectedChoiceId={null} feedback={null} onChoose={jest.fn()} onContinue={jest.fn()} />
    );
    ['a', 'b'].forEach((id) => {
      const btn = getByTestId(`choice-btn-${id}`);
      expect(StyleSheet.flatten(btn.props.style).minHeight).toBeGreaterThanOrEqual(48);
      expect(btn.props.accessibilityRole).toBe('button');
    });
    expect(getByTestId('choice-btn-a').props.accessibilityLabel).toBe('Hello!');
  });

  it('reports the chosen id', () => {
    const onChoose = jest.fn();
    const { getByTestId } = render(
      <ChoiceCard choices={choices} selectedChoiceId={null} feedback={null} onChoose={onChoose} onContinue={jest.fn()} />
    );
    fireEvent.press(getByTestId('choice-btn-b'));
    expect(onChoose).toHaveBeenCalledWith('b');
  });

  it('after a choice, replaces the list with the feedback and a Continuar button', () => {
    const onContinue = jest.fn();
    const { getByTestId, queryByTestId } = render(
      <ChoiceCard choices={choices} selectedChoiceId="a" feedback="Muito bem!" onChoose={jest.fn()} onContinue={onContinue} />
    );
    expect(queryByTestId('choice-list')).toBeNull();
    expect(getByTestId('choice-feedback-text').props.children).toBe('Muito bem!');
    fireEvent.press(getByTestId('choice-continue-btn'));
    expect(onContinue).toHaveBeenCalledTimes(1);
  });
});
