import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import CurriculumScreen from '../../app/curriculum';
import * as registry from '../../src/content/registry';

// Node built-ins, typed just enough for the "not linked" check (the project has no @types/node).
declare const __dirname: string;
const fs = jest.requireActual('fs') as {
  readdirSync(dir: string, options: { withFileTypes: true }): { name: string; isDirectory(): boolean }[];
  readFileSync(file: string, encoding: 'utf8'): string;
};
const path = jest.requireActual('path') as {
  join(...parts: string[]): string;
  relative(from: string, to: string): string;
};

describe('Curriculum review page (/curriculum)', () => {
  afterEach(() => jest.restoreAllMocks());

  it('summarises the whole curriculum', () => {
    const { getByTestId } = render(<CurriculumScreen />);
    expect(getByTestId('curriculum-total-words').props.children).toBe(150);
    expect(getByTestId('curriculum-total-lessons').props.children).toBe(7);
    expect(getByTestId('curriculum-total-exercises').props.children).toBe(99);
    expect(getByTestId('curriculum-total-draft').props.children).toBe(146);
    expect(getByTestId('curriculum-total-stories').props.children).toBe(10);
    expect(getByTestId('curriculum-total-scenarios').props.children).toBe(10);
    expect(getByTestId('curriculum-total-reviewed').props.children).toBe(4);
  });

  it('shows each word in English and Portuguese, with its status and explanation', () => {
    const { getByTestId } = render(<CurriculumScreen />);
    expect(getByTestId('curriculum-word-vocab-1-3-6-en').props.children).toBe('Yes');
    expect(getByTestId('curriculum-word-vocab-1-3-6-pt').props.children).toBe('Sim');
    expect(getByTestId('curriculum-word-vocab-1-3-6-status').props.children).toBe('draft');
    expect(getByTestId('curriculum-word-vocab-1-3-6-explanation').props.children).toBe('Resposta positiva.');
  });

  it('groups words by belt, White first', () => {
    const { getAllByTestId } = render(<CurriculumScreen />);
    const headings = getAllByTestId(/^curriculum-belt-heading-/).map((h) => h.props.testID);
    expect(headings).toEqual([
      'curriculum-belt-heading-white',
      'curriculum-belt-heading-blue',
      'curriculum-belt-heading-purple',
    ]);
  });

  it('filters by belt and clears the filter', () => {
    const { getByTestId, queryByTestId } = render(<CurriculumScreen />);
    fireEvent.press(getByTestId('curriculum-filter-belt-blue'));
    expect(queryByTestId('curriculum-word-vocab-1-1-1')).toBeNull();
    expect(getByTestId('curriculum-word-vocab-2-1-1')).toBeTruthy();
    expect(getByTestId('curriculum-shown-count').props.children).toBe(11);

    fireEvent.press(getByTestId('curriculum-filter-belt-all'));
    expect(getByTestId('curriculum-word-vocab-1-1-1')).toBeTruthy();
    expect(getByTestId('curriculum-shown-count').props.children).toBe(150);
  });

  it('filters by review status', () => {
    const { getByTestId, queryByTestId } = render(<CurriculumScreen />);
    fireEvent.press(getByTestId('curriculum-filter-status-reviewed'));
    expect(queryByTestId('curriculum-no-matches')).toBeNull();
    expect(getByTestId('curriculum-shown-count').props.children).toBe(4);
    fireEvent.press(getByTestId('curriculum-filter-status-all'));
    expect(getByTestId('curriculum-shown-count').props.children).toBe(150);
  });

  it('searches English, Portuguese and IDs', () => {
    const { getByTestId, queryByTestId } = render(<CurriculumScreen />);
    fireEvent.changeText(getByTestId('curriculum-search'), 'sim');
    expect(getByTestId('curriculum-word-vocab-1-3-6')).toBeTruthy();
    expect(queryByTestId('curriculum-word-vocab-1-1-1')).toBeNull();
  });

  it('lists lessons and exercises with both languages', () => {
    const { getByTestId, getAllByTestId } = render(<CurriculumScreen />);
    expect(getByTestId('curriculum-lesson-lesson-1-1-title-en')).toBeTruthy();
    expect(getByTestId('curriculum-lesson-lesson-1-1-title-pt')).toBeTruthy();
    expect(getAllByTestId('curriculum-exercise-row')).toHaveLength(99);
    expect(getByTestId('curriculum-exercise-ex-1-1-mc1-prompt-pt')).toBeTruthy();
  });

  it('shows the White Belt story and adventure (#41)', () => {
    const { getByTestId, queryByTestId } = render(<CurriculumScreen />);
    expect(getByTestId('curriculum-story-story-white-first-class')).toBeTruthy();
    expect(getByTestId('curriculum-scenario-scn-white-first-class')).toBeTruthy();
    // Reviewers see each choice's feedback in both languages.
    expect(getByTestId('curriculum-choice-scn-white-first-class-greet')).toBeTruthy();
    expect(queryByTestId('curriculum-stories-empty')).toBeNull();
    expect(queryByTestId('curriculum-scenarios-empty')).toBeNull();
  });

  it('reports a clean validation run', () => {
    const { getByTestId } = render(<CurriculumScreen />);
    expect(getByTestId('curriculum-no-issues')).toBeTruthy();
  });

  it('lists validation issues when there are any', () => {
    jest.spyOn(registry, 'validateRegistry').mockReturnValue([
      { code: 'sentence-too-long', contentId: 'story-white-x', message: 'Page p2: "…" has 7 words; white belt allows 6.' },
    ]);
    const { getByTestId, queryByTestId } = render(<CurriculumScreen />);
    expect(queryByTestId('curriculum-no-issues')).toBeNull();
    expect(getByTestId('curriculum-issue-0').props.children).toEqual(
      expect.arrayContaining(['sentence-too-long', 'story-white-x'])
    );
    expect(getByTestId('curriculum-total-issues').props.children).toBe(1);
  });

  it('is not linked from any learner screen', () => {
    const appDir = path.join(__dirname, '../../app');
    const learnerScreens: string[] = [];
    const walk = (dir: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (/\.tsx?$/.test(entry.name) && !['curriculum.tsx', '_layout.tsx'].includes(entry.name)) learnerScreens.push(full);
      }
    };
    walk(appDir);
    expect(learnerScreens.length).toBeGreaterThan(3);
    for (const file of learnerScreens) {
      expect({ file: path.relative(appDir, file), links: fs.readFileSync(file, 'utf8').includes('/curriculum') }).toEqual({
        file: path.relative(appDir, file),
        links: false,
      });
    }
  });
});

describe('Curriculum review page: coverage (CUR-3)', () => {
  it('shows each level with its summary and words in the status, not colour alone', () => {
    const { getByTestId, getByText } = render(<CurriculumScreen />);
    expect(getByTestId('coverage-level-pre-A1')).toBeTruthy();
    expect(getByTestId('coverage-level-A1')).toBeTruthy();
    expect(getByTestId('coverage-level-A2')).toBeTruthy();
    expect(getByTestId('coverage-summary-A1').props.children.join('')).toMatch(/covered \d+ · thin \d+ · missing \d+/);
    expect(getByTestId('coverage-status-pre-a1.gym.01').props.children).toBe('✕ Missing');
    expect(getByText(/Counts registry exercises only/)).toBeTruthy();
  });

  it('lists a can-do in English and Portuguese with its counts', () => {
    const { getByTestId } = render(<CurriculumScreen />);
    expect(getByTestId('coverage-cando-a1.drill.01')).toBeTruthy();
  });
});
