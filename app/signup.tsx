import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { Button } from '@/src/components/Button';
import { Input } from '@/src/components/Input';
import { AuthHeader } from '@/src/components/auth/AuthHeader';
import { SocialAuthButtons } from '@/src/components/auth/SocialAuthButtons';
import { useTheme } from '@/src/theme/ThemeContext';
import { fontFamily } from '@/src/theme/typography';

export default function SignUpScreen() {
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
        eyebrow="Paso 1 de 2"
        title={'Crea tu espacio\nseguro'}
        subtitle="Sólo necesitas un email. Tu información se mantiene encriptada y privada."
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

      <View style={styles.encryptRow}>
        <Text style={{ color: t.sage, fontSize: 12 }}>🛡</Text>
        <Text
          style={{ fontFamily: fontFamily.sans, fontSize: 12, color: t.textSubtle }}
        >
          Encriptación de extremo a extremo
        </Text>
      </View>

      <View style={{ marginTop: 24 }}>
        <Button onPress={() => router.push('/quiz')}>Crear cuenta</Button>
      </View>

      <SocialAuthButtons />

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
