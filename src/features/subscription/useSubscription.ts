import { useCallback, useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import Purchases, {
  type CustomerInfo,
  type PurchasesOffering,
  type PurchasesPackage,
} from 'react-native-purchases';

import {
  configurePurchases,
  getCurrentCustomerInfo,
  hasActivePlus,
  restorePurchases,
} from '@/src/lib/purchases';
import { useCurrentUser } from '@/src/lib/auth';
import { supabase } from '@/src/lib/supabase';

export type SubscriptionState = {
  ready: boolean;
  isPremium: boolean;
  offering: PurchasesOffering | null;
  loading: boolean;
  error: string | null;
};

/**
 * Subscription state + actions. Centralises RevenueCat configuration,
 * listens to CustomerInfo updates, and exposes purchase / restore helpers
 * so the paywall stays thin.
 */
export function useSubscription() {
  const user = useCurrentUser();
  const queryClient = useQueryClient();
  const [state, setState] = useState<SubscriptionState>({
    ready: false,
    isPremium: false,
    offering: null,
    loading: false,
    error: null,
  });

  const syncPlanFromRevenueCat = useCallback(async () => {
    if (!user?.id) return;
    const { error } = await supabase.functions.invoke('rc-sync', { body: {} });
    if (error) throw error;
    await queryClient.invalidateQueries({ queryKey: ['profile', user.id] });
  }, [queryClient, user?.id]);

  useEffect(() => {
    let mounted = true;

    const ok = configurePurchases(user?.id ?? null);
    if (!ok) {
      // No API keys — treat as not configured. Paywall UI will show a
      // placeholder state.
      setState((s) => ({ ...s, ready: false }));
      return;
    }

    (async () => {
      try {
        const [info, offerings] = await Promise.all([
          getCurrentCustomerInfo(),
          Purchases.getOfferings(),
        ]);
        if (!mounted) return;
        setState({
          ready: true,
          isPremium: hasActivePlus(info),
          offering: offerings.current,
          loading: false,
          error: null,
        });
        syncPlanFromRevenueCat().catch(() => {});
      } catch (err) {
        if (!mounted) return;
        setState((s) => ({
          ...s,
          ready: true,
          error: err instanceof Error ? err.message : 'rc_init_failed',
        }));
      }
    })();

    // The listener signature varies across RN Purchases versions, so we
    // keep the mounted guard and rely on the onCustomerInfoUpdated
    // callback to refresh state. No explicit removal API in this SDK
    // version — mounted flag prevents stale updates.
    Purchases.addCustomerInfoUpdateListener((info) => {
      if (!mounted) return;
      setState((s) => ({ ...s, isPremium: hasActivePlus(info) }));
      syncPlanFromRevenueCat().catch(() => {});
    });

    return () => {
      mounted = false;
    };
  }, [syncPlanFromRevenueCat, user?.id]);

  async function purchase(pkg: PurchasesPackage) {
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const { customerInfo } = await Purchases.purchasePackage(pkg);
      syncPlanFromRevenueCat().catch(() => {});
      setState((s) => ({
        ...s,
        loading: false,
        isPremium: hasActivePlus(customerInfo),
      }));
      return hasActivePlus(customerInfo);
    } catch (err) {
      const e = err as { userCancelled?: boolean; message?: string };
      if (e.userCancelled) {
        setState((s) => ({ ...s, loading: false }));
        return false;
      }
      setState((s) => ({
        ...s,
        loading: false,
        error: e.message ?? 'purchase_failed',
      }));
      return false;
    }
  }

  async function restore() {
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const info = await restorePurchases();
      syncPlanFromRevenueCat().catch(() => {});
      setState((s) => ({
        ...s,
        loading: false,
        isPremium: hasActivePlus(info),
      }));
      return hasActivePlus(info);
    } catch (err) {
      setState((s) => ({
        ...s,
        loading: false,
        error: err instanceof Error ? err.message : 'restore_failed',
      }));
      return false;
    }
  }

  return { ...state, purchase, restore };
}

/** Quick read for feature-gating. Returns false until RC has responded. */
export function useIsPremium(): boolean {
  const { isPremium } = useSubscription();
  return isPremium;
}

export type { CustomerInfo, PurchasesOffering, PurchasesPackage };
