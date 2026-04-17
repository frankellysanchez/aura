import { useEffect, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';

import { supabase } from './supabase';

/**
 * Subscribes to the Supabase auth state and exposes { session, user, loading }.
 *
 * Call once at the root (AuthGate in _layout) and consume derived state
 * everywhere else via useCurrentUser().
 */
export function useAuthSession() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    // Hydrate from whatever was persisted in SecureStore
    supabase.auth.getSession().then(({ data }) => {
      if (!isMounted) return;
      setSession(data.session);
      setLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, next) => {
      if (!isMounted) return;
      setSession(next);
    });

    return () => {
      isMounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  return { session, user: session?.user ?? null, loading };
}

/** Single source of truth for the current user across the app. */
export function useCurrentUser(): User | null {
  const { user } = useAuthSession();
  return user;
}
