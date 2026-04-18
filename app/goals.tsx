import React, { useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';

import { useTheme } from '@/src/theme/ThemeContext';
import { fontFamily } from '@/src/theme/typography';
import { useGoals, type Goal } from '@/src/features/goals/useGoals';
import { useCreateGoal } from '@/src/features/goals/useCreateGoal';
import {
  useDeleteGoal,
  useUpdateGoalProgress,
} from '@/src/features/goals/useUpdateGoal';
import type { GoalTone } from '@/src/data/database.types';

const CADENCES = ['Diario', 'Semanal', 'Mensual'] as const;
const TONES = ['primary', 'sage', 'coral'] as const;
type Cadence = (typeof CADENCES)[number];
type Tone = (typeof TONES)[number];

export default function GoalsScreen() {
  const { t, shadow } = useTheme();
  const router = useRouter();
  const { data: goals = [] } = useGoals();
  const [creating, setCreating] = useState(false);

  const toneColor = {
    primary: t.primary,
    sage: t.sage,
    coral: t.coral,
  } as const;
  const toneTint = {
    primary: t.primaryTint,
    sage: t.sageTint,
    coral: t.coralTint,
  } as const;

  const headerLine = useMemo(() => {
    if (goals.length === 0) return 'Aún no tienes metas';
    return `${goals.length} ${goals.length === 1 ? 'meta activa' : 'metas activas'}`;
  }, [goals.length]);

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <View style={[styles.topBar, { borderBottomColor: t.border }]}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={10}
          accessibilityLabel="Volver"
          accessibilityRole="button"
        >
          <Text style={{ fontSize: 20, color: t.text }}>‹</Text>
        </Pressable>
        <Text
          style={{ fontFamily: fontFamily.serifItalic, fontSize: 22, color: t.text }}
        >
          Metas
        </Text>
        <View style={{ width: 20 }} />
      </View>

      <ScrollView
        contentContainerStyle={{ padding: 24, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        <Text
          style={{
            fontFamily: fontFamily.mono,
            fontSize: 11,
            letterSpacing: 1.4,
            color: t.primary,
            textTransform: 'uppercase',
            marginBottom: 8,
          }}
        >
          Tus metas
        </Text>
        <Text
          style={{
            fontFamily: fontFamily.serifItalic,
            fontSize: 32,
            lineHeight: 34,
            letterSpacing: -0.8,
            color: t.text,
          }}
        >
          {headerLine}
        </Text>
        <Text
          style={{
            fontFamily: fontFamily.sans,
            fontSize: 14,
            lineHeight: 22,
            color: t.textMuted,
            marginTop: 10,
          }}
        >
          Pequeños compromisos que te ayudan a cuidarte con constancia.
        </Text>

        {goals.length > 0 ? (
          <View style={{ marginTop: 24, gap: 12 }}>
            {goals.map((g) => (
              <GoalCard
                key={g.id}
                goal={g}
                color={toneColor[g.tone as GoalTone] ?? toneColor.primary}
                tint={toneTint[g.tone as GoalTone] ?? toneTint.primary}
                shadow={shadow}
              />
            ))}
          </View>
        ) : (
          <View
            style={{
              marginTop: 28,
              padding: 24,
              borderRadius: 22,
              borderWidth: 1,
              borderColor: t.border,
              borderStyle: 'dashed',
              alignItems: 'center',
            }}
          >
            <Text style={{ fontSize: 34, marginBottom: 10 }}>🎯</Text>
            <Text
              style={{
                fontFamily: fontFamily.serifItalic,
                fontSize: 18,
                color: t.text,
                textAlign: 'center',
                marginBottom: 6,
              }}
            >
              Aún sin metas
            </Text>
            <Text
              style={{
                fontFamily: fontFamily.sans,
                fontSize: 13,
                color: t.textMuted,
                textAlign: 'center',
                lineHeight: 19,
                maxWidth: 260,
              }}
            >
              Empieza con algo pequeño — un check-in diario o tres
              respiraciones a la semana ya cuenta.
            </Text>
          </View>
        )}

        <Pressable
          onPress={() => setCreating(true)}
          style={[
            styles.newGoalCta,
            { borderColor: t.borderStrong, backgroundColor: t.surface },
          ]}
        >
          <View
            style={{
              width: 36,
              height: 36,
              borderRadius: 18,
              backgroundColor: t.primaryTint,
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: 14,
            }}
          >
            <Text style={{ fontSize: 18, color: t.primary }}>+</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontFamily: fontFamily.sansSemiBold,
                fontSize: 14,
                color: t.text,
              }}
            >
              Crear nueva meta
            </Text>
            <Text
              style={{
                fontFamily: fontFamily.sans,
                fontSize: 12,
                color: t.textMuted,
                marginTop: 2,
              }}
            >
              Define tu propio compromiso
            </Text>
          </View>
          <Text style={{ color: t.textSubtle, fontSize: 14 }}>›</Text>
        </Pressable>

        <View
          style={[
            styles.suggestionCard,
            { backgroundColor: t.sageTint, borderColor: t.sage + '33' },
          ]}
        >
          <Text
            style={{
              fontFamily: fontFamily.mono,
              fontSize: 10,
              letterSpacing: 1.4,
              color: t.sage,
              textTransform: 'uppercase',
              marginBottom: 6,
            }}
          >
            Sugerencia
          </Text>
          <Text
            style={{
              fontFamily: fontFamily.serifItalic,
              fontSize: 16,
              lineHeight: 22,
              color: t.text,
            }}
          >
            Empieza simple: un check-in diario o tres sesiones de respiración
            por semana.
          </Text>
        </View>
      </ScrollView>

      <NewGoalModal
        visible={creating}
        onClose={() => setCreating(false)}
      />
    </View>
  );
}

