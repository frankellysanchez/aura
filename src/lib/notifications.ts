import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

const REMINDER_ID = 'miterapia-daily-reminder';
const ANDROID_CHANNEL_ID = 'default';

// Daily reminder copy — randomized so the notification doesn't feel robotic
// across consecutive days.
const MESSAGES = [
  { title: 'Aura te espera', body: 'Un minuto para ti. ¿Cómo ha ido tu día?' },
  { title: 'Check-in diario', body: 'Cuéntame cómo te sientes hoy.' },
  { title: 'Un momento para respirar', body: 'Tómate una pausa y registra tu mood.' },
  { title: 'Ya casi es hora', body: 'Una pregunta simple: ¿cómo estás ahora mismo?' },
];

// Foreground behaviour — show the notification as a banner even when the app
// is open. Without this the OS hides it.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function ensureAndroidChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(ANDROID_CHANNEL_ID, {
    name: 'Recordatorios',
    importance: Notifications.AndroidImportance.DEFAULT,
    vibrationPattern: [0, 180, 120, 180],
    lightColor: '#A084D4',
  });
}

export async function requestNotificationPermission(): Promise<boolean> {
  await ensureAndroidChannel();
  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === 'granted') return true;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

/**
 * Schedule a repeating daily local notification at the given local hour.
 * Cancels the previous one first so there's never more than one reminder.
 */
export async function scheduleDailyReminder(hour: number): Promise<void> {
  await cancelDailyReminder();
  const pick = MESSAGES[Math.floor(Math.random() * MESSAGES.length)];
  await Notifications.scheduleNotificationAsync({
    identifier: REMINDER_ID,
    content: {
      title: pick.title,
      body: pick.body,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute: 0,
      channelId: ANDROID_CHANNEL_ID,
    },
  });
}

export async function cancelDailyReminder(): Promise<void> {
  try {
    await Notifications.cancelScheduledNotificationAsync(REMINDER_ID);
  } catch {
    // No existing reminder — fine.
  }
}

/**
 * Fires a one-off notification a few seconds in the future so the user can
 * verify permission + channel setup without waiting until the configured
 * reminder hour. Safe to call while the daily reminder is also scheduled.
 */
export async function sendTestNotification(): Promise<void> {
  const granted = await requestNotificationPermission();
  if (!granted) throw new Error('permission_denied');
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Aura',
      body: 'Así se verán tus recordatorios diarios.',
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 5,
      channelId: ANDROID_CHANNEL_ID,
    },
  });
}
