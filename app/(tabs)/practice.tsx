import React, { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';

import { AuraOrb } from '@/src/components/AuraOrb';
import { useTheme } from '@/src/theme/ThemeContext';
import { fontFamily } from '@/src/theme/typography';
import { useProfile } from '@/src/features/profile/useProfile';

type Tone = 'primary' | 'sage' | 'coral';
type Exercise = {
  slug: string;
  title: string;
  cat: string;
  time: number;
  level: string;
  tone: Tone;
  icon: string;
  /** Plus-only. Free users see a lock and tap routes to /paywall. */
  plus?: boolean;
};

const EXERCISES: Exercise[] = [
  // Free — base catalog
  { slug: '4-7-8',         title: 'Respiración 4-7-8',      cat: 'Respiración',   time: 5,  level: 'Principiante', tone: 'sage',    icon: '🌬' },
  { slug: 'body-scan',     title: 'Body Scan',              cat: 'Meditación',    time: 12, level: 'Intermedio',   tone: 'primary', icon: '⊙' },
  { slug: 'gratitude',     title: 'Gratitud diaria',        cat: 'Journaling',    time: 8,  level: 'Principiante', tone: 'coral',   icon: '♥' },
  { slug: 'cbt-thoughts',  title: 'Pensamientos negativos', cat: 'CBT',           time: 15, level: 'Avanzado',     tone: 'primary', icon: '◈' },
  { slug: 'sleep-relax',   title: 'Relajación para dormir', cat: 'Sueño',         time: 18, level: 'Principiante', tone: 'sage',    icon: '☾' },
  { slug: '5-4-3-2-1',     title: 'Anclaje 5-4-3-2-1',      cat: 'Ansiedad',      time: 4,  level: 'Principiante', tone: 'coral',   icon: '⚓' },
  { slug: 'safe-place',    title: 'Lugar seguro',           cat: 'Visualización', time: 10, level: 'Principiante', tone: 'sage',    icon: '✦' },
  { slug: 'rain-emotions', title: 'RAIN — emociones',       cat: 'CBT',           time: 10, level: 'Intermedio',   tone: 'primary', icon: '☂' },

  // Plus exclusivos
  { slug: 'coherence',       title: 'Coherencia cardíaca',  cat: 'Respiración',   time: 15, level: 'Intermedio',   tone: 'sage',    icon: '♡', plus: true },
  { slug: 'self-compassion', title: 'Compasión hacia ti',   cat: 'Meditación',    time: 18, level: 'Intermedio',   tone: 'coral',   icon: '✿', plus: true },
  { slug: 'socratic',        title: 'Diálogo socrático',    cat: 'CBT',           time: 20, level: 'Avanzado',     tone: 'primary', icon: '❖', plus: true },
  { slug: 'best-self',       title: 'Mejor versión de ti',  cat: 'Visualización', time: 15, level: 'Intermedio',   tone: 'primary', icon: '☼', plus: true },
];

const FILTERS = ['Todos', 'Respiración', 'Meditación', 'CBT', 'Sueño', 'Ansiedad', 'Visualización'];

export default function PracticeScreen() {
  const { t } = useTheme();
  const router = useRouter();
  const [filter, setFilter] = useState('Todos');
  const [q, setQ] = useState('');
  const { data: profile } = useProfile();
  const isPlus = profile?.plan === 'plus' || profile?.plan === 'pro';

  const toneC: Record<Tone, string> = { primary: t.primary, sage: t.sage, coral: t.coral };
  const toneT: Record<Tone, string> = { primary: t.primaryTint, sage: t.sageTint, coral: t.coralTint };

  const onPickExercise = (e: Exercise) => {
    if (e.plus && !isPlus) {
      router.push('/paywall');
      return;
    }
    router.push({ pathname: '/exercise/[id]', params: { id: e.slug } });
  };

  const filtered = EXERCISES.filter(
    (e) => (filter === 'Todos' || e.cat === filter) && e.title.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: t.bg }}
      contentContainerStyle={{ paddingBottom: 120 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={{ paddingHorizontal: 24, paddingTop: 70, paddingBottom: 20 }}>
        <Text style={{ fontFamily: fontFamily.mono, fontSize: 11, letterSpacing: 1.2, color: t.textMuted, textTransform: 'uppercase' }}>
          Práctica
        </Text>
        <Text style={{ fontFamily: fontFamily.serifItalic, fontSize: 34, letterSpacing: -0.8, lineHeight: 37, color: t.text, marginTop: 8 }}>
          Ejercicios
        </Text>
        <Text style={{ fontFamily: fontFamily.sans, fontSize: 14, color: t.textMuted, marginTop: 6 }}>
          Herramientas guiadas para cada momento
        </Text>

        <View
          style={{
            marginTop: 18,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
            backgroundColor: t.surface,
            borderWidth: 1,
            borderColor: t.border,
            borderRadius: 16,
            paddingHorizontal: 16,
            height: 48,
          }}
        >
          <Text style={{ color: t.textMuted, fontSize: 14 }}>🔍</Text>
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder="Buscar ejercicio…"
            placeholderTextColor={t.textSubtle}
            style={{ flex: 1, fontFamily: fontFamily.sans, fontSize: 14, color: t.text }}
          />
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 18, gap: 8 }}
      >
        {FILTERS.map((f) => {
          const active = f === filter;
          return (
            <Pressable
              key={f}
              onPress={() => setFilter(f)}
              style={{
                paddingVertical: 8,
                paddingHorizontal: 16,
                borderRadius: 999,
                backgroundColor: active ? t.text : t.surface,
                borderWidth: 1,
                borderColor: active ? t.text : t.borderStrong,
              }}
            >
              <Text
                style={{
                  fontFamily: active ? fontFamily.sansSemiBold : fontFamily.sans,
                  fontSize: 13,
                  color: active ? t.bg : t.textMuted,
                }}
              >
                {f}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* feature card */}
      <View style={{ paddingHorizontal: 20, paddingBottom: 16 }}>
        <LinearGradient
          colors={['#7E8F7A', '#566450']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ borderRadius: 28, padding: 22, overflow: 'hidden' }}
        >
          <View style={{ position: 'absolute', right: -30, bottom: -30, opacity: 0.95 }}>
            <AuraOrb size={140} intensity={1.3} />
          </View>
          <Text style={{ fontFamily: fontFamily.mono, fontSize: 10, letterSpacing: 1.4, opacity: 0.8, color: '#fff', textTransform: 'uppercase' }}>
            Destacado hoy
          </Text>
          <Text style={{ fontFamily: fontFamily.serifItalic, fontSize: 26, lineHeight: 29, letterSpacing: -0.5, marginTop: 10, color: '#fff', maxWidth: 200 }}>
            Un minuto para ti
          </Text>
          <Text style={{ fontFamily: fontFamily.sans, fontSize: 13, opacity: 0.85, marginTop: 8, color: '#fff', maxWidth: 200 }}>
            Respira con Aura. 60 segundos de calma.
          </Text>
          <Pressable
            onPress={() =>
              router.push({
                pathname: '/exercise/play',
                params: { id: '4-7-8', cycles: '3' },
              })
            }
            style={{
              marginTop: 18,
              paddingVertical: 10,
              paddingHorizontal: 18,
              borderRadius: 14,
              backgroundColor: '#fff',
              alignSelf: 'flex-start',
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <Text style={{ fontFamily: fontFamily.sansSemiBold, fontSize: 13, color: t.primary }}>Empezar ahora ▶</Text>
          </Pressable>
        </LinearGradient>
      </View>

      {filtered.length === 0 ? (
        <View style={{ paddingHorizontal: 40, paddingVertical: 48, alignItems: 'center' }}>
          <Text style={{ fontSize: 40, marginBottom: 16 }}>🔍</Text>
          <Text
            style={{
              fontFamily: fontFamily.serifItalic,
              fontSize: 20,
              color: t.text,
              textAlign: 'center',
              marginBottom: 6,
            }}
          >
            Nada por aquí
          </Text>
          <Text
            style={{
              fontFamily: fontFamily.sans,
              fontSize: 13,
              color: t.textMuted,
              textAlign: 'center',
              lineHeight: 20,
            }}
          >
            Prueba con otra búsqueda o quita el filtro para ver todos los ejercicios.
          </Text>
          {(q || filter !== 'Todos') && (
            <Pressable
              onPress={() => { setQ(''); setFilter('Todos'); }}
              style={{ marginTop: 20, paddingHorizontal: 18, paddingVertical: 10, borderRadius: 999, backgroundColor: t.primary }}
            >
              <Text style={{ fontFamily: fontFamily.sansSemiBold, fontSize: 13, color: '#fff' }}>
                Limpiar filtros
              </Text>
            </Pressable>
          )}
        </View>
      ) : (
      <View style={{ paddingHorizontal: 20, flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        {filtered.map((e) => {
          const locked = !!e.plus && !isPlus;
          return (
            <Pressable
              key={e.slug}
              onPress={() => onPickExercise(e)}
              accessibilityLabel={
                locked
                  ? `${e.title} — exclusivo Plus, abre la pantalla de suscripción`
                  : e.title
              }
              style={{
                width: '48%',
                backgroundColor: t.surface,
                borderRadius: 22,
                padding: 16,
                borderWidth: 1,
                borderColor: locked ? t.primary + '55' : t.border,
                gap: 12,
              }}
            >
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <View
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 14,
                    backgroundColor: toneT[e.tone],
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Text style={{ fontSize: 20, color: toneC[e.tone] }}>{e.icon}</Text>
                </View>
                {e.plus && (
                  <View
                    style={{
                      paddingHorizontal: 8,
                      paddingVertical: 3,
                      borderRadius: 999,
                      backgroundColor: locked ? t.primary : t.primaryTint,
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 4,
                    }}
                  >
                    <Text style={{ fontSize: 10, color: locked ? '#fff' : t.primary }}>
                      {locked ? '🔒' : '✓'}
                    </Text>
                    <Text
                      style={{
                        fontFamily: fontFamily.mono,
                        fontSize: 9,
                        letterSpacing: 0.8,
                        color: locked ? '#fff' : t.primary,
                        textTransform: 'uppercase',
                      }}
                    >
                      Plus
                    </Text>
                  </View>
                )}
              </View>
              <View>
                <Text style={{ fontFamily: fontFamily.mono, fontSize: 9, letterSpacing: 1, color: toneC[e.tone], textTransform: 'uppercase' }}>
                  {e.cat}
                </Text>
                <Text style={{ fontFamily: fontFamily.serifItalic, fontSize: 17, color: t.text, letterSpacing: -0.2, lineHeight: 20, marginTop: 4 }}>
                  {e.title}
                </Text>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 'auto' }}>
                <Text style={{ fontFamily: fontFamily.sans, fontSize: 11, color: t.textMuted }}>⏱ {e.time} min</Text>
                <View style={{ width: 3, height: 3, borderRadius: 1.5, backgroundColor: t.textSubtle }} />
                <Text style={{ fontFamily: fontFamily.sans, fontSize: 11, color: t.textMuted }}>{e.level}</Text>
              </View>
            </Pressable>
          );
        })}
      </View>
      )}
    </ScrollView>
  );
}
