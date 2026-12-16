import React from 'react';
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useCourse } from '../src/context/CourseContext';
import { Button, Card, ScreenContainer } from '../src/components/dojo';
import { pt } from '../src/i18n/pt';

/** Deck choice in the dojo style. The active deck is told by a filled "Ativo" button, not colour alone. */
export default function SelectDirectionScreen() {
  const router = useRouter();
  const { direction, setDirection } = useCourse();

  const handleSelect = (selectedDirection: typeof direction) => {
    setDirection(selectedDirection);
    router.back();
  };

  const options = [
    {
      value: 'pt-BR->en' as const,
      flags: '🇧🇷 ➔ 🇺🇸',
      title: pt.selectDirection.ptToEnTitle,
      description: pt.selectDirection.ptToEnDescription,
      a11y: pt.selectDirection.ptToEnA11y,
    },
    {
      value: 'en->pt-BR' as const,
      flags: '🇺🇸 ➔ 🇧🇷',
      title: pt.selectDirection.enToPtTitle,
      description: pt.selectDirection.enToPtDescription,
      a11y: pt.selectDirection.enToPtA11y,
    },
  ];

  return (
    <ScreenContainer testID="select-direction-screen">
      <View className="gap-4 pt-3">
        <Text className="font-heading text-h2 text-ink">{pt.selectDirection.title}</Text>
        <Text className="font-body text-body text-ink-muted">{pt.selectDirection.description}</Text>

        {options.map((option) => {
          const isActive = direction === option.value;
          return (
            <Card
              key={option.value}
              className="gap-2 p-4"
              onPress={() => handleSelect(option.value)}
              testID={`select-${option.value}-card`}
              accessibilityLabel={option.a11y}
            >
              <View className="flex-row items-center gap-3">
                <Text className="font-body text-body-lg">{option.flags}</Text>
                <Text className="flex-1 font-body-semibold text-body-lg text-ink">{option.title}</Text>
              </View>
              <Text className="font-body text-body text-ink-muted">{option.description}</Text>
              <Button
                title={isActive ? pt.selectDirection.active : pt.selectDirection.select}
                variant={isActive ? 'primary' : 'secondary'}
                size="sm"
                onPress={() => handleSelect(option.value)}
                className="mt-1 self-start"
                testID={`select-${option.value}-btn`}
                accessibilityLabel={pt.selectDirection.selectA11y(option.a11y)}
              />
            </Card>
          );
        })}
      </View>
    </ScreenContainer>
  );
}
