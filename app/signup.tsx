import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { Button } from '@/src/components/Button';
import { Input } from '@/src/components/Input';
import { AuthHeader } from '@/src/components/auth/AuthHeader';
import { SocialAuthButtons } from '@/src/components/auth/SocialAuthButtons';
import { useTheme } from '@/src/theme/ThemeContext';
import { fontFamily } from '@/src/theme/typography';
import { useSignUp } from '@/src/features/auth/useSignUp';
import { useAppleSignIn } from '@/src/features/auth/useAppleSignIn';

export default function SignUpScreen() {
  const { t } = useTheme();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const { signUp, loading, error, clearError } = useSignUp();
  const { signInWithApple, loading: appleLoading, error: appleError } =
    useAppleSignIn();

  async function onApple() {
    const ok = await signInWithApple();
    if (ok) router.replace('/consent');
  }

  const canSubmit =
    email.includes('@') && password.length >= 8 && !loading;

  async function onSubmit() {
    const result = await signUp(email, password);
    if (!result.ok) return;
    if (result.needsEmailConfirmation) {
      // User must click the link in their email before they can sign in.
      router.replace({
        pathname: '/check-email',
        params: { email: email.trim().toLowerCase() },
      });
    } else {
      // Confirmation disabled in Supabase dashboard → consent gate first
      router.replace('/consent');
    }
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: t.bg }}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <AuthHeader
        eyebrow="Paso 1 de 2"
        title={'Crea tu espacio\nseguro'}
        subtitle="Sólo necesitas un email. Tu información se protege en tránsito y se mantiene privada."
      />

      <View style={{ gap: 12 }}>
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
        <Input
          value={password}
          onChange={(v) => {
            setPassword(v);
            if (error) clearError();
          }}
          placeholder="Contraseña (mínimo 8 caracteres)"
          secureTextEntry={!showPw}
          icon={<Text style={{ color: t.textMuted, fontSize: 16 }}>🔒</Text>}
          trailing={
            <Pressable
              onPress={() => setShowPw((v) => !v)}
              accessibilityLabel={
                showPw ? 'Ocultar contraseña' : 'Mostrar contraseña'
              }
              hitSlop={12}
              style={{ minWidth: 44, minHeight: 44, justifyContent: 'center', alignItems: 'center' }}
            >
              <Text style={{ color: t.textMuted, fontSize: 12 }}>
                {showPw ? 'ocultar' : 'ver'}
              </Text>
            </Pressable>
          }
        />
      </View>

      {(error || appleError) && (
        <Text
          style={{
            marginTop: 12,
            fontFamily: fontFamily.sans,
            fontSize: 13,
            color: t.coral,
          }}
        >
          {error || appleError}
        </Text>
      )}

      <View style={styles.encryptRow}>
        <Text style={{ color: t.sage, fontSize: 12 }}>🛡</Text>
        <Text
          style={{ fontFamily: fontFamily.sans, fontSize: 12, color: t.textSubtle }}
        >
          Datos cifrados en tránsito y protegidos con privacidad por diseño
        </Text>
      </View>

      <View style={{ marginTop: 24 }}>
        <Button disabled={!canSubmit} onPress={onSubmit}>
          {loading ? 'Creando cuenta...' : 'Crear cuenta'}
        </Button>
      </View>

      <SocialAuthButtons onApple={onApple} loading={appleLoading} />

      <View style={{ flex: 1 }} />

      <Pressable
        onPress={() => router.push('/signin')}
        style={{ paddingTop: 24, alignItems: 'center' }}
      >
        <Text
          style={{
            fontFamily: fontFamily.sans,
            fontSize: 13,
            color: t.textMuted,
          }}
        >
          ¿Ya tienes cuenta?{' '}
          <Text style={{ color: t.primary, fontFamily: fontFamily.sansSemiBold }}>
            Inicia sesión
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
  encryptRow: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
});
