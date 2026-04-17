import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { StateScreen, type StateKind } from '@/src/components/states/StateScreen';
import { useTheme } from '@/src/theme/ThemeContext';
import { fontFamily } from '@/src/theme/typography';

type DemoItem = {
  kind: StateKind;
  label: string;
  hint: string;
  tone: 'primary' | 'coral' | 'sage';
};

const DEMOS: DemoItem[] = [
  { kind: 'empty-journal', label: 'Empty · Journal', hint: 'Diario sin entradas', tone: 'coral' },
  { kind: 'empty-chat', label: 'Empty · Chat', hint: 'Sin conversaciones', tone: 'primary' },
  { kind: 'empty-progress', label: 'Empty · Progress', hint: 'Sin datos de mood aún', tone: 'sage' },
  { kind: 'loading', label: 'Loading', hint: 'Aura pensando', tone: 'primary' },
  { kind: 'offline', label: 'Offline', hint: 'Sin conexión', tone: 'coral' },
  { kind: 'error-aura', label: 'Error · Aura', hint: 'Aura no disponible', tone: 'coral' },
];

export default function StatesDemoScreen() {
  const { t } = useTheme();
  const router = useRouter();
  const [active, setActive] = useState<StateKind | null>(null);

  if (active !== null) {
    return (
      <View style={{ flex: 1, backgroundColor: t.bg }}>
        <View
          style={[
            styles.topBar,
            { borderBottomColor: t.border, backgroundColor: t.bg },
          ]}
        >
          <Pressable onPress={() => setActive(null)} hitSlop={10}>
            <Text style={{ color: t.text, fontSize: 20 }}>‹</Text>
          </Pressable>
          <Text
            style={{
              fontFamily: fontFamily.mono,
              fontSize: 11,
              letterSpacing: 1.4,
              color: t.textMuted,
              textTransform: 'uppercase',
            }}
          >
            {active}
          </Text>
          <View style={{ width: 20 }} />
        </View>
        <StateScreen kind={active} onAction={() => setActive(null)} />
      </View>
    );
  }

  const toneColor = { primary: t.primary, sage: t.sage, coral: t.coral } as const;
  const toneTint = { primary: t.primaryTint, sage: t.sageTint, coral: t.coralTint } as const;

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <View style={[styles.topBar, { borderBottomColor: t.border }]}>
        <Pressable onPress={() => router.back()} hitSlop={10}>
          <Text style={{ color: t.text, fontSize: 20 }}>‹</Text>
        </Pressable>
        <Text style={{ fontFamily: fontFamily.serifItalic, fontSize: 22, color: t.text }}>
          Estados
        </Text>
        <View style={{ width: 20 }} />
      </View>

      <ScrollView
        contentContainerStyle={{ padding: 24, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        <Text
          style={{
            fontFamily: fontFamily.mono,
            fontSize: 11,
            letterSpacing: 1.4,
            color: t.primary,
            textTransform: 'uppercase',
            marginBottom: 8,
          }}
        >
          Vista previa
        </Text>
        <Text
          style={{
            fontFamily: fontFamily.serifItalic,
            fontSize: 30,
            lineHeight: 34,
            letterSpacing: -0.8,
            color: t.text,
          }}
        >
          Los 6 estados de la app
        </Text>
        <Text
          style={{
            fontFamily: fontFamily.sans,
            fontSize: 14,
            lineHeight: 22,
            color: t.textMuted,
            marginTop: 10,
          }}
        >
          Vacío, cargando, sin conexión y error. Toca cualquiera para ver cómo
          se muestra cuando aparece de verdad en la app.
        </Text>

        <View style={{ marginTop: 24, gap: 10 }}>
          {DEMOS.map((d) => (
            <Pressable
              key={d.kind}
              onPress={() => setActive(d.kind)}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 14,
                padding: 16,
                borderRadius: 18,
                backgroundColor: t.surface,
                borderWidth: 1,
                borderColor: t.border,
              }}
            >
              <View
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 5,
                  backgroundColor: toneColor[d.tone],
                }}
              />
              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    fontFamily: fontFamily.sansSemiBold,
                    fontSize: 14,
                    color: t.text,
                  }}
                >
                  {d.label}
                </Text>
                <Text
                  style={{
                    fontFamily: fontFamily.sans,
                    fontSize: 12,
                    color: t.textMuted,
                    marginTop: 2,
                  }}
                >
                  {d.hint}
                </Text>
              </View>
              <View
                style={{
                  paddingVertical: 4,
                  paddingHorizontal: 10,
                  borderRadius: 999,
                  backgroundColor: toneTint[d.tone],
                }}
              >
                <Text
                  style={{
                    fontFamily: fontFamily.mono,
                    fontSize: 10,
                    letterSpacing: 0.8,
                    color: toneColor[d.tone],
                    textTransform: 'uppercase',
                  }}
                >
                  Ver
                </Text>
              </View>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </View>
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
});
