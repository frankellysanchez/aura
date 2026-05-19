import React, { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MotiView } from 'moti';
import { useRouter } from 'expo-router';

import { AuraOrb } from '@/src/components/AuraOrb';
import { StateScreen } from '@/src/components/states/StateScreen';
import { useTheme } from '@/src/theme/ThemeContext';
import { fontFamily } from '@/src/theme/typography';
import { useCompleteOnboarding } from '@/src/features/profile/useCompleteOnboarding';
import { useProfile } from '@/src/features/profile/useProfile';
import { useCurrentUser } from '@/src/lib/auth';
import type { OnboardingData, Voice } from '@/src/data/database.types';

type ChipOption = { key: string; label: string; emoji?: string; plus?: boolean };
type Step = {
  key: keyof OnboardingData;
  question: string[];
  options: ChipOption[];
  multi?: boolean;
  /** Aura's line after the user picks. Receives the raw answer. */
  reaction: (pick: string | string[]) => string;
};

const STEPS: Step[] = [
  {
    key: 'mood',
    question: ['¿Cómo te describirías hoy?'],
    options: [
      { key: 'stressed', label: 'Estresada', emoji: '😩' },
      { key: 'anxious', label: 'Ansiosa', emoji: '😟' },
      { key: 'sad', label: 'Triste', emoji: '😢' },
      { key: 'ok', label: 'Bien', emoji: '🙂' },
    ],
    reaction: (pick) => {
      const answers: Record<string, string> = {
        stressed: 'Gracias por decírmelo. El estrés acumulado se siente en todo el cuerpo — lo tengo presente.',
        anxious: 'Te escucho. La ansiedad pide espacio, y aquí lo tienes.',
        sad: 'Gracias por compartirlo. No tienes que cargar eso sola.',
        ok: 'Me alegra saberlo. Estar bien también se cuida.',
      };
      return answers[pick as string] ?? 'Gracias por contarme.';
    },
  },
  {
    key: 'reasons',
    question: ['¿Qué te trajo a MiTerapia?', 'Puedes elegir las que sientas.'],
    multi: true,
    options: [
      { key: 'sleep', label: 'Dormir mejor', emoji: '😴' },
      { key: 'anxiety', label: 'Manejar ansiedad', emoji: '💭' },
      { key: 'mood', label: 'Entender mi ánimo', emoji: '🌿' },
      { key: 'habits', label: 'Hábitos saludables', emoji: '✨' },
      { key: 'selfcare', label: 'Auto-cuidado', emoji: '🌸' },
      { key: 'clarity', label: 'Claridad mental', emoji: '🍃' },
    ],
    reaction: () =>
      'Anotado. Vamos a construir herramientas pensadas para eso, sin prisa.',
  },
  {
    key: 'therapy_experience',
    question: ['¿Has hecho terapia antes?', 'Me ayuda a adaptarme a tu ritmo.'],
    options: [
      { key: 'yes-now', label: 'Sí, ahora mismo', emoji: '✓' },
      { key: 'yes-past', label: 'En el pasado', emoji: '◐' },
      { key: 'no', label: 'Nunca', emoji: '○' },
      { key: 'skip', label: 'Prefiero no decir', emoji: '—' },
    ],
    reaction: (pick) => {
      const map: Record<string, string> = {
        'yes-now': 'Qué bien. Lo que hacemos aquí puede sostener tu proceso.',
        'yes-past': 'Entonces ya conoces el terreno. Vamos con lo que sabes.',
        no: 'Empezamos juntas entonces, con lo que te sea cómodo.',
        skip: 'Perfecto. Lo importante es el ahora.',
      };
      return map[pick as string] ?? '';
    },
  },
  {
    key: 'preferred_time',
    question: ['¿Cuándo te vendrían bien nuestros encuentros?'],
    options: [
      { key: 'morning', label: 'Por la mañana', emoji: '🌅' },
      { key: 'noon', label: 'A mediodía', emoji: '☀️' },
      { key: 'evening', label: 'Por la tarde', emoji: '🌇' },
      { key: 'night', label: 'Antes de dormir', emoji: '🌙' },
    ],
    reaction: () =>
      'Te acompañaré ahí. Puedes cambiar el recordatorio cuando quieras.',
  },
  {
    key: 'voice',
    question: ['Última cosa — ¿cómo prefieres que te hable?'],
    options: [
      { key: 'warm', label: 'Cálida y cercana', emoji: '💛' },
      { key: 'direct', label: 'Directa y clara', emoji: '→' },
      { key: 'gentle', label: 'Suave y poética', emoji: '🌸' },
      { key: 'balanced', label: 'Una mezcla', emoji: '◈' },
      { key: 'mentora', label: 'Mentora — firme y motivadora', emoji: '✦', plus: true },
      { key: 'poetica', label: 'Poética — contemplativa', emoji: '❀', plus: true },
    ],
    reaction: () => 'Así lo haré. Gracias por dejarme conocerte.',
  },
];

