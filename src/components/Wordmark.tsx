import React from 'react';
import { Text } from 'react-native';
import { useTheme } from '@/src/theme/ThemeContext';
import { fontFamily } from '@/src/theme/typography';

type Props = {
  size?: number;
  color?: string;
};

export function Wordmark({ size = 42, color }: Props) {
  const { t } = useTheme();
  return (
    <Text
      style={{
        fontFamily: fontFamily.serifItalic,
        fontSize: size,
        color: color ?? t.text,
        letterSpacing: -0.02 * size,
        lineHeight: size,
      }}
    >
      MiTerapia
    </Text>
  );
}
