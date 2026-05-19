import React, { useState } from 'react';
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { MotiView } from 'moti';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';

import { fontFamily } from '@/src/theme/typography';

// Crisis palette is intentionally fixed (not theme-aware). In a moment of
// crisis a sudden switch from a light UI to something starkly different
// would be disorienting; a consistent deep-purple canvas with warm coral
// accents is the calmer choice and mirrors what Calm/Headspace do. Keep
// it hardcoded on purpose.
const CRISIS = {
  bg: '#1B1720',
  surface: 'rgba(255,255,255,0.06)',
  surfaceBorder: 'rgba(255,255,255,0.10)',
  text: '#FFFFFF',
  textMuted: 'rgba(255,255,255,0.7)',
  textSubtle: 'rgba(255,255,255,0.5)',
  accent: '#FF8A7C',
  accentSoft: '#FFBFA8',
};

type Helpline = {
  country: string;
  name: string;
  num: string;
  hours: string;
};

const HELPLINES: Helpline[] = [
  { country: 'República Dominicana', name: '911 Emergencias', num: '911', hours: '24 horas · gratuito' },
  { country: 'México', name: 'SAPTEL', num: '55 5259 8121', hours: '24 horas · gratuito' },
  { country: 'Argentina', name: 'Centro de Asistencia al Suicida', num: '135', hours: '24 horas · gratuito' },
  { country: 'Colombia', name: 'Línea 106', num: '106', hours: 'Bogotá · 24 horas' },
  { country: 'Chile', name: 'Salud Responde', num: '600 360 7777', hours: '24 horas' },
  { country: 'España', name: 'Teléfono de la Esperanza', num: '717 003 717', hours: '24 horas' },
  { country: 'Perú', name: 'Línea 113 - Salud', num: '113 opción 5', hours: '24 horas' },
  { country: 'Estados Unidos', name: '988 Suicide & Crisis Lifeline', num: '988', hours: '24 horas · español disponible' },
];

const GROUNDING_STEPS = [
  { n: 5, s: 'cosas que puedes ver', emoji: '👁' },
  { n: 4, s: 'cosas que puedes tocar', emoji: '✋' },
  { n: 3, s: 'cosas que puedes oír', emoji: '👂' },
  { n: 2, s: 'cosas que puedes oler', emoji: '👃' },
  { n: 1, s: 'cosa que puedes saborear', emoji: '👅' },
];

type Step = 'landing' | 'lines' | 'grounding';

export default function CrisisScreen() {
  const router = useRouter();
  const [step, setStep] = useState<Step>('landing');

  if (step === 'grounding') {
    return <Grounding onDone={() => setStep('landing')} />;
  }
  if (step === 'lines') {
    return <Lines onBack={() => setStep('landing')} onExit={() => router.back()} />;
  }
  return <Landing onExit={() => router.back()} onLines={() => setStep('lines')} onGrounding={() => setStep('grounding')} />;
}

