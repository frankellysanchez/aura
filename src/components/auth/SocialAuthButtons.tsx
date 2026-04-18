import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { useTheme } from '@/src/theme/ThemeContext';
import { fontFamily } from '@/src/theme/typography';

type Props = {
  onGoogle?: () => void;
  onApple?: () => void;
  loading?: boolean;
};

/** Divider "o continúa con" + Google + Apple buttons (shared by signin & signup). */
export function SocialAuthButtons({ onGoogle, onApple, loading }: Props) {
  const { t } = useTheme();
  // Apple button is iOS-only per App Store Review Guideline 4.8 — only
  // required on iOS when other third-party sign-in options exist, and
  // silently unavailable on Android anyway.
  const showApple = Platform.OS === 'ios';
  return (
    <>
      <View style={styles.divider}>
        <View style={[styles.line, { backgroundColor: t.border }]} />
        <Text
          style={{ fontFamily: fontFamily.sans, fontSize: 12, color: t.textSubtle }}
        >
          o continúa con
        </Text>
        <View style={[styles.line, { backgroundColor: t.border }]} />
      </View>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Pressable
          onPress={onGoogle}
          disabled={loading}
          accessibilityLabel="Continuar con Google"
          style={[
            styles.socialBtn,
            { backgroundColor: t.surface, borderColor: t.border },
            loading && { opacity: 0.6 },
          ]}
        >
          <GoogleLogo />
          <Text style={[styles.socialLabel, { color: t.text }]}>Google</Text>
        </Pressable>
        {showApple && (
          <Pressable
            onPress={onApple}
            disabled={loading}
            accessibilityLabel="Continuar con Apple"
            style={[
              styles.socialBtn,
              { backgroundColor: t.surface, borderColor: t.border },
              loading && { opacity: 0.6 },
            ]}
          >
            <AppleLogo fill={t.text} />
            <Text style={[styles.socialLabel, { color: t.text }]}>Apple</Text>
          </Pressable>
        )}
      </View>
    </>
  );
}

function GoogleLogo() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24">
      <Path fill="#4285F4" d="M23 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.2c-.3 1.5-1.1 2.7-2.3 3.5v2.9h3.8c2.2-2 3.4-5 3.4-8.6z" />
      <Path fill="#34A853" d="M12 23c3 0 5.6-1 7.5-2.7l-3.7-2.9c-1 .7-2.3 1.1-3.8 1.1-2.9 0-5.4-2-6.3-4.6H1.9v2.9C3.8 20.5 7.6 23 12 23z" />
      <Path fill="#FBBC04" d="M5.7 13.8c-.2-.7-.4-1.4-.4-2.2s.1-1.5.4-2.2V6.5H1.9C1.1 8.1.6 10 .6 12s.4 3.9 1.3 5.5l3.8-2.9z" />
      <Path fill="#EA4335" d="M12 5.2c1.6 0 3.1.6 4.2 1.6l3.3-3.2C17.6 1.8 15 1 12 1 7.6 1 3.8 3.5 1.9 7.1l3.8 2.9C6.6 7.3 9.1 5.2 12 5.2z" />
    </Svg>
  );
}

function AppleLogo({ fill }: { fill: string }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill={fill}>
      <Path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
    </Svg>
  );
}

const styles = StyleSheet.create({
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 28,
    marginBottom: 18,
  },
  line: { flex: 1, height: 1 },
  socialBtn: {
    flex: 1,
    height: 54,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  socialLabel: {
    fontFamily: fontFamily.sansMedium,
    fontSize: 14,
  },
});
