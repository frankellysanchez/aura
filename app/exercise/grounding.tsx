import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';

import { Button } from '@/src/components/Button';
import { useTheme } from '@/src/theme/ThemeContext';
import { fontFamily } from '@/src/theme/typography';
import { useCreateExerciseSession } from '@/src/features/exercise/useCreateExerciseSession';

type Step = { n: number; s: string; emoji: string };

// 5 senses grounding — names aloud (or mentally) what you perceive right
// now. Calms the nervous system by forcing attention back to the present.
const STEPS: Step[] = [
  { n: 5, s: 'cosas que puedes ver', emoji: '👁' },
  { n: 4, s: 'cosas que puedes tocar', emoji: '✋' },
  { n: 3, s: 'cosas que puedes oír', emoji: '👂' },
  { n: 2, s: 'cosas que puedes oler', emoji: '👃' },
  { n: 1, s: 'cosa que puedes saborear', emoji: '👅' },
];

export default function GroundingExerciseScreen() {
  const { t } = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const exerciseId = params.id ?? '5-4-3-2-1';
  const { mutate: saveSession } = useCreateExerciseSession();

  const [i, setI] = useState(0);
  const step = STEPS[i];
  const startedAt = useRef(Date.now());
  const savedRef = useRef(false);

  // Haptic confirmation on each step advance.
  useEffect(() => {
    if (i === 0) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  }, [i]);

  const persistSession = useCallback(
    (completedSteps: number) => {
      if (savedRef.current) return;
      if (completedSteps <= 0) return;
      savedRef.current = true;
      const elapsed = Math.round((Date.now() - startedAt.current) / 1000);
      saveSession({
        exerciseId,
        cyclesCompleted: completedSteps,
        durationSeconds: elapsed,
      });
    },
    [exerciseId, saveSession]
  );

  const onNext = () => {
    if (i < STEPS.length - 1) {
      setI(i + 1);
      return;
    }
    // Last step — complete
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
      () => {}
    );
    persistSession(STEPS.length);
    router.back();
  };

  const onExit = () => {
    // Save whatever was completed so partial sessions still count
    persistSession(i);
    router.back();
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <LinearGradient
        colors={[t.coralTint, 'transparent']}
        locations={[0, 0.55]}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.topBar}>
        <Pressable onPress={onExit} hitSlop={10}>
          <Text style={{ color: t.textMuted, fontSize: 13, fontFamily: fontFamily.sans }}>
            Salir
          </Text>
        </Pressable>
        <View style={{ flexDirection: 'row', gap: 4 }}>
          {STEPS.map((_, idx) => (
            <View
              key={idx}
              style={{
                width: 22,
                height: 3,
                borderRadius: 2,
                backgroundColor: idx <= i ? t.coral : t.borderStrong,
              }}
            />
          ))}
        </View>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.content}>
        <View
          style={[
            styles.iconCircle,
            { backgroundColor: t.coralTint, borderColor: t.coral + '55' },
          ]}
        >
          <Text style={{ fontSize: 34 }}>{step.emoji}</Text>
        </View>

        <Text
          style={{
            fontFamily: fontFamily.mono,
            fontSize: 11,
            letterSpacing: 1.4,
            color: t.coral,
            textTransform: 'uppercase',
            marginBottom: 18,
          }}
        >
          Paso {i + 1} de {STEPS.length}
        </Text>

        <Text
          style={{
            fontFamily: fontFamily.serifItalic,
            fontSize: 96,
            lineHeight: 96,
            letterSpacing: -3,
            color: t.text,
            marginBottom: 10,
          }}
        >
          {step.n}
        </Text>

        <Text
          style={{
            fontFamily: fontFamily.serifItalic,
            fontSize: 24,
            lineHeight: 31,
            color: t.textMuted,
            textAlign: 'center',
            maxWidth: 280,
          }}
        >
          {step.s}
        </Text>

        <Text
          style={{
            fontFamily: fontFamily.sans,
            fontSize: 13,
            color: t.textSubtle,
            marginTop: 24,
            maxWidth: 280,
            lineHeight: 21,
            textAlign: 'center',
          }}
        >
          Tómate tu tiempo. Nómbralas en voz alta o mentalmente. No hay prisa.
        </Text>
      </View>

      <View style={{ paddingHorizontal: 24, paddingBottom: 40 }}>
        <Button onPress={onNext}>
          {i < STEPS.length - 1 ? 'Siguiente' : 'Terminar'}
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: {
    paddingTop: 62,
    paddingHorizontal: 24,
    paddingBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  content: {
    flex: 1,
    padding: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
});
