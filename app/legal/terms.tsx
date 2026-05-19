import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { useTheme } from '@/src/theme/ThemeContext';
import { fontFamily } from '@/src/theme/typography';

export default function TermsScreen() {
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
          Términos de uso
        </Text>
        <View style={{ width: 20 }} />
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 24, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        <Updated t={t} />

        <H1 t={t}>Qué es MiTerapia</H1>
        <P t={t}>
          MiTerapia es una app de acompañamiento para el bienestar emocional.
          Ofrecemos ejercicios guiados, un diario, check-ins de mood y una
          conversación con Aura, una acompañante impulsada por inteligencia
          artificial. No sustituimos atención médica, psicológica ni
          psiquiátrica profesional.
        </P>

        <H1 t={t}>Aceptación</H1>
        <P t={t}>
          Al crear una cuenta y usar la app, aceptas estos términos. Si no
          estás de acuerdo, no uses el servicio. Debes tener al menos 13 años;
          si tienes menos de 16 necesitas el consentimiento de un tutor legal.
        </P>

        <H1 t={t}>Tu cuenta</H1>
        <P t={t}>
          Eres responsable de mantener la confidencialidad de tu contraseña.
          Eres responsable de todas las actividades realizadas bajo tu cuenta.
          Si detectas acceso no autorizado, contáctanos de inmediato en
          soporte@miterapia.me.
        </P>

        <H1 t={t}>Uso aceptable</H1>
        <P t={t}>
          No uses MiTerapia para:{'\n'}
          • Causar daño a otras personas.{'\n'}
          • Distribuir malware, spam o contenido ilegal.{'\n'}
          • Intentar extraer datos de otros usuarios o burlar la seguridad.{'\n'}
          • Hacer ingeniería inversa de Aura o usar sus respuestas para
          entrenar modelos de terceros.
        </P>

        <H1 t={t}>Aura y la inteligencia artificial</H1>
        <P t={t}>
          Aura genera respuestas en tiempo real usando modelos de lenguaje.
          Las respuestas pueden ser incorrectas, incompletas o inapropiadas
          en ocasiones. Úsalas con criterio propio. Aura nunca sustituye a un
          profesional de salud mental ni emite diagnósticos.
        </P>

        <H1 t={t}>Crisis y emergencias</H1>
        <P t={t}>
          Si estás pasando por una crisis, pensamientos de hacerte daño o una
          emergencia médica, llama a los servicios de emergencia de tu país o
          usa el Modo Crisis dentro de la app para ver líneas de ayuda 24/7.
          MiTerapia no monitorea conversaciones en tiempo real ni responde a
          emergencias.
        </P>

        <H1 t={t}>Suscripciones (cuando estén activas)</H1>
        <P t={t}>
          La suscripción Plus renovará automáticamente al precio vigente
          salvo que canceles al menos 24 horas antes del fin del periodo. La
          cancelación surte efecto al final del periodo ya pagado. Puedes
          cancelar desde los ajustes de tu cuenta de App Store o Google Play.
        </P>

        <H1 t={t}>Terminación</H1>
        <P t={t}>
          Puedes cerrar tu cuenta en cualquier momento desde Configuración →
          Eliminar cuenta. Podemos suspender o terminar el acceso si detectamos
          un uso contrario a estos términos, previa notificación cuando sea
          razonablemente posible.
        </P>

        <H1 t={t}>Limitación de responsabilidad</H1>
        <P t={t}>
          El servicio se ofrece &quot;tal cual&quot;. Hasta donde la ley permita,
          MiTerapia no se hace responsable de daños indirectos derivados del uso
          de la app. Nada en estos términos limita la responsabilidad en casos
          de negligencia grave o dolo según la ley aplicable.
        </P>

        <H1 t={t}>Ley aplicable</H1>
        <P t={t}>
          Estos términos se rigen por las leyes de la República Dominicana.
          Las disputas se resolverán preferentemente por mediación antes de
          acudir a tribunales.
        </P>

        <H1 t={t}>Contacto</H1>
        <P t={t}>
          Para cualquier pregunta, escríbenos a soporte@miterapia.me.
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
