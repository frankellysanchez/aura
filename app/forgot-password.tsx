import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { Button } from '@/src/components/Button';
import { Input } from '@/src/components/Input';
import { AuthHeader } from '@/src/components/auth/AuthHeader';
import { useTheme } from '@/src/theme/ThemeContext';
import { fontFamily } from '@/src/theme/typography';
import { useForgotPassword } from '@/src/features/auth/useForgotPassword';

export default function ForgotPasswordScreen() {
  const { t } = useTheme();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const { sendReset, loading, error, clearError } = useForgotPassword();

  const canSubmit = email.includes('@') && !loading;

  async function onSubmit() {
    const ok = await sendReset(email);
    if (ok) {
      router.push({
        pathname: '/check-email',
        params: { email: email.trim().toLowerCase() },
      });
    }
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: t.bg }}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <Pressable onPress={() => router.back()} style={styles.back}>
        <Text style={{ color: t.textMuted, fontSize: 18, marginRight: 6 }}>‹</Text>
        <Text
          style={{ fontFamily: fontFamily.sans, fontSize: 14, color: t.textMuted }}
        >
          Volver
        </Text>
      </Pressable>

      <AuthHeader
        eyebrow="Recuperar acceso"
        eyebrowColor="coral"
        title="¿Olvidaste tu contraseña?"
        subtitle="Pasa. Te enviamos un enlace para que vuelvas a entrar."
      />

      <Input
        value={email}
        onChange={(v) => {
          setEmail(v);
          if (error) clearError();
        }}
        placeholder="tu@email.com"
        keyboardType="email-address"
        icon={<Text style={{ color: t.textMuted, fontSize: 16 }}>✉</Text>}
      />

      {error && (
        <Text
          style={{
            marginTop: 12,
            fontFamily: fontFamily.sans,
            fontSize: 13,
            color: t.coral,
          }}
        >
          {error}
        </Text>
      )}

      <View style={{ marginTop: 20 }}>
        <Button disabled={!canSubmit} onPress={onSubmit}>
          {loading ? 'Enviando...' : 'Enviar enlace'}
        </Button>
      </View>

      <View style={{ flex: 1 }} />

      <Text
        style={{
          fontFamily: fontFamily.sans,
          fontSize: 13,
          color: t.textSubtle,
          textAlign: 'center',
          lineHeight: 20,
          marginTop: 24,
        }}
      >
        Si no encuentras el correo, revisa tu carpeta de spam.
      </Text>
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
  back: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginBottom: 30,
  },
});
