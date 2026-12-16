/**
 * Games screen – exercise runner (#43), in the dojo style (UI-8).
 * Route: /play/:exerciseSetId
 */
import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Button, Card, ScreenContainer, ScreenHeader, Stamp } from '../../src/components/dojo';
import { SentenceBuilderView } from '../../src/features/games/components/SentenceBuilderView';
import { MatchingPairsView } from '../../src/features/games/components/MatchingPairsView';
import { useExerciseSet } from '../../src/features/games/useExerciseSet';
import { EXERCISE_SETS } from '../../src/data/exerciseSets';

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
        <Card className="m-4 items-center gap-4 p-6">
          <Text className="text-center font-heading text-h2 text-ink">Jogo não encontrado</Text>
          <Text className="text-center font-body text-body text-ink-muted">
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
        <ScreenHeader title={exerciseSet.title.pt} progressText="Jogo concluído" progressValue={1} onClose={handleReturn} />
        <ScrollView contentContainerClassName="grow gap-4 py-4" testID="play-completion">
          <Card className="items-center gap-2 p-6">
            <Stamp accessibilityLabel="Jogo concluído" testID="play-complete-stamp" />
            <Text className="font-heading text-h2 text-ink">Parabéns!</Text>
            <Text className="font-heading text-[48px] leading-[56px] text-ink" testID="play-score">
              {game.score}%
            </Text>
            <Text className="font-body text-body text-ink-muted">
              {`${game.results.filter((r) => r.isCorrect).length} de ${game.totalExercises} corretas`}
            </Text>
          </Card>
          <Button title="Jogar de novo" variant="secondary" onPress={game.retry} testID="play-retry-btn" />
          <Button title="Voltar ao curso" onPress={handleReturn} testID="play-return-btn" />
        </ScrollView>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer testID="play-screen">
      <ScreenHeader
        title={exerciseSet.title.pt}
        progressText={game.progressText}
        progressValue={game.totalExercises > 0 ? game.currentIndex / game.totalExercises : 0}
        onClose={handleReturn}
      />
      {game.currentExerciseRaw?.type === 'matching-pairs' ? (
        <MatchingPairsView exercise={game.currentExerciseRaw} onComplete={game.completeMatchingPairs} />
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
        <View className="flex-1 items-center justify-center">
          <Text className="font-body text-body-lg text-ink-muted">Nenhum exercício disponível.</Text>
        </View>
      )}
    </ScreenContainer>
  );
}
