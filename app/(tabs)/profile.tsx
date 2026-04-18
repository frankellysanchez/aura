import React from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import type { Href } from 'expo-router';

import { AuraOrb } from '@/src/components/AuraOrb';
import { useTheme } from '@/src/theme/ThemeContext';
import { fontFamily } from '@/src/theme/typography';
import { useProfile } from '@/src/features/profile/useProfile';
import { useCurrentUser } from '@/src/lib/auth';
import { useJournalEntries } from '@/src/features/journal/useJournalEntries';
import { useUserStats } from '@/src/features/stats/useUserStats';
import { useGoals } from '@/src/features/goals/useGoals';
import { useAchievements } from '@/src/features/achievements/useAchievements';
import { useSignOut } from '@/src/features/auth/useSignOut';

type MenuItem = {
  key: string;
  label: string;
  icon: string;
  desc: string | null;
  href?: Href;
};

export default function ProfileScreen() {
  const { t, shadow } = useTheme();
  const router = useRouter();
  const user = useCurrentUser();
  const { data: profile } = useProfile();
  const { data: journalEntries = [] } = useJournalEntries();
  const { data: stats } = useUserStats();
  const { data: goals = [] } = useGoals();
  const { data: achievements } = useAchievements();
  const { signOut, loading: signingOut } = useSignOut();

  const journalCount = journalEntries.length;
  const activeDays = stats?.month.activeDays ?? 0;
  const activeGoals = goals.length;
  const unlockedAchievements = achievements?.filter((a) => a.unlocked).length ?? 0;
  const totalAchievements = achievements?.length ?? 0;

  const items: MenuItem[] = [
    {
      key: 'progress',
      label: 'Mi progreso',
      icon: '📊',
      desc:
        activeDays === 0
          ? 'Sin actividad este mes'
          : `${activeDays} ${activeDays === 1 ? 'día' : 'días'} activo este mes`,
      href: '/(tabs)/progress',
    },
    {
      key: 'journal',
      label: 'Mi diario',
      icon: '📔',
      desc: journalCount === 1 ? '1 entrada' : `${journalCount} entradas`,
      href: '/journal',
    },
    {
      key: 'goals',
      label: 'Mis metas',
      icon: '🎯',
      desc:
        activeGoals === 0
          ? 'Crea tu primera meta'
          : `${activeGoals} ${activeGoals === 1 ? 'activa' : 'activas'}`,
      href: '/goals',
    },
    {
      key: 'achievements',
      label: 'Logros',
      icon: '🏆',
      desc: totalAchievements
        ? `${unlockedAchievements} de ${totalAchievements}`
        : null,
      href: '/achievements',
    },
    { key: 'settings', label: 'Configuración', icon: '⚙️', desc: null, href: '/settings' },
    { key: 'help', label: 'Ayuda y soporte', icon: '💬', desc: null },
  ];

  const onHelpPress = () => {
    Alert.alert(
      'Ayuda y soporte',
      'Escríbenos a soporte@miterapia.ai y te respondemos en 24 horas.',
      [{ text: 'Entendido' }]
    );
  };

  const onSignOut = () => {
    Alert.alert(
      'Cerrar sesión',
      '¿Seguro que quieres salir?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Salir',
          style: 'destructive',
          onPress: () => {
            signOut().catch(() => {});
          },
        },
      ]
    );
  };

  const rawName = profile?.name?.trim();
  const email = user?.email ?? '';
  const emailLocal = email.split('@')[0];
  // Card title: use the actual name, else the email's local part. Never
  // fall back to a greeting word — its first letter would contaminate the
  // avatar initial (e.g. the "H" from "Hola").
  const displayName = rawName || emailLocal || 'Tu nombre';
  const initial = (rawName || emailLocal || '·').charAt(0).toUpperCase();
  const planLabel =
    profile?.plan === 'plus'
      ? 'Plan Plus'
      : profile?.plan === 'pro'
        ? 'Plan Pro'
        : 'Plan Free';

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: t.bg }}
      contentContainerStyle={{ paddingBottom: 120 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={{ paddingHorizontal: 24, paddingTop: 70, paddingBottom: 20 }}>
        <Text style={{ fontFamily: fontFamily.mono, fontSize: 11, letterSpacing: 1.2, color: t.textMuted, textTransform: 'uppercase' }}>
          Perfil
        </Text>
      </View>

      {/* identity card */}
      <View style={{ paddingHorizontal: 20 }}>
        <View
          style={[
            styles.card,
            { backgroundColor: t.surface, borderColor: t.border, padding: 22, flexDirection: 'row', alignItems: 'center', gap: 16 },
            shadow,
          ]}
        >
          <LinearGradient
            colors={[t.coral, t.primary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              width: 64,
              height: 64,
              borderRadius: 32,
              alignItems: 'center',
              justifyContent: 'center',
              shadowColor: t.primary,
              shadowOffset: { width: 0, height: 8 },
              shadowOpacity: 0.2,
              shadowRadius: 20,
              elevation: 4,
            }}
          >
            <Text
              style={{
                color: '#fff',
                fontFamily: fontFamily.serifItalicMedium,
                fontSize: 30,
                lineHeight: 32,
                includeFontPadding: false,
              }}
            >
              {initial}
            </Text>
          </LinearGradient>
          <View style={{ flex: 1 }}>
            <Text numberOfLines={1} style={{ fontFamily: fontFamily.serifItalic, fontSize: 22, color: t.text, letterSpacing: -0.4, lineHeight: 24 }}>
              {displayName}
            </Text>
            <Text numberOfLines={1} style={{ fontFamily: fontFamily.sans, fontSize: 12, color: t.textMuted, marginTop: 2 }}>
              {email}
            </Text>
            <View
              style={{
                marginTop: 8,
                alignSelf: 'flex-start',
                flexDirection: 'row',
                alignItems: 'center',
                gap: 6,
                paddingHorizontal: 10,
                paddingVertical: 4,
                borderRadius: 999,
                backgroundColor: t.primaryTint,
              }}
            >
              <Text style={{ fontSize: 10, color: t.primary }}>★</Text>
              <Text style={{ fontFamily: fontFamily.monoMedium, fontSize: 10, letterSpacing: 1, color: t.primary, textTransform: 'uppercase' }}>
                {planLabel}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* upsell */}
      <View style={{ paddingHorizontal: 20, paddingTop: 14 }}>
        <LinearGradient
          colors={[t.primary, '#8A6FB5']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ borderRadius: 22, padding: 20, overflow: 'hidden', position: 'relative' }}
        >
          <View style={{ position: 'absolute', right: -30, top: -30, opacity: 0.95 }}>
            <AuraOrb size={120} intensity={1.2} tone="cream" />
          </View>
          <Text style={{ fontFamily: fontFamily.mono, fontSize: 10, letterSpacing: 1.4, opacity: 0.85, color: '#fff', textTransform: 'uppercase' }}>
            Plus
          </Text>
          <Text style={{ fontFamily: fontFamily.serifItalic, fontSize: 22, color: '#fff', marginTop: 6, letterSpacing: -0.4, lineHeight: 25, maxWidth: 220 }}>
            Lleva tu bienestar más lejos
          </Text>
          <Text style={{ fontFamily: fontFamily.sans, fontSize: 12, opacity: 0.85, marginTop: 6, color: '#fff' }}>
            7 días gratis · $9.99/mes
          </Text>
          <Pressable
            onPress={() => router.push('/paywall')}
            style={{
              marginTop: 14,
              alignSelf: 'flex-start',
              paddingVertical: 8,
              paddingHorizontal: 14,
              borderRadius: 12,
              backgroundColor: '#fff',
            }}
          >
            <Text style={{ fontFamily: fontFamily.sansSemiBold, fontSize: 12, color: t.primary }}>Ver planes</Text>
          </Pressable>
        </LinearGradient>
      </View>

      {/* menu list */}
      <View style={{ paddingHorizontal: 20, paddingTop: 20 }}>
        <View
          style={{
            backgroundColor: t.surface,
            borderRadius: 22,
            borderWidth: 1,
            borderColor: t.border,
            overflow: 'hidden',
          }}
        >
          {items.map((item, i) => (
            <Pressable
              key={item.key}
              onPress={
                item.href
                  ? () => router.push(item.href!)
                  : item.key === 'help'
                    ? onHelpPress
                    : undefined
              }
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 14,
                paddingVertical: 14,
                paddingHorizontal: 18,
                borderBottomWidth: i < items.length - 1 ? 1 : 0,
                borderBottomColor: t.border,
              }}
            >
              <View
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  backgroundColor: t.surfaceSubtle,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text style={{ fontSize: 17 }}>{item.icon}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: fontFamily.sansMedium, fontSize: 14, color: t.text }}>
                  {item.label}
                </Text>
                {item.desc && (
                  <Text style={{ fontFamily: fontFamily.sans, fontSize: 11, color: t.textSubtle, marginTop: 2 }}>
                    {item.desc}
                  </Text>
                )}
              </View>
              <Text style={{ color: t.textSubtle, fontSize: 14 }}>›</Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* crisis mode */}
      <View style={{ paddingHorizontal: 20, paddingTop: 14 }}>
        <Pressable
          onPress={() => router.push('/crisis')}
          style={{
            backgroundColor: t.coralTint,
            borderRadius: 22,
            paddingVertical: 16,
            paddingHorizontal: 18,
            borderWidth: 1,
            borderColor: t.coral + '66',
            flexDirection: 'row',
            alignItems: 'center',
            gap: 14,
          }}
        >
          <View
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: t.coral,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ color: '#fff', fontSize: 16 }}>⚠</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: fontFamily.sansSemiBold, fontSize: 14, color: t.text }}>
              Modo Crisis
            </Text>
            <Text style={{ fontFamily: fontFamily.sans, fontSize: 11, color: t.textMuted, marginTop: 2 }}>
              Recursos de ayuda inmediata
            </Text>
          </View>
          <Text style={{ color: t.textMuted, fontSize: 14 }}>›</Text>
        </Pressable>
      </View>

      <View style={{ paddingHorizontal: 20, paddingTop: 14, alignItems: 'center' }}>
        <Pressable onPress={onSignOut} disabled={signingOut}>
          <Text
            style={{
              fontFamily: fontFamily.sans,
              fontSize: 13,
              color: t.textMuted,
              padding: 10,
              opacity: signingOut ? 0.5 : 1,
            }}
          >
            {signingOut ? 'Cerrando…' : 'Cerrar sesión'}
          </Text>
        </Pressable>
      </View>

      <Text style={{ textAlign: 'center', fontFamily: fontFamily.mono, fontSize: 10, color: t.textSubtle, marginTop: 16, letterSpacing: 0.8 }}>
        MiTerapia AI · v1.0.0
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 28, borderWidth: 1 },
});
