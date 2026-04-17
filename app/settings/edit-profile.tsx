import React, { useState } from 'react';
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
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';

import { useTheme } from '@/src/theme/ThemeContext';
import { fontFamily } from '@/src/theme/typography';

const PRONOUNS = ['ella', 'él', 'elle', 'prefiero no decir'];

export default function EditProfileScreen() {
  const { t, shadow } = useTheme();
  const router = useRouter();
  const [name, setName] = useState('María González');
  const [age, setAge] = useState('28');
  const [bio, setBio] = useState('Aprendiendo a escucharme.');
  const [pronoun, setPronoun] = useState('ella');

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ flex: 1, backgroundColor: t.bg }}
    >
      <View
        style={[
          styles.topBar,
          { backgroundColor: t.bg, borderBottomColor: t.border },
        ]}
      >
        <Pressable onPress={() => router.back()} hitSlop={10}>
          <Text
            style={{ fontFamily: fontFamily.sans, fontSize: 15, color: t.textMuted }}
          >
            Cancelar
          </Text>
        </Pressable>
        <Text
          style={{
            fontFamily: fontFamily.serifItalic,
            fontSize: 17,
            color: t.text,
          }}
        >
          Editar perfil
        </Text>
        <Pressable onPress={() => router.back()} hitSlop={10}>
          <Text
            style={{
              fontFamily: fontFamily.sansSemiBold,
              fontSize: 15,
              color: t.primary,
            }}
          >
            Guardar
          </Text>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={{ padding: 24, paddingBottom: 40 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* avatar */}
        <View style={{ alignItems: 'center', marginBottom: 28 }}>
          <View style={{ position: 'relative' }}>
            <LinearGradient
              colors={[t.coral, t.primary]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[styles.avatar, shadow]}
            >
              <Text
                style={{
                  color: '#fff',
                  fontFamily: fontFamily.serifItalic,
                  fontSize: 38,
                }}
              >
                M
              </Text>
            </LinearGradient>
            <View
              style={[
                styles.avatarBadge,
                { backgroundColor: t.text, borderColor: t.bg },
              ]}
            >
              <Text style={{ color: t.bg, fontSize: 12 }}>📷</Text>
            </View>
          </View>
          <Pressable style={{ marginTop: 14 }}>
            <Text
              style={{
                fontFamily: fontFamily.sansMedium,
                fontSize: 13,
                color: t.primary,
              }}
            >
              Cambiar foto
            </Text>
          </Pressable>
        </View>

        <Field label="Nombre" value={name} onChange={setName} />
        <Field label="Edad" value={age} onChange={setAge} />
        <Field
          label="Sobre ti"
          value={bio}
          onChange={setBio}
          multiline
          placeholder="Una frase que te describa…"
        />

        <View style={{ marginTop: 28 }}>
          <Text
            style={{
              fontFamily: fontFamily.mono,
              fontSize: 10,
              letterSpacing: 1.4,
              color: t.textSubtle,
              textTransform: 'uppercase',
              marginBottom: 10,
            }}
          >
            Pronombre
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {PRONOUNS.map((p) => {
              const on = p === pronoun;
              return (
                <Pressable
                  key={p}
                  onPress={() => setPronoun(p)}
                  style={{
                    paddingVertical: 10,
                    paddingHorizontal: 16,
                    borderRadius: 999,
                    backgroundColor: on ? t.primaryTint : t.surface,
                    borderWidth: 1.5,
                    borderColor: on ? t.primary : t.border,
                  }}
                >
                  <Text
                    style={{
                      fontFamily: on ? fontFamily.sansSemiBold : fontFamily.sans,
                      fontSize: 13,
                      color: on ? t.primary : t.text,
                    }}
                  >
                    {p}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Field({
  label,
  value,
  onChange,
  multiline,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  multiline?: boolean;
  placeholder?: string;
}) {
  const { t } = useTheme();
  return (
    <View style={{ marginBottom: 18 }}>
      <Text
        style={{
          fontFamily: fontFamily.mono,
          fontSize: 10,
          letterSpacing: 1.4,
          color: t.textSubtle,
          textTransform: 'uppercase',
          marginBottom: 8,
        }}
      >
        {label}
      </Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={t.textSubtle}
        multiline={multiline}
        textAlignVertical={multiline ? 'top' : 'center'}
        style={{
          minHeight: multiline ? 80 : 50,
          paddingHorizontal: 14,
          paddingVertical: multiline ? 12 : 0,
          borderRadius: 12,
          backgroundColor: t.surface,
          borderWidth: 1,
          borderColor: t.border,
          fontFamily: fontFamily.sans,
          fontSize: 15,
          color: t.text,
          lineHeight: multiline ? 22 : undefined,
        }}
      />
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
    borderBottomWidth: 1,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
