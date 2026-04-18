import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { useTheme } from '@/src/theme/ThemeContext';
import { fontFamily } from '@/src/theme/typography';
import { useJournalEntry } from '@/src/features/journal/useJournalEntry';
import { useDeleteJournalEntry } from '@/src/features/journal/useDeleteJournalEntry';
import {
  relativeDateLabel,
  timeLabel,
} from '@/src/features/journal/formatDate';
import { authErrorMessage } from '@/src/features/auth/errors';

export default function JournalEntryScreen() {
  const { t } = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: entry, isLoading } = useJournalEntry(id);
  const { mutateAsync: deleteEntry, isPending: deleting } =
    useDeleteJournalEntry();
  const [menuOpen, setMenuOpen] = useState(false);

  if (isLoading) {
    return (
      <View style={[styles.root, { backgroundColor: t.bg }]}>
        <View style={[styles.topBar, { borderBottomColor: t.border }]}>
          <Pressable
            onPress={() => router.back()}
            hitSlop={10}
            accessibilityLabel="Volver"
            accessibilityRole="button"
          >
            <Text style={{ fontSize: 20, color: t.text }}>‹</Text>
          </Pressable>
          <View />
        </View>
      </View>
    );
  }

  if (!entry) {
    return (
      <View
        style={[
          styles.root,
          { backgroundColor: t.bg, justifyContent: 'center', alignItems: 'center' },
        ]}
      >
        <Text style={{ fontFamily: fontFamily.sans, fontSize: 14, color: t.textMuted }}>
          Entrada no encontrada
        </Text>
        <Pressable onPress={() => router.back()} style={{ marginTop: 16 }}>
          <Text style={{ fontFamily: fontFamily.sansSemiBold, fontSize: 14, color: t.primary }}>
            Volver
          </Text>
        </Pressable>
      </View>
    );
  }

  function confirmDelete() {
    if (!entry) return;
    setMenuOpen(false);
    Alert.alert(
      'Borrar entrada',
      'Esta acción no se puede deshacer.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Borrar',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteEntry(entry.id);
              router.back();
            } catch (err) {
              Alert.alert('No se pudo borrar', authErrorMessage(err));
            }
          },
        },
      ],
      { cancelable: true }
    );
  }

  const dateLabel = relativeDateLabel(entry.created_at).toUpperCase();
  const time = timeLabel(entry.created_at);

  return (
    <View style={[styles.root, { backgroundColor: t.bg }]}>
      <View style={[styles.topBar, { borderBottomColor: t.border }]}>
        <Pressable onPress={() => router.back()} hitSlop={10}>
          <Text style={{ fontSize: 20, color: t.text }}>‹</Text>
        </Pressable>
        <Pressable
          onPress={() => setMenuOpen((v) => !v)}
          hitSlop={10}
          style={styles.menuBtn}
        >
          <Text style={{ fontSize: 18, color: t.textMuted }}>⋯</Text>
        </Pressable>

        {menuOpen && (
          <Pressable
            style={styles.menuBackdrop}
            onPress={() => setMenuOpen(false)}
          >
            <View
              style={[
                styles.menu,
                { backgroundColor: t.surface, borderColor: t.border },
              ]}
            >
              <Pressable
                onPress={() => setMenuOpen(false)}
                style={[styles.menuItem, { borderBottomColor: t.border }]}
              >
                <Text style={{ fontSize: 14, color: t.text }}>✎</Text>
                <Text style={[styles.menuLabel, { color: t.text }]}>Editar</Text>
              </Pressable>
              <Pressable
                onPress={() => setMenuOpen(false)}
                style={[styles.menuItem, { borderBottomColor: t.border }]}
              >
                <Text style={{ fontSize: 14, color: t.text }}>⇪</Text>
                <Text style={[styles.menuLabel, { color: t.text }]}>Compartir</Text>
              </Pressable>
              <Pressable
                onPress={confirmDelete}
                disabled={deleting}
                style={styles.menuItem}
              >
                <Text style={{ fontSize: 14, color: t.coral }}>✕</Text>
                <Text style={[styles.menuLabel, { color: t.coral }]}>
                  {deleting ? 'Borrando…' : 'Borrar'}
                </Text>
              </Pressable>
            </View>
          </Pressable>
        )}
      </View>

      <ScrollView
        contentContainerStyle={{ padding: 24, paddingBottom: 48 }}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.entryDate, { color: t.textSubtle }]}>
          {dateLabel} · {time}
        </Text>

        <View style={[styles.hero, { backgroundColor: t.surfaceSubtle }]}>
          <Text style={{ fontSize: 64, lineHeight: 68 }}>{entry.mood ?? '·'}</Text>
        </View>

        {entry.title && (
          <Text
            style={{
              fontFamily: fontFamily.serifItalic,
              fontSize: 34,
              lineHeight: 40,
              letterSpacing: -0.8,
              color: t.text,
              marginTop: 24,
            }}
          >
            {entry.title}
          </Text>
        )}

        <Text
          style={{
            fontFamily: fontFamily.serifItalic,
            fontSize: 17,
            lineHeight: 28,
            color: t.text,
            marginTop: 18,
          }}
        >
          {entry.body}
        </Text>

        {entry.tags.length > 0 && (
          <View style={styles.tags}>
            {entry.tags.map((tag) => (
              <View
                key={tag}
                style={{
                  paddingVertical: 5,
                  paddingHorizontal: 12,
                  borderRadius: 999,
                  backgroundColor: t.coralTint,
                }}
              >
                <Text
                  style={{
                    fontFamily: fontFamily.mono,
                    fontSize: 11,
                    letterSpacing: 0.4,
                    color: t.coral,
                  }}
                >
                  #{tag}
                </Text>
              </View>
            ))}
          </View>
        )}

        <View
          style={[
            styles.metaCard,
            { backgroundColor: t.surface, borderColor: t.border },
          ]}
        >
          <Text
            style={{
              fontFamily: fontFamily.mono,
              fontSize: 10,
              letterSpacing: 1.4,
              color: t.textSubtle,
              textTransform: 'uppercase',
              marginBottom: 10,
            }}
          >
            Contexto
          </Text>
          <MetaRow label="Mood registrado" value={entry.mood ?? '·'} />
          <MetaRow label="Momento del día" value={time} />
          <MetaRow label="Caracteres" value={`${entry.body.length}`} />
        </View>
      </ScrollView>
    </View>
  );
}

