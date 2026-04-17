import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { MotiView } from 'moti';
import { Easing } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';

import { AuraOrb } from '@/src/components/AuraOrb';
import { Button } from '@/src/components/Button';
import { useTheme } from '@/src/theme/ThemeContext';
import { fontFamily } from '@/src/theme/typography';

const CUBIC = Easing.bezier(0.22, 1, 0.36, 1);

export default function AuraIntroScreen() {
  const { t, shadow } = useTheme();
  const router = useRouter();
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setStage(1), 200),
      setTimeout(() => setStage(2), 900),
      setTimeout(() => setStage(3), 1600),
      setTimeout(() => setStage(4), 2300),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <View style={[styles.root, { backgroundColor: t.bg }]}>
      <LinearGradient
        colors={[t.primary + '18', 'transparent']}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.6 }}
      />
      <View style={styles.content}>
        <MotiView
          from={{ opacity: 0, scale: 0.7 }}
          animate={{ opacity: stage >= 1 ? 1 : 0, scale: stage >= 1 ? 1 : 0.7 }}
          transition={{ type: 'timing', duration: 900, easing: CUBIC }}
        >
          <AuraOrb size={180} intensity={1.3} />
        </MotiView>

        <View style={{ alignItems: 'center', maxWidth: 300 }}>
          <MotiView
            from={{ opacity: 0, translateY: 8 }}
            animate={{ opacity: stage >= 2 ? 1 : 0, translateY: stage >= 2 ? 0 : 8 }}
            transition={{ type: 'timing', duration: 700, easing: CUBIC }}
          >
            <Text
              style={{
                fontFamily: fontFamily.mono,
                fontSize: 11,
                letterSpacing: 1.4,
                color: t.sage,
                textTransform: 'uppercase',
                marginBottom: 14,
                textAlign: 'center',
              }}
            >
              Te presento a
            </Text>
          </MotiView>

          <MotiView
            from={{ opacity: 0, translateY: 12 }}
            animate={{ opacity: stage >= 3 ? 1 : 0, translateY: stage >= 3 ? 0 : 12 }}
            transition={{ type: 'timing', duration: 900, easing: CUBIC }}
          >
            <Text
              style={{
                fontFamily: fontFamily.serifItalic,
                fontSize: 52,
                lineHeight: 52,
                letterSpacing: -1.5,
                color: t.text,
                textAlign: 'center',
              }}
            >
              Aura
            </Text>
          </MotiView>

          <MotiView
            from={{ opacity: 0, translateY: 8 }}
            animate={{ opacity: stage >= 4 ? 1 : 0, translateY: stage >= 4 ? 0 : 8 }}
            transition={{ type: 'timing', duration: 800, easing: CUBIC }}
          >
            <Text
              style={{
                fontFamily: fontFamily.sans,
                fontSize: 15,
                lineHeight: 23,
                color: t.textMuted,
                marginTop: 20,
                textAlign: 'center',
              }}
            >
              Tu acompañante basada en IA.{'\n'}
              Escucha sin juzgar, responde con empatía,{'\n'}
              y está contigo cuando la necesites.
            </Text>
          </MotiView>
        </View>

        <MotiView
          from={{ opacity: 0, translateY: 16 }}
          animate={{ opacity: stage >= 4 ? 1 : 0, translateY: stage >= 4 ? 0 : 16 }}
          transition={{ type: 'timing', duration: 900, easing: CUBIC, delay: 200 }}
          style={[
            styles.quoteCard,
            { backgroundColor: t.surface, maxWidth: 320 },
            shadow,
          ]}
        >
          <View
            style={[
              styles.quoteTip,
              {
                backgroundColor: t.surface,
                borderTopColor: t.border,
                borderLeftColor: t.border,
              },
            ]}
          />
          <Text
            style={{
              fontFamily: fontFamily.serifItalic,
              fontSize: 16,
              lineHeight: 23,
              color: t.text,
            }}
          >
            &ldquo;No estoy aquí para arreglarte. Estoy aquí para acompañarte.&rdquo;
          </Text>
          <Text
            style={{
              marginTop: 10,
              fontFamily: fontFamily.mono,
              fontSize: 10,
              letterSpacing: 1.2,
              color: t.textSubtle,
              textTransform: 'uppercase',
            }}
          >
            — Aura
          </Text>
        </MotiView>
      </View>

      <MotiView
        from={{ opacity: 0, translateY: 12 }}
        animate={{ opacity: stage >= 4 ? 1 : 0, translateY: stage >= 4 ? 0 : 12 }}
        transition={{ type: 'timing', duration: 800, easing: CUBIC, delay: 500 }}
        style={styles.cta}
      >
        <Button onPress={() => router.push('/signup')}>Continuar</Button>
      </MotiView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    paddingHorizontal: 32,
    paddingTop: 80,
    paddingBottom: 40,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 36,
  },
  quoteCard: {
    borderRadius: 20,
    paddingVertical: 18,
    paddingHorizontal: 22,
    position: 'relative',
  },
  quoteTip: {
    position: 'absolute',
    top: -10,
    left: 20,
    width: 20,
    height: 20,
    transform: [{ rotate: '45deg' }],
    borderTopWidth: 1,
    borderLeftWidth: 1,
  },
  cta: {
    marginTop: 0,
  },
});
