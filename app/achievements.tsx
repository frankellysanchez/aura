import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { useTheme } from '@/src/theme/ThemeContext';
import { fontFamily } from '@/src/theme/typography';
import {
  ACHIEVEMENT_DEFS,
  useAchievements,
  type ComputedAchievement,
} from '@/src/features/achievements/useAchievements';

export default function AchievementsScreen() {
  const { t, shadow } = useTheme();
  const router = useRouter();
  const { data: items } = useAchievements();

  const all = items ?? [];
  const unlocked = all.filter((a) => a.unlocked);
  const inProgress = all.filter((a) => !a.unlocked && a.progress > 0);
  const locked = all.filter((a) => !a.unlocked && a.progress === 0);
  // Use the static catalog as the denominator while stats are still loading
  // so the hero reads '0 de 8' instead of '0 de 0'.
  const totalCount = all.length || ACHIEVEMENT_DEFS.length;

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <View style={[styles.topBar, { borderBottomColor: t.border }]}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={10}
          accessibilityLabel="Volver"
          accessibilityRole="button"
        >
          <Text style={{ fontSize: 20, color: t.text }}>‹</Text>
        </Pressable>
        <Text
          style={{ fontFamily: fontFamily.serifItalic, fontSize: 22, color: t.text }}
        >
          Logros
        </Text>
        <View style={{ width: 20 }} />
      </View>

      <ScrollView
        contentContainerStyle={{ padding: 24, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[
            styles.heroCard,
            { backgroundColor: t.surface, borderColor: t.border },
            shadow,
          ]}
        >
          <Text
            style={{
              fontFamily: fontFamily.mono,
              fontSize: 11,
              letterSpacing: 1.4,
              color: t.coral,
              textTransform: 'uppercase',
              marginBottom: 6,
            }}
          >
            Tu progreso
          </Text>
          <Text
            style={{
              fontFamily: fontFamily.serifItalic,
              fontSize: 40,
              color: t.text,
              letterSpacing: -1,
              lineHeight: 42,
            }}
          >
            {unlocked.length}{' '}
            <Text style={{ color: t.textSubtle }}>de {totalCount}</Text>
          </Text>
          <Text
            style={{
              fontFamily: fontFamily.sans,
              fontSize: 13,
              color: t.textMuted,
              marginTop: 6,
            }}
          >
            Cada pequeño paso cuenta. Sigue así.
          </Text>
        </View>

        {unlocked.length > 0 && (
          <Section title="Desbloqueados" color={t.sage}>
            {unlocked.map((a) => (
              <AchievementCard key={a.id} a={a} />
            ))}
          </Section>
        )}

        {inProgress.length > 0 && (
          <Section title="En progreso" color={t.primary}>
            {inProgress.map((a) => (
              <AchievementCard key={a.id} a={a} />
            ))}
          </Section>
        )}

        {locked.length > 0 && (
          <Section title="Por descubrir" color={t.textSubtle}>
            {locked.map((a) => (
              <AchievementCard key={a.id} a={a} />
            ))}
          </Section>
        )}
      </ScrollView>
    </View>
  );
}

function Section({
  title,
  color,
  children,
}: {
  title: string;
  color: string;
  children: React.ReactNode;
}) {
  return (
    <View style={{ marginTop: 26 }}>
      <Text
        style={{
          fontFamily: fontFamily.mono,
          fontSize: 10,
          letterSpacing: 1.4,
          color,
          textTransform: 'uppercase',
          marginBottom: 10,
          paddingHorizontal: 4,
        }}
      >
        {title}
      </Text>
      <View style={{ gap: 10 }}>{children}</View>
    </View>
  );
}

function AchievementCard({ a }: { a: ComputedAchievement }) {
  const { t } = useTheme();
  const isLocked = !a.unlocked && a.progress === 0;

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
        padding: 16,
        borderRadius: 18,
        backgroundColor: t.surface,
        borderWidth: 1,
        borderColor: t.border,
        opacity: isLocked ? 0.6 : 1,
      }}
    >
      <View
        style={{
          width: 52,
          height: 52,
          borderRadius: 26,
          backgroundColor: a.unlocked ? t.sageTint : t.surfaceSubtle,
          borderWidth: a.unlocked ? 1 : 0,
          borderColor: a.unlocked ? t.sage + '44' : 'transparent',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Text style={{ fontSize: 26 }}>{a.icon}</Text>
      </View>

      <View style={{ flex: 1, minWidth: 0 }}>
        <Text
          style={{
            fontFamily: fontFamily.sansSemiBold,
            fontSize: 14,
            color: t.text,
          }}
        >
          {a.title}
        </Text>
        <Text
          style={{
            fontFamily: fontFamily.sans,
            fontSize: 12,
            color: t.textMuted,
            marginTop: 2,
            lineHeight: 18,
          }}
        >
          {a.description}
        </Text>

        {!a.unlocked && a.progress > 0 && (
          <View style={{ marginTop: 10 }}>
            <View
              style={{
                height: 4,
                borderRadius: 2,
                backgroundColor: t.borderStrong,
                overflow: 'hidden',
              }}
            >
              <View
                style={{
                  height: '100%',
                  width: `${Math.round(a.progress * 100)}%`,
                  backgroundColor: t.primary,
                  borderRadius: 2,
                }}
              />
            </View>
            <Text
              style={{
                marginTop: 4,
                fontFamily: fontFamily.mono,
                fontSize: 10,
                letterSpacing: 0.6,
                color: t.textSubtle,
              }}
            >
              {a.currentValue}/{a.totalRequired} {a.unit}
            </Text>
          </View>
        )}
      </View>

      {a.unlocked && (
        <View
          style={{
            width: 22,
            height: 22,
            borderRadius: 11,
            backgroundColor: t.sage,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ color: '#fff', fontSize: 11 }}>✓</Text>
        </View>
      )}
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
  heroCard: {
    borderRadius: 22,
    padding: 22,
    borderWidth: 1,
  },
});
