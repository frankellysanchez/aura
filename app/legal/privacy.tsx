import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { useTheme } from '@/src/theme/ThemeContext';
import { fontFamily } from '@/src/theme/typography';

export default function PrivacyScreen() {
  const { t } = useTheme();
  const router = useRouter();

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <View style={[styles.topBar, { borderBottomColor: t.border }]}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={10}
          accessibilityLabel="Volver"
        >
          <Text style={{ color: t.text, fontSize: 20 }}>‹</Text>
        </Pressable>
        <Text style={{ fontFamily: fontFamily.serifItalic, fontSize: 22, color: t.text }}>
          Privacidad
        </Text>
        <View style={{ width: 20 }} />
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 24, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        <Updated t={t} />

        <H1 t={t}>Resumen</H1>
        <P t={t}>
          MiTerapia es una app de bienestar emocional. Lo que escribes en el
          diario, tus check-ins de mood, tus conversaciones con Aura y los
          ejercicios que completas se guardan en tu cuenta para que solo tú
          puedas verlos. No vendemos tus datos. No los compartimos con
          anunciantes. No los usamos para entrenar modelos de IA.
        </P>

        <H1 t={t}>Qué recopilamos</H1>
        <P t={t}>
          • Identidad: tu correo electrónico y, opcionalmente, tu nombre.{'\n'}
          • Contenido que creas: entradas de diario, check-ins, metas, mensajes
          a Aura, sesiones de ejercicio.{'\n'}
          • Preferencias: tema (claro/oscuro), recordatorios, voz de Aura.{'\n'}
          • Datos técnicos mínimos: versión de app, sistema operativo, errores
          no identificables. Nunca ubicación, contactos, fotos ni micrófono.
        </P>

        <H1 t={t}>Cómo protegemos tus datos</H1>
        <P t={t}>
          Todo viaja por HTTPS cifrado. En servidor usamos Supabase con
          políticas Row-Level Security: un usuario solo puede leer y escribir
          sus propias filas. Tus mensajes a Aura se procesan con la API de
          Anthropic para generar respuestas; no se guardan fuera de nuestra
          base de datos ni se comparten con terceros para entrenamiento.
        </P>

        <H1 t={t}>Tus derechos</H1>
        <P t={t}>
          • Acceso: puedes exportar todo tu contenido desde Configuración →
          Exportar mis datos (te devolvemos un archivo JSON).{'\n'}
          • Eliminación: Configuración → Eliminar cuenta borra tu usuario y
          todos los datos asociados. Es irreversible.{'\n'}
          • Portabilidad: el JSON exportado cumple GDPR/CCPA y puedes usarlo
          con cualquier otra herramienta.{'\n'}
          • Contacto: soporte@miterapia.ai para cualquier solicitud.
        </P>

        <H1 t={t}>Menores</H1>
        <P t={t}>
          MiTerapia está diseñada para personas mayores de 13 años. Si tienes
          menos de 16, necesitas el consentimiento de un tutor legal. No
          recopilamos datos conscientemente de menores de 13.
        </P>

        <H1 t={t}>Cambios</H1>
        <P t={t}>
          Si cambiamos esta política te notificaremos por correo al menos 30
          días antes. Los cambios materiales requieren tu aceptación explícita.
        </P>

        <H1 t={t}>Aviso importante</H1>
        <P t={t}>
          MiTerapia es un acompañamiento, no un sustituto de atención
          profesional. Si estás en crisis, usa el Modo Crisis en la app o
          contacta una línea de ayuda 24/7.
        </P>
      </ScrollView>
    </View>
  );
}

function Updated({ t }: { t: ReturnType<typeof useTheme>['t'] }) {
  return (
    <Text
      style={{
        fontFamily: fontFamily.mono,
        fontSize: 10,
        letterSpacing: 1.2,
        color: t.textSubtle,
        textTransform: 'uppercase',
        marginBottom: 18,
      }}
    >
      Última actualización · abril 2026
    </Text>
  );
}

function H1({
  t,
  children,
}: {
  t: ReturnType<typeof useTheme>['t'];
  children: React.ReactNode;
}) {
  return (
    <Text
      style={{
        fontFamily: fontFamily.serifItalic,
        fontSize: 22,
        letterSpacing: -0.4,
        color: t.text,
        marginTop: 24,
        marginBottom: 10,
      }}
    >
      {children}
    </Text>
  );
}

function P({
  t,
  children,
}: {
  t: ReturnType<typeof useTheme>['t'];
  children: React.ReactNode;
}) {
  return (
    <Text
      style={{
        fontFamily: fontFamily.sans,
        fontSize: 14,
        lineHeight: 22,
        color: t.textMuted,
      }}
    >
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  topBar: {
    paddingTop: 62,
    paddingHorizontal: 20,
    paddingBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
  },
});
