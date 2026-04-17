import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MotiView } from 'moti';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';

import { useTheme } from '@/src/theme/ThemeContext';
import { fontFamily } from '@/src/theme/typography';

const TAB_META: Record<string, { label: string; icon: string }> = {
  index: { label: 'Inicio', icon: '⌂' },
  chat: { label: 'Aura', icon: '◎' },
  practice: { label: 'Práctica', icon: '⊙' },
  progress: { label: 'Progreso', icon: '∿' },
  profile: { label: 'Perfil', icon: '☻' },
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
              navigation.navigate(route.name);
            }
          };

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              style={styles.tabBtn}
            >
              <MotiView
                animate={{
                  backgroundColor: isFocused ? t.primary : 'transparent',
                }}
                transition={{ type: 'timing', duration: 200 }}
                style={[styles.tabInner]}
              >
                <Text
                  style={{
                    color: isFocused ? '#fff' : t.textMuted,
                    fontSize: 18,
                    fontFamily: fontFamily.sansMedium,
                  }}
                >
                  {meta.icon}
                </Text>
                {isFocused && (
                  <MotiView
                    from={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ type: 'timing', duration: 300 }}
                  >
                    <Text
                      style={{
                        fontFamily: fontFamily.sansSemiBold,
                        fontSize: 9,
                        letterSpacing: 0.3,
                        color: '#fff',
                      }}
                    >
                      {meta.label}
                    </Text>
                  </MotiView>
                )}
              </MotiView>
            </Pressable>
          );
        })}
      </View>
    </View>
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
    gap: 0,
  },
});
