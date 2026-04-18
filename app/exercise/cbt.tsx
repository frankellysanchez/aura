import React, { useCallback, useRef, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';

import { Button } from '@/src/components/Button';
import { useTheme } from '@/src/theme/ThemeContext';
import { fontFamily } from '@/src/theme/typography';
import { useCreateExerciseSession } from '@/src/features/exercise/useCreateExerciseSession';
import { useCreateJournalEntry } from '@/src/features/journal/useCreateJournalEntry';

// Cognitive reframing in three steps. The final entry is saved to the
// journal (so the user can look back on past reframes) and counted as
// an exercise session.
type Step = {
  eyebrow: string;
  title: string;
  helper: string;
  placeholder: string;
};

const STEPS: Step[] = [
  {
    eyebrow: 'Paso 1 · Pensamiento',
    title: '¿Cuál es el\npensamiento que te pesa?',
    helper: 'Escríbelo tal cual aparece en tu cabeza, sin suavizarlo.',
    placeholder: 'p. ej. No soy suficientemente buena para este trabajo.',
  },
  {
    eyebrow: 'Paso 2 · Evidencia',
    title: '¿Qué evidencia\nhay a favor y en contra?',
    helper:
      'Haz una lista corta. Sé honesta con ambos lados. Un pensamiento se debilita cuando lo miras con distancia.',
    placeholder:
      'A favor:\n—\n\nEn contra:\n—',
  },
  {
    eyebrow: 'Paso 3 · Alternativa',
    title: 'Una versión\nmás balanceada',
    helper:
      'Una frase más real y compasiva. No tiene que ser un pensamiento positivo forzado — basta con que sea más preciso.',
    placeholder:
      'p. ej. Tengo espacio para aprender y ya he resuelto cosas difíciles antes.',
  },
];

export default function CbtExerciseScreen() {
  const { t } = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const exerciseId = params.id ?? 'cbt-thoughts';

  const { mutateAsync: saveJournal } = useCreateJournalEntry();
  const { mutate: saveSession } = useCreateExerciseSession();

  const [stepIndex, setStepIndex] = useState(0);
  const [thought, setThought] = useState('');
  const [evidence, setEvidence] = useState('');
  const [alternative, setAlternative] = useState('');
  const [saving, setSaving] = useState(false);
  const startedAt = useRef(Date.now());

  const currentValue = [thought, evidence, alternative][stepIndex];
  const setCurrent = (v: string) => {
    if (stepIndex === 0) setThought(v);
    else if (stepIndex === 1) setEvidence(v);
    else setAlternative(v);
  };

  const step = STEPS[stepIndex];

  const onBack = () => {
    if (stepIndex === 0) {
      router.back();
      return;
    }
    setStepIndex(stepIndex - 1);
  };

  const onNext = useCallback(async () => {
    if (!currentValue.trim()) {
      Alert.alert('Un momento', 'Escribe algo antes de continuar.');
      return;
    }
    if (stepIndex < STEPS.length - 1) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      setStepIndex(stepIndex + 1);
      return;
    }
    // Final step — persist.
    setSaving(true);
    try {
      const body = [
        `Pensamiento:\n${thought.trim()}`,
        `\nEvidencia:\n${evidence.trim()}`,
        `\nVersión balanceada:\n${alternative.trim()}`,
        '\n#cbt',
      ].join('\n');
      await saveJournal({
        title: 'Reestructuración cognitiva',
        body,
        tags: ['cbt'],
      });
      saveSession({
        exerciseId,
        cyclesCompleted: STEPS.length,
        durationSeconds: Math.round((Date.now() - startedAt.current) / 1000),
      });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
        () => {}
      );
      router.back();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'error';
      Alert.alert('No pudimos guardar', msg);
    } finally {
      setSaving(false);
    }
  }, [
    currentValue,
    stepIndex,
    thought,
    evidence,
    alternative,
    saveJournal,
    saveSession,
    exerciseId,
    router,
  ]);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ flex: 1, backgroundColor: t.bg }}
    >
      <View style={styles.topBar}>
        <Pressable
          onPress={onBack}
          hitSlop={10}
          accessibilityLabel={stepIndex === 0 ? 'Cerrar' : 'Volver al paso anterior'}
          accessibilityRole="button"
        >
          <Text style={{ color: t.text, fontSize: 20 }}>
            {stepIndex === 0 ? '✕' : '‹'}
          </Text>
        </Pressable>
        <View style={{ flexDirection: 'row', gap: 4 }}>
          {STEPS.map((_, i) => (
            <View
              key={i}
              style={{
                width: 22,
                height: 3,
                borderRadius: 2,
                backgroundColor: i <= stepIndex ? t.primary : t.borderStrong,
              }}
            />
          ))}
        </View>
        <View style={{ width: 20 }} />
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 24, paddingBottom: 40 }}
        keyboardShouldPersistTaps="handled"
      >
        <Text
          style={{
            fontFamily: fontFamily.mono,
            fontSize: 11,
            letterSpacing: 1.4,
            color: t.primary,
            textTransform: 'uppercase',
            marginBottom: 12,
          }}
        >
          {step.eyebrow}
        </Text>
        <Text
          style={{
            fontFamily: fontFamily.serifItalic,
            fontSize: 30,
            lineHeight: 34,
            letterSpacing: -0.6,
            color: t.text,
          }}
        >
          {step.title}
        </Text>
        <Text
          style={{
            fontFamily: fontFamily.sans,
            fontSize: 13,
            color: t.textMuted,
            lineHeight: 20,
            marginTop: 10,
          }}
        >
          {step.helper}
        </Text>

        <TextInput
          value={currentValue}
          onChangeText={setCurrent}
          placeholder={step.placeholder}
          placeholderTextColor={t.textSubtle}
          multiline
          textAlignVertical="top"
          style={{
            marginTop: 20,
            minHeight: 200,
            padding: 16,
            backgroundColor: t.surface,
            borderWidth: 1,
            borderColor: t.border,
            borderRadius: 16,
            fontFamily: fontFamily.serifItalic,
            fontSize: 17,
            lineHeight: 26,
            color: t.text,
          }}
        />
      </ScrollView>

      <View style={{ paddingHorizontal: 24, paddingBottom: 30, paddingTop: 8 }}>
        <Button disabled={saving} onPress={onNext}>
          {stepIndex === STEPS.length - 1
            ? saving
              ? 'Guardando…'
              : 'Guardar reflexión'
            : 'Siguiente'}
        </Button>
      </View>
    </KeyboardAvoidingView>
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
});
