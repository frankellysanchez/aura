import React, { useEffect } from 'react';
import { Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, {
  Circle as SvgCircle,
  Defs,
  LinearGradient as SvgLinearGradient,
  Path,
  Stop,
} from 'react-native-svg';
import { MotiView } from 'moti';

import { AuraOrb } from '@/src/components/AuraOrb';
import { useTheme } from '@/src/theme/ThemeContext';
import { fontFamily } from '@/src/theme/typography';

type Kind = 'conversation' | 'mood' | 'practice';

export function SlideVisual({
  kind,
  offset,
}: {
  kind: Kind;
  offset: number;
}) {
  const { t, shadow } = useTheme();
  const p = (n: number) => n * offset;

  if (kind === 'conversation') {
    return (
      <View style={{ width: 260, height: 260 }}>
        <View
          style={[
            {
              position: 'absolute',
              top: 20 + p(-18),
              left: 20 + p(-10),
              transform: [{ rotate: `${-4 + p(2)}deg` }],
              backgroundColor: t.surface,
              borderRadius: 22,
              paddingVertical: 14,
              paddingHorizontal: 18,
              maxWidth: 180,
            },
            shadow,
          ]}
        >
          <Text
            style={{ fontFamily: fontFamily.sans, fontSize: 14, color: t.text }}
          >
            Me siento un poco ansioso hoy…
          </Text>
        </View>
        <View
          style={{
            position: 'absolute',
            top: 95 + p(12),
            right: 10 + p(15),
            transform: [{ rotate: `${3 + p(-1.5)}deg` }],
            backgroundColor: t.primary,
            borderRadius: 22,
            paddingVertical: 14,
            paddingHorizontal: 18,
            maxWidth: 190,
            shadowColor: t.primary,
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.27,
            shadowRadius: 24,
            elevation: 4,
          }}
        >
          <Text
            style={{ fontFamily: fontFamily.sans, fontSize: 14, color: '#fff' }}
          >
            Estoy aquí. ¿Qué está pasando?
          </Text>
        </View>
        <View
          style={[
            {
              position: 'absolute',
              bottom: 10 + p(-8),
              left: 30 + p(8),
              transform: [{ rotate: `${-2 + p(1)}deg` }],
              backgroundColor: t.surface,
              borderRadius: 22,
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
              from={{ opacity: 0.3 }}
              animate={{ opacity: 1 }}
              transition={{
                loop: true,
                repeatReverse: true,
                type: 'timing',
                duration: 700,
                delay: i * 200,
              }}
              style={{
                width: 6,
                height: 6,
                borderRadius: 3,
                backgroundColor: t.sage,
              }}
            />
          ))}
        </View>
      </View>
    );
  }

  if (kind === 'mood') {
    return (
      <View style={{ width: 280, height: 260 }}>
        <View style={{ position: 'absolute', top: 30 + p(-6) }}>
          <Svg width={280} height={200} viewBox="0 0 280 200">
            <Defs>
              <SvgLinearGradient id="moodG" x1="0" y1="0" x2="1" y2="0">
                <Stop offset="0%" stopColor={t.sage} />
                <Stop offset="50%" stopColor={t.primary} />
                <Stop offset="100%" stopColor={t.coral} />
              </SvgLinearGradient>
              <SvgLinearGradient id="moodFill" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0%" stopColor={t.primary} stopOpacity={0.3} />
                <Stop offset="100%" stopColor={t.primary} stopOpacity={0} />
              </SvgLinearGradient>
            </Defs>
            <Path
              d="M0 140 C 40 100, 70 160, 110 110 S 180 60, 220 80 S 270 40, 280 50 L 280 200 L 0 200 Z"
              fill="url(#moodFill)"
            />
            <Path
              d="M0 140 C 40 100, 70 160, 110 110 S 180 60, 220 80 S 270 40, 280 50"
              stroke="url(#moodG)"
              strokeWidth={3}
              fill="none"
              strokeLinecap="round"
            />
            {[
              [40, 124],
              [110, 110],
              [180, 78],
              [250, 55],
            ].map(([cx, cy], i) => (
              <SvgCircle
                key={i}
                cx={cx}
                cy={cy}
                r={5}
                fill={t.surface}
                stroke={t.primary}
                strokeWidth={2.5}
              />
            ))}
          </Svg>
        </View>
        <View
          style={[
            {
              position: 'absolute',
              bottom: 10 + p(10),
              left: 20 + p(8),
              backgroundColor: t.surface,
              borderRadius: 16,
              paddingVertical: 10,
              paddingHorizontal: 14,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 10,
              transform: [{ rotate: `${-3 + p(1)}deg` }],
            },
            shadow,
          ]}
        >
          <Text style={{ fontSize: 22 }}>🙂</Text>
          <View>
            <Text
              style={{
                fontFamily: fontFamily.sans,
                fontSize: 11,
                color: t.textMuted,
                letterSpacing: 0.5,
              }}
            >
              ESTA SEMANA
            </Text>
            <Text
              style={{
                fontFamily: fontFamily.serifItalic,
                fontSize: 20,
                color: t.text,
                lineHeight: 20,
              }}
            >
              7.2
            </Text>
          </View>
        </View>
      </View>
    );
  }

  // practice
  return (
    <View style={{ width: 260, height: 260, alignItems: 'center', justifyContent: 'center' }}>
      <RotatingRing size={180} color={t.primary + '55'} durationMs={25000} direction="cw" />
      <RotatingRing size={140} color={t.sage + '77'} durationMs={18000} direction="ccw" />
      <View style={{ transform: [{ translateY: p(4) }] }}>
        <AuraOrb size={100} intensity={1.6} />
      </View>
      <View
        style={[
          {
            position: 'absolute',
            bottom: 0,
            left: 10 + p(6),
            backgroundColor: t.surface,
            borderRadius: 16,
            paddingVertical: 10,
            paddingHorizontal: 14,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
            transform: [{ rotate: `${-2 + p(0.8)}deg` }],
          },
          shadow,
        ]}
      >
        <View
          style={{
            width: 32,
            height: 32,
            borderRadius: 10,
            backgroundColor: t.sageTint,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ fontSize: 14, color: t.sage }}>🌬</Text>
        </View>
        <View>
          <Text
            style={{
              fontFamily: fontFamily.sansSemiBold,
              fontSize: 13,
              color: t.text,
            }}
          >
            Respiración 4-7-8
          </Text>
          <Text
            style={{ fontFamily: fontFamily.sans, fontSize: 11, color: t.textMuted }}
          >
            5 min · Principiante
          </Text>
        </View>
      </View>
    </View>
  );
}

/**
 * Dashed ring that rotates continuously. Uses Reanimated's withRepeat so the
 * animation runs on the UI thread and doesn't block during scroll.
 */
function RotatingRing({
  size,
  color,
  durationMs,
  direction,
}: {
  size: number;
  color: string;
  durationMs: number;
  direction: 'cw' | 'ccw';
}) {
  const rot = useSharedValue(0);

  useEffect(() => {
    const target = direction === 'cw' ? 360 : -360;
    rot.value = withRepeat(
      withTiming(target, { duration: durationMs, easing: Easing.linear }),
      -1,
      false
    );
  }, [rot, durationMs, direction]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rot.value}deg` }],
  }));

  return (
    <Animated.View
      style={[
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: 1.5,
          borderColor: color,
          borderStyle: 'dashed',
          position: 'absolute',
        },
        animatedStyle,
      ]}
    />
  );
}