function MetaRow({ label, value }: { label: string; value: string }) {
  const { t } = useTheme();
  return (
    <View style={styles.metaRow}>
      <Text
        style={{
          fontFamily: fontFamily.sans,
          fontSize: 13,
          color: t.textMuted,
          flex: 1,
        }}
      >
        {label}
      </Text>
      <Text
        style={{
          fontFamily: fontFamily.sansMedium,
          fontSize: 13,
          color: t.text,
        }}
      >
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  topBar: {
    paddingTop: 62,
    paddingHorizontal: 20,
    paddingBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
  },
  menuBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuBackdrop: {
    position: 'absolute',
    inset: 0,
    top: 100,
    zIndex: 50,
  },
  menu: {
    position: 'absolute',
    right: 16,
    top: 0,
    width: 180,
    borderRadius: 14,
    borderWidth: 1,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
  },
  menuLabel: {
    fontFamily: fontFamily.sans,
    fontSize: 14,
  },
  entryDate: {
    fontFamily: fontFamily.mono,
    fontSize: 11,
    letterSpacing: 1.4,
  },
  hero: {
    marginTop: 18,
    alignSelf: 'flex-start',
    width: 92,
    height: 92,
    borderRadius: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 20,
  },
  metaCard: {
    marginTop: 28,
    borderWidth: 1,
    borderRadius: 20,
    padding: 18,
  },
  metaRow: {
    flexDirection: 'row',
    paddingVertical: 8,
  },
});
