import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { Button } from '@/src/components/Button';
import { Input } from '@/src/components/Input';
import { AuthHeader } from '@/src/components/auth/AuthHeader';
import { SocialAuthButtons } from '@/src/components/auth/SocialAuthButtons';
import { useTheme } from '@/src/theme/ThemeContext';
import { fontFamily } from '@/src/theme/typography';

export default function SignInScreen() {
  const { t } = useTheme();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: t.bg }}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <AuthHeader
        eyebrow="Iniciar sesión"
        title={'Bienvenido\nde vuelta'}
        subtitle="Aura te ha extrañado. Continúa donde lo dejaste."
      />

      <View style={{ gap: 12 }}>
        <Input
          value={email}
          onChange={setEmail}
          placeholder="tu@email.com"
          keyboardType="email-address"
          icon={<Text style={{ color: t.textMuted, fontSize: 16 }}>✉</Text>}
        />
        <Input
          value={password}
          onChange={setPassword}
          placeholder="Contraseña"
          secureTextEntry={!showPw}
          icon={<Text style={{ color: t.textMuted, fontSize: 16 }}>🔒</Text>}
          trailing={
            <Pressable onPress={() => setShowPw((v) => !v)}>
              <Text style={{ color: t.textMuted, fontSize: 12 }}>
                {showPw ? 'ocultar' : 'ver'}
              </Text>
            </Pressable>
          }
        />
      </View>

      <Pressable
        onPress={() => router.push('/forgot-password')}
        style={{ alignSelf: 'flex-end', paddingTop: 12 }}
      >
        <Text
          style={{
            fontFamily: fontFamily.sans,
            fontSize: 13,
            color: t.primary,
          }}
        >
          ¿Olvidaste tu contraseña?
        </Text>
      </Pressable>

      <View style={{ marginTop: 20 }}>
        <Button onPress={() => router.replace('/(tabs)')}>Iniciar sesión</Button>
      </View>

      <SocialAuthButtons />

      <View style={{ flex: 1 }} />

      <Pressable
        onPress={() => router.push('/signup')}
        style={{ paddingTop: 24, alignItems: 'center' }}
      >
        <Text
          style={{ fontFamily: fontFamily.sans, fontSize: 13, color: t.textMuted }}
        >
          ¿Primera vez?{' '}
          <Text style={{ color: t.primary, fontFamily: fontFamily.sansSemiBold }}>
            Crea una cuenta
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
