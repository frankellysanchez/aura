import React, { useMemo } from 'react';
import { View } from 'react-native';
import {
  BlurMask,
  Canvas,
  Circle,
  Group,
  LinearGradient,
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
 * Aura orb — pastel volumetric sphere.
 *
 * Layer stack (bottom → top), mirrors the CSS reference:
 *   1. Soft outer glow (rgba(189,176,255,0.12), blur 24)
 *   2. Base body: linear gradient at 145° through
 *      #cabcf4 → #b9afd9 → #bfc7d8 → #bcc9c3
 *   3. Bottom-right mint accent (radial at 72%/78%)
 *   4. Top-left warm highlight: cream → pink (radial at 36%/28%)
 *   5. Inset top rim (white 0.28 alpha) — the `inset 0 1px 1px` in CSS
 *   6. Subtle bottom shading for 3D depth (not present in the CSS ref but
 *      needed once the sphere breathes — keeps it from looking flat when
 *      scaled up)
 *   7. Particles in the palette's accent colors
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
  const haloOpacity = useDerivedValue(() => 0.55 + glow.value * 0.45);

  // 145° linear gradient direction (CSS convention: 0° = up, clockwise).
  // Vector = (sin(145°), -cos(145°)) ≈ (0.574, 0.819)
  const half = radius * 1.05; // extend slightly beyond the circle so the last stop hits the edge
  const gradStart = {
    x: cx - 0.574 * half,
    y: cy - 0.819 * half,
  };
  const gradEnd = {
    x: cx + 0.574 * half,
    y: cy + 0.819 * half,
  };

  // Particles — palette taken from the CSS reference dots
  const particleRadius = 7;
  const particleColors = ['rgba(255,255,255,0.6)', 'rgba(255,220,205,0.9)', 'rgba(180,160,255,0.55)', 'rgba(200,220,255,0.5)'];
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
        {/* 1. Soft outer glow — matches box-shadow 0 0 24px rgba(189,176,255,0.12) */}
        <Group>
          <Circle cx={cx} cy={cy} r={haloRadius} opacity={haloOpacity}>
            <RadialGradient
              c={vec(cx, cy)}
              r={radius * 1.6}
              colors={['rgba(189,176,255,0.18)', 'transparent']}
              positions={[0, 0.6]}
            />
            <BlurMask blur={26} style="normal" />
          </Circle>
        </Group>

        {/* 2. Base body — 145° linear gradient, 4 stops */}
        <Circle cx={cx} cy={cy} r={scaledRadius}>
          <LinearGradient
            start={vec(gradStart.x, gradStart.y)}
            end={vec(gradEnd.x, gradEnd.y)}
            colors={['#cabcf4', '#b9afd9', '#bfc7d8', '#bcc9c3']}
            positions={[0.08, 0.42, 0.72, 1.0]}
          />
        </Circle>

        {/* 3. Bottom-right mint accent — radial-gradient at 72%/78% */}
        <Circle cx={cx} cy={cy} r={scaledRadius}>
          <RadialGradient
            c={vec(cx + radius * 0.44, cy + radius * 0.56)}
            r={radius * 0.85}
            colors={['rgba(207,255,225,0.32)', 'rgba(207,255,225,0)']}
            positions={[0, 1]}
          />
        </Circle>

        {/* 4. Top-left warm highlight — radial-gradient at 36%/28%
              0% cream (92%) → 14% pink (72%) → 30% transparent */}
        <Circle cx={cx} cy={cy} r={scaledRadius}>
          <RadialGradient
            c={vec(cx - radius * 0.28, cy - radius * 0.44)}
            r={radius * 0.9}
            colors={[
              'rgba(255,236,225,0.92)',
              'rgba(245,212,221,0.72)',
              'rgba(245,212,221,0)',
            ]}
            positions={[0, 0.2, 0.5]}
          />
        </Circle>

        {/* 5. Inset top rim — the CSS `inset 0 1px 1px rgba(255,255,255,0.28)` */}
        <Circle cx={cx} cy={cy} r={scaledRadius} opacity={0.28}>
          <RadialGradient
            c={vec(cx, cy - radius * 0.92)}
            r={radius * 0.35}
            colors={['rgba(255,255,255,1)', 'transparent']}
            positions={[0, 1]}
          />
        </Circle>

        {/* 6. Very subtle bottom shade — keeps the 3D feel when the sphere
              breathes at larger intensities. Kept much lighter than the
              previous deep-purple orb to preserve the pastel palette. */}
        <Circle cx={cx} cy={cy} r={scaledRadius} opacity={0.12}>
          <RadialGradient
            c={vec(cx, cy + radius * 0.85)}
            r={radius * 0.75}
            colors={['rgba(40,30,70,0.5)', 'transparent']}
            positions={[0, 1]}
          />
        </Circle>

        {/* 7. Particles */}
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
