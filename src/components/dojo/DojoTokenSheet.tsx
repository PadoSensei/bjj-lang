import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { BeltBadge, Button, Card, ProgressBar, Stamp } from '../dojo';

const SWATCHES = [
  { name: 'paper', className: 'bg-paper' },
  { name: 'panel', className: 'bg-panel' },
  { name: 'line', className: 'bg-line' },
  { name: 'ink', className: 'bg-ink' },
  { name: 'ink-muted', className: 'bg-ink-muted' },
  { name: 'vermilion', className: 'bg-vermilion' },
  { name: 'success', className: 'bg-success' },
] as const;

/**
 * Shows every dojo token and font in one place (UI-3). Used for visual checks in
 * UI-6; reachable at /design but not linked from the app.
 */
export function DojoTokenSheet() {
  return (
    <ScrollView testID="dojo-token-sheet" className="flex-1 bg-paper" contentContainerClassName="p-6 gap-6">
      <Text className="font-heading text-h1 text-ink">Trilha da Faixa Branca</Text>

      <View className="gap-2">
        <Text className="font-body-semibold text-body-sm text-ink-muted">Cores</Text>
        <View className="flex-row flex-wrap gap-3">
          {SWATCHES.map((s) => (
            <View key={s.name} className="items-center gap-1">
              <View testID={`swatch-${s.name}`} className={`h-12 w-12 rounded-sm border border-line ${s.className}`} />
              <Text className="font-body text-body-sm text-ink-muted">{s.name}</Text>
            </View>
          ))}
        </View>
      </View>

      <View className="gap-2">
        <Text className="font-body-semibold text-body-sm text-ink-muted">Títulos (Shippori Mincho)</Text>
        <Text className="font-heading text-h1 text-ink">Minha primeira aula</Text>
        <Text className="font-heading text-h2 text-ink">Números e tempo</Text>
        <Text className="font-heading text-h3 text-ink">Ação · Revisão · Dói</Text>
      </View>

      <View className="gap-2">
        <Text className="font-body-semibold text-body-sm text-ink-muted">Texto (Inter)</Text>
        <Text className="font-body text-body-lg text-ink">Eu não entendo. Ajuda, por favor!</Text>
        <Text className="font-body text-body text-ink">O professor diz: encontre um parceiro.</Text>
        <Text className="font-body-semibold text-body text-ink">Começar · Praticar · Aventura</Text>
        <Text className="font-body text-body-sm text-ink-muted">Quadril, costas, pescoço, mão</Text>
      </View>

      <View className="gap-3">
        <Text className="font-body-semibold text-body-sm text-ink-muted">Componentes</Text>
        <View className="flex-row flex-wrap gap-2">
          <Button title="Começar" />
          <Button title="Praticar" variant="secondary" />
          <Button title="Aventura" variant="quiet" />
        </View>
        <Card className="gap-3">
          <View className="flex-row items-center justify-between">
            <Text className="font-heading text-h3 text-ink">Cumprimentos</Text>
            <Stamp accessibilityLabel="Concluído" />
          </View>
          <ProgressBar progress={0.375} showPercentage />
          <BeltBadge belt="white" />
        </Card>
      </View>
    </ScrollView>
  );
}
