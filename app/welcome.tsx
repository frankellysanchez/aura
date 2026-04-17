import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, withTiming, useSharedValue } from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { MotiView } from 'moti';
import { Easing } from 'react-native-reanimated';
import {
  GestureHandlerRootView,
  PanGestureHandler,
  PanGestureHandlerGestureEvent,
} from 'react-native-gesture-handler';

import { useTheme } from '@/src/theme/ThemeContext';
import { fontFamily } from '@/src/theme/typography';
import { SlideVisual } from '@/src/screens/welcome/SlideVisual';

type Slide = {
  art: 'sage' | 'coral' | 'primary';
  eyebrow: string;
  title: string;
  body: string;
  visual: 'conversation' | 'mood' | 'practice';
};

const SLIDES: Slide[] = [
  {
    art: 'sage',
    eyebrow: '01 — Conversa',
    title: 'Habla cuando\nlo necesites',
    body: 'Aura escucha sin juzgar, a cualquier hora del día. Tu conversación siempre es privada.',
    visual: 'conversation',
  },
  {
    art: 'coral',
    eyebrow: '02 — Observa',
    title: 'Conoce tu\nestado emocional',
    body: 'Registra cómo te sientes y descubre patrones en tu bienestar a lo largo del tiempo.',
    visual: 'mood',
  },
  {
    art: 'primary',
    eyebrow: '03 — Practica',
    title: 'Ejercicios\nque te acompañan',
    body: 'Respiración, meditación y herramientas basadas en evidencia para momentos difíciles.',
    visual: 'practice',
  },
];

const CUBIC = Easing.bezier(0.22, 1, 0.36, 1);

export default function WelcomeScreen() {
  const { t } = useTheme();
  const router = useRouter();
  const [idx, setIdx] = useState(0);
  const offset = useSharedValue(0);
  const [offsetValue, setOffsetValue] = useState(0);

  const next = () => {
    if (idx < SLIDES.length - 1) setIdx(idx + 1);
    else router.push('/aura-intro');
  };

  const onPan = (e: PanGestureHandlerGestureEvent) => {
    const x = e.nativeEvent.translationX;
    const clamped = Math.max(-60, Math.min(60, x));
    offset.value = clamped / 60;
    setOffsetValue(clamped / 60);
  };

  const onPanEnd = () => {
    offset.value = withTiming(0, { duration: 250 });
    setOffsetValue(0);
  };

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <View style={[styles.root, { backgroundColor: t.bg }]}>
        <Pressable
          style={styles.skip}
          onPress={() => router.push('/aura-intro')}
        >
          <Text
            style={{
              fontFamily: fontFamily.sans,
              fontSize: 14,
              color: t.textMuted,
              padding: 8,
            }}
          >
            Saltar
          </Text>
        </Pressable>

        <PanGestureHandler onGestureEvent={onPan} onEnded={onPanEnd}>
          <Animated.View style={styles.visualArea}>
            {SLIDES.map((s, i) => (
              <MotiView
                key={i}
                animate={{
                  opacity: i === idx ? 1 : 0,
                  scale: i === idx ? 1 : 0.92,
                  translateX: (i - idx) * 40,
                }}
                transition={{ type: 'timing', duration: 700, easing: CUBIC }}
                style={styles.slideAbsolute}
                pointerEvents={i === idx ? 'auto' : 'none'}
              >
                <SlideVisual kind={s.visual} offset={offsetValue} />
              </MotiView>
            ))}
          </Animated.View>
        </PanGestureHandler>

        <View style={styles.textArea}>
          {SLIDES.map((s, i) => (
            <MotiView
              key={i}
              animate={{
                opacity: i === idx ? 1 : 0,
                translateY: i === idx ? 0 : i < idx ? -20 : 20,
              }}
              transition={{ type: 'timing', duration: 600, easing: CUBIC, delay: 100 }}
              style={StyleSheet.absoluteFillObject}
              pointerEvents={i === idx ? 'auto' : 'none'}
            >
              <Text
                style={{
                  fontFamily: fontFamily.mono,
                  fontSize: 11,
                  letterSpacing: 1.4,
                  color: t.primary,
                  textTransform: 'uppercase',
                  marginBottom: 14,
                }}
              >
                {s.eyebrow}
              </Text>
              <Text
                style={{
                  fontFamily: fontFamily.serifItalic,
                  fontSize: 38,
                  lineHeight: 40,
                  letterSpacing: -1,
                  color: t.text,
                }}
              >
                {s.title}
              </Text>
              <Text
                style={{
                  fontFamily: fontFamily.sans,
                  fontSize: 15,
                  lineHeight: 22,
                  color: t.textMuted,
                  marginTop: 16,
                  maxWidth: 320,
                }}
              >
                {s.body}
              </Text>
            </MotiView>
          ))}
        </View>

        <View style={styles.footer}>
          <View style={styles.progress}>
            {SLIDES.map((_, i) => (
              <ProgressBar key={i} active={i <= idx} expanded={i === idx} t={t} />
            ))}
          </View>
          <Pressable onPress={next} style={[styles.nextBtn, { backgroundColor: t.primary, shadowColor: t.primary }]}>
            <Text style={{ color: '#fff', fontSize: 20, fontFamily: fontFamily.sansSemiBold }}>→</Text>
          </Pressable>
        </View>
      </View>
    </GestureHandlerRootView>
  );
}

function ProgressBar({
  active,
  expanded,
  t,
}: {
  active: boolean;
  expanded: boolean;
  t: ReturnType<typeof useTheme>['t'];
}) {
  const animatedStyle = useAnimatedStyle(() => ({
    flex: expanded ? 2 : 1,
    backgroundColor: active ? t.primary : t.borderStrong,
  }));
  return (
    <Animated.View
      style={[
        { height: 4, borderRadius: 2 },
        animatedStyle,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    paddingHorizontal: 32,
    paddingTop: 80,
    paddingBottom: 40,
  },
  skip: {
    position: 'absolute',
    top: 68,
    right: 28,
    zIndex: 5,
  },
  visualArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  slideAbsolute: {
    position: 'absolute',
  },
  textArea: {
    minHeight: 220,
    position: 'relative',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
    marginTop: 32,
  },
  progress: {
    flexDirection: 'row',
    gap: 6,
    flex: 1,
  },
  nextBtn: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.33,
    shadowRadius: 20,
    elevation: 6,
  },
});
