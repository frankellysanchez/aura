import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { Button } from '@/src/components/Button';
import { Input } from '@/src/components/Input';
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
      <View style={{ marginBottom: 36 }}>
        <Text
          style={{
            fontFamily: fontFamily.mono,
            fontSize: 11,
            letterSpacing: 1.4,
            color: t.primary,
            textTransform: 'uppercase',
            marginBottom: 14,
          }}
        >
          Paso 1 de 2
        </Text>
        <Text
          style={{
            fontFamily: fontFamily.serifItalic,
            fontSize: 38,
            lineHeight: 40,
            letterSpacing: -1,
            color: t.text,
          }}
        >
          Crea tu espacio{'\n'}seguro
        </Text>
        <Text
          style={{
            fontFamily: fontFamily.sans,
            fontSize: 14,
            color: t.textMuted,
            marginTop: 14,
            lineHeight: 21,
          }}
        >
          Sólo necesitas un email. Tu información se mantiene encriptada y privada.
        </Text>
      </View>

      <View style={{ gap: 12 }}>
        <Input
          value={email}
          onChange={setEmail}
          placeholder="tu@email.com"
          keyboardType="email-address"
          icon={
            <Text style={{ color: t.textMuted, fontSize: 16 }}>✉</Text>
          }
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

      <View
        style={{
          marginTop: 8,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
        }}
      >
        <Text style={{ color: t.sage, fontSize: 12 }}>🛡</Text>
        <Text
          style={{
            fontFamily: fontFamily.sans,
            fontSize: 12,
            color: t.textSubtle,
          }}
        >
          Encriptación de extremo a extremo
        </Text>
      </View>

      <View style={{ marginTop: 24 }}>
        <Button onPress={() => router.push('/quiz')}>Crear cuenta</Button>
      </View>

      <View style={styles.divider}>
        <View style={[styles.line, { backgroundColor: t.border }]} />
        <Text
          style={{
            fontFamily: fontFamily.sans,
            fontSize: 12,
            color: t.textSubtle,
          }}
        >
          o continúa con
        </Text>
        <View style={[styles.line, { backgroundColor: t.border }]} />
      </View>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        {['Google', 'Apple'].map((label) => (
          <Pressable
            key={label}
            style={[
              styles.socialBtn,
              { backgroundColor: t.surface, borderColor: t.border },
            ]}
          >
            <Text
              style={{
                fontFamily: fontFamily.sansMedium,
                fontSize: 14,
                color: t.text,
              }}
            >
              {label}
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={{ flex: 1 }} />

      <Pressable onPress={() => router.push('/quiz')} style={{ paddingTop: 24, alignItems: 'center' }}>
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
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 28,
    marginBottom: 18,
  },
  line: { flex: 1, height: 1 },
  socialBtn: {
    flex: 1,
    height: 54,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
