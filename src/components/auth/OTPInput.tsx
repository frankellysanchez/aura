import React, { useRef } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { useTheme } from '@/src/theme/ThemeContext';
import { fontFamily } from '@/src/theme/typography';

type Props = {
  value: string[];
  onChange: (next: string[]) => void;
  length?: number;
};

/** Multi-box OTP input. 6 digits by default. Auto-advances; backspace moves back. */
export function OTPInput({ value, onChange, length = 6 }: Props) {
  const { t } = useTheme();
  const refs = useRef<(TextInput | null)[]>([]);

  function setDigit(index: number, raw: string) {
    if (!/^\d?$/.test(raw)) return;
    const next = [...value];
    next[index] = raw;
    onChange(next);
    if (raw && index < length - 1) refs.current[index + 1]?.focus();
  }

  function onKeyPress(index: number, key: string) {
    if (key === 'Backspace' && !value[index] && index > 0) {
      refs.current[index - 1]?.focus();
    }
  }

  return (
    <View style={styles.row}>
      {Array.from({ length }).map((_, i) => {
        const d = value[i] ?? '';
        return (
          <TextInput
            key={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            value={d}
            onChangeText={(v) => setDigit(i, v.slice(-1))}
            onKeyPress={(e) => onKeyPress(i, e.nativeEvent.key)}
            maxLength={1}
            keyboardType="number-pad"
            style={[
              styles.box,
              {
                backgroundColor: t.surface,
                borderColor: d ? t.primary : t.border,
                color: t.text,
              },
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8, justifyContent: 'space-between' },
  box: {
    width: 46,
    height: 58,
    borderRadius: 14,
    borderWidth: 1.5,
    fontFamily: fontFamily.serifItalic,
    fontSize: 26,
    textAlign: 'center',
  },
});
