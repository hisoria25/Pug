import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

// Local notifications only — the server-side cron for closed-app reminders
// is a separate, deferred piece (see supabase/functions/notify-due-reminders).
// expo-notifications has no meaningful web support, so every function here
// is a no-op on web rather than throwing.

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function requestNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  const existing = await Notifications.getPermissionsAsync();
  if (existing.granted) return true;
  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

/** Requests permission (if needed) and returns the Expo push token, or null if denied/unavailable. */
export async function getExpoPushToken(): Promise<string | null> {
  if (Platform.OS === 'web') return null;
  try {
    const granted = await requestNotificationPermission();
    if (!granted) return null;
    const token = await Notifications.getExpoPushTokenAsync();
    return token.data;
  } catch {
    return null;
  }
}

/**
 * Schedules a local notification for a reminder/vaccination due-date.
 * `id` becomes the notification's own identifier so it can be cancelled
 * later by the same id — no separate mapping needs to be stored.
 */
export async function scheduleReminderNotification(id: string, title: string, dueAtIso: string) {
  if (Platform.OS === 'web') return;
  const due = new Date(dueAtIso);
  if (isNaN(due.getTime()) || due.getTime() <= Date.now()) return;
  try {
    await Notifications.cancelScheduledNotificationAsync(id);
  } catch {
    // nothing scheduled under this id yet — fine
  }
  await Notifications.scheduleNotificationAsync({
    identifier: id,
    content: { title: 'Pug Passport reminder', body: title },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: due },
  });
}

export async function cancelReminderNotification(id: string) {
  if (Platform.OS === 'web') return;
  try {
    await Notifications.cancelScheduledNotificationAsync(id);
  } catch {
    // already fired or never scheduled — fine
  }
}
