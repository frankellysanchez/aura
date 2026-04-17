import React from 'react';
import {
  Pressable,
  StyleProp,
  Text,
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

type Variant = 'primary' | 'secondary' | 'ghost';

type Props = {
  children: React.ReactNode;
  onPress?: () => void;
  variant?: Variant;
  full?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  icon?: React.ReactNode;
};

export function Button({
  children,
  onPress,
  variant = 'primary',
  full = true,
  disabled,
  style,
  icon,
}: Props) {
  const { t } = useTheme();
  const scale = useSharedValue(1);

  const base: ViewStyle = {
    height: 54,
    borderRadius: 18,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    alignSelf: full ? 'stretch' : 'flex-start',
    opacity: disabled ? 0.4 : 1,
  };

  const variantStyle: ViewStyle =
    variant === 'primary'
      ? {
          backgroundColor: t.primary,
          shadowColor: t.primary,
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.25,
          shadowRadius: 20,
          elevation: 4,
        }
      : variant === 'secondary'
        ? {
            backgroundColor: 'transparent',
            borderWidth: 1,
            borderColor: t.borderStrong,
          }
        : { backgroundColor: 'transparent' };

  const textColor =
    variant === 'primary' ? '#fff' : variant === 'ghost' ? t.textMuted : t.text;

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={[animatedStyle, style]}>
      <Pressable
        onPressIn={() => {
          scale.value = withTiming(0.98, { duration: 120 });
        }}
        onPressOut={() => {
          scale.value = withTiming(1, { duration: 120 });
        }}
        onPress={disabled ? undefined : onPress}
        style={[base, variantStyle]}
      >
        <Text
          style={{
            fontFamily: fontFamily.sansSemiBold,
            fontSize: 16,
            color: textColor,
            letterSpacing: -0.1,
          }}
        >
          {children}
        </Text>
        {icon && <View>{icon}</View>}
      </Pressable>
    </Animated.View>
  );
}
