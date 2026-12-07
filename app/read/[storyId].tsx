import React from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { Card } from '../../src/components/ui/Card';
import { Button } from '../../src/components/ui/Button';
import { BeltBadge } from '../../src/components/ui/BeltBadge';
import { LessonHeader, LessonNotFoundView } from '../../src/features/lesson/components';
import { GlossSheet, StoryPage } from '../../src/features/reader/components';
import { useStoryReader } from '../../src/features/reader/useStoryReader';
import { pt } from '../../src/i18n/pt';
import { colors, spacing, typography } from '../../src/theme/tokens';

export default function ReaderScreen() {
  const router = useRouter();
  const { storyId } = useLocalSearchParams<{ storyId: string }>();
  const reader = useStoryReader(storyId);

  const handleReturnToCourse = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.push('/');
    }
  };

  if (!reader.story) {
    return (
      <ScreenContainer testID="reader-screen-not-found">
        <LessonNotFoundView
          testID="reader-not-found-view"
          onReturnToCourse={handleReturnToCourse}
          copy={{
            badge: pt.reader.notFound.badge,
            title: pt.reader.notFound.title,
            body: pt.reader.notFound.body(storyId),
          }}
        />
      </ScreenContainer>
    );
  }

  const { story } = reader;
  const page = story.pages[reader.pageIndex];

  return (
    <ScreenContainer testID="reader-screen">
      <View style={styles.container}>
        <LessonHeader
          title={story.title.pt}
          progressText={reader.isReady ? pt.reader.page(reader.pageIndex + 1, reader.pageCount) : pt.reader.loading}
          progressValue={reader.isReady ? (reader.pageIndex + 1) / reader.pageCount : 0}
          onClose={handleReturnToCourse}
        />

        {!reader.isReady ? (
          <View style={styles.center} testID="reader-loading" accessibilityRole="progressbar" accessibilityLabel={pt.reader.loading}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : reader.isFinished ? (
          <View style={styles.center} testID="reader-completion-view">
            <Card style={styles.completionCard}>
              <BeltBadge belt={story.belt} label={pt.reader.complete.badge} />
              <Text style={styles.storyTitle}>{story.title.pt}</Text>
              <Text style={styles.body}>{pt.reader.complete.body}</Text>
              <View style={styles.actions}>
                <Button title={pt.reader.complete.readAgain} variant="secondary" onPress={reader.readAgain} testID="reader-read-again-btn" />
                <Button title={pt.common.returnToCourse} onPress={handleReturnToCourse} testID="reader-return-btn" />
              </View>
            </Card>
          </View>
        ) : (
          <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            <Text style={styles.hint}>{pt.reader.tapHint}</Text>

            <Card style={styles.pageCard}>
              <StoryPage pageId={page.id} tokens={page.tokens} onTokenPress={reader.openGloss} />
            </Card>

            <Button
              title={reader.showTranslation ? pt.reader.hideTranslation : pt.reader.showTranslation}
              variant="ghost"
              size="sm"
              onPress={reader.toggleTranslation}
              testID="reader-translation-toggle"
              style={styles.translationToggle}
            />
            {reader.showTranslation ? (
              <Text style={styles.translation} testID="reader-translation">
                {page.pt}
              </Text>
            ) : null}

            <View style={styles.navRow}>
              {!reader.isFirstPage ? (
                <Button title={pt.reader.previous} variant="outline" onPress={reader.previous} testID="reader-previous-btn" style={styles.navButton} />
              ) : (
                <View style={styles.navButton} />
              )}
              {reader.isLastPage ? (
                <Button title={pt.reader.finish} onPress={reader.finish} testID="reader-finish-btn" style={styles.navButton} />
              ) : (
                <Button title={pt.reader.next} onPress={reader.next} testID="reader-next-btn" style={styles.navButton} />
              )}
            </View>
          </ScrollView>
        )}
      </View>

      <GlossSheet itemId={reader.glossItemId} onClose={reader.closeGloss} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    paddingVertical: spacing.xl,
  },
  content: {
    gap: spacing.md,
    paddingVertical: spacing.sm,
  },
  hint: {
    color: colors.textMuted,
    fontSize: typography.fontSize.xs,
  },
  pageCard: {
    padding: spacing.lg,
  },
  translationToggle: {
    alignSelf: 'flex-start',
  },
  translation: {
    color: colors.textSecondary,
    fontSize: typography.fontSize.md,
    fontStyle: 'italic',
    lineHeight: 22,
  },
  navRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  navButton: {
    flex: 1,
  },
  completionCard: {
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.xl,
  },
  storyTitle: {
    color: colors.textPrimary,
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    textAlign: 'center',
  },
  body: {
    color: colors.textSecondary,
    fontSize: typography.fontSize.sm,
    textAlign: 'center',
    lineHeight: 20,
  },
  actions: {
    alignSelf: 'stretch',
    gap: spacing.sm,
  },
});
