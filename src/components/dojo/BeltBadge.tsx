import React from 'react';
import { Text, View } from 'react-native';
import { BeltType, colors } from '../../theme/tokens';

export interface DojoBeltBadgeProps {
  belt: BeltType;
  label?: string;
  testID?: string;
}

/** Belt milestone label. The belt colours keep their real meaning (DOJO_STYLE.md). */
export const BeltBadge: React.FC<DojoBeltBadgeProps> = ({ belt, label, testID = 'belt-badge' }) => {
  const config = colors.belts[belt] || colors.belts.white;
  const displayLabel = label || config.label;

  return (
    <View
      testID={testID}
      accessibilityRole="text"
      accessibilityLabel={`Belt milestone: ${displayLabel}`}
      className="flex-row items-center self-start rounded-sm border px-3 py-1"
      style={{ backgroundColor: config.belt, borderColor: config.border }}
    >
      <Text className="font-body-semibold text-body-sm" style={{ color: config.text }}>
        {displayLabel}
      </Text>
    </View>
  );
};
