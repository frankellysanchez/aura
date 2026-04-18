import React from 'react';
import type { ViewStyle } from 'react-native';
import { MotiView } from 'moti';

import { useTheme } from '@/src/theme/ThemeContext';

type Props = {
  width?: ViewStyle['width'];
  height?: ViewStyle['height'];
  radius?: number;
  style?: ViewStyle;
};

/**
 * Shimmering placeholder block. Matches the theme's surface-subtle tone
 * and gently pulses between two shades so the user perceives activity
 * while data is fetching.
 */
export function Skeleton({ width = '100%', height = 16, radius = 8, style }: Props) {
  const { t } = useTheme();
  return (
    <MotiView
      from={{ opacity: 0.55 }}
      animate={{ opacity: 1 }}
      transition={{
        type: 'timing',
        duration: 900,
        loop: true,
        repeatReverse: true,
      }}
      style={[
        {
          width,
          height,
          borderRadius: radius,
          backgroundColor: t.surfaceSubtle,
        },
        style,
      ]}
    />
  );
}
