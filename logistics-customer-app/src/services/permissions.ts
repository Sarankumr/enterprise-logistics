import { Linking } from 'react-native';
import * as Notifications from 'expo-notifications';
import NetInfo from '@react-native-community/netinfo';
import { registerForPushNotifications } from './firebaseMessaging';

export type PermStatus = 'GRANTED' | 'DENIED' | 'UNDETERMINED' | 'ONLINE' | 'OFFLINE' | 'AVAILABLE';

export interface PermissionEntry {
  id: 'notifications' | 'location' | 'camera' | 'documents' | 'network';
  title: string;
  description: string;
  icon: string;
  status: PermStatus;
  canRequest: boolean;
  required: boolean;
}

function mapExpoStatus(s?: string): PermStatus {
  if (s === 'granted') return 'GRANTED';
  if (s === 'denied') return 'DENIED';
  return 'UNDETERMINED';
}

export async function checkAllPermissions(): Promise<PermissionEntry[]> {
  let ntfStatus: PermStatus = 'UNDETERMINED';
  try {
    const p = await Notifications.getPermissionsAsync();
    ntfStatus = mapExpoStatus(p.status);
  } catch {
    ntfStatus = 'UNDETERMINED';
  }

  let locStatus: PermStatus = 'UNDETERMINED';
  try {
    // Dynamic check if expo-location is linked in native build
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const Location = require('expo-location');
    if (Location?.getForegroundPermissionsAsync) {
      const l = await Location.getForegroundPermissionsAsync();
      locStatus = mapExpoStatus(l.status);
    }
  } catch {
    locStatus = 'AVAILABLE';
  }

  let camStatus: PermStatus = 'UNDETERMINED';
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const Cam = require('expo-camera');
    if (Cam?.Camera?.getCameraPermissionsAsync) {
      const c = await Cam.Camera.getCameraPermissionsAsync();
      camStatus = mapExpoStatus(c.status);
    }
  } catch {
    camStatus = 'AVAILABLE';
  }

  const net = await NetInfo.fetch();
  const netStatus: PermStatus = net.isConnected ? 'ONLINE' : 'OFFLINE';

  return [
    {
      id: 'notifications',
      title: 'Push Notifications (FCM)',
      description: 'Receive instant dispatch assignments, payout confirmations, and KYC review alerts.',
      icon: 'notifications-outline',
      status: ntfStatus,
      canRequest: true,
      required: true,
    },
    {
      id: 'location',
      title: 'Location & Fleet GPS',
      description: 'Share pickup, yard arrival, and live transit checkpoints with customers.',
      icon: 'location-outline',
      status: locStatus,
      canRequest: true,
      required: true,
    },
    {
      id: 'camera',
      title: 'Camera & POD Scanner',
      description: 'Capture Proof of Delivery photos, barcode labels, and KYC document scans.',
      icon: 'camera-outline',
      status: camStatus,
      canRequest: true,
      required: false,
    },
    {
      id: 'documents',
      title: 'Documents & Files',
      description: 'Attach GST certificates, incorporation docs, permits, and signed bills of lading.',
      icon: 'folder-open-outline',
      status: 'AVAILABLE',
      canRequest: false,
      required: true,
    },
    {
      id: 'network',
      title: 'Network & Background Sync',
      description: `Live connectivity: ${net.type || 'unknown'}. Ensures offline-safe order & earnings sync.`,
      icon: 'wifi-outline',
      status: netStatus,
      canRequest: false,
      required: true,
    },
  ];
}

export async function requestPermissionById(id: PermissionEntry['id']): Promise<PermStatus> {
  if (id === 'notifications') {
    const res = await registerForPushNotifications();
    return res.granted ? 'GRANTED' : 'DENIED';
  }
  if (id === 'location') {
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const Location = require('expo-location');
      if (Location?.requestForegroundPermissionsAsync) {
        const res = await Location.requestForegroundPermissionsAsync();
        return mapExpoStatus(res.status);
      }
    } catch {
      return 'AVAILABLE';
    }
  }
  if (id === 'camera') {
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const Cam = require('expo-camera');
      if (Cam?.Camera?.requestCameraPermissionsAsync) {
        const res = await Cam.Camera.requestCameraPermissionsAsync();
        return mapExpoStatus(res.status);
      }
    } catch {
      return 'AVAILABLE';
    }
  }
  return 'AVAILABLE';
}

export function openAppSystemSettings() {
  Linking.openSettings().catch(() => {});
}
