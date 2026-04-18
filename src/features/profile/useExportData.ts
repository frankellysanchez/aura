import { useMutation } from '@tanstack/react-query';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

import { supabase } from '@/src/lib/supabase';

/**
 * Downloads the user's full data from the export-data edge function,
 * writes it as a JSON file to the app's document directory, and opens the
 * OS share sheet so the user can save or email it.
 */
export function useExportData() {
  return useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.functions.invoke('export-data', {
        body: {},
      });
      if (error) {
        const detail =
          (error as { context?: { body?: { error?: string } } }).context?.body
            ?.error ?? error.message;
        throw new Error(detail || 'export_failed');
      }
      if (!data) throw new Error('empty_export');

      const today = new Date().toISOString().slice(0, 10);
      const file = new File(Paths.document, `miterapia-export-${today}.json`);
      // Overwrite any prior export from today.
      if (file.exists) file.delete();
      file.create();
      file.write(JSON.stringify(data, null, 2));

      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(file.uri, {
          mimeType: 'application/json',
          dialogTitle: 'Exportar datos de MiTerapia',
          UTI: 'public.json',
        });
      }

      return { fileUri: file.uri };
    },
  });
}
