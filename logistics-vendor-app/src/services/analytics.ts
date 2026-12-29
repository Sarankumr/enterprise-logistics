import { api } from './api';
import { APP_VARIANT } from '../config/appVariant';
import { mmkvStorage, STORAGE_KEYS } from '../storage/mmkv';

export function trackEvent(event: string, props?: Record<string, any>) {
  const countryCode = mmkvStorage.getString(STORAGE_KEYS.REGION_COUNTRY) || 'IN';
  const stateCode = mmkvStorage.getString(STORAGE_KEYS.REGION_STATE) || 'TN';
  api
    .post('/mobile/analytics/events', {
      app: APP_VARIANT.appType,
      event,
      props: props || {},
      countryCode,
      stateCode,
    })
    .catch(() => {
      // Never block UI on analytics
    });
}
