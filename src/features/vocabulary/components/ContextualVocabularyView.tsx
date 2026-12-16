import React from 'react';
import { Text, View } from 'react-native';
import { Card } from '../../../components/dojo';
import type { CourseDirection } from '../../../domain/direction';
import { VocabularyItem } from '../../../types/lesson';
import { pt } from '../../../i18n/pt';
import { getPortugueseHelp } from '../../../content/registry';

export interface ContextualVocabularyViewProps {
  vocab: VocabularyItem;
  direction?: CourseDirection;
  showTermHeader?: boolean;
  showContextExplanation?: boolean;
  showExamples?: boolean;
  /**
   * The explanation to show. Defaults to the word's Portuguese help (its `support.pt`,
   * else its Portuguese context), in both decks: learners are Portuguese speakers (ADR-009).
   * The English context is never shown.
   */
  explanation?: string;
  /** Label for the explanation section. Defaults to the Portuguese "BJJ context" label. */
  explanationLabel?: string;
  testID?: string;
}

export const ContextualVocabularyView: React.FC<ContextualVocabularyViewProps> = ({
  vocab,
  direction = 'pt-BR->en',
  showTermHeader = true,
  showContextExplanation = true,
  showExamples = true,
  explanation,
  explanationLabel = pt.vocabulary.contextLabel,
  testID = 'contextual-vocab-view',
}) => {
  const isEnToPt = direction === 'en->pt-BR';

  const primaryTerm = isEnToPt ? vocab.termEn : vocab.termPt;
  const secondaryTerm = isEnToPt ? vocab.termPt : vocab.termEn;

  const contextExplanation: string | undefined =
    explanation ?? (getPortugueseHelp(vocab.id) || vocab.context?.pt || undefined);

  const hasPhonetic = Boolean(vocab.phonetic);
  const hasContext = Boolean(showContextExplanation && contextExplanation);
  const hasExamplePt = Boolean(vocab.examplePt);
  const hasExampleEn = Boolean(vocab.exampleEn);
  const hasExamplesSection = Boolean(showExamples && (hasExamplePt || hasExampleEn));

  return (
    <Card className="gap-3 p-4" testID={testID}>
      {showTermHeader ? (
        <View className="gap-1" testID={`${testID}-header`}>
          <View className="flex-row flex-wrap items-baseline gap-2">
            <Text className="font-heading text-h3 text-ink" testID={`${testID}-primary-term`}>
              {primaryTerm}
            </Text>
            <Text className="font-body text-body text-ink-muted" testID={`${testID}-secondary-term`}>
              • {secondaryTerm}
            </Text>
          </View>

          {hasPhonetic ? (
            <Text className="font-body-semibold text-body-sm text-ink-muted" testID={`${testID}-phonetic`}>
              {`[${vocab.phonetic}]`}
            </Text>
          ) : null}
        </View>
      ) : null}

      {hasContext ? (
        <View className="gap-1 rounded-sm border border-line bg-paper p-3" testID={`${testID}-context-section`}>
          <Text className="font-body-semibold text-body-sm uppercase tracking-widest text-vermilion">{explanationLabel}</Text>
          <Text className="font-body text-body text-ink" testID={`${testID}-context-text`}>
            {contextExplanation}
          </Text>
        </View>
      ) : null}

      {hasExamplesSection ? (
        <View className="gap-1 rounded-sm border border-line bg-paper p-3" testID={`${testID}-examples-section`}>
          <Text className="font-body-semibold text-body-sm uppercase tracking-widest text-vermilion">{pt.vocabulary.exampleLabel}</Text>
          {hasExamplePt ? (
            <Text className="font-body text-body italic text-ink" testID={`${testID}-example-pt`}>
              {`"${vocab.examplePt}"`}
            </Text>
          ) : null}
          {hasExampleEn ? (
            <Text className="font-body text-body text-ink-muted" testID={`${testID}-example-en`}>
              {`(${vocab.exampleEn})`}
            </Text>
          ) : null}
        </View>
      ) : null}
    </Card>
  );
};
