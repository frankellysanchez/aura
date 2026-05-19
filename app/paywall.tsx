import React, { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import Svg, { Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AuraOrb } from '@/src/components/AuraOrb';
import { useTheme } from '@/src/theme/ThemeContext';
import { fontFamily } from '@/src/theme/typography';
import {
  useSubscription,
  type PurchasesPackage,
} from '@/src/features/subscription/useSubscription';

// Paywall used to be fixed dark. Now it follows the active theme so the
// app feels consistent when the user flips between light and dark mode.
// We still keep a 'premium' visual tone — deeper than the default surface
// and warmed with the primary + coral gradient on the badge / CTA.
function usePaywallPalette() {
  const { t, dark } = useTheme();
  return {
    bg: t.bg,
    bgInner: t.bgSubtle,
    card: dark ? 'rgba(255,255,255,0.04)' : 'rgba(42,35,48,0.04)',
    cardBorder: t.border,
    rowDivider: t.border,
    text: t.text,
    textMuted: t.textMuted,
    textSubtle: t.textSubtle,
    primary: t.primary,
    primaryTint: t.primaryTint,
    coral: t.coral,
    coralSoft: dark ? '#FFBFA8' : '#F2B4A7',
    iconTile: dark ? 'rgba(255,255,255,0.06)' : 'rgba(42,35,48,0.05)',
    iconTileBorder: t.border,
  };
}

type Feature = { path: string; label: string };

const FEATURES: Feature[] = [
  {
    label: 'Más conversaciones mensuales con Aura',
    path: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z',
  },
  {
    label: 'Biblioteca de ejercicios guiados',
    path: 'M22 11.08V12a10 10 0 1 1-5.93-9.14 M22 4L12 14.01l-3-3',
  },
  {
    label: 'Diario personal para registrar tu proceso',
    path: 'M12 20h9 M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z',
  },
  {
    label: 'Estadísticas de progreso y patrones de bienestar',
    path: 'M3 3v18h18 M18.7 8l-5.1 5.2-2.8-2.7L7 14.3',
  },
  {
    label: 'Acceso Plus sincronizado en tus dispositivos',
    path: 'M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2z M12 6v6l4 2',
  },
];

export default function PaywallScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const P = usePaywallPalette();
  const { dark } = useTheme();
  const [plan, setPlan] = useState<'annual' | 'monthly'>('annual');
  const {
    ready,
    offering,
    isPremium,
    loading,
    purchase,
    restore,
    error,
  } = useSubscription();

  // Map the two UI slots to RC packages. RC conventions ship a
  // monthly and an annual PurchasesPackage on the 'default' offering;
  // we match by packageType then fall back to identifier heuristics.
  const { annualPkg, monthlyPkg } = useMemo(() => {
    const packages = offering?.availablePackages ?? [];
    const byType = (type: string) =>
      packages.find((p) => p.packageType === type);
    const byIdContains = (fragment: string) =>
      packages.find((p) =>
        p.identifier.toLowerCase().includes(fragment)
      );
    return {
      annualPkg:
        byType('ANNUAL') ?? byIdContains('annual') ?? byIdContains('year'),
      monthlyPkg:
        byType('MONTHLY') ?? byIdContains('monthly') ?? byIdContains('month'),
    };
  }, [offering]);

  const selectedPkg: PurchasesPackage | undefined =
    plan === 'annual' ? annualPkg : monthlyPkg;

  const onStart = async () => {
    if (!ready) {
      Alert.alert(
        'Compras no disponibles',
        'No pudimos cargar las compras en este entorno. Puedes seguir usando MiTerapia gratis.'
      );
      return;
    }
    if (!selectedPkg) {
      Alert.alert('Plan no disponible', 'No pudimos cargar este plan. Intenta de nuevo más tarde.');
      return;
    }
    const ok = await purchase(selectedPkg);
    if (ok) {
      Alert.alert('¡Bienvenida a Plus!', 'Tu acceso ya está activo.');
      router.back();
    } else if (error) {
      Alert.alert('No pudimos procesar la compra', error);
    }
  };

  const onRestore = async () => {
    if (!ready) return;
    const ok = await restore();
    Alert.alert(
      ok ? 'Compra restaurada' : 'Sin compras activas',
      ok
        ? 'Tu suscripción Plus está activa de nuevo.'
        : 'No encontramos una suscripción previa en este dispositivo.'
    );
    if (ok) router.back();
  };

  // Prices from RC if available; fall back to the static copy for the
  // first-launch / dev case where RC isn't wired yet. Fallbacks must
  // match the products configured in App Store Connect / Play Console
  // so dev and prod tell the same story.
  const annualPrice = annualPkg?.product.priceString ?? '$69';
  const monthlyPrice = monthlyPkg?.product.priceString ?? '$9.99';

  return (
    <View style={{ flex: 1, backgroundColor: P.bg }}>
      {/* top primary haze behind the orb — picks up whatever primary the
          active theme defines so it warms with the app. */}
      <LinearGradient
        colors={[P.primary + (dark ? '55' : '33'), 'transparent']}
        locations={[0, 0.55]}
        style={StyleSheet.absoluteFill}
      />

      <Pressable
        onPress={() => router.back()}
        style={[
          styles.closeBtn,
          {
            top: insets.top + 10,
            backgroundColor: P.card,
            borderColor: P.cardBorder,
          },
        ]}
        hitSlop={12}
        accessibilityLabel="Cerrar"
      >
        <Text style={{ color: P.text, fontSize: 16, lineHeight: 16 }}>✕</Text>
      </Pressable>

      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 40,
          paddingBottom: 40,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* hero */}
        <View style={{ alignItems: 'center', paddingHorizontal: 28 }}>
          <AuraOrb size={120} intensity={1.4} speed={0.7} />

          <LinearGradient
            colors={[P.primary, P.coralSoft]}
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
              lineHeight: 42,
              letterSpacing: -1,
              color: P.text,
              textAlign: 'center',
            }}
          >
            Más espacio para{'\n'}tu proceso
          </Text>

          <Text
            style={{
              fontFamily: fontFamily.sans,
              fontSize: 14,
              lineHeight: 22,
              color: P.textMuted,
              marginTop: 14,
              textAlign: 'center',
              maxWidth: 320,
            }}
          >
            Desbloquea más conversaciones con Aura y herramientas guiadas para
            acompañar tu bienestar diario.
          </Text>
        </View>

        {/* features card */}
        <View style={{ paddingHorizontal: 24, marginTop: 28 }}>
          <View
            style={{
              backgroundColor: P.card,
              borderRadius: 24,
              borderWidth: 1,
              borderColor: P.cardBorder,
              paddingHorizontal: 18,
            }}
          >
            {FEATURES.map((f, i) => (
              <View
                key={i}
                style={[
                  styles.featureRow,
                  i !== 0 && {
                    borderTopWidth: 1,
                    borderTopColor: P.rowDivider,
                  },
                ]}
              >
                <View
                  style={[
                    styles.featureIconTile,
                    {
                      backgroundColor: P.iconTile,
                      borderColor: P.iconTileBorder,
                    },
                  ]}
                >
                  <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                    <Path
                      d={f.path}
                      stroke="rgba(245,241,234,0.85)"
                      strokeWidth={1.8}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </Svg>
                </View>
                <Text
                  style={{
                    flex: 1,
                    fontFamily: fontFamily.sans,
                    fontSize: 14,
                    lineHeight: 20,
                    color: P.text,
                  }}
                >
                  {f.label}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* plans */}
        <View style={{ paddingHorizontal: 24, marginTop: 20, gap: 12 }}>
          <PlanCard
            active={plan === 'annual'}
            onPress={() => setPlan('annual')}
            tag="MEJOR VALOR · AHORRA $50"
            name="Anual"
            price={annualPrice}
            suffix="/año"
            sub="Facturado anualmente"
          />
          <PlanCard
            active={plan === 'monthly'}
            onPress={() => setPlan('monthly')}
            name="Mensual"
            price={monthlyPrice}
            suffix="/mes"
            sub="Cancela cuando quieras"
          />
        </View>

        {/* CTA */}
        <View style={{ paddingHorizontal: 24, marginTop: 24 }}>
          <Pressable
            onPress={onStart}
            disabled={loading}
            style={({ pressed }) => [
              styles.ctaWrap,
              { opacity: pressed || loading ? 0.85 : 1 },
            ]}
          >
            <LinearGradient
              colors={[P.primary, P.coralSoft]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.cta}
            >
              <Text style={styles.ctaText}>
                {loading
                  ? 'Procesando…'
                  : isPremium
                    ? 'Ya eres Plus'
                    : 'Empezar 7 días gratis'}
              </Text>
            </LinearGradient>
          </Pressable>

          <Text
            style={{
              textAlign: 'center',
              marginTop: 14,
              fontFamily: fontFamily.sans,
              fontSize: 12,
              color: P.textMuted,
              lineHeight: 20,
            }}
          >
            Sin compromiso. Cancela antes del día 7 y no se te cobra.
          </Text>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'center',
              gap: 10,
              marginTop: 10,
              flexWrap: 'wrap',
            }}
          >
            <Pressable onPress={onRestore} hitSlop={8}>
              <Text
                style={{
                  fontFamily: fontFamily.sans,
                  fontSize: 11,
                  color: P.textSubtle,
                  textDecorationLine: 'underline',
                }}
              >
                Restaurar compra
              </Text>
            </Pressable>
            <Text style={{ color: P.textSubtle, fontSize: 11 }}>·</Text>
            <Pressable onPress={() => router.push('/legal/terms')} hitSlop={8}>
              <Text
                style={{
                  fontFamily: fontFamily.sans,
                  fontSize: 11,
                  color: P.textSubtle,
                  textDecorationLine: 'underline',
                }}
              >
                Términos
              </Text>
            </Pressable>
            <Text style={{ color: P.textSubtle, fontSize: 11 }}>·</Text>
            <Pressable onPress={() => router.push('/legal/privacy')} hitSlop={8}>
              <Text
                style={{
                  fontFamily: fontFamily.sans,
                  fontSize: 11,
                  color: P.textSubtle,
                  textDecorationLine: 'underline',
                }}
              >
                Privacidad
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