function GoalCard({
  goal,
  color,
  tint,
  shadow,
}: {
  goal: Goal;
  color: string;
  tint: string;
  shadow: object;
}) {
  const { t } = useTheme();
  const { mutate: updateProgress, isPending: updating } = useUpdateGoalProgress();
  const { mutate: deleteGoal } = useDeleteGoal();

  const pct = Math.min(100, Math.round((goal.current / Math.max(1, goal.target)) * 100));
  const canIncrement = goal.current < goal.target;
  const canDecrement = goal.current > 0;

  const onLongPress = () => {
    Alert.alert(
      'Eliminar meta',
      `¿Seguro que quieres eliminar "${goal.title}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => deleteGoal(goal.id),
        },
      ]
    );
  };

  return (
    <Pressable
      onLongPress={onLongPress}
      delayLongPress={400}
      style={[
        {
          borderRadius: 22,
          padding: 18,
          backgroundColor: t.surface,
          borderWidth: 1,
          borderColor: t.border,
        },
        shadow,
      ]}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <View
          style={{
            width: 44,
            height: 44,
            borderRadius: 14,
            backgroundColor: tint,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ fontSize: 22 }}>{goal.icon ?? '🎯'}</Text>
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text
            style={{
              fontFamily: fontFamily.mono,
              fontSize: 9,
              letterSpacing: 1,
              color,
              textTransform: 'uppercase',
            }}
          >
            {goal.cadence}
          </Text>
          <Text
            style={{
              fontFamily: fontFamily.sansSemiBold,
              fontSize: 15,
              color: t.text,
              marginTop: 2,
            }}
          >
            {goal.title}
          </Text>
        </View>
        <Text
          style={{
            fontFamily: fontFamily.serifItalicMedium,
            fontSize: 22,
            color,
            letterSpacing: -0.5,
          }}
        >
          {pct}%
        </Text>
      </View>

      {goal.description && (
        <Text
          style={{
            fontFamily: fontFamily.sans,
            fontSize: 12,
            color: t.textMuted,
            marginTop: 12,
            lineHeight: 18,
          }}
        >
          {goal.description}
        </Text>
      )}

      <View style={{ marginTop: 12 }}>
        <View
          style={{
            height: 6,
            borderRadius: 3,
            backgroundColor: t.borderStrong,
            overflow: 'hidden',
          }}
        >
          <View
            style={{
              height: '100%',
              width: `${pct}%`,
              backgroundColor: color,
              borderRadius: 3,
            }}
          />
        </View>

        <View
          style={{
            marginTop: 10,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Text
            style={{
              fontFamily: fontFamily.mono,
              fontSize: 10,
              letterSpacing: 0.6,
              color: t.textSubtle,
            }}
          >
            {goal.current} de {goal.target}
          </Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Pressable
              disabled={!canDecrement || updating}
              onPress={() =>
                updateProgress({ id: goal.id, current: goal.current - 1 })
              }
              accessibilityLabel={`Restar un punto de ${goal.title}`}
              accessibilityRole="button"
              style={{
                width: 44,
                height: 44,
                borderRadius: 22,
                backgroundColor: t.surfaceSubtle,
                alignItems: 'center',
                justifyContent: 'center',
                opacity: canDecrement && !updating ? 1 : 0.35,
              }}
            >
              <Text style={{ color: t.text, fontSize: 18, lineHeight: 18 }}>−</Text>
            </Pressable>
            <Pressable
              disabled={!canIncrement || updating}
              onPress={() =>
                updateProgress({ id: goal.id, current: goal.current + 1 })
              }
              accessibilityLabel={`Sumar un punto a ${goal.title}`}
              accessibilityRole="button"
              style={{
                width: 44,
                height: 44,
                borderRadius: 22,
                backgroundColor: canIncrement && !updating ? color : t.surfaceSubtle,
                alignItems: 'center',
                justifyContent: 'center',
                opacity: canIncrement && !updating ? 1 : 0.35,
              }}
            >
              <Text
                style={{
                  color: canIncrement ? '#fff' : t.text,
                  fontSize: 18,
                  lineHeight: 18,
                }}
              >
                +
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

function NewGoalModal({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const { t } = useTheme();
  const { mutateAsync: createGoal, isPending: saving } = useCreateGoal();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [icon, setIcon] = useState('');
  const [cadence, setCadence] = useState<Cadence>('Diario');
  const [tone, setTone] = useState<Tone>('primary');
  const [targetText, setTargetText] = useState('7');

  const toneColor = {
    primary: t.primary,
    sage: t.sage,
    coral: t.coral,
  } as const;

  const reset = () => {
    setTitle('');
    setDescription('');
    setIcon('');
    setCadence('Diario');
    setTone('primary');
    setTargetText('7');
  };

  const onSubmit = async () => {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      Alert.alert('Meta', 'Ponle un nombre a tu meta.');
      return;
    }
    const target = Number.parseInt(targetText, 10);
    if (!Number.isFinite(target) || target < 1) {
      Alert.alert('Meta', 'El objetivo debe ser un número mayor que cero.');
      return;
    }
    try {
      await createGoal({
        title: trimmedTitle,
        description: description.trim() || null,
        cadence,
        target,
        icon: icon.trim() || null,
        tone,
      });
      reset();
      onClose();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'error';
      Alert.alert('Meta', `No pudimos crear la meta: ${message}`);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.35)' }}
      >
        <View
          style={{
            backgroundColor: t.bg,
            borderTopLeftRadius: 28,
            borderTopRightRadius: 28,
            padding: 24,
            paddingBottom: 40,
            gap: 14,
          }}
        >
          <View
            style={{
              width: 40,
              height: 4,
              borderRadius: 2,
              backgroundColor: t.borderStrong,
              alignSelf: 'center',
            }}
          />
          <Text
            style={{
              fontFamily: fontFamily.serifItalic,
              fontSize: 24,
              color: t.text,
              letterSpacing: -0.4,
            }}
          >
            Nueva meta
          </Text>

          <LabeledInput
            label="Nombre"
            value={title}
            onChangeText={setTitle}
            placeholder="p. ej. Check-in diario"
          />
          <LabeledInput
            label="Descripción (opcional)"
            value={description}
            onChangeText={setDescription}
            placeholder="Para qué lo haces"
          />

          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ flex: 1 }}>
              <LabeledInput
                label="Emoji"
                value={icon}
                onChangeText={setIcon}
                placeholder="🎯"
                maxLength={4}
              />
            </View>
            <View style={{ flex: 1 }}>
              <LabeledInput
                label="Objetivo"
                value={targetText}
                onChangeText={(v) => setTargetText(v.replace(/[^0-9]/g, ''))}
                keyboardType="number-pad"
                placeholder="7"
              />
            </View>
          </View>

          <View>
            <SmallLabel text="Cadencia" />
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {CADENCES.map((c) => {
                const active = cadence === c;
                return (
                  <Pressable
                    key={c}
                    onPress={() => setCadence(c)}
                    style={{
                      flex: 1,
                      paddingVertical: 10,
                      borderRadius: 12,
                      backgroundColor: active ? t.text : t.surface,
                      borderWidth: 1,
                      borderColor: active ? t.text : t.border,
                      alignItems: 'center',
                    }}
                  >
                    <Text
                      style={{
                        color: active ? t.bg : t.text,
                        fontFamily: fontFamily.sansMedium,
                        fontSize: 13,
                      }}
                    >
                      {c}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View>
            <SmallLabel text="Color" />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              {TONES.map((tn) => {
                const active = tone === tn;
                const labels: Record<typeof tn, string> = {
                  primary: 'Morado',
                  sage: 'Verde sage',
                  coral: 'Coral',
                };
                return (
                  <Pressable
                    key={tn}
                    onPress={() => setTone(tn)}
                    accessibilityLabel={`Color ${labels[tn]}`}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: active }}
                    hitSlop={10}
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 22,
                      backgroundColor: toneColor[tn],
                      borderWidth: active ? 3 : 0,
                      borderColor: t.bg,
                      shadowColor: '#000',
                      shadowOpacity: active ? 0.15 : 0,
                      shadowRadius: 6,
                      elevation: active ? 3 : 0,
                    }}
                  />
                );
              })}
            </View>
          </View>

          <View style={{ flexDirection: 'row', gap: 10, marginTop: 6 }}>
            <Pressable
              onPress={onClose}
              disabled={saving}
              style={{
                flex: 1,
                paddingVertical: 14,
                borderRadius: 14,
                borderWidth: 1,
                borderColor: t.border,
                alignItems: 'center',
              }}
            >
              <Text style={{ color: t.text, fontFamily: fontFamily.sansMedium }}>
                Cancelar
              </Text>
            </Pressable>
            <Pressable
              onPress={onSubmit}
              disabled={saving}
              style={{
                flex: 1,
                paddingVertical: 14,
                borderRadius: 14,
                backgroundColor: t.primary,
                alignItems: 'center',
                opacity: saving ? 0.6 : 1,
              }}
            >
              <Text
                style={{
                  color: '#fff',
                  fontFamily: fontFamily.sansSemiBold,
                }}
              >
                {saving ? 'Creando…' : 'Crear meta'}
              </Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function SmallLabel({ text }: { text: string }) {
  const { t } = useTheme();
  return (
    <Text
      style={{
        fontFamily: fontFamily.mono,
        fontSize: 10,
        letterSpacing: 1,
        color: t.textSubtle,
        textTransform: 'uppercase',
        marginBottom: 8,
      }}
    >
      {text}
    </Text>
  );
}

function LabeledInput({
  label,
  ...rest
}: {
  label: string;
} & React.ComponentProps<typeof TextInput>) {
  const { t } = useTheme();
  return (
    <View>
      <SmallLabel text={label} />
      <TextInput
        placeholderTextColor={t.textSubtle}
        {...rest}
        style={[
          {
            fontFamily: fontFamily.sans,
            fontSize: 14,
            color: t.text,
            paddingHorizontal: 14,
            paddingVertical: 12,
            borderRadius: 12,
            backgroundColor: t.surface,
            borderWidth: 1,
            borderColor: t.border,
          },
          rest.style as object,
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: {
    paddingTop: 62,
    paddingHorizontal: 20,
    paddingBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
  },
  newGoalCta: {
    marginTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  suggestionCard: {
    marginTop: 16,
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
  },
});
