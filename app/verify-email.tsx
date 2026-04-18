import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { Button } from '@/src/components/Button';
import { AuthHeader } from '@/src/components/auth/AuthHeader';
import { OTPInput } from '@/src/components/auth/OTPInput';
import { useTheme } from '@/src/theme/ThemeContext';
import { fontFamily } from '@/src/theme/typography';

export default function VerifyEmailScreen() {
  const { t } = useTheme();
  const router = useRouter();
  const { email } = useLocalSearchParams<{ email?: string }>();
  const [code, setCode] = useState<string[]>(Array(6).fill(''));
  const filled = code.every((c) => c);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: t.bg }}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <AuthHeader
        eyebrow="Verificación"
        title={'Confirma\ntu correo'}
      />
      <Text
        style={{
          fontFamily: fontFamily.sans,
          fontSize: 14,
          color: t.textMuted,
          lineHeight: 22,
          marginTop: -22,
          marginBottom: 28,
        }}
      >
        Te enviamos un código de 6 dígitos a{' '}
        <Text style={{ color: t.text, fontFamily: fontFamily.sansMedium }}>
          {email || 'tu correo'}
        </Text>
        .
      </Text>

      <OTPInput value={code} onChange={setCode} />

      <View style={{ marginTop: 24 }}>
        <Button
          disabled={!filled}
          onPress={() => router.push('/reset-password')}
        >
          Verificar
        </Button>
      </View>

      <Pressable style={{ marginTop: 20, alignItems: 'center' }}>
        <Text
          style={{
            fontFamily: fontFamily.sans,
            fontSize: 13,
            color: t.textMuted,
          }}
        >
          ¿No te llegó?{' '}
          <Text style={{ color: t.primary, fontFamily: fontFamily.sansSemiBold }}>
            Reenviar código
          </Text>
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 32,
    paddingTop: 70,
    paddingBottom: 40,
    minHeight: '100%',
  },
});
