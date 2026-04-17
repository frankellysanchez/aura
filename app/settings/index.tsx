import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useRouter } from 'expo-router';

import { useTheme } from '@/src/theme/ThemeContext';
import { fontFamily } from '@/src/theme/typography';

type Item = {
  id: string;
  label: string;
  sub?: string;
  icon: string;
  toggle?: boolean;
  initialOn?: boolean;
};
type Group = { title: string; items: Item[] };

const GROUPS: Group[] = [
  {
    title: 'Cuenta',
    items: [
      { id: 'profile', label: 'Editar perfil', sub: 'María, 28 años', icon: '👤' },
      { id: 'email', label: 'Correo electrónico', sub: 'maria@email.com', icon: '✉' },
      { id: 'pw', label: 'Cambiar contraseña', icon: '🔒' },
    ],
  },
  {
    title: 'Notificaciones',
    items: [
      { id: 'daily', label: 'Recordatorio diario', sub: '21:00', toggle: true, initialOn: true, icon: '🔔' },
      { id: 'aura', label: 'Mensajes de Aura', toggle: true, initialOn: true, icon: '💬' },
      { id: 'weekly', label: 'Resumen semanal', sub: 'Domingos', toggle: true, initialOn: false, icon: '📊' },
    ],
  },
  {
    title: 'Privacidad',
    items: [
      { id: 'biom', label: 'Bloqueo con Face ID', toggle: true, initialOn: true, icon: '🛡' },
      { id: 'data', label: 'Datos y privacidad', icon: '🔐' },
      { id: 'export', label: 'Exportar mis datos', icon: '⤓' },
    ],
  },
  {
    title: 'Preferencias',
    items: [
      { id: 'lang', label: 'Idioma', sub: 'Español', icon: '🌐' },
      { id: 'theme', label: 'Apariencia', sub: 'Sistema', icon: '☾' },
      { id: 'voice', label: 'Voz de Aura', sub: 'Cálida', icon: '🎙' },
    ],
  },
  {
    title: 'Soporte',
    items: [
      { id: 'help', label: 'Centro de ayuda', icon: '?' },
      { id: 'feedback', label: 'Enviar comentarios', icon: '💌' },
      { id: 'tos', label: 'Términos y privacidad', icon: '📄' },
    ],
  },
];

export default function SettingsScreen() {
  const { t } = useTheme();
  const router = useRouter();

  // Build toggles state from initial values once
  const initialToggles: Record<string, boolean> = {};
  for (const g of GROUPS) {
    for (const it of g.items) {
      if (it.toggle) initialToggles[it.id] = it.initialOn ?? false;
    }
  }
  const [toggles, setToggles] = useState(initialToggles);

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <View
        style={[
          styles.topBar,
          { backgroundColor: t.bg, borderBottomColor: t.border },
        ]}
      >
        <Pressable onPress={() => router.back()} hitSlop={10}>
          <Text style={{ color: t.text, fontSize: 20 }}>‹</Text>
        </Pressable>
        <Text
          style={{
            fontFamily: fontFamily.serifItalic,
            fontSize: 22,
            color: t.text,
          }}
        >
          Configuración
        </Text>
        <View style={{ width: 20 }} />
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {GROUPS.map((g) => (
          <View key={g.title} style={{ marginBottom: 28 }}>
            <Text
              style={{
                fontFamily: fontFamily.mono,
                fontSize: 10,
                letterSpacing: 1.4,
                color: t.textSubtle,
                textTransform: 'uppercase',
                paddingHorizontal: 4,
                paddingBottom: 10,
              }}
            >
              {g.title}
            </Text>
            <View
              style={{
                backgroundColor: t.surface,
                borderRadius: 18,
                borderWidth: 1,
                borderColor: t.border,
                overflow: 'hidden',
              }}
            >
              {g.items.map((it, i) => (
                <Row
                  key={it.id}
                  item={it}
                  isFirst={i === 0}
                  toggleOn={toggles[it.id]}
                  onToggle={() =>
                    setToggles((prev) => ({ ...prev, [it.id]: !prev[it.id] }))
                  }
                  onPress={
                    it.id === 'profile'
                      ? () => router.push('/settings/edit-profile')
                      : undefined
                  }
                />
              ))}
            </View>
          </View>
        ))}

        <Pressable
          style={{
            paddingVertical: 14,
            borderRadius: 16,
            marginTop: 12,
            backgroundColor: t.surface,
            borderWidth: 1,
            borderColor: t.border,
            alignItems: 'center',
          }}
        >
          <Text
            style={{
              fontFamily: fontFamily.sansMedium,
              fontSize: 14,
              color: t.coral,
            }}
          >
            Cerrar sesión
          </Text>
        </Pressable>

        <Text
          style={{
            marginTop: 30,
            textAlign: 'center',
            fontFamily: fontFamily.mono,
            fontSize: 10,
            letterSpacing: 1.2,
            color: t.textSubtle,
          }}
        >
          MiTerapia · v2.4.1
        </Text>
      </ScrollView>
    </View>
  );
}

function Row({
  item,
  isFirst,
  toggleOn,
  onToggle,
  onPress,
}: {
  item: Item;
  isFirst: boolean;
  toggleOn: boolean;
  onToggle: () => void;
  onPress?: () => void;
}) {
  const { t } = useTheme();
  return (
    <Pressable
      onPress={item.toggle ? onToggle : onPress}
      style={[
        styles.row,
        !isFirst && { borderTopWidth: 1, borderTopColor: t.border },
      ]}
    >
      <View
        style={{
          width: 32,
          height: 32,
          borderRadius: 9,
          backgroundColor: t.bgSubtle,
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <Text style={{ fontSize: 14, color: t.textMuted }}>{item.icon}</Text>
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text
          style={{ fontFamily: fontFamily.sans, fontSize: 14, color: t.text }}
        >
          {item.label}
        </Text>
        {item.sub && (
          <Text
            style={{
              fontFamily: fontFamily.sans,
              fontSize: 12,
              color: t.textMuted,
              marginTop: 2,
            }}
          >
            {item.sub}
          </Text>
        )}
      </View>
      {item.toggle ? (
        <Toggle value={toggleOn} />
      ) : (
        <Text style={{ color: t.textSubtle, fontSize: 14 }}>›</Text>
      )}
    </Pressable>
  );
}

function Toggle({ value }: { value: boolean }) {
  const { t } = useTheme();
  const progress = useSharedValue(value ? 1 : 0);
  progress.value = withTiming(value ? 1 : 0, { duration: 200 });

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: progress.value * 18 }],
  }));
  const trackStyle = useAnimatedStyle(() => ({
    backgroundColor:
      progress.value > 0.5 ? t.primary : t.borderStrong,
  }));

  return (
    <Animated.View style={[styles.track, trackStyle]}>
      <Animated.View style={[styles.thumb, thumbStyle]} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  topBar: {
    paddingTop: 62,
    paddingHorizontal: 20,
    paddingBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  track: {
    width: 42,
    height: 24,
    borderRadius: 12,
    padding: 2,
    justifyContent: 'center',
  },
  thumb: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 3,
    elevation: 2,
  },
});
