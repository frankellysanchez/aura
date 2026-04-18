import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MotiView } from 'moti';
import { Easing } from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';

import { AuraOrb } from '@/src/components/AuraOrb';
import { Skeleton } from '@/src/components/Skeleton';
import { useTheme } from '@/src/theme/ThemeContext';
import { fontFamily } from '@/src/theme/typography';
import { useProfile } from '@/src/features/profile/useProfile';
import { useTodayMoodCheckin } from '@/src/features/mood/useMoodCheckins';
import { useCreateMoodCheckin } from '@/src/features/mood/useCreateMoodCheckin';
import { useExerciseSessions } from '@/src/features/exercise/useExerciseSessions';
import { useJournalEntries } from '@/src/features/journal/useJournalEntries';
import { useUserStats } from '@/src/features/stats/useUserStats';
import { useActiveConversation } from '@/src/features/chat/useActiveConversation';
import { useAuraSuggestion } from '@/src/features/stats/useAuraSuggestion';

const CUBIC = Easing.bezier(0.22, 1, 0.36, 1);
const MOODS = [
  { emoji: '😔', key: 0, label: 'Mal' },
  { emoji: '😟', key: 1, label: 'Bajo' },
  { emoji: '😐', key: 2, label: 'Regular' },
  { emoji: '🙂', key: 3, label: 'Bien' },
  { emoji: '😊', key: 4, label: 'Genial' },
];

