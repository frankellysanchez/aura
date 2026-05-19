import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';

import { AuraOrb } from '@/src/components/AuraOrb';
import { Button } from '@/src/components/Button';
import { useTheme } from '@/src/theme/ThemeContext';
import { fontFamily } from '@/src/theme/typography';
import { useProfile } from '@/src/features/profile/useProfile';

type Step = { n: string; t: string };
type ExerciseContent = {
  title: string;
  category: string;
  /** Minutes; shown to the user and used to derive the player's cycle count. */
  minutes: number;
  level: string;
  summary: string;
  steps: Step[];
  benefits: string[];
  /** Plus-only. Free users see the detail page but the CTA routes to /paywall. */
  plus?: boolean;
};

const EXERCISES: Record<string, ExerciseContent> = {
  '4-7-8': {
    title: 'Respiración 4-7-8',
    category: 'Respiración · Ansiedad',
    minutes: 5,
    level: 'Fácil',
    summary:
      'Técnica desarrollada por el Dr. Andrew Weil. Actúa como un tranquilizante natural del sistema nervioso, ayudándote a calmar la ansiedad en minutos.',
    steps: [
      { n: '01', t: 'Inhala por la nariz durante 4 segundos' },
      { n: '02', t: 'Sostén la respiración durante 7 segundos' },
      { n: '03', t: 'Exhala por la boca durante 8 segundos' },
    ],
    benefits: ['Reduce ansiedad', 'Mejora el sueño', 'Calma la mente', 'Baja el ritmo cardíaco'],
  },
  'body-scan': {
    title: 'Body Scan',
    category: 'Meditación · Presencia',
    minutes: 12,
    level: 'Intermedio',
    summary:
      'Recorre tu cuerpo de la cabeza a los pies, notando cada zona sin juzgar. Suelta la tensión acumulada y vuelve al presente.',
    steps: [
      { n: '01', t: 'Acuéstate o siéntate cómoda y cierra los ojos' },
      { n: '02', t: 'Lleva la atención a la coronilla y baja lentamente' },
      { n: '03', t: 'Nota cada tensión sin cambiarla, solo acompáñala' },
    ],
    benefits: ['Reduce tensión física', 'Mejora la conciencia corporal', 'Relaja el sistema nervioso', 'Prepara el sueño'],
  },
  gratitude: {
    title: 'Gratitud diaria',
    category: 'Journaling · Bienestar',
    minutes: 8,
    level: 'Fácil',
    summary:
      'Un momento para detenerte y nombrar tres cosas, por pequeñas que sean, por las que te sientes agradecida hoy.',
    steps: [
      { n: '01', t: 'Toma aire profundo y relaja los hombros' },
      { n: '02', t: 'Piensa en tres cosas buenas del día' },
      { n: '03', t: 'Escríbelas en tu diario sin editarlas' },
    ],
    benefits: ['Mejora el ánimo', 'Cambia el foco mental', 'Fomenta la autoestima', 'Relativiza lo difícil'],
  },
  'cbt-thoughts': {
    title: 'Pensamientos negativos',
    category: 'CBT · Reestructuración',
    minutes: 15,
    level: 'Avanzado',
    summary:
      'Identifica un pensamiento que te pesa, examínalo como evidencia en un juicio y construye una versión más realista y amable.',
    steps: [
      { n: '01', t: 'Escribe el pensamiento tal cual te aparece' },
      { n: '02', t: 'Busca evidencia a favor y en contra' },
      { n: '03', t: 'Redacta un pensamiento alternativo más balanceado' },
    ],
    benefits: ['Reduce rumiación', 'Mejora el ánimo', 'Fortalece la autocompasión', 'Herramienta para crisis'],
  },
  'sleep-relax': {
    title: 'Relajación para dormir',
    category: 'Sueño · Descanso',
    minutes: 18,
    level: 'Fácil',
    summary:
      'Una secuencia suave para soltar el día y preparar el cuerpo para el descanso profundo. Ideal justo antes de apagar la luz.',
    steps: [
      { n: '01', t: 'Acuéstate en tu cama, sin pantallas' },
      { n: '02', t: 'Respira lento contando hasta 6 al exhalar' },
      { n: '03', t: 'Recorre el cuerpo relajando cada grupo muscular' },
    ],
    benefits: ['Facilita conciliar el sueño', 'Baja cortisol', 'Reduce la rumiación nocturna', 'Mejora la calidad del sueño'],
  },
  '5-4-3-2-1': {
    title: 'Anclaje 5-4-3-2-1',
    category: 'Ansiedad · Presente',
    minutes: 4,
    level: 'Fácil',
    summary:
      'Una técnica de anclaje sensorial para volver al aquí y ahora cuando la ansiedad se dispara. Usa los cinco sentidos.',
    steps: [
      { n: '01', t: 'Nombra 5 cosas que puedes ver' },
      { n: '02', t: '4 que puedes tocar, 3 que puedes oír' },
      { n: '03', t: '2 que puedes oler, 1 que puedes saborear' },
    ],
    benefits: ['Corta ataques de ansiedad', 'Devuelve al presente', 'Calma el sistema nervioso', 'Fácil de usar en público'],
  },
  // Free — nuevos
  'safe-place': {
    title: 'Lugar seguro',
    category: 'Visualización · Calma',
    minutes: 10,
    level: 'Fácil',
    summary:
      'Construye en tu mente un lugar donde te sientes a salvo y vuelve a él cada vez que necesites refugio interno.',
    steps: [
      { n: '01', t: 'Cierra los ojos y respira lento tres veces' },
      { n: '02', t: 'Imagina un lugar — real o inventado — donde estás en paz' },
      { n: '03', t: 'Nota qué ves, oyes, hueles y sientes en ese lugar' },
    ],
    benefits: ['Reduce la ansiedad aguda', 'Crea un recurso interno', 'Funciona en cualquier momento', 'Refuerza la autorregulación'],
  },
  'rain-emotions': {
    title: 'RAIN — emociones difíciles',
    category: 'CBT · Aceptación',
    minutes: 10,
    level: 'Intermedio',
    summary:
      'Una secuencia de cuatro pasos (Reconocer, Aceptar, Investigar, Nutrir) para sostener una emoción intensa sin pelearte con ella.',
    steps: [
      { n: '01', t: 'Reconoce qué estás sintiendo, sin nombrarlo apresuradamente' },
      { n: '02', t: 'Acéptalo: deja que esté, sin pelear ni huir' },
      { n: '03', t: 'Investiga con curiosidad y nútrete con compasión' },
    ],
    benefits: ['Disuelve la lucha interna', 'Profundiza el autoconocimiento', 'Reduce reactividad', 'Cultiva autocompasión'],
  },
  // Plus exclusivos
  coherence: {
    title: 'Coherencia cardíaca',
    category: 'Respiración · Avanzada',
    minutes: 15,
    level: 'Intermedio',
    summary:
      'Respiración rítmica de 5 segundos por fase para sincronizar el ritmo cardíaco y activar el nervio vago. Ideal para alta tensión sostenida.',
    steps: [
      { n: '01', t: 'Inhala suave por la nariz durante 5 segundos' },
      { n: '02', t: 'Exhala lento por la boca durante 5 segundos' },
      { n: '03', t: 'Repite sin pausa durante 5 a 15 minutos' },
    ],
    benefits: ['Equilibra el sistema nervioso', 'Baja la presión arterial', 'Mejora variabilidad cardíaca', 'Calma profunda sostenida'],
    plus: true,
  },
  'self-compassion': {
    title: 'Compasión hacia ti',
    category: 'Meditación · Compasión',
    minutes: 18,
    level: 'Intermedio',
    summary:
      'Inspirada en el trabajo de Kristin Neff. Te ofreces a ti misma la misma ternura que le darías a alguien a quien quieres.',
    steps: [
      { n: '01', t: 'Reconoce un dolor presente, sin minimizarlo' },
      { n: '02', t: 'Recuerda que sufrir es parte de ser humana' },
      { n: '03', t: 'Háblate con la voz de tu amiga más cariñosa' },
    ],
    benefits: ['Reduce autocrítica', 'Mejora autoestima', 'Disuelve la vergüenza', 'Aumenta resiliencia'],
    plus: true,
  },
  socratic: {
    title: 'Diálogo socrático',
    category: 'CBT · Avanzado',
    minutes: 20,
    level: 'Avanzado',
    summary:
      'Una secuencia de preguntas guiadas para examinar un pensamiento difícil capa por capa, hasta llegar a una versión más realista y útil.',
    steps: [
      { n: '01', t: 'Escribe el pensamiento exacto y la emoción que dispara' },
      { n: '02', t: 'Examínalo con seis preguntas: evidencia, alternativas, sesgos' },
      { n: '03', t: 'Construye una formulación nueva, más amplia y precisa' },
    ],
    benefits: ['Disuelve creencias rígidas', 'Profundiza el autoconocimiento', 'Herramienta para crisis', 'Aplicable a cualquier área'],
    plus: true,
  },
  'best-self': {
    title: 'Mejor versión de ti',
    category: 'Visualización · Identidad',
    minutes: 15,
    level: 'Intermedio',
    summary:
      'Una visualización guiada para encontrar la versión de ti dentro de un año que ya superó esto que te pesa hoy. Pídele consejo.',
    steps: [
      { n: '01', t: 'Imagina a tu yo de dentro de un año, en paz' },
      { n: '02', t: 'Pregúntale qué hiciste para llegar ahí' },
      { n: '03', t: 'Escucha y agradece — luego anota lo que escuchaste' },
    ],
    benefits: ['Conecta con tu sabiduría interna', 'Aclara prioridades', 'Genera motivación auténtica', 'Funciona como brújula'],
    plus: true,
  },
};

