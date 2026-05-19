import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Animated, {
  useAnimatedKeyboard,
  useAnimatedStyle,
} from 'react-native-reanimated';
import { MotiView } from 'moti';
import { useRouter } from 'expo-router';

import { AuraOrb } from '@/src/components/AuraOrb';
import { useTheme } from '@/src/theme/ThemeContext';
import { fontFamily } from '@/src/theme/typography';
import { useActiveConversation } from '@/src/features/chat/useActiveConversation';
import { useMessages, type Message } from '@/src/features/chat/useMessages';
import { useSendMessageToAura } from '@/src/features/chat/useSendMessageToAura';
import { useVoiceInput } from '@/src/lib/voice-input';

const CHIPS = ['Probar un ejercicio', 'Me siento mejor', 'Necesito ayuda'];

function formatTime(iso: string): string {
  return new Intl.DateTimeFormat('es-DO', {
    timeZone: 'America/Santo_Domingo',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(iso));
}

export default function ChatScreen() {
  const { t, shadow } = useTheme();
  const router = useRouter();
  const { data: activeConv } = useActiveConversation();
  const conversationId = activeConv?.id;
  const { data: remoteMessages = [] } = useMessages(conversationId);
  const { mutateAsync: sendMessage, isPending: sending } = useSendMessageToAura();

  // Optimistic messages: show the user's message + a "typing" placeholder
  // immediately without waiting for the edge function to come back.
  const [pendingUser, setPendingUser] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const scrollRef = useRef<ScrollView>(null);
  const voice = useVoiceInput();

  // Keep the input field in sync with the live dictation transcript so
  // the user can see what's being recognised and edit it before hitting
  // send.
  useEffect(() => {
    if (voice.transcript) setInput(voice.transcript);
  }, [voice.transcript]);

  useEffect(() => {
    if (voice.error === 'permission_denied') {
      Alert.alert(
        'Micrófono bloqueado',
        'Activa el permiso de micrófono de MiTerapia desde Configuración de tu teléfono para dictar mensajes.'
      );
    }
  }, [voice.error]);

  const onMicPress = () => {
    if (voice.listening) voice.stop();
    else voice.start();
  };

  // Live keyboard height from reanimated. Drive the tab-bar clearance
  // directly off the keyboard frame so the input rides 1:1 with the OS
  // animation instead of fighting it with a withTiming step.
  //   h = 0     → paddingBottom = 120 (clear the tab bar)
  //   h = 60+   → paddingBottom = 12  (input rests on the keyboard)
  // Anything between interpolates smoothly during the rise/fall.
  const keyboard = useAnimatedKeyboard();
  const inputWrapStyle = useAnimatedStyle(() => {
    const h = keyboard.height.value;
    const factor = Math.min(1, h / 60);
    return { paddingBottom: 120 - factor * 108 };
  });

  // Merge server messages with the optimistic user one (if still in flight)
  const displayMessages = useMemo(() => {
    if (!pendingUser) return remoteMessages;
    return [
      ...remoteMessages,
      {
        id: 'pending',
        conversation_id: conversationId ?? '',
        role: 'user' as const,
        content: pendingUser,
        created_at: new Date().toISOString(),
      },
    ];
  }, [remoteMessages, pendingUser, conversationId]);

  useEffect(() => {
    const id = setTimeout(
      () => scrollRef.current?.scrollToEnd({ animated: true }),
      50
    );
    return () => clearTimeout(id);
  }, [displayMessages.length, sending]);

  // Re-anchor the conversation to the bottom every time the keyboard comes
  // up. Without this the ScrollView keeps its previous scroll offset while
  // its visible height shrinks, so the last message ends up hidden behind
  // the chips + input.
  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', () => {
      scrollRef.current?.scrollToEnd({ animated: true });
    });
    return () => show.remove();
  }, []);

  async function sendText(text: string) {
    const trimmed = text.trim();
    if (!trimmed || sending) return;
    // Make sure the mic is off before firing — if the user tapped Send
    // while still dictating, we don't want the recogniser running
    // alongside the outgoing message.
    if (voice.listening) voice.stop();
    setInput('');
    setPendingUser(trimmed);
    try {
      const result = await sendMessage({ content: trimmed, conversationId });
      // Crisis pre-screener fired server-side. Offer Crisis Mode without
      // auto-navigating — the user keeps control in case of a false positive.
      if (result.crisis) {
        Alert.alert(
          'Estoy contigo',
          'Parece que estás pasando por algo muy difícil. En el Modo Crisis tienes líneas de ayuda disponibles 24 horas.',
          [
            { text: 'Seguir aquí', style: 'cancel' },
            {
              text: 'Abrir Modo Crisis',
              style: 'default',
              onPress: () => router.push('/crisis'),
            },
          ],
          { cancelable: true }
        );
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'aura_error';
      if (message === 'consent_required') {
        router.replace('/consent');
        return;
      }
      if (message === 'quota_exceeded') {
        // Free user hit the monthly cap. Surface the paywall directly —
        // the only path forward is upgrade or wait for the reset.
        Alert.alert(
          'Alcanzaste tus mensajes del mes',
          'Los usuarios Plus tienen más conversaciones mensuales con Aura. Actualiza para seguir hablando hoy.',
          [
            { text: 'Ahora no', style: 'cancel' },
            {
              text: 'Ver Plus',
              style: 'default',
              onPress: () => router.push('/paywall'),
            },
          ],
          { cancelable: true }
        );
        return;
      }
      if (message === 'invalid_token' || message === 'missing_token') {
        Alert.alert(
          'Tu sesión expiró',
          'Por seguridad, vuelve a iniciar sesión para seguir hablando con Aura.',
          [
            {
              text: 'Iniciar sesión',
              style: 'default',
              onPress: () => router.replace('/signin'),
            },
          ],
          { cancelable: false }
        );
        return;
      }
      const friendly =
        message === 'rate_limited'
          ? 'Vas muy rápido. Dale un respiro a Aura y vuelve a intentar en un momento.'
          : message === 'aura_unavailable'
            ? 'Aura no responde en este momento. Intenta de nuevo.'
            : message === 'message_too_long'
              ? 'Tu mensaje es muy largo. Intenta acortarlo.'
              : message === 'empty_message'
                ? 'Escribe algo antes de enviar.'
                : message === 'server_misconfigured'
                  ? 'Aura tiene un problema de configuración. El equipo ya fue notificado.'
                  : message === 'conversation_failed'
                    ? 'No pudimos guardar tu conversación. Intenta de nuevo.'
                    : 'No pudimos enviar el mensaje. Revisa tu conexión.';
      Alert.alert('Aura', friendly);
    } finally {
      setPendingUser(null);
    }
  }

  function send() {
    sendText(input);
  }

  const showIntro = !sending && !pendingUser && displayMessages.length === 0;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ flex: 1, backgroundColor: t.bg }}
    >
      {/* header */}
      <View
        style={[
          styles.header,
          { borderBottomColor: t.border, backgroundColor: t.bg },
        ]}
      >
        <View style={{ flexShrink: 0 }}>
          <AuraOrb size={32} intensity={0.8} speed={0.8} />
        </View>
        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontFamily: fontFamily.serifItalic,
              fontSize: 18,
              letterSpacing: -0.3,
              color: t.text,
              lineHeight: 20,
            }}
          >
            Aura
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 2 }}>
            <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: t.sage }} />
            <Text
              style={{ fontFamily: fontFamily.sans, fontSize: 11, color: t.sage }}
            >
              disponible
            </Text>
          </View>
          <Text
            style={{
              fontFamily: fontFamily.mono,
              fontSize: 9,
              letterSpacing: 0.8,
              color: t.textSubtle,
              marginTop: 3,
              textTransform: 'uppercase',
            }}
            numberOfLines={1}
          >
            No reemplaza atención profesional
          </Text>
        </View>
      </View>

      {/* messages */}
      <ScrollView
        ref={scrollRef}
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 20, gap: 10 }}
      >
        <View style={styles.dateChip}>
          <Text
            style={{
              fontFamily: fontFamily.mono,
              fontSize: 10,
              letterSpacing: 1,
              color: t.textSubtle,
              textTransform: 'uppercase',
              paddingHorizontal: 12,
              paddingVertical: 4,
              borderRadius: 8,
              backgroundColor: t.surfaceSubtle,
              alignSelf: 'center',
            }}
          >
            Conversación con Aura
          </Text>
        </View>

        {showIntro && <IntroBubble />}

        {displayMessages.map((m: Message) => {
          const isUser = m.role === 'user';
          return (
            <MotiView
              key={m.id}
              from={{ opacity: 0, translateY: 6 }}
              animate={{ opacity: 1, translateY: 0 }}
              transition={{ type: 'timing', duration: 400 }}
              style={{
                alignSelf: isUser ? 'flex-end' : 'flex-start',
                maxWidth: '78%',
              }}
            >
              <View
                style={[
                  {
                    backgroundColor: isUser ? t.primary : t.surface,
                    borderRadius: 22,
                    borderBottomRightRadius: isUser ? 6 : 22,
                    borderBottomLeftRadius: isUser ? 22 : 6,
                    paddingVertical: 12,
                    paddingHorizontal: 16,
                    borderWidth: isUser ? 0 : 1,
                    borderColor: t.border,
                  },
                  isUser
                    ? {
                        shadowColor: t.primary,
                        shadowOffset: { width: 0, height: 8 },
                        shadowOpacity: 0.2,
                        shadowRadius: 20,
                        elevation: 3,
                      }
                    : shadow,
                ]}
              >
                <Text
                  style={{
                    fontFamily: fontFamily.sans,
                    fontSize: 14.5,
                    lineHeight: 20,
                    color: isUser ? '#fff' : t.text,
                  }}
                >
                  {m.content}
                </Text>
              </View>
              <Text
                style={{
                  fontFamily: fontFamily.mono,
                  fontSize: 9,
                  color: t.textSubtle,
                  marginTop: 4,
                  textAlign: isUser ? 'right' : 'left',
                  paddingHorizontal: 4,
                }}
              >
                {formatTime(m.created_at)}
              </Text>
            </MotiView>
          );
        })}

        {sending && (
          <MotiView
            from={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{ alignSelf: 'flex-start' }}
          >
            <View
              style={[
                {
                  backgroundColor: t.surface,
                  borderWidth: 1,
                  borderColor: t.border,
                  borderRadius: 22,
                  borderBottomLeftRadius: 6,
                  paddingVertical: 14,
                  paddingHorizontal: 18,
                  flexDirection: 'row',
                  gap: 4,
                  alignItems: 'center',
                },
                shadow,
              ]}
            >
              {[0, 1, 2].map((i) => (
                <MotiView
                  key={i}
                  from={{ translateY: 0, opacity: 0.4 }}
                  animate={{ translateY: -5, opacity: 1 }}
                  transition={{
                    type: 'timing',
                    duration: 600,
                    delay: i * 150,
                    loop: true,
                    repeatReverse: true,
                  }}
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: 3.5,
                    backgroundColor: t.primary,
                  }}
                />
              ))}
            </View>
            <Text
              style={{
                fontFamily: fontFamily.sans,
                fontSize: 11,
                color: t.textSubtle,
                marginTop: 6,
                fontStyle: 'italic',
              }}
            >
              Aura está escribiendo…
            </Text>
          </MotiView>
        )}
      </ScrollView>

      {/* suggested chips — scrollable row above the input */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsRow}
        style={{ flexGrow: 0, flexShrink: 0 }}
      >
        {CHIPS.map((c, i) => (
          <Pressable
            key={c}
            onPress={() => sendText(c)}
            style={[
              styles.chip,
              {
                backgroundColor: t.surface,
                borderColor: t.borderStrong,
                marginRight: i < CHIPS.length - 1 ? 8 : 0,
              },
            ]}
          >
            <Text
              style={{
                fontFamily: fontFamily.sans,
                fontSize: 12,
                color: t.text,
              }}
            >
              {c}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* input */}
      <Animated.View
        style={[
          { paddingHorizontal: 16, paddingTop: 8 },
          inputWrapStyle,
        ]}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'flex-end',
            gap: 8,
            backgroundColor: t.surface,
            borderWidth: 1,
            borderColor: t.border,
            borderRadius: 22,
            paddingVertical: 6,
            paddingLeft: 16,
            paddingRight: 6,
          }}
        >
          <TextInput
            value={input}
            onChangeText={setInput}
            placeholder={
              voice.listening ? 'Escuchando…' : 'Escribe a Aura…'
            }
            placeholderTextColor={t.textSubtle}
            multiline
            textAlignVertical="top"
            editable={!voice.listening}
            style={{
              flex: 1,
              fontFamily: fontFamily.sans,
              fontSize: 14,
              color: t.text,
              minHeight: 40,
              maxHeight: 120,
              paddingTop: Platform.OS === 'android' ? 8 : 11,
              paddingBottom: Platform.OS === 'android' ? 8 : 11,
            }}
          />
          {voice.available && (
            <Pressable
              onPress={onMicPress}
              disabled={sending}
              accessibilityLabel={
                voice.listening ? 'Detener grabación' : 'Dictar mensaje'
              }
              accessibilityRole="button"
              style={{
                width: 44,
                height: 44,
                borderRadius: 22,
                backgroundColor: voice.listening ? t.coral : t.surfaceSubtle,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {voice.listening ? (
                <MotiView
                  from={{ scale: 1 }}
                  animate={{ scale: 1.15 }}
                  transition={{
                    type: 'timing',
                    duration: 600,
                    loop: true,
                    repeatReverse: true,
                  }}
                  style={{
                    width: 12,
                    height: 12,
                    borderRadius: 3,
                    backgroundColor: '#fff',
                  }}
                />
              ) : (
                <Text style={{ fontSize: 18, color: t.textMuted }}>🎙</Text>
              )}
            </Pressable>
          )}
          <Pressable
            onPress={send}
            disabled={sending || !input.trim()}
            accessibilityLabel="Enviar mensaje a Aura"
            accessibilityRole="button"
            style={{
              width: 44,
              height: 44,
              borderRadius: 22,
              backgroundColor: input.trim() && !sending ? t.primary : t.surfaceSubtle,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ color: input.trim() && !sending ? '#fff' : t.textMuted, fontSize: 16 }}>➤</Text>
          </Pressable>
        </View>
      </Animated.View>
    </KeyboardAvoidingView>
  );
}

function IntroBubble() {
  const { t, shadow } = useTheme();
  return (
    <View
      style={[
        {
          alignSelf: 'flex-start',
          maxWidth: '78%',
          backgroundColor: t.surface,
          borderRadius: 22,
          borderBottomLeftRadius: 6,
          paddingVertical: 12,
          paddingHorizontal: 16,
          borderWidth: 1,
          borderColor: t.border,
        },
        shadow,
      ]}
    >
      <Text
        style={{
          fontFamily: fontFamily.sans,
          fontSize: 14.5,
          lineHeight: 20,
          color: t.text,
        }}
      >
        Hola. Estoy aquí para acompañarte cuando quieras hablar. ¿Cómo ha ido tu
        día?
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingTop: 40,
    paddingBottom: 8,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderBottomWidth: 1,
    zIndex: 3,
  },
  dateChip: {
    alignSelf: 'center',
    marginBottom: 4,
  },
  chipsRow: {
    paddingHorizontal: 20,
    paddingBottom: 8,
    alignItems: 'center',
  },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
  },
});
