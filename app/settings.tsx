import React, { useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useRouter } from 'expo-router';

import { useTheme, type ThemeMode } from '@/src/theme/ThemeContext';
import { fontFamily } from '@/src/theme/typography';
import { useSignOut } from '@/src/features/auth/useSignOut';

/**
 * Item-level mock handlers. Each shows a short toast-style Alert so the tap
 * has feedback while the backend isn't wired yet.
 */
const MOCK_MESSAGES: Record<string, { title: string; body: string }> = {
  email: {
    title: 'Correo electrónico',
    body: 'Pronto podrás cambiar tu correo desde aquí. Por ahora usa tu email original para iniciar sesión.',
  },
  pw: {
    title: 'Cambiar contraseña',
    body: 'Te enviaremos un enlace seguro a tu correo para que crees una nueva contraseña.',
  },
  data: {
    title: 'Datos y privacidad',
    body: 'MiTerapia cifra tus datos de extremo a extremo. Tú decides qué se comparte y con quién.',
  },
  export: {
    title: 'Exportar mis datos',
    body: 'Recibirás un correo con un .zip de tus entradas, check-ins y conversaciones.',
  },
  lang: {
    title: 'Idioma',
    body: 'Muy pronto podrás elegir entre Español, English y Português.',
  },
  voice: {
    title: 'Voz de Aura',
    body: 'Cálida · Directa · Suave · Mezcla. Por ahora, Aura se expresa en tono cálido.',
  },
  help: {
    title: 'Centro de ayuda',
    body: 'Se abrirá help.miterapia.ai en tu navegador cuando conectemos los links reales.',
  },
  feedback: {
    title: 'Enviar comentarios',
    body: 'Aura lee cada comentario. Gracias por ayudarnos a crecer.',
  },
  tos: {
    title: 'Términos y privacidad',
    body: 'Link a miterapia.ai/terms y miterapia.ai/privacy cuando estén publicados.',
  },
};

type Item = {
  id: string;
  label: string;
  sub?: string;
  icon: string;
  toggle?: boolean;
  initialOn?: boolean;
};
type Group = { title: string; items: Item[] };

const GROUPS: Group[] = [
  {
    title: 'Cuenta',
    items: [
      { id: 'profile', label: 'Editar perfil', sub: 'María, 28 años', icon: '👤' },
      { id: 'email', label: 'Correo electrónico', sub: 'maria@email.com', icon: '✉' },
      { id: 'pw', label: 'Cambiar contraseña', icon: '🔒' },
    ],
  },
  {
    title: 'Notificaciones',
    items: [
      { id: 'daily', label: 'Recordatorio diario', sub: '21:00', toggle: true, initialOn: true, icon: '🔔' },
      { id: 'aura', label: 'Mensajes de Aura', toggle: true, initialOn: true, icon: '💬' },
      { id: 'weekly', label: 'Resumen semanal', sub: 'Domingos', toggle: true, initialOn: false, icon: '📊' },
    ],
  },
  {
    title: 'Privacidad',
    items: [
      { id: 'biom', label: 'Bloqueo con Face ID', toggle: true, initialOn: true, icon: '🛡' },
      { id: 'data', label: 'Datos y privacidad', icon: '🔐' },
      { id: 'export', label: 'Exportar mis datos', icon: '⤓' },
    ],
  },
  {
    title: 'Preferencias',
    items: [
      { id: 'lang', label: 'Idioma', sub: 'Español', icon: '🌐' },
      { id: 'theme', label: 'Apariencia', sub: 'Sistema', icon: '☾' },
      { id: 'voice', label: 'Voz de Aura', sub: 'Cálida', icon: '🎙' },
    ],
  },
  {
    title: 'Soporte',
    items: [
      { id: 'help', label: 'Centro de ayuda', icon: '?' },
      { id: 'feedback', label: 'Enviar comentarios', icon: '💌' },
      { id: 'tos', label: 'Términos y privacidad', icon: '📄' },
      { id: 'states', label: 'Vista previa de estados', sub: 'Preview de empty/loading/error', icon: '◇' },
    ],
  },
];

const THEME_LABEL: Record<ThemeMode, string> = {
  system: 'Sistema',
  light: 'Claro',
  dark: 'Oscuro',
};

