import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';

import { AmbientPicker } from '@/src/components/AmbientPicker';
import { AuraOrb } from '@/src/components/AuraOrb';
import { stopAmbient } from '@/src/lib/ambient';
import { useTheme } from '@/src/theme/ThemeContext';
import { fontFamily } from '@/src/theme/typography';
import { useCreateExerciseSession } from '@/src/features/exercise/useCreateExerciseSession';
import { useProfile } from '@/src/features/profile/useProfile';
import { setNarrationEnabled, speak, stopSpeaking } from '@/src/lib/speech';

type Phase = 'inhale' | 'hold' | 'exhale';
type Rhythm = 'classic' | 'sleep';

// classic = Dr. Weil's 4-7-8. sleep = gentler 4-0-6 used by the Sleep
// Relaxation exercise: inhale, no hold, long exhale, loop.
const RHYTHMS: Record<Rhythm, Record<Phase, number>> = {
  classic: { inhale: 4, hold: 7, exhale: 8 },
  sleep: { inhale: 4, hold: 0, exhale: 6 },
};

const LABELS: Record<Phase, string> = {
  inhale: 'Inhala',
  hold: 'Sostén',
  exhale: 'Exhala',
};
const DEFAULT_CYCLES = 8;

export default function BreathingPlayerScreen() {
  const { t } = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{
    id?: string;
    cycles?: string;
    rhythm?: string;
  }>();
  const exerciseId = params.id ?? '4-7-8';
  const rhythm: Rhythm = params.rhythm === 'sleep' ? 'sleep' : 'classic';
  const durations = RHYTHMS[rhythm];
  const cycleSecs = durations.inhale + durations.hold + durations.exhale;
  const totalCycles = useMemo(() => {
    const parsed = Number.parseInt(params.cycles ?? '', 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_CYCLES;
  }, [params.cycles]);
  const totalSecs = totalCycles * cycleSecs;

  const { mutate: saveSession } = useCreateExerciseSession();
  const { data: profile } = useProfile();

  useEffect(() => {
    setNarrationEnabled(profile?.voice_narration_enabled ?? true);
  }, [profile?.voice_narration_enabled]);

  const [playing, setPlaying] = useState(true);
  const [phase, setPhase] = useState<Phase>('inhale');
  const [cycle, setCycle] = useState(1);
  const [elapsed, setElapsed] = useState(0);
  // Countdown that ticks inside the sphere: 4 → 3 → 2 → 1 for inhale, etc.
  const [phaseRemaining, setPhaseRemaining] = useState(durations.inhale);
  // Mirror of `elapsed` read inside the phase-advance timer without
  // re-running its effect (elapsed ticks every 100ms, so putting it in
  // the effect's deps would keep cancelling the setTimeout before it
  // could fire its 4/7/8-second trigger).
  const elapsedRef = useRef(0);

  const scale = useSharedValue(0.55);
  const phaseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tickTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const savedRef = useRef(false);

  /**
   * Persist the session once per mount. Called when:
   *   - the user completes the 8th cycle (full run)
   *   - the user taps ✕ to exit early (partial — still useful data)
   * Fire-and-forget: we don't block navigation on the insert.
   */
  const persistSession = useCallback(
    (completedCycles: number, elapsedSeconds: number) => {
      if (savedRef.current) return;
      if (completedCycles <= 0) return;
      savedRef.current = true;
      saveSession({
        exerciseId,
        cyclesCompleted: completedCycles,
        durationSeconds: elapsedSeconds,
      });
    },
    [exerciseId, saveSession]
  );

  // Animate the orb scale based on the current phase
  useEffect(() => {
    const target = phase === 'exhale' ? 0.55 : 1;
    const duration = durations[phase] * 1000;
    scale.value = withTiming(target, {
      duration,
      easing: Easing.bezier(0.45, 0, 0.55, 1),
    });
  }, [phase, scale, durations]);

  // Fire a light haptic pulse + voice cue whenever the phase flips so
  // the user can follow with eyes closed. The TTS call says just the
  // phase label ('Inhala' / 'Sostén' / 'Exhala') — short and non-
  // intrusive during breathwork.
  useEffect(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    speak(LABELS[phase]);
    setPhaseRemaining(durations[phase]);
  }, [phase, durations]);

  // Per-second countdown inside the sphere. Separate interval from the
  // 100ms elapsed ticker so we can cleanly pause without fighting the
  // phase advance timer.
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      setPhaseRemaining((r) => Math.max(0, r - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [playing, phase]);

  useEffect(() => {
    if (!playing) stopSpeaking();
  }, [playing]);

  useEffect(() => () => {
    stopSpeaking();
    stopAmbient();
  }, []);

  // Advance phases
  useEffect(() => {
    if (!playing) return;
    phaseTimer.current = setTimeout(() => {
      // Skip the hold phase entirely when its duration is 0 (sleep rhythm)
      if (phase === 'inhale') setPhase(durations.hold > 0 ? 'hold' : 'exhale');
      else if (phase === 'hold') setPhase('exhale');
      else {
        if (cycle >= totalCycles) {
          Haptics.notificationAsync(
            Haptics.NotificationFeedbackType.Success
          ).catch(() => {});
          persistSession(totalCycles, Math.round(elapsedRef.current));
          router.back();
          return;
        }
        setCycle((c) => c + 1);
        setPhase('inhale');
      }
    }, durations[phase] * 1000);
    return () => {
      if (phaseTimer.current) clearTimeout(phaseTimer.current);
    };
  }, [phase, playing, cycle, router, persistSession, totalCycles, durations]);

  // Elapsed timer
  useEffect(() => {
    if (!playing) return;
    tickTimer.current = setInterval(() => {
      setElapsed((e) => {
        const next = e + 0.1;
        elapsedRef.current = next;
        return next;
      });
    }, 100);
    return () => {
      if (tickTimer.current) clearInterval(tickTimer.current);
    };
  }, [playing]);

  const animatedOrbStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));
  const animatedRings = [280, 320, 360].map((_, i) =>
    // each ring uses the same shared value — they scale in lockstep
    animatedOrbStyle
  );

  const mm = String(Math.floor(elapsed / 60)).padStart(2, '0');
  const ss = String(Math.floor(elapsed % 60)).padStart(2, '0');
  const tm = String(Math.floor(totalSecs / 60)).padStart(2, '0');
  const ts = String(Math.floor(totalSecs % 60)).padStart(2, '0');

  return (
    <View style={{ flex: 1 }}>
      <LinearGradient
        colors={[t.primary + '44', 'transparent']}
        locations={[0, 0.6]}
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        colors={['transparent', t.sage + '33']}
        locations={[0.45, 1]}
        style={StyleSheet.absoluteFill}
      />
      <View style={[StyleSheet.absoluteFill, { backgroundColor: t.bgSubtle, zIndex: -1 }]} />

      <View style={styles.topBar}>
        <Pressable
          onPress={() => {
            // cycle is 1-based during the run; subtract 1 on early exit
            // so "left while still inhaling the first cycle" saves 0 cycles
            // and does not produce a session row.
            const completed = phase === 'inhale' ? cycle - 1 : cycle;
            persistSession(completed, Math.round(elapsed));
            router.back();
          }}
          style={[
            styles.topBtn,
            { backgroundColor: 'rgba(255,255,255,0.08)', borderColor: t.border },
          ]}
        >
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
          Ciclo {cycle} / {totalCycles}
        </Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.circleWrap}>
        {[0, 1, 2].map((i) => (
          <Animated.View
            key={i}
            style={[
              styles.ring,
              {
                width: 280 + i * 40,
                height: 280 + i * 40,
                // Match the Aura sphere palette (lavender) so the rings
                // feel like an extension of the orb instead of a separate
                // brand-purple accent.
                borderColor: '#a89cc6' + ['55', '33', '1F'][i],
              },
              animatedRings[i],
            ]}
          />
        ))}
        <Animated.View style={[styles.mainCircleWrap, animatedOrbStyle]}>
          {/* Real Aura sphere instead of a flat gradient. intensity=0
              kills AuraOrb's own breathing so our outer scale animation
              drives the motion, and the compact variant keeps the canvas
              tight (240×240) for a predictable wrapper. */}
          <AuraOrb size={240} intensity={0} speed={0} variant="compact" />
          <View style={styles.phaseOverlay} pointerEvents="none">
            <Text style={styles.phaseLabel}>{LABELS[phase]}</Text>
            <Text style={styles.phaseSeconds}>{phaseRemaining}s</Text>
          </View>
        </Animated.View>
      </View>

      <View style={{ padding: 40, paddingBottom: 50 }}>
        <View style={{ alignItems: 'center', marginBottom: 14 }}>
          <AmbientPicker />
        </View>
        <Text
          style={{
            fontFamily: fontFamily.mono,
            fontSize: 11,
            color: t.textMuted,
            letterSpacing: 1.4,
            textAlign: 'center',
          }}
        >
          {mm}:{ss} / {tm}:{ts}
        </Text>
        <View
          style={[
            styles.progressTrack,
            { backgroundColor: t.borderStrong },
          ]}
        >
          <LinearGradient
            colors={[t.sage, t.primary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={{
              height: '100%',
              width: `${Math.min(100, (elapsed / totalSecs) * 100)}%`,
              borderRadius: 2,
            }}
          />
        </View>
        <Pressable
          onPress={() => setPlaying((p) => !p)}
          accessibilityLabel={playing ? 'Pausar' : 'Reanudar'}
          style={[styles.playBtn, { backgroundColor: t.text }]}
        >
          {playing ? (
            <View style={styles.pauseIcon}>
              <View style={[styles.pauseBar, { backgroundColor: t.bg }]} />
              <View style={[styles.pauseBar, { backgroundColor: t.bg }]} />
            </View>
          ) : (
            <View
              style={[
                styles.playIcon,
                { borderLeftColor: t.bg },
              ]}
            />
          )}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: {
    paddingTop: 62,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  topBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  ring: {
    position: 'absolute',
    borderWidth: 1,
    borderRadius: 500,
  },
  mainCircleWrap: {
    width: 240,
    height: 240,
    borderRadius: 120,
    alignItems: 'center',
    justifyContent: 'center',
  },
  phaseOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  phaseLabel: {
    fontFamily: fontFamily.serifItalic,
    fontSize: 36,
    letterSpacing: -0.5,
    color: '#fff',
  },
  phaseSeconds: {
    fontFamily: fontFamily.mono,
    fontSize: 12,
    letterSpacing: 2,
    marginTop: 8,
    color: 'rgba(255,255,255,0.8)',
  },
  progressTrack: {
    marginTop: 12,
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  playBtn: {
    marginTop: 24,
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
