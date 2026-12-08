/**
 * Adventure screen – Choose Your Own Adventure engine (#44).
 * Route: /adventure/:scenarioId
 */
import React from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { Card } from '../../src/components/ui/Card';
import { Button } from '../../src/components/ui/Button';
import { LessonHeader, LessonNotFoundView } from '../../src/features/lesson/components';
import { ChoiceCard } from '../../src/features/adventure/components/ChoiceCard';
import { useAdventure } from '../../src/features/adventure/useAdventure';
import { colors, spacing, typography } from '../../src/theme/tokens';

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
        <LessonNotFoundView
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
      ? (node?.choices.find(
          (c) => c.feedback.pt === state.pendingFeedback
        )?.id ?? null)
      : null;

  const progressValue = hasEnded ? 1 : 0.5;

  return (
    <ScreenContainer testID="adventure-screen">
      <LessonHeader
        title={scenario.title.pt}
        progressText={hasEnded ? 'Fim da aventura' : 'Aventura'}
        progressValue={progressValue}
        onClose={handleReturn}
      />

      {!isReady ? (
        <View style={styles.center} testID="adventure-loading">
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}
        >
          {/* Narrative */}
          <Card style={styles.narrativeCard} testID="adventure-narrative-card">
            <Text style={styles.narrativeText} testID="adventure-narrative-text">
              {node?.narrative.pt}
            </Text>
          </Card>

          {/* Ending screen */}
          {hasEnded ? (
            <View style={styles.endingContainer} testID="adventure-ending">
              <Text style={styles.endingTitle} testID="adventure-ending-title">
                {isGoodEnding ? '🥋 Parabéns!' : 'Tente de novo!'}
              </Text>
              {!isGoodEnding && (
                <Button
                  title="Recomeçar"
                  onPress={adventure.restart}
                  testID="adventure-restart-btn"
                />
              )}
              <Button
                title="Voltar ao curso"
                onPress={handleReturn}
                testID="adventure-return-btn"
                variant="outline"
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

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  container: {
    flexGrow: 1,
    padding: spacing.lg,
    gap: spacing.md,
  },
  narrativeCard: {
    padding: spacing.lg,
  },
  narrativeText: {
    fontSize: typography.fontSize.md,
    color: colors.textPrimary,
    lineHeight: typography.fontSize.md * 1.6,
  },
  endingContainer: {
    gap: spacing.sm,
    alignItems: 'stretch',
  },
  endingTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.textPrimary,
    textAlign: 'center',
  },
});
