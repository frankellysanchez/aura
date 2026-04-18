import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/src/lib/supabase';

/**
 * Permanently delete the signed-in user's account. Calls the delete-account
 * edge function (which uses the admin API to drop auth.users; all
 * miterapia.* rows cascade via FK). On success we clear React Query's cache
 * and the session so the app lands on /signin clean.
 */
export function useDeleteAccount() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { error } = await supabase.functions.invoke('delete-account', {
        body: {},
      });
      if (error) {
        const detail =
          (error as { context?: { body?: { error?: string } } }).context?.body
            ?.error ?? error.message;
        throw new Error(detail || 'delete_failed');
      }
      // Force local session teardown; the JWT is already invalid server-side.
      await supabase.auth.signOut().catch(() => {});
      qc.clear();
    },
  });
}
