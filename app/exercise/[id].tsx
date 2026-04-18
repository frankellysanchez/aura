import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';

import { AuraOrb } from '@/src/components/AuraOrb';
import { Button } from '@/src/components/Button';
import { useTheme } from '@/src/theme/ThemeContext';
import { fontFamily } from '@/src/theme/typography';

type Step = { n: string; t: string };
type ExerciseContent = {
  title: string;
  category: string;
  duration: string;
  level: string;
  cycles: string;
  summary: string;
  steps: Step[];
  benefits: string[];
};

const EXERCISES: Record<string, ExerciseContent> = {
  '4-7-8': {
    title: 'Respiración 4-7-8',
    category: 'Respiración · Ansiedad',
    duration: '5 min',
    level: 'Fácil',
    cycles: '8 ciclos',
    summary:
      'Técnica desarrollada por el Dr. Andrew Weil. Actúa como un tranquilizante natural del sistema nervioso, ayudándote a calmar la ansiedad en minutos.',
    steps: [
      { n: '01', t: 'Inhala por la nariz durante 4 segundos' },
      { n: '02', t: 'Sostén la respiración durante 7 segundos' },
      { n: '03', t: 'Exhala por la boca durante 8 segundos' },
    ],
    benefits: ['Reduce ansiedad', 'Mejora el sueño', 'Calma la mente', 'Baja el ritmo cardíaco'],
  },
};

export default function ExerciseDetailScreen() {
  const { t } = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const exercise = EXERCISES[id ?? '4-7-8'] ?? EXERCISES['4-7-8'];
  const [favorited, setFavorited] = useState(false);

  const toggleFavorite = () => {
    setFavorited((v) => !v);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: 130 }}
        showsVerticalScrollIndicator={false}
      >
        {/* hero */}
        <View style={styles.hero}>
          <LinearGradient
            colors={[t.sage, t.primary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 0.6, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <Pressable
            onPress={() => router.back()}
            style={[styles.iconBtn, { left: 20 }]}
            accessibilityLabel="Volver"
          >
            <Text style={{ color: '#fff', fontSize: 18 }}>‹</Text>
          </Pressable>
          <Pressable
            onPress={toggleFavorite}
            style={[styles.iconBtn, { right: 20 }]}
            accessibilityLabel={favorited ? 'Quitar de favoritos' : 'Guardar favorito'}
          >
            <Text style={{ color: '#fff', fontSize: 16 }}>
              {favorited ? '♥' : '♡'}
            </Text>
          </Pressable>
          <AuraOrb size={180} intensity={1.5} speed={0.6} />
          <Text style={[styles.heroEyebrow]}>
            {exercise.category.toUpperCase()}
          </Text>
        </View>

        <View style={{ paddingHorizontal: 24, paddingTop: 24 }}>
          <Text
            style={{
              fontFamily: fontFamily.serifItalic,
              fontSize: 34,
              lineHeight: 36,
              letterSpacing: -0.8,
              color: t.text,
            }}
          >
            {exercise.title}
          </Text>

          <View style={styles.statsRow}>
            {[
              [exercise.duration, 'Duración'],
              [exercise.level, 'Nivel'],
              [exercise.cycles, 'Total'],
            ].map(([v, l]) => (
              <View key={l}>
                <Text
                  style={{
                    fontFamily: fontFamily.serifItalic,
                    fontSize: 18,
                    color: t.text,
                  }}
                >
                  {v}
                </Text>
                <Text
                  style={{
                    fontFamily: fontFamily.mono,
                    fontSize: 9,
                    color: t.textSubtle,
                    letterSpacing: 1,
                    textTransform: 'uppercase',
                    marginTop: 2,
                  }}
                >
                  {l}
                </Text>
              </View>
            ))}
          </View>

          <Text
            style={{
              fontFamily: fontFamily.sans,
              fontSize: 14,
              color: t.textMuted,
              lineHeight: 22,
              marginTop: 20,
            }}
          >
            {exercise.summary}
          </Text>

          <Section label="Qué vas a hacer" color={t.primary}>
            {exercise.steps.map((s) => (
              <View
                key={s.n}
                style={[styles.stepRow, { borderBottomColor: t.border }]}
              >
                <Text
                  style={{
                    fontFamily: fontFamily.monoMedium,
                    fontSize: 11,
                    color: t.primary,
                    letterSpacing: 1,
                    width: 28,
                  }}
                >
                  {s.n}
                </Text>
                <Text
                  style={{
                    flex: 1,
                    fontFamily: fontFamily.sans,
                    fontSize: 14,
                    color: t.text,
                    lineHeight: 20,
                  }}
                >
                  {s.t}
                </Text>
              </View>
            ))}
          </Section>

          <Section label="Beneficios" color={t.sage}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {exercise.benefits.map((b) => (
                <View
                  key={b}
                  style={{
                    paddingVertical: 8,
                    paddingHorizontal: 14,
                    borderRadius: 999,
                    backgroundColor: t.sageTint,
                    borderWidth: 1,
                    borderColor: t.sage + '33',
                  }}
                >
                  <Text
                    style={{
                      fontFamily: fontFamily.sans,
                      fontSize: 12,
                      color: t.text,
                    }}
                  >
                    {b}
                  </Text>
                </View>
              ))}
            </View>
          </Section>
        </View>
      </ScrollView>

      {/* sticky CTA */}
      <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0 }}>
        <LinearGradient
          colors={['transparent', t.bg]}
          locations={[0, 0.5]}
          style={{ height: 30 }}
        />
        <View style={{ paddingHorizontal: 20, paddingBottom: 30, backgroundColor: t.bg }}>
          <Button
            onPress={() =>
              router.push({
                pathname: '/exercise/play',
                params: { id: id ?? '4-7-8' },
              })
            }
          >
            Empezar ejercicio
          </Button>
        </View>
      </View>
    </View>
  );
}

function Section({
  label,
  color,
  children,
}: {
  label: string;
  color: string;
  children: React.ReactNode;
}) {
  return (
    <View style={{ marginTop: 24 }}>
      <Text
        style={{
          fontFamily: fontFamily.mono,
          fontSize: 10,
          letterSpacing: 1.2,
          color,
          textTransform: 'uppercase',
          marginBottom: 12,
        }}
      >
        {label}
      </Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    height: 320,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  iconBtn: {
    position: 'absolute',
    top: 62,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 3,
  },
  heroEyebrow: {
    position: 'absolute',
    bottom: 20,
    left: 24,
    fontFamily: fontFamily.mono,
    fontSize: 10,
    letterSpacing: 1.4,
    color: 'rgba(255,255,255,0.85)',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 24,
    marginTop: 12,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
});
