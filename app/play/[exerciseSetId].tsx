/**
 * Games screen – sentence-builder exercise runner (#43).
 * Route: /play/:exerciseSetId
 */
import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { Button } from '../../src/components/ui/Button';
import { Card } from '../../src/components/ui/Card';
import { LessonHeader } from '../../src/features/lesson/components';
import { SentenceBuilderView } from '../../src/features/games/components/SentenceBuilderView';
import { MatchingPairsView } from '../../src/features/games/components/MatchingPairsView';
import { useExerciseSet } from '../../src/features/games/useExerciseSet';
import { EXERCISE_SETS } from '../../src/data/exerciseSets';
import { colors, spacing, typography } from '../../src/theme/tokens';

export default function PlayScreen() {
  const router = useRouter();
  const { exerciseSetId } = useLocalSearchParams<{ exerciseSetId: string }>();

  const exerciseSet = exerciseSetId ? (EXERCISE_SETS[exerciseSetId] ?? null) : null;
  const game = useExerciseSet(exerciseSet);

  const handleReturn = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.push('/');
    }
  };

  if (!exerciseSet) {
    return (
      <ScreenContainer testID="play-screen-not-found">
        <Card style={styles.notFound}>
          <Text style={styles.notFoundTitle}>Jogo não encontrado</Text>
          <Text style={styles.notFoundBody}>
            {`O jogo "${exerciseSetId}" não existe ou não está disponível.`}
          </Text>
          <Button title="Voltar ao curso" onPress={handleReturn} testID="play-not-found-btn" />
        </Card>
      </ScreenContainer>
    );
  }

  if (game.step === 'completion') {
    return (
      <ScreenContainer testID="play-screen-completion">
        <LessonHeader
          title={exerciseSet.title.pt}
          progressText="Jogo concluído"
          progressValue={1}
          onClose={handleReturn}
        />
        <ScrollView contentContainerStyle={styles.completionContainer} testID="play-completion">
          <Card style={styles.completionCard}>
            <Text style={styles.completionTitle}>Parabéns!</Text>
            <Text style={styles.completionScore} testID="play-score">
              {game.score}%
            </Text>
            <Text style={styles.completionFraction}>
              {`${game.results.filter((r) => r.isCorrect).length} de ${game.totalExercises} corretas`}
            </Text>
          </Card>
          <Button
            title="Jogar de novo"
            onPress={game.retry}
            testID="play-retry-btn"
          />
          <Button
            title="Voltar ao curso"
            onPress={handleReturn}
            testID="play-return-btn"
          />
        </ScrollView>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer testID="play-screen">
      <LessonHeader
        title={exerciseSet.title.pt}
        progressText={game.progressText}
        progressValue={
          game.totalExercises > 0 ? game.currentIndex / game.totalExercises : 0
        }
        onClose={handleReturn}
      />
      {game.currentExerciseRaw?.type === 'matching-pairs' ? (
        <MatchingPairsView
          exercise={game.currentExerciseRaw}
          onComplete={game.completeMatchingPairs}
        />
      ) : game.currentExercise ? (
        <SentenceBuilderView
          exercise={game.currentExercise}
          bankTiles={game.bankTiles}
          placedTiles={game.placedTiles}
          isSubmitted={game.isSubmitted}
          isCorrect={game.isCorrect}
          correctSentence={game.correctSentence}
          progressText={game.progressText}
          onPlaceTile={game.placeTile}
          onRemoveTile={game.removeTile}
          onSubmit={game.submit}
          onNext={game.next}
        />
      ) : (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>Nenhum exercício disponível.</Text>
        </View>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  notFound: {
    margin: spacing.lg,
    padding: spacing.lg,
    gap: spacing.md,
    alignItems: 'center',
  },
  notFoundTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  notFoundBody: {
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  completionContainer: {
    flexGrow: 1,
    padding: spacing.lg,
    gap: spacing.md,
  },
  completionCard: {
    padding: spacing.xxl,
    alignItems: 'center',
    gap: spacing.sm,
  },
  completionTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.textPrimary,
  },
  completionScore: {
    fontSize: typography.fontSize.title,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary,
  },
  completionFraction: {
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: typography.fontSize.md,
    color: colors.textSecondary,
  },
});
