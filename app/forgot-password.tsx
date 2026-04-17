import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { Button } from '@/src/components/Button';
import { Input } from '@/src/components/Input';
import { AuthHeader } from '@/src/components/auth/AuthHeader';
import { useTheme } from '@/src/theme/ThemeContext';
import { fontFamily } from '@/src/theme/typography';

export default function ForgotPasswordScreen() {
  const { t } = useTheme();
  const router = useRouter();
  const [email, setEmail] = useState('');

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
        onChange={setEmail}
        placeholder="tu@email.com"
        keyboardType="email-address"
        icon={<Text style={{ color: t.textMuted, fontSize: 16 }}>✉</Text>}
      />

      <View style={{ marginTop: 20 }}>
        <Button onPress={() => router.push('/check-email')}>Enviar enlace</Button>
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