export default function SettingsScreen() {
  const { t, mode, setMode } = useTheme();
  const router = useRouter();
  const [appearanceOpen, setAppearanceOpen] = useState(false);
  const { signOut } = useSignOut();

  // Build toggles state from initial values once
  const initialToggles: Record<string, boolean> = {};
  for (const g of GROUPS) {
    for (const it of g.items) {
      if (it.toggle) initialToggles[it.id] = it.initialOn ?? false;
    }
  }
  const [toggles, setToggles] = useState(initialToggles);

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <View
        style={[
          styles.topBar,
          { backgroundColor: t.bg, borderBottomColor: t.border },
        ]}
      >
        <Pressable onPress={() => router.back()} hitSlop={10}>
          <Text style={{ color: t.text, fontSize: 20 }}>‹</Text>
        </Pressable>
        <Text
          style={{
            fontFamily: fontFamily.serifItalic,
            fontSize: 22,
            color: t.text,
          }}
        >
          Configuración
        </Text>
        <View style={{ width: 20 }} />
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {GROUPS.map((g) => (
          <View key={g.title} style={{ marginBottom: 28 }}>
            <Text
              style={{
                fontFamily: fontFamily.mono,
                fontSize: 10,
                letterSpacing: 1.4,
                color: t.textSubtle,
                textTransform: 'uppercase',
                paddingHorizontal: 4,
                paddingBottom: 10,
              }}
            >
              {g.title}
            </Text>
            <View
              style={{
                backgroundColor: t.surface,
                borderRadius: 18,
                borderWidth: 1,
                borderColor: t.border,
                overflow: 'hidden',
              }}
            >
              {g.items.map((it, i) => {
                const subOverride =
                  it.id === 'theme' ? THEME_LABEL[mode] : undefined;
                const mock = MOCK_MESSAGES[it.id];
                const onPress =
                  it.id === 'profile'
                    ? () => router.push('/settings/edit-profile')
                    : it.id === 'theme'
                      ? () => setAppearanceOpen(true)
                      : it.id === 'states'
                        ? () => router.push('/states-demo')
                        : mock
                          ? () => Alert.alert(mock.title, mock.body, [{ text: 'Ok' }])
                          : undefined;
                return (
                  <Row
                    key={it.id}
                    item={{ ...it, sub: subOverride ?? it.sub }}
                    isFirst={i === 0}
                    toggleOn={toggles[it.id]}
                    onToggle={() =>
                      setToggles((prev) => ({ ...prev, [it.id]: !prev[it.id] }))
                    }
                    onPress={onPress}
                  />
                );
              })}
            </View>
          </View>
        ))}

        <Pressable
          onPress={() =>
            Alert.alert(
              'Cerrar sesión',
              '¿Seguro que quieres cerrar sesión? Tus datos siguen guardados.',
              [
                { text: 'Cancelar', style: 'cancel' },
                {
                  text: 'Cerrar sesión',
                  style: 'destructive',
                  onPress: async () => {
                    await signOut();
                    router.replace('/signin');
                  },
                },
              ]
            )
          }
          style={{
            paddingVertical: 14,
            borderRadius: 16,
            marginTop: 12,
            backgroundColor: t.surface,
            borderWidth: 1,
            borderColor: t.border,
            alignItems: 'center',
          }}
        >
          <Text
            style={{
              fontFamily: fontFamily.sansMedium,
              fontSize: 14,
              color: t.coral,
            }}
          >
            Cerrar sesión
          </Text>
        </Pressable>

        <Text
          style={{
            marginTop: 30,
            textAlign: 'center',
            fontFamily: fontFamily.mono,
            fontSize: 10,
            letterSpacing: 1.2,
            color: t.textSubtle,
          }}
        >
          MiTerapia · v2.4.1
        </Text>
      </ScrollView>

      <AppearanceSheet
        visible={appearanceOpen}
        current={mode}
        onSelect={(m) => {
          setMode(m);
          setAppearanceOpen(false);
        }}
        onClose={() => setAppearanceOpen(false)}
      />
    </View>
  );
}

