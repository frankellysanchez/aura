import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '@/src/theme/ThemeContext';
import { fontFamily } from '@/src/theme/typography';

const AnimatedIonicons = Animated.createAnimatedComponent(Ionicons);

type IonName = React.ComponentProps<typeof Ionicons>['name'];
type TabMeta = {
  label: string;
  icon?: string;
  ion?: IonName;
  /** Per-tab optical override — some glyphs render smaller than their
   *  pt size suggests (e.g. ∿). */
  iconSize?: number;
};

// Unicode glyphs keep the minimalist aesthetic; profile uses a vector
// outline because no single Unicode char reads cleanly as "person".
const TAB_META: Record<string, TabMeta> = {
  index: { label: 'Inicio', icon: '⌂' },
  chat: { label: 'Aura', icon: '◎' },
  practice: { label: 'Práctica', icon: '⊙', iconSize: 26 },
  progress: { label: 'Progreso', icon: '∿', iconSize: 28 },
  profile: { label: 'Perfil', ion: 'person-outline' },
};

export function TabBar({ state, navigation }: BottomTabBarProps) {
  const { t, shadowLg } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.container,
        { paddingBottom: Math.max(insets.bottom, 20) },
      ]}
      pointerEvents="box-none"
    >
      <LinearGradient
        colors={['transparent', t.bg]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.5 }}
        pointerEvents="none"
      />
      <View
        style={[
          styles.bar,
          {
            backgroundColor: t.surface,
            borderColor: t.border,
          },
          shadowLg,
        ]}
      >
        {state.routes.map((route, index) => {
          const meta = TAB_META[route.name];
          if (!meta) return null;
          const isFocused = state.index === index;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              Haptics.selectionAsync().catch(() => {});
              navigation.navigate(route.name);
            }
          };

          return (
            <TabButton
              key={route.key}
              label={meta.label}
              icon={meta.icon}
              ion={meta.ion}
              iconSize={meta.iconSize}
              isFocused={isFocused}
              onPress={onPress}
            />
          );
        })}
      </View>
    </View>
  );
}

function TabButton({
  label,
  icon,
  ion,
  iconSize,
  isFocused,
  onPress,
}: {
  label: string;
  icon?: string;
  ion?: IonName;
  iconSize?: number;
  isFocused: boolean;
  onPress: () => void;
}) {
  const { t } = useTheme();
  const progress = useSharedValue(isFocused ? 1 : 0);

  // Animate whenever focus changes. Re-assigning the target drives withTiming.
  progress.value = withTiming(isFocused ? 1 : 0, { duration: 200 });

  const pillStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      ['rgba(0,0,0,0)', t.primary]
    ),
  }));

  const iconStyle = useAnimatedStyle(() => ({
    color: interpolateColor(
      progress.value,
      [0, 1],
      [t.textMuted, '#ffffff']
    ),
  }));

  return (
    <Pressable onPress={onPress} style={styles.tabBtn}>
      <Animated.View style={[styles.tabInner, pillStyle]}>
        {ion ? (
          <AnimatedIonicons name={ion} size={iconSize ?? 20} style={iconStyle} />
        ) : (
          <Animated.Text
            style={[
              {
                fontSize: iconSize ?? 22,
                fontFamily: fontFamily.sansMedium,
              },
              iconStyle,
            ]}
          >
            {icon}
          </Animated.Text>
        )}
        {isFocused && (
          <Text
            style={{
              fontFamily: fontFamily.sansSemiBold,
              fontSize: 9,
              letterSpacing: 0.3,
              color: '#fff',
              marginTop: 2,
            }}
          >
            {label}
          </Text>
        )}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 20,
  },
  bar: {
    borderRadius: 24,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 4,
    paddingVertical: 8,
  },
  tabBtn: {
    flex: 1,
    height: 48,
  },
  tabInner: {
    flex: 1,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
