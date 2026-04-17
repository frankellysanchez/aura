import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { MotiView } from 'moti';
import { Easing } from 'react-native-reanimated';

import { useTheme } from '@/src/theme/ThemeContext';
import { AuraOrb } from '@/src/components/AuraOrb';
import { Wordmark } from '@/src/components/Wordmark';
import { Button } from '@/src/components/Button';
import { fontFamily } from '@/src/theme/typography';

const CUBIC = Easing.bezier(0.22, 1, 0.36, 1);

export default function SplashScreen() {
  const { t } = useTheme();
  const router = useRouter();
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setStage(1), 400),
      setTimeout(() => setStage(2), 1400),
      setTimeout(() => setStage(3), 2400),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <View style={[styles.root, { backgroundColor: t.bg }]}>
      {/* layered radial backdrops — approximated with two linear gradients */}
      <LinearGradient
        colors={[t.primary + '22', 'transparent']}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.8 }}
      />
      <LinearGradient
        colors={['transparent', t.sage + '22']}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.5, y: 0.4 }}
        end={{ x: 0.5, y: 1 }}
      />

      <View style={styles.content}>
        <MotiView
          from={{ opacity: 0, scale: 0.7, translateY: 20 }}
          animate={{
            opacity: stage >= 1 ? 1 : 0,
            scale: stage >= 1 ? 1 : 0.7,
            translateY: stage >= 1 ? 0 : 20,
          }}
          transition={{ type: 'timing', duration: 1200, easing: CUBIC }}
          style={{ marginBottom: 40 }}
        >
          <AuraOrb size={140} intensity={1.4} />
        </MotiView>

        <MotiView
          from={{ opacity: 0, translateY: 12 }}
          animate={{
            opacity: stage >= 2 ? 1 : 0,
            translateY: stage >= 2 ? 0 : 12,
          }}
          transition={{ type: 'timing', duration: 900, easing: CUBIC, delay: 100 }}
        >
          <Wordmark size={48} />
        </MotiView>

        <MotiView
          from={{ opacity: 0, translateY: 8 }}
          animate={{
            opacity: stage >= 3 ? 1 : 0,
            translateY: stage >= 3 ? 0 : 8,
          }}
          transition={{ type: 'timing', duration: 800, easing: CUBIC }}
          style={{ marginTop: 18, maxWidth: 260 }}
        >
          <Text
            style={{
              fontFamily: fontFamily.sans,
              fontSize: 15,
              color: t.textMuted,
              letterSpacing: -0.1,
              textAlign: 'center',
            }}
          >
            Tu espacio seguro de bienestar emocional
          </Text>
        </MotiView>
      </View>

      <MotiView
        from={{ opacity: 0, translateY: 16 }}
        animate={{
          opacity: stage >= 3 ? 1 : 0,
          translateY: stage >= 3 ? 0 : 16,
        }}
        transition={{ type: 'timing', duration: 800, easing: CUBIC, delay: 600 }}
        style={styles.cta}
      >
        <Button onPress={() => router.push('/welcome')}>Empezar</Button>
        <Text
          style={{
            fontFamily: fontFamily.sans,
            fontSize: 13,
            color: t.textSubtle,
            textAlign: 'center',
            marginTop: 14,
          }}
        >
          Al continuar aceptas los{' '}
          <Text style={{ color: t.textMuted, textDecorationLine: 'underline' }}>
            Términos
          </Text>{' '}
          y{' '}
          <Text style={{ color: t.textMuted, textDecorationLine: 'underline' }}>
            Privacidad
          </Text>
        </Text>
      </MotiView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, overflow: 'hidden' },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  cta: {
    position: 'absolute',
    bottom: 60,
    left: 40,
    right: 40,
  },
});
