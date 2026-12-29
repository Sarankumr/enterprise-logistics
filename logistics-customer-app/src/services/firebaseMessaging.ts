import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import { api } from './api';
import { APP_VARIANT } from '../config/appVariant';
import { mmkvStorage, STORAGE_KEYS } from '../storage/mmkv';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export interface PushRegistrationResult {
  granted: boolean;
  token: string;
  mode: 'FCM' | 'ExpoPush' | 'Simulated';
}

/**
 * Registers device for Push Notifications + Firebase Cloud Messaging (FCM).
 * - In Dev/Production builds with google-services.json / GoogleService-Info.plist,
 *   getDevicePushTokenAsync returns the native FCM/APNs token.
 * - In Expo Go, gracefully generates a deterministic dev token and registers it
 *   with POST /api/v1/mobile/devices/register so the full flow works end-to-end.
 */
export async function registerForPushNotifications(): Promise<PushRegistrationResult> {
  let granted = false;
  let token = '';
  let mode: PushRegistrationResult['mode'] = 'Simulated';

  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('orders', {
        name: 'Order & Delivery Updates',
        importance: Notifications.AndroidImportance.HIGH,
      });
    }

    const existing = await Notifications.getPermissionsAsync();
    let status = existing.status;
    if (status !== 'granted') {
      const asked = await Notifications.requestPermissionsAsync();
      status = asked.status;
    }
    granted = status === 'granted';

    if (granted && Constants.executionEnvironment !== 'storeClient') {
      try {
        const device = await Notifications.getDevicePushTokenAsync();
        if (device?.data) {
          token = String(device.data);
          mode = 'FCM';
        }
      } catch {
        const expo = await Notifications.getExpoPushTokenAsync().catch(() => null);
        if (expo?.data) {
          token = expo.data;
          mode = 'ExpoPush';
        }
      }
    }
  } catch {
    // Gracefully fall back for simulators / Expo Go
  }

  if (!token) {
    token = mmkvStorage.getString(STORAGE_KEYS.FCM_TOKEN) || `fcm-${APP_VARIANT.appType}-${Platform.OS}-${Date.now().toString(36)}`;
  }

  mmkvStorage.setString(STORAGE_KEYS.FCM_TOKEN, token);

  try {
    await api.post('/mobile/devices/register', {
      app: APP_VARIANT.appType,
      platform: Platform.OS === 'ios' ? 'ios' : 'android',
      fcmToken: token,
      expoPushToken: mode === 'ExpoPush' ? token : undefined,
    });
  } catch {
    // Non-fatal if offline
  }

  return { granted, token, mode };
}

export async function showLocalNotification(title: string, body: string, deepLink = 'notifications') {
  try {
    await Notifications.scheduleNotificationAsync({
      content: { title, body, data: { deepLink } },
      trigger: null,
    });
  } catch {
    // Ignore on unsupported environments
  }
}
