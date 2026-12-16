/**
 * Reader pieces in the dojo style (UI-7, #106).
 */
import React from 'react';
import { StyleSheet } from 'react-native';
import { fireEvent, render } from '@testing-library/react-native';
import { NotFoundCard, ScreenHeader } from '../../../src/components/dojo';
import { GlossContent } from '../../../src/features/reader/components/GlossContent';

describe('ScreenHeader', () => {
  it('shows the title, the step text and a progress line, with the same testIDs as the lesson header', () => {
    const { getByTestId, getByText } = render(
      <ScreenHeader title="Cumprimentos" progressText="Página 2 de 5" progressValue={0.4} onClose={jest.fn()} />
    );
    expect(getByTestId('lesson-header')).toBeTruthy();
    expect(getByText('Cumprimentos')).toBeTruthy();
    expect(getByTestId('lesson-step-text').props.children).toBe('Página 2 de 5');
    expect(StyleSheet.flatten(getByTestId('lesson-progress-bar-fill').props.style).width).toBe('40%');
  });

  it('has a 44dp close button with a Portuguese label that calls onClose', () => {
    const onClose = jest.fn();
    const { getByTestId } = render(<ScreenHeader title="T" progressText="x" progressValue={0} onClose={onClose} />);
    const close = getByTestId('lesson-close-btn');
    expect(close.props.accessibilityLabel).toBe('Fechar e voltar ao curso');
    expect(StyleSheet.flatten(close.props.style)).toMatchObject({ width: 44, height: 44 });
    fireEvent.press(close);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe('NotFoundCard', () => {
  it('shows the copy and a way back, with the same testIDs as the lesson not-found view', () => {
    const onReturn = jest.fn();
    const { getByTestId, getByText } = render(
      <NotFoundCard testID="x" copy={{ badge: 'Erro', title: 'História desconhecida', body: 'Não encontramos.' }} onReturnToCourse={onReturn} />
    );
    expect(getByTestId('x')).toBeTruthy();
    expect(getByText('Erro')).toBeTruthy();
    expect(getByTestId('not-found-title').props.children).toBe('História desconhecida');
    fireEvent.press(getByTestId('not-found-back-btn'));
    expect(onReturn).toHaveBeenCalledTimes(1);
  });
});

describe('GlossContent', () => {
  const vocab = {
    id: 'v',
    termEn: 'Teacher',
    termPt: 'Professor',
    phonetic: 'TEE-cher',
    exampleEn: 'This is my teacher.',
    examplePt: 'Este é meu professor.',
    context: { en: '', pt: '' },
  } as never;

  it('shows both words, the phonetic, the Portuguese explanation and the example', () => {
    const { getByTestId } = render(<GlossContent vocab={vocab} explanation="Quem ensina a aula." testID="g" />);
    expect(getByTestId('g-primary-term').props.children).toBe('Teacher');
    expect(getByTestId('g-secondary-term')).toHaveTextContent(/Professor/);
    expect(getByTestId('g-phonetic').props.children).toBe('[TEE-cher]');
    expect(getByTestId('g-context-text').props.children).toBe('Quem ensina a aula.');
    expect(getByTestId('g-example-pt')).toHaveTextContent(/Este é meu professor/);
    expect(getByTestId('g-example-en')).toHaveTextContent(/This is my teacher/);
  });

  it('hides the explanation section when there is none', () => {
    const { queryByTestId } = render(<GlossContent vocab={vocab} testID="g" />);
    expect(queryByTestId('g-context-section')).toBeNull();
  });
});
