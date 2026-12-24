/**
 * Level checkpoint screen (CUR-12, #133). Route: /checkpoint/pre-a1 or /checkpoint/a1.
 * One multiple-choice question for each can-do of the level, then a result
 * that says which can-dos are solid and which need practice.
 */
import React, { useMemo } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Button, Card, NotFoundCard, ScreenContainer, ScreenHeader, Stamp } from '../../src/components/dojo';
import { useCourse } from '../../src/context/CourseContext';
import { loadTargets } from '../../src/content/targets';
import { listExercises } from '../../src/content/registry';
import { buildCheckpoint, slugToLevel } from '../../src/features/checkpoint/checkpoint';
import { useCheckpoint } from '../../src/features/checkpoint/useCheckpoint';
import { MultipleChoiceView } from '../../src/features/lesson/components';
import { pt } from '../../src/i18n/pt';

const canDoLabel = (text: { en: string; pt: string }, direction: string) => (direction === 'en->pt-BR' ? text.en : text.pt);

export default function CheckpointScreen() {
  const router = useRouter();
  const { level: slug } = useLocalSearchParams<{ level: string }>();
  const { direction } = useCourse();
  const level = slugToLevel(slug);

  const checkpoint = useMemo(
    () => buildCheckpoint(level ?? 'pre-A1', loadTargets(), level ? listExercises() : []),
    [level]
  );
  const run = useCheckpoint(checkpoint, direction);

  const handleReturn = () => {
    if (router.canGoBack()) router.back();
    else router.push('/');
  };

  if (!level) {
    return (
      <ScreenContainer testID="checkpoint-not-found">
        <NotFoundCard
          onReturnToCourse={handleReturn}
          copy={{ badge: pt.checkpoint.resultBadge, title: pt.checkpoint.notFoundTitle, body: pt.checkpoint.notFoundBody(String(slug)) }}
        />
      </ScreenContainer>
    );
  }

  const levelName = pt.checkpoint.levelName[level] ?? level;
  const title = pt.checkpoint.title(levelName);

  if (run.step === 'result') {
    const { summary } = run;
    const allSolid = summary.total > 0 && summary.correct === summary.total;
    return (
      <ScreenContainer testID="checkpoint-result">
        <ScreenHeader title={title} progressText={pt.checkpoint.resultBadge} progressValue={1} onClose={handleReturn} />
        <ScrollView contentContainerClassName="grow gap-4 py-4" testID="checkpoint-result-scroll">
          {summary.total === 0 ? (
            <Card className="gap-2 p-5">
              <Text className="font-body text-body text-ink-muted" testID="checkpoint-empty">
                {pt.checkpoint.empty}
              </Text>
            </Card>
          ) : (
            <Card className="items-center gap-2 p-6">
              {allSolid ? <Stamp accessibilityLabel={pt.checkpoint.adviceAll} testID="checkpoint-stamp" /> : null}
              <Text className="font-heading text-[48px] leading-[56px] text-ink" testID="checkpoint-score">
                {summary.score}%
              </Text>
              <Text className="font-body text-body text-ink-muted" testID="checkpoint-score-detail">
                {pt.checkpoint.score(summary.correct, summary.total)}
              </Text>
              <Text className="text-center font-body text-body text-ink">
                {allSolid ? pt.checkpoint.adviceAll : pt.checkpoint.advice}
              </Text>
            </Card>
          )}

          <View className="gap-2">
            {summary.results.map((result) => (
              <Card key={result.canDoId} className="gap-1 p-4" testID={`checkpoint-row-${result.canDoId}`}>
                <Text className="font-body text-body text-ink">{canDoLabel(result.canDoText, direction)}</Text>
                <Text
                  className={`font-body-semibold text-body-sm ${result.correct ? 'text-success' : 'text-vermilion'}`}
                  testID={`checkpoint-status-${result.canDoId}`}
                >
                  {result.correct ? pt.checkpoint.solid : pt.checkpoint.practice}
                </Text>
              </Card>
            ))}
          </View>

          {checkpoint.untested.length > 0 ? (
            <Card className="gap-2 p-4" testID="checkpoint-untested">
              <Text className="font-heading text-h3 text-ink">{pt.checkpoint.untestedTitle}</Text>
              <Text className="font-body text-body-sm text-ink-muted">{pt.checkpoint.untestedBody}</Text>
              {checkpoint.untested.map((u) => (
                <Text key={u.canDoId} className="font-body text-body text-ink">
                  {canDoLabel(u.canDoText, direction)}
                </Text>
              ))}
            </Card>
          ) : null}

          {summary.total > 0 ? (
            <Button title={pt.checkpoint.retry} variant="secondary" onPress={run.retry} testID="checkpoint-retry-btn" />
          ) : null}
          <Button title={pt.common.returnToCourse} onPress={handleReturn} testID="checkpoint-return-btn" />
        </ScrollView>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer testID="checkpoint-screen">
      <ScreenHeader title={title} progressText={run.progressText} progressValue={run.progressValue} onClose={handleReturn} />
      <View className="mt-1 flex-1">
        {run.currentQuestion && run.formatted ? (
          <MultipleChoiceView
            exercise={run.currentQuestion.exercise}
            formatted={run.formatted}
            selectedOptionIndex={run.selectedOptionIndex}
            isSubmitted={run.isSubmitted}
            onSelectOption={run.selectOption}
            onSubmitAnswer={run.submit}
            onNext={run.next}
          />
        ) : null}
      </View>
    </ScreenContainer>
  );
}
