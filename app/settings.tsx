import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useRouter } from 'expo-router';

import { useTheme, type ThemeMode } from '@/src/theme/ThemeContext';
import { fontFamily } from '@/src/theme/typography';
import { useSignOut } from '@/src/features/auth/useSignOut';
import { useDeleteAccount } from '@/src/features/auth/useDeleteAccount';
import { useProfile } from '@/src/features/profile/useProfile';
import { useUpdateProfile } from '@/src/features/profile/useUpdateProfile';
import { useExportData } from '@/src/features/profile/useExportData';
import {
  cancelDailyReminder,
  requestNotificationPermission,
  scheduleDailyReminder,
  sendTestNotification,
} from '@/src/lib/notifications';
import { setNarrationEnabled, speak } from '@/src/lib/speech';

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
    body: 'MiTerapia cifra tus datos en tránsito y los almacena en servidores privados. Tú decides qué se comparte y con quién.',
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
      { id: 'daily', label: 'Recordatorio diario', toggle: true, initialOn: false, icon: '🔔' },
      { id: 'aura', label: 'Mensajes de Aura', toggle: true, initialOn: true, icon: '💬' },
      { id: 'weekly', label: 'Resumen semanal', sub: 'Domingos', toggle: true, initialOn: false, icon: '📊' },
      { id: 'narration', label: 'Narración por voz', sub: 'Aura lee los ejercicios en voz alta', toggle: true, initialOn: true, icon: '🎙' },
      { id: 'testnotif', label: 'Enviar prueba', sub: 'Llega en unos segundos', icon: '✉' },
    ],
  },
  {
    title: 'Privacidad',
    items: [
      { id: 'biom', label: 'Bloqueo con Face ID', toggle: true, initialOn: true, icon: '🛡' },
      { id: 'data', label: 'Datos y privacidad', icon: '🔐' },
      { id: 'export', label: 'Exportar mis datos', sub: 'Descarga un .json con todo tu contenido', icon: '⤓' },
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
      { id: 'terms', label: 'Términos de uso', icon: '📄' },
      { id: 'privacy', label: 'Política de privacidad', icon: '🔐' },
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
  const { data: profile } = useProfile();
  const { mutateAsync: updateProfile } = useUpdateProfile();
  const { mutateAsync: deleteAccount, isPending: deleting } = useDeleteAccount();
  const { mutateAsync: exportData, isPending: exporting } = useExportData();
  const [deleteOpen, setDeleteOpen] = useState(false);

  const onExport = async () => {
    try {
      await exportData();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'error';
      Alert.alert('No pudimos exportar tus datos', msg);
    }
  };

  const onSendTest = async () => {
    try {
      await sendTestNotification();
      Alert.alert('Prueba enviada', 'La notificación llegará en unos segundos.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'error';
      if (msg === 'permission_denied') {
        Alert.alert(
          'Permiso denegado',
          'Activa las notificaciones de MiTerapia desde Configuración de tu teléfono.'
        );
      } else {
        Alert.alert('No pudimos enviar la prueba', msg);
      }
    }
  };

  // Initial toggle state comes from hardcoded item defaults; the daily
  // reminder is overridden by the profile's real value when it arrives.
  const initialToggles: Record<string, boolean> = useMemo(() => {
    const acc: Record<string, boolean> = {};
    for (const g of GROUPS) {
      for (const it of g.items) {
        if (it.toggle) acc[it.id] = it.initialOn ?? false;
      }
    }
    return acc;
  }, []);
  const [toggles, setToggles] = useState(initialToggles);

  // Sync daily reminder + narration toggles with the profile
  const remindersOn = profile?.reminders_enabled ?? false;
  const reminderHour = profile?.reminder_hour ?? 20;
  const narrationOn = profile?.voice_narration_enabled ?? true;
  useEffect(() => {
    setToggles((prev) =>
      prev.daily === remindersOn && prev.narration === narrationOn
        ? prev
        : { ...prev, daily: remindersOn, narration: narrationOn }
    );
    // Mirror narration into the in-memory speech helper so speak() is
    // silent across the app when the user has it off.
    setNarrationEnabled(narrationOn);
  }, [remindersOn, narrationOn]);

  const onToggleNarration = async () => {
    const next = !narrationOn;
    setNarrationEnabled(next);
    if (next) {
      // Give the user an instant sample so they know what it sounds like.
      speak('Así sonará Aura durante tus ejercicios.');
    }
    try {
      await updateProfile({ voice_narration_enabled: next });
    } catch {
      Alert.alert('Narración', 'No pudimos guardar tu preferencia.');
    }
  };

  const onToggleDaily = async () => {
    const next = !remindersOn;
    if (next) {
      const ok = await requestNotificationPermission();
      if (!ok) {
        Alert.alert(
          'Permiso denegado',
          'Activa las notificaciones de MiTerapia desde Configuración de tu teléfono para recibir recordatorios.'
        );
        return;
      }
      await scheduleDailyReminder(reminderHour);
    } else {
      await cancelDailyReminder();
    }
    try {
      await updateProfile({ reminders_enabled: next });
    } catch (err) {
      Alert.alert('Recordatorios', 'No pudimos guardar tu preferencia.');
      if (next) await cancelDailyReminder();
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <View
        style={[
          styles.topBar,
          { backgroundColor: t.bg, borderBottomColor: t.border },
        ]}
      >
        <Pressable
          onPress={() => router.back()}
          hitSlop={10}
          accessibilityLabel="Volver"
          accessibilityRole="button"
        >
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
                  it.id === 'theme'
                    ? THEME_LABEL[mode]
                    : it.id === 'daily'
                      ? remindersOn
                        ? `Todos los días a las ${String(reminderHour).padStart(2, '0')}:00`
                        : 'Desactivado'
                      : undefined;
                const mock = MOCK_MESSAGES[it.id];
                const onPress =
                  it.id === 'profile'
                    ? () => router.push('/settings/edit-profile')
                    : it.id === 'theme'
                      ? () => setAppearanceOpen(true)
                      : it.id === 'states'
                        ? () => router.push('/states-demo')
                        : it.id === 'export'
                          ? onExport
                          : it.id === 'testnotif'
                            ? onSendTest
                            : it.id === 'terms'
                              ? () => router.push('/legal/terms')
                              : it.id === 'privacy'
                                ? () => router.push('/legal/privacy')
                                : mock
                                  ? () => Alert.alert(mock.title, mock.body, [{ text: 'Ok' }])
                                  : undefined;
                const onToggle =
                  it.id === 'daily'
                    ? onToggleDaily
                    : it.id === 'narration'
                      ? onToggleNarration
                      : () =>
                          setToggles((prev) => ({
                            ...prev,
                            [it.id]: !prev[it.id],
                          }));
                return (
                  <Row
                    key={it.id}
                    item={{ ...it, sub: subOverride ?? it.sub }}
                    isFirst={i === 0}
                    toggleOn={toggles[it.id]}
                    onToggle={onToggle}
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

        <Pressable
          onPress={() => setDeleteOpen(true)}
          style={{
            paddingVertical: 14,
            borderRadius: 16,
            marginTop: 10,
            backgroundColor: 'transparent',
            borderWidth: 1,
            borderColor: t.coral + '55',
            alignItems: 'center',
          }}
        >
          <Text
            style={{
              fontFamily: fontFamily.sansMedium,
              fontSize: 13,
              color: t.coral,
            }}
          >
            Eliminar cuenta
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

      <DeleteAccountSheet
        visible={deleteOpen}
        deleting={deleting}
        onClose={() => setDeleteOpen(false)}
        onConfirm={async () => {
          try {
            await deleteAccount();
            setDeleteOpen(false);
            router.replace('/signin');
          } catch (err) {
            const msg = err instanceof Error ? err.message : 'error';
            Alert.alert('No pudimos eliminar la cuenta', msg);
          }
        }}
      />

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

function DeleteAccountSheet({
  visible,
  deleting,
  onClose,
  onConfirm,
}: {
  visible: boolean;
  deleting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const { t } = useTheme();
  const [typed, setTyped] = useState('');
  const CONFIRM_WORD = 'ELIMINAR';
  const matches = typed.trim().toUpperCase() === CONFIRM_WORD;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.backdrop}
      >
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
                fontSize: 24,
                color: t.text,
                textAlign: 'center',
                marginBottom: 6,
              }}
            >
              Eliminar cuenta
            </Text>
            <Text
              style={{
                fontFamily: fontFamily.sans,
                fontSize: 13,
                color: t.textMuted,
                textAlign: 'center',
                lineHeight: 20,
                marginBottom: 18,
              }}
            >
              Esto borra tu perfil, diario, check-ins, ejercicios y
              conversaciones con Aura de forma permanente. No hay manera
              de recuperarlo.
            </Text>
            <Text
              style={{
                fontFamily: fontFamily.mono,
                fontSize: 10,
                letterSpacing: 1,
                color: t.textSubtle,
                textTransform: 'uppercase',
                marginBottom: 8,
              }}
            >
              Escribe {CONFIRM_WORD} para confirmar
            </Text>
            <TextInput
              value={typed}
              onChangeText={setTyped}
              autoCapitalize="characters"
              autoCorrect={false}
              placeholder={CONFIRM_WORD}
              placeholderTextColor={t.textSubtle}
              style={{
                fontFamily: fontFamily.sansMedium,
                fontSize: 14,
                color: t.text,
                paddingHorizontal: 14,
                paddingVertical: 12,
                borderRadius: 12,
                backgroundColor: t.bgSubtle,
                borderWidth: 1,
                borderColor: t.border,
                marginBottom: 14,
              }}
            />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Pressable
                onPress={onClose}
                disabled={deleting}
                style={{
                  flex: 1,
                  paddingVertical: 14,
                  borderRadius: 14,
                  borderWidth: 1,
                  borderColor: t.border,
                  alignItems: 'center',
                }}
              >
                <Text style={{ color: t.text, fontFamily: fontFamily.sansMedium }}>
                  Cancelar
                </Text>
              </Pressable>
              <Pressable
                onPress={onConfirm}
                disabled={!matches || deleting}
                style={{
                  flex: 1,
                  paddingVertical: 14,
                  borderRadius: 14,
                  backgroundColor: matches ? t.coral : t.surfaceSubtle,
                  alignItems: 'center',
                  opacity: deleting ? 0.6 : 1,
                }}
              >
                <Text
                  style={{
                    color: matches ? '#fff' : t.textMuted,
                    fontFamily: fontFamily.sansSemiBold,
                  }}
                >
                  {deleting ? 'Eliminando…' : 'Eliminar para siempre'}
                </Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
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
