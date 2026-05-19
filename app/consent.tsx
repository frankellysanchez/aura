import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';

import { Button } from '@/src/components/Button';
import { useTheme } from '@/src/theme/ThemeContext';
import { fontFamily } from '@/src/theme/typography';
import { supabase } from '@/src/lib/supabase';
import { useCurrentUser } from '@/src/lib/auth';
import { CURRENT_CONSENT_VERSION } from '@/src/lib/consent';

export default function ConsentScreen() {
  const { t } = useTheme();
  const router = useRouter();
  const user = useCurrentUser();
  const queryClient = useQueryClient();
  const [accepted, setAccepted] = useState(false);
  const [saving, setSaving] = useState(false);

  async function onAccept() {
    if (!accepted || !user) return;
    const acceptedAt = new Date().toISOString();
    setSaving(true);
    const { error } = await supabase
      .schema('miterapia')
      .from('profiles')
      .update({
        consent_accepted_at: acceptedAt,
        consent_version: CURRENT_CONSENT_VERSION,
      })
      .eq('id', user.id);
    setSaving(false);
    if (error) {
      Alert.alert('Error', 'No pudimos guardar tu aceptación. Intenta de nuevo.');
      return;
    }
    const { error: auditError } = await supabase
      .schema('miterapia')
      .from('consent_events')
      .insert({
        user_id: user.id,
        version: CURRENT_CONSENT_VERSION,
        accepted_at: acceptedAt,
        source: 'app',
      });
    if (auditError) {
      Alert.alert('Error', 'No pudimos registrar tu aceptación. Intenta de nuevo.');
      return;
    }
    queryClient.setQueryData(['profile', user.id], (profile: unknown) =>
      profile && typeof profile === 'object'
        ? {
            ...profile,
            consent_accepted_at: acceptedAt,
            consent_version: CURRENT_CONSENT_VERSION,
          }
        : profile
    );
    router.replace('/(tabs)');
  }

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 28, paddingTop: 72, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        <Text
          style={{
            fontFamily: fontFamily.mono,
            fontSize: 11,
            letterSpacing: 1.6,
            color: t.primary,
            textTransform: 'uppercase',
            marginBottom: 14,
          }}
        >
          Antes de empezar
        </Text>
        <Text
          style={{
            fontFamily: fontFamily.serifItalic,
            fontSize: 32,
            lineHeight: 36,
            letterSpacing: -0.8,
            color: t.text,
            marginBottom: 24,
          }}
        >
          Acompañamiento,{'\n'}no atención médica.
        </Text>

        <Section t={t} title="Aura no es un profesional de salud mental">
          MiTerapia te acompaña con ejercicios, reflexión y conversación. No
          diagnostica, no prescribe medicamentos y no reemplaza terapia con un
          profesional licenciado.
        </Section>

        <Section t={t} title="Tus mensajes se procesan con IA (Anthropic)">
          Para que Aura responda, enviamos tus mensajes a la API de Anthropic
          como sub-procesador. No los usamos para entrenar modelos ni los
          compartimos con anunciantes.
        </Section>

        <Section t={t} title="No es para emergencias">
          Si estás en crisis o piensas en hacerte daño, llama al{' '}
          <Text style={{ color: t.coral, fontFamily: fontFamily.sansSemiBold }}>911</Text>{' '}
          (RD) o usa el Modo Crisis en la app para ver líneas de ayuda 24/7.
        </Section>

        <Section t={t} title="Edad mínima">
          Debes tener al menos 13 años. Si tienes entre 13 y 16, necesitas
          consentimiento de un tutor legal.
        </Section>

        <View style={{ flexDirection: 'row', gap: 18, marginTop: 8, marginBottom: 24 }}>
          <Pressable onPress={() => router.push('/legal/terms')} hitSlop={8}>
            <Text
              style={{
                fontFamily: fontFamily.sans,
                fontSize: 13,
                color: t.primary,
                textDecorationLine: 'underline',
              }}
            >
              Leer Términos
            </Text>
          </Pressable>
          <Pressable onPress={() => router.push('/legal/privacy')} hitSlop={8}>
            <Text
              style={{
                fontFamily: fontFamily.sans,
                fontSize: 13,
                color: t.primary,
                textDecorationLine: 'underline',
              }}
            >
              Leer Política de Privacidad
            </Text>
          </Pressable>
        </View>

        <Pressable
          onPress={() => setAccepted((v) => !v)}
          style={[styles.checkRow, { borderColor: t.border, backgroundColor: t.surface }]}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: accepted }}
        >
          <View
            style={[
              styles.checkbox,
              {
                borderColor: accepted ? t.primary : t.borderStrong,
                backgroundColor: accepted ? t.primary : 'transparent',
              },
            ]}
          >
            {accepted && <Text style={{ color: '#fff', fontSize: 14, lineHeight: 16 }}>✓</Text>}
          </View>
          <Text
            style={{
              flex: 1,
              fontFamily: fontFamily.sans,
              fontSize: 13,
              lineHeight: 19,
              color: t.text,
            }}
          >
            He leído y entiendo lo anterior. Acepto los Términos y la Política
            de Privacidad, incluyendo el procesamiento de mis mensajes con
            Anthropic.
          </Text>
        </Pressable>
      </ScrollView>

      <View style={{ padding: 24, borderTopWidth: 1, borderTopColor: t.border, backgroundColor: t.bg }}>
        <Button disabled={!accepted || saving} onPress={onAccept}>
          {saving ? 'Guardando...' : 'Continuar'}
        </Button>
      </View>
    </View>
  );
}

function Section({
  t,
  title,
  children,
}: {
  t: ReturnType<typeof useTheme>['t'];
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View style={{ marginBottom: 20 }}>
      <Text
        style={{
          fontFamily: fontFamily.sansSemiBold,
          fontSize: 14,
          color: t.text,
          marginBottom: 6,
        }}
      >
        {title}
      </Text>
      <Text
        style={{
          fontFamily: fontFamily.sans,
          fontSize: 13.5,
          lineHeight: 21,
          color: t.textMuted,
        }}
      >
        {children}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  checkRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
});