function Landing({
  onExit,
  onLines,
  onGrounding,
}: {
  onExit: () => void;
  onLines: () => void;
  onGrounding: () => void;
}) {
  return (
    <View style={[styles.root, { backgroundColor: CRISIS.bg }]}>
      <LinearGradient
        colors={['#3A2830', 'transparent']}
        locations={[0, 0.55]}
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        colors={['transparent', '#2B2534']}
        locations={[0.45, 1]}
        style={StyleSheet.absoluteFill}
      />

      <View style={{ padding: 28, paddingTop: 62, flex: 1 }}>
        <Pressable
          onPress={onExit}
          style={[
            styles.exitPill,
            { backgroundColor: 'rgba(255,255,255,0.08)', borderColor: 'rgba(255,255,255,0.12)' },
          ]}
          hitSlop={10}
        >
          <Text style={{ fontFamily: fontFamily.sans, fontSize: 13, color: CRISIS.text }}>
            Estoy bien
          </Text>
        </Pressable>

        <View style={{ flex: 1, justifyContent: 'center' }}>
          <View style={{ alignItems: 'center', marginBottom: 28 }}>
            <MotiView
              from={{ scale: 0.92 }}
              animate={{ scale: 1.08 }}
              transition={{
                type: 'timing',
                duration: 2500,
                loop: true,
                repeatReverse: true,
              }}
              style={[styles.breathOrbOuter]}
            >
              <View style={styles.breathOrbInner} />
            </MotiView>
          </View>

          <Text
            style={{
              fontFamily: fontFamily.mono,
              fontSize: 11,
              letterSpacing: 1.6,
              color: CRISIS.accent,
              textTransform: 'uppercase',
              textAlign: 'center',
              marginBottom: 14,
            }}
          >
            Estás aquí. Eso importa.
          </Text>
          <Text
            style={{
              fontFamily: fontFamily.serifItalic,
              fontSize: 38,
              lineHeight: 40,
              letterSpacing: -1,
              color: CRISIS.text,
              textAlign: 'center',
            }}
          >
            Respira.{'\n'}No estás sola.
          </Text>
          <Text
            style={{
              fontFamily: fontFamily.sans,
              fontSize: 14,
              lineHeight: 22,
              color: CRISIS.textMuted,
              textAlign: 'center',
              marginTop: 16,
              maxWidth: 280,
              alignSelf: 'center',
            }}
          >
            Lo que sientes ahora es real, pero va a pasar. Hay personas listas
            para escucharte.
          </Text>
        </View>

        <View style={{ gap: 10 }}>
          <Pressable
            onPress={onLines}
            style={[styles.primaryCta, { backgroundColor: CRISIS.accent }]}
          >
            <Text style={{ fontSize: 16, color: CRISIS.bg }}>☎</Text>
            <Text
              style={{
                fontFamily: fontFamily.sansSemiBold,
                fontSize: 15,
                color: CRISIS.bg,
              }}
            >
              Llamar a una línea de ayuda
            </Text>
          </Pressable>
          <Pressable
            onPress={onGrounding}
            style={[
              styles.secondaryCta,
              {
                backgroundColor: 'rgba(255,255,255,0.08)',
                borderColor: 'rgba(255,255,255,0.14)',
              },
            ]}
          >
            <Text
              style={{
                fontFamily: fontFamily.sansMedium,
                fontSize: 15,
                color: CRISIS.text,
              }}
            >
              Hacer un ejercicio ahora
            </Text>
          </Pressable>
          <Text
            style={{
              textAlign: 'center',
              marginTop: 10,
              fontFamily: fontFamily.mono,
              fontSize: 10,
              letterSpacing: 1.2,
              color: 'rgba(255,255,255,0.4)',
              textTransform: 'uppercase',
            }}
          >
            Aura no reemplaza atención profesional
          </Text>
        </View>
      </View>
    </View>
  );
}

