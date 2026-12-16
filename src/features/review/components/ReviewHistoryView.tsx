import React from 'react';
import { FlatList, Text, View } from 'react-native';
import type { CourseDirection } from '../../../domain/direction';
import { Button, Card } from '../../../components/dojo';
import { findVocabItemById } from '../useReviewSession';
import { ReviewHistoryEntry } from '../../../types/history';
import { pt } from '../../../i18n/pt';

export interface ReviewHistoryViewProps {
  historyEntries: ReviewHistoryEntry[];
  direction: CourseDirection;
  isLoading?: boolean;
  hasError?: boolean;
  onReturnToCourse: () => void;
}

export function formatDate(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleDateString('pt-BR', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function ReviewHistoryItemRow({
  entry,
  direction,
}: {
  entry: ReviewHistoryEntry;
  direction: CourseDirection;
}) {
  const lookup = findVocabItemById(entry.vocabId);
  const isEnToPt = direction === 'en->pt-BR';

  let promptTerm: string = pt.history.unknownTerm;
  let targetTerm = '';
  let isMissingVocab = false;

  if (lookup) {
    promptTerm = isEnToPt ? lookup.vocab.termEn : lookup.vocab.termPt;
    targetTerm = isEnToPt ? lookup.vocab.termPt : lookup.vocab.termEn;
  } else {
    isMissingVocab = true;
  }

  const isRemembered = entry.outcome === 'remembered';

  return (
    <Card className="gap-1 p-4" testID={`history-item-${entry.id}`}>
      <View className="flex-row items-start justify-between">
        <View className="flex-1 gap-1 pr-3">
          <Text className="font-body-semibold text-body-lg text-ink" testID={`history-prompt-term-${entry.id}`}>
            {promptTerm}
          </Text>
          {targetTerm ? (
            <Text className="font-body text-body text-ink-muted" testID={`history-target-term-${entry.id}`}>
              {targetTerm}
            </Text>
          ) : null}
          {isMissingVocab && (
            <View className="mt-1 self-start rounded-sm border border-line px-2 py-0.5" testID={`missing-vocab-badge-${entry.id}`}>
              <Text className="font-body text-body-sm text-ink-muted">{pt.history.missingReference}</Text>
            </View>
          )}
        </View>

        {/* The outcome is told by a mark and words, never by colour alone. */}
        <View
          className={`flex-row items-center gap-1 rounded-sm border px-2 py-1 ${isRemembered ? 'border-success' : 'border-line'}`}
          testID={`outcome-badge-${entry.id}`}
        >
          {isRemembered ? <Text className="font-body-semibold text-body-sm text-success">✓</Text> : null}
          <Text className={`font-body-semibold text-body-sm ${isRemembered ? 'text-success' : 'text-ink'}`}>
            {isRemembered ? pt.history.remembered : pt.common.needsPractice}
          </Text>
        </View>
      </View>

      <Text className="font-body text-body-sm text-ink-muted" testID={`history-date-${entry.id}`}>
        {formatDate(entry.completedAt)}
      </Text>
    </Card>
  );
}

export const ReviewHistoryView: React.FC<ReviewHistoryViewProps> = ({
  historyEntries,
  direction,
  isLoading = false,
  hasError = false,
  onReturnToCourse,
}) => {
  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center gap-4 p-6" testID="history-loading-state">
        <Text className="font-body text-body-lg text-ink-muted">{pt.history.loading}</Text>
      </View>
    );
  }

  if (hasError) {
    return (
      <View className="flex-1 items-center justify-center gap-4 p-6" testID="history-error-state">
        <Text className="text-center font-heading text-h2 text-vermilion">{pt.history.errorTitle}</Text>
        <Text className="text-center font-body text-body text-ink-muted">{pt.history.errorBody}</Text>
        <Button title={pt.common.returnToCourse} variant="primary" onPress={onReturnToCourse} />
      </View>
    );
  }

  if (historyEntries.length === 0) {
    return (
      <View className="flex-1 items-center justify-center gap-4 p-6" testID="history-empty-state">
        <Text className="text-center font-heading text-h2 text-ink">{pt.history.emptyTitle}</Text>
        <Text className="text-center font-body text-body text-ink-muted">{pt.history.emptyBody}</Text>
        <Button title={pt.common.returnToCourse} variant="primary" onPress={onReturnToCourse} testID="history-empty-return-btn" />
      </View>
    );
  }

  return (
    <View className="flex-1" testID="history-view">
      <FlatList
        data={historyEntries}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <ReviewHistoryItemRow entry={item} direction={direction} />}
        contentContainerClassName="gap-3 pb-12"
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};
