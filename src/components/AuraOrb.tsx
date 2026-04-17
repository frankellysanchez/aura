import React, { useMemo } from 'react';
import { View } from 'react-native';
import {
  BlurMask,
  Canvas,
  Circle,
  Group,
  RadialGradient,
  vec,
  useClock,
} from '@shopify/react-native-skia';
import { useDerivedValue } from 'react-native-reanimated';

type Props = {
  size?: number;
  speed?: number;
  intensity?: number;
};

/**
 * Aura orb — "verdadero color" reference.
 *
 * Faithful port of the CSS sphere the user specified. Because Skia has no
 * direct equivalent to CSS `inset box-shadow`, we simulate each inset by
 * drawing an extra RadialGradient inside the sphere from the opposite corner
 * of the CSS offset (a -20px/-25px inset shows up in the bottom-right, so we
 * draw a dark radial centered there).
 *
 * Layer stack (bottom → top):
 *   a. drop-shadow — blurred black circle offset below the sphere
 *   b. outer glow — soft halo around the sphere (breathing)
 *   1. base: radial gradient from center
 *      #9a8fb8 (0%) → #7c73a3 (50%) → #5c568a (100%)
 *   2. central white highlight at 60%/40%, alpha 0.15 → transparent 60%
 *   3. bottom-right mint accent at 70%/75%, alpha 0.4 → transparent 45%
 *   4. top-left peach highlight at 35%/30%, alpha 0.6 → transparent 40%
 *   5. inset top-left white light (simulates `inset 15 15 25 rgba(255,255,255,.15)`)
 *   6. inset bottom-right shadow (simulates `inset -20 -25 40 rgba(0,0,0,.25)`)
 *   7. orbiting particles
 */
export function AuraOrb({ size = 200, speed = 1, intensity = 1 }: Props) {
  const clock = useClock();

  const tick = useDerivedValue(() => clock.value / 1000);
  const breath = useDerivedValue(
    () => 0.5 + 0.5 * Math.sin(tick.value * 0.6 * speed)
  );
  const scale = useDerivedValue(() => 1 + 0.06 * breath.value * intensity);
  const glow = useDerivedValue(() => 0.5 + 0.5 * breath.value);

  const canvasSize = size * 1.8;
  const cx = canvasSize / 2;
  const cy = canvasSize / 2;
  const radius = size / 2;

  const scaledRadius = useDerivedValue(() => radius * scale.value);
  const haloRadius = useDerivedValue(() => radius * 1.5 * scale.value);
  const haloOpacity = useDerivedValue(() => 0.35 + glow.value * 0.25);

  const particleRadius = 6;
  const particleColors = [
    'rgba(255,255,255,0.55)',
    'rgba(255,190,170,0.8)',
    'rgba(180,160,255,0.5)',
    'rgba(180,255,210,0.5)',
  ];
  const particles = useMemo(() => [0, 1, 2, 3], []);
  const particleData = particles.map((i) => {
    const cxP = useDerivedValue(() => {
      const angle = (tick.value * 0.3 + (i * Math.PI) / 2) % (Math.PI * 2);
      const r = size * 0.68 + Math.sin(tick.value * 0.5 + i) * 8;
      return cx + Math.cos(angle) * r;
    });
    const cyP = useDerivedValue(() => {
      const angle = (tick.value * 0.3 + (i * Math.PI) / 2) % (Math.PI * 2);
      const r = size * 0.68 + Math.sin(tick.value * 0.5 + i) * 8;
      return cy + Math.sin(angle) * r;
    });
    const op = useDerivedValue(() => 0.55 + 0.25 * Math.sin(tick.value + i));
    return { cxP, cyP, op, color: particleColors[i] };
  });

  return (
    <View
      style={{
        width: canvasSize,
        height: canvasSize,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Canvas style={{ width: canvasSize, height: canvasSize }}>
        {/* a. drop shadow below — 0 10px 25px rgba(0,0,0,0.15) */}
        <Circle cx={cx} cy={cy + 10} r={scaledRadius} opacity={0.18}>
          <RadialGradient
            c={vec(cx, cy + 10)}
            r={radius * 1.05}
            colors={['rgba(0,0,0,0.6)', 'transparent']}
            positions={[0.6, 1]}
          />
          <BlurMask blur={20} style="normal" />
        </Circle>

        {/* b. outer glow halo — subtle, breathes */}
        <Group>
          <Circle cx={cx} cy={cy} r={haloRadius} opacity={haloOpacity}>
            <RadialGradient
              c={vec(cx, cy)}
              r={radius * 1.5}
              colors={['rgba(154,143,184,0.35)', 'transparent']}
              positions={[0, 0.6]}
            />
            <BlurMask blur={24} style="normal" />
          </Circle>
        </Group>

        {/* 1. base body — radial from center, 3 purple stops */}
        <Circle cx={cx} cy={cy} r={scaledRadius}>
          <RadialGradient
            c={vec(cx, cy)}
            r={radius}
            colors={['#9a8fb8', '#7c73a3', '#5c568a']}
            positions={[0, 0.5, 1]}
          />
        </Circle>

        {/* 2. central white highlight — radial at 60%/40%, 0.15 → transparent */}
        <Circle cx={cx} cy={cy} r={scaledRadius}>
          <RadialGradient
            c={vec(cx + radius * 0.2, cy - radius * 0.2)}
            r={radius * 1.2}
            colors={['rgba(255,255,255,0.15)', 'transparent']}
            positions={[0, 0.6]}
          />
        </Circle>

        {/* 3. bottom-right mint accent — 70%/75%, 0.4 → transparent 45% */}
        <Circle cx={cx} cy={cy} r={scaledRadius}>
          <RadialGradient
            c={vec(cx + radius * 0.4, cy + radius * 0.5)}
            r={radius * 0.9}
            colors={['rgba(180,255,210,0.4)', 'transparent']}
            positions={[0, 0.45]}
          />
        </Circle>

        {/* 4. top-left peach highlight — 35%/30%, 0.6 → transparent 40% */}
        <Circle cx={cx} cy={cy} r={scaledRadius}>
          <RadialGradient
            c={vec(cx - radius * 0.3, cy - radius * 0.4)}
            r={radius * 0.8}
            colors={['rgba(255,190,170,0.6)', 'transparent']}
            positions={[0, 0.4]}
          />
        </Circle>

        {/* 5. inset top-left white light — simulates inset 15 15 25 rgba(255,255,255,0.15) */}
        <Circle cx={cx} cy={cy} r={scaledRadius} opacity={0.55}>
          <RadialGradient
            c={vec(cx - radius * 0.55, cy - radius * 0.55)}
            r={radius * 0.7}
            colors={['rgba(255,255,255,0.35)', 'transparent']}
            positions={[0, 0.8]}
          />
        </Circle>

        {/* 6. inset bottom-right shadow — simulates inset -20 -25 40 rgba(0,0,0,0.25) */}
        <Circle cx={cx} cy={cy} r={scaledRadius} opacity={0.9}>
          <RadialGradient
            c={vec(cx + radius * 0.6, cy + radius * 0.7)}
            r={radius * 1.1}
            colors={['transparent', 'rgba(0,0,0,0.55)']}
            positions={[0.3, 1]}
          />
        </Circle>

        {/* 7. orbiting particles */}
        <Group>
          {particleData.map((p, i) => (
            <Circle
              key={i}
              cx={p.cxP}
              cy={p.cyP}
              r={particleRadius}
              color={p.color}
              opacity={p.op}
            >
              <BlurMask blur={3} style="solid" />
            </Circle>
          ))}
        </Group>
      </Canvas>
    </View>
  );
}
