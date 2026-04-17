import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { AuraOrb } from '@/src/components/AuraOrb';
import { useTheme } from '@/src/theme/ThemeContext';
import { fontFamily } from '@/src/theme/typography';

const DAYS = [6.2, 7.0, 5.5, 6.8, 7.8, 7.2, 8.0];
const LABELS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
const MAX = 10;

export default function ProgressScreen() {
  const { t, shadow } = useTheme();

  const heatmap = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        day: i + 1,
        level: Math.random() > 0.3 ? Math.random() : 0,
      })),
    []
  );

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: t.bg }}
      contentContainerStyle={{ paddingBottom: 120 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={{ paddingHorizontal: 24, paddingTop: 70, paddingBottom: 20 }}>
        <Text style={{ fontFamily: fontFamily.mono, fontSize: 11, letterSpacing: 1.2, color: t.textMuted, textTransform: 'uppercase' }}>
          Tu camino
        </Text>
        <Text style={{ fontFamily: fontFamily.serifItalic, fontSize: 34, letterSpacing: -0.8, lineHeight: 37, color: t.text, marginTop: 8 }}>
          Progreso
        </Text>
      </View>

      {/* weekly mood chart */}
      <View style={{ paddingHorizontal: 20 }}>
        <View style={[styles.card, { backgroundColor: t.surface, borderColor: t.border, padding: 22 }, shadow]}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 4 }}>
            <Text style={{ fontFamily: fontFamily.sansSemiBold, fontSize: 13, color: t.text }}>Esta semana</Text>
            <Text style={{ fontFamily: fontFamily.mono, fontSize: 10, color: t.sage }}>↑ +12% vs semana pasada</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6, marginBottom: 18 }}>
            <Text style={{ fontFamily: fontFamily.serifItalicMedium, fontSize: 44, color: t.text, letterSpacing: -1.2, lineHeight: 44 }}>
              7.2
            </Text>
            <Text style={{ fontSize: 22 }}>🙂</Text>
            <Text style={{ fontFamily: fontFamily.sans, fontSize: 12, color: t.textMuted, marginLeft: 4 }}>
              mood promedio
            </Text>
          </View>

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 120, gap: 6 }}>
            {DAYS.map((v, i) => {
              const isLast = i === DAYS.length - 1;
              return (
                <View key={i} style={{ flex: 1, alignItems: 'center', gap: 6 }}>
                  <View style={{ width: '100%', height: `${(v / MAX) * 100}%`, position: 'relative' }}>
                    {isLast && (
                      <Text
                        style={{
                          position: 'absolute',
                          top: -24,
                          left: 0,
                          right: 0,
                          textAlign: 'center',
                          fontFamily: fontFamily.monoMedium,
                          fontSize: 10,
                          color: t.primary,
                        }}
                      >
                        {v}
                      </Text>
                    )}
                    <LinearGradient
                      colors={
                        isLast
                          ? [t.coral, t.primary]
                          : [t.primary + '33', t.primary + '77']
                      }
                      style={{ flex: 1, borderRadius: 8 }}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 0, y: 1 }}
                    />
                  </View>
                  <Text
                    style={{
                      fontFamily: isLast ? fontFamily.sansSemiBold : fontFamily.sans,
                      fontSize: 11,
                      color: t.textMuted,
                    }}
                  >
                    {LABELS[i]}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>
      </View>

      {/* stats grid */}
      <View style={{ paddingHorizontal: 20, paddingTop: 14, flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {[
          { label: 'Días activo', value: '14', sub: 'este mes', tone: t.primary, icon: '📅' },
          { label: 'Ejercicios', value: '8', sub: 'completados', tone: t.sage, icon: '🌿' },
          { label: 'Diario', value: '6', sub: 'entradas', tone: t.coral, icon: '📔' },
          { label: 'Chats', value: '23', sub: 'con Aura', tone: t.primary, icon: '💬' },
        ].map((s) => (
          <View
            key={s.label}
            style={{
              width: '48.5%',
              backgroundColor: t.surface,
              borderRadius: 22,
              padding: 16,
              borderWidth: 1,
              borderColor: t.border,
            }}
          >
            <Text style={{ fontSize: 20, marginBottom: 4 }}>{s.icon}</Text>
            <Text style={{ fontFamily: fontFamily.serifItalicMedium, fontSize: 28, color: s.tone, letterSpacing: -0.5, lineHeight: 28 }}>
              {s.value}
            </Text>
            <Text style={{ fontFamily: fontFamily.sansMedium, fontSize: 12, color: t.text, marginTop: 6 }}>
              {s.label}
            </Text>
            <Text style={{ fontFamily: fontFamily.sans, fontSize: 11, color: t.textSubtle }}>{s.sub}</Text>
          </View>
        ))}
      </View>

      {/* Aura insights */}
      <View style={{ paddingHorizontal: 20, paddingTop: 20 }}>
        <Text style={{ fontFamily: fontFamily.sansSemiBold, fontSize: 13, color: t.textMuted, paddingHorizontal: 4, paddingBottom: 10 }}>
          Insights de Aura
        </Text>
        <LinearGradient
          colors={[t.sageTint, t.primaryTint]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            borderRadius: 22,
            paddingVertical: 18,
            paddingHorizontal: 18,
            paddingLeft: 60,
            borderWidth: 1,
            borderColor: t.border,
            position: 'relative',
          }}
        >
          <View style={{ position: 'absolute', top: 14, left: 14 }}>
            <AuraOrb size={34} speed={0.6} />
          </View>
          <Text style={{ fontFamily: fontFamily.serifItalic, fontSize: 16, color: t.text, lineHeight: 22 }}>
            &ldquo;Tu ánimo ha mejorado un 23% este mes. Los ejercicios de respiración parecen ser los que más te ayudan.&rdquo;
          </Text>
          <Text style={{ marginTop: 10, fontFamily: fontFamily.mono, fontSize: 10, color: t.textSubtle, letterSpacing: 1, textTransform: 'uppercase' }}>
            — observación de aura
          </Text>
        </LinearGradient>
      </View>

      {/* heatmap */}
      <View style={{ paddingHorizontal: 20, paddingTop: 20 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 4, paddingBottom: 10 }}>
          <Text style={{ fontFamily: fontFamily.sansSemiBold, fontSize: 13, color: t.textMuted }}>Abril 2026</Text>
          <Text style={{ fontFamily: fontFamily.mono, fontSize: 10, color: t.textSubtle }}>14 de 17 días</Text>
        </View>
        <View style={{ backgroundColor: t.surface, borderRadius: 22, padding: 18, borderWidth: 1, borderColor: t.border }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {heatmap.map((d, i) => {
              const a = d.level;
              const bg =
                a === 0
                  ? t.surfaceSubtle
                  : a < 0.3
                    ? t.primary + '33'
                    : a < 0.5
                      ? t.primary + '66'
                      : a < 0.7
                        ? t.primary + '99'
                        : t.primary;
              return (
                <View
                  key={i}
                  style={{
                    width: '12.5%',
                    aspectRatio: 1,
                    borderRadius: 7,
                    backgroundColor: bg,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Text style={{ fontFamily: fontFamily.mono, fontSize: 9, color: a > 0.5 ? '#fff' : t.textSubtle }}>
                    {d.day}
                  </Text>
                </View>
              );
            })}
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 14 }}>
            <Text style={{ fontFamily: fontFamily.mono, fontSize: 10, color: t.textSubtle, letterSpacing: 0.8, textTransform: 'uppercase' }}>
              Menos
            </Text>
            {[t.surfaceSubtle, t.primary + '33', t.primary + '66', t.primary + '99', t.primary].map((c, i) => (
              <View key={i} style={{ width: 14, height: 14, borderRadius: 4, backgroundColor: c }} />
            ))}
            <Text style={{ fontFamily: fontFamily.mono, fontSize: 10, color: t.textSubtle, letterSpacing: 0.8, textTransform: 'uppercase' }}>
              Más
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 28, borderWidth: 1 },
});
