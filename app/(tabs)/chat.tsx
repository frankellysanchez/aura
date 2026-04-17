import React, { useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { MotiView } from 'moti';

import { AuraOrb } from '@/src/components/AuraOrb';
import { useTheme } from '@/src/theme/ThemeContext';
import { fontFamily } from '@/src/theme/typography';

type Message = { from: 'aura' | 'user'; text: string; time: string };

const INITIAL: Message[] = [
  { from: 'aura', text: 'Hola Frankelly. ¿Cómo ha ido tu día?', time: '10:24' },
  { from: 'user', text: 'Me he sentido un poco ansioso desde la mañana', time: '10:25' },
  {
    from: 'aura',
    text:
      'Gracias por compartirlo. ¿Puedes contarme qué fue lo primero que notaste? A veces el cuerpo sabe antes que la mente.',
    time: '10:25',
  },
  { from: 'user', text: 'Creo que fue al abrir el email del trabajo', time: '10:26' },
];

const CHIPS = ['Probar un ejercicio', 'Me siento mejor', 'Necesito ayuda'];

export default function ChatScreen() {
  const { t, shadow } = useTheme();
  const [messages, setMessages] = useState<Message[]>(INITIAL);
  const [typing, setTyping] = useState(true);
  const [input, setInput] = useState('');
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    const id = setTimeout(() => {
      setTyping(false);
      setMessages((m) => [
        ...m,
        {
          from: 'aura',
          text:
            'Eso tiene mucho sentido. El trabajo puede activar una respuesta de alerta sin que nos demos cuenta. ¿Quieres que probemos un ejercicio corto para bajar esa tensión?',
          time: '10:26',
        },
      ]);
    }, 1800);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollToEnd({ animated: true });
  }, [messages, typing]);

  function sendText(text: string) {
    const trimmed = text.trim();
    if (!trimmed) return;
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    setMessages((m) => [...m, { from: 'user', text: trimmed, time }]);
    setInput('');
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      // Simple mock response selection so chips feel responsive
      const mockResponse = trimmed.toLowerCase().includes('ejercicio')
        ? 'Perfecto. Empecemos con una respiración 4-7-8 corta. Te va a acompañar.'
        : trimmed.toLowerCase().includes('mejor')
          ? 'Me alegra escucharlo. ¿Qué fue lo que más te ayudó hoy?'
          : trimmed.toLowerCase().includes('ayuda')
            ? 'Estoy aquí. Cuéntame qué está pasando — sin prisa.'
            : 'Te escucho. Cuéntame más.';
      setMessages((m) => [...m, { from: 'aura', text: mockResponse, time }]);
    }, 1400);
  }

  function send() {
    sendText(input);
  }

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
          <AuraOrb size={40} intensity={0.8} speed={0.8} />
        </View>
        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontFamily: fontFamily.serifItalic,
              fontSize: 20,
              letterSpacing: -0.3,
              color: t.text,
            }}
          >
            Aura
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 3 }}>
            <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: t.sage }} />
            <Text
              style={{ fontFamily: fontFamily.sans, fontSize: 11, color: t.sage }}
            >
              disponible
            </Text>
          </View>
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
            Hoy · 10:24
          </Text>
        </View>

        {messages.map((m, i) => {
          const isUser = m.from === 'user';
          return (
            <MotiView
              key={i}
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
                  {m.text}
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
                {m.time}
              </Text>
            </MotiView>
          );
        })}

        {typing && (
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
      <View style={{ paddingHorizontal: 16, paddingBottom: 100, paddingTop: 8 }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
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
            onSubmitEditing={send}
            placeholder="Escribe a Aura…"
            placeholderTextColor={t.textSubtle}
            style={{
              flex: 1,
              fontFamily: fontFamily.sans,
              fontSize: 14,
              color: t.text,
              height: 40,
            }}
          />
          <Pressable
            onPress={send}
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: input.trim() ? t.primary : t.surfaceSubtle,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ color: input.trim() ? '#fff' : t.textMuted, fontSize: 16 }}>➤</Text>
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingTop: 60,
    paddingBottom: 14,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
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
