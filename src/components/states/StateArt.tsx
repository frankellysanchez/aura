import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle as SvgCircle, Defs, LinearGradient as SvgLinearGradient, Path, Polyline, Stop } from 'react-native-svg';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { MotiView } from 'moti';

import { AuraOrb } from '@/src/components/AuraOrb';
import { useTheme } from '@/src/theme/ThemeContext';
import { fontFamily } from '@/src/theme/typography';

export type ArtKind =
  | 'book'
  | 'chat'
  | 'chart'
  | 'loader'
  | 'offline'
  | 'error';

export function StateArt({ kind }: { kind: ArtKind }) {
  switch (kind) {
    case 'loader':
      return <LoaderArt />;
    case 'offline':
      return <OfflineArt />;
    case 'error':
      return <ErrorArt />;
    case 'book':
      return <BookArt />;
    case 'chat':
      return <ChatArt />;
    case 'chart':
      return <ChartArt />;
  }
}

function LoaderArt() {
  const { t } = useTheme();
  const outer = useSharedValue(0);
  const inner = useSharedValue(0);

  useEffect(() => {
    outer.value = withRepeat(
      withTiming(360, { duration: 6000, easing: Easing.linear }),
      -1,
      false
    );
    inner.value = withRepeat(
      withTiming(-360, { duration: 4000, easing: Easing.linear }),
      -1,
      false
    );
  }, [outer, inner]);

  const outerStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${outer.value}deg` }],
  }));
  const innerStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${inner.value}deg` }],
  }));

  return (
    <View style={{ width: 140, height: 140, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          {
            borderRadius: 70,
            borderWidth: 1.5,
            borderStyle: 'dashed',
            borderColor: t.primary + '55',
          },
          outerStyle,
        ]}
      />
      <Animated.View
        style={[
          {
            position: 'absolute',
            top: 16,
            left: 16,
            right: 16,
            bottom: 16,
            borderRadius: 54,
            borderWidth: 1.5,
            borderStyle: 'dashed',
            borderColor: t.sage + '55',
          },
          innerStyle,
        ]}
      />
      <AuraOrb size={80} intensity={1.6} />
    </View>
  );
}

