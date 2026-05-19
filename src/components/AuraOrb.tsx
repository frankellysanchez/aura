import React from 'react';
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
import { useDerivedValue, type SharedValue } from 'react-native-reanimated';

type Props = {
  size?: number;
  speed?: number;
  intensity?: number;
  /**
   * 'full' (default) draws the drop shadow, breathing halo and orbiting
   * particles — canvas grows past `size` to fit them.
   * 'compact' renders sphere-only at exactly `size`, with no halo or dots,
   * so the component hugs its visual bounds. Useful for tight headers.
   */
  variant?: 'full' | 'compact';
  /**
   * 'purple' (default) — the usual lavender sphere, best on cream/neutral
   *  backgrounds.
   * 'cream' — peach/cream palette so the orb reads on the brand purple
   *  gradient used in upsell / feature cards.
   */
  tone?: 'purple' | 'cream';
};

// Palette presets used by the base + accent layers. Keeping them as
// constants makes it easy to introduce future tones without touching the
// rendering code.
const TONES = {
  purple: {
    base: ['#c2b7dc', '#a89cc6', '#8b82ac'] as const,
    haloColor: 'rgba(168,158,198,0.25)',
    accentWarm: ['rgba(255,190,175,0.42)', 'rgba(255,190,175,0.14)'] as const,
    accentCool: ['rgba(195,255,220,0.22)', 'rgba(195,255,220,0.08)'] as const,
  },
  cream: {
    base: ['#fff3e5', '#ffd9b8', '#e8a47f'] as const,
    haloColor: 'rgba(255,220,195,0.4)',
    accentWarm: ['rgba(255,205,170,0.5)', 'rgba(255,205,170,0.18)'] as const,
    accentCool: ['rgba(255,240,220,0.55)', 'rgba(255,240,220,0.2)'] as const,
  },
} as const;

function OrbitingParticle({
  index,
  tick,
  size,
  cx,
  cy,
  radius,
  color,
}: {
  index: number;
  tick: SharedValue<number>;
  size: number;
  cx: number;
  cy: number;
  radius: number;
  color: string;
}) {
  const cxP = useDerivedValue(() => {
    const angle = (tick.value * 0.3 + (index * Math.PI) / 2) % (Math.PI * 2);
    const r = size * 0.68 + Math.sin(tick.value * 0.5 + index) * 8;
    return cx + Math.cos(angle) * r;
  });
  const cyP = useDerivedValue(() => {
    const angle = (tick.value * 0.3 + (index * Math.PI) / 2) % (Math.PI * 2);
    const r = size * 0.68 + Math.sin(tick.value * 0.5 + index) * 8;
    return cy + Math.sin(angle) * r;
  });
  // Keep a gentle pulse but never fade below 0.55; lower valleys make the
  // particles disappear on the muted lavender base.
  const op = useDerivedValue(() => 0.75 + 0.2 * Math.sin(tick.value + index));

  return (
    <Circle cx={cxP} cy={cyP} r={radius} color={color} opacity={op}>
      <BlurMask blur={2} style="solid" />
    </Circle>
  );
}

/**
 * Aura orb — matte pastel sphere.
 *
 * Fix pass: the previous take rendered the peach & mint radial gradients as
 * two visible blobs inside the sphere, and the base read too dark. Two
 * adjustments:
 *
 *  1. Accents use a larger blur radius and a 3-stop fade (color → half → 0)
 *     instead of hard color-to-transparent. In Skia that means a RadialGradient
 *     whose geometry is big enough that the falloff is gentle, plus a BlurMask
 *     on each accent layer so it dissolves into the base.
 *  2. Base lightened: the dark stop moves to the very edge only, and the mid
 *     stop hits later. Inset shadow dialed back. Drop shadow almost removed.
 */
