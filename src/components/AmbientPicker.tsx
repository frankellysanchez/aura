import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/src/theme/ThemeContext';
import { fontFamily } from '@/src/theme/typography';
import { ENABLED_AMBIENT_TRACKS } from '@/src/data/ambient';
import {
  getCurrentAmbientSlug,
  playAmbient,
  stopAmbient,
} from '@/src/lib/ambient';

/**
 * Floating chip that lets the user start / stop an ambient loop during
 * an exercise. Renders nothing when no tracks are bundled, so it just
 * disappears until Frank drops the MP3s in assets/sounds/ambient/.
 */
export function AmbientPicker() {
  const { t } = useTheme();
  const [active, setActive] = useState<string | null>(getCurrentAmbientSlug());

  if (ENABLED_AMBIENT_TRACKS.length === 0) return null;

  const toggle = (slug: string) => {
    if (active === slug) {
      stopAmbient();
      setActive(null);
    } else {
      playAmbient(slug);
      setActive(slug);
    }
  };

  return (
    <View
      style={[
        styles.wrap,
        { backgroundColor: t.surface, borderColor: t.border },
      ]}
    >
      <Text
        style={{
          fontFamily: fontFamily.mono,
          fontSize: 9,
          letterSpacing: 1.2,
          color: t.textSubtle,
          textTransform: 'uppercase',
          marginRight: 6,
        }}
      >
        Ambiente
      </Text>
      {ENABLED_AMBIENT_TRACKS.map((track) => {
        const on = active === track.slug;
        return (
          <Pressable
            key={track.slug}
            onPress={() => toggle(track.slug)}
            accessibilityLabel={`${on ? 'Detener' : 'Activar'} sonido de ${track.label}`}
            style={{
              width: 32,
              height: 32,
              borderRadius: 16,
              backgroundColor: on ? t.primary : t.surfaceSubtle,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ fontSize: 15 }}>{track.emoji}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'center',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
    borderWidth: 1,
  },
});
