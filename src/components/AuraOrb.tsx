import React, { useMemo } from 'react';
import { View } from 'react-native';
import {
  Blur,
  BlurMask,
  Canvas,
  Circle,
  Group,
  RadialGradient,
  SweepGradient,
  vec,
  useClock,
} from '@shopify/react-native-skia';
import { useDerivedValue } from 'react-native-reanimated';

import { useTheme } from '@/src/theme/ThemeContext';

type Props = {
  size?: number;
  speed?: number;
  intensity?: number;
};

/**
 * Aura orb — animated identity element. Port of orb.jsx (CSS → Skia).
 * Layer order (bottom → top):
 *   1. outer primary halo (blurred, pulses with breath)
 *   2. secondary sage halo (soft blur, counter-rotates slightly)
 *   3. base primary radial gradient (the sphere itself)
 *   4. sage accent glow at bottom-right (CSS 70%/75%)
 *   5. coral accent glow at top-left (CSS 32%/28%)
 *   6. inset top highlight (warm white, simulates `inset 0 20px 40px rgba(255,255,255,0.25)`)
 *   7. inset bottom shadow (black, simulates `inset 0 -20px 40px rgba(0,0,0,0.15)`)
 *   8. rotating conic swirl (overlay blend, coral+sage)
 *   9. bright specular highlight top-left
 *   10. orbiting particles
 */
export function AuraOrb({ size = 200, speed = 1, intensity = 1 }: Props) {
  const { t } = useTheme();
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
  const secondaryHaloRadius = useDerivedValue(
    () => radius * 1.2 * (1 + 0.04 * (1 - breath.value) * intensity)
  );
  const haloOpacity = useDerivedValue(() => 0.6 + glow.value * 0.4);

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
    return { cxP, cyP, op, color: i % 2 === 0 ? t.coral : t.sage };
  });

  // Coral center at CSS 32%, 28% → offset from center in px
  const coralOffsetX = -radius * 0.36;
  const coralOffsetY = -radius * 0.44;
  // Sage center at CSS 70%, 75%
  const sageOffsetX = radius * 0.4;
  const sageOffsetY = radius * 0.5;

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
        {/* 1. Outer blurred primary halo */}
        <Group>
          <Circle cx={cx} cy={cy} r={haloRadius} opacity={haloOpacity}>
            <RadialGradient
              c={vec(cx, cy)}
              r={radius * 1.6}
              colors={[t.primary + '33', 'transparent']}
              positions={[0, 0.55]}
            />
            <BlurMask blur={28} style="normal" />
          </Circle>
        </Group>

        {/* 2. Secondary sage halo */}
        <Group>
          <Circle cx={cx} cy={cy} r={secondaryHaloRadius} opacity={0.7}>
            <RadialGradient
              c={vec(cx - radius * 0.3, cy - radius * 0.3)}
              r={radius * 1.2}
              colors={[t.sage + '55', 'transparent']}
              positions={[0, 0.6]}
            />
            <BlurMask blur={14} style="normal" />
          </Circle>
        </Group>

        {/* 3. Base primary sphere */}
        <Circle cx={cx} cy={cy} r={scaledRadius}>
          <RadialGradient
            c={vec(cx, cy)}
            r={radius}
            colors={[t.primary, t.primary + 'DD', t.primary + '99']}
            positions={[0, 0.7, 1]}
          />
        </Circle>

        {/* 4. Sage accent bottom-right (CSS 70%, 75%) */}
        <Circle cx={cx} cy={cy} r={scaledRadius}>
          <RadialGradient
            c={vec(cx + sageOffsetX, cy + sageOffsetY)}
            r={radius}
            colors={[t.sage + 'BB', t.sage + '44', 'transparent']}
            positions={[0, 0.3, 0.5]}
          />
        </Circle>

        {/* 5. Coral accent top-left (CSS 32%, 28%) */}
        <Circle cx={cx} cy={cy} r={scaledRadius}>
          <RadialGradient
            c={vec(cx + coralOffsetX, cy + coralOffsetY)}
            r={radius * 0.9}
            colors={[t.coral + 'CC', t.coral + '55', 'transparent']}
            positions={[0, 0.25, 0.45]}
          />
        </Circle>

        {/* 6. Inset top highlight — white soft glow at top (simulates inset shadow) */}
        <Circle cx={cx} cy={cy} r={scaledRadius} opacity={0.35}>
          <RadialGradient
            c={vec(cx, cy - radius * 0.7)}
            r={radius * 0.9}
            colors={['rgba(255,255,255,0.7)', 'transparent']}
            positions={[0, 0.7]}
          />
        </Circle>

        {/* 7. Inset bottom shadow — dark edge */}
        <Circle cx={cx} cy={cy} r={scaledRadius} opacity={0.28}>
          <RadialGradient
            c={vec(cx, cy + radius * 0.8)}
            r={radius * 0.8}
            colors={['rgba(0,0,0,0.6)', 'transparent']}
            positions={[0, 0.75]}
          />
        </Circle>

        {/* 8. Rotating conic swirl (overlay blend) */}
        <Group blendMode="overlay" opacity={0.45}>
          <Circle cx={cx} cy={cy} r={scaledRadius}>
            <SweepGradient
              c={vec(cx, cy)}
              colors={[
                'transparent',
                t.coral + '55',
                'transparent',
                t.sage + '44',
                'transparent',
              ]}
            />
          </Circle>
        </Group>

        {/* 9. Bright specular highlight top-left */}
        <Circle
          cx={cx - radius * 0.3}
          cy={cy - radius * 0.35}
          r={radius * 0.25}
          opacity={0.6}
        >
          <RadialGradient
            c={vec(cx - radius * 0.3, cy - radius * 0.35)}
            r={radius * 0.25}
            colors={['rgba(255,255,255,0.9)', 'transparent']}
            positions={[0, 0.9]}
          />
          <Blur blur={5} />
        </Circle>

        {/* 10. Floating particles */}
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
