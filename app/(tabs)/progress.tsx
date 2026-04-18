import React, { useMemo } from 'react';
import { Dimensions, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { AuraOrb } from '@/src/components/AuraOrb';
import { useTheme } from '@/src/theme/ThemeContext';
import { fontFamily } from '@/src/theme/typography';
import { Skeleton } from '@/src/components/Skeleton';
import { useUserStats } from '@/src/features/stats/useUserStats';
import { useAuraInsight } from '@/src/features/stats/useAuraInsight';

const LABELS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
const MOOD_SCALE_MAX = 5;
const SD_TZ = 'America/Santo_Domingo';

// Heatmap grid — 7 cells per row (L-M-X-J-V-S-D rhythm), 4 rows = 28 days.
// Computing the tile width in px from screen width gives us true squares
// at any device size; percentages + gap caused a jagged 'squashed' grid.
const HEAT_COLS = 7;
const HEAT_GAP = 6;
const HEAT_CARD_PAD = 18; // padding inside the card
const HEAT_SCREEN_PAD = 20; // paddingHorizontal of the section
const HEAT_TILE = Math.floor(
  (Dimensions.get('window').width -
    HEAT_SCREEN_PAD * 2 -
    HEAT_CARD_PAD * 2 -
    HEAT_GAP * (HEAT_COLS - 1)) /
    HEAT_COLS
);

function moodEmoji(avg: number): string {
  if (avg === 0) return '·';
  if (avg >= 4.5) return '😊';
  if (avg >= 3.5) return '🙂';
  if (avg >= 2.5) return '😐';
  if (avg >= 1.5) return '😟';
  return '😔';
}

function monthTitleEs(): string {
  const fmt = new Intl.DateTimeFormat('es-DO', {
    timeZone: SD_TZ,
    month: 'long',
    year: 'numeric',
  }).format(new Date());
  return fmt.replace(/^./, (c) => c.toUpperCase());
}

/** Index (0=Mon … 6=Sun) of today in Santo Domingo. */
function todayDowIndex(): number {
  const short = new Intl.DateTimeFormat('en-US', {
    timeZone: SD_TZ,
    weekday: 'short',
  }).format(new Date());
  return ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(short);
}

export default function ProgressScreen() {
  const { t, shadow } = useTheme();
  const { data: stats, isLoading: statsLoading } = useUserStats();
  const { data: insight, isLoading: insightLoading } = useAuraInsight();
  const loadingTop = statsLoading && !stats;

  const todayDow = useMemo(() => todayDowIndex(), []);
  const monthTitle = useMemo(() => monthTitleEs(), []);

  const weekly = stats?.weekly ?? { values: [0, 0, 0, 0, 0, 0, 0], average: 0, deltaVsLastWeek: null };
  const heatmap = stats?.heatmap ?? [];
  const totals = stats?.totals ?? { exercises: 0, journal: 0, auraMessages: 0 };
  const month = stats?.month ?? { activeDays: 0, daysInMonthSoFar: 0 };

  const deltaLabel = (() => {
    if (weekly.deltaVsLastWeek == null) return 'Primera semana de datos';
    const d = weekly.deltaVsLastWeek;
    if (Math.abs(d) < 0.05) return 'Igual que la semana pasada';
    const arrow = d > 0 ? '↑' : '↓';
    const sign = d > 0 ? '+' : '';
    return `${arrow} ${sign}${d.toFixed(1)} pts vs semana pasada`;
  })();

  const deltaColor =
    weekly.deltaVsLastWeek == null
      ? t.textSubtle
      : weekly.deltaVsLastWeek >= 0
        ? t.sage
        : t.coral;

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
            <Text style={{ fontFamily: fontFamily.mono, fontSize: 10, color: deltaColor }}>{deltaLabel}</Text>
          </View>
          <View style={{ marginBottom: 18 }}>
            {loadingTop ? (
              <Skeleton width={120} height={48} radius={8} />
            ) : (
              <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 10 }}>
                <Text style={{ fontFamily: fontFamily.serifItalicMedium, fontSize: 44, color: t.text, letterSpacing: -1.2, lineHeight: 48 }}>
                  {weekly.average > 0 ? weekly.average.toFixed(1) : '—'}
                </Text>
                <Text style={{ fontSize: 24 }}>{moodEmoji(weekly.average)}</Text>
              </View>
            )}
            <Text
              style={{
                fontFamily: fontFamily.mono,
                fontSize: 10,
                letterSpacing: 1.2,
                color: t.textSubtle,
                textTransform: 'uppercase',
                marginTop: 6,
              }}
            >
              Mood promedio
            </Text>
          </View>

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 120, gap: 6 }}>
            {weekly.values.map((v, i) => {
              const isToday = i === todayDow;
              const hasData = v > 0;
              const pct = hasData ? (v / MOOD_SCALE_MAX) * 100 : 0;
              return (
                <View key={i} style={{ flex: 1, alignItems: 'center', gap: 6 }}>
                  <View style={{ width: '100%', height: '100%', justifyContent: 'flex-end', position: 'relative' }}>
                    {isToday && hasData && (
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
                        {v.toFixed(1)}
                      </Text>
                    )}
                    {hasData ? (
                      <LinearGradient
                        colors={
                          isToday
                            ? [t.coral, t.primary]
                            : [t.primary + '33', t.primary + '77']
                        }
                        style={{ height: `${pct}%`, borderRadius: 8, minHeight: 4 }}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 0, y: 1 }}
                      />
                    ) : (
                      <View style={{ height: 4, borderRadius: 2, backgroundColor: t.surfaceSubtle }} />
                    )}
                  </View>
                  <Text
                    style={{
                      fontFamily: isToday ? fontFamily.sansSemiBold : fontFamily.sans,
                      fontSize: 11,
                      color: isToday ? t.text : t.textMuted,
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
          {
            label: 'Días activo',
            value: String(month.activeDays),
            sub: 'este mes',
            tone: t.primary,
            icon: '📅',
          },
          {
            label: 'Ejercicios',
            value: String(totals.exercises),
            sub: 'completados',
            tone: t.sage,
            icon: '🌿',
          },
          {
            label: 'Diario',
            value: String(totals.journal),
            sub: totals.journal === 1 ? 'entrada' : 'entradas',
            tone: t.coral,
            icon: '📔',
          },
          {
            label: 'Mensajes',
            value: String(totals.auraMessages),
            sub: 'con Aura',
            tone: t.primary,
            icon: '💬',
          },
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
            padding: 18,
            borderWidth: 1,
            borderColor: t.border,
            flexDirection: 'row',
            gap: 14,
            alignItems: 'flex-start',
            overflow: 'hidden',
          }}
        >
          <View
            style={{
              width: 34,
              height: 34,
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              marginTop: 2,
            }}
          >
            <AuraOrb size={28} speed={0.6} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: fontFamily.serifItalic, fontSize: 16, color: t.text, lineHeight: 22 }}>
              {insight?.content
                ? `\u201C${insight.content}\u201D`
                : insightLoading
                  ? 'Aura está leyendo tus últimos días…'
                  : 'Cada pequeño paso cuenta. Vuelve mañana y te cuento lo que vea.'}
            </Text>
            <Text style={{ marginTop: 10, fontFamily: fontFamily.mono, fontSize: 10, color: t.textSubtle, letterSpacing: 1, textTransform: 'uppercase' }}>
              — observación de aura
            </Text>
          </View>
        </LinearGradient>
      </View>

      {/* heatmap */}
      <View style={{ paddingHorizontal: 20, paddingTop: 20 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 4, paddingBottom: 10 }}>
          <Text style={{ fontFamily: fontFamily.sansSemiBold, fontSize: 13, color: t.textMuted }}>{monthTitle}</Text>
          <Text style={{ fontFamily: fontFamily.mono, fontSize: 10, color: t.textSubtle }}>
            {month.activeDays} de {month.daysInMonthSoFar} días
          </Text>
        </View>
        <View style={{ backgroundColor: t.surface, borderRadius: 22, padding: HEAT_CARD_PAD, borderWidth: 1, borderColor: t.border }}>
          <View
            style={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              gap: HEAT_GAP,
              justifyContent: 'flex-start',
            }}
          >
            {heatmap.map((d, i) => {
              const intensity = d.value / MOOD_SCALE_MAX; // 0 → 1
              const bg =
                intensity === 0
                  ? t.surfaceSubtle
                  : intensity < 0.3
                    ? t.primary + '33'
                    : intensity < 0.5
                      ? t.primary + '66'
                      : intensity < 0.75
                        ? t.primary + '99'
                        : t.primary;
              return (
                <View
                  key={i}
                  style={{
                    width: HEAT_TILE,
                    height: HEAT_TILE,
                    borderRadius: 10,
                    backgroundColor: bg,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Text style={{ fontFamily: fontFamily.mono, fontSize: 10, color: intensity > 0.5 ? '#fff' : t.textSubtle }}>
                    {d.day}
                  </Text>
                </View>
              );
            })}
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 14 }}>
            <Text style={{ fontFamily: fontFamily.mono, fontSize: 10, color: t.textSubtle, letterSpacing: 0.8, textTransform: 'uppercase' }}>
              Bajo
            </Text>
            {[t.surfaceSubtle, t.primary + '33', t.primary + '66', t.primary + '99', t.primary].map((c, i) => (
              <View key={i} style={{ width: 14, height: 14, borderRadius: 4, backgroundColor: c }} />
            ))}
            <Text style={{ fontFamily: fontFamily.mono, fontSize: 10, color: t.textSubtle, letterSpacing: 0.8, textTransform: 'uppercase' }}>
              Alto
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
