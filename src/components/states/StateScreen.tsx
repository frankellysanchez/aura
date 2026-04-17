import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/src/components/Button';
import { StateArt, type ArtKind } from './StateArt';
import { useTheme } from '@/src/theme/ThemeContext';
import { fontFamily } from '@/src/theme/typography';

export type StateKind =
  | 'empty-journal'
  | 'empty-chat'
  | 'empty-progress'
  | 'loading'
  | 'offline'
  | 'error-aura';

type StateConfig = {
  eyebrow: string;
  title: string;
  body: string;
  cta?: string;
  art: ArtKind;
};

const STATES: Record<StateKind, StateConfig> = {
  'empty-journal': {
    eyebrow: 'Diario vacío',
    title: 'Aún no hay\nentradas',
    body:
      'Cuando escribas tu primera reflexión, aparecerá aquí. Empieza con algo pequeño.',
    cta: 'Escribir primera entrada',
    art: 'book',
  },
  'empty-chat': {
    eyebrow: 'Sin conversaciones',
    title: 'Aura te está\nesperando',
    body:
      'Empieza una conversación cuando quieras. Aura escucha sin juzgar.',
    cta: 'Saludar a Aura',
    art: 'chat',
  },
  'empty-progress': {
    eyebrow: 'Sin datos aún',
    title: 'Tu historia\napenas empieza',
    body:
      'Después de unos días registrando tu mood, verás patrones interesantes aquí.',
    cta: 'Registrar hoy',
    art: 'chart',
  },
  loading: {
    eyebrow: 'Un momento',
    title: 'Aura está\npensando',
    body: 'Procesando lo que dijiste con cuidado.',
    art: 'loader',
  },
  offline: {
    eyebrow: 'Sin conexión',
    title: 'No hay internet\nahora mismo',
    body:
      'Tu diario y ejercicios offline siguen disponibles. Aura volverá cuando reconectes.',
    cta: 'Reintentar',
    art: 'offline',
  },
  'error-aura': {
    eyebrow: 'Aura no disponible',
    title: 'Algo se nos\ncomplicó',
    body:
      'Aura no responde en este momento. Mientras tanto, hay otras herramientas listas para ti.',
    cta: 'Ver ejercicios',
    art: 'error',
  },
};

type Props = {
  kind: StateKind;
  /** Override the default CTA handler. Leave undefined to hide the button. */
  onAction?: () => void;
};

/**
 * Reusable empty / loading / offline / error screen.
 * Pass `kind` to pick the pre-configured copy + art, and optionally `onAction`
 * to wire the CTA button. If `onAction` is not provided the button is hidden.
 */
export function StateScreen({ kind, onAction }: Props) {
  const { t } = useTheme();
  const s = STATES[kind];
  const accent =
    kind === 'offline' || kind === 'error-aura' ? t.coral : t.primary;

  return (
    <View style={[styles.root, { backgroundColor: t.bg }]}>
      <StateArt kind={s.art} />

      <Text
        style={{
          fontFamily: fontFamily.mono,
          fontSize: 11,
          letterSpacing: 1.4,
          color: accent,
          textTransform: 'uppercase',
          marginTop: 36,
          marginBottom: 12,
        }}
      >
        {s.eyebrow}
      </Text>
      <Text
        style={{
          fontFamily: fontFamily.serifItalic,
          fontSize: 32,
          lineHeight: 35,
          letterSpacing: -0.8,
          color: t.text,
          textAlign: 'center',
        }}
      >
        {s.title}
      </Text>
      <Text
        style={{
          fontFamily: fontFamily.sans,
          fontSize: 14,
          lineHeight: 22,
          color: t.textMuted,
          marginTop: 14,
          maxWidth: 280,
          textAlign: 'center',
        }}
      >
        {s.body}
      </Text>

      {s.cta && onAction && (
        <View style={styles.cta}>
          <Button onPress={onAction}>{s.cta}</Button>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    paddingVertical: 60,
  },
  cta: {
    marginTop: 28,
    width: '100%',
    maxWidth: 320,
  },
});