function AppearanceSheet({
  visible,
  current,
  onSelect,
  onClose,
}: {
  visible: boolean;
  current: ThemeMode;
  onSelect: (m: ThemeMode) => void;
  onClose: () => void;
}) {
  const { t } = useTheme();
  const options: { mode: ThemeMode; label: string; sub: string; icon: string }[] = [
    { mode: 'system', label: 'Sistema', sub: 'Sigue el ajuste de tu teléfono', icon: '⚙' },
    { mode: 'light', label: 'Claro', sub: 'Fondo crema cálido', icon: '☀' },
    { mode: 'dark', label: 'Oscuro', sub: 'Fondo violeta profundo', icon: '☾' },
  ];

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable
          style={[
            styles.sheet,
            { backgroundColor: t.surface, borderColor: t.border },
          ]}
          onPress={(e) => e.stopPropagation()}
        >
          <View style={styles.sheetHandle} />
          <Text
            style={{
              fontFamily: fontFamily.serifItalic,
              fontSize: 22,
              color: t.text,
              textAlign: 'center',
              marginBottom: 4,
            }}
          >
            Apariencia
          </Text>
          <Text
            style={{
              fontFamily: fontFamily.sans,
              fontSize: 13,
              color: t.textMuted,
              textAlign: 'center',
              marginBottom: 18,
            }}
          >
            Elige cómo se ve MiTerapia
          </Text>

          {options.map((opt) => {
            const on = current === opt.mode;
            return (
              <Pressable
                key={opt.mode}
                onPress={() => onSelect(opt.mode)}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 14,
                  padding: 16,
                  borderRadius: 16,
                  backgroundColor: on ? t.primaryTint : 'transparent',
                  borderWidth: 1.5,
                  borderColor: on ? t.primary : t.border,
                  marginBottom: 8,
                }}
              >
                <View
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 10,
                    backgroundColor: t.bgSubtle,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Text style={{ fontSize: 16, color: t.text }}>{opt.icon}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      fontFamily: fontFamily.sansSemiBold,
                      fontSize: 15,
                      color: on ? t.primary : t.text,
                    }}
                  >
                    {opt.label}
                  </Text>
                  <Text
                    style={{
                      fontFamily: fontFamily.sans,
                      fontSize: 12,
                      color: t.textMuted,
                      marginTop: 2,
                    }}
                  >
                    {opt.sub}
                  </Text>
                </View>
                <View
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: 11,
                    borderWidth: 2,
                    borderColor: on ? t.primary : t.borderStrong,
                    backgroundColor: on ? t.primary : 'transparent',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {on && (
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
              </Pressable>
            );
          })}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function Row({
  item,
  isFirst,
  toggleOn,
  onToggle,
  onPress,
}: {
  item: Item;
  isFirst: boolean;
  toggleOn: boolean;
  onToggle: () => void;
  onPress?: () => void;
}) {
  const { t } = useTheme();
  return (
    <Pressable
      onPress={item.toggle ? onToggle : onPress}
      style={[
        styles.row,
        !isFirst && { borderTopWidth: 1, borderTopColor: t.border },
      ]}
    >
      <View
        style={{
          width: 32,
          height: 32,
          borderRadius: 9,
          backgroundColor: t.bgSubtle,
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <Text style={{ fontSize: 14, color: t.textMuted }}>{item.icon}</Text>
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text
          style={{ fontFamily: fontFamily.sans, fontSize: 14, color: t.text }}
        >
          {item.label}
        </Text>
        {item.sub && (
          <Text
            style={{
              fontFamily: fontFamily.sans,
              fontSize: 12,
              color: t.textMuted,
              marginTop: 2,
            }}
          >
            {item.sub}
          </Text>
        )}
      </View>
      {item.toggle ? (
        <Toggle value={toggleOn} />
      ) : (
        <Text style={{ color: t.textSubtle, fontSize: 14 }}>›</Text>
      )}
    </Pressable>
  );
}

function Toggle({ value }: { value: boolean }) {
  const { t } = useTheme();
  const progress = useSharedValue(value ? 1 : 0);
  progress.value = withTiming(value ? 1 : 0, { duration: 200 });

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: progress.value * 18 }],
  }));
  const trackStyle = useAnimatedStyle(() => ({
    backgroundColor:
      progress.value > 0.5 ? t.primary : t.borderStrong,
  }));

  return (
    <Animated.View style={[styles.track, trackStyle]}>
      <Animated.View style={[styles.thumb, thumbStyle]} />
    </Animated.View>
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
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  track: {
    width: 42,
    height: 24,
    borderRadius: 12,
    padding: 2,
    justifyContent: 'center',
  },
  thumb: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 3,
    elevation: 2,
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingTop: 12,
    paddingHorizontal: 20,
    paddingBottom: 36,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
  },
  sheetHandle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(0,0,0,0.15)',
    marginBottom: 16,
  },
});
