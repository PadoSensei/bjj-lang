import React from 'react';
import { Modal, Pressable, View } from 'react-native';
import { getLexicalItem, getPortugueseHelp, toVocabularyItem } from '../../../content/registry';
import { Button } from '../../../components/dojo';
import { pt } from '../../../i18n/pt';
import { GlossContent } from './GlossContent';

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
        className="flex-1 bg-black/50"
        onPress={onClose}
        accessibilityRole="button"
        accessibilityLabel={pt.reader.gloss.closeA11y}
      />
      {item ? (
        <View
          className="gap-4 rounded-t-md border-t border-line bg-paper p-5 pb-8"
          testID="gloss-sheet"
          accessibilityViewIsModal
        >
          <GlossContent vocab={toVocabularyItem(item)} explanation={help} testID="gloss-vocab" />
          <Button title={pt.reader.gloss.close} variant="secondary" onPress={onClose} testID="gloss-close-btn" />
        </View>
      ) : null}
    </Modal>
  );
};
