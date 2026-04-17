import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { useTheme } from '@/src/theme/ThemeContext';
import { fontFamily } from '@/src/theme/typography';
import { MOCK_GOALS, type Goal } from '@/src/data/achievements';

export default function GoalsScreen() {
  const { t, shadow } = useTheme();
  const router = useRouter();

  const toneColor = {
    primary: t.primary,
    sage: t.sage,
    coral: t.coral,
  } as const;
  const toneTint = {
    primary: t.primaryTint,
    sage: t.sageTint,
    coral: t.coralTint,
  } as const;

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <View style={[styles.topBar, { borderBottomColor: t.border }]}>
        <Pressable onPress={() => router.back()} hitSlop={10}>
          <Text style={{ fontSize: 20, color: t.text }}>‹</Text>
        </Pressable>
        <Text
          style={{ fontFamily: fontFamily.serifItalic, fontSize: 22, color: t.text }}
        >
          Metas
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
          Tus metas
        </Text>
        <Text
          style={{
            fontFamily: fontFamily.serifItalic,
            fontSize: 32,
            lineHeight: 34,
            letterSpacing: -0.8,
            color: t.text,
          }}
        >
          {MOCK_GOALS.length} metas activas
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
          Pequeños compromisos que te ayudan a cuidarte con constancia.
        </Text>

        <View style={{ marginTop: 24, gap: 12 }}>
          {MOCK_GOALS.map((g) => (
            <GoalCard
              key={g.id}
              goal={g}
              color={toneColor[g.tone]}
              tint={toneTint[g.tone]}
              shadow={shadow}
            />
          ))}
        </View>

        <Pressable
          style={[
            styles.newGoalCta,
            { borderColor: t.borderStrong, backgroundColor: t.surface },
          ]}
        >
          <View
            style={{
              width: 36,
              height: 36,
              borderRadius: 18,
              backgroundColor: t.primaryTint,
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: 14,
            }}
          >
            <Text style={{ fontSize: 18, color: t.primary }}>+</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontFamily: fontFamily.sansSemiBold,
                fontSize: 14,
                color: t.text,
              }}
            >
              Crear nueva meta
            </Text>
            <Text
              style={{
                fontFamily: fontFamily.sans,
                fontSize: 12,
                color: t.textMuted,
                marginTop: 2,
              }}
            >
              Desde cero o elegir una sugerida por Aura
            </Text>
          </View>
          <Text style={{ color: t.textSubtle, fontSize: 14 }}>›</Text>
        </Pressable>

        <View
          style={[
            styles.suggestionCard,
            { backgroundColor: t.sageTint, borderColor: t.sage + '33' },
          ]}
        >
          <Text
            style={{
              fontFamily: fontFamily.mono,
              fontSize: 10,
              letterSpacing: 1.4,
              color: t.sage,
              textTransform: 'uppercase',
              marginBottom: 6,
            }}
          >
            Sugerencia de Aura
          </Text>
          <Text
            style={{
              fontFamily: fontFamily.serifItalic,
              fontSize: 16,
              lineHeight: 22,
              color: t.text,
            }}
          >
            &ldquo;He notado que te cuesta dormir los domingos. ¿Quieres probar una
            meta de relajación nocturna?&rdquo;
          </Text>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 14 }}>
            <Pressable
              style={{
                flex: 1,
                paddingVertical: 10,
                borderRadius: 12,
                backgroundColor: t.sage,
                alignItems: 'center',
              }}
            >
              <Text
                style={{
                  fontFamily: fontFamily.sansSemiBold,
                  fontSize: 13,
                  color: '#fff',
                }}
              >
                Sí, probar
              </Text>
            </Pressable>
            <Pressable
              style={{
                flex: 1,
                paddingVertical: 10,
                borderRadius: 12,
                backgroundColor: 'transparent',
                borderWidth: 1,
                borderColor: t.sage + '66',
                alignItems: 'center',
              }}
            >
              <Text
                style={{
                  fontFamily: fontFamily.sansMedium,
                  fontSize: 13,
                  color: t.text,
                }}
              >
                Ahora no
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

function GoalCard({
  goal,
  color,
  tint,
  shadow,
}: {
  goal: Goal;
  color: string;
  tint: string;
  shadow: object;
}) {
  const { t } = useTheme();
  const pct = Math.round(goal.progress * 100);

  return (
    <View
      style={[
        {
          borderRadius: 22,
          padding: 18,
          backgroundColor: t.surface,
          borderWidth: 1,
          borderColor: t.border,
        },
        shadow,
      ]}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <View
          style={{
            width: 44,
            height: 44,
            borderRadius: 14,
            backgroundColor: tint,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ fontSize: 22 }}>{goal.icon}</Text>
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text
            style={{
              fontFamily: fontFamily.mono,
              fontSize: 9,
              letterSpacing: 1,
              color,
              textTransform: 'uppercase',
            }}
          >
            {goal.cadence}
          </Text>
          <Text
            style={{
              fontFamily: fontFamily.sansSemiBold,
              fontSize: 15,
              color: t.text,
              marginTop: 2,
            }}
          >
            {goal.title}
          </Text>
        </View>
        <Text
          style={{
            fontFamily: fontFamily.serifItalicMedium,
            fontSize: 22,
            color,
            letterSpacing: -0.5,
          }}
        >
          {pct}%
        </Text>
      </View>

      <Text
        style={{
          fontFamily: fontFamily.sans,
          fontSize: 12,
          color: t.textMuted,
          marginTop: 12,
          lineHeight: 18,
        }}
      >
        {goal.description}
      </Text>

      <View style={{ marginTop: 12 }}>
        <View
          style={{
            height: 6,
            borderRadius: 3,
            backgroundColor: t.borderStrong,
            overflow: 'hidden',
          }}
        >
          <View
            style={{
              height: '100%',
              width: `${pct}%`,
              backgroundColor: color,
              borderRadius: 3,
            }}
          />
        </View>
        <Text
          style={{
            marginTop: 8,
            fontFamily: fontFamily.mono,
            fontSize: 10,
            letterSpacing: 0.6,
            color: t.textSubtle,
          }}
        >
          {goal.progressLabel}
        </Text>
      </View>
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
  newGoalCta: {
    marginTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  suggestionCard: {
    marginTop: 16,
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
  },
});
