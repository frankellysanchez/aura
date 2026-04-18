import React, { useState } from 'react';
import {
  Dimensions,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { MotiView } from 'moti';
import { Easing } from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

import { Button } from '@/src/components/Button';
import { useTheme } from '@/src/theme/ThemeContext';
import { fontFamily } from '@/src/theme/typography';
import { useCompleteOnboarding } from '@/src/features/profile/useCompleteOnboarding';
import { useCurrentUser } from '@/src/lib/auth';
import type { OnboardingData, Voice } from '@/src/data/database.types';

const CUBIC = Easing.bezier(0.22, 1, 0.36, 1);
const H_PADDING = 24;
const GRID_GAP = 10;

type Tone = 'primary' | 'sage' | 'coral';
type Option = { key: string; label: string; emoji: string; tone: Tone };
type Step = { q: string; hint: string; opts: Option[]; multi: boolean };

const QUIZ_STEPS: Step[] = [
  {
    q: '¿Cómo te describirías hoy?',
    hint: 'Elige el que más se acerque',
    opts: [
      { key: 'stressed', label: 'Estresado', emoji: '😩', tone: 'coral' },
      { key: 'anxious', label: 'Ansioso', emoji: '😟', tone: 'primary' },
      { key: 'sad', label: 'Triste', emoji: '😢', tone: 'primary' },
      { key: 'ok', label: 'Bien', emoji: '🙂', tone: 'sage' },
    ],
    multi: false,
  },
  {
    q: '¿Qué te trajo aquí?',
    hint: 'Puedes elegir varios',
    opts: [
      { key: 'sleep', label: 'Dormir mejor', emoji: '😴', tone: 'primary' },
      { key: 'anxiety', label: 'Manejar ansiedad', emoji: '💭', tone: 'coral' },
      { key: 'mood', label: 'Entender mi ánimo', emoji: '🌿', tone: 'sage' },
      { key: 'habits', label: 'Hábitos saludables', emoji: '✨', tone: 'primary' },
      { key: 'selfcare', label: 'Auto-cuidado', emoji: '🌸', tone: 'coral' },
      { key: 'clarity', label: 'Claridad mental', emoji: '🍃', tone: 'sage' },
    ],
    multi: true,
  },
  {
    q: '¿Has hecho terapia antes?',
    hint: 'Esto ayuda a Aura a adaptarse',
    opts: [
      { key: 'yes-now', label: 'Sí, actualmente', emoji: '✓', tone: 'sage' },
      { key: 'yes-past', label: 'En el pasado', emoji: '◐', tone: 'primary' },
      { key: 'no', label: 'Nunca', emoji: '○', tone: 'coral' },
      { key: 'skip', label: 'Prefiero no decir', emoji: '—', tone: 'primary' },
    ],
    multi: false,
  },
  {
    q: '¿Cuándo prefieres practicar?',
    hint: 'Te enviaremos un recordatorio suave',
    opts: [
      { key: 'morning', label: 'Por la mañana', emoji: '🌅', tone: 'coral' },
      { key: 'noon', label: 'A mediodía', emoji: '☀️', tone: 'sage' },
      { key: 'evening', label: 'Por la tarde', emoji: '🌇', tone: 'primary' },
      { key: 'night', label: 'Antes de dormir', emoji: '🌙', tone: 'primary' },
    ],
    multi: false,
  },
  {
    q: '¿Cómo quieres que Aura te hable?',
    hint: 'Puedes cambiarlo después',
    opts: [
      { key: 'warm', label: 'Cálida y cercana', emoji: '💛', tone: 'coral' },
      { key: 'direct', label: 'Directa y clara', emoji: '→', tone: 'primary' },
      { key: 'gentle', label: 'Suave y poética', emoji: '🌸', tone: 'sage' },
      { key: 'balanced', label: 'Una mezcla', emoji: '◈', tone: 'primary' },
    ],
    multi: false,
  },
];

/** Map the 5th-step picks to the voice enum the DB expects. */
const VOICE_MAP: Record<string, Voice> = {
  warm: 'warm',
  direct: 'direct',
  gentle: 'gentle',
  balanced: 'balanced',
};

export default function QuizScreen() {
  const { t } = useTheme();
  const router = useRouter();
  const user = useCurrentUser();
  const { mutateAsync: completeOnboarding, isPending: saving } =
    useCompleteOnboarding();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string | string[]>>({});
  const [direction, setDirection] = useState<1 | -1>(1);
  const screenWidth = Dimensions.get('window').width;

  const current = QUIZ_STEPS[step];
  const picked = answers[step] ?? (current.multi ? [] : null);
  const canContinue = current.multi
    ? Array.isArray(picked) && picked.length > 0
    : picked !== null;

  const toneColor: Record<Tone, string> = { primary: t.primary, sage: t.sage, coral: t.coral };
  const toneTint: Record<Tone, string> = {
    primary: t.primaryTint,
    sage: t.sageTint,
    coral: t.coralTint,
  };

  function toggle(key: string) {
    setAnswers((a) => {
      if (current.multi) {
        const arr = (a[step] as string[]) ?? [];
        return {
          ...a,
          [step]: arr.includes(key) ? arr.filter((k) => k !== key) : [...arr, key],
        };
      }
      return { ...a, [step]: key };
    });
  }

  async function next() {
    if (step < QUIZ_STEPS.length - 1) {
      setDirection(1);
      setStep(step + 1);
      return;
    }

    // Last step — persist answers to the profile then move on.
    if (!user) {
      // Fallback: unauthenticated preview (public route). Just navigate.
      router.replace('/(tabs)');
      return;
    }

    const data: OnboardingData = {
      mood: (answers[0] as string) ?? 'ok',
      reasons: (answers[1] as string[]) ?? [],
      therapy_experience: (answers[2] as string) ?? 'skip',
      preferred_time: (answers[3] as string) ?? 'evening',
      voice: VOICE_MAP[(answers[4] as string) ?? 'warm'] ?? 'warm',
    };

    try {
      await completeOnboarding(data);
      router.replace('/(tabs)');
    } catch {
      // The mutation layer already surfaces the error through React Query;
      // stay on the final step so the user can retry "Finalizar".
    }
  }

  function back() {
    if (step === 0) {
      router.back();
      return;
    }
    setDirection(-1);
    setStep(step - 1);
  }

  const progress = ((step + 1) / QUIZ_STEPS.length) * 100;
  const progressShared = useSharedValue(progress);
  progressShared.value = withTiming(progress, { duration: 500, easing: CUBIC });

  const progressStyle = useAnimatedStyle(() => ({
    width: `${progressShared.value}%`,
  }));

  const is2Col = current.opts.length > 4;
  // width for a 2-col option, computed from actual screen width so it works on any phone
  const colWidth = (screenWidth - H_PADDING * 2 - GRID_GAP) / 2;

  return (
    <View style={[styles.root, { backgroundColor: t.bg }]}>
      {/* top bar */}
      <View style={styles.topBar}>
        <Pressable
          onPress={back}
          style={[
            styles.backBtn,
            { backgroundColor: t.surface, borderColor: t.border },
          ]}
        >
          <Text style={{ color: t.text, fontSize: 18, lineHeight: 18 }}>‹</Text>
        </Pressable>
        <View style={[styles.progressTrack, { backgroundColor: t.borderStrong }]}>
          <Animated.View style={[styles.progressFill, progressStyle]}>
            <LinearGradient
              colors={[t.sage, t.primary]}
              style={{ flex: 1, borderRadius: 3 }}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            />
          </Animated.View>
        </View>
        <Text
          style={{
            fontFamily: fontFamily.mono,
            fontSize: 11,
            color: t.textMuted,
            letterSpacing: 0.8,
            minWidth: 36,
            textAlign: 'right',
          }}
        >
          {step + 1}/{QUIZ_STEPS.length}
        </Text>
      </View>

      {/* question + options */}
      <MotiView
        key={step}
        from={{ opacity: 0, translateX: direction * 24 }}
        animate={{ opacity: 1, translateX: 0 }}
        transition={{ type: 'timing', duration: 500, easing: CUBIC }}
        style={{ flex: 1 }}
      >
        <Text
          numberOfLines={2}
          style={{
            fontFamily: fontFamily.serifItalic,
            fontSize: 28,
            lineHeight: 32,
            letterSpacing: -0.5,
            color: t.text,
          }}
        >
          {current.q}
        </Text>
        <Text
          style={{
            fontFamily: fontFamily.sans,
            fontSize: 13,
            color: t.textMuted,
            marginTop: 8,
            marginBottom: 20,
          }}
        >
          {current.hint}
        </Text>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.optionsList}
        >
          {current.opts.map((o, i) => {
            const isPicked = current.multi
              ? (picked as string[]).includes(o.key)
              : picked === o.key;
            const rowIndex = Math.floor(i / 2);

            return (
              <MotiView
                key={o.key}
                from={{ opacity: 0, translateY: 10 }}
                animate={{ opacity: 1, translateY: 0 }}
                transition={{
                  type: 'timing',
                  duration: 500,
                  easing: CUBIC,
                  delay: i * 50,
                }}
                style={{
                  width: is2Col ? colWidth : '100%',
                  marginRight: is2Col && i % 2 === 0 ? GRID_GAP : 0,
                  marginBottom: is2Col
                    ? rowIndex === Math.floor((current.opts.length - 1) / 2)
                      ? 0
                      : GRID_GAP
                    : i === current.opts.length - 1
                      ? 0
                      : GRID_GAP,
                }}
              >
                <Pressable
                  onPress={() => toggle(o.key)}
                  style={{
                    minHeight: is2Col ? 88 : 64,
                    borderRadius: 18,
                    backgroundColor: isPicked ? toneTint[o.tone] : t.surface,
                    borderWidth: 1.5,
                    borderColor: isPicked ? toneColor[o.tone] : t.border,
                    flexDirection: is2Col ? 'column' : 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: is2Col ? 6 : 14,
                    paddingVertical: is2Col ? 10 : 14,
                    paddingHorizontal: is2Col ? 10 : 18,
                    position: 'relative',
                    shadowColor: isPicked ? toneColor[o.tone] : 'transparent',
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: isPicked ? 0.13 : 0,
                    shadowRadius: 14,
                    elevation: isPicked ? 2 : 0,
                  }}
                >
                  <Text style={{ fontSize: is2Col ? 22 : 20 }}>{o.emoji}</Text>
                  <Text
                    numberOfLines={1}
                    style={{
                      fontFamily: fontFamily.sansMedium,
                      fontSize: is2Col ? 13 : 15,
                      color: isPicked ? toneColor[o.tone] : t.text,
                      textAlign: 'center',
                      flexShrink: 1,
                    }}
                  >
                    {o.label}
                  </Text>
                  {isPicked && (
                    <View
                      style={{
                        position: 'absolute',
                        top: 8,
                        right: 8,
                        width: 18,
                        height: 18,
                        borderRadius: 9,
                        backgroundColor: toneColor[o.tone],
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Text style={{ color: '#fff', fontSize: 10, fontWeight: '700' }}>✓</Text>
                    </View>
                  )}
                </Pressable>
              </MotiView>
            );
          })}
        </ScrollView>
      </MotiView>

      <View style={{ marginTop: 16 }}>
        <Button disabled={!canContinue || saving} onPress={next}>
          {step === QUIZ_STEPS.length - 1
            ? saving
              ? 'Guardando…'
              : 'Finalizar'
            : 'Siguiente'}
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    paddingHorizontal: H_PADDING,
    paddingTop: 60,
    paddingBottom: 28,
    overflow: 'hidden',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 24,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressTrack: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  optionsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingBottom: 8,
  },
});
