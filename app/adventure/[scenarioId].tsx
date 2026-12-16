/**
 * Adventure screen – Choose Your Own Adventure engine (#44), in the dojo style (UI-9).
 * Route: /adventure/:scenarioId
 */
import React from 'react';
import { ActivityIndicator, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Button, Card, NotFoundCard, ScreenContainer, ScreenHeader, Stamp } from '../../src/components/dojo';
import { ChoiceCard } from '../../src/features/adventure/components/ChoiceCard';
import { useAdventure } from '../../src/features/adventure/useAdventure';

export default function AdventureScreen() {
  const router = useRouter();
  const { scenarioId } = useLocalSearchParams<{ scenarioId: string }>();
  const adventure = useAdventure(scenarioId);

  const handleReturn = () => {
    if (router.canGoBack()) router.back();
    else router.push('/');
  };

  if (!adventure.scenario) {
    return (
      <ScreenContainer testID="adventure-screen-not-found">
        <NotFoundCard
          testID="adventure-not-found-view"
          onReturnToCourse={handleReturn}
          copy={{
            badge: 'Aventura',
            title: 'Aventura não encontrada',
            body: `A aventura "${scenarioId}" não está disponível.`,
          }}
        />
      </ScreenContainer>
    );
  }

  const { scenario, isReady, state } = adventure;
  const node = scenario.nodes[state.nodeId];
  const hasEnded = state.ending !== null;
  const isGoodEnding = state.ending === 'good';

  // Which choice was selected (derived from pendingFeedback being set)
  const selectedChoiceId: string | null =
    state.pendingFeedback !== null
      ? (node?.choices.find((c) => c.feedback.pt === state.pendingFeedback)?.id ?? null)
      : null;

  const progressValue = hasEnded ? 1 : 0.5;

  return (
    <ScreenContainer testID="adventure-screen">
      <ScreenHeader
        title={scenario.title.pt}
        progressText={hasEnded ? 'Fim da aventura' : 'Aventura'}
        progressValue={progressValue}
        onClose={handleReturn}
      />

      {!isReady ? (
        <View className="flex-1 items-center justify-center" testID="adventure-loading">
          <ActivityIndicator size="large" color="#1B1B1B" />
        </View>
      ) : (
        <ScrollView contentContainerClassName="grow gap-4 py-2" showsVerticalScrollIndicator={false}>
          {/* Narrative */}
          <Card className="p-5" testID="adventure-narrative-card">
            <Text className="font-body text-[18px] leading-7 text-ink" testID="adventure-narrative-text">
              {node?.narrative.pt}
            </Text>
          </Card>

          {/* Ending screen */}
          {hasEnded ? (
            <View className="items-stretch gap-3" testID="adventure-ending">
              <View className="items-center gap-2">
                {isGoodEnding ? <Stamp accessibilityLabel="Aventura concluída" testID="adventure-ending-stamp" /> : null}
                <Text className="text-center font-heading text-h2 text-ink" testID="adventure-ending-title">
                  {isGoodEnding ? 'Parabéns!' : 'Tente de novo!'}
                </Text>
              </View>
              {!isGoodEnding && <Button title="Recomeçar" onPress={adventure.restart} testID="adventure-restart-btn" />}
              <Button
                title="Voltar ao curso"
                onPress={handleReturn}
                testID="adventure-return-btn"
                variant={isGoodEnding ? 'primary' : 'secondary'}
              />
            </View>
          ) : node?.choices && node.choices.length > 0 ? (
            /* Choice card */
            <ChoiceCard
              choices={node.choices}
              selectedChoiceId={selectedChoiceId}
              feedback={state.pendingFeedback}
              onChoose={adventure.choose}
              onContinue={adventure.advance}
            />
          ) : null}
        </ScrollView>
      )}
    </ScreenContainer>
  );
}
