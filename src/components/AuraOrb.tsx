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
 * Aura orb — volumetric sphere rendered with a single 7-stop radial gradient.
 *
 * The gradient is centered at (32%, 28%) of the sphere so the sphere reads as
 * lit from the upper-left. Stops go from a near-white highlight to a deep
 * purple shadow edge, giving a 3D ball look with no extra accent blobs.
 *
 * Outer glow + an inner dark ring simulate the CSS `box-shadow: inset ...`
 * that the prototype uses. Particles orbit around the sphere.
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
  const haloRadius = useDerivedValue(() => radius * 1.6 * scale.value);
  const haloOpacity = useDerivedValue(() => 0.5 + glow.value * 0.5);

  // Light source at CSS 32%, 28% → pixel offset from sphere center
  const lightOffsetX = -radius * 0.36;
  const lightOffsetY = -radius * 0.44;
  // Farthest corner from the light point ≈ 0.99 of the sphere diameter
  const gradientRadius = radius * 1.98;

  const particleRadius = 6;
  const particles = useMemo(() => [0, 1, 2, 3], []);
  const particleData = particles.map((i) => {
    const cxP = useDerivedValue(() => {
      const angle = (tick.value * 0.3 + (i * Math.PI) / 2) % (Math.PI * 2);
      const r = size * 0.65 + Math.sin(tick.value * 0.5 + i) * 8;
      return cx + Math.cos(angle) * r;
    });
    const cyP = useDerivedValue(() => {
      const angle = (tick.value * 0.3 + (i * Math.PI) / 2) % (Math.PI * 2);
      const r = size * 0.65 + Math.sin(tick.value * 0.5 + i) * 8;
      return cy + Math.sin(angle) * r;
    });
    const op = useDerivedValue(() => 0.4 + 0.3 * Math.sin(tick.value + i));
    return { cxP, cyP, op, color: i % 2 === 0 ? '#c9a3e8' : '#f5e8f7' };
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
        {/* Outer glow — 0 0 40px rgba(167,136,218,0.4) */}
        <Group>
          <Circle cx={cx} cy={cy} r={haloRadius} opacity={haloOpacity}>
            <RadialGradient
              c={vec(cx, cy)}
              r={radius * 1.6}
              colors={['rgba(167,136,218,0.4)', 'transparent']}
              positions={[0, 0.6]}
            />
            <BlurMask blur={30} style="normal" />
          </Circle>
        </Group>

        {/* Main sphere — 7-stop radial gradient from light source */}
        <Circle cx={cx} cy={cy} r={scaledRadius}>
          <RadialGradient
            c={vec(cx + lightOffsetX, cy + lightOffsetY)}
            r={gradientRadius}
            colors={[
              '#f5e8f7', //  0%  highlight (almost white)
              '#e4c7f0', // 12%
              '#c9a3e8', // 28%
              '#a788da', // 48%  base color
              '#8168c4', // 68%
              '#5a4592', // 85%
              '#3d2d6b', // 100% deep shadow edge
            ]}
            positions={[0, 0.12, 0.28, 0.48, 0.68, 0.85, 1]}
          />
        </Circle>

        {/* Inset shadow — darkens the bottom-right edge slightly
            Simulates: inset -8px -12px 30px rgba(60,30,100,0.4) */}
        <Circle cx={cx} cy={cy} r={scaledRadius} opacity={0.35}>
          <RadialGradient
            c={vec(cx + radius * 0.25, cy + radius * 0.35)}
            r={radius * 1.1}
            colors={['transparent', 'transparent', 'rgba(60,30,100,0.55)']}
            positions={[0, 0.55, 1]}
          />
        </Circle>

        {/* Floating particles around the sphere */}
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
