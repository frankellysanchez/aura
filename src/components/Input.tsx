import React, { useState } from 'react';
import {
  KeyboardTypeOptions,
  Text,
  TextInput,
  View,
  ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '@/src/theme/ThemeContext';
import { fontFamily } from '@/src/theme/typography';

type Props = {
  placeholder?: string;
  value: string;
  onChange: (v: string) => void;
  secureTextEntry?: boolean;
  keyboardType?: KeyboardTypeOptions;
  icon?: React.ReactNode;
  trailing?: React.ReactNode;
  style?: ViewStyle;
};

export function Input({
  placeholder,
  value,
  onChange,
  secureTextEntry,
  keyboardType,
  icon,
  trailing,
  style,
}: Props) {
  const { t } = useTheme();
  const focus = useSharedValue(0);
  const [isFocused, setIsFocused] = useState(false);

  const animatedStyle = useAnimatedStyle(() => ({
    borderColor: focus.value === 1 ? t.primary : t.border,
    shadowOpacity: focus.value === 1 ? 1 : 0,
  }));

  return (
    <Animated.View
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
          backgroundColor: t.surface,
          borderWidth: 1,
          borderRadius: 16,
          paddingHorizontal: 16,
          height: 54,
          shadowColor: t.primary,
          shadowOffset: { width: 0, height: 0 },
          shadowRadius: 4,
        },
        animatedStyle,
        style,
      ]}
    >
      {icon && <View style={{ opacity: 0.7 }}>{icon}</View>}
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={t.textSubtle}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        autoCapitalize="none"
        onFocus={() => {
          focus.value = withTiming(1, { duration: 180 });
          setIsFocused(true);
        }}
        onBlur={() => {
          focus.value = withTiming(0, { duration: 180 });
          setIsFocused(false);
        }}
        style={{
          flex: 1,
          fontFamily: fontFamily.sans,
          fontSize: 15,
          color: t.text,
          letterSpacing: -0.1,
        }}
      />
      {trailing}
      {isFocused ? <Text style={{ display: 'none' }}>.</Text> : null}
    </Animated.View>
  );
}
