import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { Button } from '@/src/components/Button';
import { Input } from '@/src/components/Input';
import { AuthHeader } from '@/src/components/auth/AuthHeader';
import { PasswordStrength } from '@/src/components/auth/PasswordStrength';
import { useTheme } from '@/src/theme/ThemeContext';
import { fontFamily } from '@/src/theme/typography';

export default function ResetPasswordScreen() {
  const { t } = useTheme();
  const router = useRouter();
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const canSubmit = pw.length >= 8 && pw === pw2;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: t.bg }}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <AuthHeader
        eyebrow="Nueva contraseña"
        title="Crea una nueva"
        subtitle="Mínimo 8 caracteres. Mezcla letras, números y símbolos."
      />

      <View style={{ gap: 12 }}>
        <Input
          value={pw}
          onChange={setPw}
          placeholder="Nueva contraseña"
          secureTextEntry
          icon={<Text style={{ color: t.textMuted, fontSize: 16 }}>🔒</Text>}
        />
        <PasswordStrength value={pw} />
        <Input
          value={pw2}
          onChange={setPw2}
          placeholder="Confirma contraseña"
          secureTextEntry
          icon={<Text style={{ color: t.textMuted, fontSize: 16 }}>✓</Text>}
        />
        {pw2.length > 0 && pw !== pw2 && (
          <Text
            style={{
              fontFamily: fontFamily.sans,
              fontSize: 12,
              color: t.coral,
            }}
          >
            Las contraseñas no coinciden
          </Text>
        )}
      </View>

      <View style={{ flex: 1 }} />

      <View style={{ marginTop: 24 }}>
        <Button
          disabled={!canSubmit}
          onPress={() => router.replace('/signin')}
        >
          Guardar contraseña
        </Button>
      </View>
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
