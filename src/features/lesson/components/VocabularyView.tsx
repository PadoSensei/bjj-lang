import React from 'react';
import { Text, View, ScrollView } from 'react-native';
import { Button, Card } from '../../../components/dojo';
import type { CourseDirection } from '../../../domain/direction';
import { VocabularyItem } from '../../../types/lesson';
import { pt } from '../../../i18n/pt';
import { ContextualVocabularyView } from '../../vocabulary/components/ContextualVocabularyView';

export interface VocabularyViewProps {
  objective: string;
  vocabulary: VocabularyItem[];
  direction: CourseDirection;
  onStartExercises: () => void;
}

export const VocabularyView: React.FC<VocabularyViewProps> = ({
  objective,
  vocabulary,
  direction,
  onStartExercises,
}) => {
  return (
    <ScrollView contentContainerClassName="gap-4 py-2" testID="vocabulary-view" showsVerticalScrollIndicator={false}>
      <Card className="gap-2 p-5" testID="vocabulary-intro-card">
        <Text className="font-body-semibold text-body-sm uppercase tracking-widest text-vermilion">{pt.lesson.objective}</Text>
        <Text className="font-body text-body-lg text-ink">{objective}</Text>
      </Card>

      <Text className="mt-2 font-heading text-h3 text-ink">{pt.lesson.keyVocabulary(vocabulary.length)}</Text>

      {vocabulary.map((item, idx) => (
        <ContextualVocabularyView key={item.id || idx} vocab={item} direction={direction} testID={`vocab-card-${idx}`} />
      ))}

      <View className="mt-3">
        <Button title={pt.lesson.startExercises} variant="primary" onPress={onStartExercises} testID="start-exercises-btn" />
      </View>
    </ScrollView>
  );
};
