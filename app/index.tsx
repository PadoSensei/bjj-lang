import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useCourse } from '../src/context/CourseContext';
import { ScreenContainer } from '../src/components/ui/ScreenContainer';
import { Card } from '../src/components/ui/Card';
import { BeltBadge } from '../src/components/ui/BeltBadge';
import { ProgressBar } from '../src/components/ui/ProgressBar';
import { Button } from '../src/components/ui/Button';
import { colors, spacing, typography, radii } from '../src/theme/tokens';
import { col } from '../src/theme/responsive';
import { pt } from '../src/i18n/pt';
import { getWhiteBeltPath, getPackProgress } from '../src/features/hub/whiteBeltPath';

/** Hard-coded destinations for the White Belt hub tiles (P2-5). */
const HUB_TILES = [
  {
    id: 'reader' as const,
    label: pt.hub.tiles.reader.label,
    description: pt.hub.tiles.reader.description,
    icon: '📖',
    route: '/read/story-white-first-class',
    testID: 'hub-tile-reader',
  },
  {
    id: 'games' as const,
    label: pt.hub.tiles.games.label,
    description: pt.hub.tiles.games.description,
    icon: '🎯',
    route: '/play/games-white-belt-1',
    testID: 'hub-tile-games',
  },
  {
    id: 'adventure' as const,
    label: pt.hub.tiles.adventure.label,
    description: pt.hub.tiles.adventure.description,
    icon: '🥋',
    route: '/adventure/scn-white-first-class',
    testID: 'hub-tile-adventure',
  },
  {
    id: 'review' as const,
    label: pt.hub.tiles.review.label,
    description: pt.hub.tiles.review.description,
    icon: '🔁',
    route: '/review',
    testID: 'hub-tile-review',
  },
] as const;

const WHITE_BELT_PATH = getWhiteBeltPath();

