import React from 'react';
import { Text, View } from 'react-native';

/**
 * Throwaway check that Tailwind classes work (UI-2). Replaced by the real
 * arcade components in UI-4; safe to delete then.
 */
export function NativeWindProbe() {
  return (
    <View testID="nativewind-probe" className="bg-[#0B1020] p-4 border-4 border-[#22E6F2]">
      <Text className="text-[#F4F6FF] text-base font-bold">NativeWind OK</Text>
    </View>
  );
}
