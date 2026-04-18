import React, { useMemo, useState } from 'react';
import {
  Alert,
  Dimensions,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Easing } from 'react-native-reanimated';
import { MotiView } from 'moti';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

import { Button } from '@/src/components/Button';
import { useTheme } from '@/src/theme/ThemeContext';
import { fontFamily } from '@/src/theme/typography';
import { useCreateMoodCheckin } from '@/src/features/mood/useCreateMoodCheckin';
import { authErrorMessage } from '@/src/features/auth/errors';

type Mood = { v: 1 | 2 | 3 | 4 | 5; emoji: string; label: string; color: string };
type EmotionGroup = { g: string; items: string[] };
type Factor = { k: string; emoji: string };

const EMOTIONS: EmotionGroup[] = [
  { g: 'Positivas', items: ['tranquila', 'agradecida', 'motivada', 'esperanzada', 'contenta', 'orgullosa'] },
  { g: 'Complejas', items: ['nostálgica', 'sensible', 'reflexiva', 'cansada'] },
  { g: 'Difíciles', items: ['ansiosa', 'triste', 'frustrada', 'sola', 'enojada', 'abrumada'] },
];

const FACTORS: Factor[] = [
  { k: 'trabajo', emoji: '💼' },
  { k: 'familia', emoji: '👪' },
  { k: 'amistad', emoji: '🤝' },
  { k: 'amor', emoji: '💕' },
  { k: 'sueño', emoji: '🌙' },
  { k: 'ejercicio', emoji: '🏃' },
  { k: 'dinero', emoji: '💰' },
  { k: 'salud', emoji: '❤' },
  { k: 'clima', emoji: '☀' },
];

const MAX_FACTORS = 4;
const CUBIC = Easing.bezier(0.22, 1, 0.36, 1);

// Factor grid: 3 columns. Computing the tile width in px keeps the grid
// truly 3-per-row on every device — percentages combined with `gap` blow
// past 100% on sub-412px phones and kick items onto a second row.
const FACTOR_GRID_GAP = 10;
const FACTOR_GRID_PADDING = 24;
const FACTOR_TILE_W = Math.floor(
  (Dimensions.get('window').width - FACTOR_GRID_PADDING * 2 - FACTOR_GRID_GAP * 2) / 3
);

export default function MoodScreen() {
  const { t } = useTheme();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [moodV, setMoodV] = useState<Mood['v']>(4);
  const [emotions, setEmotions] = useState<string[]>([]);
  const [factors, setFactors] = useState<string[]>([]);
  const [note, setNote] = useState('');

  const MOODS: Mood[] = useMemo(
    () => [
      { v: 1, emoji: '😔', label: 'Muy mal', color: '#6B7B99' },
      { v: 2, emoji: '🌧', label: 'Mal', color: '#8A7B9B' },
      { v: 3, emoji: '⛅', label: 'Regular', color: '#A99BAE' },
      { v: 4, emoji: '🌤', label: 'Bien', color: t.primary },
      { v: 5, emoji: '☀️', label: 'Excelente', color: t.sage },
    ],
    [t.primary, t.sage]
  );

  const current = MOODS[moodV - 1];

  function toggleFrom<T extends string>(arr: T[], setArr: (v: T[]) => void, value: T, max?: number) {
    if (arr.includes(value)) {
      setArr(arr.filter((v) => v !== value));
    } else if (!max || arr.length < max) {
      setArr([...arr, value]);
    }
  }

  const { mutateAsync: save, isPending: saving } = useCreateMoodCheckin();

  async function next() {
    if (step < 3) {
      setStep(step + 1);
      return;
    }
    try {
      await save({
        value: moodV,
        emotions,
        factors,
        note: note.trim() || null,
      });
      router.back();
    } catch (err) {
      Alert.alert('No se pudo guardar', authErrorMessage(err));
    }
  }

  function back() {
    if (step === 0) router.back();
    else setStep(step - 1);
  }

  return (
    <View style={{ flex: 1 }}>
      {step === 0 && (
        <LinearGradient
          colors={[current.color + '22', t.bg]}
          locations={[0, 0.45]}
          style={StyleSheet.absoluteFill}
        />
      )}
      <View style={[StyleSheet.absoluteFill, { backgroundColor: step === 0 ? 'transparent' : t.bg }]} />

      <View style={styles.topBar}>
        <Pressable
          onPress={back}
          hitSlop={10}
          accessibilityLabel={step === 0 ? 'Cerrar' : 'Volver al paso anterior'}
          accessibilityRole="button"
        >
          <Text style={{ color: t.text, fontSize: 20 }}>{step === 0 ? '✕' : '‹'}</Text>
        </Pressable>
        <View style={styles.stepDots}>
          {[0, 1, 2, 3].map((i) => (
            <View
              key={i}
              style={[
                styles.stepDot,
                { backgroundColor: i <= step ? t.primary : t.borderStrong },
              ]}
            />
          ))}
        </View>
        <View style={{ width: 20 }} />
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 24, paddingTop: 20, paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
      >
        {step === 0 && <Step0 mood={current} moods={MOODS} onChange={setMoodV} />}
        {step === 1 && (
          <Step1
            selected={emotions}
            onToggle={(e) => toggleFrom(emotions, setEmotions, e)}
          />
        )}
        {step === 2 && (
          <Step2
            selected={factors}
            onToggle={(f) => toggleFrom(factors, setFactors, f, MAX_FACTORS)}
          />
        )}
        {step === 3 && (
          <Step3
            note={note}
            onChangeNote={setNote}
            summary={{ mood: current, emotions, factors }}
          />
        )}
      </ScrollView>

      <View style={{ paddingHorizontal: 24, paddingBottom: 30, paddingTop: 8 }}>
        <Button disabled={saving} onPress={next}>
          {step === 3
            ? saving
              ? 'Guardando…'
              : 'Guardar check-in'
            : 'Siguiente'}
        </Button>
      </View>
    </View>
  );
}

