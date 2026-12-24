/**
 * HomeScreen level checkpoints (CUR-12, #133).
 */
import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import HomeScreen from '../../app/index';
import { CourseProvider } from '../../src/context/CourseContext';

const mockPush = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush, back: jest.fn() }),
}));

const renderHome = () =>
  render(
    <CourseProvider initialCompletedLessons={{ 'pt-BR->en': [], 'en->pt-BR': [] }}>
      <HomeScreen />
    </CourseProvider>
  );

beforeEach(() => jest.clearAllMocks());

describe('HomeScreen checkpoints', () => {
  it('shows a section with one button per level', () => {
    const { getByTestId } = renderHome();
    expect(getByTestId('hub-checkpoints-title')).toBeTruthy();
    expect(getByTestId('hub-checkpoint-pre-a1')).toBeTruthy();
    expect(getByTestId('hub-checkpoint-a1')).toBeTruthy();
  });

  it('opens the checkpoint for the level', () => {
    const { getByTestId } = renderHome();
    fireEvent.press(getByTestId('hub-checkpoint-pre-a1'));
    expect(mockPush).toHaveBeenCalledWith('/checkpoint/pre-a1');
    fireEvent.press(getByTestId('hub-checkpoint-a1'));
    expect(mockPush).toHaveBeenCalledWith('/checkpoint/a1');
  });
});
