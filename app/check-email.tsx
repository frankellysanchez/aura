import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { Button } from '@/src/components/Button';
import { useTheme } from '@/src/theme/ThemeContext';
import { fontFamily } from '@/src/theme/typography';

const RESEND_SECONDS = 42;

export default function CheckEmailScreen() {
  const { t } = useTheme();
  const router = useRouter();
  const { email } = useLocalSearchParams<{ email?: string }>();
  const [countdown, setCountdown] = useState(RESEND_SECONDS);

  useEffect(() => {
    if (countdown <= 0) return;
    const id = setInterval(() => setCountdown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(id);
  }, [countdown]);

  const minutes = Math.floor(countdown / 60);
  const seconds = String(countdown % 60).padStart(2, '0');

  return (
    <View style={[styles.root, { backgroundColor: t.bg }]}>
      <View style={styles.center}>
        <View
          style={[
            styles.icon,
            { backgroundColor: t.sageTint, borderColor: t.sage + '44' },
          ]}
        >
          <Text style={{ color: t.sage, fontSize: 36 }}>✉</Text>
        </View>
        <Text
          style={{
            fontFamily: fontFamily.mono,
            fontSize: 11,
            letterSpacing: 1.4,
            color: t.sage,
            textTransform: 'uppercase',
            marginBottom: 12,
          }}
        >
          Enviado
        </Text>
        <Text
          style={{
            fontFamily: fontFamily.serifItalic,
            fontSize: 32,
            lineHeight: 35,
            letterSpacing: -0.8,
            color: t.text,
            textAlign: 'center',
            maxWidth: 280,
          }}
        >
          Revisa tu correo
        </Text>
        <Text
          style={{
            fontFamily: fontFamily.sans,
            fontSize: 14,
            color: t.textMuted,
            marginTop: 14,
            lineHeight: 22,
            maxWidth: 280,
            textAlign: 'center',
          }}
        >
          Te enviamos un enlace a{' '}
          <Text style={{ color: t.text, fontFamily: fontFamily.sansMedium }}>
            {email || 'tu correo'}
          </Text>{' '}
          para que puedas continuar.
        </Text>
      </View>

      <View style={styles.cta}>
        <Button onPress={() => router.push('/verify-email')}>Abrir correo</Button>
        <Pressable disabled={countdown > 0} style={{ marginTop: 14, alignItems: 'center' }}>
          <Text
            style={{
              fontFamily: fontFamily.sans,
              fontSize: 13,
              color: t.textMuted,
            }}
          >
            {countdown > 0 ? (
              <>
                Reenviar enlace en{' '}
                <Text style={{ color: t.primary, fontFamily: fontFamily.sansSemiBold }}>
                  {minutes}:{seconds}
                </Text>
              </>
            ) : (
              <Text style={{ color: t.primary, fontFamily: fontFamily.sansSemiBold }}>
                Reenviar enlace
              </Text>
            )}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    paddingHorizontal: 32,
    paddingTop: 70,
    paddingBottom: 40,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  cta: {
    paddingTop: 20,
  },
});