export function AuraOrb({
  size = 200,
  speed = 1,
  intensity = 1,
  variant = 'full',
  tone = 'purple',
}: Props) {
  const clock = useClock();
  const compact = variant === 'compact';
  const palette = TONES[tone];

  const tick = useDerivedValue(() => clock.value / 1000);
  const breath = useDerivedValue(
    () => 0.5 + 0.5 * Math.sin(tick.value * 0.6 * speed)
  );
  const scale = useDerivedValue(() => 1 + 0.06 * breath.value * intensity);
  const glow = useDerivedValue(() => 0.5 + 0.5 * breath.value);

  // Full mode reserves room for the halo (1.5·r) + orbiting particles.
  // Compact mode is for tight layouts — the sphere still breathes (scale
  // up to ~1.06·intensity) so we give it a ~12% buffer, otherwise the
  // edge of the sphere clips when it's inflated by an external animation.
  const canvasSize = compact
    ? Math.ceil(size * 1.12)
    : Math.max(size * 1.8, size + 48);
  const cx = canvasSize / 2;
  const cy = canvasSize / 2;
  const radius = size / 2;

  const scaledRadius = useDerivedValue(() => radius * scale.value);
  const haloRadius = useDerivedValue(() => radius * 1.5 * scale.value);
  const haloOpacity = useDerivedValue(() => 0.25 + glow.value * 0.2);

  const particleRadius = 4;
  // Raised alphas on the lilac and mint particles — on a lila-muted base
  // they were blending into the sphere. Lilac saturated toward blue/violet
  // so it stands out against the purple base; mint saturated toward teal.
  const particleColors = [
    'rgba(255,255,255,0.85)',  // soft white
    'rgba(255,175,155,0.9)',   // peach
    'rgba(210,185,255,0.85)',  // lilac — more saturated, reads against the purple base
    'rgba(175,245,205,0.85)',  // mint — stronger so it doesn't wash out
  ];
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
        {!compact && (
          <>
            {/* Very subtle drop shadow */}
            <Circle cx={cx} cy={cy + 8} r={scaledRadius} opacity={0.08}>
              <RadialGradient
                c={vec(cx, cy + 8)}
                r={radius * 1.05}
                colors={['rgba(0,0,0,0.5)', 'transparent']}
                positions={[0.7, 1]}
              />
              <BlurMask blur={16} style="normal" />
            </Circle>

            {/* Outer breathing halo */}
            <Group>
              <Circle cx={cx} cy={cy} r={haloRadius} opacity={haloOpacity}>
                <RadialGradient
                  c={vec(cx, cy)}
                  r={radius * 1.5}
                  colors={[palette.haloColor, 'transparent']}
                  positions={[0, 0.6]}
                />
                <BlurMask blur={22} style="normal" />
              </Circle>
            </Group>
          </>
        )}

        {/* 1. Base — radial. Lightened again so the purple reads as a soft
              pastel lavender rather than a mid-tone. Mid stop at 0.78 so the
              lightest tone fills most of the sphere. */}
        <Circle cx={cx} cy={cy} r={scaledRadius}>
          <RadialGradient
            c={vec(cx, cy)}
            r={radius}
            colors={palette.base as unknown as string[]}
            positions={[0, 0.78, 1]}
          />
        </Circle>

        {/* 2. Central matte highlight — very light, just enough to suggest a soft
              overhead light. Kept under 0.10 alpha. */}
        <Circle cx={cx} cy={cy} r={scaledRadius}>
          <RadialGradient
            c={vec(cx, cy - radius * 0.15)}
            r={radius * 0.85}
            colors={['rgba(255,255,255,0.09)', 'transparent']}
            positions={[0, 1]}
          />
        </Circle>

        {/* 3. Top-left peach glow — blur the layer so it reads as a diffuse
              warm light instead of a solid blob. Big radius + gentle 3-stop
              falloff. */}
        <Circle cx={cx} cy={cy} r={scaledRadius}>
          <RadialGradient
            c={vec(cx - radius * 0.32, cy - radius * 0.36)}
            r={radius * 0.78}
            colors={[
              palette.accentWarm[0],
              palette.accentWarm[1],
              'transparent',
            ]}
            positions={[0, 0.45, 1]}
          />
          <BlurMask blur={8} style="normal" />
        </Circle>

        {/* 4. Bottom-right cool glow — same treatment, even softer (lower alpha). */}
        <Circle cx={cx} cy={cy} r={scaledRadius}>
          <RadialGradient
            c={vec(cx + radius * 0.34, cy + radius * 0.4)}
            r={radius * 0.78}
            colors={[
              palette.accentCool[0],
              palette.accentCool[1],
              'transparent',
            ]}
            positions={[0, 0.45, 1]}
          />
          <BlurMask blur={10} style="normal" />
        </Circle>

        {/* 5. Soft inset light top-left — dialed back */}
        <Circle cx={cx} cy={cy} r={scaledRadius} opacity={0.3}>
          <RadialGradient
            c={vec(cx - radius * 0.55, cy - radius * 0.5)}
            r={radius * 0.75}
            colors={['rgba(255,255,255,0.18)', 'transparent']}
            positions={[0, 0.85]}
          />
        </Circle>

        {/* 6. Soft inset shadow bottom-right — lowered once more so the lighter
              base stays luminous. */}
        <Circle cx={cx} cy={cy} r={scaledRadius} opacity={0.55}>
          <RadialGradient
            c={vec(cx + radius * 0.5, cy + radius * 0.55)}
            r={radius * 1.05}
            colors={['transparent', 'rgba(0,0,0,0.22)']}
            positions={[0.45, 1]}
          />
        </Circle>

        {/* 7. Orbiting particles — full variant only */}
        {!compact && <Group>
          {particleColors.map((color, i) => (
            <OrbitingParticle
              key={i}
              index={i}
              tick={tick}
              size={size}
              cx={cx}
              cy={cy}
              radius={particleRadius}
              color={color}
            />
          ))}
        </Group>}
      </Canvas>
    </View>
  );
}