function Lines({ onBack, onExit }: { onBack: () => void; onExit: () => void }) {
  return (
    <View style={{ flex: 1, backgroundColor: CRISIS.bg }}>
      <View style={styles.linesTopBar}>
        <Pressable onPress={onBack} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Text style={{ color: CRISIS.text, fontSize: 18 }}>‹</Text>
          <Text style={{ fontFamily: fontFamily.sans, fontSize: 14, color: CRISIS.text }}>
            Volver
          </Text>
        </Pressable>
        <Pressable onPress={onExit}>
          <Text
            style={{
              fontFamily: fontFamily.sans,
              fontSize: 13,
              color: CRISIS.textMuted,
            }}
          >
            Salir
          </Text>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        <Text
          style={{
            fontFamily: fontFamily.mono,
            fontSize: 11,
            letterSpacing: 1.4,
            color: CRISIS.accent,
            textTransform: 'uppercase',
            marginBottom: 10,
          }}
        >
          Líneas de ayuda
        </Text>
        <Text
          style={{
            fontFamily: fontFamily.serifItalic,
            fontSize: 34,
            lineHeight: 36,
            letterSpacing: -0.8,
            color: CRISIS.text,
          }}
        >
          Llama. Alguien{'\n'}te está esperando.
        </Text>
        <Text
          style={{
            fontFamily: fontFamily.sans,
            fontSize: 14,
            lineHeight: 22,
            color: CRISIS.textMuted,
            marginTop: 14,
          }}
        >
          Estas líneas son gratuitas, confidenciales y atienden las 24 horas.
        </Text>

        <View style={{ marginTop: 24, gap: 10 }}>
          {HELPLINES.map((h) => (
            <Pressable
              key={h.num}
              onPress={() =>
                Linking.openURL(`tel:${h.num.replace(/\s/g, '')}`).catch(() => {})
              }
              style={[
                styles.helpLineCard,
                {
                  backgroundColor: CRISIS.surface,
                  borderColor: CRISIS.surfaceBorder,
                },
              ]}
            >
              <Text
                style={{
                  fontFamily: fontFamily.mono,
                  fontSize: 10,
                  letterSpacing: 1.2,
                  color: CRISIS.textSubtle,
                  textTransform: 'uppercase',
                }}
              >
                {h.country}
              </Text>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'baseline',
                  justifyContent: 'space-between',
                  marginTop: 4,
                }}
              >
                <Text
                  style={{
                    fontFamily: fontFamily.sansMedium,
                    fontSize: 15,
                    color: CRISIS.text,
                    flex: 1,
                    marginRight: 10,
                  }}
                  numberOfLines={1}
                >
                  {h.name}
                </Text>
                <Text
                  style={{
                    fontFamily: fontFamily.serifItalic,
                    fontSize: 20,
                    color: CRISIS.accentSoft,
                  }}
                >
                  {h.num}
                </Text>
              </View>
              <Text
                style={{
                  fontFamily: fontFamily.sans,
                  fontSize: 12,
                  color: CRISIS.textSubtle,
                  marginTop: 4,
                }}
              >
                {h.hours}
              </Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

function Grounding({ onDone }: { onDone: () => void }) {
  const [i, setI] = useState(0);
  const step = GROUNDING_STEPS[i];

  return (
    <View style={{ flex: 1, backgroundColor: CRISIS.bg }}>
      <LinearGradient
        colors={['#3A2830', 'transparent']}
        locations={[0, 0.55]}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.groundTopBar}>
        <Pressable onPress={onDone} hitSlop={10}>
          <Text
            style={{
              fontFamily: fontFamily.sans,
              fontSize: 13,
              color: CRISIS.textMuted,
            }}
          >
            Cerrar
          </Text>
        </Pressable>
        <View style={{ flexDirection: 'row', gap: 4 }}>
          {GROUNDING_STEPS.map((_, idx) => (
            <View
              key={idx}
              style={{
                width: 20,
                height: 3,
                borderRadius: 2,
                backgroundColor:
                  idx <= i ? CRISIS.accent : 'rgba(255,255,255,0.15)',
              }}
            />
          ))}
        </View>
        <View style={{ width: 40 }} />
      </View>

      <View style={{ flex: 1, padding: 28, alignItems: 'center', justifyContent: 'center' }}>
        <View
          style={[
            styles.groundIcon,
            {
              backgroundColor: 'rgba(255,138,124,0.15)',
              borderColor: 'rgba(255,138,124,0.3)',
            },
          ]}
        >
          <Text style={{ fontSize: 30 }}>{step.emoji}</Text>
        </View>
        <Text
          style={{
            fontFamily: fontFamily.mono,
            fontSize: 11,
            letterSpacing: 1.6,
            color: CRISIS.accent,
            textTransform: 'uppercase',
            marginBottom: 20,
          }}
        >
          Paso {i + 1} de {GROUNDING_STEPS.length}
        </Text>
        <Text
          style={{
            fontFamily: fontFamily.serifItalic,
            fontSize: 96,
            lineHeight: 96,
            letterSpacing: -3,
            color: CRISIS.text,
            marginBottom: 12,
          }}
        >
          {step.n}
        </Text>
        <Text
          style={{
            fontFamily: fontFamily.serifItalic,
            fontSize: 24,
            lineHeight: 31,
            color: 'rgba(255,255,255,0.85)',
            textAlign: 'center',
            maxWidth: 280,
          }}
        >
          {step.s}
        </Text>
        <Text
          style={{
            fontFamily: fontFamily.sans,
            fontSize: 13,
            color: CRISIS.textSubtle,
            marginTop: 24,
            maxWidth: 260,
            lineHeight: 21,
            textAlign: 'center',
          }}
        >
          Tómate tu tiempo. Nómbralas en voz alta o mentalmente. No hay prisa.
        </Text>
      </View>

      <View style={{ paddingHorizontal: 28, paddingBottom: 40 }}>
        <Pressable
          onPress={() =>
            i < GROUNDING_STEPS.length - 1 ? setI(i + 1) : onDone()
          }
          style={[styles.primaryCta, { backgroundColor: '#fff' }]}
        >
          <Text
            style={{
              fontFamily: fontFamily.sansSemiBold,
              fontSize: 15,
              color: CRISIS.bg,
            }}
          >
            {i < GROUNDING_STEPS.length - 1 ? 'Siguiente' : 'Terminar'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  exitPill: {
    alignSelf: 'flex-end',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
  },
  breathOrbOuter: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#2B2534',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: CRISIS.accent,
    shadowOpacity: 0.3,
    shadowRadius: 40,
    shadowOffset: { width: 0, height: 0 },
  },
  breathOrbInner: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: CRISIS.accentSoft + 'AA',
  },
  primaryCta: {
    height: 56,
    borderRadius: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  secondaryCta: {
    height: 56,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  linesTopBar: {
    paddingTop: 62,
    paddingHorizontal: 24,
    paddingBottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  helpLineCard: {
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
  },
  groundTopBar: {
    paddingTop: 62,
    paddingHorizontal: 28,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  groundIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
  },
});
