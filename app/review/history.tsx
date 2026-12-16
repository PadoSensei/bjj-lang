import React, { useMemo } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer, ScreenHeader } from '../../src/components/dojo';
import { useCourse } from '../../src/context/CourseContext';
import { ReviewHistoryView } from '../../src/features/review/components/ReviewHistoryView';
import { DeckToggle } from '../../src/features/review/components/DeckToggle';
import { pt } from '../../src/i18n/pt';

export default function ReviewHistoryScreen() {
  const router = useRouter();
  const { direction, setDirection, historyMap, activeHistory } = useCourse();
  const historyCounts = useMemo(
    () => ({
      'pt-BR->en': (historyMap['pt-BR->en'] || []).length,
      'en->pt-BR': (historyMap['en->pt-BR'] || []).length,
    }),
    [historyMap]
  );

  const handleReturnToCourse = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.push('/');
    }
  };

  return (
    <ScreenContainer testID="review-history-screen">
      <View className="flex-1">
        <ScreenHeader
          title={pt.history.title}
          progressText={pt.history.attempts(activeHistory.length)}
          progressValue={1}
          onClose={handleReturnToCourse}
        />

        <DeckToggle
          selected={direction}
          dueCounts={historyCounts}
          onSelect={setDirection}
          countLabel={pt.decks.attemptsCountLabel}
        />

        <View className="mt-1 flex-1">
          <ReviewHistoryView
            historyEntries={activeHistory}
            direction={direction}
            onReturnToCourse={handleReturnToCourse}
          />
        </View>
      </View>
    </ScreenContainer>
  );
}