function PlanCard({
  active,
  onPress,
  tag,
  name,
  price,
  suffix,
  sub,
}: {
  active: boolean;
  onPress: () => void;
  tag?: string;
  name: string;
  price: string;
  suffix: string;
  sub: string;
}) {
  const P = usePaywallPalette();
  const { dark } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={{
        position: 'relative',
        backgroundColor: active ? P.primaryTint : P.card,
        borderWidth: 1.5,
        borderColor: active ? P.primary : P.cardBorder,
        borderRadius: 20,
        paddingVertical: 16,
        paddingHorizontal: 18,
        // soft glow around the active plan
        shadowColor: P.primary,
        shadowOpacity: active ? 0.5 : 0,
        shadowOffset: { width: 0, height: 0 },
        shadowRadius: 20,
        elevation: active ? 6 : 0,
      }}
    >
      {tag && (
        <LinearGradient
          colors={[P.coralSoft, P.coral]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.planTag}
        >
          <Text
            style={{
              fontFamily: fontFamily.mono,
              fontSize: 9,
              letterSpacing: 1,
              // Force dark text on the coral pill in both themes — white
              // washes out against peach.
              color: '#2A2330',
              textTransform: 'uppercase',
              fontWeight: '600',
            }}
          >
            {tag}
          </Text>
        </LinearGradient>
      )}

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        {/* radio */}
        <View
          style={{
            width: 22,
            height: 22,
            borderRadius: 11,
            borderWidth: 2,
            borderColor: active
              ? P.primary
              : dark
                ? 'rgba(255,255,255,0.25)'
                : 'rgba(42,35,48,0.2)',
            backgroundColor: active ? P.primary : 'transparent',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {active && (
            <View
              style={{
                width: 8,
                height: 8,
                borderRadius: 4,
                backgroundColor: '#fff',
              }}
            />
          )}
        </View>

        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontFamily: fontFamily.sansSemiBold,
              fontSize: 15,
              color: P.text,
            }}
          >
            {name}
          </Text>
          <Text
            style={{
              fontFamily: fontFamily.sans,
              fontSize: 12,
              color: P.textMuted,
              marginTop: 2,
              lineHeight: 17,
            }}
          >
            {sub}
          </Text>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
          <Text
            style={{
              fontFamily: fontFamily.serifItalic,
              fontSize: 26,
              color: P.text,
              letterSpacing: -0.5,
            }}
          >
            {price}
          </Text>
          <Text
            style={{
              fontFamily: fontFamily.sans,
              fontSize: 12,
              color: P.textMuted,
              marginLeft: 2,
            }}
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
    right: 20,
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 5,
  },
  plusBadge: {
    alignSelf: 'center',
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 999,
    marginTop: 10,
    marginBottom: 18,
  },
  plusBadgeText: {
    fontFamily: fontFamily.mono,
    fontSize: 10,
    letterSpacing: 1.8,
    color: '#fff',
    textTransform: 'uppercase',
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 14,
  },
  featureIconTile: {
    width: 38,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  planTag: {
    position: 'absolute',
    top: -9,
    left: 16,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 999,
  },
  ctaWrap: {
    borderRadius: 18,
    shadowColor: '#9B8ACC',
    shadowOpacity: 0.5,
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 22,
    elevation: 8,
  },
  cta: {
    height: 56,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaText: {
    fontFamily: fontFamily.sansSemiBold,
    fontSize: 16,
    color: '#fff',
    letterSpacing: -0.1,
  },
});