type Msg = { id: string; role: 'aura' | 'user'; content: string };

const INTRO: string[] = [
  'Hola. Soy Aura, tu acompañante en MiTerapia.',
  'Antes de empezar, me gustaría conocerte un poquito.',
  'No hay respuestas correctas — solo tú, contándome lo que sientes.',
];

export default function QuizScreen() {
  const { t, shadow } = useTheme();
  const router = useRouter();
  const user = useCurrentUser();
  const { data: profile } = useProfile();
  const isPlus = profile?.plan === 'plus' || profile?.plan === 'pro';
  const { mutateAsync: completeOnboarding, isPending: saving } =
    useCompleteOnboarding();

  const [messages, setMessages] = useState<Msg[]>([]);
  const [stepIdx, setStepIdx] = useState<number>(-1); // -1 = intro in flight
  const [selected, setSelected] = useState<string[]>([]);
  const [awaitingPick, setAwaitingPick] = useState(false);
  const [auraTyping, setAuraTyping] = useState(true);
  // 'awakening' shows the StateScreen ritual before the first intro message.
  // 'finalizing' shows it again while we persist onboarding + redirect.
  const [phase, setPhase] = useState<'awakening' | 'chat' | 'finalizing'>(
    'awakening'
  );
  const answersRef = useRef<Record<string, string | string[]>>({});
  const scrollRef = useRef<ScrollView>(null);
  const cancelled = useRef(false);

  // Utility: delay helper that respects unmount
  const wait = (ms: number) =>
    new Promise<void>((r) => setTimeout(r, ms));

  // Add an Aura message with a small typing pause before it
  async function auraSay(text: string, typingMs = 700): Promise<void> {
    if (cancelled.current) return;
    setAuraTyping(true);
    await wait(typingMs);
    if (cancelled.current) return;
    setAuraTyping(false);
    setMessages((prev) => [
      ...prev,
      { id: `${Date.now()}-${Math.random()}`, role: 'aura', content: text },
    ]);
    await wait(200);
  }

  function userSay(text: string) {
    setMessages((prev) => [
      ...prev,
      { id: `${Date.now()}-${Math.random()}`, role: 'user', content: text },
    ]);
  }

  // Play the full scripted conversation.
  useEffect(() => {
    (async () => {
      // Ritual pause — let the "Aura is waking up" StateScreen breathe
      // before we drop into the chat. Gives the first-ever open a
      // ceremonial feel instead of slamming into a form.
      await wait(1600);
      if (cancelled.current) return;
      setPhase('chat');
      for (const line of INTRO) {
        await auraSay(line, 900);
      }
      // First question
      setStepIdx(0);
    })();
    return () => {
      cancelled.current = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // When stepIdx changes, push the question messages + open the chip picker.
  useEffect(() => {
    if (stepIdx < 0 || stepIdx >= STEPS.length) return;
    (async () => {
      const step = STEPS[stepIdx];
      for (const line of step.question) {
        await auraSay(line, 650);
      }
      if (cancelled.current) return;
      setSelected([]);
      setAwaitingPick(true);
      setAuraTyping(false);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepIdx]);

  // Auto scroll on every new message / typing change
  useEffect(() => {
    const id = setTimeout(
      () => scrollRef.current?.scrollToEnd({ animated: true }),
      80
    );
    return () => clearTimeout(id);
  }, [messages.length, auraTyping, awaitingPick]);

  async function confirmPick() {
    const step = STEPS[stepIdx];
    if (selected.length === 0) return;

    // Render user reply as a message
    const labels = selected
      .map((k) => step.options.find((o) => o.key === k)?.label ?? k)
      .join(', ');
    setAwaitingPick(false);
    userSay(labels);

    // Store answer
    const value = step.multi ? selected : selected[0];
    answersRef.current[step.key] = value;

    // Aura reacts
    await auraSay(step.reaction(value), 900);

    // Advance or finish
    if (stepIdx < STEPS.length - 1) {
      setStepIdx(stepIdx + 1);
      return;
    }
    // Finale
    await auraSay('Ya estamos. Vamos a empezar.', 500);
    await wait(500);
    // Hand off to the finalizing StateScreen so the save + redirect
    // reads as a deliberate moment instead of a hard cut.
    setPhase('finalizing');
    await wait(200);
    await finish();
  }

  async function finish() {
    if (!user) {
      router.replace('/(tabs)');
      return;
    }
    const a = answersRef.current;
    const voicePick = (a.voice as string) ?? 'warm';
    const data: OnboardingData = {
      mood: (a.mood as string) ?? 'ok',
      reasons: (a.reasons as string[]) ?? [],
      therapy_experience: (a.therapy_experience as string) ?? 'skip',
      preferred_time: (a.preferred_time as string) ?? 'evening',
      voice: (voicePick as Voice) ?? 'warm',
    };
    try {
      await completeOnboarding(data);
      // Hold the ritual pause for ~1.2s so the user sees the loading
      // screen land before the tabs appear.
      await wait(1200);
      router.replace('/(tabs)');
    } catch {
      // Drop back to the chat so the user can see the final line and
      // close the screen manually if the save failed.
      setPhase('chat');
    }
  }

  const currentStep =
    stepIdx >= 0 && stepIdx < STEPS.length ? STEPS[stepIdx] : null;
  const multi = currentStep?.multi ?? false;

  function togglePick(key: string) {
    if (!currentStep) return;
    const opt = currentStep.options.find((o) => o.key === key);
    // Plus-only options send free users to the paywall instead of being
    // selectable. Tapping back into the quiz keeps the rest of their
    // answers intact (router.push, not replace).
    if (opt?.plus && !isPlus) {
      router.push('/paywall');
      return;
    }
    setSelected((prev) => {
      if (multi) {
        return prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key];
      }
      return [key];
    });
  }

  if (phase !== 'chat') {
    return <StateScreen kind="loading" />;
  }

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <View style={[styles.topBar, { borderBottomColor: t.border }]}>
        <View style={{ flexShrink: 0 }}>
          <AuraOrb size={32} intensity={0.8} speed={0.8} variant="compact" />
        </View>
        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontFamily: fontFamily.serifItalic,
              fontSize: 18,
              color: t.text,
              lineHeight: 20,
            }}
          >
            Aura
          </Text>
          <Text
            style={{
              fontFamily: fontFamily.mono,
              fontSize: 10,
              letterSpacing: 1,
              color: t.textSubtle,
              textTransform: 'uppercase',
              marginTop: 2,
            }}
          >
            Conociéndote
          </Text>
        </View>
      </View>

      <ScrollView
        ref={scrollRef}
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 20, gap: 10 }}
      >
        {messages.map((m) => {
          const isUser = m.role === 'user';
          return (
            <MotiView
              key={m.id}
              from={{ opacity: 0, translateY: 6 }}
              animate={{ opacity: 1, translateY: 0 }}
              transition={{ type: 'timing', duration: 380 }}
              style={{
                alignSelf: isUser ? 'flex-end' : 'flex-start',
                maxWidth: '82%',
              }}
            >
              <View
                style={[
                  {
                    backgroundColor: isUser ? t.primary : t.surface,
                    borderRadius: 22,
                    borderBottomRightRadius: isUser ? 6 : 22,
                    borderBottomLeftRadius: isUser ? 22 : 6,
                    paddingVertical: 12,
                    paddingHorizontal: 16,
                    borderWidth: isUser ? 0 : 1,
                    borderColor: t.border,
                  },
                  isUser ? null : shadow,
                ]}
              >
                <Text
                  style={{
                    fontFamily: fontFamily.sans,
                    fontSize: 14.5,
                    lineHeight: 20,
                    color: isUser ? '#fff' : t.text,
                  }}
                >
                  {m.content}
                </Text>
              </View>
            </MotiView>
          );
        })}

        {auraTyping && (
          <MotiView
            from={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{ alignSelf: 'flex-start' }}
          >
            <View
              style={[
                {
                  backgroundColor: t.surface,
                  borderWidth: 1,
                  borderColor: t.border,
                  borderRadius: 22,
                  borderBottomLeftRadius: 6,
                  paddingVertical: 14,
                  paddingHorizontal: 18,
                  flexDirection: 'row',
                  gap: 4,
                  alignItems: 'center',
                },
                shadow,
              ]}
            >
              {[0, 1, 2].map((i) => (
                <MotiView
                  key={i}
                  from={{ translateY: 0, opacity: 0.4 }}
                  animate={{ translateY: -5, opacity: 1 }}
                  transition={{
                    type: 'timing',
                    duration: 600,
                    delay: i * 150,
                    loop: true,
                    repeatReverse: true,
                  }}
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: 3.5,
                    backgroundColor: t.primary,
                  }}
                />
              ))}
            </View>
          </MotiView>
        )}
      </ScrollView>

      {awaitingPick && currentStep && (
        <View style={[styles.pickArea, { backgroundColor: t.bg, borderTopColor: t.border }]}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 8, gap: 8 }}
          >
            {currentStep.options.map((o) => {
              const isPicked = selected.includes(o.key);
              const locked = !!o.plus && !isPlus;
              return (
                <Pressable
                  key={o.key}
                  onPress={() => togglePick(o.key)}
                  accessibilityState={{ selected: isPicked }}
                  accessibilityLabel={
                    locked ? `${o.label} — exclusivo Plus` : o.label
                  }
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 6,
                    paddingVertical: 10,
                    paddingHorizontal: 16,
                    borderRadius: 999,
                    backgroundColor: isPicked ? t.primary : t.surface,
                    borderWidth: 1,
                    borderColor: isPicked ? t.primary : t.borderStrong,
                  }}
                >
                  {o.emoji && (
                    <Text style={{ fontSize: 15 }}>{locked ? '🔒' : o.emoji}</Text>
                  )}
                  <Text
                    style={{
                      fontFamily: fontFamily.sansMedium,
                      fontSize: 13,
                      color: isPicked ? '#fff' : t.text,
                    }}
                  >
                    {o.label}
                  </Text>
                  {o.plus && (
                    <Text
                      style={{
                        fontFamily: fontFamily.mono,
                        fontSize: 9,
                        letterSpacing: 0.6,
                        color: isPicked ? '#fff' : t.primary,
                        textTransform: 'uppercase',
                        marginLeft: 2,
                      }}
                    >
                      Plus
                    </Text>
                  )}
                </Pressable>
              );
            })}
          </ScrollView>
          <View style={{ paddingHorizontal: 20, paddingBottom: 24, paddingTop: 6 }}>
            <Pressable
              onPress={confirmPick}
              disabled={selected.length === 0 || saving}
              style={{
                height: 52,
                borderRadius: 16,
                backgroundColor:
                  selected.length > 0 ? t.primary : t.surfaceSubtle,
                alignItems: 'center',
                justifyContent: 'center',
                opacity: saving ? 0.7 : 1,
              }}
            >
              <Text
                style={{
                  fontFamily: fontFamily.sansSemiBold,
                  fontSize: 15,
                  color: selected.length > 0 ? '#fff' : t.textMuted,
                }}
              >
                {multi
                  ? selected.length > 0
                    ? `Enviar (${selected.length})`
                    : 'Elige una o más'
                  : 'Enviar'}
              </Text>
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: {
    paddingTop: 40,
    paddingHorizontal: 20,
    paddingBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderBottomWidth: 1,
  },
  pickArea: {
    borderTopWidth: 1,
  },
});
