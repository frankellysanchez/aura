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
 * Aura orb — matte pastel sphere.
 *
 * Port of the user's final reference. Goal: "minimal, elegant, slightly
 * volumetric, no hard reflections, no glossy plastic effect". Accents are
 * small and faint, inset shadow is soft (not aggressive), drop shadow is
 * barely visible.
 *
 * CSS reference:
 *   background:
 *     radial-gradient(circle at 35% 30%, rgba(255,185,170,0.55), transparent 22%),
 *     radial-gradient(circle at 68% 72%, rgba(190,255,220,0.28), transparent 20%),
 *     radial-gradient(circle at 50% 45%, rgba(255,255,255,0.08), transparent 40%),
 *     radial-gradient(circle at center, #9a90b9 0%, #7b729f 58%, #5d5685 100%);
 *   box-shadow:
 *     inset -18px -22px 30px rgba(0,0,0,0.18),
 *     inset 12px 14px 18px rgba(255,255,255,0.10),
 *     0 10px 18px rgba(0,0,0,0.08);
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
  const haloOpacity = useDerivedValue(() => 0.25 + glow.value * 0.2);

  const particleRadius = 5;
  const particleColors = [
    'rgba(255,255,255,0.5)',
    'rgba(255,185,170,0.7)',
    'rgba(170,160,220,0.5)',
    'rgba(190,255,220,0.45)',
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
    const op = useDerivedValue(() => 0.45 + 0.2 * Math.sin(tick.value + i));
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
        {/* Drop shadow — 0 10px 18px rgba(0,0,0,0.08), very subtle */}
        <Circle cx={cx} cy={cy + 10} r={scaledRadius} opacity={0.12}>
          <RadialGradient
            c={vec(cx, cy + 10)}
            r={radius * 1.05}
            colors={['rgba(0,0,0,0.5)', 'transparent']}
            positions={[0.6, 1]}
          />
          <BlurMask blur={14} style="normal" />
        </Circle>

        {/* Soft breathing halo — tonal, not aggressive */}
        <Group>
          <Circle cx={cx} cy={cy} r={haloRadius} opacity={haloOpacity}>
            <RadialGradient
              c={vec(cx, cy)}
              r={radius * 1.5}
              colors={['rgba(154,144,185,0.28)', 'transparent']}
              positions={[0, 0.6]}
            />
            <BlurMask blur={22} style="normal" />
          </Circle>
        </Group>

        {/* 1. Base — radial from center, muted purple */}
        <Circle cx={cx} cy={cy} r={scaledRadius}>
          <RadialGradient
            c={vec(cx, cy)}
            r={radius}
            colors={['#9a90b9', '#7b729f', '#5d5685']}
            positions={[0, 0.58, 1]}
          />
        </Circle>

        {/* 2. Central white matte highlight — 50%/45%, 0.08 → transparent 40% */}
        <Circle cx={cx} cy={cy} r={scaledRadius}>
          <RadialGradient
            c={vec(cx, cy - radius * 0.1)}
            r={radius * 0.8}
            colors={['rgba(255,255,255,0.08)', 'transparent']}
            positions={[0, 1]}
          />
        </Circle>

        {/* 3. Bottom-right faint mint — 68%/72%, 0.28, tight stop at 20% */}
        <Circle cx={cx} cy={cy} r={scaledRadius}>
          <RadialGradient
            c={vec(cx + radius * 0.36, cy + radius * 0.44)}
            r={radius * 0.4}
            colors={['rgba(190,255,220,0.28)', 'transparent']}
            positions={[0, 1]}
          />
        </Circle>

        {/* 4. Top-left peach highlight — 35%/30%, 0.55, tight stop at 22% */}
        <Circle cx={cx} cy={cy} r={scaledRadius}>
          <RadialGradient
            c={vec(cx - radius * 0.3, cy - radius * 0.4)}
            r={radius * 0.42}
            colors={['rgba(255,185,170,0.55)', 'transparent']}
            positions={[0, 1]}
          />
        </Circle>

        {/* 5. Inset top-left soft light — CSS inset 12 14 18 rgba(255,255,255,0.10) */}
        <Circle cx={cx} cy={cy} r={scaledRadius} opacity={0.4}>
          <RadialGradient
            c={vec(cx - radius * 0.55, cy - radius * 0.5)}
            r={radius * 0.7}
            colors={['rgba(255,255,255,0.22)', 'transparent']}
            positions={[0, 0.85]}
          />
        </Circle>

        {/* 6. Inset bottom-right shadow — CSS inset -18 -22 30 rgba(0,0,0,0.18) */}
        <Circle cx={cx} cy={cy} r={scaledRadius} opacity={0.85}>
          <RadialGradient
            c={vec(cx + radius * 0.55, cy + radius * 0.6)}
            r={radius * 1.05}
            colors={['transparent', 'rgba(0,0,0,0.42)']}
            positions={[0.35, 1]}
          />
        </Circle>

        {/* 7. Orbiting particles — kept soft so they don't break the matte finish */}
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
