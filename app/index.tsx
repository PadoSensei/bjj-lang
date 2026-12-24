import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useCourse } from '../src/context/CourseContext';
import { BeltBadge, Button, Card, ProgressBar, ScreenContainer, Stamp } from '../src/components/dojo';
import { pt } from '../src/i18n/pt';
import { getWhiteBeltPath, getPackProgress } from '../src/features/hub/whiteBeltPath';
import { CHECKPOINT_LEVELS, levelToSlug } from '../src/features/checkpoint/checkpoint';

/** Hard-coded destinations for the White Belt hub tiles (P2-5). */
const HUB_TILES = [
  {
    id: 'reader' as const,
    label: pt.hub.tiles.reader.label,
    description: pt.hub.tiles.reader.description,
    route: '/read/story-white-first-class',
    testID: 'hub-tile-reader',
  },
  {
    id: 'games' as const,
    label: pt.hub.tiles.games.label,
    description: pt.hub.tiles.games.description,
    route: '/play/games-white-belt-1',
    testID: 'hub-tile-games',
  },
  {
    id: 'adventure' as const,
    label: pt.hub.tiles.adventure.label,
    description: pt.hub.tiles.adventure.description,
    route: '/adventure/scn-white-first-class',
    testID: 'hub-tile-adventure',
  },
  {
    id: 'review' as const,
    label: pt.hub.tiles.review.label,
    description: pt.hub.tiles.review.description,
    route: '/review',
    testID: 'hub-tile-review',
  },
] as const;

const WHITE_BELT_PATH = getWhiteBeltPath();

const TILE_STYLE = { flexBasis: '48%', flexGrow: 1 } as const;

const SECTION_TITLE = 'font-body-semibold text-body-sm uppercase tracking-widest text-ink-muted';

