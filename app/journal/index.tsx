import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { StateScreen } from '@/src/components/states/StateScreen';
import { useTheme } from '@/src/theme/ThemeContext';
import { fontFamily } from '@/src/theme/typography';
import {
  MOCK_JOURNAL_ENTRIES,
  type JournalEntry,
} from '@/src/data/journalEntries';

export default function JournalTimelineScreen() {
  const { t, shadowLg } = useTheme();
  const router = useRouter();
  const entries = MOCK_JOURNAL_ENTRIES;

  if (entries.length === 0) {
    return (
      <StateScreen
        kind="empty-journal"
        onAction={() => router.push('/journal/new')}
      />
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
      >
        <Header />
        <View style={{ paddingHorizontal: 24 }}>
          {entries.map((e, i) => (
            <EntryRow
              key={e.id}
              entry={e}
              isFirst={i === 0}
              onPress={() =>
                router.push({
                  pathname: '/journal/[id]',
                  params: { id: String(e.id) },
                })
              }
            />
          ))}
        </View>
      </ScrollView>

      <Pressable
        onPress={() => router.push('/journal/new')}
        style={[
          styles.fab,
          {
            backgroundColor: t.text,
          },
          shadowLg,
        ]}
        accessibilityLabel="Nueva entrada"
      >
        <Text style={{ color: t.bg, fontSize: 26, lineHeight: 28 }}>+</Text>
      </Pressable>
    </View>
  );
}

function Header() {
  const { t } = useTheme();
  return (
    <View style={{ paddingHorizontal: 24, paddingTop: 64, paddingBottom: 16 }}>
      <Text
        style={{
          fontFamily: fontFamily.mono,
          fontSize: 11,
          letterSpacing: 1.4,
          color: t.coral,
          textTransform: 'uppercase',
          marginBottom: 8,
        }}
      >
        Tu diario
      </Text>
      <Text
        style={{
          fontFamily: fontFamily.serifItalic,
          fontSize: 38,
          letterSpacing: -1,
          lineHeight: 40,
          color: t.text,
        }}
      >
        Cuaderno
      </Text>
      <View style={{ marginTop: 18, flexDirection: 'row', gap: 24 }}>
        <Stat value="24" label="entradas" />
        <Stat value="12" label="días seguidos" />
      </View>
    </View>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  const { t } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
      <Text
        style={{
          fontFamily: fontFamily.serifItalic,
          fontSize: 22,
          color: t.text,
        }}
      >
        {value}
      </Text>
      <Text
        style={{
          fontFamily: fontFamily.sans,
          fontSize: 13,
          color: t.textMuted,
        }}
      >
        {label}
      </Text>
    </View>
  );
}

function EntryRow({
  entry,
  isFirst,
  onPress,
}: {
  entry: JournalEntry;
  isFirst: boolean;
  onPress: () => void;
}) {
  const { t } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.row,
        !isFirst && { borderTopColor: t.border, borderTopWidth: 1 },
      ]}
    >
      <View style={styles.moodCol}>
        <Text style={{ fontSize: 26, lineHeight: 28 }}>{entry.mood}</Text>
        <Text
          style={{
            fontFamily: fontFamily.mono,
            fontSize: 9,
            color: t.textSubtle,
            letterSpacing: 1,
            marginTop: 6,
          }}
        >
          {entry.time}
        </Text>
      </View>

      <View style={{ flex: 1, minWidth: 0 }}>
        <Text
          style={{
            fontFamily: fontFamily.mono,
            fontSize: 10,
            letterSpacing: 1.2,
            color: t.textSubtle,
            textTransform: 'uppercase',
            marginBottom: 4,
          }}
        >
          {entry.date}
        </Text>
        <Text
          style={{
            fontFamily: fontFamily.serifItalic,
            fontSize: 19,
            color: t.text,
            lineHeight: 23,
            letterSpacing: -0.3,
            marginBottom: 6,
          }}
        >
          {entry.title}
        </Text>
        <Text
          numberOfLines={2}
          style={{
            fontFamily: fontFamily.sans,
            fontSize: 13,
            color: t.textMuted,
            lineHeight: 20,
          }}
        >
          {entry.body}
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
          {entry.tags.map((tag) => (
            <View
              key={tag}
              style={{
                paddingVertical: 3,
                paddingHorizontal: 10,
                borderRadius: 999,
                backgroundColor: t.coralTint,
              }}
            >
              <Text
                style={{
                  fontFamily: fontFamily.mono,
                  fontSize: 10,
                  letterSpacing: 0.4,
                  color: t.coral,
                }}
              >
                #{tag}
              </Text>
            </View>
          ))}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 16,
    paddingVertical: 18,
  },
  moodCol: {
    flexShrink: 0,
    width: 52,
    alignItems: 'center',
  },
  fab: {
    position: 'absolute',
    right: 24,
    bottom: 110,
    width: 62,
    height: 62,
    borderRadius: 31,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