export default function HomeScreen() {
  const { t, shadow } = useTheme();
  const router = useRouter();
  const { data: profile } = useProfile();
  const { data: todayCheckin } = useTodayMoodCheckin();
  const { data: sessions = [] } = useExerciseSessions();
  const { data: journal = [] } = useJournalEntries();
  const { data: stats, isLoading: statsLoading } = useUserStats();
  const { data: activeConv } = useActiveConversation();
  const { data: suggestion } = useAuraSuggestion();
  const { mutate: saveMood, isPending: savingMood } = useCreateMoodCheckin();

  // Glyph per suggested slug. Keeps the pretty icon without asking
  // Claude to also pick an emoji.
  const suggestionIcon: Record<string, string> = {
    '4-7-8': '🌬',
    'body-scan': '⊙',
    'gratitude': '♥',
    'cbt-thoughts': '◈',
    'sleep-relax': '☾',
    '5-4-3-2-1': '⚓',
  };

  const lastMessageHint = useMemo(() => {
    const iso = activeConv?.last_message_at;
    if (!iso) return 'Escríbele cuando lo necesites';
    const deltaMs = Date.now() - new Date(iso).getTime();
    const minutes = Math.floor(deltaMs / 60000);
    if (minutes < 1) return 'Hace un momento';
    if (minutes < 60) return `Hace ${minutes} min`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `Hace ${hours} ${hours === 1 ? 'hora' : 'horas'}`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `Hace ${days} ${days === 1 ? 'día' : 'días'}`;
    const weeks = Math.floor(days / 7);
    return `Hace ${weeks} ${weeks === 1 ? 'semana' : 'semanas'}`;
  }, [activeConv?.last_message_at]);

  // Counts in Santo Domingo time so "esta semana" matches the calendar week
  // the user actually lives in.
  const weekStartIso = (() => {
    const now = new Date();
    const dow = now.getUTCDay(); // 0 = Sun, 1 = Mon
    const daysSinceMonday = (dow + 6) % 7;
    const d = new Date(now);
    d.setUTCDate(d.getUTCDate() - daysSinceMonday);
    d.setUTCHours(0, 0, 0, 0);
    return d.toISOString();
  })();
  const exercisesThisWeek = sessions.filter(
    (s) => s.completed_at >= weekStartIso
  ).length;
  const journalCount = journal.length;
  // Home's emoji picker is preview-only — the actual save lives in /mood.
  // When today's check-in exists, pre-select it so the UI matches reality.
  const selectedIndex = todayCheckin ? todayCheckin.value - 1 : null;
  const [mood, setMood] = useState<number | null>(selectedIndex);
  const alreadyToday = !!todayCheckin;

  const onPickMood = (moodKey: number) => {
    if (savingMood) return;
    setMood(moodKey);
    Haptics.selectionAsync().catch(() => {});
    // value is 1..5 (moodKey is 0..4)
    saveMood({ value: (moodKey + 1) as 1 | 2 | 3 | 4 | 5 });
  };

  const displayName = profile?.name?.trim() || '';
  const initial = displayName.charAt(0).toUpperCase() || '·';
  const today = useMemo(() => {
    const fmt = new Intl.DateTimeFormat('es-DO', {
      weekday: 'long',
      day: 'numeric',
      month: 'short',
      timeZone: 'America/Santo_Domingo',
    });
    const parts = fmt.format(new Date());
    return parts.replace(/\./g, '').replace(/^./, (c) => c.toUpperCase());
  }, []);

  const slideIn = (delay: number) => ({
    from: { opacity: 0, translateY: 16 },
    animate: { opacity: 1, translateY: 0 },
    transition: { type: 'timing' as const, duration: 700, easing: CUBIC, delay },
  });

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: t.bg }}
      contentContainerStyle={{ paddingBottom: 110 }}
      showsVerticalScrollIndicator={false}
    >
      <MotiView {...slideIn(50)} style={{ paddingHorizontal: 24, paddingTop: 70, paddingBottom: 20 }}>
        <View style={styles.headerRow}>
          <Text style={{ fontFamily: fontFamily.mono, fontSize: 11, letterSpacing: 1.2, color: t.textMuted, textTransform: 'uppercase' }}>
            {today}
          </Text>
          <LinearGradient
            colors={[t.coral, t.primary]}
            style={styles.avatar}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Text
              style={{
                color: '#fff',
                fontFamily: fontFamily.sansSemiBold,
                fontSize: 22,
                lineHeight: 24,
                includeFontPadding: false,
              }}
            >
              {initial}
            </Text>
          </LinearGradient>
        </View>
        <Text style={{ fontFamily: fontFamily.serifItalic, fontSize: 34, letterSpacing: -0.8, lineHeight: 37, color: t.text, marginTop: 8 }}>
          {displayName ? `Hola, ${displayName}` : 'Hola'}
        </Text>
        <Text style={{ fontFamily: fontFamily.sans, fontSize: 15, color: t.textMuted, marginTop: 4 }}>
          ¿Cómo te sientes hoy?
        </Text>
      </MotiView>

      <MotiView {...slideIn(150)} style={{ paddingHorizontal: 20 }}>
        <Pressable onPress={() => router.push('/mood')} style={[styles.card, { backgroundColor: t.surface, borderColor: t.border, padding: 22 }, shadow]}>
          <View style={[styles.headerRow, { marginBottom: 18 }]}>
            <Text style={{ fontFamily: fontFamily.sansSemiBold, fontSize: 13, color: t.text, letterSpacing: -0.1 }}>
              {alreadyToday ? 'Check-in de hoy' : 'Check-in diario'}
            </Text>
            <View
              style={{
                paddingHorizontal: 8,
                paddingVertical: 4,
                borderRadius: 6,
                backgroundColor: alreadyToday ? t.sageTint : t.primaryTint,
              }}
            >
              <Text
                style={{
                  fontFamily: fontFamily.mono,
                  fontSize: 10,
                  letterSpacing: 1,
                  color: alreadyToday ? t.sage : t.primary,
                }}
              >
                {alreadyToday ? 'HECHO ✓' : '+10 XP'}
              </Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            {MOODS.map((m) => {
              const picked = (mood ?? selectedIndex) === m.key;
              return (
                <Pressable
                  key={m.key}
                  onPress={() => onPickMood(m.key)}
                  disabled={savingMood}
                  style={{ alignItems: 'center', gap: 6, opacity: savingMood ? 0.6 : 1 }}
                >
                  <MotiView
                    animate={{ scale: picked ? 1.1 : 1 }}
                    transition={{ type: 'timing', duration: 260, easing: CUBIC }}
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 24,
                      backgroundColor: picked ? t.primary : t.surfaceSubtle,
                      alignItems: 'center',
                      justifyContent: 'center',
                      shadowColor: t.primary,
                      shadowOffset: { width: 0, height: 6 },
                      shadowOpacity: picked ? 0.33 : 0,
                      shadowRadius: 16,
                      elevation: picked ? 4 : 0,
                    }}
                  >
                    <Text style={{ fontSize: picked ? 30 : 26 }}>{m.emoji}</Text>
                  </MotiView>
                  <Text style={{ fontFamily: fontFamily.sansMedium, fontSize: 10, color: picked ? t.primary : t.textSubtle, letterSpacing: 0.3 }}>
                    {m.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Pressable>
      </MotiView>

      <MotiView {...slideIn(250)} style={{ paddingHorizontal: 16, marginTop: 14 }}>
        <Pressable
          onPress={() => router.push('/(tabs)/chat')}
          style={[
            {
              backgroundColor: t.surface,
              borderColor: t.border,
              borderWidth: 1,
              borderRadius: 20,
              padding: 16,
              flexDirection: 'row',
              alignItems: 'center',
              overflow: 'hidden',
            },
            shadow,
          ]}
        >
          {/* Orb slot — wrapper is sized for layout; the orb canvas extends
              beyond it (particles + halo) and is clipped by the outer card's
              overflow:hidden so nothing escapes. Keeping the orb itself
              smaller than the wrapper gives the dots visible room to orbit. */}
          <View
            style={{
              width: 56,
              height: 56,
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              marginRight: 14,
            }}
          >
            <AuraOrb size={44} intensity={1} speed={0.8} />
          </View>

          {/* central text column */}
          <View style={{ flex: 1, marginRight: 12, minWidth: 0 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
              <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: t.sage }} />
              <Text
                numberOfLines={1}
                style={{
                  fontFamily: fontFamily.mono,
                  fontSize: 10,
                  letterSpacing: 1.5,
                  color: t.sage,
                  textTransform: 'uppercase',
                  flexShrink: 1,
                }}
              >
                Aura está disponible
              </Text>
            </View>
            <Text
              numberOfLines={2}
              style={{
                fontFamily: fontFamily.serifItalic,
                fontSize: 17,
                lineHeight: 20.4,
                color: t.text,
                letterSpacing: -0.3,
              }}
            >
              Continúa tu conversación
            </Text>
            <Text
              numberOfLines={1}
              style={{
                fontFamily: fontFamily.sans,
                fontSize: 12,
                color: t.textMuted,
                marginTop: 4,
              }}
            >
              {activeConv?.last_message_at
                ? `Último mensaje ${lastMessageHint.toLowerCase()}`
                : lastMessageHint}
            </Text>
          </View>

          {/* arrow button */}
          <View
            style={{
              width: 44,
              height: 44,
              borderRadius: 22,
              backgroundColor: t.primary,
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Text style={{ color: '#fff', fontSize: 16, lineHeight: 16 }}>→</Text>
          </View>
        </Pressable>
      </MotiView>

      <MotiView {...slideIn(350)} style={{ paddingHorizontal: 20, marginTop: 14 }}>
        <Pressable onPress={() => router.push('/(tabs)/practice')} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 4, paddingBottom: 10 }}>
          <Text style={{ fontFamily: fontFamily.sansSemiBold, fontSize: 13, color: t.textMuted }}>Sugerido para ti</Text>
          <Text style={{ color: t.primary, fontFamily: fontFamily.sansMedium, fontSize: 12 }}>Ver todos →</Text>
        </Pressable>
        <Pressable
          onPress={() =>
            router.push({
              pathname: '/exercise/[id]',
              params: { id: suggestion?.slug ?? '4-7-8' },
            })
          }
        >
        <LinearGradient
          colors={[t.sageTint, t.coralTint]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ borderRadius: 28, padding: 20, flexDirection: 'row', gap: 14, alignItems: 'center', borderWidth: 1, borderColor: t.border }}
        >
          <View style={{ width: 56, height: 56, borderRadius: 16, backgroundColor: t.surface, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontSize: 24, color: t.sage }}>
              {suggestionIcon[suggestion?.slug ?? '4-7-8'] ?? '🌬'}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: fontFamily.serifItalic, fontSize: 18, color: t.text, letterSpacing: -0.2 }}>
              {suggestion?.title ?? 'Respiración 4-7-8'}
            </Text>
            <Text
              numberOfLines={2}
              style={{
                fontFamily: fontFamily.sans,
                fontSize: 12,
                color: t.textMuted,
                marginTop: 4,
                lineHeight: 17,
              }}
            >
              {suggestion?.reason ?? `${suggestion?.minutes ?? 5} min · sugerencia de Aura`}
            </Text>
          </View>
          <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: t.text, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: t.bg, fontSize: 14 }}>▶</Text>
          </View>
        </LinearGradient>
        </Pressable>
      </MotiView>

      <MotiView {...slideIn(450)} style={{ paddingHorizontal: 20, flexDirection: 'row', gap: 10, marginTop: 18 }}>
        {[
          {
            label: 'Racha',
            value: String(stats?.streakDays ?? 0),
            unit: (stats?.streakDays ?? 0) === 1 ? 'día' : 'días',
            tone: t.coral,
          },
          { label: 'Ejercicios', value: String(exercisesThisWeek), unit: 'esta semana', tone: t.sage },
          { label: 'Diario', value: String(journalCount), unit: journalCount === 1 ? 'entrada' : 'entradas', tone: t.primary },
        ].map((s) => (
          <View key={s.label} style={{ flex: 1, backgroundColor: t.surface, borderRadius: 20, padding: 14, borderWidth: 1, borderColor: t.border }}>
            <Text style={{ fontFamily: fontFamily.mono, fontSize: 9, letterSpacing: 1, color: t.textSubtle, textTransform: 'uppercase' }}>
              {s.label}
            </Text>
            {statsLoading && !stats ? (
              <Skeleton width={60} height={24} radius={6} style={{ marginTop: 6 }} />
            ) : (
              <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 4, marginTop: 4 }}>
                <Text style={{ fontFamily: fontFamily.serifItalicMedium, fontSize: 24, color: s.tone, letterSpacing: -0.5 }}>
                  {s.value}
                </Text>
                <Text style={{ fontFamily: fontFamily.sans, fontSize: 10, color: t.textMuted }}>{s.unit}</Text>
              </View>
            )}
          </View>
        ))}
      </MotiView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  avatar: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  card: { borderRadius: 28, borderWidth: 1 },
});
