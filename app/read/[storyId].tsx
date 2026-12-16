import React from 'react';
import { ActivityIndicator, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { BeltBadge, Button, Card, NotFoundCard, ScreenContainer, ScreenHeader, Stamp } from '../../src/components/dojo';
import { GlossSheet, StoryPage } from '../../src/features/reader/components';
import { useStoryReader } from '../../src/features/reader/useStoryReader';
import { pt } from '../../src/i18n/pt';

/** The story reader in the dojo style (UI-7). */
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
        <NotFoundCard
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
      <View className="flex-1">
        <ScreenHeader
          title={story.title.pt}
          progressText={reader.isReady ? pt.reader.page(reader.pageIndex + 1, reader.pageCount) : pt.reader.loading}
          progressValue={reader.isReady ? (reader.pageIndex + 1) / reader.pageCount : 0}
          onClose={handleReturnToCourse}
        />

        {!reader.isReady ? (
          <View
            className="flex-1 justify-center py-8"
            testID="reader-loading"
            accessibilityRole="progressbar"
            accessibilityLabel={pt.reader.loading}
          >
            <ActivityIndicator size="large" color="#1B1B1B" />
          </View>
        ) : reader.isFinished ? (
          <View className="flex-1 justify-center py-8" testID="reader-completion-view">
            <Card className="items-center gap-4 p-6">
              <Stamp accessibilityLabel={pt.reader.complete.badge} testID="reader-complete-stamp" />
              <BeltBadge belt={story.belt} label={pt.reader.complete.badge} />
              <Text className="text-center font-heading text-h2 text-ink">{story.title.pt}</Text>
              <Text className="text-center font-body text-body text-ink-muted">{pt.reader.complete.body}</Text>
              <View className="gap-2 self-stretch">
                <Button title={pt.reader.complete.readAgain} variant="secondary" onPress={reader.readAgain} testID="reader-read-again-btn" />
                <Button title={pt.common.returnToCourse} onPress={handleReturnToCourse} testID="reader-return-btn" />
              </View>
            </Card>
          </View>
        ) : (
          <ScrollView contentContainerClassName="gap-4 py-2" showsVerticalScrollIndicator={false}>
            <Text className="font-body text-body-sm text-ink-muted">{pt.reader.tapHint}</Text>

            <Card className="p-5">
              <StoryPage pageId={page.id} tokens={page.tokens} onTokenPress={reader.openGloss} />
            </Card>

            <Button
              title={reader.showTranslation ? pt.reader.hideTranslation : pt.reader.showTranslation}
              variant="quiet"
              size="sm"
              onPress={reader.toggleTranslation}
              testID="reader-translation-toggle"
              className="self-start"
            />
            {reader.showTranslation ? (
              <Text className="font-body text-body-lg italic text-ink-muted" testID="reader-translation">
                {page.pt}
              </Text>
            ) : null}

            <View className="mt-2 flex-row gap-2">
              {!reader.isFirstPage ? (
                <Button title={pt.reader.previous} variant="secondary" onPress={reader.previous} testID="reader-previous-btn" className="flex-1" />
              ) : (
                <View className="flex-1" />
              )}
              {reader.isLastPage ? (
                <Button title={pt.reader.finish} onPress={reader.finish} testID="reader-finish-btn" className="flex-1" />
              ) : (
                <Button title={pt.reader.next} onPress={reader.next} testID="reader-next-btn" className="flex-1" />
              )}
            </View>
          </ScrollView>
        )}
      </View>

      <GlossSheet itemId={reader.glossItemId} onClose={reader.closeGloss} />
    </ScreenContainer>
  );
}
