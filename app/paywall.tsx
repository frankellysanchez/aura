import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';

import { AuraOrb } from '@/src/components/AuraOrb';
import { Button } from '@/src/components/Button';
import { useTheme } from '@/src/theme/ThemeContext';
import { fontFamily } from '@/src/theme/typography';

const FEATURES = [
  { icon: '💬', label: 'Conversaciones ilimitadas con Aura' },
  { icon: '✓', label: 'Acceso completo a 200+ ejercicios' },
  { icon: '✎', label: 'Diario sin límite de entradas' },
  { icon: '📈', label: 'Estadísticas avanzadas y reportes' },
  { icon: '⏱', label: 'Aura disponible 24/7 sin esperas' },
];

export default function PaywallScreen() {
  const { t } = useTheme();
  const router = useRouter();
  const [plan, setPlan] = useState<'annual' | 'monthly'>('annual');

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <LinearGradient
        colors={[t.primary + '55', 'transparent']}
        locations={[0, 0.6]}
        style={StyleSheet.absoluteFill}
      />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        <Pressable
          onPress={() => router.back()}
          style={[
            styles.closeBtn,
            { backgroundColor: t.surface, borderColor: t.border },
          ]}
          hitSlop={10}
        >
          <Text style={{ color: t.text, fontSize: 16 }}>✕</Text>
        </Pressable>

        {/* hero */}
        <View style={{ paddingTop: 90, paddingHorizontal: 28, alignItems: 'center' }}>
          <AuraOrb size={110} intensity={1.6} />
          <LinearGradient
            colors={[t.primary, t.coral]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.plusBadge}
          >
            <Text style={styles.plusBadgeText}>MiTerapia Plus</Text>
          </LinearGradient>
          <Text
            style={{
              fontFamily: fontFamily.serifItalic,
              fontSize: 38,
              lineHeight: 40,
              letterSpacing: -1,
              color: t.text,
              textAlign: 'center',
            }}
          >
            Acompañamiento{'\n'}sin límites
          </Text>
          <Text
            style={{
              fontFamily: fontFamily.sans,
              fontSize: 14,
              lineHeight: 22,
              color: t.textMuted,
              marginTop: 14,
              maxWidth: 300,
              textAlign: 'center',
            }}
          >
            Desbloquea Aura completa, ejercicios premium y herramientas para tu
            bienestar diario.
          </Text>
        </View>

        {/* features */}
        <View style={{ paddingHorizontal: 28, marginTop: 24 }}>
          <View
            style={{
              backgroundColor: t.surface,
              borderRadius: 22,
              paddingVertical: 6,
              paddingHorizontal: 22,
              borderWidth: 1,
              borderColor: t.border,
            }}
          >
            {FEATURES.map((f, i) => (
              <View
                key={f.label}
                style={[
                  styles.featureRow,
                  i !== 0 && { borderTopWidth: 1, borderTopColor: t.border },
                ]}
              >
                <View
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 10,
                    backgroundColor: t.primaryTint,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Text style={{ fontSize: 15, color: t.primary }}>{f.icon}</Text>
                </View>
                <Text
                  style={{
                    flex: 1,
                    fontFamily: fontFamily.sans,
                    fontSize: 14,
                    color: t.text,
                    lineHeight: 20,
                  }}
                >
                  {f.label}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* plans */}
        <View style={{ paddingHorizontal: 28, marginTop: 20, gap: 10 }}>
          <PlanCard
            active={plan === 'annual'}
            onPress={() => setPlan('annual')}
            tag="Mejor valor · Ahorra 50%"
            tagColor={t.coral}
            name="Anual"
            price="$59"
            suffix="/año"
            sub="$4.92/mes · facturado anualmente"
          />
          <PlanCard
            active={plan === 'monthly'}
            onPress={() => setPlan('monthly')}
            name="Mensual"
            price="$9.99"
            suffix="/mes"
            sub="Cancela cuando quieras"
          />
        </View>

        {/* CTA */}
        <View style={{ paddingHorizontal: 28, marginTop: 20 }}>
          <Button onPress={() => router.back()}>Empezar 7 días gratis</Button>
          <Text
            style={{
              textAlign: 'center',
              marginTop: 14,
              fontFamily: fontFamily.sans,
              fontSize: 12,
              color: t.textMuted,
              lineHeight: 20,
            }}
          >
            Sin compromiso. Cancela antes del día 7 y no se te cobra.
          </Text>
          <Text
            style={{
              textAlign: 'center',
              marginTop: 10,
              fontFamily: fontFamily.sans,
              fontSize: 11,
              color: t.textSubtle,
            }}
          >
            <Text style={{ textDecorationLine: 'underline' }}>Restaurar compra</Text>
            {'  ·  '}
            <Text style={{ textDecorationLine: 'underline' }}>Términos</Text>
            {'  ·  '}
            <Text style={{ textDecorationLine: 'underline' }}>Privacidad</Text>
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

function PlanCard({
  active,
  onPress,
  tag,
  tagColor,
  name,
  price,
  suffix,
  sub,
}: {
  active: boolean;
  onPress: () => void;
  tag?: string;
  tagColor?: string;
  name: string;
  price: string;
  suffix: string;
  sub: string;
}) {
  const { t } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={{
        position: 'relative',
        padding: 16,
        paddingHorizontal: 18,
        borderRadius: 18,
        backgroundColor: active ? t.primaryTint : t.surface,
        borderWidth: 2,
        borderColor: active ? t.primary : t.border,
      }}
    >
      {tag && tagColor && (
        <View
          style={{
            position: 'absolute',
            top: -10,
            left: 16,
            paddingVertical: 4,
            paddingHorizontal: 10,
            borderRadius: 999,
            backgroundColor: tagColor,
          }}
        >
          <Text
            style={{
              fontFamily: fontFamily.mono,
              fontSize: 9,
              letterSpacing: 1,
              color: '#fff',
              textTransform: 'uppercase',
            }}
          >
            {tag}
          </Text>
        </View>
      )}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View
          style={{
            width: 22,
            height: 22,
            borderRadius: 11,
            borderWidth: 2,
            borderColor: active ? t.primary : t.borderStrong,
            backgroundColor: active ? t.primary : 'transparent',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {active && (
            <View
              style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#fff' }}
            />
          )}
        </View>
        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontFamily: fontFamily.sansSemiBold,
              fontSize: 15,
              color: t.text,
            }}
          >
            {name}
          </Text>
          <Text
            style={{
              fontFamily: fontFamily.sans,
              fontSize: 12,
              color: t.textMuted,
              marginTop: 2,
            }}
          >
            {sub}
          </Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 2 }}>
          <Text
            style={{
              fontFamily: fontFamily.serifItalic,
              fontSize: 24,
              color: t.text,
            }}
          >
            {price}
          </Text>
          <Text
            style={{ fontFamily: fontFamily.sans, fontSize: 12, color: t.textMuted }}
          >
            {suffix}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  closeBtn: {
    position: 'absolute',
    top: 62,
    right: 20,
    zIndex: 5,
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  plusBadge: {
    alignSelf: 'center',
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 999,
    marginTop: 24,
    marginBottom: 18,
  },
  plusBadgeText: {
    fontFamily: fontFamily.mono,
    fontSize: 10,
    letterSpacing: 1.6,
    color: '#fff',
    textTransform: 'uppercase',
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 12,
  },
});
