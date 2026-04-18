import React, { useMemo, useState } from 'react';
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
import { MotiView } from 'moti';

import { useTheme } from '@/src/theme/ThemeContext';
import { fontFamily } from '@/src/theme/typography';
import { useCreateJournalEntry } from '@/src/features/journal/useCreateJournalEntry';
import { useCreateExerciseSession } from '@/src/features/exercise/useCreateExerciseSession';
import { authErrorMessage } from '@/src/features/auth/errors';

const MOODS = ['😔', '🌧', '⛅', '🌤', '☀️', '✨'];

const PROMPTS = [
  '¿Qué te dio alivio hoy?',
  '¿Qué emoción fue la más fuerte?',
  '¿Qué le dirías a ti de mañana?',
  'Una cosa por la que sientes gratitud',
  '¿Qué te costó hoy?',
];

// Seed presets for journal prompts launched from other places in the
// app (e.g. the Gratitud exercise jumps here with an empty list of 3).
const PROMPT_TEMPLATES: Record<
  string,
  { title: string; body: string; promptIndex: number; exerciseId?: string }
> = {
  gratitud: {
    title: 'Gratitud del día',
    body: 'Hoy agradezco:\n1. \n2. \n3. \n\n#gratitud',
    promptIndex: 3,
    exerciseId: 'gratitude',
  },
};

export default function JournalNewScreen() {
  const { t } = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{ prompt?: string }>();
  const template = params.prompt ? PROMPT_TEMPLATES[params.prompt] : undefined;

  const [title, setTitle] = useState(template?.title ?? '');
  const [body, setBody] = useState(template?.body ?? '');
  const [mood, setMood] = useState<string | null>(null);
  const [promptIndex, setPromptIndex] = useState(template?.promptIndex ?? 0);
  const { mutateAsync: save, isPending: saving } = useCreateJournalEntry();
  const { mutate: saveSession } = useCreateExerciseSession();
  const startedAt = useMemo(() => Date.now(), []);

  const canSave = !saving && Boolean(body.trim() || title.trim());

  async function onSave() {
    if (!canSave) return;
    try {
      await save({
        mood,
        title: title.trim() || null,
        body: body.trim(),
        // Tags: simple heuristic — pick up any #hashtag in the body
        tags: Array.from(body.matchAll(/#([\p{L}\d_-]+)/giu)).map((m) =>
          m[1].toLowerCase()
        ),
      });
      // If the journal was opened from an exercise (e.g. Gratitud), log
      // the session so the user's stats and achievements pick it up.
      if (template?.exerciseId) {
        saveSession({
          exerciseId: template.exerciseId,
          cyclesCompleted: 1,
          durationSeconds: Math.round((Date.now() - startedAt) / 1000),
        });
      }
      router.back();
    } catch (err) {
      Alert.alert('No se pudo guardar', authErrorMessage(err));
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ flex: 1, backgroundColor: t.bg }}
    >
      <View
        style={[
          styles.topBar,
          { borderBottomColor: t.border, backgroundColor: t.bg },
        ]}
      >
        <Pressable
          onPress={() => router.back()}
          hitSlop={10}
          accessibilityLabel="Cancelar y volver"
          accessibilityRole="button"
        >
          <Text
            style={{ fontFamily: fontFamily.sans, fontSize: 15, color: t.textMuted }}
          >
            Cancelar
          </Text>
        </Pressable>
        <Text
          style={{
            fontFamily: fontFamily.mono,
            fontSize: 10,
            letterSpacing: 1.2,
            color: t.textSubtle,
            textTransform: 'uppercase',
          }}
        >
          Nueva entrada
        </Text>
        <Pressable
          onPress={canSave ? onSave : undefined}
          hitSlop={10}
          disabled={!canSave}
        >
          <Text
            style={{
              fontFamily: fontFamily.sansSemiBold,
              fontSize: 15,
              color: canSave ? t.primary : t.textSubtle,
            }}
          >
            {saving ? 'Guardando…' : 'Guardar'}
          </Text>
        </Pressable>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 24, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* mood selector */}
        <Text
          style={{
            fontFamily: fontFamily.mono,
            fontSize: 10,
            letterSpacing: 1.2,
            color: t.textMuted,
            textTransform: 'uppercase',
            marginBottom: 10,
          }}
        >
          ¿Cómo estás?
        </Text>
        <View style={styles.moodRow}>
          {MOODS.map((m) => {
            const on = mood === m;
            return (
              <Pressable
                key={m}
                onPress={() => setMood(m)}
                style={[
                  styles.moodCell,
                  {
                    backgroundColor: on ? t.primary : t.surface,
                    borderColor: on ? t.primary : t.border,
                  },
                ]}
              >
                <MotiView
                  animate={{ scale: on ? 1.08 : 1 }}
                  transition={{ type: 'timing', duration: 200 }}
                >
                  <Text style={{ fontSize: 22 }}>{m}</Text>
                </MotiView>
              </Pressable>
            );
          })}
        </View>

        {/* title */}
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="Título…"
          placeholderTextColor={t.textSubtle}
          style={{
            marginTop: 20,
            paddingVertical: 4,
            paddingBottom: 14,
            fontFamily: fontFamily.serifItalic,
            fontSize: 30,
            letterSpacing: -0.6,
            color: t.text,
            lineHeight: 34,
          }}
        />

        {/* prompt chip */}
        <Pressable
          onPress={() => setPromptIndex((i) => (i + 1) % PROMPTS.length)}
          style={[
            styles.promptChip,
            { backgroundColor: t.sageTint, borderColor: t.sage + '66' },
          ]}
        >
          <Text style={{ color: t.sage, fontSize: 11 }}>⏱</Text>
          <Text
            style={{
              fontFamily: fontFamily.sans,
              fontSize: 12,
              color: t.text,
              flex: 1,
            }}
          >
            {PROMPTS[promptIndex]}
          </Text>
          <Text style={{ color: t.textMuted, fontSize: 11 }}>⟳</Text>
        </Pressable>

        {/* body */}
        <TextInput
          value={body}
          onChangeText={setBody}
          placeholder="Escribe lo que necesites… Nadie más va a leerlo."
          placeholderTextColor={t.textSubtle}
          multiline
          textAlignVertical="top"
          style={{
            minHeight: 300,
            marginTop: 16,
            fontFamily: fontFamily.serifItalic,
            fontSize: 17,
            lineHeight: 27,
            color: t.text,
          }}
        />
      </ScrollView>

      {/* bottom toolbar */}
      <View
        style={[
          styles.toolbar,
          { borderTopColor: t.border, backgroundColor: t.surface },
        ]}
      >
        {['📷', '🎙', '✨'].map((icon) => (
          <Pressable
            key={icon}
            style={[
              styles.toolBtn,
              { borderColor: t.border },
            ]}
          >
            <Text style={{ fontSize: 17, color: t.textMuted }}>{icon}</Text>
          </Pressable>
        ))}
        <Text
          style={{
            marginLeft: 'auto',
            fontFamily: fontFamily.mono,
            fontSize: 10,
            color: t.textSubtle,
            letterSpacing: 1,
          }}
        >
          {body.length} caracteres
        </Text>
      </View>
    </KeyboardAvoidingView>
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
  moodRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  moodCell: {
    flex: 1,
    aspectRatio: 1,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  promptChip: {
    marginBottom: 8,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    borderStyle: 'dashed',
    maxWidth: '100%',
  },
  toolbar: {
    borderTopWidth: 1,
    paddingTop: 12,
    paddingBottom: 20,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  toolBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
