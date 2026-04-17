import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/src/theme/ThemeContext';
import { fontFamily } from '@/src/theme/typography';

const LABELS = ['Muy débil', 'Débil', 'Buena', 'Fuerte'] as const;

export function computeStrength(pw: string): 0 | 1 | 2 | 3 {
  if (pw.length >= 12) return 3;
  if (pw.length >= 8) return 2;
  if (pw.length >= 4) return 1;
  return 0;
}

export function PasswordStrength({ value }: { value: string }) {
  const { t } = useTheme();
  const strength = computeStrength(value);
  const colors: [string, string, string, string] = [
    t.borderStrong,
    t.coral,
    '#E5B776',
    t.sage,
  ];
  const activeColor = colors[strength];

  return (
    <View style={{ gap: 4 }}>
      <View style={styles.bars}>
        {[0, 1, 2, 3].map((i) => (
          <View
            key={i}
            style={[
              styles.bar,
              { backgroundColor: i < strength ? activeColor : t.borderStrong },
            ]}
          />
        ))}
      </View>
      <Text
        style={{
          fontFamily: fontFamily.mono,
          fontSize: 10,
          letterSpacing: 1.2,
          color: value ? activeColor : t.textSubtle,
          textTransform: 'uppercase',
        }}
      >
        {value ? LABELS[strength] : 'Empieza a escribir'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  bars: { flexDirection: 'row', gap: 4 },
  bar: { flex: 1, height: 4, borderRadius: 2 },
});