const PHASE_SECONDS = 4 + 7 + 8; // one 4-7-8 breathing cycle lasts 19s
const SLEEP_CYCLE_SECONDS = 4 + 0 + 6; // sleep rhythm: inhale 4, exhale 6

function cyclesForMinutes(minutes: number, rhythm: 'classic' | 'sleep' = 'classic'): number {
  const per = rhythm === 'sleep' ? SLEEP_CYCLE_SECONDS : PHASE_SECONDS;
  return Math.max(3, Math.ceil((minutes * 60) / per));
}

function totalLabel(slug: string, minutes: number): string {
  switch (slug) {
    case '5-4-3-2-1':
      return '5 sentidos';
    case 'cbt-thoughts':
      return '3 pasos';
    case 'body-scan':
      return '15 zonas';
    case 'gratitude':
      return '3 gratitudes';
    case 'sleep-relax':
      return `${cyclesForMinutes(minutes, 'sleep')} ciclos`;
    default:
      return `${cyclesForMinutes(minutes)} ciclos`;
  }
}

// Each slug dispatches to its own player screen. Anything not in this
// map falls through to the 4-7-8 breathing player.
function startExercise(
  id: string,
  minutes: number,
  go: (href: {
    pathname:
      | '/exercise/play'
      | '/exercise/grounding'
      | '/exercise/cbt'
      | '/exercise/body-scan'
      | '/journal/new';
    params?: Record<string, string>;
  }) => void
) {
  switch (id) {
    case '5-4-3-2-1':
      go({ pathname: '/exercise/grounding', params: { id } });
      return;
    case 'cbt-thoughts':
    case 'rain-emotions':
    case 'socratic':
      go({ pathname: '/exercise/cbt', params: { id } });
      return;
    case 'body-scan':
    case 'safe-place':
    case 'self-compassion':
    case 'best-self':
      go({ pathname: '/exercise/body-scan', params: { id } });
      return;
    case 'gratitude':
      go({ pathname: '/journal/new', params: { prompt: 'gratitud' } });
      return;
    case 'sleep-relax':
      go({
        pathname: '/exercise/play',
        params: {
          id,
          rhythm: 'sleep',
          cycles: String(cyclesForMinutes(minutes, 'sleep')),
        },
      });
      return;
    case 'coherence':
    case '4-7-8':
    default:
      go({
        pathname: '/exercise/play',
        params: { id, cycles: String(cyclesForMinutes(minutes)) },
      });
  }
}

