import React from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { getLexicalItem, getPortugueseHelp, toVocabularyItem } from '../../../content/registry';
import { Button } from '../../../components/ui/Button';
import { ContextualVocabularyView } from '../../vocabulary/components/ContextualVocabularyView';
import { pt } from '../../../i18n/pt';
import { colors, radii, spacing } from '../../../theme/tokens';

export interface GlossSheetProps {
  /** The item to explain, or null when the sheet is closed. */
  itemId: string | null;
  onClose: () => void;
}

/**
 * The tap-to-understand sheet: the English word, its Portuguese translation,
 * a Portuguese explanation (ADR-009) and the example sentence.
 */
export const GlossSheet: React.FC<GlossSheetProps> = ({ itemId, onClose }) => {
  const item = itemId ? getLexicalItem(itemId) : undefined;
  const help = itemId ? getPortugueseHelp(itemId) : undefined;

  return (
    <Modal visible={!!item} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable
        style={styles.backdrop}
        onPress={onClose}
        accessibilityRole="button"
        accessibilityLabel={pt.reader.gloss.closeA11y}
      />
      {item ? (
        <View style={styles.sheet} testID="gloss-sheet" accessibilityViewIsModal>
          <ContextualVocabularyView
            vocab={toVocabularyItem(item)}
            direction="en->pt-BR"
            explanation={help}
            explanationLabel={pt.reader.gloss.meaningLabel}
            showContextExplanation={!!help}
            testID="gloss-vocab"
          />
          <Button title={pt.reader.gloss.close} variant="secondary" onPress={onClose} testID="gloss-close-btn" />
        </View>
      ) : null}
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  sheet: {
    gap: spacing.md,
    padding: spacing.lg,
    paddingBottom: spacing.xl,
    backgroundColor: colors.background,
    borderTopLeftRadius: radii.lg,
    borderTopRightRadius: radii.lg,
    borderTopWidth: 1,
    borderColor: colors.surfaceBorder,
  },
});