function StepHeader({ step, title }: { step: number; title: string }) {
  const { t } = useTheme();
  return (
    <>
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
        Check-in · Paso {step}
      </Text>
      <Text
        style={{
          fontFamily: fontFamily.serifItalic,
          fontSize: step === 1 ? 34 : 30,
          lineHeight: step === 1 ? 37 : 33,
          letterSpacing: -0.8,
          color: t.text,
        }}
      >
        {title}
      </Text>
    </>
  );
}

function Step0({
  mood,
  moods,
  onChange,
}: {
  mood: Mood;
  moods: Mood[];
  onChange: (v: Mood['v']) => void;
}) {
  const { t } = useTheme();
  const trackWidth = Dimensions.get('window').width - 48;
  const thumbPos = ((mood.v - 1) / 4) * (trackWidth - 30);

  return (
    <>
      <StepHeader step={1} title={'¿Cómo te\nsientes ahora?'} />

      <View style={{ alignItems: 'center', marginTop: 48, marginBottom: 16 }}>
        <MotiView
          key={mood.v}
          from={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'timing', duration: 300, easing: CUBIC }}
        >
          <Text style={{ fontSize: 120, lineHeight: 130, marginBottom: 20 }}>
            {mood.emoji}
          </Text>
        </MotiView>
        <Text
          style={{
            fontFamily: fontFamily.serifItalic,
            fontSize: 28,
            color: t.text,
          }}
        >
          {mood.label}
        </Text>
        <Text
          style={{
            fontFamily: fontFamily.mono,
            fontSize: 10,
            letterSpacing: 1.4,
            color: t.textSubtle,
            textTransform: 'uppercase',
            marginTop: 6,
          }}
        >
          Intensidad {mood.v}/5
        </Text>
      </View>

      {/* Slider-like mood selector: 5 emoji buttons + a connecting track */}
      <View style={{ paddingVertical: 20 }}>
        <View style={styles.trackBase}>
          <View
            style={[
              styles.trackFill,
              {
                backgroundColor: mood.color,
                width: thumbPos + 15,
              },
            ]}
          />
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 }}>
          {moods.map((m) => (
            <Pressable
              key={m.v}
              onPress={() => onChange(m.v)}
              hitSlop={12}
              style={{ alignItems: 'center', gap: 4 }}
            >
              <Text
                style={{
                  fontSize: mood.v === m.v ? 30 : 22,
                  opacity: mood.v === m.v ? 1 : 0.35,
                }}
              >
                {m.emoji}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
    </>
  );
}

function Step1({
  selected,
  onToggle,
}: {
  selected: string[];
  onToggle: (e: string) => void;
}) {
  const { t } = useTheme();

  return (
    <>
      <StepHeader step={2} title={'¿Qué emociones\nestás sintiendo?'} />
      <Text
        style={{
          fontFamily: fontFamily.sans,
          fontSize: 13,
          color: t.textMuted,
          marginTop: 10,
        }}
      >
        Puedes elegir las que necesites
      </Text>

      <View style={{ marginTop: 20 }}>
        {EMOTIONS.map((g) => (
          <View key={g.g} style={{ marginBottom: 20 }}>
            <Text
              style={{
                fontFamily: fontFamily.mono,
                fontSize: 10,
                letterSpacing: 1.4,
                color: t.textSubtle,
                textTransform: 'uppercase',
                marginBottom: 10,
              }}
            >
              {g.g}
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {g.items.map((e) => {
                const on = selected.includes(e);
                return (
                  <Pressable
                    key={e}
                    onPress={() => onToggle(e)}
                    style={{
                      paddingVertical: 10,
                      paddingHorizontal: 16,
                      borderRadius: 999,
                      backgroundColor: on ? t.primary : t.surface,
                      borderWidth: 1.5,
                      borderColor: on ? t.primary : t.border,
                    }}
                  >
                    <Text
                      style={{
                        fontFamily: on ? fontFamily.sansSemiBold : fontFamily.sans,
                        fontSize: 13,
                        color: on ? '#fff' : t.text,
                      }}
                    >
                      {e}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ))}
      </View>
    </>
  );
}

function Step2({
  selected,
  onToggle,
}: {
  selected: string[];
  onToggle: (f: string) => void;
}) {
  const { t } = useTheme();

  return (
    <>
      <StepHeader step={3} title={'¿Qué influyó\nen tu día?'} />
      <Text
        style={{
          fontFamily: fontFamily.sans,
          fontSize: 13,
          color: t.textMuted,
          marginTop: 10,
        }}
      >
        Selecciona hasta {MAX_FACTORS} factores
      </Text>

      <View
        style={{
          marginTop: 24,
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: FACTOR_GRID_GAP,
          justifyContent: 'center',
        }}
      >
        {FACTORS.map((f) => {
          const on = selected.includes(f.k);
          return (
            <Pressable
              key={f.k}
              onPress={() => onToggle(f.k)}
              style={{
                width: FACTOR_TILE_W,
                aspectRatio: 1,
                borderRadius: 18,
                backgroundColor: on ? t.primaryTint : t.surface,
                borderWidth: 1.5,
                borderColor: on ? t.primary : t.border,
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
              }}
            >
              <Text style={{ fontSize: 26 }}>{f.emoji}</Text>
              <Text
                style={{
                  fontFamily: on ? fontFamily.sansSemiBold : fontFamily.sans,
                  fontSize: 12,
                  color: on ? t.primary : t.text,
                }}
              >
                {f.k}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </>
  );
}

function Step3({
  note,
  onChangeNote,
  summary,
}: {
  note: string;
  onChangeNote: (v: string) => void;
  summary: { mood: Mood; emotions: string[]; factors: string[] };
}) {
  const { t } = useTheme();

  return (
    <>
      <StepHeader step={4} title={'Una nota\npara ti misma'} />
      <Text
        style={{
          fontFamily: fontFamily.sans,
          fontSize: 13,
          color: t.textMuted,
          marginTop: 10,
        }}
      >
        Opcional. Lo que necesites recordar de hoy.
      </Text>

      <TextInput
        value={note}
        onChangeText={onChangeNote}
        placeholder="Hoy fue un día en el que…"
        placeholderTextColor={t.textSubtle}
        multiline
        textAlignVertical="top"
        style={{
          width: '100%',
          minHeight: 180,
          marginTop: 20,
          padding: 16,
          backgroundColor: t.surface,
          borderWidth: 1,
          borderColor: t.border,
          borderRadius: 16,
          fontFamily: fontFamily.serifItalic,
          fontSize: 17,
          lineHeight: 27,
          color: t.text,
        }}
      />

      <View
        style={{
          marginTop: 24,
          padding: 16,
          borderRadius: 14,
          backgroundColor: t.primaryTint,
          borderWidth: 1,
          borderColor: t.primary + '22',
        }}
      >
        <Text
          style={{
            fontFamily: fontFamily.mono,
            fontSize: 10,
            letterSpacing: 1.2,
            color: t.primary,
            textTransform: 'uppercase',
            marginBottom: 8,
          }}
        >
          Tu check-in
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Text style={{ fontSize: 22 }}>{summary.mood.emoji}</Text>
          <Text
            style={{
              fontFamily: fontFamily.serifItalic,
              fontSize: 16,
              color: t.text,
            }}
          >
            {summary.mood.label}
          </Text>
        </View>
        {summary.emotions.length > 0 && (
          <Text
            style={{
              fontFamily: fontFamily.sans,
              fontSize: 13,
              color: t.text,
              marginTop: 6,
              lineHeight: 21,
            }}
          >
            Emociones:{' '}
            <Text style={{ color: t.textMuted }}>
              {summary.emotions.join(', ')}
            </Text>
          </Text>
        )}
        {summary.factors.length > 0 && (
          <Text
            style={{
              fontFamily: fontFamily.sans,
              fontSize: 13,
              color: t.text,
              marginTop: 4,
              lineHeight: 21,
            }}
          >
            Factores:{' '}
            <Text style={{ color: t.textMuted }}>
              {summary.factors.join(', ')}
            </Text>
          </Text>
        )}
      </View>
    </>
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
  },
  stepDots: {
    flexDirection: 'row',
    gap: 4,
  },
  stepDot: {
    width: 22,
    height: 3,
    borderRadius: 2,
  },
  trackBase: {
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(0,0,0,0.08)',
    overflow: 'hidden',
  },
  trackFill: {
    height: 4,
    borderRadius: 2,
  },
});
