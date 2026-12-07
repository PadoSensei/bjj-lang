import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { useCourse } from '../../src/context/CourseContext';
import { LessonHeader } from '../../src/features/lesson/components/LessonHeader';
import { ReviewHistoryView } from '../../src/features/review/components/ReviewHistoryView';
import { DeckToggle } from '../../src/features/review/components/DeckToggle';
import { spacing } from '../../src/theme/tokens';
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
      <View style={styles.container}>
        <LessonHeader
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

        <View style={styles.content}>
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    marginTop: spacing.xs,
  },
});
