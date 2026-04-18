import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';

import { AmbientPicker } from '@/src/components/AmbientPicker';
import { AuraOrb } from '@/src/components/AuraOrb';
import { stopAmbient } from '@/src/lib/ambient';
import { useTheme } from '@/src/theme/ThemeContext';
import { fontFamily } from '@/src/theme/typography';
import { useCreateExerciseSession } from '@/src/features/exercise/useCreateExerciseSession';
import { useProfile } from '@/src/features/profile/useProfile';
import { setNarrationEnabled, speak, stopSpeaking } from '@/src/lib/speech';

type ScanStep = { label: string; guide: string; seconds: number };

// 12-minute body scan — top to bottom, ~45s per region with brief
// settle/close steps around it. Haptic at each transition so the user
// can follow with eyes closed.
const STEPS: ScanStep[] = [
  {
    label: 'Prepárate',
    guide:
      'Acuéstate o siéntate en un lugar cómodo. Cierra los ojos si puedes. Toma tres respiraciones profundas, sintiendo el aire entrar y salir.',
    seconds: 30,
  },
  {
    label: 'Coronilla',
    guide:
      'Lleva tu atención a la parte superior de tu cabeza. Nota si hay tensión, calor o pulso. No trates de cambiarlo — solo observa.',
    seconds: 40,
  },
  {
    label: 'Frente y ojos',
    guide:
      'Desciende a tu frente. Afloja cualquier tensión entre las cejas. Suelta la zona alrededor de los ojos.',
    seconds: 45,
  },
  {
    label: 'Mandíbula',
    guide:
      'Separa ligeramente los dientes. Deja que la mandíbula cuelgue suelta, sin apretar.',
    seconds: 40,
  },
  {
    label: 'Cuello y garganta',
    guide:
      'Nota tu cuello. Si hay rigidez, respira hacia esa zona y visualiza cómo se ablanda con la exhalación.',
    seconds: 45,
  },
  {
    label: 'Hombros',
    guide:
      'Lleva tu atención a los hombros. Deja que caigan. Si están elevados hacia las orejas, suéltalos con un suspiro.',
    seconds: 45,
  },
  {
    label: 'Brazos y manos',
    guide:
      'Recorre tus brazos desde los hombros hasta las yemas de los dedos. Nota el peso, la temperatura, cualquier hormigueo.',
    seconds: 50,
  },
  {
    label: 'Pecho',
    guide:
      'Siente tu pecho subir y bajar con cada respiración. Nota el ritmo del corazón sin juzgarlo.',
    seconds: 50,
  },
  {
    label: 'Abdomen',
    guide:
      'Pon tu atención en el vientre. Si está tenso, respira profundo hacia esa zona. Deja que se ablande.',
    seconds: 50,
  },
  {
    label: 'Espalda baja',
    guide:
      'Escanea tu espalda baja. Muchas tensiones se guardan aquí. Respira hacia ese espacio y suéltalo.',
    seconds: 45,
  },
  {
    label: 'Caderas',
    guide:
      'Lleva la atención a tus caderas. Nota cómo descansan sobre la superficie. Suéltalas por completo.',
    seconds: 40,
  },
  {
    label: 'Muslos',
    guide:
      'Recorre tus muslos. Siente el peso de las piernas contra el suelo o la cama.',
    seconds: 40,
  },
  {
    label: 'Rodillas y pantorrillas',
    guide:
      'Baja a las rodillas y continúa por las pantorrillas. Nota la temperatura de cada zona.',
    seconds: 40,
  },
  {
    label: 'Pies',
    guide:
      'Termina el recorrido en los pies. Siente cada dedo, la planta, los talones. Déjalos pesados.',
    seconds: 40,
  },
  {
    label: 'Integración',
    guide:
      'Siente tu cuerpo completo como una sola presencia. Respira tres veces y, cuando estés lista, abre los ojos con suavidad.',
    seconds: 35,
  },
];

const TOTAL_SECS = STEPS.reduce((a, s) => a + s.seconds, 0);

