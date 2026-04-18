import { Platform } from 'react-native';
import Purchases, {
  type CustomerInfo,
  LOG_LEVEL,
} from 'react-native-purchases';

// Entitlement identifier defined in the RevenueCat dashboard. A customer
// with this entitlement active has access to Plus features.
export const PLUS_ENTITLEMENT = 'plus';

const IOS_KEY = process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY;
const ANDROID_KEY = process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY;

let configured = false;

/**
 * Initialize RevenueCat with the right platform key. Safe to call multiple
 * times — the SDK ignores re-configurations after the first. If no key is
 * present (e.g., running without the env vars set), the whole subscription
 * layer becomes a no-op so the rest of the app still works in dev.
 */
export function configurePurchases(userId?: string | null): boolean {
  if (configured) {
    if (userId) Purchases.logIn(userId).catch(() => {});
    return true;
  }
  const apiKey = Platform.OS === 'ios' ? IOS_KEY : ANDROID_KEY;
  if (!apiKey) return false;

  Purchases.setLogLevel(__DEV__ ? LOG_LEVEL.INFO : LOG_LEVEL.ERROR);
  Purchases.configure({ apiKey, appUserID: userId ?? null });
  configured = true;
  return true;
}

export function hasActivePlus(info: CustomerInfo | null | undefined): boolean {
  if (!info) return false;
  return !!info.entitlements.active[PLUS_ENTITLEMENT];
}

export async function restorePurchases(): Promise<CustomerInfo> {
  return Purchases.restorePurchases();
}

export async function getCurrentCustomerInfo(): Promise<CustomerInfo | null> {
  try {
    return await Purchases.getCustomerInfo();
  } catch {
    return null;
  }
}

export { Purchases };