function OfflineArt() {
  const { t } = useTheme();
  return (
    <View
      style={{
        width: 110,
        height: 110,
        borderRadius: 55,
        backgroundColor: t.coralTint,
        borderWidth: 1,
        borderColor: t.coral + '33',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Svg width={44} height={44} viewBox="0 0 24 24" fill="none">
        <Path d="M1 1l22 22" stroke={t.coral} strokeWidth={1.6} strokeLinecap="round" />
        <Path
          d="M16.72 11.06A10.94 10.94 0 0 1 19 12.55 M5 12.55a10.94 10.94 0 0 1 5.17-2.39 M10.71 5.05A16 16 0 0 1 22.58 9 M1.42 9a15.91 15.91 0 0 1 4.7-2.88 M8.53 16.11a6 6 0 0 1 6.95 0"
          stroke={t.coral}
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path d="M12 20L12.01 20" stroke={t.coral} strokeWidth={1.6} strokeLinecap="round" />
      </Svg>
    </View>
  );
}

function ErrorArt() {
  return (
    <MotiView
      from={{ opacity: 0.4 }}
      animate={{ opacity: 0.7 }}
      transition={{
        type: 'timing',
        duration: 1500,
        loop: true,
        repeatReverse: true,
      }}
      style={{ opacity: 0.6 }}
    >
      <AuraOrb size={130} intensity={0.8} speed={0.4} />
    </MotiView>
  );
}

function BookArt() {
  const { t, shadow } = useTheme();
  return (
    <View style={{ width: 140, height: 130 }}>
      <View
        style={[
          {
            position: 'absolute',
            top: 8,
            left: 24,
            transform: [{ rotate: '-3deg' }],
            width: 92,
            height: 116,
            borderTopLeftRadius: 4,
            borderTopRightRadius: 14,
            borderBottomRightRadius: 14,
            borderBottomLeftRadius: 4,
            backgroundColor: t.coralTint,
            borderWidth: 1,
            borderColor: t.coral + '33',
            padding: 14,
            paddingTop: 14,
          },
          shadow,
        ]}
      >
        {[80, 95, 70, 90, 60].map((width, i) => (
          <View
            key={i}
            style={{
              height: 4,
              borderRadius: 2,
              marginBottom: 8,
              backgroundColor: t.coral + '33',
              width: `${width}%`,
            }}
          />
        ))}
      </View>
      <View
        style={[
          {
            position: 'absolute',
            top: 30,
            left: 55,
            transform: [{ rotate: '8deg' }],
            width: 32,
            height: 32,
            borderRadius: 16,
            backgroundColor: t.surface,
            borderWidth: 1.5,
            borderColor: t.primary,
            alignItems: 'center',
            justifyContent: 'center',
          },
          shadow,
        ]}
      >
        <Text style={{ color: t.primary, fontSize: 14, fontFamily: fontFamily.sansSemiBold }}>+</Text>
      </View>
    </View>
  );
}

function ChatArt() {
  const { t, shadow } = useTheme();
  return (
    <View style={{ width: 160, height: 130 }}>
      <View
        style={[
          {
            position: 'absolute',
            top: 0,
            left: 0,
            transform: [{ rotate: '-4deg' }],
            backgroundColor: t.surface,
            borderRadius: 18,
            paddingVertical: 12,
            paddingHorizontal: 16,
            borderWidth: 1,
            borderColor: t.border,
            borderStyle: 'dashed',
          },
          shadow,
        ]}
      >
        <Text
          style={{
            fontFamily: fontFamily.sans,
            fontSize: 12,
            color: t.textSubtle,
          }}
        >
          Hola…
        </Text>
      </View>
      <View
        style={{
          position: 'absolute',
          bottom: 10,
          right: 10,
          transform: [{ rotate: '3deg' }],
          backgroundColor: t.primary,
          borderRadius: 18,
          paddingVertical: 12,
          paddingHorizontal: 16,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 4,
          shadowColor: t.primary,
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.27,
          shadowRadius: 18,
          elevation: 4,
        }}
      >
        {[0, 1, 2].map((i) => (
          <MotiView
            key={i}
            from={{ opacity: 0.3 }}
            animate={{ opacity: 1 }}
            transition={{
              type: 'timing',
              duration: 700,
              loop: true,
              repeatReverse: true,
              delay: i * 200,
            }}
            style={{
              width: 5,
              height: 5,
              borderRadius: 2.5,
              backgroundColor: '#fff',
            }}
          />
        ))}
      </View>
    </View>
  );
}

function ChartArt() {
  const { t } = useTheme();
  const gridXs = [20, 40, 60, 80, 100, 120, 140];

  return (
    <View style={{ width: 160, height: 110 }}>
      <Svg width={160} height={110} viewBox="0 0 160 110">
        <Defs>
          <SvgLinearGradient id="emG" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={t.sage} stopOpacity={0.4} />
            <Stop offset="100%" stopColor={t.sage} stopOpacity={0} />
          </SvgLinearGradient>
        </Defs>
        {gridXs.map((x) => (
          <Path
            key={x}
            d={`M ${x} 10 L ${x} 100`}
            stroke={t.border}
            strokeDasharray="2 4"
          />
        ))}
        <Path
          d="M10 70 Q 40 65, 80 60 T 150 50"
          stroke={t.sage}
          strokeWidth={2}
          fill="none"
          strokeDasharray="4 4"
          strokeLinecap="round"
        />
        <SvgCircle cx={10} cy={70} r={4} fill={t.sage} />
        <SvgCircle cx={80} cy={60} r={3} fill={t.sage} opacity={0.5} />
      </Svg>
      <Text
        style={{
          position: 'absolute',
          bottom: -4,
          left: 0,
          right: 0,
          textAlign: 'center',
          fontFamily: fontFamily.mono,
          fontSize: 9,
          letterSpacing: 1,
          color: t.textSubtle,
        }}
      >
        · · ·
      </Text>
    </View>
  );
}