export default function ExerciseDetailScreen() {
  const { t } = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const exercise = EXERCISES[id ?? '4-7-8'] ?? EXERCISES['4-7-8'];
  const { data: profile } = useProfile();
  const isPlus = profile?.plan === 'plus' || profile?.plan === 'pro';
  const locked = !!exercise.plus && !isPlus;
  const [favorited, setFavorited] = useState(false);

  const toggleFavorite = () => {
    setFavorited((v) => !v);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: 130 }}
        showsVerticalScrollIndicator={false}
      >
        {/* hero */}
        <View style={styles.hero}>
          <LinearGradient
            colors={[t.sage, t.primary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 0.6, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <Pressable
            onPress={() => router.back()}
            style={[styles.iconBtn, { left: 20 }]}
            accessibilityLabel="Volver"
          >
            <Text style={{ color: '#fff', fontSize: 18 }}>‹</Text>
          </Pressable>
          <Pressable
            onPress={toggleFavorite}
            style={[styles.iconBtn, { right: 20 }]}
            accessibilityLabel={favorited ? 'Quitar de favoritos' : 'Guardar favorito'}
          >
            <Text style={{ color: '#fff', fontSize: 16 }}>
              {favorited ? '♥' : '♡'}
            </Text>
          </Pressable>
          <AuraOrb size={180} intensity={1.5} speed={0.6} />
          <Text style={[styles.heroEyebrow]}>
            {exercise.category.toUpperCase()}
          </Text>
        </View>

        <View style={{ paddingHorizontal: 24, paddingTop: 24 }}>
          <Text
            style={{
              fontFamily: fontFamily.serifItalic,
              fontSize: 34,
              lineHeight: 36,
              letterSpacing: -0.8,
              color: t.text,
            }}
          >
            {exercise.title}
          </Text>

          <View style={styles.statsRow}>
            {[
              [`${exercise.minutes} min`, 'Duración'],
              [exercise.level, 'Nivel'],
              [totalLabel(id ?? '4-7-8', exercise.minutes), 'Total'],
            ].map(([v, l]) => (
              <View key={l}>
                <Text
                  style={{
                    fontFamily: fontFamily.serifItalic,
                    fontSize: 18,
                    color: t.text,
                  }}
                >
                  {v}
                </Text>
                <Text
                  style={{
                    fontFamily: fontFamily.mono,
                    fontSize: 9,
                    color: t.textSubtle,
                    letterSpacing: 1,
                    textTransform: 'uppercase',
                    marginTop: 2,
                  }}
                >
                  {l}
                </Text>
              </View>
            ))}
          </View>

          <Text
            style={{
              fontFamily: fontFamily.sans,
              fontSize: 14,
              color: t.textMuted,
              lineHeight: 22,
              marginTop: 20,
            }}
          >
            {exercise.summary}
          </Text>

          <Section label="Qué vas a hacer" color={t.primary}>
            {exercise.steps.map((s) => (
              <View
                key={s.n}
                style={[styles.stepRow, { borderBottomColor: t.border }]}
              >
                <Text
                  style={{
                    fontFamily: fontFamily.monoMedium,
                    fontSize: 11,
                    color: t.primary,
                    letterSpacing: 1,
                    width: 28,
                  }}
                >
                  {s.n}
                </Text>
                <Text
                  style={{
                    flex: 1,
                    fontFamily: fontFamily.sans,
                    fontSize: 14,
                    color: t.text,
                    lineHeight: 20,
                  }}
                >
                  {s.t}
                </Text>
              </View>
            ))}
          </Section>

          <Section label="Beneficios" color={t.sage}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {exercise.benefits.map((b) => (
                <View
                  key={b}
                  style={{
                    paddingVertical: 8,
                    paddingHorizontal: 14,
                    borderRadius: 999,
                    backgroundColor: t.sageTint,
                    borderWidth: 1,
                    borderColor: t.sage + '33',
                  }}
                >
                  <Text
                    style={{
                      fontFamily: fontFamily.sans,
                      fontSize: 12,
                      color: t.text,
                    }}
                  >
                    {b}
                  </Text>
                </View>
              ))}
            </View>
          </Section>
        </View>
      </ScrollView>

      {/* sticky CTA */}
      <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0 }}>
        <LinearGradient
          colors={['transparent', t.bg]}
          locations={[0, 0.5]}
          style={{ height: 30 }}
        />
        <View style={{ paddingHorizontal: 20, paddingBottom: 30, backgroundColor: t.bg }}>
          <Button
            onPress={() => {
              if (locked) {
                router.push('/paywall');
                return;
              }
              startExercise(id ?? '4-7-8', exercise.minutes, (href) =>
                router.push(href)
              );
            }}
          >
            {locked ? 'Desbloquear con Plus' : 'Empezar ejercicio'}
          </Button>
        </View>
      </View>
    </View>
  );
}

function Section({
  label,
  color,
  children,
}: {
  label: string;
  color: string;
  children: React.ReactNode;
}) {
  return (
    <View style={{ marginTop: 24 }}>
      <Text
        style={{
          fontFamily: fontFamily.mono,
          fontSize: 10,
          letterSpacing: 1.2,
          color,
          textTransform: 'uppercase',
          marginBottom: 12,
        }}
      >
        {label}
      </Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    height: 320,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  iconBtn: {
    position: 'absolute',
    top: 62,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 3,
  },
  heroEyebrow: {
    position: 'absolute',
    bottom: 20,
    left: 24,
    fontFamily: fontFamily.mono,
    fontSize: 10,
    letterSpacing: 1.4,
    color: 'rgba(255,255,255,0.85)',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 24,
    marginTop: 12,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
});