export default function HomeScreen() {
  const router = useRouter();
  const { courseData, dueReviewCount, encounters } = useCourse();

  // Only show white-belt units (ADR-009: POC is White Belt; purple units hidden).
  const whiteUnits = courseData.units.filter((u) => u.belt === 'white');

  return (
    <ScreenContainer testID="home-screen-container">
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* App Title */}
        <View style={styles.headerContainer}>
          <Text style={styles.appTitle} testID="app-title">
            {pt.hub.title}
          </Text>
          <BeltBadge belt="white" testID="hub-belt-badge" />
        </View>

        {/* Mode tiles */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle} testID="hub-modes-title">
            {pt.hub.modesTitle}
          </Text>
        </View>

        <View style={styles.tilesGrid} testID="hub-tiles-grid">
          {HUB_TILES.map((tile) => {
            const badge =
              tile.id === 'review' && dueReviewCount > 0
                ? String(dueReviewCount)
                : undefined;

            const statusLabel =
              tile.id === 'review'
                ? dueReviewCount > 0
                  ? `${dueReviewCount} para revisar`
                  : 'Em dia'
                : tile.description;

            return (
              <Card
                key={tile.id}
                testID={tile.testID}
                onPress={() => router.push(tile.route as Parameters<typeof router.push>[0])}
                accessibilityLabel={pt.hub.tileA11y(tile.label, statusLabel)}
                style={styles.tile}
              >
                <View style={styles.tileIconRow}>
                  <Text style={styles.tileIcon}>{tile.icon}</Text>
                  {badge !== undefined && (
                    <View style={styles.tileBadge} testID={`${tile.testID}-badge`}>
                      <Text style={styles.tileBadgeText}>{badge}</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.tileLabel} testID={`${tile.testID}-label`}>
                  {tile.label}
                </Text>
                <Text style={styles.tileDescription} testID={`${tile.testID}-desc`}>
                  {tile.id === 'review'
                    ? statusLabel
                    : tile.description}
                </Text>
              </Card>
            );
          })}
        </View>

        {/* White Belt path: one card per content pack, in learning order (P2.5-7) */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle} testID="hub-path-title">
            {pt.hub.pathTitle}
          </Text>
        </View>

        {WHITE_BELT_PATH.map((entry) => {
          const copy = pt.hub.packs[entry.packId as keyof typeof pt.hub.packs];
          if (!copy) return null;
          const { seen, total, complete } = getPackProgress(entry, encounters);
          return (
            <Card
              key={entry.packId}
              style={styles.packCard}
              testID={`path-pack-${entry.packId}`}
              accessibilityLabel={pt.hub.packA11y(copy.title, seen, total)}
            >
              <Text style={styles.unitTitle} testID={`path-pack-title-${entry.packId}`}>
                {copy.title}
              </Text>
              <Text style={styles.unitDescription}>{copy.description}</Text>
              <View style={styles.unitProgressHeader}>
                <Text
                  style={styles.unitProgressText}
                  testID={`path-pack-progress-${entry.packId}`}
                >
                  {pt.hub.packProgress(seen, total)}
                </Text>
              </View>
              <ProgressBar
                progress={total > 0 ? seen / total : 0}
                testID={`path-pack-bar-${entry.packId}`}
              />
              <View style={styles.packActions}>
                <Button
                  title={complete ? pt.hub.packReview : pt.hub.packStart}
                  variant={complete ? 'secondary' : 'primary'}
                  size="sm"
                  style={styles.packAction}
                  onPress={() => router.push(`/read/${entry.storyId}` as Parameters<typeof router.push>[0])}
                  testID={`path-pack-start-${entry.packId}`}
                />
                <Button
                  title={pt.hub.packPractice}
                  variant="outline"
                  size="sm"
                  style={styles.packAction}
                  onPress={() => router.push(`/play/${entry.gameSetId}` as Parameters<typeof router.push>[0])}
                  testID={`path-pack-play-${entry.packId}`}
                />
                <Button
                  title={pt.hub.packAdventure}
                  variant="outline"
                  size="sm"
                  style={styles.packAction}
                  onPress={() => router.push(`/adventure/${entry.scenarioId}` as Parameters<typeof router.push>[0])}
                  testID={`path-pack-adventure-${entry.packId}`}
                />
              </View>
            </Card>
          );
        })}

        {/* White Belt lessons ("Aulas") */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle} testID="hub-lessons-title">
            {pt.hub.lessonsTitle}
          </Text>
        </View>

        {whiteUnits.map((unit) => {
          const unitCompletedCount = unit.lessons.filter((l) => l.completed).length;
          const unitTotalCount = unit.lessons.length;

          return (
            <Card key={unit.id} style={styles.unitCard} testID={`unit-card-${unit.id}`}>
              <View style={styles.unitHeader}>
                <BeltBadge belt={unit.belt} testID={`unit-belt-${unit.id}`} />
                <Text style={styles.unitTitle}>{unit.title}</Text>
              </View>

              <Text style={styles.unitDescription}>{unit.description}</Text>

              <View style={styles.progressContainer}>
                <View style={styles.unitProgressHeader}>
                  <Text style={styles.progressLabel}>Progresso</Text>
                  <Text style={styles.unitProgressText} testID={`unit-progress-text-${unit.id}`}>
                    {`${unitCompletedCount} de ${unitTotalCount} concluída${unitTotalCount !== 1 ? 's' : ''}`}
                  </Text>
                </View>
                <ProgressBar
                  progress={unit.progress}
                  showPercentage
                  testID={`unit-progress-${unit.id}`}
                />
              </View>

              <View style={styles.lessonsContainer}>
                {unit.lessons.map((lesson) => (
                  <View key={lesson.id} style={styles.lessonRow} testID={`lesson-row-${lesson.id}`}>
                    <View style={styles.lessonInfo}>
                      <Text style={styles.lessonTitle} testID={`lesson-title-${lesson.id}`}>
                        <Text
                          style={[
                            styles.lessonStatusIndicator,
                            lesson.completed ? styles.statusCompleted : styles.statusIncomplete,
                          ]}
                          testID={`lesson-status-${lesson.id}`}
                        >
                          {lesson.completed ? '✓ ' : '• '}
                        </Text>
                        {lesson.title}
                      </Text>
                      <Text
                        style={styles.lessonMeta}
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
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  appTitle: {
    fontSize: typography.fontSize.xxl,
    fontWeight: typography.fontWeight.bold,
    color: colors.textPrimary,
  },
  sectionHeader: {
    marginTop: spacing.xs,
  },
  sectionTitle: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    color: colors.textMuted,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  tilesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  tile: {
    // Two columns: col(1, 2, spacing.sm) = 1-of-2 columns with 8dp gap.
    width: col(1, 2, spacing.sm),
    gap: spacing.xs,
  },
  tileIconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tileIcon: {
    fontSize: typography.fontSize.xxl,
  },
  tileBadge: {
    backgroundColor: colors.primary,
    borderRadius: radii.full,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xs,
  },
  tileBadgeText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
    color: colors.textInverse,
  },
  tileLabel: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.bold,
    color: colors.textPrimary,
  },
  tileDescription: {
    fontSize: typography.fontSize.xs,
    color: colors.textSecondary,
    flexWrap: 'wrap',
  },
  unitCard: {
    gap: spacing.md,
  },
  packCard: {
    gap: spacing.sm,
  },
  packActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  packAction: {
    // Three buttons share a row; each wraps below 100dp so 320dp screens stay readable.
    flexGrow: 1,
    flexBasis: 100,
  },
  unitHeader: {
    gap: spacing.sm,
  },
  unitTitle: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
    color: colors.textPrimary,
  },
  unitDescription: {
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  progressContainer: {
    gap: spacing.xs,
  },
  unitProgressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressLabel: {
    fontSize: typography.fontSize.xs,
    color: colors.textMuted,
  },
  unitProgressText: {
    fontSize: typography.fontSize.xs,
    color: colors.textSecondary,
    fontWeight: typography.fontWeight.medium,
  },
  lessonsContainer: {
    borderTopWidth: 1,
    borderTopColor: colors.surfaceBorder,
    paddingTop: spacing.md,
    gap: spacing.md,
  },
  lessonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  lessonInfo: {
    flex: 1,
    gap: 2,
  },
  lessonTitle: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.textPrimary,
  },
  lessonStatusIndicator: {
    fontWeight: typography.fontWeight.bold,
  },
  statusCompleted: {
    color: colors.success,
  },
  statusIncomplete: {
    color: colors.textMuted,
  },
  lessonMeta: {
    fontSize: typography.fontSize.xs,
    color: colors.textMuted,
  },
});
