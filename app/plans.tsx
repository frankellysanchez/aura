import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { Button } from '@/src/components/Button';
import { useTheme } from '@/src/theme/ThemeContext';
import { fontFamily } from '@/src/theme/typography';

type FeatureValue = string | boolean;
type Plan = {
  id: 'free' | 'plus' | 'pro';
  name: string;
  price: string;
  suffix: string;
  tag: string | null;
  color: string;
  features: { label: string; value: FeatureValue }[];
};

export default function PlansCompareScreen() {
  const { t } = useTheme();
  const router = useRouter();
  const [selected, setSelected] = useState<Plan['id']>('plus');

  const plans: Plan[] = useMemo(
    () => [
      {
        id: 'free',
        name: 'Gratis',
        price: '$0',
        suffix: '',
        tag: null,
        color: t.textMuted,
        features: [
          { label: 'Chat con Aura', value: '10/día' },
          { label: 'Ejercicios', value: '8 básicos' },
          { label: 'Diario', value: '3/semana' },
          { label: 'Mood tracking', value: true },
          { label: 'Estadísticas avanzadas', value: false },
          { label: 'Contenido premium', value: false },
          { label: 'Reportes para terapeuta', value: false },
        ],
      },
      {
        id: 'plus',
        name: 'Plus',
        price: '$4.92',
        suffix: '/mes',
        tag: 'Más popular',
        color: t.primary,
        features: [
          { label: 'Chat con Aura', value: 'Ilimitado' },
          { label: 'Ejercicios', value: '200+' },
          { label: 'Diario', value: 'Ilimitado' },
          { label: 'Mood tracking', value: true },
          { label: 'Estadísticas avanzadas', value: true },
          { label: 'Contenido premium', value: true },
          { label: 'Reportes para terapeuta', value: false },
        ],
      },
      {
        id: 'pro',
        name: 'Pro',
        price: '$9.92',
        suffix: '/mes',
        tag: 'Con terapeuta',
        color: t.sage,
        features: [
          { label: 'Chat con Aura', value: 'Ilimitado' },
          { label: 'Ejercicios', value: '200+' },
          { label: 'Diario', value: 'Ilimitado' },
          { label: 'Mood tracking', value: true },
          { label: 'Estadísticas avanzadas', value: true },
          { label: 'Contenido premium', value: true },
          { label: 'Reportes para terapeuta', value: true },
        ],
      },
    ],
    [t.textMuted, t.primary, t.sage]
  );

  const featureLabels = plans[0].features.map((f) => f.label);
  const selectedPlan = plans.find((p) => p.id === selected)!;

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} hitSlop={10}>
          <Text style={{ color: t.text, fontSize: 20 }}>‹</Text>
        </Pressable>
        <Text
          style={{
            fontFamily: fontFamily.serifItalic,
            fontSize: 20,
            color: t.text,
          }}
        >
          Comparar planes
        </Text>
        <View style={{ width: 20 }} />
      </View>

      <ScrollView
        contentContainerStyle={{ paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ paddingHorizontal: 24, paddingTop: 14, paddingBottom: 4 }}>
          <Text
            style={{
              fontFamily: fontFamily.serifItalic,
              fontSize: 32,
              lineHeight: 35,
              letterSpacing: -0.8,
              color: t.text,
            }}
          >
            Escoge tu{'\n'}nivel de cuidado
          </Text>
        </View>

        {/* plan header cards */}
        <View style={styles.planHeaderRow}>
          {plans.map((p) => {
            const on = p.id === selected;
            return (
              <Pressable
                key={p.id}
                onPress={() => setSelected(p.id)}
                style={[
                  styles.planHeader,
                  {
                    backgroundColor: on ? t.surface : 'transparent',
                    borderColor: on ? p.color : t.border,
                  },
                ]}
              >
                {p.tag && (
                  <View
                    style={[styles.planTag, { backgroundColor: p.color }]}
                  >
                    <Text
                      style={{
                        fontFamily: fontFamily.mono,
                        fontSize: 8,
                        letterSpacing: 0.8,
                        color: '#fff',
                        textTransform: 'uppercase',
                      }}
                    >
                      {p.tag}
                    </Text>
                  </View>
                )}
                <Text
                  style={{
                    fontFamily: fontFamily.sansSemiBold,
                    fontSize: 13,
                    color: p.color,
                    marginBottom: 4,
                  }}
                >
                  {p.name}
                </Text>
                <Text
                  style={{
                    fontFamily: fontFamily.serifItalic,
                    fontSize: 22,
                    color: t.text,
                    lineHeight: 22,
                  }}
                >
                  {p.price}
                </Text>
                <Text
                  style={{
                    fontFamily: fontFamily.mono,
                    fontSize: 9,
                    color: t.textSubtle,
                    marginTop: 3,
                    letterSpacing: 0.6,
                  }}
                >
                  {p.suffix || 'siempre'}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* feature matrix */}
        <View style={{ paddingHorizontal: 20, marginTop: 20 }}>
          <View
            style={{
              backgroundColor: t.surface,
              borderRadius: 18,
              borderWidth: 1,
              borderColor: t.border,
              overflow: 'hidden',
            }}
          >
            {featureLabels.map((label, i) => (
              <View
                key={label}
                style={[
                  styles.matrixRow,
                  i !== 0 && { borderTopWidth: 1, borderTopColor: t.border },
                ]}
              >
                <Text
                  style={{
                    fontFamily: fontFamily.sansMedium,
                    fontSize: 13,
                    color: t.text,
                    marginBottom: 8,
                  }}
                >
                  {label}
                </Text>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  {plans.map((p) => {
                    const val = p.features.find((f) => f.label === label)!.value;
                    const on = p.id === selected;
                    return (
                      <View
                        key={p.id}
                        style={{
                          flex: 1,
                          alignItems: 'center',
                          paddingVertical: 6,
                          paddingHorizontal: 4,
                          borderRadius: 8,
                          backgroundColor: on ? p.color + '15' : 'transparent',
                        }}
                      >
                        {val === true ? (
                          <Text
                            style={{ color: p.color, fontSize: 14, lineHeight: 16 }}
                          >
                            ✓
                          </Text>
                        ) : val === false ? (
                          <Text style={{ color: t.textSubtle, fontSize: 14 }}>
                            —
                          </Text>
                        ) : (
                          <Text
                            style={{
                              fontFamily: on
                                ? fontFamily.sansSemiBold
                                : fontFamily.sans,
                              fontSize: 11,
                              color: t.text,
                              textAlign: 'center',
                            }}
                          >
                            {val}
                          </Text>
                        )}
                      </View>
                    );
                  })}
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Pro highlight */}
        <View style={{ paddingHorizontal: 20, marginTop: 20 }}>
          <View
            style={{
              backgroundColor: t.sageTint,
              borderRadius: 16,
              padding: 16,
              borderWidth: 1,
              borderColor: t.sage + '33',
              flexDirection: 'row',
              gap: 12,
            }}
          >
            <View
              style={{
                width: 34,
                height: 34,
                borderRadius: 10,
                backgroundColor: t.sage,
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Text style={{ color: '#fff', fontSize: 16 }}>👥</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontFamily: fontFamily.sansSemiBold,
                  fontSize: 13,
                  color: t.text,
                  marginBottom: 4,
                }}
              >
                Plan Pro incluye terapia real
              </Text>
              <Text
                style={{
                  fontFamily: fontFamily.sans,
                  fontSize: 12,
                  color: t.textMuted,
                  lineHeight: 18,
                }}
              >
                Recibe 2 sesiones al mes con terapeutas certificados. Aura
                comparte tu progreso (con tu consentimiento).
              </Text>
            </View>
          </View>
        </View>

        {/* CTA */}
        <View style={{ paddingHorizontal: 20, marginTop: 24 }}>
          <Button onPress={() => router.back()}>
            {selected === 'free'
              ? 'Continuar gratis'
              : `Empezar con ${selectedPlan.name}`}
          </Button>
          <Text
            style={{
              textAlign: 'center',
              marginTop: 12,
              fontFamily: fontFamily.sans,
              fontSize: 12,
              color: t.textMuted,
            }}
          >
            7 días gratis en planes de pago · Cancela cuando quieras
          </Text>
        </View>
      </ScrollView>
    </View>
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
  },
  planHeaderRow: {
    paddingHorizontal: 20,
    paddingTop: 20,
    flexDirection: 'row',
    gap: 8,
  },
  planHeader: {
    flex: 1,
    paddingTop: 16,
    paddingBottom: 14,
    paddingHorizontal: 10,
    borderRadius: 16,
    borderWidth: 2,
    alignItems: 'center',
    position: 'relative',
  },
  planTag: {
    position: 'absolute',
    top: -9,
    alignSelf: 'center',
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 999,
  },
  matrixRow: {
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
});
