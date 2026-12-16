import React from 'react';
import { Text, View } from 'react-native';
import { Card } from '../../../components/dojo';
import type { VocabularyItem } from '../../../types/lesson';
import { pt } from '../../../i18n/pt';

export interface GlossContentProps {
  vocab: VocabularyItem;
  /** Portuguese explanation (ADR-009); the section is hidden when empty. */
  explanation?: string;
  explanationLabel?: string;
  testID?: string;
}

/**
 * The meaning of a story word, in the dojo style: the English word, its
 * Portuguese translation, the Portuguese explanation and the example.
 * Keeps the testIDs of `ContextualVocabularyView`.
 */
export const GlossContent: React.FC<GlossContentProps> = ({
  vocab,
  explanation,
  explanationLabel = pt.reader.gloss.meaningLabel,
  testID = 'gloss-vocab',
}) => {
  const hasExample = Boolean(vocab.examplePt || vocab.exampleEn);
  const sectionLabel = 'font-body-semibold text-body-sm uppercase tracking-widest text-ink-muted';

  return (
    <Card className="gap-3" testID={testID}>
      <View className="gap-1" testID={`${testID}-header`}>
        <View className="flex-row flex-wrap items-baseline gap-2">
          <Text className="font-heading text-h2 text-ink" testID={`${testID}-primary-term`}>
            {vocab.termEn}
          </Text>
          <Text className="font-body text-body text-ink-muted" testID={`${testID}-secondary-term`}>
            • {vocab.termPt}
          </Text>
        </View>
        {vocab.phonetic ? (
          <Text className="font-body text-body-sm text-ink-muted" testID={`${testID}-phonetic`}>
            {`[${vocab.phonetic}]`}
          </Text>
        ) : null}
      </View>

      {explanation ? (
        <View className="gap-1 border-t border-line pt-3" testID={`${testID}-context-section`}>
          <Text className={sectionLabel}>{explanationLabel}</Text>
          <Text className="font-body text-body text-ink" testID={`${testID}-context-text`}>
            {explanation}
          </Text>
        </View>
      ) : null}

      {hasExample ? (
        <View className="gap-1 border-t border-line pt-3" testID={`${testID}-examples-section`}>
          <Text className={sectionLabel}>{pt.vocabulary.exampleLabel}</Text>
          {vocab.examplePt ? (
            <Text className="font-body text-body italic text-ink" testID={`${testID}-example-pt`}>
              {`"${vocab.examplePt}"`}
            </Text>
          ) : null}
          {vocab.exampleEn ? (
            <Text className="font-body text-body-sm text-ink-muted" testID={`${testID}-example-en`}>
              {`(${vocab.exampleEn})`}
            </Text>
          ) : null}
        </View>
      ) : null}
    </Card>
  );
};