/** The hub in the dojo style (UI-5): paper, ink, thin lines, one red accent. */
export default function HomeScreen() {
  const router = useRouter();
  const { courseData, dueReviewCount, encounters } = useCourse();

  // Only show white-belt units (ADR-009: POC is White Belt; purple units hidden).
  const whiteUnits = courseData.units.filter((u) => u.belt === 'white');

  return (
    <ScreenContainer testID="home-screen-container">
      <ScrollView contentContainerClassName="gap-8 pb-12 pt-2" showsVerticalScrollIndicator={false}>
        {/* App title */}
        <View className="flex-row items-center justify-between">
          <Text className="font-heading text-h1 text-ink" testID="app-title">
            {pt.hub.title}
          </Text>
          <BeltBadge belt="white" testID="hub-belt-badge" />
        </View>

        {/* Mode tiles */}
        <View className="gap-3">
          <Text className={SECTION_TITLE} testID="hub-modes-title">
            {pt.hub.modesTitle}
          </Text>
          <View className="flex-row flex-wrap gap-2" testID="hub-tiles-grid">
            {HUB_TILES.map((tile) => {
              const badge = tile.id === 'review' && dueReviewCount > 0 ? String(dueReviewCount) : undefined;
              const statusLabel =
                tile.id === 'review' ? (dueReviewCount > 0 ? `${dueReviewCount} para revisar` : 'Em dia') : tile.description;

              return (
                <Card
                  key={tile.id}
                  testID={tile.testID}
                  onPress={() => router.push(tile.route as Parameters<typeof router.push>[0])}
                  accessibilityLabel={pt.hub.tileA11y(tile.label, statusLabel)}
                  className="gap-1 p-4"
                  // Two columns that fill the row: each starts at 48% and grows into the 8dp gap.
                  style={TILE_STYLE}
                >
                  <View className="flex-row items-center justify-between">
                    <Text className="font-heading text-h3 text-ink" testID={`${tile.testID}-label`}>
                      {tile.label}
                    </Text>
                    {badge !== undefined && (
                      <View
                        className="h-5 min-w-[20px] items-center justify-center rounded-full bg-vermilion px-1"
                        testID={`${tile.testID}-badge`}
                      >
                        <Text className="font-body-semibold text-body-sm text-paper">{badge}</Text>
                      </View>
                    )}
                  </View>
                  <Text className="font-body text-body-sm text-ink-muted" testID={`${tile.testID}-desc`}>
                    {tile.id === 'review' ? statusLabel : tile.description}
                  </Text>
                </Card>
              );
            })}
          </View>
        </View>

        {/* White Belt path: one numbered card per content pack, in learning order (P2.5-7) */}
        <View className="gap-3">
          <Text className={SECTION_TITLE} testID="hub-path-title">
            {pt.hub.pathTitle}
          </Text>

          {WHITE_BELT_PATH.map((entry, index) => {
            const copy = pt.hub.packs[entry.packId as keyof typeof pt.hub.packs];
            if (!copy) return null;
            const { seen, total, complete } = getPackProgress(entry, encounters);
            return (
              <Card
                key={entry.packId}
                className="gap-3"
                testID={`path-pack-${entry.packId}`}
                accessibilityLabel={pt.hub.packA11y(copy.title, seen, total)}
              >
                <View className="flex-row items-start justify-between">
                  <View className="flex-1 gap-1 pr-3">
                    <Text className="font-body-semibold text-body-sm text-ink-muted">
                      {String(index + 1).padStart(2, '0')}
                    </Text>
                    <Text className="font-heading text-h2 text-ink" testID={`path-pack-title-${entry.packId}`}>
                      {copy.title}
                    </Text>
                    <Text className="font-body text-body text-ink-muted">{copy.description}</Text>
                  </View>
                  {complete && <Stamp accessibilityLabel={pt.hub.packDone} testID={`path-pack-stamp-${entry.packId}`} />}
                </View>

                <Text
                  className="font-body text-body-sm text-ink-muted"
                  testID={`path-pack-progress-${entry.packId}`}
                >
                  {pt.hub.packProgress(seen, total)}
                </Text>
                <ProgressBar progress={total > 0 ? seen / total : 0} testID={`path-pack-bar-${entry.packId}`} />

                {/* Three buttons share a row; each wraps below 100dp so 320dp screens stay readable. */}
                <View className="flex-row flex-wrap gap-2">
                  <Button
                    title={complete ? pt.hub.packReview : pt.hub.packStart}
                    variant={complete ? 'secondary' : 'primary'}
                    size="sm"
                    className="grow basis-[100px]"
                    onPress={() => router.push(`/read/${entry.storyId}` as Parameters<typeof router.push>[0])}
                    testID={`path-pack-start-${entry.packId}`}
                  />
                  <Button
                    title={pt.hub.packPractice}
                    variant="secondary"
                    size="sm"
                    className="grow basis-[100px]"
                    onPress={() => router.push(`/play/${entry.gameSetId}` as Parameters<typeof router.push>[0])}
                    testID={`path-pack-play-${entry.packId}`}
                  />
                  <Button
                    title={pt.hub.packAdventure}
                    variant="secondary"
                    size="sm"
                    className="grow basis-[100px]"
                    onPress={() => router.push(`/adventure/${entry.scenarioId}` as Parameters<typeof router.push>[0])}
                    testID={`path-pack-adventure-${entry.packId}`}
                  />
                </View>
              </Card>
            );
          })}
        </View>

        {/* Level checkpoints (CUR-12): one question for each can-do of the level. */}
        <View className="gap-3">
          <Text className={SECTION_TITLE} testID="hub-checkpoints-title">
            {pt.checkpoint.sectionTitle}
          </Text>
          <Card className="gap-3" testID="hub-checkpoints-card">
            <Text className="font-body text-body text-ink-muted">{pt.checkpoint.sectionIntro}</Text>
            <View className="flex-row flex-wrap gap-2">
              {CHECKPOINT_LEVELS.map((level) => (
                <Button
                  key={level}
                  title={pt.checkpoint.start(pt.checkpoint.levelName[level] ?? level)}
                  variant="secondary"
                  size="sm"
                  className="grow basis-[140px]"
                  onPress={() => router.push(`/checkpoint/${levelToSlug(level)}` as Parameters<typeof router.push>[0])}
                  testID={`hub-checkpoint-${levelToSlug(level)}`}
                />
              ))}
            </View>
          </Card>
        </View>

        {/* White Belt lessons ("Aulas") */}
        <View className="gap-3">
          <Text className={SECTION_TITLE} testID="hub-lessons-title">
            {pt.hub.lessonsTitle}
          </Text>

          {whiteUnits.map((unit) => {
            const unitCompletedCount = unit.lessons.filter((l) => l.completed).length;
            const unitTotalCount = unit.lessons.length;

            return (
              <Card key={unit.id} className="gap-4" testID={`unit-card-${unit.id}`}>
                <View className="gap-2">
                  <BeltBadge belt={unit.belt} testID={`unit-belt-${unit.id}`} />
                  <Text className="font-heading text-h3 text-ink">{unit.title}</Text>
                </View>

                <Text className="font-body text-body text-ink-muted">{unit.description}</Text>

                <View className="gap-1">
                  <View className="flex-row items-center justify-between">
                    <Text className="font-body text-body-sm text-ink-muted">Progresso</Text>
                    <Text className="font-body-semibold text-body-sm text-ink-muted" testID={`unit-progress-text-${unit.id}`}>
                      {`${unitCompletedCount} de ${unitTotalCount} concluída${unitTotalCount !== 1 ? 's' : ''}`}
                    </Text>
                  </View>
                  <ProgressBar progress={unit.progress} showPercentage testID={`unit-progress-${unit.id}`} />
                </View>

                <View className="gap-4 border-t border-line pt-4">
                  {unit.lessons.map((lesson) => (
                    <View
                      key={lesson.id}
                      className="flex-row items-center justify-between gap-3"
                      testID={`lesson-row-${lesson.id}`}
                    >
                      <View className="flex-1 gap-0.5">
                        <Text className="font-body-semibold text-body text-ink" testID={`lesson-title-${lesson.id}`}>
                          <Text
                            className={lesson.completed ? 'text-vermilion' : 'text-ink-muted'}
                            testID={`lesson-status-${lesson.id}`}
                          >
                            {lesson.completed ? '✓ ' : '• '}
                          </Text>
                          {lesson.title}
                        </Text>
                        <Text
                          className="font-body text-body-sm text-ink-muted"
                          accessibilityLabel={
                            lesson.completed
                              ? `${pt.hub.lessonMeta(lesson.estimatedMinutes, lesson.conceptCount)}, ${pt.hub.lessonCompleted}`
                              : pt.hub.lessonMeta(lesson.estimatedMinutes, lesson.conceptCount)
                          }
                        >
                          {pt.hub.lessonMeta(lesson.estimatedMinutes, lesson.conceptCount)}
                          {lesson.completed ? ` · ${pt.hub.lessonCompleted}` : ''}
                        </Text>
                      </View>

                      <Button
                        title={lesson.completed ? pt.hub.lessonReview : pt.hub.lessonStart}
                        variant={lesson.completed ? 'secondary' : 'primary'}
                        size="sm"
                        onPress={() => router.push(`/lesson/${lesson.id}`)}
                        testID={`start-lesson-btn-${lesson.id}`}
                        accessibilityLabel={
                          lesson.completed
                            ? `${pt.hub.lessonReview}: ${lesson.title}`
                            : `${pt.hub.lessonStart}: ${lesson.title}`
                        }
                      />
                    </View>
                  ))}
                </View>
              </Card>
            );
          })}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
