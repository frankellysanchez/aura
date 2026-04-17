import React from 'react';
import { Text, View } from 'react-native';
import { useTheme } from '@/src/theme/ThemeContext';
import { fontFamily } from '@/src/theme/typography';

type Props = {
  eyebrow: string;
  eyebrowColor?: 'primary' | 'sage' | 'coral';
  title: string;
  subtitle?: string;
};

/** Consistent eyebrow + H1 + subtitle header used by every auth screen. */
export function AuthHeader({ eyebrow, eyebrowColor = 'primary', title, subtitle }: Props) {
  const { t } = useTheme();
  const color = { primary: t.primary, sage: t.sage, coral: t.coral }[eyebrowColor];

  return (
    <View style={{ marginBottom: 36 }}>
      <Text
        style={{
          fontFamily: fontFamily.mono,
          fontSize: 11,
          letterSpacing: 1.4,
          color,
          textTransform: 'uppercase',
          marginBottom: 14,
        }}
      >
        {eyebrow}
      </Text>
      <Text
        style={{
          fontFamily: fontFamily.serifItalic,
          fontSize: 38,
          lineHeight: 40,
          letterSpacing: -1,
          color: t.text,
        }}
      >
        {title}
      </Text>
      {subtitle && (
        <Text
          style={{
            fontFamily: fontFamily.sans,
            fontSize: 14,
            color: t.textMuted,
            marginTop: 14,
            lineHeight: 21,
          }}
        >
          {subtitle}
        </Text>
      )}
    </View>
  );
}