export default function BodyScanScreen() {
  const { t } = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const exerciseId = params.id ?? 'body-scan';
  const { mutate: saveSession } = useCreateExerciseSession();
  const { data: profile } = useProfile();

  // Respect the user's narration preference before we start speaking.
  useEffect(() => {
    setNarrationEnabled(profile?.voice_narration_enabled ?? true);
  }, [profile?.voice_narration_enabled]);

  const [playing, setPlaying] = useState(true);
  const [stepIndex, setStepIndex] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const elapsedRef = useRef(0);
  const stepTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tickTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const savedRef = useRef(false);

  const step = STEPS[stepIndex];
  const orbScale = useSharedValue(0.95);

  const persistSession = useCallback(
    (completedSteps: number) => {
      if (savedRef.current) return;
      if (completedSteps <= 0) return;
      savedRef.current = true;
      saveSession({
        exerciseId,
        cyclesCompleted: completedSteps,
        durationSeconds: Math.round(elapsedRef.current),
      });
    },
    [exerciseId, saveSession]
  );

  // Step advancer. Decoupled from `elapsed` by design — see play.tsx for
  // why elapsed must not be in the deps list.
  useEffect(() => {
    if (!playing) return;
    stepTimer.current = setTimeout(() => {
      if (stepIndex >= STEPS.length - 1) {
        Haptics.notificationAsync(
          Haptics.NotificationFeedbackType.Success
        ).catch(() => {});
        persistSession(STEPS.length);
        router.back();
        return;
      }
      setStepIndex((s) => s + 1);
    }, step.seconds * 1000);
    return () => {
      if (stepTimer.current) clearTimeout(stepTimer.current);
    };
  }, [stepIndex, playing, router, persistSession, step.seconds]);

  // Haptic + subtle orb pulse + TTS narration on each new step (skip
  // nothing — we want the very first step to also be spoken).
  useEffect(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    orbScale.value = withTiming(1.08, { duration: 400 }, () => {
      orbScale.value = withTiming(0.95, { duration: 800 });
    });
    // Narrate the guide text. Aura speaks so the user can close their
    // eyes and follow along.
    speak(`${step.label}. ${step.guide}`);
  }, [stepIndex, orbScale, step.label, step.guide]);

  // Stop mid-utterance when the user pauses or leaves the screen.
  useEffect(() => {
    if (!playing) stopSpeaking();
  }, [playing]);

  useEffect(() => () => {
    stopSpeaking();
    stopAmbient();
  }, []);

  // Elapsed tick — also drives the progress bar.
  useEffect(() => {
    if (!playing) return;
    tickTimer.current = setInterval(() => {
      setElapsed((e) => {
        const next = e + 0.5;
        elapsedRef.current = next;
        return next;
      });
    }, 500);
    return () => {
      if (tickTimer.current) clearInterval(tickTimer.current);
    };
  }, [playing]);

  const orbStyle = useAnimatedStyle(() => ({
    transform: [{ scale: orbScale.value }],
  }));

  const onExit = () => {
    persistSession(stepIndex);
    router.back();
  };

  const mm = String(Math.floor(elapsed / 60)).padStart(2, '0');
  const ss = String(Math.floor(elapsed % 60)).padStart(2, '0');
  const tm = String(Math.floor(TOTAL_SECS / 60)).padStart(2, '0');
  const ts = String(Math.floor(TOTAL_SECS % 60)).padStart(2, '0');

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <LinearGradient
        colors={[t.primary + '22', 'transparent']}
        locations={[0, 0.55]}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.topBar}>
        <Pressable onPress={onExit} hitSlop={10}>
          <Text style={{ color: t.text, fontSize: 18 }}>✕</Text>
        </Pressable>
        <Text
          style={{
            fontFamily: fontFamily.mono,
            fontSize: 11,
            letterSpacing: 1.4,
            color: t.textMuted,
            textTransform: 'uppercase',
          }}
        >
          Paso {stepIndex + 1} / {STEPS.length}
        </Text>
        <View style={{ width: 20 }} />
      </View>

      <View style={styles.orbArea}>
        <Animated.View style={orbStyle}>
          <AuraOrb size={160} intensity={0.4} speed={0.5} variant="compact" />
        </Animated.View>
      </View>

      <View style={styles.content}>
        <Text
          style={{
            fontFamily: fontFamily.mono,
            fontSize: 11,
            letterSpacing: 1.4,
            color: t.primary,
            textTransform: 'uppercase',
            marginBottom: 10,
            textAlign: 'center',
          }}
        >
          {step.label}
        </Text>
        <Text
          style={{
            fontFamily: fontFamily.serifItalic,
            fontSize: 19,
            lineHeight: 28,
            color: t.text,
            textAlign: 'center',
            paddingHorizontal: 8,
          }}
        >
          {step.guide}
        </Text>
      </View>

      <View style={{ paddingHorizontal: 24, paddingBottom: 40 }}>
        <View style={{ alignItems: 'center', marginBottom: 12 }}>
          <AmbientPicker />
        </View>
        <Text
          style={{
            fontFamily: fontFamily.mono,
            fontSize: 11,
            color: t.textMuted,
            letterSpacing: 1.4,
            textAlign: 'center',
            marginBottom: 8,
          }}
        >
          {mm}:{ss} / {tm}:{ts}
        </Text>
        <View
          style={{
            height: 4,
            borderRadius: 2,
            backgroundColor: t.borderStrong,
            overflow: 'hidden',
          }}
        >
          <LinearGradient
            colors={[t.primary, t.sage]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={{
              height: '100%',
              width: `${Math.min(100, (elapsed / TOTAL_SECS) * 100)}%`,
              borderRadius: 2,
            }}
          />
        </View>
        <Pressable
          onPress={() => setPlaying((p) => !p)}
          style={[styles.playBtn, { backgroundColor: t.text }]}
          accessibilityLabel={playing ? 'Pausar' : 'Reanudar'}
        >
          {playing ? (
            <View style={styles.pauseIcon}>
              <View style={[styles.pauseBar, { backgroundColor: t.bg }]} />
              <View style={[styles.pauseBar, { backgroundColor: t.bg }]} />
            </View>
          ) : (
            <View style={[styles.playIcon, { borderLeftColor: t.bg }]} />
          )}
        </Pressable>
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
  orbArea: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 28,
  },
  content: {
    flex: 1,
    paddingHorizontal: 28,
    justifyContent: 'center',
  },
  playBtn: {
    marginTop: 22,
    alignSelf: 'center',
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pauseIcon: {
    flexDirection: 'row',
    gap: 6,
  },
  pauseBar: {
    width: 5,
    height: 22,
    borderRadius: 2,
  },
  playIcon: {
    width: 0,
    height: 0,
    marginLeft: 4,
    borderLeftWidth: 16,
    borderTopWidth: 10,
    borderBottomWidth: 10,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
  },
});
